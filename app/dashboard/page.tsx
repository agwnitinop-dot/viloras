"use client";

import { useEffect, useState } from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { formatINR } from "@/lib/preferences";

interface Booking {
  id: number;
  property_id: number;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  created_at: string;
  cancelled_at?: string;
}

interface Review {
  booking_id: number;
  property_id: number;
  rating: number;
  text: string;
}

const propertyImages: { [key: number]: string } = {
  0: "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=400&q=80",
  1: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&q=80",
  2: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=400&q=80",
  3: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&q=80",
};

const propertyNames: { [key: number]: string } = {
  0: "Luxury Beachfront Villa",
  1: "Modern Penthouse Suite",
  2: "Malibu Beach House",
  3: "Mountain Retreat Cabin",
};

const propertyLocations: { [key: number]: string } = {
  0: "Miami, Florida",
  1: "Manhattan, New York",
  2: "Malibu, California",
  3: "Aspen, Colorado",
};

export default function GuestDashboard() {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState("bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");

  // Review modal state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Cancel modal state
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelBooking, setCancelBooking] = useState<Booking | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  // Toast
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (user) {
      fetchBookings();
      fetchReviews();
    }
  }, [user]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function fetchBookings() {
    setLoading(true);
    const { data } = await supabase
      .from("bookings")
      .select("*")
      .eq("user_id", user?.id)
      .order("created_at", { ascending: false });
    setBookings(data || []);
    setLoading(false);
  }

  async function fetchReviews() {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .eq("user_id", user?.id);
    setReviews(data || []);
  }

  async function handleCancelBooking() {
    if (!cancelBooking) return;
    setCancelLoading(true);
    const { error } = await supabase
      .from("bookings")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
      .eq("id", cancelBooking.id);
    if (!error) {
      setBookings(prev => prev.map(b => b.id === cancelBooking.id ? { ...b, status: "cancelled" } : b));
      showToast("✅ Booking cancelled successfully");
    } else {
      showToast("❌ Failed to cancel booking");
    }
    setCancelLoading(false);
    setShowCancelModal(false);
    setCancelBooking(null);
  }

  async function handleSubmitReview() {
    if (!reviewBooking || !user) return;
    setReviewLoading(true);
    const { error } = await supabase.from("reviews").insert({
      booking_id: reviewBooking.id,
      property_id: reviewBooking.property_id,
      user_id: user.id,
      user_name: `${user.firstName} ${user.lastName}`,
      rating: reviewRating,
      text: reviewText,
    });
    if (!error) {
      setReviewSuccess(true);
      fetchReviews();
      showToast("⭐ Review submitted successfully!");
      setTimeout(() => {
        setShowReviewModal(false);
        setReviewSuccess(false);
        setReviewText("");
        setReviewRating(5);
      }, 2000);
    } else {
      showToast("❌ Failed to submit review");
    }
    setReviewLoading(false);
  }

  function getNights(checkIn: string, checkOut: string) {
    return Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000);
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function hasReview(bookingId: number) {
    return reviews.some(r => r.booking_id === bookingId);
  }

  const filteredBookings = filterStatus === "all" ? bookings : bookings.filter(b => b.status === filterStatus);
  const upcomingCount = bookings.filter(b => b.status === "confirmed" || b.status === "pending").length;
  const completedCount = bookings.filter(b => b.status === "completed").length;
  const totalSpent = bookings.filter(b => b.status !== "cancelled").reduce((s, b) => s + b.total_price, 0);

  if (!user) return (
    <div style={{ minHeight: "100vh", background: "#080808", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "#fff", fontFamily: "'DM Sans', sans-serif" }}>Please sign in to view your dashboard.</p>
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
        .section-label { font-family: 'DM Sans', sans-serif; font-size: 10px; letter-spacing: 4px; text-transform: uppercase; color: #c9a96e; }
        .nav { background: rgba(8,8,8,0.98); border-bottom: 1px solid rgba(201,169,110,0.1); padding: 0 48px; position: sticky; top: 0; z-index: 100; }
        .nav-inner { max-width: 1400px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 72px; }
        .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .brand-circle { width: 34px; height: 34px; background: linear-gradient(135deg, #c9a96e, #a07840); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Cormorant Garamond', serif; font-size: 18px; font-style: italic; font-weight: 600; color: #080808; }
        .brand-name { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 5px; text-transform: uppercase; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .layout { display: grid; grid-template-columns: 260px 1fr; max-width: 1400px; margin: 0 auto; padding: 40px 48px; gap: 40px; }
        .sidebar { position: sticky; top: 112px; height: fit-content; }
        .sidebar-card { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.12); border-radius: 20px; padding: 24px; margin-bottom: 16px; }
        .avatar-wrap { width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg, #c9a96e, #a07840); display: flex; align-items: center; justify-content: center; font-size: 28px; color: #080808; margin-bottom: 14px; overflow: hidden; }
        .avatar-wrap img { width: 100%; height: 100%; object-fit: cover; }
        .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px; cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif; font-size: 14px; color: rgba(255,255,255,0.45); margin-bottom: 4px; border: 1px solid transparent; }
        .nav-item:hover { color: rgba(255,255,255,0.8); background: rgba(255,255,255,0.03); }
        .nav-item.active { color: #c9a96e; background: rgba(201,169,110,0.08); border-color: rgba(201,169,110,0.15); }
        .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px; }
        .stat-card { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.1); border-radius: 18px; padding: 24px; transition: all 0.3s; }
        .stat-card:hover { border-color: rgba(201,169,110,0.25); }
        .filter-wrap { display: flex; gap: 8px; margin-bottom: 24px; flex-wrap: wrap; }
        .filter-btn { padding: 8px 18px; border-radius: 30px; border: 1px solid rgba(255,255,255,0.08); background: transparent; color: rgba(255,255,255,0.4); font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; transition: all 0.2s; }
        .filter-btn.active { background: rgba(201,169,110,0.1); border-color: rgba(201,169,110,0.3); color: #c9a96e; }
        .booking-card { background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; overflow: hidden; margin-bottom: 16px; display: flex; transition: all 0.3s; }
        .booking-card:hover { border-color: rgba(201,169,110,0.2); box-shadow: 0 8px 32px rgba(0,0,0,0.3); }
        .booking-img { width: 180px; height: 160px; object-fit: cover; flex-shrink: 0; }
        .booking-info { padding: 20px 24px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
        .date-label { font-family: 'DM Sans', sans-serif; font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: rgba(201,169,110,0.6); margin-bottom: 3px; }
        .date-value { font-family: 'DM Sans', sans-serif; font-size: 13px; color: rgba(255,255,255,0.8); }
        .status-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 12px; border-radius: 20px; font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 500; letter-spacing: 0.5px; }
        .status-confirmed { background: rgba(201,169,110,0.12); color: #c9a96e; border: 1px solid rgba(201,169,110,0.2); }
        .status-pending { background: rgba(234,179,8,0.1); color: #eab308; border: 1px solid rgba(234,179,8,0.2); }
        .status-completed { background: rgba(100,200,100,0.08); color: #7dcf7d; border: 1px solid rgba(100,200,100,0.15); }
        .status-cancelled { background: rgba(200,80,80,0.08); color: #e07070; border: 1px solid rgba(200,80,80,0.15); }
        .action-btn { padding: 9px 18px; border-radius: 10px; font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; transition: all 0.2s; white-space: nowrap; border: none; }
        .btn-gold { background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; font-weight: 600; }
        .btn-gold:hover { opacity: 0.9; transform: translateY(-1px); }
        .btn-outline { background: transparent; color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.1) !important; }
        .btn-outline:hover { border-color: rgba(201,169,110,0.3) !important; color: #c9a96e; }
        .btn-danger { background: rgba(200,80,80,0.1); color: #e07070; border: 1px solid rgba(200,80,80,0.2) !important; }
        .btn-danger:hover { background: rgba(200,80,80,0.2); }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(8px); z-index: 500; display: flex; align-items: center; justify-content: center; padding: 24px; }
        .modal-box { background: #0f0f0f; border: 1px solid rgba(201,169,110,0.25); border-radius: 24px; padding: 40px; max-width: 480px; width: 100%; }
        .star-btn { background: none; border: none; font-size: 28px; cursor: pointer; transition: transform 0.1s; padding: 4px; }
        .star-btn:hover { transform: scale(1.2); }
        .review-textarea { width: 100%; background: #1a1a1a; border: 1px solid rgba(201,169,110,0.2); border-radius: 12px; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 14px; padding: 14px 16px; resize: vertical; min-height: 100px; outline: none; margin-top: 16px; }
        .review-textarea:focus { border-color: rgba(201,169,110,0.5); }
        .toast { position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%); background: #0f0f0f; border: 1px solid rgba(201,169,110,0.3); border-radius: 40px; padding: 14px 28px; font-family: 'DM Sans', sans-serif; font-size: 14px; color: #fff; z-index: 1000; box-shadow: 0 8px 32px rgba(0,0,0,0.5); animation: slideUp 0.3s ease; }
        @keyframes slideUp { from { transform: translateX(-50%) translateY(20px); opacity: 0; } to { transform: translateX(-50%) translateY(0); opacity: 1; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .profile-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .profile-field { background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 18px 20px; }
        .field-label { font-family: 'DM Sans', sans-serif; font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: rgba(201,169,110,0.6); margin-bottom: 8px; }
        .field-value { font-family: 'DM Sans', sans-serif; font-size: 14px; color: rgba(255,255,255,0.8); }
        @media (max-width: 900px) {
          .layout { grid-template-columns: 1fr; padding: 24px; }
          .sidebar { position: static; }
          .stats-grid { grid-template-columns: 1fr 1fr; }
          .booking-card { flex-direction: column; }
          .booking-img { width: 100%; height: 200px; }
          .nav { padding: 0 24px; }
          .profile-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* TOAST */}
      {toast && <div className="toast">{toast}</div>}

      {/* CANCEL MODAL */}
      {showCancelModal && cancelBooking && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowCancelModal(false)}>
          <div className="modal-box">
            <div style={{ fontSize: 48, textAlign: "center", marginBottom: 16 }}>⚠️</div>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, textAlign: "center", marginBottom: 8 }}>Cancel Booking?</h2>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textAlign: "center", marginBottom: 24 }}>
              {propertyNames[cancelBooking.property_id]} · {formatDate(cancelBooking.check_in)} → {formatDate(cancelBooking.check_out)}
            </p>
            <div style={{ background: "rgba(200,80,80,0.08)", border: "1px solid rgba(200,80,80,0.2)", borderRadius: 12, padding: "14px 16px", marginBottom: 24 }}>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#e07070" }}>This action cannot be undone. Your booking will be permanently cancelled.</p>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => setShowCancelModal(false)} className="action-btn btn-outline" style={{ flex: 1 }}>Keep Booking</button>
              <button onClick={handleCancelBooking} disabled={cancelLoading}
                style={{ flex: 1, background: "rgba(200,80,80,0.8)", color: "#fff", border: "none", borderRadius: 10, padding: "9px 18px", fontFamily: "'DM Sans', sans-serif", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {cancelLoading ? <div style={{ width: 14, height: 14, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW MODAL */}
      {showReviewModal && reviewBooking && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowReviewModal(false)}>
          <div className="modal-box">
            {reviewSuccess ? (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>⭐</div>
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, marginBottom: 8 }}>Review Submitted!</h2>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)" }}>Thank you for your feedback</p>
              </div>
            ) : (
              <>
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, marginBottom: 4 }}>Write a Review</h2>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", marginBottom: 24 }}>{propertyNames[reviewBooking.property_id]}</p>
                <div style={{ marginBottom: 16 }}>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "rgba(201,169,110,0.6)", marginBottom: 10 }}>Your Rating</p>
                  <div style={{ display: "flex", gap: 4 }}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <button key={star} className="star-btn" onClick={() => setReviewRating(star)}>
                        {star <= reviewRating ? "⭐" : "☆"}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  className="review-textarea"
                  placeholder="Share your experience at this property..."
                  value={reviewText}
                  onChange={e => setReviewText(e.target.value)}
                />
                <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
                  <button onClick={() => setShowReviewModal(false)} className="action-btn btn-outline" style={{ flex: 1 }}>Cancel</button>
                  <button onClick={handleSubmitReview} disabled={reviewLoading || !reviewText.trim()}
                    className="action-btn btn-gold" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: !reviewText.trim() ? 0.5 : 1 }}>
                    {reviewLoading ? <div style={{ width: 14, height: 14, border: "2px solid #080808", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> : "Submit Review"}
                  </button>
                </div>
              </>
            )}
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
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Link href="/" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>← Browse stays</Link>
            <UserButton />
          </div>
        </div>
      </nav>

      <div className="layout">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-card">
            <div className="avatar-wrap">
              {user?.imageUrl ? <img src={user.imageUrl} alt="avatar" /> : (user?.firstName?.[0] || "G")}
            </div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500, marginBottom: 4 }}>{user?.firstName} {user?.lastName}</div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 16 }}>{user?.emailAddresses?.[0]?.emailAddress}</div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(201,169,110,0.1)", border: "1px solid rgba(201,169,110,0.2)", borderRadius: 20, padding: "4px 12px", fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#c9a96e" }}>✦ Vilora's Member</div>
          </div>

          <div className="sidebar-card" style={{ padding: "16px" }}>
            {[
              { id: "bookings", icon: "📅", label: "My Bookings" },
              { id: "payments", icon: "💳", label: "Payment History" },
              { id: "reviews", icon: "⭐", label: "My Reviews" },
              { id: "profile", icon: "👤", label: "Profile" },
            ].map(item => (
              <div key={item.id} className={`nav-item ${activeTab === item.id ? "active" : ""}`} onClick={() => setActiveTab(item.id)}>
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          <div className="sidebar-card">
            <span className="section-label" style={{ display: "block", marginBottom: 16 }}>Quick Stats</span>
            {[
              { label: "Total bookings", value: bookings.length },
              { label: "Upcoming trips", value: upcomingCount },
              { label: "Completed stays", value: completedCount },
              { label: "Total spent", value: formatINR(totalSpent) },
            ].map(s => (
              <div key={s.label} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontFamily: "'DM Sans', sans-serif" }}>
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.35)" }}>{s.label}</span>
                <span style={{ fontSize: 13, fontWeight: 500, color: "#c9a96e" }}>{s.value}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* MAIN */}
        <main>

          {/* BOOKINGS TAB */}
          {activeTab === "bookings" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>My Trips</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Your <em style={{ color: "#c9a96e" }}>journeys</em></h1>

              <div className="stats-grid">
                {[
                  { icon: "✈️", num: bookings.length, label: "Total Bookings" },
                  { icon: "⏳", num: upcomingCount, label: "Upcoming Trips" },
                  { icon: "💰", num: formatINR(totalSpent), label: "Total Spent" },
                ].map(s => (
                  <div key={s.label} className="stat-card">
                    <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 34, fontWeight: 500, marginBottom: 4 }} className="gold">{s.num}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="filter-wrap">
                {["all", "confirmed", "pending", "completed", "cancelled"].map(f => (
                  <button key={f} className={`filter-btn ${filterStatus === f ? "active" : ""}`} onClick={() => setFilterStatus(f)}>
                    {f.charAt(0).toUpperCase() + f.slice(1)} ({f === "all" ? bookings.length : bookings.filter(b => b.status === f).length})
                  </button>
                ))}
              </div>

              {loading ? (
                <div style={{ textAlign: "center", padding: 60 }}>
                  <div style={{ width: 36, height: 36, border: "3px solid rgba(201,169,110,0.2)", borderTopColor: "#c9a96e", borderRadius: "50%", margin: "0 auto 16px", animation: "spin 1s linear infinite" }} />
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.3)" }}>Loading your bookings...</p>
                </div>
              ) : filteredBookings.length === 0 ? (
                <div style={{ textAlign: "center", padding: "80px 20px", background: "#0d0d0d", borderRadius: 20, border: "1px solid rgba(201,169,110,0.1)" }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>✈️</div>
                  <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, marginBottom: 8 }}>No trips found</h2>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.35)", marginBottom: 24 }}>Start exploring luxury stays</p>
                  <Link href="/" style={{ display: "inline-block", background: "linear-gradient(135deg, #c9a96e, #a07840)", color: "#080808", borderRadius: 40, padding: "12px 32px", fontSize: 13, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", textDecoration: "none", letterSpacing: 1 }}>Explore stays →</Link>
                </div>
              ) : (
                filteredBookings.map(b => {
                  const nights = getNights(b.check_in, b.check_out);
                  const isUpcoming = b.status === "confirmed" || b.status === "pending";
                  const isCompleted = b.status === "completed";
                  const isCancelled = b.status === "cancelled";
                  const alreadyReviewed = hasReview(b.id);
                  return (
                    <div key={b.id} className="booking-card" style={{ opacity: isCancelled ? 0.6 : 1 }}>
                      <img src={propertyImages[b.property_id] || propertyImages[0]} alt="" className="booking-img" />
                      <div className="booking-info">
                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                            <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 500 }}>{propertyNames[b.property_id]}</h3>
                            <span className={`status-badge status-${b.status}`}>
                              {b.status === "confirmed" ? "⏳" : b.status === "completed" ? "✅" : b.status === "cancelled" ? "❌" : "🔄"} {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                            </span>
                          </div>
                          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 14 }}>📍 {propertyLocations[b.property_id]}</p>
                          <div style={{ display: "flex", gap: 24, marginBottom: 14 }}>
                            {[
                              { label: "Check-in", value: formatDate(b.check_in) },
                              { label: "Checkout", value: formatDate(b.check_out) },
                              { label: "Guests", value: `${b.guests}` },
                              { label: "Nights", value: `${nights}` },
                            ].map(d => (
                              <div key={d.label}>
                                <div className="date-label">{d.label}</div>
                                <div className="date-value">{d.value}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                          <div>
                            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 500 }} className="gold">{formatINR(b.total_price)}</span>
                            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)", marginLeft: 6 }}>total</span>
                          </div>
                          <div style={{ display: "flex", gap: 8 }}>
                            <Link href={`/property/${b.property_id}`}>
                              <button className="action-btn btn-outline" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>View Property</button>
                            </Link>
                            {isUpcoming && !isCancelled && (
                              <button className="action-btn btn-danger" style={{ border: "1px solid rgba(200,80,80,0.2)" }}
                                onClick={() => { setCancelBooking(b); setShowCancelModal(true); }}>
                                Cancel
                              </button>
                            )}
                            {isCompleted && !alreadyReviewed && (
                              <button className="action-btn btn-gold"
                                onClick={() => { setReviewBooking(b); setShowReviewModal(true); }}>
                                Write Review ⭐
                              </button>
                            )}
                            {isCompleted && alreadyReviewed && (
                              <button className="action-btn" style={{ background: "rgba(100,200,100,0.1)", color: "#7dcf7d", border: "1px solid rgba(100,200,100,0.2)", borderRadius: 10, padding: "9px 18px", fontFamily: "'DM Sans', sans-serif", fontSize: 12, cursor: "default" }}>
                                ✅ Reviewed
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* PAYMENTS TAB */}
          {activeTab === "payments" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Transactions</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Payment <em style={{ color: "#c9a96e" }}>history</em></h1>
              {bookings.filter(b => b.status !== "cancelled").length === 0 ? (
                <div style={{ textAlign: "center", padding: 60, background: "#0d0d0d", borderRadius: 20, border: "1px solid rgba(201,169,110,0.1)" }}>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.3)" }}>No payment history yet</p>
                </div>
              ) : (
                <>
                  {bookings.filter(b => b.status !== "cancelled").map(b => (
                    <div key={b.id} style={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "18px 22px", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                        <img src={propertyImages[b.property_id] || propertyImages[0]} alt="" style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover" }} />
                        <div>
                          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, marginBottom: 3 }}>{propertyNames[b.property_id]}</div>
                          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>{formatDate(b.check_in)} · {getNights(b.check_in, b.check_out)} nights</div>
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500 }} className="gold">{formatINR(b.total_price)}</div>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#7dcf7d", marginTop: 3 }}>✅ Paid via Razorpay</div>
                      </div>
                    </div>
                  ))}
                  <div style={{ background: "rgba(201,169,110,0.05)", border: "1px solid rgba(201,169,110,0.15)", borderRadius: 14, padding: "18px 22px", display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.5)" }}>Total spent on Vilora's</span>
                    <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 500 }} className="gold">{formatINR(totalSpent)}</span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* REVIEWS TAB */}
          {activeTab === "reviews" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Feedback</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Your <em style={{ color: "#c9a96e" }}>reviews</em></h1>
              {reviews.length === 0 ? (
                <div style={{ textAlign: "center", padding: "80px 20px", background: "#0d0d0d", borderRadius: 20, border: "1px solid rgba(201,169,110,0.1)" }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>⭐</div>
                  <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, marginBottom: 8 }}>No reviews yet</h2>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.35)" }}>Complete a stay to leave your first review</p>
                </div>
              ) : (
                reviews.map(r => (
                  <div key={r.booking_id} style={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "20px 22px", marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                      <div>
                        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, marginBottom: 3 }}>{propertyNames[r.property_id]}</div>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)" }}>{propertyLocations[r.property_id]}</div>
                      </div>
                      <div style={{ color: "#c9a96e", fontSize: 16 }}>{"⭐".repeat(r.rating)}</div>
                    </div>
                    <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, lineHeight: 1.6, color: "rgba(255,255,255,0.65)", fontStyle: "italic" }}>{r.text}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === "profile" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Account</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Your <em style={{ color: "#c9a96e" }}>profile</em></h1>
              <div className="profile-grid">
                {[
                  { label: "First Name", value: user?.firstName || "—" },
                  { label: "Last Name", value: user?.lastName || "—" },
                  { label: "Email", value: user?.emailAddresses?.[0]?.emailAddress || "—" },
                  { label: "Phone", value: user?.phoneNumbers?.[0]?.phoneNumber || "Not added" },
                  { label: "Member since", value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "—" },
                  { label: "Account status", value: "✅ Verified" },
                ].map(f => (
                  <div key={f.label} className="profile-field">
                    <div className="field-label">{f.label}</div>
                    <div className="field-value">{f.value}</div>
                  </div>
                ))}
              </div>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.25)", marginTop: 16 }}>To edit your profile, click the user icon in the top right navbar.</p>
            </div>
          )}

        </main>
      </div>
    </main>
  );
}
