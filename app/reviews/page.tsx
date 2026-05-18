"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

interface Booking {
  id: number;
  property_id: number;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  created_at: string;
}

interface Review {
  id: number;
  booking_id: number;
  property_id: number;
  user_id: string;
  user_name: string;
  rating: number;
  cleanliness: number;
  location: number;
  checkin: number;
  communication: number;
  value: number;
  text: string;
  created_at: string;
  updated_at: string;
}

const propertyNames: { [key: number]: string } = {
  0: "Luxury Beachfront Villa", 1: "Modern Penthouse Suite",
  2: "Malibu Beach House", 3: "Mountain Retreat Cabin",
  4: "Tuscany Countryside Villa", 5: "Tokyo City Loft",
  6: "Santorini Cave Suite", 7: "Bali Jungle Treehouse",
};

const propertyImages: { [key: number]: string } = {
  0: "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=400&q=80",
  1: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&q=80",
  2: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=400&q=80",
  3: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&q=80",
  4: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&q=80",
  5: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=80",
  6: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400&q=80",
  7: "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400&q=80",
};

const ratingCategories = [
  { key: "cleanliness", label: "Cleanliness", icon: "🧹" },
  { key: "location", label: "Location", icon: "📍" },
  { key: "checkin", label: "Check-in", icon: "🔑" },
  { key: "communication", label: "Communication", icon: "💬" },
  { key: "value", label: "Value", icon: "💰" },
];

export default function ReviewsPage() {
  const { user } = useUser();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"write" | "my-reviews">("write");

  // Review form state
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [categories, setCategories] = useState({ cleanliness: 5, location: 5, checkin: 5, communication: 5, value: 5 });
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Edit state
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editCategories, setEditCategories] = useState({ cleanliness: 5, location: 5, checkin: 5, communication: 5, value: 5 });
  const [editText, setEditText] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Toast
  const [toast, setToast] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  useEffect(() => {
    if (user) { fetchData(); }
  }, [user]);

  function showToast(msg: string, type: "success" | "error" = "success") {
    setToast(msg); setToastType(type);
    setTimeout(() => setToast(""), 3500);
  }

  async function fetchData() {
    setLoading(true);
    const [bookingsRes, reviewsRes] = await Promise.all([
      supabase.from("bookings").select("*").eq("user_id", user?.id).eq("status", "completed").order("created_at", { ascending: false }),
      supabase.from("reviews").select("*").eq("user_id", user?.id).order("created_at", { ascending: false }),
    ]);
    setBookings(bookingsRes.data || []);
    setReviews(reviewsRes.data || []);
    setLoading(false);
  }

  function hasReview(bookingId: number) {
    return reviews.some(r => r.booking_id === bookingId);
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function canEdit(review: Review) {
    const diff = Date.now() - new Date(review.created_at).getTime();
    return diff < 48 * 60 * 60 * 1000; // 48 hours
  }

  async function handleSubmitReview() {
    if (!selectedBooking || !user || !reviewText.trim()) return;
    setSubmitting(true);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        booking_id: selectedBooking.id,
        property_id: selectedBooking.property_id,
        user_id: user.id,
        user_name: `${user.firstName} ${user.lastName}`,
        user_avatar: user.imageUrl,
        rating,
        ...categories,
        text: reviewText,
      }),
    });

    const data = await res.json();
    if (data.success) {
      setSubmitSuccess(true);
      showToast("⭐ Review submitted successfully!");
      fetchData();
      setTimeout(() => {
        setSubmitSuccess(false);
        setSelectedBooking(null);
        setReviewText("");
        setRating(5);
        setCategories({ cleanliness: 5, location: 5, checkin: 5, communication: 5, value: 5 });
      }, 2500);
    } else {
      showToast(data.error || "Failed to submit review", "error");
    }
    setSubmitting(false);
  }

  async function handleUpdateReview() {
    if (!editingReview || !user || !editText.trim()) return;
    setEditSubmitting(true);

    const res = await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingReview.id,
        user_id: user.id,
        rating: editRating,
        ...editCategories,
        text: editText,
      }),
    });

    const data = await res.json();
    if (data.success) {
      showToast("✅ Review updated!");
      setEditingReview(null);
      fetchData();
    } else {
      showToast("Failed to update review", "error");
    }
    setEditSubmitting(false);
  }

  async function handleDeleteReview(reviewId: number) {
    if (!confirm("Are you sure you want to delete this review?")) return;
    const res = await fetch(`/api/reviews?id=${reviewId}&user_id=${user?.id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      showToast("🗑️ Review deleted");
      fetchData();
    } else {
      showToast("Failed to delete review", "error");
    }
  }

  function startEdit(review: Review) {
    setEditingReview(review);
    setEditRating(review.rating);
    setEditText(review.text);
    setEditCategories({
      cleanliness: review.cleanliness || 5,
      location: review.location || 5,
      checkin: review.checkin || 5,
      communication: review.communication || 5,
      value: review.value || 5,
    });
  }

  const pendingReviews = bookings.filter(b => !hasReview(b.id));

  if (!user) return (
    <div style={{ minHeight: "100vh", background: "#080808", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "#fff", fontFamily: "'DM Sans', sans-serif" }}>Please sign in.</p>
    </div>
  );

  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #c9a96e; border-radius: 2px; }
        .gold { background: linear-gradient(135deg, #c9a96e, #f0d898, #a07840); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .nav { background: rgba(8,8,8,0.98); border-bottom: 1px solid rgba(201,169,110,0.1); padding: 0 48px; position: sticky; top: 0; z-index: 100; }
        .nav-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 72px; }
        .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .brand-circle { width: 34px; height: 34px; background: linear-gradient(135deg, #c9a96e, #a07840); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Cormorant Garamond', serif; font-size: 18px; font-style: italic; font-weight: 600; color: #080808; }
        .brand-name { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 5px; text-transform: uppercase; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .tab { flex: 1; padding: 12px; border-radius: 10px; border: none; background: transparent; color: rgba(255,255,255,0.4); font-family: 'DM Sans', sans-serif; font-size: 13px; cursor: pointer; transition: all 0.2s; }
        .tab.active { background: rgba(201,169,110,0.12); color: #c9a96e; border: 1px solid rgba(201,169,110,0.2); }
        .booking-select-card { background: #0d0d0d; border: 2px solid rgba(255,255,255,0.06); border-radius: 16px; padding: 18px; margin-bottom: 12px; cursor: pointer; transition: all 0.2s; display: flex; gap: 16px; align-items: center; }
        .booking-select-card:hover { border-color: rgba(201,169,110,0.3); }
        .booking-select-card.selected { border-color: #c9a96e; background: rgba(201,169,110,0.05); }
        .star-btn { background: none; border: none; font-size: 32px; cursor: pointer; transition: transform 0.1s; padding: 2px 4px; line-height: 1; }
        .star-btn:hover { transform: scale(1.15); }
        .cat-star { background: none; border: none; font-size: 20px; cursor: pointer; transition: transform 0.1s; padding: 1px 2px; line-height: 1; }
        .cat-star:hover { transform: scale(1.1); }
        .review-textarea { width: 100%; background: #1a1a1a; border: 1px solid rgba(201,169,110,0.2); border-radius: 14px; color: #fff; font-family: 'Cormorant Garamond', serif; font-size: 17px; padding: 18px 20px; resize: vertical; min-height: 140px; outline: none; line-height: 1.7; transition: border-color 0.2s; }
        .review-textarea:focus { border-color: rgba(201,169,110,0.5); box-shadow: 0 0 0 3px rgba(201,169,110,0.06); }
        .review-textarea::placeholder { color: rgba(255,255,255,0.2); font-style: italic; }
        .submit-btn { background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; border-radius: 40px; padding: 15px 36px; font-size: 14px; font-weight: 700; cursor: pointer; font-family: 'DM Sans', sans-serif; letter-spacing: 1px; text-transform: uppercase; transition: all 0.3s; display: flex; align-items: center; gap: 10px; }
        .submit-btn:hover { opacity: 0.9; box-shadow: 0 8px 24px rgba(201,169,110,0.35); transform: translateY(-1px); }
        .submit-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
        .review-card { background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 24px; margin-bottom: 16px; transition: all 0.3s; }
        .review-card:hover { border-color: rgba(201,169,110,0.15); }
        .toast { position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%); border-radius: 40px; padding: 14px 28px; font-family: 'DM Sans', sans-serif; font-size: 14px; z-index: 1000; box-shadow: 0 8px 32px rgba(0,0,0,0.5); animation: slideUp 0.3s ease; white-space: nowrap; }
        .toast-success { background: #0f0f0f; border: 1px solid rgba(201,169,110,0.3); color: #fff; }
        .toast-error { background: rgba(200,60,60,0.15); border: 1px solid rgba(200,60,60,0.3); color: #ff8888; }
        @keyframes slideUp { from { transform: translateX(-50%) translateY(20px); opacity: 0; } to { transform: translateX(-50%) translateY(0); opacity: 1; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(8px); z-index: 500; display: flex; align-items: center; justify-content: center; padding: 24px; overflow-y: auto; }
        .modal-box { background: #0f0f0f; border: 1px solid rgba(201,169,110,0.25); border-radius: 24px; padding: 40px; max-width: 560px; width: 100%; }
        @media (max-width: 768px) { .nav { padding: 0 24px; } }
      `}</style>

      {/* TOAST */}
      {toast && <div className={`toast toast-${toastType}`}>{toast}</div>}

      {/* EDIT MODAL */}
      {editingReview && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setEditingReview(null)}>
          <div className="modal-box">
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 400, marginBottom: 6 }}>Edit Review</h2>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", marginBottom: 28 }}>{propertyNames[editingReview.property_id]}</p>

            {/* Overall rating */}
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "rgba(201,169,110,0.7)", marginBottom: 10 }}>Overall Rating</p>
            <div style={{ display: "flex", gap: 4, marginBottom: 24 }}>
              {[1,2,3,4,5].map(s => (
                <button key={s} className="star-btn" onClick={() => setEditRating(s)}>
                  {s <= editRating ? "⭐" : "☆"}
                </button>
              ))}
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.5)", marginLeft: 8, alignSelf: "center" }}>{editRating}/5</span>
            </div>

            {/* Category ratings */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
              {ratingCategories.map(cat => (
                <div key={cat.key} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: "12px 14px" }}>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 6 }}>{cat.icon} {cat.label}</p>
                  <div style={{ display: "flex", gap: 2 }}>
                    {[1,2,3,4,5].map(s => (
                      <button key={s} className="cat-star"
                        onClick={() => setEditCategories(prev => ({ ...prev, [cat.key]: s }))}>
                        {s <= (editCategories as any)[cat.key] ? "⭐" : "☆"}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <textarea
              className="review-textarea"
              value={editText}
              onChange={e => setEditText(e.target.value)}
              placeholder="Share your experience..."
            />

            <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
              <button onClick={() => setEditingReview(null)}
                style={{ flex: 1, background: "transparent", color: "rgba(255,255,255,0.4)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "12px", fontFamily: "'DM Sans', sans-serif", fontSize: 13, cursor: "pointer" }}>
                Cancel
              </button>
              <button onClick={handleUpdateReview} disabled={editSubmitting || !editText.trim()} className="submit-btn" style={{ flex: 1, justifyContent: "center" }}>
                {editSubmitting ? <div style={{ width: 14, height: 14, border: "2px solid #080808", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> : "Update Review"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NAVBAR */}
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <div className="brand-circle">V</div>
            <span className="brand-name">Vilora's</span>
          </Link>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Link href="/dashboard" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>← Dashboard</Link>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "48px 24px" }}>
        <div style={{ marginBottom: 40 }}>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", color: "#c9a96e", display: "block", marginBottom: 10 }}>Reviews</span>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 44, fontWeight: 300, marginBottom: 8 }}>
            Share your <em style={{ color: "#c9a96e" }}>experience</em>
          </h1>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.35)" }}>
            Your honest feedback helps other travelers find perfect stays
          </p>
        </div>

        {/* TABS */}
        <div style={{ display: "flex", gap: 4, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: 4, marginBottom: 32 }}>
          <button className={`tab ${activeTab === "write" ? "active" : ""}`} onClick={() => setActiveTab("write")}>
            ✍️ Write Review {pendingReviews.length > 0 && <span style={{ background: "#c9a96e", color: "#080808", borderRadius: "50%", width: 18, height: 18, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, marginLeft: 6 }}>{pendingReviews.length}</span>}
          </button>
          <button className={`tab ${activeTab === "my-reviews" ? "active" : ""}`} onClick={() => setActiveTab("my-reviews")}>
            ⭐ My Reviews ({reviews.length})
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ width: 36, height: 36, border: "3px solid rgba(201,169,110,0.2)", borderTopColor: "#c9a96e", borderRadius: "50%", margin: "0 auto 16px", animation: "spin 1s linear infinite" }} />
          </div>
        ) : (
          <>
            {/* WRITE REVIEW TAB */}
            {activeTab === "write" && (
              <div>
                {pendingReviews.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "80px 20px", background: "#0d0d0d", borderRadius: 20, border: "1px solid rgba(201,169,110,0.1)" }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>🏝️</div>
                    <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, marginBottom: 8 }}>No stays to review</h2>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.35)", marginBottom: 24 }}>Complete a stay to leave your first review</p>
                    <Link href="/" style={{ display: "inline-block", background: "linear-gradient(135deg, #c9a96e, #a07840)", color: "#080808", borderRadius: 40, padding: "12px 32px", fontSize: 13, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", textDecoration: "none" }}>
                      Explore Properties
                    </Link>
                  </div>
                ) : (
                  <div>
                    {/* Step 1: Select booking */}
                    {!selectedBooking ? (
                      <div>
                        <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 400, marginBottom: 20 }}>
                          Select a stay to review
                        </h2>
                        {pendingReviews.map(b => (
                          <div key={b.id} className="booking-select-card" onClick={() => setSelectedBooking(b)}>
                            <img src={propertyImages[b.property_id] || propertyImages[0]} alt=""
                              style={{ width: 80, height: 60, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
                            <div style={{ flex: 1 }}>
                              <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, marginBottom: 4 }}>{propertyNames[b.property_id]}</p>
                              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>
                                {formatDate(b.check_in)} → {formatDate(b.check_out)} · {b.guests} guests
                              </p>
                            </div>
                            <span style={{ color: "#c9a96e", fontSize: 20 }}>→</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div>
                        {/* Back button */}
                        <button onClick={() => setSelectedBooking(null)}
                          style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif", fontSize: 13, cursor: "pointer", marginBottom: 24, display: "flex", alignItems: "center", gap: 6, padding: 0 }}>
                          ← Back
                        </button>

                        {submitSuccess ? (
                          <div style={{ textAlign: "center", padding: "60px 20px", background: "#0d0d0d", borderRadius: 20, border: "1px solid rgba(201,169,110,0.2)" }}>
                            <div style={{ fontSize: 56, marginBottom: 16 }}>⭐</div>
                            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, marginBottom: 8 }}>Review Submitted!</h2>
                            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)" }}>Thank you for sharing your experience</p>
                          </div>
                        ) : (
                          <div>
                            {/* Property info */}
                            <div style={{ display: "flex", gap: 16, alignItems: "center", background: "#0d0d0d", border: "1px solid rgba(201,169,110,0.12)", borderRadius: 16, padding: "18px 20px", marginBottom: 32 }}>
                              <img src={propertyImages[selectedBooking.property_id] || propertyImages[0]} alt=""
                                style={{ width: 72, height: 56, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
                              <div>
                                <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, marginBottom: 4 }}>{propertyNames[selectedBooking.property_id]}</p>
                                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>
                                  {formatDate(selectedBooking.check_in)} → {formatDate(selectedBooking.check_out)}
                                </p>
                              </div>
                            </div>

                            {/* Overall rating */}
                            <div style={{ marginBottom: 32 }}>
                              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: "rgba(201,169,110,0.7)", marginBottom: 14 }}>Overall Rating</p>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                {[1,2,3,4,5].map(s => (
                                  <button key={s} className="star-btn"
                                    onMouseEnter={() => setHoverRating(s)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    onClick={() => setRating(s)}>
                                    {s <= (hoverRating || rating) ? "⭐" : "☆"}
                                  </button>
                                ))}
                                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, color: "#c9a96e", marginLeft: 8 }}>
                                  {["", "Poor", "Fair", "Good", "Great", "Perfect!"][hoverRating || rating]}
                                </span>
                              </div>
                            </div>

                            {/* Category ratings */}
                            <div style={{ marginBottom: 32 }}>
                              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: "rgba(201,169,110,0.7)", marginBottom: 14 }}>Rate by Category</p>
                              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                                {ratingCategories.map(cat => (
                                  <div key={cat.key} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "14px 16px" }}>
                                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 8 }}>{cat.icon} {cat.label}</p>
                                    <div style={{ display: "flex", gap: 2 }}>
                                      {[1,2,3,4,5].map(s => (
                                        <button key={s} className="cat-star"
                                          onClick={() => setCategories(prev => ({ ...prev, [cat.key]: s }))}>
                                          {s <= (categories as any)[cat.key] ? "⭐" : "☆"}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Review text */}
                            <div style={{ marginBottom: 28 }}>
                              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: "rgba(201,169,110,0.7)", marginBottom: 14 }}>Your Review</p>
                              <textarea
                                className="review-textarea"
                                value={reviewText}
                                onChange={e => setReviewText(e.target.value)}
                                placeholder="Describe your stay... What did you love? What could be improved?"
                              />
                              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.2)", marginTop: 8, textAlign: "right" }}>
                                {reviewText.length}/500 characters
                              </p>
                            </div>

                            {/* Submit */}
                            <div style={{ display: "flex", gap: 12 }}>
                              <button onClick={() => setSelectedBooking(null)}
                                style={{ background: "transparent", color: "rgba(255,255,255,0.4)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 40, padding: "14px 28px", fontFamily: "'DM Sans', sans-serif", fontSize: 13, cursor: "pointer" }}>
                                Cancel
                              </button>
                              <button onClick={handleSubmitReview} disabled={submitting || !reviewText.trim()} className="submit-btn">
                                {submitting
                                  ? <div style={{ width: 14, height: 14, border: "2px solid #080808", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                                  : <>Submit Review ⭐</>}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* MY REVIEWS TAB */}
            {activeTab === "my-reviews" && (
              <div>
                {reviews.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "80px 20px", background: "#0d0d0d", borderRadius: 20, border: "1px solid rgba(201,169,110,0.1)" }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>⭐</div>
                    <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, marginBottom: 8 }}>No reviews yet</h2>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.35)" }}>Your submitted reviews will appear here</p>
                  </div>
                ) : (
                  reviews.map(r => (
                    <div key={r.id} className="review-card">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                          <img src={propertyImages[r.property_id] || propertyImages[0]} alt=""
                            style={{ width: 56, height: 44, borderRadius: 8, objectFit: "cover" }} />
                          <div>
                            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, marginBottom: 3 }}>{propertyNames[r.property_id]}</p>
                            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)" }}>
                              {formatDate(r.created_at)}
                              {canEdit(r) && <span style={{ color: "#c9a96e", marginLeft: 8 }}>· Editable</span>}
                            </p>
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 8 }}>
                          {canEdit(r) && (
                            <button onClick={() => startEdit(r)}
                              style={{ background: "rgba(201,169,110,0.08)", border: "1px solid rgba(201,169,110,0.2)", borderRadius: 8, padding: "6px 14px", color: "#c9a96e", fontFamily: "'DM Sans', sans-serif", fontSize: 12, cursor: "pointer" }}>
                              ✏️ Edit
                            </button>
                          )}
                          <button onClick={() => handleDeleteReview(r.id)}
                            style={{ background: "rgba(200,60,60,0.08)", border: "1px solid rgba(200,60,60,0.2)", borderRadius: 8, padding: "6px 14px", color: "#e07070", fontFamily: "'DM Sans', sans-serif", fontSize: 12, cursor: "pointer" }}>
                            🗑️ Delete
                          </button>
                        </div>
                      </div>

                      {/* Stars */}
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                        <span style={{ color: "#c9a96e", fontSize: 16 }}>{"⭐".repeat(r.rating)}</span>
                        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.5)" }}>{r.rating}/5</span>
                      </div>

                      {/* Category ratings */}
                      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 14 }}>
                        {ratingCategories.map(cat => (
                          <div key={cat.key} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)" }}>
                            {cat.icon} {cat.label}: <span style={{ color: "#c9a96e" }}>{(r as any)[cat.key] || 5}★</span>
                          </div>
                        ))}
                      </div>

                      <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, lineHeight: 1.7, color: "rgba(255,255,255,0.7)", fontStyle: "italic" }}>"{r.text}"</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}