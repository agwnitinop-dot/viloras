"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { supabase } from "@/lib/supabase";
import { convertLegacyPriceToINR, formatINR } from "@/lib/preferences";

type Property = {
  id: number;
  title: string;
  location: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  description: string;
};

export default function BookingPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, isSignedIn, isLoaded } = useUser();

  const [property, setProperty] = useState<Property | null>(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push("/sign-in");
    }
  }, [isLoaded, isSignedIn, router]);

  useEffect(() => {
    async function fetchProperty() {
      const { data } = await supabase.from("properties").select("*").eq("id", id).single();
      if (data) setProperty(data);
    }
    if (id) fetchProperty();
  }, [id]);

  const nights = checkIn && checkOut
    ? Math.max(0, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)))
    : 0;

  const totalPrice = property ? nights * property.price : 0;
  const taxes = Math.round(totalPrice * 0.05);
  const totalDue = totalPrice + taxes;
  const nightlyPriceINR = property ? convertLegacyPriceToINR(property.price) : 0;
  const subtotalINR = convertLegacyPriceToINR(totalPrice);
  const taxesINR = convertLegacyPriceToINR(taxes);
  const totalDueINR = convertLegacyPriceToINR(totalDue);

  async function handleBooking() {
    if (!checkIn || !checkOut) return setError("Please select check-in and check-out dates.");
    if (nights <= 0) return setError("Check-out must be after check-in.");
    if (!user) return setError("You must be logged in.");

    setLoading(true);
    setError("");

    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        property_id: Number(id),
        user_id: user.id,
        user_email: user.emailAddresses[0]?.emailAddress,
        check_in: checkIn,
        check_out: checkOut,
        guests,
        total_price: totalDueINR,
      }),
    });

    const data = await response.json();
    setLoading(false);

    if (!data.success) {
      setError(data.error || "Something went wrong. Please try again.");
    } else {
      setSuccess(true);
    }
  }

  if (!isLoaded || !property) {
    return (
      <div style={{ background: "#080808", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 40, height: 40, border: "2px solid #c9a96e", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (success) {
    return (
      <div style={{ background: "#080808", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif" }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500&family=DM+Sans:wght@300;400;500;600&display=swap');`}</style>
        <div style={{ textAlign: "center", padding: "48px", background: "#0f0f0f", border: "1px solid rgba(201,169,110,0.2)", borderRadius: 24, maxWidth: 480 }}>
          <div style={{ fontSize: 64, marginBottom: 24 }}>✅</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 36, fontWeight: 300, color: "#fff", marginBottom: 12 }}>Booking Confirmed!</h2>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginBottom: 8 }}>{property.title}</p>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginBottom: 8 }}>{checkIn} → {checkOut} · {nights} nights · {guests} guests</p>
          <p style={{ color: "#c9a96e", fontSize: 22, fontFamily: "'Cormorant Garamond', serif", marginBottom: 32 }}>{formatINR(totalDueINR)} total</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button onClick={() => router.push("/dashboard")}
              style={{ background: "linear-gradient(135deg, #c9a96e, #a07840)", color: "#080808", border: "none", borderRadius: 40, padding: "12px 28px", fontSize: 13, fontWeight: 600, cursor: "pointer", letterSpacing: 1, textTransform: "uppercase" }}>
              View My Bookings
            </button>
            <button onClick={() => router.push("/")}
              style={{ background: "transparent", color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 40, padding: "12px 28px", fontSize: 13, cursor: "pointer", letterSpacing: 1, textTransform: "uppercase" }}>
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main style={{ background: "#080808", minHeight: "100vh", color: "#fff", fontFamily: "'DM Sans', sans-serif", padding: "40px 24px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(1) opacity(0.4); cursor: pointer; }
        input[type="date"], input[type="number"] { color-scheme: dark; }
      `}</style>

      <div style={{ maxWidth: 960, margin: "0 auto" }}>

        {/* Back */}
        <button onClick={() => router.back()}
          style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 13, letterSpacing: 1, textTransform: "uppercase", marginBottom: 40, display: "flex", alignItems: "center", gap: 8 }}>
          ← Back
        </button>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>

          {/* LEFT — Property Summary */}
          <div>
            <div style={{ borderRadius: 20, overflow: "hidden", marginBottom: 24, height: 280 }}>
              <img src={property.image} alt={property.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 300, marginBottom: 8 }}>{property.title}</h2>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, marginBottom: 16, letterSpacing: 1, textTransform: "uppercase" }}>{property.location}</p>
            <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 14, lineHeight: 1.7, marginBottom: 24 }}>{property.description}</p>

            <div style={{ display: "flex", gap: 24, padding: "20px 0", borderTop: "1px solid rgba(255,255,255,0.06)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div>
                <p style={{ fontSize: 11, letterSpacing: 2, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", marginBottom: 4 }}>Price</p>
                <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, color: "#c9a96e" }}>{formatINR(nightlyPriceINR)}<span style={{ fontSize: 13, color: "rgba(255,255,255,0.3)" }}>/night</span></p>
              </div>
              <div>
                <p style={{ fontSize: 11, letterSpacing: 2, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", marginBottom: 4 }}>Rating</p>
                <p style={{ fontSize: 18, color: "#fff" }}>⭐ {property.rating} <span style={{ fontSize: 13, color: "rgba(255,255,255,0.3)" }}>({property.reviews} reviews)</span></p>
              </div>
            </div>
          </div>

          {/* RIGHT — Booking Form */}
          <div style={{ background: "#0f0f0f", border: "1px solid rgba(201,169,110,0.15)", borderRadius: 24, padding: 36 }}>
            <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 300, marginBottom: 28 }}>Reserve Your Stay</h3>

            {/* Check In */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 10, letterSpacing: 3, color: "#c9a96e", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Check In</label>
              <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} min={new Date().toISOString().split("T")[0]}
                style={{ width: "100%", background: "#161616", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px", color: "#fff", fontSize: 14, outline: "none" }} />
            </div>

            {/* Check Out */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 10, letterSpacing: 3, color: "#c9a96e", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Check Out</label>
              <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} min={checkIn || new Date().toISOString().split("T")[0]}
                style={{ width: "100%", background: "#161616", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px", color: "#fff", fontSize: 14, outline: "none" }} />
            </div>

            {/* Guests */}
            <div style={{ marginBottom: 28 }}>
              <label style={{ fontSize: 10, letterSpacing: 3, color: "#c9a96e", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Guests</label>
              <input type="number" value={guests} onChange={e => setGuests(Number(e.target.value))} min={1} max={20}
                style={{ width: "100%", background: "#161616", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px", color: "#fff", fontSize: 14, outline: "none" }} />
            </div>

            {/* Price Breakdown */}
            {nights > 0 && (
              <div style={{ background: "#161616", borderRadius: 16, padding: "20px", marginBottom: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>{formatINR(nightlyPriceINR)} x {nights} nights</span>
                  <span style={{ color: "#fff", fontSize: 14 }}>{formatINR(subtotalINR)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>Taxes</span>
                  <span style={{ color: "#fff", fontSize: 14 }}>{formatINR(taxesINR)}</span>
                </div>
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 12, display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18 }}>Total</span>
                  <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: "#c9a96e" }}>{formatINR(totalDueINR)}</span>
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <p style={{ color: "#ff6b6b", fontSize: 13, marginBottom: 16, padding: "12px 16px", background: "rgba(255,107,107,0.08)", borderRadius: 10 }}>{error}</p>
            )}

            {/* Book Button */}
            <button onClick={handleBooking} disabled={loading}
              style={{ width: "100%", background: loading ? "rgba(201,169,110,0.3)" : "linear-gradient(135deg, #c9a96e, #a07840)", color: "#080808", border: "none", borderRadius: 40, padding: "16px", fontSize: 13, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", letterSpacing: 1.5, textTransform: "uppercase", transition: "all 0.3s" }}>
              {loading ? "Confirming..." : "Confirm Booking →"}
            </button>

            <p style={{ textAlign: "center", color: "rgba(255,255,255,0.2)", fontSize: 12, marginTop: 16 }}>
              You won't be charged yet
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
