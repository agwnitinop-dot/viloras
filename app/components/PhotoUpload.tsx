"use client";

import { useCallback, useRef, useState } from "react";

export type UploadedPhoto = {
  url: string;
  key: string;
  name: string;
  size: number;
};

type PhotoUploadProps = {
  onPhotosChange: (photos: UploadedPhoto[]) => void;
  maxPhotos?: number;
  folder?: string;
};

const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Upload failed";
}

export default function PhotoUpload({
  onPhotosChange,
  maxPhotos = 10,
  folder = "properties",
}: PhotoUploadProps) {
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadFile = useCallback(
    async (file: File): Promise<UploadedPhoto | null> => {
      try {
        const res = await fetch("/api/s3-upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type,
            folder,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || "Could not prepare upload");

        const uploadRes = await fetch(data.presignedUrl, {
          method: "PUT",
          body: file,
          headers: {
            "Content-Type": file.type,
            "Cache-Control": "max-age=31536000",
          },
        });

        if (!uploadRes.ok) throw new Error("Upload to S3 failed");

        return {
          url: data.publicUrl,
          key: data.key,
          name: file.name,
          size: file.size,
        };
      } catch (err) {
        console.error("Upload error:", err);
        setError(getErrorMessage(err));
        return null;
      }
    },
    [folder]
  );

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      setError("");
      const fileArray = Array.from(files);

      if (photos.length + fileArray.length > maxPhotos) {
        setError(`Maximum ${maxPhotos} photos allowed`);
        return;
      }

      const validFiles = fileArray.filter((file) => {
        if (!allowedTypes.includes(file.type)) {
          setError("Only JPG, PNG and WebP images are allowed");
          return false;
        }

        if (file.size > 10 * 1024 * 1024) {
          setError("Each photo must be under 10MB");
          return false;
        }

        return true;
      });

      if (validFiles.length === 0) return;

      setUploading(true);

      const uploaded: UploadedPhoto[] = [];
      for (const file of validFiles) {
        setUploadProgress((prev) => ({ ...prev, [file.name]: 0 }));

        const result = await uploadFile(file);
        if (result) {
          uploaded.push(result);
          setUploadProgress((prev) => ({ ...prev, [file.name]: 100 }));
        }
      }

      const newPhotos = [...photos, ...uploaded];
      setPhotos(newPhotos);
      onPhotosChange(newPhotos);
      setUploading(false);
      setUploadProgress({});
    },
    [maxPhotos, onPhotosChange, photos, uploadFile]
  );

  const removePhoto = async (index: number) => {
    const photo = photos[index];
    try {
      await fetch("/api/s3-upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: photo.key }),
      });
    } catch (err) {
      console.error("Delete error:", err);
    }

    const newPhotos = photos.filter((_, i) => i !== index);
    setPhotos(newPhotos);
    onPhotosChange(newPhotos);
  };

  const movePhoto = (from: number, to: number) => {
    const newPhotos = [...photos];
    const [moved] = newPhotos.splice(from, 1);
    newPhotos.splice(to, 0, moved);
    setPhotos(newPhotos);
    onPhotosChange(newPhotos);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @keyframes uploadPulse {
          0%, 100% { opacity: 0.35; transform: translateY(0); }
          50% { opacity: 1; transform: translateY(-3px); }
        }
        .upload-zone { border: 2px dashed rgba(201,169,110,0.25); border-radius: 18px; padding: 52px 40px; text-align: center; cursor: pointer; transition: all 0.3s; background: rgba(201,169,110,0.02); }
        .upload-zone:hover { border-color: rgba(201,169,110,0.5); background: rgba(201,169,110,0.04); }
        .upload-zone.drag { border-color: #c9a96e; background: rgba(201,169,110,0.08); transform: scale(1.01); }
        .upload-zone.disabled { opacity: 0.4; cursor: not-allowed; }
        .photo-grid-upload { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px; margin-top: 20px; }
        .photo-item { position: relative; border-radius: 12px; overflow: hidden; aspect-ratio: 4/3; border: 2px solid transparent; transition: all 0.2s; }
        .photo-item.cover { border-color: #c9a96e; }
        .photo-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .photo-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0); transition: background 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .photo-item:hover .photo-overlay { background: rgba(0,0,0,0.5); }
        .photo-btn { background: rgba(8,8,8,0.8); border: 1px solid rgba(255,255,255,0.2); color: #fff; border-radius: 8px; padding: 6px 10px; font-size: 12px; cursor: pointer; opacity: 0; transition: opacity 0.2s; font-family: 'DM Sans', sans-serif; }
        .photo-item:hover .photo-btn { opacity: 1; }
        .photo-btn.delete { border-color: rgba(220,50,50,0.4); color: #e07070; }
        .photo-btn.delete:hover { background: rgba(220,50,50,0.2); }
        .cover-badge { position: absolute; bottom: 8px; left: 8px; background: rgba(201,169,110,0.9); color: #080808; font-size: 9px; font-weight: 700; padding: 3px 8px; border-radius: 8px; letter-spacing: 1px; text-transform: uppercase; }
        .progress-bar { position: absolute; bottom: 0; left: 0; right: 0; height: 3px; background: rgba(255,255,255,0.1); }
        .progress-fill { height: 100%; background: linear-gradient(135deg, #c9a96e, #f0d898); transition: width 0.3s; }
        .uploading-item { border-radius: 12px; overflow: hidden; aspect-ratio: 4/3; background: #151515; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; position: relative; }
        .error-msg { background: rgba(220,50,50,0.08); border: 1px solid rgba(220,50,50,0.2); border-radius: 10px; padding: 10px 16px; color: #e07070; font-size: 13px; margin-top: 12px; }
        .tips-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 16px; }
        .tip-item { display: flex; align-items: center; gap: 8px; font-size: 12px; color: rgba(255,255,255,0.3); }
      `}</style>

      {photos.length < maxPhotos && (
        <div
          className={`upload-zone ${dragOver ? "drag" : ""} ${uploading ? "disabled" : ""}`}
          onClick={() => !uploading && fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          <div style={{ fontSize: 44, marginBottom: 14 }}>📸</div>
          <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, marginBottom: 8, color: "rgba(255,255,255,0.8)" }}>
            {uploading ? "Uploading..." : "Drag photos here"}
          </p>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", marginBottom: 16 }}>
            or click to browse · {photos.length}/{maxPhotos} photos
          </p>
          {!uploading && (
            <button
              style={{ background: "linear-gradient(135deg, #c9a96e, #a07840)", color: "#080808", border: "none", borderRadius: 30, padding: "10px 24px", fontSize: 13, fontWeight: 600, cursor: "pointer", letterSpacing: "0.5px" }}
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              Choose Photos
            </button>
          )}
          {uploading && (
            <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
              {[1, 2, 3].map((i) => (
                <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "#c9a96e", animation: `uploadPulse 0.9s ${i * 0.15}s ease infinite` }} />
              ))}
            </div>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        style={{ display: "none" }}
        onChange={(e) => e.target.files && handleFiles(e.target.files)}
      />

      {error && <div className="error-msg">⚠️ {error}</div>}

      {photos.length === 0 && (
        <div className="tips-grid">
          {[
            { icon: "🌅", tip: "Use natural lighting" },
            { icon: "📐", tip: "Shoot wide angles" },
            { icon: "🧹", tip: "Clean and declutter" },
            { icon: "🏊", tip: "Show all amenities" },
          ].map((tip) => (
            <div key={tip.tip} className="tip-item">
              <span>{tip.icon}</span>
              <span>{tip.tip}</span>
            </div>
          ))}
        </div>
      )}

      {photos.length > 0 && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "16px 0 12px" }}>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", letterSpacing: 1, textTransform: "uppercase" }}>
              {photos.length} photo{photos.length > 1 ? "s" : ""} uploaded
            </p>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.25)" }}>First photo = cover image</p>
          </div>
          <div className="photo-grid-upload">
            {photos.map((photo, i) => (
              <div key={photo.key} className={`photo-item ${i === 0 ? "cover" : ""}`}>
                <img src={photo.url} alt={photo.name} />
                {i === 0 && <div className="cover-badge">Cover</div>}
                <div className="photo-overlay">
                  {i > 0 && (
                    <button className="photo-btn" onClick={() => movePhoto(i, i - 1)} title="Move left">
                      ←
                    </button>
                  )}
                  <button className="photo-btn delete" onClick={() => removePhoto(i)} title="Remove">
                    ✕
                  </button>
                  {i < photos.length - 1 && (
                    <button className="photo-btn" onClick={() => movePhoto(i, i + 1)} title="Move right">
                      →
                    </button>
                  )}
                </div>
              </div>
            ))}

            {Object.entries(uploadProgress).map(([name, progress]) => (
              <div key={name} className="uploading-item">
                <div style={{ fontSize: 24 }}>⏳</div>
                <p style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", textAlign: "center", padding: "0 8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", width: "100%" }}>
                  {name}
                </p>
                <div className="progress-bar" style={{ position: "relative", width: "80%", borderRadius: 2 }}>
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
