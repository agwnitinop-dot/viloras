"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { formatINR } from "@/lib/preferences";

function ConfirmationContent() {
  const params = useSearchParams();
  const property = params.get("property") || "Your property";
  const checkIn = params.get("checkIn") || "";
  const checkOut = params.get("checkOut") || "";
  const total = params.get("total") || "0";
  const guests = params.get("guests") || "1";
  const nights = params.get("nights") || "1";

  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,400&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes pulse { 0%, 100% { box-shadow: 0 0 40px rgba(201,169,110,0.4); } 50% { box-shadow: 0 0 60px rgba(201,169,110,0.7); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
        .fade-up { animation: fadeUp 0.6s ease both; }
        .btn-gold { background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; border-radius: 40px; padding: 14px 32px; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; letter-spacing: 0.5px; transition: all 0.3s; }
        .btn-gold:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(201,169,110,0.4); }
        .btn-outline { background: transparent; color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.12); border-radius: 40px; padding: 14px 32px; font-family: 'DM Sans', sans-serif; font-size: 14px; cursor: pointer; transition: all 0.3s; }
        .btn-outline:hover { border-color: rgba(201,169,110,0.3); color: #c9a96e; }
      `}</style>

      <div style={{ maxWidth: 560, width: "100%", textAlign: "center" }}>

        {/* Success circle */}
        <div className="fade-up" style={{ animationDelay: "0s", width: 90, height: 90, background: "linear-gradient(135deg, #c9a96e, #a07840)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, margin: "0 auto 28px", animation: "pulse 2s ease infinite" }}>
          ✓
        </div>

        <p className="fade-up" style={{ animationDelay: "0.1s", fontFamily: "'DM Sans', sans-serif", fontSize: 11, letterSpacing: 4, textTransform: "uppercase", color: "#c9a96e", marginBottom: 12 }}>
          Booking Confirmed
        </p>

        <h1 className="fade-up" style={{ animationDelay: "0.2s", fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(36px, 6vw, 52px)", fontWeight: 300, marginBottom: 12, lineHeight: 1.1 }}>
          You're all{" "}
          <em style={{ background: "linear-gradient(135deg, #c9a96e, #f0d898)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            booked!
          </em>
        </h1>

        <p className="fade-up" style={{ animationDelay: "0.3s", fontFamily: "'DM Sans', sans-serif", fontSize: 15, color: "rgba(255,255,255,0.4)", marginBottom: 40, lineHeight: 1.7 }}>
          Your stay at{" "}
          <strong style={{ color: "rgba(255,255,255,0.8)" }}>{property}</strong>{" "}
          has been confirmed. Check your email for details.
        </p>

        {/* Booking summary */}
        <div className="fade-up" style={{ animationDelay: "0.4s", background: "#0d0d0d", border: "1px solid rgba(201,169,110,0.15)", borderRadius: 20, padding: "28px 32px", marginBottom: 20, textAlign: "left" }}>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: "#c9a96e", marginBottom: 20 }}>
            Booking Summary
          </p>
          {[
            { label: "Property", value: property },
            { label: "Check-in", value: checkIn ? new Date(checkIn).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "—" },
            { label: "Check-out", value: checkOut ? new Date(checkOut).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "—" },
            { label: "Duration", value: `${nights} nights · ${guests} guests` },
            { label: "Total paid", value: formatINR(Number(total)), gold: true, bold: true },
          ].map(r => (
            <div key={r.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "13px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
              <span style={{ color: "rgba(255,255,255,0.4)" }}>{r.label}</span>
              <span style={{
                fontWeight: r.bold ? 600 : 400,
                ...(r.gold ? {
                  background: "linear-gradient(135deg, #c9a96e, #f0d898)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent"
                } : { color: "rgba(255,255,255,0.85)" })
              }}>
                {r.value}
              </span>
            </div>
          ))}
        </div>

        {/* What's next */}
        <div className="fade-up" style={{ animationDelay: "0.5s", background: "rgba(201,169,110,0.04)", border: "1px solid rgba(201,169,110,0.1)", borderRadius: 16, padding: "20px 24px", marginBottom: 32, textAlign: "left" }}>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: "#c9a96e", marginBottom: 14 }}>
            What's next
          </p>
          {[
            "📧 Confirmation email sent to your inbox",
            "📱 Host will contact you 24hrs before check-in",
            "🔑 Check-in instructions sent 3 days before",
            "⭐ Leave a review after your stay",
          ].map(item => (
            <p key={item} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.45)", marginBottom: 10, lineHeight: 1.6 }}>
              {item}
            </p>
          ))}
        </div>

        {/* Booking ID */}
        <p className="fade-up" style={{ animationDelay: "0.5s", fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.2)", marginBottom: 28, letterSpacing: 1 }}>
          Booking ID: VIL-{Math.random().toString(36).substring(2, 10).toUpperCase()}
        </p>

        {/* Actions */}
        <div className="fade-up" style={{ animationDelay: "0.6s", display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/dashboard">
            <button className="btn-gold">View My Trips →</button>
          </Link>
          <Link href="/">
            <button className="btn-outline">Browse More Stays</button>
          </Link>
        </div>

      </div>
    </main>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={
      <div style={{ background: "#080808", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#c9a96e", letterSpacing: 2 }}>Loading...</div>
      </div>
    }>
      <ConfirmationContent />
    </Suspense>
  );
}
