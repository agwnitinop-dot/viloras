"use client";

import { useEffect, useState } from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { convertLegacyPriceToINR, formatINR } from "@/lib/preferences";

interface Booking {
  id: number;
  property_id: number;
  user_id: string;
  user_email: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  created_at: string;
  user_name?: string;
  property_title?: string;
}

interface Review {
  id: number;
  property_id: number;
  user_id: string;
  user_name: string;
  rating: number;
  text: string;
  created_at: string;
}

interface Payout {
  id: number;
  booking_id: number;
  property_id: number;
  host_id: string;
  total_booking_amount: number;
  vilora_commission: number;
  host_payout_amount: number;
  status: string;
  release_date: string;
  settlement_received: boolean;
  settlement_date: string | null;
  paid_at: string | null;
  payment_method: string | null;
  transaction_reference: string | null;
  notes: string | null;
  created_at: string;
  host_name?: string;
  host_details_complete?: boolean;
  host_payout_method?: any;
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

const propertyPrices: { [key: number]: number } = {
  0: 320, 1: 450, 2: 580, 3: 275, 4: 390, 5: 210, 6: 620, 7: 185,
};

export default function AdminDashboard() {
  const { user } = useUser();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [bookingFilter, setBookingFilter] = useState("all");
  const [payoutFilter, setPayoutFilter] = useState("all");
  const [propertyFilter, setPropertyFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [payoutActionLoading, setPayoutActionLoading] = useState(false);

  // Release payment modal state
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState<Payout | null>(null);
  const [paymentMethodInput, setPaymentMethodInput] = useState("UPI");
  const [transactionRefInput, setTransactionRefInput] = useState("");
  const [adminNotesInput, setAdminNotesInput] = useState("");

  // View detail modal state
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailPayout, setDetailPayout] = useState<any | null>(null);

  useEffect(() => {
    if (user) {
      checkAdmin();
    }
  }, [user]);

  function showToast(msg: string, type: "success" | "error" = "success") {
    setToast(msg); setToastType(type);
    setTimeout(() => setToast(""), 3000);
  }

async function checkAdmin() {
  if (!user?.id) { setLoading(false); return; }

  const { data } = await supabase
    .from("admins")
    .select("*");

  const isAdminUser = data?.some(a => a.user_id === user.id) || false;
  setIsAdmin(isAdminUser);
  if (isAdminUser) fetchAllData();
  else setLoading(false);
}

  async function fetchAllData() {
    setLoading(true);
    const [bookingsRes, reviewsRes] = await Promise.all([
      supabase.from("bookings").select("*").order("created_at", { ascending: false }),
      supabase.from("reviews").select("*").order("created_at", { ascending: false }),
    ]);
    setBookings(bookingsRes.data || []);
    setReviews(reviewsRes.data || []);

    // Fetch payouts using custom API route to ensure join/scope compatibility
    try {
      const res = await fetch(`/api/payouts?user_id=${user?.id}`);
      const data = await res.json();
      if (data.payouts) {
        setPayouts(data.payouts);
      }
    } catch (err: any) {
      console.error("Error fetching payouts:", err);
    }

    setLoading(false);
  }

  async function handleMarkSettlement(payoutId: number) {
    setPayoutActionLoading(true);
    try {
      const res = await fetch("/api/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id,
          payoutId,
          action: "mark_settlement"
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("✅ Settlement received successfully!");
        setPayouts(prev => prev.map(p => p.id === payoutId ? data.payout : p));
      } else {
        showToast(data.error || "Failed to mark settlement", "error");
      }
    } catch (err: any) {
      showToast("Error updating settlement status", "error");
    } finally {
      setPayoutActionLoading(false);
    }
  }

  async function handleReleasePayout() {
    if (!selectedPayout) return;
    setPayoutActionLoading(true);
    try {
      const res = await fetch("/api/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id,
          payoutId: selectedPayout.id,
          action: "release_payment",
          paymentMethod: paymentMethodInput,
          transactionReference: transactionRefInput,
          adminNotes: adminNotesInput
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("💎 Host payment released successfully!");
        setPayouts(prev => prev.map(p => p.id === selectedPayout.id ? data.payout : p));
        setShowReleaseModal(false);
        setSelectedPayout(null);
        setTransactionRefInput("");
        setAdminNotesInput("");
      } else {
        showToast(data.error || "Failed to release payment", "error");
      }
    } catch (err: any) {
      showToast("Error releasing payment", "error");
    } finally {
      setPayoutActionLoading(false);
    }
  }

  async function updateBookingStatus(id: number, status: string) {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (!error) {
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
      showToast(`✅ Booking ${status}`);
    } else showToast("Failed to update booking", "error");
  }

  async function deleteReview(id: number) {
    if (!confirm("Delete this review?")) return;
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (!error) {
      setReviews(prev => prev.filter(r => r.id !== id));
      showToast("🗑️ Review deleted");
    } else showToast("Failed to delete review", "error");
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function getNights(checkIn: string, checkOut: string) {
    return Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000));
  }

  // Stats
  const totalRevenue = bookings.filter(b => b.status === "confirmed" || b.status === "completed").reduce((s, b) => s + b.total_price, 0);
  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(b => b.status === "pending");
  const confirmedBookings = bookings.filter(b => b.status === "confirmed" || b.status === "completed");
  const cancelledBookings = bookings.filter(b => b.status === "cancelled");
  const uniqueUsers = [...new Set(bookings.map(b => b.user_id))].length;
  const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "—";

  // Property stats
  const propertyStats = Object.keys(propertyNames).map(id => {
    const pid = parseInt(id);
    const propBookings = bookings.filter(b => b.property_id === pid);
    const propRevenue = propBookings.filter(b => b.status === "confirmed" || b.status === "completed").reduce((s, b) => s + b.total_price, 0);
    const propReviews = reviews.filter(r => r.property_id === pid);
    const propRating = propReviews.length > 0 ? (propReviews.reduce((s, r) => s + r.rating, 0) / propReviews.length).toFixed(1) : "—";
    return { id: pid, bookings: propBookings.length, revenue: propRevenue, rating: propRating, reviews: propReviews.length };
  });

  // Monthly revenue for chart
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyRevenue = months.map((month, i) => {
    const amount = bookings
      .filter(b => {
        const d = new Date(b.created_at);
        return d.getMonth() === i && (b.status === "confirmed" || b.status === "completed");
      })
      .reduce((s, b) => s + b.total_price, 0);
    return { month, amount };
  });
  const maxRevenue = Math.max(...monthlyRevenue.map(m => m.amount), 1);

  // Filtered bookings
  const filteredBookings = bookings.filter(b => {
    const matchesStatus = bookingFilter === "all" || b.status === bookingFilter;
    const matchesProperty = propertyFilter === "all" || b.property_id === parseInt(propertyFilter);
    const matchesSearch = !searchQuery || b.user_email?.toLowerCase().includes(searchQuery.toLowerCase()) || propertyNames[b.property_id]?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesProperty && matchesSearch;
  });

  if (isAdmin === null || loading) return (
    <div style={{ minHeight: "100vh", background: "#080808", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 40, height: 40, border: "3px solid rgba(201,169,110,0.2)", borderTopColor: "#c9a96e", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!isAdmin) return (
    <div style={{ minHeight: "100vh", background: "#080808", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ textAlign: "center", padding: 48, background: "#0f0f0f", border: "1px solid rgba(200,60,60,0.3)", borderRadius: 24, maxWidth: 400 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
        <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, color: "#fff", marginBottom: 12 }}>Access Denied</h2>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", marginBottom: 24 }}>You don't have admin access.</p>
        <Link href="/" style={{ background: "linear-gradient(135deg, #c9a96e, #a07840)", color: "#080808", borderRadius: 40, padding: "12px 28px", fontSize: 13, fontWeight: 700, textDecoration: "none", fontFamily: "'DM Sans', sans-serif" }}>
          Go Home
        </Link>
      </div>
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
        .nav { background: rgba(8,8,8,0.98); border-bottom: 1px solid rgba(201,169,110,0.15); padding: 0 48px; position: sticky; top: 0; z-index: 100; }
        .nav-inner { max-width: 1600px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 72px; }
        .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .brand-circle { width: 34px; height: 34px; background: linear-gradient(135deg, #c9a96e, #a07840); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Cormorant Garamond', serif; font-size: 18px; font-style: italic; font-weight: 600; color: #080808; }
        .brand-name { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 5px; text-transform: uppercase; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .layout { display: grid; grid-template-columns: 220px 1fr; max-width: 1600px; margin: 0 auto; padding: 32px 48px; gap: 32px; }
        .sidebar { position: sticky; top: 104px; height: fit-content; }
        .sidebar-card { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.12); border-radius: 18px; padding: 16px; margin-bottom: 12px; }
        .nav-item { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 10px; cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif; font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 2px; border: 1px solid transparent; }
        .nav-item:hover { color: rgba(255,255,255,0.8); background: rgba(255,255,255,0.03); }
        .nav-item.active { color: #c9a96e; background: rgba(201,169,110,0.08); border-color: rgba(201,169,110,0.15); }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
        .stat-card { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.1); border-radius: 16px; padding: 20px; transition: all 0.3s; }
        .stat-card:hover { border-color: rgba(201,169,110,0.25); }
        .table-wrap { background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; overflow: hidden; }
        .table-header { display: grid; padding: 14px 20px; background: rgba(255,255,255,0.02); border-bottom: 1px solid rgba(255,255,255,0.05); font-family: 'DM Sans', sans-serif; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: rgba(255,255,255,0.3); }
        .table-row { display: grid; padding: 16px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); transition: background 0.2s; align-items: center; }
        .table-row:last-child { border-bottom: none; }
        .table-row:hover { background: rgba(255,255,255,0.02); }
        .status-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 20px; font-family: 'DM Sans', sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 0.5px; }
        .status-pending { background: rgba(234,179,8,0.1); color: #eab308; border: 1px solid rgba(234,179,8,0.2); }
        .status-confirmed { background: rgba(100,200,100,0.08); color: #7dcf7d; border: 1px solid rgba(100,200,100,0.15); }
        .status-cancelled { background: rgba(200,80,80,0.08); color: #e07070; border: 1px solid rgba(200,80,80,0.15); }
        .status-completed { background: rgba(100,150,255,0.08); color: #7aacff; border: 1px solid rgba(100,150,255,0.15); }
        .status-payout-pending_settlement { background: rgba(234,179,8,0.1); color: #eab308; border: 1px solid rgba(234,179,8,0.2); }
        .status-payout-ready_for_release { background: rgba(59,130,246,0.1); color: #60a5fa; border: 1px solid rgba(59,130,246,0.2); }
        .status-payout-paid { background: rgba(34,197,94,0.1); color: #4ade80; border: 1px solid rgba(34,197,94,0.2); }
        .status-payout-cancelled { background: rgba(239,68,68,0.1); color: #f87171; border: 1px solid rgba(239,68,68,0.2); }
        .status-payout-verified { background: rgba(16,185,129,0.1); color: #10b981; border: 1px solid rgba(16,185,129,0.2); }
        .status-payout-missing { background: rgba(249,115,22,0.1); color: #f97316; border: 1px solid rgba(249,115,22,0.2); }
        .action-btn { padding: 6px 12px; border-radius: 8px; font-family: 'DM Sans', sans-serif; font-size: 11px; cursor: pointer; border: none; transition: all 0.2s; white-space: nowrap; }
        .btn-confirm { background: rgba(100,200,100,0.12); color: #7dcf7d; border: 1px solid rgba(100,200,100,0.2) !important; }
        .btn-confirm:hover { background: rgba(100,200,100,0.2); }
        .btn-cancel { background: rgba(200,80,80,0.1); color: #e07070; border: 1px solid rgba(200,80,80,0.2) !important; }
        .btn-cancel:hover { background: rgba(200,80,80,0.2); }
        .btn-delete { background: rgba(200,80,80,0.08); color: #e07070; border: 1px solid rgba(200,80,80,0.15) !important; }
        .search-input { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 13px; padding: 10px 16px; outline: none; transition: border-color 0.2s; }
        .search-input:focus { border-color: rgba(201,169,110,0.3); }
        .filter-btn { padding: 8px 16px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.08); background: transparent; color: rgba(255,255,255,0.4); font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; transition: all 0.2s; }
        .filter-btn.active { background: rgba(201,169,110,0.1); border-color: rgba(201,169,110,0.3); color: #c9a96e; }
        .chart-bar { border-radius: 4px 4px 0 0; background: linear-gradient(to top, #a07840, #c9a96e); transition: all 0.3s; cursor: pointer; min-height: 4px; }
        .chart-bar:hover { opacity: 0.8; }
        .toast { position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%); border-radius: 40px; padding: 14px 28px; font-family: 'DM Sans', sans-serif; font-size: 14px; z-index: 1000; white-space: nowrap; animation: slideUp 0.3s ease; }
        .toast-success { background: #0f0f0f; border: 1px solid rgba(201,169,110,0.3); color: #fff; }
        .toast-error { background: rgba(200,60,60,0.15); border: 1px solid rgba(200,60,60,0.3); color: #ff8888; }
        @keyframes slideUp { from { transform: translateX(-50%) translateY(20px); opacity: 0; } to { transform: translateX(-50%) translateY(0); opacity: 1; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 1024px) { .layout { grid-template-columns: 1fr; padding: 24px; } .sidebar { position: static; } .stats-grid { grid-template-columns: 1fr 1fr; } .nav { padding: 0 24px; } }
      `}</style>

      {toast && <div className={`toast toast-${toastType}`}>{toast}</div>}

      {/* NAVBAR */}
      <nav className="nav">
        <div className="nav-inner">
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Link href="/" className="brand">
              <div className="brand-circle">V</div>
              <span className="brand-name">Vilora's</span>
            </Link>
            <div style={{ background: "rgba(200,60,60,0.15)", border: "1px solid rgba(200,60,60,0.3)", borderRadius: 20, padding: "4px 14px" }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#ff8888", letterSpacing: 1, textTransform: "uppercase" }}>🔒 Admin Panel</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Link href="/dashboard" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>Guest Dashboard</Link>
            <Link href="/host/dashboard" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>Host Dashboard</Link>
            <UserButton />
          </div>
        </div>
      </nav>

      <div className="layout">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-card">
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", overflow: "hidden" }}>
                {user?.imageUrl ? <img src={user.imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, #c9a96e, #a07840)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: "#080808" }}>{user?.firstName?.[0]}</div>}
              </div>
              <div>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500 }}>{user?.firstName}</p>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#ff8888" }}>Administrator</p>
              </div>
            </div>
            <div style={{ background: "rgba(201,169,110,0.06)", border: "1px solid rgba(201,169,110,0.15)", borderRadius: 10, padding: "8px 12px", textAlign: "center" }}>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 1, color: "rgba(201,169,110,0.7)", textTransform: "uppercase" }}>Total Revenue</p>
              <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500, color: "#c9a96e" }}>{formatINR(totalRevenue)}</p>
            </div>
          </div>

          <div className="sidebar-card" style={{ padding: "12px" }}>
            {[
              { id: "overview", icon: "📊", label: "Overview" },
              { id: "bookings", icon: "📅", label: "All Bookings", badge: pendingBookings.length },
              { id: "payouts", icon: "💳", label: "Payouts", badge: payouts.filter(p => p.status === "pending_settlement" || p.status === "ready_for_release").length },
              { id: "properties", icon: "🏠", label: "Properties" },
              { id: "analytics", icon: "📈", label: "Analytics" },
              { id: "reviews", icon: "⭐", label: "Reviews" },
              { id: "users", icon: "👥", label: "Users" },
            ].map(item => (
              <div key={item.id} className={`nav-item ${activeTab === item.id ? "active" : ""}`} onClick={() => setActiveTab(item.id)}>
                <span>{item.icon}</span>
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge ? <span style={{ background: "#c9a96e", color: "#080808", borderRadius: "50%", width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700 }}>{item.badge}</span> : null}
              </div>
            ))}
          </div>

          {/* Quick stats */}
          <div className="sidebar-card">
            {[
              { label: "Total Bookings", value: totalBookings },
              { label: "Confirmed", value: confirmedBookings.length },
              { label: "Pending", value: pendingBookings.length },
              { label: "Cancelled", value: cancelledBookings.length },
              { label: "Unique Users", value: uniqueUsers },
              { label: "Reviews", value: reviews.length },
              { label: "Avg Rating", value: `${avgRating} ★` },
            ].map(s => (
              <div key={s.label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontFamily: "'DM Sans', sans-serif" }}>
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>{s.label}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#c9a96e" }}>{s.value}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* MAIN */}
        <main>

          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", color: "#c9a96e", display: "block", marginBottom: 8 }}>Admin Dashboard</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>
                Welcome, <em style={{ color: "#c9a96e" }}>{user?.firstName}!</em>
              </h1>

              <div className="stats-grid">
                {[
                  { icon: "💰", num: `${formatINR(totalRevenue)}`, label: "Total Revenue", sub: `${confirmedBookings.length} confirmed` },
                  { icon: "📅", num: totalBookings, label: "Total Bookings", sub: `${pendingBookings.length} pending` },
                  { icon: "👥", num: uniqueUsers, label: "Unique Guests", sub: "all time" },
                  { icon: "⭐", num: avgRating, label: "Avg Rating", sub: `${reviews.length} reviews` },
                ].map(s => (
                  <div key={s.label} className="stat-card">
                    <div style={{ fontSize: 24, marginBottom: 10 }}>{s.icon}</div>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 500, marginBottom: 4 }} className="gold">{s.num}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 2 }}>{s.label}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.25)" }}>{s.sub}</div>
                  </div>
                ))}
              </div>

              {/* Recent bookings */}
              <div style={{ marginBottom: 28 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400 }}>Recent Bookings</h3>
                  <button onClick={() => setActiveTab("bookings")} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "7px 14px", color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif", fontSize: 12, cursor: "pointer" }}>View all</button>
                </div>
                <div className="table-wrap">
                  <div className="table-header" style={{ gridTemplateColumns: "2fr 1.5fr 1fr 1fr 1fr 1fr" }}>
                    <span>Property</span><span>Guest</span><span>Dates</span><span>Total</span><span>Status</span><span>Actions</span>
                  </div>
                  {bookings.slice(0, 6).map(b => (
                    <div key={b.id} className="table-row" style={{ gridTemplateColumns: "2fr 1.5fr 1fr 1fr 1fr 1fr" }}>
                      <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 15 }}>{propertyNames[b.property_id]?.split(" ").slice(0, 2).join(" ")}</span>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.5)" }}>{b.user_email?.split("@")[0]}</span>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.4)" }}>{formatDate(b.check_in)}</span>
                      <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 16 }} className="gold">{formatINR(b.total_price)}</span>
                      <span className={`status-badge status-${b.status}`}>{b.status}</span>
                      <div style={{ display: "flex", gap: 6 }}>
                        {b.status === "pending" && <>
                          <button className="action-btn btn-confirm" onClick={() => updateBookingStatus(b.id, "confirmed")}>✓</button>
                          <button className="action-btn btn-cancel" onClick={() => updateBookingStatus(b.id, "cancelled")}>✗</button>
                        </>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Revenue by property */}
              <div>
                <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400, marginBottom: 16 }}>Revenue by Property</h3>
                <div className="table-wrap">
                  {propertyStats.sort((a, b) => b.revenue - a.revenue).map(s => (
                    <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <img src={propertyImages[s.id]} alt="" style={{ width: 48, height: 36, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 16, marginBottom: 3 }}>{propertyNames[s.id]}</p>
                        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)" }}>{s.bookings} bookings · ★ {s.rating}</p>
                      </div>
                      <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500 }} className="gold">{formatINR(s.revenue)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* BOOKINGS */}
          {activeTab === "bookings" && (
            <div>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", color: "#c9a96e", display: "block", marginBottom: 8 }}>Management</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 28 }}>All <em style={{ color: "#c9a96e" }}>Bookings</em></h1>

              {/* Filters */}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20, alignItems: "center" }}>
                <input className="search-input" placeholder="Search by email or property..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={{ width: 280 }} />
                {["all", "pending", "confirmed", "cancelled", "completed"].map(f => (
                  <button key={f} className={`filter-btn ${bookingFilter === f ? "active" : ""}`} onClick={() => setBookingFilter(f)}>
                    {f.charAt(0).toUpperCase() + f.slice(1)} ({f === "all" ? bookings.length : bookings.filter(b => b.status === f).length})
                  </button>
                ))}
              </div>

              <div className="table-wrap">
                <div className="table-header" style={{ gridTemplateColumns: "2fr 1.5fr 1fr 0.8fr 0.8fr 1fr 1fr" }}>
                  <span>Property</span><span>Guest Email</span><span>Dates</span><span>Guests</span><span>Nights</span><span>Total</span><span>Status / Actions</span>
                </div>
                {filteredBookings.length === 0 ? (
                  <div style={{ padding: "40px", textAlign: "center", fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.3)" }}>No bookings found</div>
                ) : filteredBookings.map(b => (
                  <div key={b.id} className="table-row" style={{ gridTemplateColumns: "2fr 1.5fr 1fr 0.8fr 0.8fr 1fr 1fr" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <img src={propertyImages[b.property_id] || propertyImages[0]} alt="" style={{ width: 36, height: 28, borderRadius: 6, objectFit: "cover", flexShrink: 0 }} />
                      <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 14 }}>{propertyNames[b.property_id]?.split(" ").slice(0, 2).join(" ")}</span>
                    </div>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.5)" }}>{b.user_email}</span>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.4)" }}>{formatDate(b.check_in)}</span>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.6)", textAlign: "center" }}>{b.guests}</span>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.6)", textAlign: "center" }}>{getNights(b.check_in, b.check_out)}</span>
                    <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18 }} className="gold">{formatINR(b.total_price)}</span>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                      <span className={`status-badge status-${b.status}`}>{b.status}</span>
                      {b.status === "pending" && <>
                        <button className="action-btn btn-confirm" onClick={() => updateBookingStatus(b.id, "confirmed")}>✓ Confirm</button>
                        <button className="action-btn btn-cancel" onClick={() => updateBookingStatus(b.id, "cancelled")}>✗ Cancel</button>
                      </>}
                      {b.status === "confirmed" && (
                        <button className="action-btn btn-cancel" onClick={() => updateBookingStatus(b.id, "cancelled")}>Cancel</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 16, fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.25)", textAlign: "right" }}>
                Showing {filteredBookings.length} of {bookings.length} bookings
              </div>
            </div>
          )}

          {/* PROPERTIES */}
          {activeTab === "properties" && (
            <div>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", color: "#c9a96e", display: "block", marginBottom: 8 }}>Management</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>All <em style={{ color: "#c9a96e" }}>Properties</em></h1>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 20 }}>
                {propertyStats.map(s => (
                  <div key={s.id} style={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 18, overflow: "hidden", transition: "all 0.3s" }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(201,169,110,0.2)"}
                    onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"}>
                    <img src={propertyImages[s.id]} alt={propertyNames[s.id]} style={{ width: "100%", height: 160, objectFit: "cover", display: "block" }} />
                    <div style={{ padding: "18px 20px" }}>
                      <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, marginBottom: 4 }}>{propertyNames[s.id]}</h3>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 14 }}>{formatINR(convertLegacyPriceToINR(propertyPrices[s.id]))}/night</p>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
                        {[
                          { label: "Bookings", value: s.bookings },
                          { label: "Revenue", value: formatINR(s.revenue) },
                          { label: "Rating", value: `★${s.rating}` },
                          { label: "Reviews", value: s.reviews },
                        ].map(stat => (
                          <div key={stat.label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "8px", textAlign: "center" }}>
                            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, color: "rgba(255,255,255,0.3)", marginBottom: 3, letterSpacing: 1 }}>{stat.label}</p>
                            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 16, color: "#c9a96e" }}>{stat.value}</p>
                          </div>
                        ))}
                      </div>
                      <Link href={`/property/${s.id}`} style={{ display: "block", textAlign: "center", background: "transparent", border: "1px solid rgba(201,169,110,0.25)", borderRadius: 8, padding: "9px", color: "#c9a96e", fontFamily: "'DM Sans', sans-serif", fontSize: 12, textDecoration: "none", transition: "all 0.2s" }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(201,169,110,0.08)"}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                        View Property →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ANALYTICS */}
          {activeTab === "analytics" && (
            <div>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", color: "#c9a96e", display: "block", marginBottom: 8 }}>Insights</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Revenue <em style={{ color: "#c9a96e" }}>Analytics</em></h1>

              <div className="stats-grid" style={{ marginBottom: 32 }}>
                {[
                  { label: "Total Revenue", value: `${formatINR(totalRevenue)}` },
                  { label: "Avg Booking Value", value: confirmedBookings.length > 0 ? formatINR(Math.round(totalRevenue / confirmedBookings.length)) : formatINR(0) },
                  { label: "Conversion Rate", value: totalBookings > 0 ? `${Math.round((confirmedBookings.length / totalBookings) * 100)}%` : "0%" },
                  { label: "Cancellation Rate", value: totalBookings > 0 ? `${Math.round((cancelledBookings.length / totalBookings) * 100)}%` : "0%" },
                ].map(s => (
                  <div key={s.label} className="stat-card">
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 8 }}>{s.label}</div>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 30, fontWeight: 500 }} className="gold">{s.value}</div>
                  </div>
                ))}
              </div>

              {/* Monthly chart */}
              <div style={{ background: "#0d0d0d", border: "1px solid rgba(201,169,110,0.1)", borderRadius: 18, padding: "28px", marginBottom: 28 }}>
                <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400, marginBottom: 24 }}>Monthly Revenue</h3>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 140 }}>
                  {monthlyRevenue.map(m => (
                    <div key={m.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%" }}>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, color: "rgba(255,255,255,0.3)" }}>{m.amount > 0 ? formatINR(m.amount) : ""}</span>
                      <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
                        <div className="chart-bar" style={{ width: "100%", height: `${Math.max(4, (m.amount / maxRevenue) * 100)}%` }} />
                      </div>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: "rgba(255,255,255,0.3)" }}>{m.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Booking status breakdown */}
              <div style={{ background: "#0d0d0d", border: "1px solid rgba(201,169,110,0.1)", borderRadius: 18, padding: "28px" }}>
                <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400, marginBottom: 20 }}>Booking Breakdown</h3>
                {[
                  { label: "Confirmed", count: confirmedBookings.length, color: "#7dcf7d" },
                  { label: "Pending", count: pendingBookings.length, color: "#eab308" },
                  { label: "Cancelled", count: cancelledBookings.length, color: "#e07070" },
                ].map(s => (
                  <div key={s.label} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'DM Sans', sans-serif", fontSize: 13, marginBottom: 6 }}>
                      <span style={{ color: "rgba(255,255,255,0.5)" }}>{s.label}</span>
                      <span style={{ color: s.color }}>{s.count} ({totalBookings > 0 ? Math.round((s.count / totalBookings) * 100) : 0}%)</span>
                    </div>
                    <div style={{ height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 3 }}>
                      <div style={{ height: "100%", width: `${totalBookings > 0 ? (s.count / totalBookings) * 100 : 0}%`, background: s.color, borderRadius: 3, transition: "width 0.5s" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PAYOUTS */}
          {activeTab === "payouts" && (
            <div>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", color: "#c9a96e", display: "block", marginBottom: 8 }}>Management</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 28 }}>Payout <em style={{ color: "#c9a96e" }}>Management</em></h1>

              {/* Filters */}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20, alignItems: "center" }}>
                <input className="search-input" placeholder="Search by Host ID or Booking ID..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={{ width: 280 }} />
                {["all", "pending_settlement", "ready_for_release", "paid"].map(f => (
                  <button key={f} className={`filter-btn ${payoutFilter === f ? "active" : ""}`} onClick={() => setPayoutFilter(f)}>
                    {f === "all" ? "All" : f === "pending_settlement" ? "Pending Settlement" : f === "ready_for_release" ? "Ready for Release" : "Paid"} ({f === "all" ? payouts.length : payouts.filter(p => p.status === f).length})
                  </button>
                ))}
              </div>

              <div className="table-wrap">
                <div className="table-header" style={{ gridTemplateColumns: "0.8fr 1.3fr 1fr 1fr 0.9fr 1fr 1fr 1.1fr 1.1fr 1.3fr 2fr" }}>
                  <span>Booking ID</span>
                  <span>Property Title</span>
                  <span>Host Name</span>
                  <span>Host ID</span>
                  <span>Booking Amount</span>
                  <span>Vilora Commission</span>
                  <span>Host Earnings</span>
                  <span>Release Date</span>
                  <span>Payment Details</span>
                  <span>Status</span>
                  <span>Action</span>
                </div>
                {payouts
                  .filter(p => {
                    const matchesStatus = payoutFilter === "all" || p.status === payoutFilter;
                    const matchesSearch = !searchQuery || String(p.booking_id).includes(searchQuery) || p.host_id.toLowerCase().includes(searchQuery.toLowerCase());
                    return matchesStatus && matchesSearch;
                  })
                  .length === 0 ? (
                  <div style={{ padding: "40px", textAlign: "center", fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.3)" }}>No payouts found</div>
                ) : payouts
                    .filter(p => {
                      const matchesStatus = payoutFilter === "all" || p.status === payoutFilter;
                      const matchesSearch = !searchQuery || String(p.booking_id).includes(searchQuery) || p.host_id.toLowerCase().includes(searchQuery.toLowerCase());
                      return matchesStatus && matchesSearch;
                    })
                    .map(p => {
                      const bookingItem = bookings.find(b => b.id === p.booking_id);
                      const propName = propertyNames[p.property_id] || `Property #${p.property_id}`;
                      const checkoutDate = p.release_date ? new Date(p.release_date) : null;
                      const checkOutPassed = checkoutDate ? new Date() >= new Date(checkoutDate.getTime() + 24 * 60 * 60 * 1000) : false;
                      const eligibleToRelease = p.settlement_received && checkOutPassed;
                      const hostName = p.host_name || "Host";

                      return (
                        <div key={p.id} className="table-row" style={{ gridTemplateColumns: "0.8fr 1.3fr 1fr 1fr 0.9fr 1fr 1fr 1.1fr 1.1fr 1.3fr 2fr", fontSize: 12 }}>
                          <span style={{ fontFamily: "'DM Sans', sans-serif" }}>#{p.booking_id}</span>
                          <span style={{ fontFamily: "'Cormorant Garamond', serif" }}>{propName.split(" ").slice(0, 2).join(" ")}</span>
                          <span style={{ color: "rgba(255,255,255,0.75)" }}>{hostName}</span>
                          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: "rgba(255,255,255,0.4)" }} title={p.host_id}>
                            {p.host_id.substring(0, 8)}...
                          </span>
                          <span className="gold">{formatINR(p.total_booking_amount)}</span>
                          <span style={{ color: "rgba(255,255,255,0.4)" }}>{formatINR(p.vilora_commission)}</span>
                          <span className="gold">{formatINR(p.host_payout_amount)}</span>
                          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>{formatDate(p.release_date)}</span>
                          <span>
                            <span className={`status-badge status-payout-${p.host_details_complete ? "verified" : "missing"}`} style={{ fontSize: 9, padding: "2px 6px" }}>
                              {p.host_details_complete ? "🟢 Verified" : "🔴 Missing"}
                            </span>
                          </span>
                          <span>
                             <span className={`status-badge status-payout-${p.status}`} style={{ fontSize: 9, padding: "2px 6px" }}>
                               {p.status === "pending_settlement" ? "🟡 Pending Settlement" :
                                p.status === "ready_for_release" ? "🔵 Ready for Release" :
                                p.status === "paid" ? "🟢 Paid" : "🔴 Cancelled"}
                             </span>
                          </span>
                          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            <button
                              className="action-btn btn-outline"
                              onClick={() => {
                                setDetailPayout(p);
                                setShowDetailModal(true);
                              }}
                              style={{ border: "1px solid rgba(255,255,255,0.1)" }}
                            >
                              Details
                            </button>
                            {p.status === "pending_settlement" && !p.settlement_received && (
                              <button
                                className="action-btn btn-confirm"
                                onClick={() => handleMarkSettlement(p.id)}
                                disabled={payoutActionLoading}
                              >
                                Mark Settled
                              </button>
                            )}
                            {p.status !== "paid" && (
                              <button
                                className="action-btn btn-gold"
                                disabled={!eligibleToRelease || !p.host_details_complete || payoutActionLoading}
                                onClick={() => {
                                  setSelectedPayout(p);
                                  setShowReleaseModal(true);
                                }}
                                title={!p.host_details_complete ? "Host payout details are incomplete. Do not allow payout release." : ""}
                                style={{
                                  opacity: (eligibleToRelease && p.host_details_complete) ? 1 : 0.4,
                                  cursor: (eligibleToRelease && p.host_details_complete) ? "pointer" : "not-allowed"
                                }}
                              >
                                Release
                              </button>
                            )}
                            {p.status === "paid" && (
                              <span style={{ color: "#7aacff", fontSize: 11 }}>Paid ({p.payment_method})</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
              </div>

              {/* Release manual payment Modal Overlay */}
              {showReleaseModal && selectedPayout && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowReleaseModal(false)}>
                  <div className="modal-box" style={{ background: "#0c0c0c", border: "1px solid #c9a96e" }}>
                    <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, color: "#c9a96e", marginBottom: 20 }}>Release Host Payout</h3>
                    
                    <div style={{ marginBottom: 16 }}>
                      <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 6 }}>Payment Method</label>
                      <select 
                        value={paymentMethodInput} 
                        onChange={e => setPaymentMethodInput(e.target.value)}
                        style={{ width: "100%", padding: 10, background: "#161616", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff" }}
                      >
                        <option value="UPI">UPI Transfer</option>
                        <option value="NEFT">NEFT Bank Transfer</option>
                        <option value="IMPS">IMPS Instant Transfer</option>
                        <option value="Manual Cash/Cheque">Manual Cash/Cheque</option>
                      </select>
                    </div>

                    <div style={{ marginBottom: 16 }}>
                      <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 6 }}>Transaction Reference / ID</label>
                      <input 
                        type="text"
                        value={transactionRefInput}
                        onChange={e => setTransactionRefInput(e.target.value)}
                        placeholder="e.g. UTR Number or Txn ID"
                        style={{ width: "100%", padding: 10, background: "#161616", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff", outline: "none" }}
                      />
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 6 }}>Admin Notes</label>
                      <textarea
                        value={adminNotesInput}
                        onChange={e => setAdminNotesInput(e.target.value)}
                        placeholder="Notes on UPI id, account verification, transfer status..."
                        style={{ width: "100%", padding: 10, background: "#161616", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff", minHeight: 80, outline: "none", resize: "none" }}
                      />
                    </div>

                    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                      <button className="action-btn btn-outline" onClick={() => setShowReleaseModal(false)}>Cancel</button>
                      <button className="action-btn btn-gold" onClick={handleReleasePayout} disabled={payoutActionLoading}>
                        Confirm Release Payout
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Payout Details Modal */}
              {showDetailModal && detailPayout && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowDetailModal(false)}>
                  <div className="modal-box" style={{ background: "#0c0c0c", border: "1px solid #c9a96e", maxWidth: 640, width: "100%", maxHeight: "90vh", overflowY: "auto", padding: 36 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: 16 }}>
                      <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, color: "#c9a96e", margin: 0 }}>Payout <em style={{ color: "#fff" }}>Details</em></h3>
                      <button onClick={() => setShowDetailModal(false)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", fontSize: 20, cursor: "pointer" }}>✕</button>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                      {/* Left Column: Booking & Reservation */}
                      <div>
                        <h4 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, color: "#c9a96e", marginBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.04)", paddingBottom: 6 }}>Booking Information</h4>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13, color: "rgba(255,255,255,0.7)" }}>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Booking ID:</span> #{detailPayout.booking_id}</div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Property:</span> {propertyNames[detailPayout.property_id] || `Property #${detailPayout.property_id}`}</div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Guest Name:</span> {bookings.find(b => b.id === detailPayout.booking_id)?.user_name || bookings.find(b => b.id === detailPayout.booking_id)?.user_email || "N/A"}</div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Host Name:</span> {detailPayout.host_name || "Host"}</div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Booking Amount:</span> <span className="gold">{formatINR(detailPayout.total_booking_amount)}</span></div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Vilora Commission:</span> <span style={{ color: "rgba(255,255,255,0.5)" }}>{formatINR(detailPayout.vilora_commission)}</span></div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Host Earnings:</span> <span className="gold" style={{ fontWeight: 600 }}>{formatINR(detailPayout.host_payout_amount)}</span></div>
                        </div>

                        <h4 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, color: "#c9a96e", marginTop: 24, marginBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.04)", paddingBottom: 6 }}>Reservation</h4>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13, color: "rgba(255,255,255,0.7)" }}>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Check-in:</span> {bookings.find(b => b.id === detailPayout.booking_id)?.check_in ? formatDate(bookings.find(b => b.id === detailPayout.booking_id)!.check_in) : "N/A"}</div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Check-out:</span> {bookings.find(b => b.id === detailPayout.booking_id)?.check_out ? formatDate(bookings.find(b => b.id === detailPayout.booking_id)!.check_out) : "N/A"}</div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Nights:</span> {bookings.find(b => b.id === detailPayout.booking_id) ? getNights(bookings.find(b => b.id === detailPayout.booking_id)!.check_in, bookings.find(b => b.id === detailPayout.booking_id)!.check_out) : "N/A"}</div>
                        </div>
                      </div>

                      {/* Right Column: Settlement & Payment */}
                      <div>
                        <h4 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, color: "#c9a96e", marginBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.04)", paddingBottom: 6 }}>Settlement</h4>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13, color: "rgba(255,255,255,0.7)" }}>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Settlement Received:</span> {detailPayout.settlement_received ? "🟢 Yes" : "⏳ No"}</div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Settlement Date:</span> {detailPayout.settlement_date ? formatDate(detailPayout.settlement_date) : "—"}</div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Release Date:</span> {detailPayout.release_date ? formatDate(detailPayout.release_date) : "—"}</div>
                        </div>

                        <h4 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, color: "#c9a96e", marginTop: 24, marginBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.04)", paddingBottom: 6 }}>Payment Information</h4>
                        {detailPayout.host_payout_method ? (
                          <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13, color: "rgba(255,255,255,0.7)" }}>
                            <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Preferred Method:</span> <span style={{ textTransform: "uppercase" }}>{detailPayout.host_payout_method.preferred_method || "bank"}</span></div>
                            {detailPayout.host_payout_method.preferred_method === "upi" ? (
                              <div><span style={{ color: "rgba(255,255,255,0.3)" }}>UPI ID:</span> {detailPayout.host_payout_method.upi_id || "N/A"}</div>
                            ) : (
                              <>
                                <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Bank Name:</span> {detailPayout.host_payout_method.bank_name || "N/A"}</div>
                                <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Account Holder:</span> {detailPayout.host_payout_method.account_holder_name || "N/A"}</div>
                                <div>
                                  <span style={{ color: "rgba(255,255,255,0.3)" }}>Account Number:</span> {detailPayout.host_payout_method.account_number 
                                    ? `•••• •••• ${detailPayout.host_payout_method.account_number.slice(-4)}` 
                                    : "N/A"}
                                </div>
                              </>
                            )}
                          </div>
                        ) : (
                          <div style={{ fontSize: 12, color: "#f97316", fontStyle: "italic" }}>Host has not configured payout details yet.</div>
                        )}
                      </div>
                    </div>

                    {/* Footer: Release Information */}
                    <div style={{ marginTop: 28, paddingTop: 20, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                      <h4 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, color: "#c9a96e", marginBottom: 12 }}>Release Information</h4>
                      {detailPayout.status === "paid" ? (
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, fontSize: 13, color: "rgba(255,255,255,0.7)" }}>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Payment Method:</span> {detailPayout.payment_method || "N/A"}</div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Transaction Ref:</span> <span style={{ fontFamily: "monospace" }}>{detailPayout.transaction_reference || "N/A"}</span></div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Paid Date:</span> {detailPayout.paid_at ? formatDate(detailPayout.paid_at) : "—"}</div>
                          <div><span style={{ color: "rgba(255,255,255,0.3)" }}>Admin Notes:</span> {detailPayout.notes || "—"}</div>
                        </div>
                      ) : (
                        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", fontStyle: "italic" }}>This payout has not been released yet.</div>
                      )}
                    </div>

                    <div style={{ marginTop: 32, display: "flex", justifyContent: "flex-end" }}>
                      <button onClick={() => setShowDetailModal(false)} className="action-btn btn-gold" style={{ padding: "10px 24px" }}>Close</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* REVIEWS */}
          {activeTab === "reviews" && (
            <div>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", color: "#c9a96e", display: "block", marginBottom: 8 }}>Moderation</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>All <em style={{ color: "#c9a96e" }}>Reviews</em></h1>

              {reviews.length === 0 ? (
                <div style={{ textAlign: "center", padding: 60, background: "#0d0d0d", borderRadius: 20 }}>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.3)" }}>No reviews yet</p>
                </div>
              ) : reviews.map(r => (
                <div key={r.id} style={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "20px 22px", marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <img src={propertyImages[r.property_id] || propertyImages[0]} alt="" style={{ width: 48, height: 36, borderRadius: 8, objectFit: "cover" }} />
                      <div>
                        <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, marginBottom: 2 }}>{propertyNames[r.property_id]}</p>
                        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)" }}>
                          by {r.user_name} · {formatDate(r.created_at)}
                        </p>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ color: "#c9a96e", fontSize: 14 }}>{"⭐".repeat(r.rating)}</span>
                      <button className="action-btn btn-delete" style={{ border: "1px solid rgba(200,80,80,0.15)" }} onClick={() => deleteReview(r.id)}>🗑️ Delete</button>
                    </div>
                  </div>
                  <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 16, lineHeight: 1.65, color: "rgba(255,255,255,0.6)", fontStyle: "italic" }}>"{r.text}"</p>
                </div>
              ))}
            </div>
          )}

          {/* USERS */}
          {activeTab === "users" && (
            <div>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", color: "#c9a96e", display: "block", marginBottom: 8 }}>Management</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>All <em style={{ color: "#c9a96e" }}>Users</em></h1>

              <div className="table-wrap">
                <div className="table-header" style={{ gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr" }}>
                  <span>Email</span><span>Bookings</span><span>Total Spent</span><span>Reviews</span><span>Last Booking</span>
                </div>
                {[...new Set(bookings.map(b => b.user_email))].map(email => {
                  const userBookings = bookings.filter(b => b.user_email === email);
                  const userSpent = userBookings.filter(b => b.status !== "cancelled").reduce((s, b) => s + b.total_price, 0);
                  const userReviews = reviews.filter(r => r.user_id === userBookings[0]?.user_id).length;
                  const lastBooking = userBookings[0]?.created_at;
                  return (
                    <div key={email} className="table-row" style={{ gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr" }}>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.7)" }}>{email}</span>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.5)", textAlign: "center" }}>{userBookings.length}</span>
                      <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 16 }} className="gold">{formatINR(userSpent)}</span>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.5)", textAlign: "center" }}>{userReviews}</span>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)" }}>{lastBooking ? formatDate(lastBooking) : "—"}</span>
                    </div>
                  );
                })}
              </div>

              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.2)", marginTop: 12, textAlign: "right" }}>
                {[...new Set(bookings.map(b => b.user_email))].length} unique users
              </p>
            </div>
          )}

        </main>
      </div>
    </main>
  );
}
