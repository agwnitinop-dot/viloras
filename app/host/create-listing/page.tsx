"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useUser, UserButton } from "@clerk/nextjs";
import { supabase } from "@/lib/supabase";

const amenitiesList = [
  { icon: "🏊", label: "Private pool" },
  { icon: "🌊", label: "Beachfront" },
  { icon: "🍳", label: "Full kitchen" },
  { icon: "📶", label: "Fast WiFi" },
  { icon: "🚗", label: "Free parking" },
  { icon: "❄️", label: "Air conditioning" },
  { icon: "🖥️", label: "Smart TV" },
  { icon: "🧺", label: "Washer & dryer" },
  { icon: "🔥", label: "BBQ grill" },
  { icon: "🏋️", label: "Gym access" },
  { icon: "🛁", label: "Hot tub" },
  { icon: "🌅", label: "Ocean view" },
  { icon: "🏔️", label: "Mountain view" },
  { icon: "🐾", label: "Pet friendly" },
  { icon: "🎵", label: "Sound system" },
  { icon: "🔒", label: "24/7 security" },
  { icon: "🛗", label: "Private elevator" },
  { icon: "🌴", label: "Garden" },
  { icon: "🎮", label: "Game room" },
  { icon: "📚", label: "Library" },
];

const propertyTypes = [
  { icon: "🏡", label: "Villa" },
  { icon: "🏙️", label: "Apartment" },
  { icon: "🛖", label: "Cabin" },
  { icon: "🏰", label: "Castle" },
  { icon: "🌴", label: "Bungalow" },
  { icon: "🏠", label: "House" },
  { icon: "🏨", label: "Suite" },
  { icon: "⛺", label: "Glamping" },
];

const steps = [
  { num: 1, label: "Property Type" },
  { num: 2, label: "Location" },
  { num: 3, label: "Details" },
  { num: 4, label: "Amenities" },
  { num: 5, label: "Photos" },
  { num: 6, label: "Pricing" },
  { num: 7, label: "Review & Publish" },
];

const samplePhotos = [
  "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=400&q=80",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&q=80",
  "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&q=80",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&q=80",
];

export default function CreateListing() {
  const { user } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [published, setPublished] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [selectedType, setSelectedType] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    city: "",
    country: "India",
    price: "",
    guests: 2,
    bedrooms: 1,
    beds: 1,
    baths: 1,
    min_nights: 1,
    max_nights: 30,
  });

  const update = (key: string, val: any) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const toggleAmenity = (label: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(label) ? prev.filter((a) => a !== label) : [...prev, label]
    );
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      if (file.size > 10 * 1024 * 1024) return; // 10MB limit
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) setPhotos((prev) => [...prev, result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleSamplePhoto = (img: string) => {
    setPhotos((prev) =>
      prev.includes(img) ? prev.filter((p) => p !== img) : [...prev, img]
    );
  };

  const handlePublish = async () => {
    setLoading(true);
    setPublishError("");
    try {
      const price = parseInt(form.price) || 0;
      const { error } = await supabase.from("properties").insert({
        title: form.title,
        description: form.description,
        location: `${form.city}, ${form.country}`,
        price,
        guests: form.guests,
        bedrooms: form.bedrooms,
        beds: form.beds,
        baths: form.baths,
        amenities: selectedAmenities,
        property_type: selectedType,
        image:
          photos[0] ||
          "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=800&q=80",
        rating: 0,
        reviews: 0,
        host_id: user?.id,
        host_name: user?.firstName,
        status: "active",
      });
      if (error) {
        setPublishError("Something went wrong. Please try again.");
        console.error("Supabase insert error:", error);
      } else {
        setPublished(true);
      }
    } catch (e) {
      setPublishError("Something went wrong. Please try again.");
      console.error(e);
    }
    setLoading(false);
  };

  const canNext = () => {
    if (currentStep === 1) return selectedType !== "";
    if (currentStep === 2) return form.city.trim() !== "" && form.location.trim() !== "";
    if (currentStep === 3) return form.title.trim() !== "" && form.description.trim() !== "";
    if (currentStep === 4) return selectedAmenities.length >= 3;
    if (currentStep === 5) return true;
    if (currentStep === 6) return form.price !== "" && parseInt(form.price) > 0;
    return true;
  };

  const validationHint = () => {
    if (currentStep === 1 && !selectedType) return "Please select a property type";
    if (currentStep === 2 && (!form.city.trim() || !form.location.trim()))
      return "Please fill in the address and city";
    if (currentStep === 3 && (!form.title.trim() || !form.description.trim()))
      return "Please add a title and description";
    if (currentStep === 4 && selectedAmenities.length < 3)
      return `Select at least 3 amenities (${selectedAmenities.length}/3)`;
    if (currentStep === 6 && (!form.price || parseInt(form.price) <= 0))
      return "Please set a valid price";
    return null;
  };

  // ─── PUBLISHED SCREEN ─────────────────────────────────
  if (published) {
    return (
      <main
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          background: "#080808",
          minHeight: "100vh",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,400&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap"
          rel="stylesheet"
        />
        <div style={{ textAlign: "center", padding: "40px 20px" }}>
          <div
            style={{
              width: 80,
              height: 80,
              background: "linear-gradient(135deg, #c9a96e, #a07840)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 36,
              margin: "0 auto 24px",
            }}
          >
            ✓
          </div>
          <h1
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: 48,
              fontWeight: 300,
              marginBottom: 12,
            }}
          >
            You're{" "}
            <em
              style={{
                background: "linear-gradient(135deg, #c9a96e, #f0d898)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              live!
            </em>
          </h1>
          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 16,
              color: "rgba(255,255,255,0.5)",
              maxWidth: 400,
              margin: "0 auto 40px",
            }}
          >
            Your property has been published on Vilora's and is now accepting
            bookings!
          </p>
          <div
            style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}
          >
            <Link href="/host/dashboard">
              <button
                style={{
                  background: "linear-gradient(135deg, #c9a96e, #a07840)",
                  color: "#080808",
                  border: "none",
                  borderRadius: 40,
                  padding: "14px 32px",
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                  letterSpacing: "0.5px",
                }}
              >
                Go to Dashboard →
              </button>
            </Link>
            <Link href="/">
              <button
                style={{
                  background: "transparent",
                  color: "rgba(255,255,255,0.5)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 40,
                  padding: "14px 32px",
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                View on Vilora's
              </button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // ─── MAIN FORM ────────────────────────────────────────
  return (
    <main
      style={{
        fontFamily: "'Cormorant Garamond', serif",
        background: "#080808",
        minHeight: "100vh",
        color: "#fff",
      }}
    >
      {/* Font loading via <link> instead of @import */}
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap"
        rel="stylesheet"
      />

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #c9a96e; border-radius: 2px; }

        .gold {
          background: linear-gradient(135deg, #c9a96e, #f0d898, #a07840);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .section-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 10px;
          letter-spacing: 4px;
          text-transform: uppercase;
          color: #c9a96e;
          display: block;
          margin-bottom: 8px;
        }

        /* NAV */
        .nav {
          background: rgba(8,8,8,0.98);
          border-bottom: 1px solid rgba(201,169,110,0.1);
          padding: 0 48px;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .nav-inner {
          max-width: 1000px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 72px;
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
        }
        .brand-circle {
          width: 34px; height: 34px;
          background: linear-gradient(135deg, #c9a96e, #a07840);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-family: 'Cormorant Garamond', serif;
          font-size: 18px; font-style: italic; font-weight: 600; color: #080808;
        }
        .brand-name {
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; font-weight: 600;
          letter-spacing: 5px; text-transform: uppercase;
          background: linear-gradient(135deg, #c9a96e, #f0d898);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* PROGRESS */
        .progress-wrap {
          background: #0d0d0d;
          border-bottom: 1px solid rgba(201,169,110,0.08);
          padding: 20px 48px;
        }
        .progress-inner { max-width: 1000px; margin: 0 auto; }
        .step-row { display: flex; align-items: center; gap: 0; }
        .step-item { display: flex; align-items: center; flex: 1; }
        .step-circle {
          width: 32px; height: 32px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-family: 'DM Sans', sans-serif;
          font-size: 12px; font-weight: 600; flex-shrink: 0;
          transition: all 0.3s;
        }
        .step-circle.done {
          background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808;
        }
        .step-circle.active {
          background: rgba(201,169,110,0.15); color: #c9a96e;
          border: 2px solid #c9a96e;
        }
        .step-circle.pending {
          background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.2);
          border: 1px solid rgba(255,255,255,0.08);
        }
        .step-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 11px; margin-left: 8px;
          transition: all 0.3s; white-space: nowrap;
        }
        .step-label.active { color: #c9a96e; }
        .step-label.done { color: rgba(255,255,255,0.5); }
        .step-label.pending { color: rgba(255,255,255,0.2); }
        .step-line {
          flex: 1; height: 1px;
          background: rgba(255,255,255,0.06); margin: 0 8px;
        }
        .step-line.done { background: rgba(201,169,110,0.3); }

        /* CONTENT */
        .content { max-width: 1000px; margin: 0 auto; padding: 48px; }
        .step-content { animation: fadeIn 0.3s ease; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: none; }
        }

        /* CARDS */
        .type-grid {
          display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 12px; margin-top: 24px;
        }
        .type-card {
          background: #0d0d0d;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 16px;
          padding: 20px 16px; text-align: center;
          cursor: pointer; transition: all 0.2s;
        }
        .type-card:hover { border-color: rgba(201,169,110,0.2); }
        .type-card.selected {
          background: rgba(201,169,110,0.08); border-color: #c9a96e;
        }
        .type-icon { font-size: 28px; margin-bottom: 8px; }
        .type-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; color: rgba(255,255,255,0.6);
        }
        .type-card.selected .type-label { color: #c9a96e; }

        /* INPUTS */
        .input-group { margin-bottom: 20px; }
        .input-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 11px; letter-spacing: 2px;
          text-transform: uppercase;
          color: rgba(201,169,110,0.6);
          margin-bottom: 8px; display: block;
        }
        .input-field {
          width: 100%; background: #0d0d0d;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 14px 18px; color: #fff;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px; outline: none;
          transition: border-color 0.2s;
        }
        .input-field:focus { border-color: rgba(201,169,110,0.4); }
        .input-field::placeholder { color: rgba(255,255,255,0.2); }
        textarea.input-field {
          min-height: 140px; resize: vertical; line-height: 1.6;
        }
        .input-row {
          display: grid; grid-template-columns: 1fr 1fr; gap: 16px;
        }
        select.input-field {
          cursor: pointer; appearance: none;
        }

        /* VALIDATION HINT */
        .validation-hint {
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          color: rgba(201,169,110,0.7);
          margin-top: 8px;
        }

        /* ERROR BANNER */
        .error-banner {
          background: rgba(220,60,60,0.1);
          border: 1px solid rgba(220,60,60,0.3);
          border-radius: 12px;
          padding: 14px 20px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          color: #f08080;
          margin-bottom: 20px;
        }

        /* COUNTER */
        .counter-wrap {
          display: flex; align-items: center;
          justify-content: space-between;
          padding: 18px 0;
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }
        .counter-info { font-family: 'DM Sans', sans-serif; }
        .counter-label {
          font-size: 14px; color: rgba(255,255,255,0.8); margin-bottom: 2px;
        }
        .counter-sub { font-size: 12px; color: rgba(255,255,255,0.3); }
        .counter-controls {
          display: flex; align-items: center; gap: 16px;
        }
        .counter-btn {
          width: 36px; height: 36px; border-radius: 50%;
          border: 1px solid rgba(201,169,110,0.3);
          background: transparent; color: #c9a96e;
          font-size: 18px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s;
        }
        .counter-btn:hover { background: rgba(201,169,110,0.1); }
        .counter-btn:disabled { opacity: 0.2; cursor: not-allowed; }
        .counter-val {
          font-family: 'Cormorant Garamond', serif;
          font-size: 22px; font-weight: 500;
          min-width: 30px; text-align: center;
        }

        /* AMENITIES */
        .amenity-grid {
          display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 10px; margin-top: 20px;
        }
        .amenity-pill {
          display: flex; align-items: center; gap: 8px;
          padding: 12px 14px;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 12px; cursor: pointer;
          transition: all 0.2s; background: #0d0d0d;
        }
        .amenity-pill:hover { border-color: rgba(201,169,110,0.2); }
        .amenity-pill.selected {
          background: rgba(201,169,110,0.08);
          border-color: rgba(201,169,110,0.4);
        }
        .amenity-icon { font-size: 18px; }
        .amenity-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 12px; color: rgba(255,255,255,0.5);
        }
        .amenity-pill.selected .amenity-label { color: #c9a96e; }

        /* PHOTO UPLOAD */
        .upload-zone {
          border: 2px dashed rgba(201,169,110,0.2);
          border-radius: 18px;
          padding: 60px 40px; text-align: center;
          cursor: pointer; transition: all 0.3s;
          background: rgba(201,169,110,0.02);
        }
        .upload-zone.drag-over {
          border-color: #c9a96e;
          background: rgba(201,169,110,0.06);
        }
        .upload-zone:hover { border-color: rgba(201,169,110,0.4); }
        .upload-icon { font-size: 48px; margin-bottom: 16px; }
        .upload-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 24px;
          margin-bottom: 8px;
        }
        .upload-sub {
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; color: rgba(255,255,255,0.3);
        }
        .upload-btn {
          background: linear-gradient(135deg, #c9a96e, #a07840);
          color: #080808; border: none; border-radius: 30px;
          padding: 10px 24px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; font-weight: 600;
          cursor: pointer; margin-top: 16px;
        }
        .photo-grid {
          display: grid; grid-template-columns: repeat(3, 1fr);
          gap: 12px; margin-top: 20px;
        }
        .photo-thumb {
          position: relative; border-radius: 12px;
          overflow: hidden; aspect-ratio: 4/3;
        }
        .photo-thumb img {
          width: 100%; height: 100%; object-fit: cover;
        }
        .photo-remove {
          position: absolute; top: 8px; right: 8px;
          background: rgba(0,0,0,0.7); border: none; color: #fff;
          border-radius: 50%; width: 28px; height: 28px;
          cursor: pointer; font-size: 12px;
        }
        .photo-main-badge {
          position: absolute; bottom: 8px; left: 8px;
          background: rgba(201,169,110,0.9); color: #080808;
          font-family: 'DM Sans', sans-serif;
          font-size: 9px; font-weight: 700;
          padding: 3px 8px; border-radius: 10px;
          letter-spacing: 1px; text-transform: uppercase;
        }

        /* PRICE */
        .price-input-wrap { position: relative; max-width: 300px; }
        .price-symbol {
          position: absolute; left: 18px; top: 50%;
          transform: translateY(-50%);
          font-family: 'Cormorant Garamond', serif;
          font-size: 24px; color: #c9a96e;
        }
        .price-input {
          padding-left: 42px !important;
          font-family: 'Cormorant Garamond', serif !important;
          font-size: 32px !important;
          font-weight: 500 !important;
        }

        /* REVIEW */
        .review-section {
          background: #0d0d0d;
          border: 1px solid rgba(201,169,110,0.1);
          border-radius: 18px; padding: 24px; margin-bottom: 16px;
        }
        .review-row {
          display: flex; justify-content: space-between;
          align-items: center;
          padding: 10px 0;
          border-bottom: 1px solid rgba(255,255,255,0.04);
          font-family: 'DM Sans', sans-serif; font-size: 14px;
        }
        .review-label { color: rgba(255,255,255,0.4); }
        .review-value { color: rgba(255,255,255,0.85); font-weight: 500; }
        .edit-link {
          color: #c9a96e; font-size: 12px; cursor: pointer;
          text-decoration: underline; text-underline-offset: 3px;
        }

        /* NAVIGATION FOOTER */
        .nav-footer {
          position: fixed; bottom: 0; left: 0; right: 0;
          background: rgba(8,8,8,0.98);
          border-top: 1px solid rgba(201,169,110,0.1);
          padding: 16px 48px;
          display: flex; justify-content: space-between; align-items: center;
          backdrop-filter: blur(20px);
        }
        .nav-footer-inner {
          max-width: 1000px; margin: 0 auto; width: 100%;
          display: flex; justify-content: space-between; align-items: center;
        }
        .btn-back {
          background: transparent;
          color: rgba(255,255,255,0.5);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 40px;
          padding: 12px 28px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px; cursor: pointer; transition: all 0.2s;
        }
        .btn-back:hover {
          border-color: rgba(201,169,110,0.3); color: #c9a96e;
        }
        .btn-next {
          background: linear-gradient(135deg, #c9a96e, #a07840);
          color: #080808; border: none; border-radius: 40px;
          padding: 12px 32px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px; font-weight: 600;
          cursor: pointer; transition: all 0.3s; letter-spacing: 0.5px;
        }
        .btn-next:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(201,169,110,0.3);
        }
        .btn-next:disabled {
          opacity: 0.3; cursor: not-allowed; transform: none;
          box-shadow: none;
        }
        .step-indicator {
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; color: rgba(255,255,255,0.3);
        }

        @media (max-width: 768px) {
          .type-grid { grid-template-columns: repeat(2, 1fr); }
          .amenity-grid { grid-template-columns: repeat(2, 1fr); }
          .photo-grid { grid-template-columns: repeat(2, 1fr); }
          .input-row { grid-template-columns: 1fr; }
          .content { padding: 24px 24px 100px; }
          .nav-footer { padding: 16px 24px; }
          .progress-wrap { padding: 16px 24px; }
          .step-label { display: none; }
          .nav { padding: 0 24px; }
        }
      `}</style>

      {/* Hidden file input for photo upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => handleFileSelect(e.target.files)}
      />

      {/* ─── NAVBAR ─────────────────────────────────── */}
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <div className="brand-circle">V</div>
            <span className="brand-name">Vilora's</span>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Link
              href="/host/dashboard"
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 13,
                color: "rgba(255,255,255,0.4)",
                textDecoration: "none",
              }}
            >
              ← Dashboard
            </Link>
            <UserButton />

          </div>
        </div>
      </nav>

      {/* ─── PROGRESS BAR ───────────────────────────── */}
      <div className="progress-wrap">
        <div className="progress-inner">
          <div className="step-row">
            {steps.map((step, i) => (
              <div key={step.num} className="step-item">
                <div
                  className={`step-circle ${
                    currentStep > step.num
                      ? "done"
                      : currentStep === step.num
                      ? "active"
                      : "pending"
                  }`}
                >
                  {currentStep > step.num ? "✓" : step.num}
                </div>
                <span
                  className={`step-label ${
                    currentStep > step.num
                      ? "done"
                      : currentStep === step.num
                      ? "active"
                      : "pending"
                  }`}
                >
                  {step.label}
                </span>
                {i < steps.length - 1 && (
                  <div
                    className={`step-line ${
                      currentStep > step.num ? "done" : ""
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── MAIN CONTENT ───────────────────────────── */}
      <div className="content" style={{ paddingBottom: 120 }}>

        {/* Publish error banner */}
        {publishError && <div className="error-banner">{publishError}</div>}

        {/* STEP 1 — Property Type */}
        {currentStep === 1 && (
          <div className="step-content">
            <span className="section-label">Step 1 of 7</span>
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 44,
                fontWeight: 300,
                marginBottom: 8,
              }}
            >
              What type of{" "}
              <em style={{ color: "#c9a96e" }}>property</em> is it?
            </h1>
            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 14,
                color: "rgba(255,255,255,0.4)",
                marginBottom: 8,
              }}
            >
              Select the category that best describes your property
            </p>
            <div className="type-grid">
              {propertyTypes.map((t) => (
                <div
                  key={t.label}
                  className={`type-card ${
                    selectedType === t.label ? "selected" : ""
                  }`}
                  onClick={() => setSelectedType(t.label)}
                >
                  <div className="type-icon">{t.icon}</div>
                  <div className="type-label">{t.label}</div>
                </div>
              ))}
            </div>
            {validationHint() && (
              <p className="validation-hint">{validationHint()}</p>
            )}
          </div>
        )}

        {/* STEP 2 — Location */}
        {currentStep === 2 && (
          <div className="step-content">
            <span className="section-label">Step 2 of 7</span>
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 44,
                fontWeight: 300,
                marginBottom: 8,
              }}
            >
              Where is your{" "}
              <em style={{ color: "#c9a96e" }}>property?</em>
            </h1>
            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 14,
                color: "rgba(255,255,255,0.4)",
                marginBottom: 32,
              }}
            >
              Enter the full address of your property
            </p>

            <div className="input-group">
              <label className="input-label">Full Address</label>
              <input
                className="input-field"
                type="text"
                placeholder="123 Beach Road, Bandra West"
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
              />
            </div>

            <div className="input-row">
              <div className="input-group">
                <label className="input-label">City</label>
                <input
                  className="input-field"
                  type="text"
                  placeholder="Mumbai"
                  value={form.city}
                  onChange={(e) => update("city", e.target.value)}
                />
              </div>
              <div className="input-group">
                <label className="input-label">Country</label>
                <select
                  className="input-field"
                  value={form.country}
                  onChange={(e) => update("country", e.target.value)}
                >
                  {[
                    "India", "United States", "United Kingdom", "UAE",
                    "Singapore", "Australia", "Canada", "France", "Italy",
                    "Greece", "Japan", "Bali, Indonesia", "Thailand", "Maldives",
                  ].map((c) => (
                    <option key={c} value={c} style={{ background: "#111" }}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {validationHint() && (
              <p className="validation-hint">{validationHint()}</p>
            )}

            <div
              style={{
                background: "#0d0d0d",
                border: "1px solid rgba(201,169,110,0.1)",
                borderRadius: 16,
                padding: "20px 24px",
                marginTop: 8,
              }}
            >
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 12,
                  color: "rgba(255,255,255,0.3)",
                  lineHeight: 1.7,
                }}
              >
                🔒 Your exact address is only shared with guests after a
                confirmed booking. Only the city/area is shown publicly.
              </p>
            </div>
          </div>
        )}

        {/* STEP 3 — Details */}
        {currentStep === 3 && (
          <div className="step-content">
            <span className="section-label">Step 3 of 7</span>
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 44,
                fontWeight: 300,
                marginBottom: 8,
              }}
            >
              Tell us about your{" "}
              <em style={{ color: "#c9a96e" }}>property</em>
            </h1>
            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 14,
                color: "rgba(255,255,255,0.4)",
                marginBottom: 32,
              }}
            >
              Add a title and description that will attract guests
            </p>

            <div className="input-group">
              <label className="input-label">Property Title</label>
              <input
                className="input-field"
                type="text"
                placeholder="e.g. Luxury Beachfront Villa with Private Pool"
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                maxLength={80}
              />
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 11,
                  color: "rgba(255,255,255,0.2)",
                  marginTop: 6,
                  textAlign: "right",
                }}
              >
                {form.title.length}/80
              </p>
            </div>

            <div className="input-group">
              <label className="input-label">Description</label>
              <textarea
                className="input-field"
                placeholder="Describe your property. What makes it special? What will guests love about it?"
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                maxLength={500}
              />
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 11,
                  color: "rgba(255,255,255,0.2)",
                  marginTop: 6,
                  textAlign: "right",
                }}
              >
                {form.description.length}/500
              </p>
            </div>

            <div
              style={{
                background: "#0d0d0d",
                border: "1px solid rgba(201,169,110,0.1)",
                borderRadius: 16,
                padding: "4px 0",
              }}
            >
              {[
                { key: "guests", label: "Maximum guests", sub: "How many guests can stay?", min: 1, max: 20 },
                { key: "bedrooms", label: "Bedrooms", sub: "How many bedrooms?", min: 0, max: 20 },
                { key: "beds", label: "Beds", sub: "How many beds total?", min: 1, max: 30 },
                { key: "baths", label: "Bathrooms", sub: "How many bathrooms?", min: 1, max: 15 },
              ].map((c) => (
                <div
                  key={c.key}
                  className="counter-wrap"
                  style={{ padding: "16px 20px" }}
                >
                  <div className="counter-info">
                    <div className="counter-label">{c.label}</div>
                    <div className="counter-sub">{c.sub}</div>
                  </div>
                  <div className="counter-controls">
                    <button
                      className="counter-btn"
                      disabled={(form as any)[c.key] <= c.min}
                      onClick={() => update(c.key, (form as any)[c.key] - 1)}
                    >
                      −
                    </button>
                    <span className="counter-val">
                      {(form as any)[c.key]}
                    </span>
                    <button
                      className="counter-btn"
                      disabled={(form as any)[c.key] >= c.max}
                      onClick={() => update(c.key, (form as any)[c.key] + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {validationHint() && (
              <p className="validation-hint" style={{ marginTop: 12 }}>
                {validationHint()}
              </p>
            )}
          </div>
        )}

        {/* STEP 4 — Amenities */}
        {currentStep === 4 && (
          <div className="step-content">
            <span className="section-label">Step 4 of 7</span>
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 44,
                fontWeight: 300,
                marginBottom: 8,
              }}
            >
              What does your place{" "}
              <em style={{ color: "#c9a96e" }}>offer?</em>
            </h1>
            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 14,
                color: "rgba(255,255,255,0.4)",
                marginBottom: 8,
              }}
            >
              Select at least 3 amenities · {selectedAmenities.length} selected
            </p>

            <div className="amenity-grid">
              {amenitiesList.map((a) => (
                <div
                  key={a.label}
                  className={`amenity-pill ${
                    selectedAmenities.includes(a.label) ? "selected" : ""
                  }`}
                  onClick={() => toggleAmenity(a.label)}
                >
                  <span className="amenity-icon">{a.icon}</span>
                  <span className="amenity-label">{a.label}</span>
                  {selectedAmenities.includes(a.label) && (
                    <span style={{ marginLeft: "auto", color: "#c9a96e", fontSize: 12 }}>
                      ✓
                    </span>
                  )}
                </div>
              ))}
            </div>

            {validationHint() && (
              <p className="validation-hint" style={{ marginTop: 12 }}>
                {validationHint()}
              </p>
            )}
          </div>
        )}

        {/* STEP 5 — Photos */}
        {currentStep === 5 && (
          <div className="step-content">
            <span className="section-label">Step 5 of 7</span>
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 44,
                fontWeight: 300,
                marginBottom: 8,
              }}
            >
              Add some{" "}
              <em style={{ color: "#c9a96e" }}>photos</em>
            </h1>
            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 14,
                color: "rgba(255,255,255,0.4)",
                marginBottom: 24,
              }}
            >
              Great photos help you get more bookings. Add at least 5 photos.
            </p>

            {/* Real drag-and-drop zone */}
            <div
              className={`upload-zone ${dragOver ? "drag-over" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="upload-icon">📸</div>
              <div className="upload-title">Drag photos here</div>
              <div className="upload-sub">or click to browse from your device</div>
              <div className="upload-sub" style={{ marginTop: 6 }}>
                JPG, PNG, WEBP · Max 10MB each
              </div>
              <button
                className="upload-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                Browse Photos
              </button>
            </div>

            {/* Uploaded photos grid */}
            {photos.length > 0 && (
              <div className="photo-grid" style={{ marginTop: 20 }}>
                {photos.map((img, i) => (
                  <div key={i} className="photo-thumb">
                    <img src={img} alt={`Upload ${i + 1}`} />
                    {i === 0 && (
                      <div className="photo-main-badge">Cover</div>
                    )}
                    <button
                      className="photo-remove"
                      onClick={() => removePhoto(i)}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Sample photos for demo */}
            <div style={{ marginTop: 24 }}>
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 12,
                  color: "rgba(255,255,255,0.3)",
                  marginBottom: 12,
                }}
              >
                Or use these sample photos for demo:
              </p>
              <div className="photo-grid">
                {samplePhotos.map((img, i) => {
                  const isSelected = photos.includes(img);
                  return (
                    <div
                      key={i}
                      className="photo-thumb"
                      onClick={() => toggleSamplePhoto(img)}
                      style={{
                        cursor: "pointer",
                        opacity: isSelected ? 1 : 0.5,
                        transition: "all 0.2s",
                        border: isSelected
                          ? "2px solid #c9a96e"
                          : "2px solid transparent",
                        borderRadius: 12,
                      }}
                    >
                      <img src={img} alt="" />
                      {i === 0 && isSelected && (
                        <div className="photo-main-badge">Cover</div>
                      )}
                      {isSelected && (
                        <div
                          style={{
                            position: "absolute",
                            top: 8,
                            right: 8,
                            background: "#c9a96e",
                            color: "#080808",
                            borderRadius: "50%",
                            width: 22,
                            height: 22,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          ✓
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 11,
                  color: "rgba(255,255,255,0.2)",
                  marginTop: 10,
                }}
              >
                {photos.length} photo{photos.length !== 1 ? "s" : ""} selected
              </p>
            </div>
          </div>
        )}

        {/* STEP 6 — Pricing */}
        {currentStep === 6 && (
          <div className="step-content">
            <span className="section-label">Step 6 of 7</span>
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 44,
                fontWeight: 300,
                marginBottom: 8,
              }}
            >
              Set your{" "}
              <em style={{ color: "#c9a96e" }}>price</em>
            </h1>
            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 14,
                color: "rgba(255,255,255,0.4)",
                marginBottom: 32,
              }}
            >
              You can change this anytime. Vilora's charges 10% commission per
              booking.
            </p>

            <div className="input-group">
              <label className="input-label">Price per night (USD)</label>
              <div className="price-input-wrap">
                <span className="price-symbol">$</span>
                <input
                  className="input-field price-input"
                  type="number"
                  placeholder="0"
                  value={form.price}
                  onChange={(e) => update("price", e.target.value)}
                  min={10}
                  max={10000}
                />
              </div>
            </div>

            {validationHint() && (
              <p className="validation-hint">{validationHint()}</p>
            )}

            {form.price && parseInt(form.price) > 0 && (
              <div
                style={{
                  background: "#0d0d0d",
                  border: "1px solid rgba(201,169,110,0.1)",
                  borderRadius: 16,
                  padding: "20px 24px",
                  marginTop: 8,
                }}
              >
                <p
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 12,
                    color: "rgba(255,255,255,0.3)",
                    marginBottom: 14,
                    letterSpacing: 1,
                    textTransform: "uppercase",
                  }}
                >
                  Earnings breakdown
                </p>
                {(() => {
                  const price = parseInt(form.price) || 0;
                  return [
                    { label: "Your price per night", value: `$${price}` },
                    { label: "Vilora's commission (10%)", value: `-$${Math.round(price * 0.1)}` },
                    { label: "You earn per night", value: `$${Math.round(price * 0.9)}`, bold: true, gold: true },
                    { label: "Monthly (20 nights avg)", value: `$${Math.round(price * 0.9 * 20)}`, bold: true, gold: true },
                  ].map((r) => (
                    <div
                      key={r.label}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "9px 0",
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: 14,
                      }}
                    >
                      <span style={{ color: "rgba(255,255,255,0.4)" }}>
                        {r.label}
                      </span>
                      <span
                        style={{
                          fontWeight: r.bold ? 600 : 400,
                          ...(r.gold
                            ? {
                                background:
                                  "linear-gradient(135deg, #c9a96e, #f0d898)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                              }
                            : { color: "rgba(255,255,255,0.8)" }),
                        }}
                      >
                        {r.value}
                      </span>
                    </div>
                  ));
                })()}
              </div>
            )}

            <div className="input-row" style={{ marginTop: 20 }}>
              <div className="input-group">
                <label className="input-label">Minimum nights</label>
                <input
                  className="input-field"
                  type="number"
                  value={form.min_nights}
                  onChange={(e) =>
                    update("min_nights", Math.max(1, parseInt(e.target.value) || 1))
                  }
                  min={1}
                  max={30}
                />
              </div>
              <div className="input-group">
                <label className="input-label">Maximum nights</label>
                <input
                  className="input-field"
                  type="number"
                  value={form.max_nights}
                  onChange={(e) =>
                    update("max_nights", Math.max(1, parseInt(e.target.value) || 1))
                  }
                  min={1}
                  max={365}
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 7 — Review & Publish */}
        {currentStep === 7 && (
          <div className="step-content">
            <span className="section-label">Step 7 of 7</span>
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 44,
                fontWeight: 300,
                marginBottom: 8,
              }}
            >
              Review &{" "}
              <em style={{ color: "#c9a96e" }}>publish</em>
            </h1>
            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 14,
                color: "rgba(255,255,255,0.4)",
                marginBottom: 32,
              }}
            >
              Review your listing before publishing it to the world!
            </p>

            {/* Preview card */}
            <div
              style={{
                background: "#0d0d0d",
                border: "1px solid rgba(201,169,110,0.15)",
                borderRadius: 20,
                overflow: "hidden",
                marginBottom: 24,
              }}
            >
              {photos[0] ? (
                <img
                  src={photos[0]}
                  alt=""
                  style={{ width: "100%", height: 240, objectFit: "cover" }}
                />
              ) : (
                <div
                  style={{
                    height: 240,
                    background: "rgba(201,169,110,0.05)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 40,
                  }}
                >
                  🏠
                </div>
              )}
              <div style={{ padding: "20px 24px" }}>
                <h3
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: 24,
                    marginBottom: 4,
                  }}
                >
                  {form.title || "Your Property Title"}
                </h3>
                <p
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 13,
                    color: "rgba(255,255,255,0.35)",
                    marginBottom: 12,
                  }}
                >
                  📍 {form.city}, {form.country}
                </p>
                <p
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: 28,
                    fontWeight: 500,
                    background: "linear-gradient(135deg, #c9a96e, #f0d898)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  ${parseInt(form.price) || "0"}
                  <span
                    style={{
                      fontFamily: "'DM Sans', sans-serif",
                      fontSize: 14,
                      color: "rgba(255,255,255,0.3)",
                      WebkitTextFillColor: "rgba(255,255,255,0.3)",
                    }}
                  >
                    {" "}
                    /night
                  </span>
                </p>
              </div>
            </div>

            {/* Details review */}
            <div className="review-section">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 12,
                }}
              >
                <h3
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: 20,
                  }}
                >
                  Property details
                </h3>
                <span
                  className="edit-link"
                  onClick={() => setCurrentStep(1)}
                >
                  Edit
                </span>
              </div>
              {[
                { label: "Type", value: selectedType || "Not selected" },
                {
                  label: "Location",
                  value: `${form.city}, ${form.country}`,
                },
                { label: "Guests", value: `${form.guests} guests max` },
                {
                  label: "Rooms",
                  value: `${form.bedrooms} bed · ${form.beds} beds · ${form.baths} bath`,
                },
                {
                  label: "Amenities",
                  value: `${selectedAmenities.length} selected`,
                },
                { label: "Photos", value: `${photos.length} photos` },
                {
                  label: "Price",
                  value: `$${parseInt(form.price) || 0}/night`,
                },
              ].map((r) => (
                <div key={r.label} className="review-row">
                  <span className="review-label">{r.label}</span>
                  <span className="review-value">{r.value}</span>
                </div>
              ))}
            </div>

            <div
              style={{
                background: "rgba(201,169,110,0.04)",
                border: "1px solid rgba(201,169,110,0.15)",
                borderRadius: 16,
                padding: "18px 22px",
                marginBottom: 24,
              }}
            >
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 13,
                  color: "rgba(255,255,255,0.5)",
                  lineHeight: 1.7,
                }}
              >
                By publishing, you agree to Vilora's{" "}
                <span
                  style={{
                    color: "#c9a96e",
                    textDecoration: "underline",
                    cursor: "pointer",
                  }}
                >
                  Host Terms of Service
                </span>{" "}
                and confirm that your listing is accurate and complies with
                local laws.
              </p>
            </div>

            {publishError && (
              <div className="error-banner">{publishError}</div>
            )}

            <button
              className="btn-next"
              style={{ width: "100%", padding: "16px", fontSize: 16, borderRadius: 14 }}
              onClick={handlePublish}
              disabled={loading}
            >
              {loading ? "Publishing..." : "🚀 Publish on Vilora's"}
            </button>
          </div>
        )}
      </div>

      {/* ─── BOTTOM NAVIGATION ──────────────────────── */}
      <div className="nav-footer">
        <div className="nav-footer-inner">
          <button
            className="btn-back"
            onClick={() =>
              currentStep > 1 && setCurrentStep((s) => s - 1)
            }
            style={{
              visibility: currentStep === 1 ? "hidden" : "visible",
            }}
          >
            ← Back
          </button>
          <span className="step-indicator">
            {currentStep} / {steps.length}
          </span>
          {currentStep < 7 ? (
            <button
              className="btn-next"
              onClick={() => setCurrentStep((s) => s + 1)}
              disabled={!canNext()}
            >
              Continue →
            </button>
          ) : (
            <button
              className="btn-next"
              onClick={handlePublish}
              disabled={loading}
            >
              {loading ? "Publishing..." : "🚀 Publish"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
