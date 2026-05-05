"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { supabase } from "@/lib/supabase";

type Booking = {
  id: number;
  property_id: number;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  created_at: string;
  properties?: {
    title: string;
    location: string;
    image: string;
  };
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, isSignedIn, isLoaded } = useUser();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoaded && !isSignedIn) router.push("/sign-in");
  }, [isLoaded, isSignedIn, router]);

  useEffect(() => {
    async function fetchBookings() {
      if (!user) return;
      const { data } = await supabase
        .from("bookings")
        .select("*, properties(title, location, image)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setBookings(data || []);
      setLoading(false);
    }
    if (user) fetchBookings();
  }, [user]);

  const nights = (checkIn: string, checkOut: string) =>
    Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24));

  const statusColor = (status: string) => {
    if (status === "confirmed") return "#4ade80";
    if (status === "pending") return "#c9a96e";
    if (status === "cancelled") return "#ff6b6b";
    return "#fff";
  };

  if (!isLoaded || loading) {
    return (
      <div style={{ background: "#080808", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 40, height: 40, border: "2px solid #c9a96e", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <main style={{ background: "#080808", minHeight: "100vh", color: "#fff", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500&family=DM+Sans:wght@300;400;500;600&display=swap');`}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid rgba(201,169,110,0.1)", padding: "24px 56px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => router.push("/")}>
          <div style={{ width: 34, height: 34, background: "linear-gradient(135deg, #c9a96e, #a07840)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontStyle: "italic", fontWeight: 600, color: "#080808" }}>V</div>
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 6, textTransform: "uppercase", background: "linear-gradient(135deg, #c9a96e, #f0d898)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Vilora's</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #c9a96e, #a07840)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 600, color: "#080808" }}>
            {user?.firstName?.[0] || "U"}
          </div>
          <span style={{ fontSize: 14, color: "rgba(255,255,255,0.6)" }}>{user?.firstName} {user?.lastName}</span>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "56px 24px" }}>

        {/* Title */}
        <div style={{ marginBottom: 48 }}>
          <span style={{ fontSize: 10, letterSpacing: 5, color: "#c9a96e", textTransform: "uppercase", display: "block", marginBottom: 12 }}>My Account</span>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 48, fontWeight: 300 }}>Your Trips</h1>
          <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 14, marginTop: 8 }}>{bookings.length} booking{bookings.length !== 1 ? "s" : ""} found</p>
        </div>

        {/* No Bookings */}
        {bookings.length === 0 && (
          <div style={{ textAlign: "center", padding: "80px 20px", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: 24 }}>
            <p style={{ fontSize: 48, marginBottom: 20 }}>🏡</p>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, marginBottom: 10 }}>No trips yet</p>
            <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 14, marginBottom: 28 }}>Time to find your next luxury stay</p>
            <button onClick={() => router.push("/")}
              style={{ background: "linear-gradient(135deg, #c9a96e, #a07840)", color: "#080808", border: "none", borderRadius: 40, padding: "12px 32px", fontSize: 12, fontWeight: 600, cursor: "pointer", letterSpacing: 1.5, textTransform: "uppercase" }}>
              Explore Stays →
            </button>
          </div>
        )}

        {/* Bookings Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 24 }}>
          {bookings.map(booking => (
            <div key={booking.id} style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 20, overflow: "hidden", transition: "all 0.3s" }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(201,169,110,0.2)")}
              onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)")}>

              {/* Property Image */}
              <div style={{ height: 180, overflow: "hidden", position: "relative" }}>
                <img src={booking.properties?.image || "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=600"} alt={booking.properties?.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.6) 100%)" }} />
                <div style={{ position: "absolute", top: 14, right: 14, background: "rgba(8,8,8,0.7)", backdropFilter: "blur(8px)", borderRadius: 20, padding: "4px 14px", fontSize: 11, fontWeight: 600, color: statusColor(booking.status), border: `1px solid ${statusColor(booking.status)}33`, letterSpacing: 1, textTransform: "uppercase" }}>
                  {booking.status}
                </div>
              </div>

              {/* Info */}
              <div style={{ padding: "20px 22px" }}>
                <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 400, marginBottom: 4 }}>
                  {booking.properties?.title || `Property #${booking.property_id}`}
                </h3>
                <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 16 }}>
                  {booking.properties?.location}
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                  <div style={{ background: "#161616", borderRadius: 10, padding: "12px 14px" }}>
                    <p style={{ fontSize: 9, letterSpacing: 2, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", marginBottom: 4 }}>Check In</p>
                    <p style={{ fontSize: 14, color: "#fff" }}>{new Date(booking.check_in).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                  </div>
                  <div style={{ background: "#161616", borderRadius: 10, padding: "12px 14px" }}>
                    <p style={{ fontSize: 9, letterSpacing: 2, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", marginBottom: 4 }}>Check Out</p>
                    <p style={{ fontSize: 14, color: "#fff" }}>{new Date(booking.check_out).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 14, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                  <div>
                    <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 2 }}>{nights(booking.check_in, booking.check_out)} nights · {booking.guests} guests</p>
                    <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: "#c9a96e" }}>${booking.total_price.toLocaleString()}</p>
                  </div>
                  <button onClick={() => router.push(`/property/${booking.property_id}`)}
                    style={{ background: "transparent", border: "1px solid rgba(201,169,110,0.3)", borderRadius: 20, padding: "8px 18px", fontSize: 11, color: "#c9a96e", cursor: "pointer", letterSpacing: 1, textTransform: "uppercase" }}>
                    View →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}