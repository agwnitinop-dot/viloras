"use client";

import { useEffect, useState } from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { convertLegacyPriceToINR, formatINR } from "@/lib/preferences";

interface Booking {
  id: number;
  property_id: number;
  user_email: string;
  user_id: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  
  created_at: string;
}

interface Review {
  id: number;
  property_id: number;
  user_name: string;
  rating: number;
  text: string;
  created_at: string;
}

interface Property {
  id: number;
  title: string;
  location: string;
  price: number;
  image: string;
  status?: string;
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

const propertyPrices: { [key: number]: number } = {
  0: 320, 1: 450, 2: 580, 3: 275,
};

export default function HostDashboard() {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState("overview");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [listings, setListings] = useState<Property[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [listingStatus, setListingStatus] = useState<{ [key: number]: string }>({});
  const [deletingListingId, setDeletingListingId] = useState<number | null>(null);

  // Confirm/decline modal
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionBooking, setActionBooking] = useState<Booking | null>(null);
  const [actionType, setActionType] = useState<"confirm" | "decline">("confirm");
  const [actionLoading, setActionLoading] = useState(false);

  // Payout Settings State
  const [accountHolderName, setAccountHolderName] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [upiId, setUpiId] = useState("");
  const [preferredMethod, setPreferredMethod] = useState<"bank" | "upi">("bank");
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    fetchHostData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function fetchHostData() {
    setLoading(true);

    // Step 1: Fetch host's own properties
    const { data: propData } = await supabase
      .from("properties")
      .select("*")
      .eq("host_id", user?.id)
      .order("id");
    const hostListings = propData || [];
    setListings(hostListings);
    setListingStatus(Object.fromEntries(hostListings.map(p => [p.id, p.status || "active"])));

    // Step 2: Extract property IDs
    const propertyIds = hostListings.map(p => p.id);

    // Step 3: Fetch bookings & reviews scoped to host's properties only
    if (propertyIds.length > 0) {
      const [bookingsRes, reviewsRes] = await Promise.all([
        supabase
          .from("bookings")
          .select("*")
          .in("property_id", propertyIds)
          .order("created_at", { ascending: false }),
        supabase
          .from("reviews")
          .select("*")
          .in("property_id", propertyIds)
          .order("created_at", { ascending: false }),
      ]);
      setBookings(bookingsRes.data || []);
      setReviews(reviewsRes.data || []);
    } else {
      // No properties → no bookings or reviews
      setBookings([]);
      setReviews([]);
    }

    try {
      const res = await fetch(`/api/payouts?user_id=${user?.id}`);
      const data = await res.json();
      if (data.payouts) {
        setPayouts(data.payouts);
      }
    } catch (err: any) {
      console.error("Error loading payouts for host:", err);
    }

    // Fetch host payout settings
    try {
      setSettingsLoading(true);
      const res = await fetch("/api/host/payout-settings");
      const data = await res.json();
      if (data.method) {
        setAccountHolderName(data.method.account_holder_name || "");
        setBankName(data.method.bank_name || "");
        setAccountNumber(data.method.account_number || "");
        setIfscCode(data.method.ifsc_code || "");
        setUpiId(data.method.upi_id || "");
        setPreferredMethod(data.method.preferred_method || "bank");
      }
    } catch (err) {
      console.error("Error fetching payout settings:", err);
    } finally {
      setSettingsLoading(false);
    }

    setLoading(false);
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSettingsSaving(true);
    try {
      const res = await fetch("/api/host/payout-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountHolderName,
          bankName,
          accountNumber,
          ifscCode,
          upiId,
          preferredMethod
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("✅ Payout settings saved successfully!");
      } else {
        showToast(data.error || "Failed to save payout settings");
      }
    } catch (err) {
      showToast("Error saving payout settings");
    } finally {
      setSettingsSaving(false);
    }
  }

  async function deleteListing(id: number) {
    if (!confirm("Delete this listing and its bookings/reviews?")) return;
    setDeletingListingId(id);
    const { error: reviewsError } = await supabase.from("reviews").delete().eq("property_id", id);
    const { error: bookingsError } = reviewsError ? { error: reviewsError } : await supabase.from("bookings").delete().eq("property_id", id);
    const { error: propertyError } = reviewsError || bookingsError
      ? { error: reviewsError || bookingsError }
      : await supabase.from("properties").delete().eq("id", id);

    if (propertyError) {
      showToast("Could not delete listing");
    } else {
      setListings(prev => prev.filter(p => p.id !== id));
      setBookings(prev => prev.filter(b => b.property_id !== id));
      setReviews(prev => prev.filter(r => r.property_id !== id));
      showToast("Listing deleted");
    }
    setDeletingListingId(null);
  }

  async function handleBookingAction() {
    if (!actionBooking) return;
    setActionLoading(true);
    const newStatus = actionType === "confirm" ? "confirmed" : "cancelled";
    const { error } = await supabase
      .from("bookings")
      .update({ status: newStatus })
      .eq("id", actionBooking.id);
    if (!error) {
      setBookings(prev => prev.map(b => b.id === actionBooking.id ? { ...b, status: newStatus } : b));
      showToast(actionType === "confirm" ? "✅ Booking confirmed!" : "❌ Booking declined");
    }
    setActionLoading(false);
    setShowActionModal(false);
    setActionBooking(null);
  }

  function getNights(checkIn: string, checkOut: string) {
    return Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000));
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  const listingById = new Map(listings.map(p => [p.id, p]));
  const getPropertyName = (id: number) => listingById.get(id)?.title || propertyNames[id] || `Property #${id}`;
  const getPropertyImage = (id: number) => listingById.get(id)?.image || propertyImages[id] || propertyImages[0];

  // Computed stats from real payouts
  const totalEarnings = payouts.filter(p => p.status === "paid").reduce((s, p) => s + p.host_payout_amount, 0);
  const pendingPayoutsAmt = payouts.filter(p => p.status === "pending_settlement" || p.status === "ready_for_release").reduce((s, p) => s + p.host_payout_amount, 0);
  const paidPayoutsAmt = payouts.filter(p => p.status === "paid").reduce((s, p) => s + p.host_payout_amount, 0);
  const upcomingReleasesAmt = payouts.filter(p => p.status === "pending_settlement" && new Date(p.release_date) > new Date()).reduce((s, p) => s + p.host_payout_amount, 0);

  const availableForRelease = payouts.filter(p => p.status === "ready_for_release").reduce((s, p) => s + p.host_payout_amount, 0);
  const pendingSettlement = payouts.filter(p => p.status === "pending_settlement").reduce((s, p) => s + p.host_payout_amount, 0);
  const paidEarnings = payouts.filter(p => p.status === "paid").reduce((s, p) => s + p.host_payout_amount, 0);
  const totalLifetimeEarnings = payouts.filter(p => p.status !== "cancelled").reduce((s, p) => s + p.host_payout_amount, 0);

  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(b => b.status === "pending");
  const confirmedBookings = bookings.filter(b => b.status === "confirmed" || b.status === "completed");
  const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "—";
  const activeListingsCount = listings.filter(p => (listingStatus[p.id] || p.status || "active") === "active").length;

  // Per property stats
  const propertyStats = listings.map(property => {
    const id = property.id;
    const propBookings = bookings.filter(b => b.property_id === id && (b.status === "confirmed" || b.status === "completed"));
    const propEarnings = payouts.filter(p => p.property_id === id && p.status === "paid").reduce((s, p) => s + p.host_payout_amount, 0);
    const propReviews = reviews.filter(r => r.property_id === id);
    const propRating = propReviews.length > 0 ? (propReviews.reduce((s, r) => s + r.rating, 0) / propReviews.length).toFixed(1) : "—";
    return { id, bookings: propBookings.length, earnings: propEarnings, rating: propRating, reviews: propReviews.length };
  });

  const recentMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const monthlyEarnings = recentMonths.map((month, i) => ({
    month,
    amount: payouts
      .filter(p => p.status === "paid" && new Date(p.paid_at || "").getMonth() === i)
      .reduce((s, p) => s + p.host_payout_amount, 0),
  }));
  const maxEarning = Math.max(...monthlyEarnings.map(e => e.amount), 1);

  if (!user) return (
    <div style={{ minHeight: "100vh", background: "#080808", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "#fff", fontFamily: "'DM Sans', sans-serif" }}>Please sign in to access host dashboard.</p>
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
        .layout { display: grid; grid-template-columns: 240px 1fr; max-width: 1400px; margin: 0 auto; padding: 40px 48px; gap: 40px; }
        .sidebar { position: sticky; top: 112px; height: fit-content; }
        .sidebar-card { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.12); border-radius: 20px; padding: 20px; margin-bottom: 16px; }
        .avatar-wrap { width: 64px; height: 64px; border-radius: 50%; background: linear-gradient(135deg, #c9a96e, #a07840); display: flex; align-items: center; justify-content: center; font-size: 26px; color: #080808; margin-bottom: 12px; overflow: hidden; }
        .avatar-wrap img { width: 100%; height: 100%; object-fit: cover; }
        .nav-item { display: flex; align-items: center; gap: 12px; padding: 11px 14px; border-radius: 12px; cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif; font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 3px; border: 1px solid transparent; }
        .nav-item:hover { color: rgba(255,255,255,0.8); background: rgba(255,255,255,0.03); }
        .nav-item.active { color: #c9a96e; background: rgba(201,169,110,0.08); border-color: rgba(201,169,110,0.15); }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
        .stat-card { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.1); border-radius: 18px; padding: 22px; transition: all 0.3s; }
        .stat-card:hover { border-color: rgba(201,169,110,0.25); }
        .listing-card { background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; overflow: hidden; margin-bottom: 16px; display: flex; transition: all 0.3s; }
        .listing-card:hover { border-color: rgba(201,169,110,0.2); }
        .listing-img { width: 180px; height: 160px; object-fit: cover; flex-shrink: 0; }
        .listing-info { padding: 20px 24px; flex: 1; }
        .lst-label { font-family: 'DM Sans', sans-serif; font-size: 9px; letter-spacing: 1.5px; text-transform: uppercase; color: rgba(201,169,110,0.5); margin-bottom: 4px; }
        .lst-value { font-family: 'Cormorant Garamond', serif; font-size: 20px; font-weight: 500; }
        .action-btn { padding: 9px 18px; border-radius: 10px; font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; transition: all 0.2s; border: none; white-space: nowrap; }
        .btn-gold { background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; font-weight: 600; }
        .btn-gold:hover { opacity: 0.9; transform: translateY(-1px); }
        .btn-outline { background: transparent; color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.1) !important; }
        .btn-outline:hover { border-color: rgba(201,169,110,0.3) !important; color: #c9a96e; }
        .btn-green { background: rgba(100,200,100,0.12); color: #7dcf7d; border: 1px solid rgba(100,200,100,0.2) !important; }
        .btn-green:hover { background: rgba(100,200,100,0.2); }
        .btn-red { background: rgba(200,80,80,0.1); color: #e07070; border: 1px solid rgba(200,80,80,0.2) !important; }
        .btn-red:hover { background: rgba(200,80,80,0.2); }
        .booking-row { background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; padding: 18px 22px; margin-bottom: 12px; display: flex; align-items: center; gap: 16px; transition: all 0.3s; }
        .booking-row:hover { border-color: rgba(201,169,110,0.15); }
        .status-badge { display: inline-flex; align-items: center; gap: 4px; padding: 4px 12px; border-radius: 20px; font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 500; }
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
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(8px); z-index: 500; display: flex; align-items: center; justify-content: center; padding: 24px; }
        .modal-box { background: #0f0f0f; border: 1px solid rgba(201,169,110,0.25); border-radius: 24px; padding: 40px; max-width: 440px; width: 100%; }
        .chart-wrap { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.1); border-radius: 18px; padding: 28px; margin-bottom: 24px; }
        .chart-bars { display: flex; align-items: flex-end; gap: 12px; height: 120px; margin-top: 20px; }
        .chart-bar-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; }
        .chart-bar { width: 100%; border-radius: 4px 4px 0 0; background: linear-gradient(to top, #a07840, #c9a96e); transition: all 0.3s; cursor: pointer; }
        .chart-bar:hover { opacity: 0.8; }
        .toggle-switch { width: 44px; height: 24px; border-radius: 12px; cursor: pointer; position: relative; flex-shrink: 0; transition: background 0.3s; border: none; }
        .toggle-knob { width: 18px; height: 18px; border-radius: 50%; background: #fff; position: absolute; top: 3px; transition: left 0.2s; }
        .occupancy-bar { height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden; margin-top: 6px; }
        .occupancy-fill { height: 100%; background: linear-gradient(135deg, #c9a96e, #f0d898); border-radius: 3px; }
        .toast { position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%); background: #0f0f0f; border: 1px solid rgba(201,169,110,0.3); border-radius: 40px; padding: 14px 28px; font-family: 'DM Sans', sans-serif; font-size: 14px; color: #fff; z-index: 1000; box-shadow: 0 8px 32px rgba(0,0,0,0.5); animation: slideUp 0.3s ease; }
        @keyframes slideUp { from { transform: translateX(-50%) translateY(20px); opacity: 0; } to { transform: translateX(-50%) translateY(0); opacity: 1; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 900px) {
          .layout { grid-template-columns: 1fr; padding: 24px; }
          .sidebar { position: static; }
          .stats-grid { grid-template-columns: 1fr 1fr; }
          .listing-card { flex-direction: column; }
          .listing-img { width: 100%; height: 200px; }
          .nav { padding: 0 24px; }
        }
      `}</style>

      {/* TOAST */}
      {toast && <div className="toast">{toast}</div>}

      {/* ACTION MODAL */}
      {showActionModal && actionBooking && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowActionModal(false)}>
          <div className="modal-box">
            <div style={{ fontSize: 48, textAlign: "center", marginBottom: 16 }}>
              {actionType === "confirm" ? "✅" : "❌"}
            </div>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, textAlign: "center", marginBottom: 8 }}>
              {actionType === "confirm" ? "Confirm Booking?" : "Decline Booking?"}
            </h2>
            <div style={{ background: "#161616", borderRadius: 14, padding: "16px 20px", margin: "20px 0" }}>
              <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, marginBottom: 6 }}>{getPropertyName(actionBooking.property_id)}</p>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 4 }}>
                {formatDate(actionBooking.check_in)} → {formatDate(actionBooking.check_out)}
              </p>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 4 }}>
                {actionBooking.guests} guests · {getNights(actionBooking.check_in, actionBooking.check_out)} nights
              </p>
              <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: "#c9a96e", marginTop: 8 }}>
                {formatINR(actionBooking.total_price)}
              </p>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => setShowActionModal(false)} className="action-btn btn-outline" style={{ flex: 1, border: "1px solid rgba(255,255,255,0.1)" }}>Cancel</button>
              <button onClick={handleBookingAction} disabled={actionLoading}
                className={`action-btn ${actionType === "confirm" ? "btn-green" : "btn-red"}`}
                style={{ flex: 1, border: actionType === "confirm" ? "1px solid rgba(100,200,100,0.2)" : "1px solid rgba(200,80,80,0.2)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {actionLoading
                  ? <div style={{ width: 14, height: 14, border: "2px solid currentColor", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                  : actionType === "confirm" ? "✓ Confirm" : "✗ Decline"}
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
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#c9a96e", letterSpacing: 1, textTransform: "uppercase" }}>Host Dashboard</span>
  <Link href="/reviews" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none", transition: "color 0.2s" }}
    onMouseEnter={e => e.currentTarget.style.color = "#c9a96e"}
    onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.4)"}>
    ⭐ Reviews
  </Link>
  <Link href="/dashboard" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none", transition: "color 0.2s" }}
    onMouseEnter={e => e.currentTarget.style.color = "#c9a96e"}
    onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.4)"}>
    Guest Dashboard
  </Link>
</div>
            <UserButton />
          </div>
        </div>
      </nav>

      <div className="layout">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-card">
            <div className="avatar-wrap">
              {user?.imageUrl ? <img src={user.imageUrl} alt="avatar" /> : (user?.firstName?.[0] || "H")}
            </div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 500, marginBottom: 3 }}>{user?.firstName} {user?.lastName}</div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 12 }}>{user?.emailAddresses?.[0]?.emailAddress}</div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(201,169,110,0.1)", border: "1px solid rgba(201,169,110,0.2)", borderRadius: 20, padding: "4px 12px", fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: "#c9a96e", letterSpacing: 1, textTransform: "uppercase" }}>🏅 Superhost</div>
          </div>

          <div className="sidebar-card" style={{ padding: "12px" }}>
            {[
              { id: "overview", icon: "📊", label: "Overview" },
              { id: "listings", icon: "🏠", label: "My Listings" },
              { id: "calendar", icon: "📅", label: "Calendar", isLink: true, href: "/host/calendar" },
              { id: "requests", icon: "📨", label: "Booking Requests", badge: pendingBookings.length },
              { id: "earnings", icon: "💰", label: "Earnings" },
              { id: "payout-settings", icon: "⚙️", label: "Payout Settings" },
              { id: "reviews", icon: "⭐", label: "Guest Reviews" },
            ].map(item => item.isLink ? (
              <Link key={item.id} href={item.href} style={{ textDecoration: 'none' }}>
                <div className={`nav-item ${activeTab === item.id ? "active" : ""}`}>
                  <span style={{ fontSize: 15 }}>{item.icon}</span>
                  <span style={{ flex: 1 }}>{item.label}</span>
                </div>
              </Link>
            ) : (
              <div key={item.id} className={`nav-item ${activeTab === item.id ? "active" : ""}`} onClick={() => setActiveTab(item.id)}>
                <span style={{ fontSize: 15 }}>{item.icon}</span>
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge ? (
                  <span style={{ background: "#c9a96e", color: "#080808", borderRadius: "50%", width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700 }}>
                    {item.badge}
                  </span>
                ) : null}
              </div>
            ))}
          </div>

          <div className="sidebar-card">
            <span className="section-label" style={{ display: "block", marginBottom: 14 }}>Host Score</span>
            {[
              { label: "Total bookings", value: totalBookings },
              { label: "Confirmed", value: confirmedBookings.length },
              { label: "Avg rating", value: `${avgRating} ★` },
              { label: "Total earned", value: formatINR(totalEarnings) },
            ].map(s => (
              <div key={s.label} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontFamily: "'DM Sans', sans-serif" }}>
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>{s.label}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#c9a96e" }}>{s.value}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main>

          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Dashboard</span>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
                <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, margin: 0 }}>
                  Welcome, <em style={{ color: "#c9a96e" }}>{user?.firstName}!</em>
                </h1>
                <Link href="/host/create-listing" style={{ textDecoration: "none" }}>
                  <button className="action-btn btn-gold" style={{ padding: "14px 32px", fontSize: 14 }}>
                    {listings.length === 0 ? "Start Hosting →" : "+ Add New Property"}
                  </button>
                </Link>
              </div>

              <div className="stats-grid">
                {[
                  { icon: "💰", num: formatINR(totalEarnings), label: "Total Earnings" },
                  { icon: "📅", num: totalBookings, label: "Total Bookings" },
                  { icon: "🏠", num: activeListingsCount, label: "Active Listings" },
                  { icon: "⭐", num: avgRating, label: "Avg Rating" },
                ].map(s => (
                  <div key={s.label} className="stat-card">
                    <div style={{ fontSize: 22, marginBottom: 10 }}>{s.icon}</div>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 500, marginBottom: 4 }} className="gold">{s.num}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)" }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Earnings chart */}
              <div className="chart-wrap">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span className="section-label" style={{ display: "block", marginBottom: 4 }}>Earnings Overview</span>
                    <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400 }}>Last 6 months</h3>
                  </div>
                  <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 500 }} className="gold">{formatINR(totalEarnings)}</span>
                </div>
                <div className="chart-bars">
                  {monthlyEarnings.map(e => (
                    <div key={e.month} className="chart-bar-wrap">
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: "#c9a96e" }}>{formatINR(e.amount)}</div>
                      <div className="chart-bar" style={{ height: `${(e.amount / maxEarning) * 100}%` }} />
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)" }}>{e.month}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pending requests */}
              {pendingBookings.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400 }}>Pending Requests</h3>
                    <button className="action-btn btn-outline" style={{ border: "1px solid rgba(255,255,255,0.1)" }} onClick={() => setActiveTab("requests")}>View all</button>
                  </div>
                  {pendingBookings.slice(0, 3).map(b => (
                    <div key={b.id} className="booking-row">
                      <img src={getPropertyImage(b.property_id)} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, marginBottom: 2 }}>{getPropertyName(b.property_id)}</div>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>
                          {formatDate(b.check_in)} → {formatDate(b.check_out)} · {b.guests} guests
                        </div>
                      </div>
                      <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 500, marginRight: 16 }} className="gold">{formatINR(b.total_price)}</span>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button className="action-btn btn-green" style={{ border: "1px solid rgba(100,200,100,0.2)" }}
                          onClick={() => { setActionBooking(b); setActionType("confirm"); setShowActionModal(true); }}>✓ Accept</button>
                        <button className="action-btn btn-red" style={{ border: "1px solid rgba(200,80,80,0.2)" }}
                          onClick={() => { setActionBooking(b); setActionType("decline"); setShowActionModal(true); }}>✗ Decline</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* LISTINGS TAB */}
          {activeTab === "listings" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Properties</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Your <em style={{ color: "#c9a96e" }}>listings</em></h1>

              {listings.map(property => {
                const id = property.id;
                const stats = propertyStats.find(s => s.id === id) || { id, bookings: 0, earnings: 0, rating: "â€”", reviews: 0 };
                const isActive = listingStatus[id] === "active";
                const occupancy = Math.min(100, Math.round((stats.bookings / 30) * 100));
                return (
                  <div key={id} className="listing-card">
                    <img src={property.image} alt={property.title} className="listing-img" />
                    <div className="listing-info">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                        <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 500 }}>{property.title}</h3>
                        <button
                          className="toggle-switch"
                          style={{ background: isActive ? "linear-gradient(135deg, #c9a96e, #a07840)" : "rgba(255,255,255,0.1)" }}
                          onClick={() => {
                            setListingStatus(prev => ({ ...prev, [id]: prev[id] === "active" ? "paused" : "active" }));
                            showToast(isActive ? "⏸ Listing paused" : "✅ Listing activated");
                          }}>
                          <div className="toggle-knob" style={{ left: isActive ? "calc(100% - 21px)" : 3 }} />
                        </button>
                      </div>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 14 }}>📍 {property.location}</p>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 14 }}>
                        {[
                          { label: "Price", value: `${formatINR(convertLegacyPriceToINR(property.price))}/night` },
                          { label: "Bookings", value: stats.bookings },
                          { label: "Earnings", value: formatINR(stats.earnings) },
                          { label: "Rating", value: `★ ${stats.rating}` },
                        ].map(s => (
                          <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "10px 12px" }}>
                            <div className="lst-label">{s.label}</div>
                            <div className="lst-value gold">{s.value}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{ marginBottom: 14 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.35)", marginBottom: 4 }}>
                          <span>Occupancy</span>
                          <span style={{ color: "#c9a96e" }}>{occupancy}%</span>
                        </div>
                        <div className="occupancy-bar">
                          <div className="occupancy-fill" style={{ width: `${occupancy}%` }} />
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <Link href={`/property/${id}`}>
                          <button className="action-btn btn-gold">View on site</button>
                        </Link>
                        <Link href={`/host/calendar/${id}`}>
                          <button className="action-btn btn-outline" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
                            📅 Calendar
                          </button>
                        </Link>
                        <button className="action-btn btn-outline" style={{ border: "1px solid rgba(255,255,255,0.1)" }}
                          onClick={() => { setActiveTab("requests"); showToast("📅 Showing bookings for this property"); }}>
                          View bookings
                        </button>
                        <Link href={`/host/edit-listing/${id}`}>
                        <button className="action-btn btn-outline" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
                         Edit listing
                        </button>
                        </Link>
                        <button className="action-btn btn-red" disabled={deletingListingId === id} style={{ border: "1px solid rgba(200,80,80,0.2)" }}
                          onClick={() => deleteListing(id)}>
                          {deletingListingId === id ? "Deleting..." : "Delete listing"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* REQUESTS TAB */}
          {activeTab === "requests" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Incoming</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Booking <em style={{ color: "#c9a96e" }}>requests</em></h1>

              {loading ? (
                <div style={{ textAlign: "center", padding: 60 }}>
                  <div style={{ width: 36, height: 36, border: "3px solid rgba(201,169,110,0.2)", borderTopColor: "#c9a96e", borderRadius: "50%", margin: "0 auto 16px", animation: "spin 1s linear infinite" }} />
                </div>
              ) : bookings.length === 0 ? (
                <div style={{ textAlign: "center", padding: 60, background: "#0d0d0d", borderRadius: 20 }}>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.3)" }}>No booking requests yet</p>
                </div>
              ) : (
                bookings.map(b => (
                  <div key={b.id} className="booking-row">
                    <img src={getPropertyImage(b.property_id)} alt="" style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, marginBottom: 2 }}>{getPropertyName(b.property_id)}</div>
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 2 }}>
                        {b.user_email} · {b.guests} guests
                      </div>
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.25)" }}>
                        {formatDate(b.check_in)} → {formatDate(b.check_out)} · {getNights(b.check_in, b.check_out)} nights
                      </div>
                    </div>
                    <div style={{ textAlign: "right", marginRight: 16 }}>
                      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500, marginBottom: 4 }} className="gold">{formatINR(b.total_price)}</div>
                      <span className={`status-badge status-${b.status}`}>
                        {b.status === "pending" ? "⏳" : b.status === "confirmed" ? "✅" : b.status === "cancelled" ? "❌" : "🔵"} {b.status}
                      </span>
                    </div>
                    {b.status === "pending" && (
                      <div style={{ display: "flex", gap: 8 }}>
                        <button className="action-btn btn-green" style={{ border: "1px solid rgba(100,200,100,0.2)" }}
                          onClick={() => { setActionBooking(b); setActionType("confirm"); setShowActionModal(true); }}>✓ Accept</button>
                        <button className="action-btn btn-red" style={{ border: "1px solid rgba(200,80,80,0.2)" }}
                          onClick={() => { setActionBooking(b); setActionType("decline"); setShowActionModal(true); }}>✗ Decline</button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* EARNINGS TAB */}
          {activeTab === "earnings" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Financials</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Your <em style={{ color: "#c9a96e" }}>earnings</em></h1>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
                {[
                  { label: "Available for Release", value: formatINR(availableForRelease) },
                  { label: "Pending Settlement", value: formatINR(pendingSettlement) },
                  { label: "Paid Earnings", value: formatINR(paidEarnings) },
                  { label: "Total Lifetime Earnings", value: formatINR(totalLifetimeEarnings) },
                ].map(e => (
                  <div key={e.label} className="stat-card">
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 8 }}>{e.label}</div>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 500 }} className="gold">{e.value}</div>
                  </div>
                ))}
              </div>

              {/* Payout History Table */}
              <div style={{ marginBottom: 32 }}>
                <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400, marginBottom: 16 }}>Payout History</h3>
                <div className="table-wrap" style={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, overflow: "hidden" }}>
                  <div className="table-header" style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr 1fr 1.2fr 1.1fr 1.2fr 1.3fr 1.2fr", padding: "14px 20px", background: "rgba(255,255,255,0.02)", borderBottom: "1px solid rgba(255,255,255,0.05)", fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", color: "rgba(255,255,255,0.35)" }}>
                    <span>Booking</span>
                    <span>Property</span>
                    <span>Amount</span>
                    <span>Vilora Commission</span>
                    <span>Host Earnings</span>
                    <span>Release Date</span>
                    <span>Status</span>
                    <span>Paid Date</span>
                  </div>
                  {payouts.length === 0 ? (
                    <div style={{ padding: 40, textAlign: "center", fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.3)" }}>
                      No payouts recorded yet.
                    </div>
                  ) : (
                    payouts.map(p => (
                      <div key={p.id} className="table-row" style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr 1fr 1.2fr 1.1fr 1.2fr 1.3fr 1.2fr", padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.04)", alignItems: "center" }}>
                        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12 }}>#{p.booking_id}</span>
                        <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 14 }}>{getPropertyName(p.property_id).split(" ").slice(0, 2).join(" ")}</span>
                        <span className="gold" style={{ fontSize: 13 }}>{formatINR(p.total_booking_amount)}</span>
                        <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>{formatINR(p.vilora_commission)}</span>
                        <span className="gold" style={{ fontSize: 13 }}>{formatINR(p.host_payout_amount)}</span>
                        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>{formatDate(p.release_date)}</span>
                        <span style={{ display: "inline-flex" }}>
                          <span className={`status-badge status-payout-${p.status}`} style={{ fontSize: 10, padding: "2px 8px" }}>
                            {p.status === "pending_settlement" ? "🟡 Pending Settlement" :
                             p.status === "ready_for_release" ? "🔵 Ready for Release" :
                             p.status === "paid" ? "🟢 Paid" : "🔴 Cancelled"}
                          </span>
                        </span>
                        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>{p.paid_at ? formatDate(p.paid_at) : "—"}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400, marginBottom: 16 }}>Per listing breakdown</h3>
              {propertyStats.map(s => (
                <div key={s.id} style={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "18px 22px", marginBottom: 12, display: "flex", alignItems: "center", gap: 16 }}>
                  <img src={getPropertyImage(s.id)} alt="" style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, marginBottom: 3 }}>{getPropertyName(s.id)}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>{s.bookings} bookings · ★ {s.rating}</div>
                    <div className="occupancy-bar" style={{ marginTop: 8, width: 200 }}>
                      <div className="occupancy-fill" style={{ width: `${Math.min(100, s.bookings * 10)}%` }} />
                    </div>
                  </div>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 500 }} className="gold">{formatINR(s.earnings)}</div>
                </div>
              ))}
            </div>
          )}

          {/* PAYOUT SETTINGS TAB */}
          {activeTab === "payout-settings" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Preferences</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Payout <em style={{ color: "#c9a96e" }}>settings</em></h1>

              {settingsLoading ? (
                <div style={{ padding: 40, textAlign: "center", color: "rgba(255,255,255,0.4)" }}>Loading your preferences...</div>
              ) : (
                <form onSubmit={handleSaveSettings} style={{ background: "#0d0d0d", border: "1px solid rgba(201,169,110,0.1)", borderRadius: 20, padding: 32, maxWidth: 600 }}>
                  <div style={{ marginBottom: 24 }}>
                    <label style={{ display: "block", fontFamily: "'DM Sans', sans-serif", fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "rgba(255,255,255,0.4)", marginBottom: 8 }}>Preferred Payout Method</label>
                    <div style={{ display: "flex", gap: 16 }}>
                      <button type="button" onClick={() => setPreferredMethod("bank")} className={`action-btn ${preferredMethod === "bank" ? "btn-gold" : "btn-outline"}`} style={{ flex: 1, padding: "12px 18px" }}>
                        🏦 Bank Transfer
                      </button>
                      <button type="button" onClick={() => setPreferredMethod("upi")} className={`action-btn ${preferredMethod === "upi" ? "btn-gold" : "btn-outline"}`} style={{ flex: 1, padding: "12px 18px" }}>
                        📱 UPI ID
                      </button>
                    </div>
                  </div>

                  <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", margin: "24px 0" }} />

                  {/* BANK TRANSFER FIELDS */}
                  <div style={{ display: preferredMethod === "bank" ? "block" : "none" }}>
                    <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 400, marginBottom: 16 }} className="gold">Bank Account Details</h3>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                      <div>
                        <label style={{ display: "block", fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Account Holder Name</label>
                        <input type="text" value={accountHolderName} onChange={e => setAccountHolderName(e.target.value)} required={preferredMethod === "bank"} placeholder="John Doe"
                          style={{ width: "100%", background: "#161616", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: 12, color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: 13 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Bank Name</label>
                        <input type="text" value={bankName} onChange={e => setBankName(e.target.value)} required={preferredMethod === "bank"} placeholder="HDFC Bank"
                          style={{ width: "100%", background: "#161616", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: 12, color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: 13 }} />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                      <div>
                        <label style={{ display: "block", fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Account Number</label>
                        <input type="text" value={accountNumber} onChange={e => setAccountNumber(e.target.value)} required={preferredMethod === "bank"} placeholder="1234567890"
                          style={{ width: "100%", background: "#161616", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: 12, color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: 13 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>IFSC Code</label>
                        <input type="text" value={ifscCode} onChange={e => setIfscCode(e.target.value)} required={preferredMethod === "bank"} placeholder="HDFC0001234"
                          style={{ width: "100%", background: "#161616", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: 12, color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: 13 }} />
                      </div>
                    </div>
                  </div>

                  {/* UPI FIELDS */}
                  <div style={{ display: preferredMethod === "upi" ? "block" : "none" }}>
                    <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 400, marginBottom: 16 }} className="gold">UPI Details</h3>
                    <div style={{ marginBottom: 16 }}>
                      <label style={{ display: "block", fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>UPI ID</label>
                      <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)} required={preferredMethod === "upi"} placeholder="username@upi"
                        style={{ width: "100%", background: "#161616", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: 12, color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: 13 }} />
                    </div>
                  </div>

                  <div style={{ marginTop: 32 }}>
                    <button type="submit" disabled={settingsSaving} className="action-btn btn-gold" style={{ padding: "12px 28px", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                      {settingsSaving
                        ? <div style={{ width: 14, height: 14, border: "2px solid currentColor", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                        : "✓ Save Payout Settings"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* REVIEWS TAB */}
          {activeTab === "reviews" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Feedback</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Guest <em style={{ color: "#c9a96e" }}>reviews</em></h1>

              {reviews.length === 0 ? (
                <div style={{ textAlign: "center", padding: 60, background: "#0d0d0d", borderRadius: 20, border: "1px solid rgba(201,169,110,0.1)" }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>⭐</div>
                  <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, marginBottom: 8 }}>No reviews yet</p>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.3)" }}>Reviews from guests will appear here</p>
                </div>
              ) : (
                reviews.map(r => (
                  <div key={r.id} style={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "20px 22px", marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                      <div>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{r.user_name}</div>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)" }}>{getPropertyName(r.property_id)} · {formatDate(r.created_at)}</div>
                      </div>
                      <div style={{ color: "#c9a96e", fontSize: 14 }}>{"⭐".repeat(r.rating)}</div>
                    </div>
                    <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, lineHeight: 1.6, color: "rgba(255,255,255,0.65)", fontStyle: "italic" }}>{r.text}</p>
                  </div>
                ))
              )}
            </div>
          )}

        </main>
      </div>
    </main>
  );
}
