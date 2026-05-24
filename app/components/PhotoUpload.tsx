"use client";

import { useState, useCallback, useRef } from "react";

export interface UploadedPhoto {
  url: string;
  key: string;
  name: string;
  size: number;
}

interface PhotoUploadProps {
  onChange: (photos: UploadedPhoto[]) => void;
  maxPhotos?: number;
  folder?: string;
}

export default function PhotoUpload({
  onChange,
  maxPhotos = 10,
  folder = "properties",
}: PhotoUploadProps) {
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [errors, setErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File): Promise<UploadedPhoto | null> => {
    try {
      // Validate file
      if (!file.type.startsWith("image/")) {
        setErrors(prev => [...prev, `${file.name} is not an image`]);
        return null;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrors(prev => [...prev, `${file.name} is too large (max 10MB)`]);
        return null;
      }

      // Get presigned URL
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          fileType: file.type,
          folder,
        }),
      });

      if (!res.ok) throw new Error("Failed to get upload URL");
      const { presignedUrl, publicUrl, key } = await res.json();

      // Upload to S3
      setUploadProgress(prev => ({ ...prev, [file.name]: 0 }));

      const uploadRes = await fetch(presignedUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      if (!uploadRes.ok) throw new Error("Failed to upload to S3");

      setUploadProgress(prev => ({ ...prev, [file.name]: 100 }));

      return {
        url: publicUrl,
        key,
        name: file.name,
        size: file.size,
      };
    } catch (error: any) {
      setErrors(prev => [...prev, `Failed to upload ${file.name}: ${error.message}`]);
      return null;
    }
  };

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const remaining = maxPhotos - photos.length;

    if (fileArray.length > remaining) {
      setErrors([`You can only add ${remaining} more photo${remaining !== 1 ? "s" : ""}`]);
      return;
    }

    setUploading(true);
    setErrors([]);

    const uploaded: UploadedPhoto[] = [];
    for (const file of fileArray) {
      const result = await uploadFile(file);
      if (result) uploaded.push(result);
    }

    const newPhotos = [...photos, ...uploaded];
    setPhotos(newPhotos);
    onChange(newPhotos);
    setUploading(false);
    setUploadProgress({});
  }, [photos, maxPhotos, onChange, folder]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    setPhotos(newPhotos);
    onChange(newPhotos);
  };

  const movePhoto = (from: number, to: number) => {
    const newPhotos = [...photos];
    const [moved] = newPhotos.splice(from, 1);
    newPhotos.splice(to, 0, moved);
    setPhotos(newPhotos);
    onChange(newPhotos);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        .photo-upload-zone {
          border: 2px dashed rgba(201,169,110,0.25);
          border-radius: 18px;
          padding: 48px 32px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s;
          background: rgba(201,169,110,0.02);
        }
        .photo-upload-zone:hover {
          border-color: rgba(201,169,110,0.5);
          background: rgba(201,169,110,0.05);
        }
        .photo-upload-zone.drag-over {
          border-color: #c9a96e;
          background: rgba(201,169,110,0.08);
          transform: scale(1.01);
        }
        .photo-thumb-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-top: 20px;
        }
        .photo-thumb {
          position: relative;
          border-radius: 14px;
          overflow: hidden;
          aspect-ratio: 4/3;
          border: 2px solid rgba(255,255,255,0.06);
          transition: all 0.2s;
        }
        .photo-thumb:hover { border-color: rgba(201,169,110,0.3); }
        .photo-thumb.cover { border-color: #c9a96e; }
        .photo-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .photo-thumb-overlay {
          position: absolute; inset: 0;
          background: rgba(0,0,0,0);
          transition: background 0.2s;
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .photo-thumb:hover .photo-thumb-overlay { background: rgba(0,0,0,0.4); }
        .thumb-action-btn {
          background: rgba(8,8,8,0.8); border: 1px solid rgba(255,255,255,0.2);
          color: #fff; border-radius: 50%; width: 32px; height: 32px;
          cursor: pointer; font-size: 13px;
          display: flex; align-items: center; justify-content: center;
          opacity: 0; transition: opacity 0.2s;
        }
        .photo-thumb:hover .thumb-action-btn { opacity: 1; }
        .thumb-action-btn.delete:hover { background: rgba(200,60,60,0.8); }
        .cover-badge {
          position: absolute; bottom: 8px; left: 8px;
          background: linear-gradient(135deg, #c9a96e, #a07840);
          color: #080808; font-size: 9px; font-weight: 700;
          padding: 3px 10px; border-radius: 10px;
          letter-spacing: 1.5px; text-transform: uppercase;
        }
        .progress-bar {
          position: absolute; bottom: 0; left: 0; right: 0;
          height: 3px; background: rgba(255,255,255,0.1);
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(135deg, #c9a96e, #f0d898);
          transition: width 0.3s;
        }
        .error-item {
          background: rgba(200,60,60,0.08);
          border: 1px solid rgba(200,60,60,0.2);
          border-radius: 10px; padding: 10px 14px;
          font-size: 12px; color: #f08080; margin-bottom: 8px;
        }
        @media (max-width: 600px) {
          .photo-thumb-grid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>

      {/* Error messages */}
      {errors.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          {errors.map((err, i) => (
            <div key={i} className="error-item">⚠️ {err}</div>
          ))}
          <button
            onClick={() => setErrors([])}
            style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", fontSize: 12, cursor: "pointer", marginTop: 4 }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Upload zone */}
      {photos.length < maxPhotos && (
        <div
          className={`photo-upload-zone ${dragOver ? "drag-over" : ""}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !uploading && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={e => e.target.files && handleFiles(e.target.files)}
          />

          {uploading ? (
            <div>
              <div style={{ width: 48, height: 48, border: "3px solid rgba(201,169,110,0.2)", borderTopColor: "#c9a96e", borderRadius: "50%", margin: "0 auto 16px", animation: "spin 1s linear infinite" }} />
              <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: "#fff", marginBottom: 8 }}>Uploading to S3...</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, maxWidth: 300, margin: "0 auto" }}>
                {Object.entries(uploadProgress).map(([name, progress]) => (
                  <div key={name}>
                    <p style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 4, textAlign: "left" }}>{name}</p>
                    <div style={{ height: 3, background: "rgba(255,255,255,0.1)", borderRadius: 2 }}>
                      <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(135deg, #c9a96e, #f0d898)", borderRadius: 2, transition: "width 0.3s" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📸</div>
              <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, color: "#fff", marginBottom: 8 }}>
                {dragOver ? "Drop photos here!" : "Drag & drop photos"}
              </p>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", marginBottom: 20 }}>
                or click to browse · JPG, PNG, WEBP · max 10MB each
              </p>
              <button
                style={{ background: "linear-gradient(135deg, #c9a96e, #a07840)", color: "#080808", border: "none", borderRadius: 30, padding: "10px 24px", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
                onClick={e => { e.stopPropagation(); fileInputRef.current?.click(); }}
              >
                Choose Photos
              </button>
              <p style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", marginTop: 12 }}>
                {photos.length}/{maxPhotos} photos · {maxPhotos - photos.length} remaining
              </p>
            </div>
          )}
        </div>
      )}

      {/* Photo grid */}
      {photos.length > 0 && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 8 }}>
            <p style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "rgba(201,169,110,0.7)" }}>
              {photos.length} photo{photos.length !== 1 ? "s" : ""} uploaded
            </p>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.25)" }}>
              First photo is the cover
            </p>
          </div>

          <div className="photo-thumb-grid">
            {photos.map((photo, i) => (
              <div key={photo.key} className={`photo-thumb ${i === 0 ? "cover" : ""}`}>
                <img src={photo.url} alt={photo.name} />

                <div className="photo-thumb-overlay">
                  {i > 0 && (
                    <button
                      className="thumb-action-btn"
                      title="Set as cover"
                      onClick={() => movePhoto(i, 0)}
                    >⭐</button>
                  )}
                  {i > 0 && (
                    <button
                      className="thumb-action-btn"
                      title="Move left"
                      onClick={() => movePhoto(i, i - 1)}
                    >←</button>
                  )}
                  {i < photos.length - 1 && (
                    <button
                      className="thumb-action-btn"
                      title="Move right"
                      onClick={() => movePhoto(i, i + 1)}
                    >→</button>
                  )}
                  <button
                    className="thumb-action-btn delete"
                    title="Remove"
                    onClick={() => removePhoto(i)}
                  >🗑️</button>
                </div>

                {i === 0 && <div className="cover-badge">Cover</div>}

                <div style={{ position: "absolute", bottom: i === 0 ? 28 : 8, right: 8, fontFamily: "'DM Sans', sans-serif", fontSize: 9, color: "rgba(255,255,255,0.4)", background: "rgba(0,0,0,0.5)", borderRadius: 6, padding: "2px 6px" }}>
                  {formatSize(photo.size)}
                </div>
              </div>
            ))}

            {/* Add more button */}
            {photos.length < maxPhotos && !uploading && (
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{ border: "2px dashed rgba(201,169,110,0.2)", borderRadius: 14, aspectRatio: "4/3", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.2s", gap: 8 }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = "rgba(201,169,110,0.5)"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = "rgba(201,169,110,0.2)"}
              >
                <span style={{ fontSize: 28, color: "rgba(201,169,110,0.5)" }}>+</span>
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.25)" }}>Add more</span>
              </div>
            )}
          </div>

          {/* S3 info */}
          <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)" }}>
              🔒 Securely stored on AWS S3
            </span>
          </div>
        </div>
      )}
    </div>
  );
}