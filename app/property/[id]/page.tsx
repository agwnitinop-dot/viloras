"use client";

import { useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, useUser } from "@clerk/nextjs";
import { supabase } from "@/lib/supabase";

declare global {
  interface Window { Razorpay: any; }
}

const properties = [
  {
    id: 0,
    title: "Luxury Beachfront Villa",
    location: "Miami, Florida, United States",
    price: 320, rating: 4.97, reviews: 128, guests: 8, bedrooms: 4, beds: 5, baths: 3,
    description: "Wake up to breathtaking ocean views in this stunning beachfront villa. Featuring floor-to-ceiling windows, a private infinity pool, and direct beach access, this is the ultimate luxury escape. The open-plan living area flows seamlessly to a sprawling terrace perfect for sunset dining.",
    images: [
      "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=1200&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    ],
    amenities: [
      { icon: "🏊", label: "Private pool" }, { icon: "🌊", label: "Beachfront" },
      { icon: "🍳", label: "Full kitchen" }, { icon: "📶", label: "Fast WiFi" },
      { icon: "🚗", label: "Free parking" }, { icon: "❄️", label: "Air conditioning" },
      { icon: "🖥️", label: "Smart TV" }, { icon: "🧺", label: "Washer & dryer" },
      { icon: "🔥", label: "BBQ grill" }, { icon: "🏋️", label: "Gym access" },
    ],
    host: { name: "Sarah", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80", joined: "2019", totalReviews: 342, superhost: true },
    reviewList: [
      { name: "James", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&q=80", date: "March 2026", text: "Absolutely stunning property! The views are even better in person.", rating: 5 },
      { name: "Priya", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&q=80", date: "February 2026", text: "One of the best stays of my life. The pool area is magical at sunset.", rating: 5 },
      { name: "Marcus", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&q=80", date: "January 2026", text: "Perfect for our family vacation. Plenty of space, great location.", rating: 5 },
    ],
  },
  {
    id: 1,
    title: "Modern Penthouse Suite",
    location: "Manhattan, New York, United States",
    price: 450, rating: 4.95, reviews: 214, guests: 4, bedrooms: 2, beds: 2, baths: 2,
    description: "Experience New York City like never before from this jaw-dropping penthouse suite. Panoramic skyline views, designer interiors, and a rooftop terrace make this an unforgettable urban escape.",
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80",
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=800&q=80",
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80",
    ],
    amenities: [
      { icon: "🌆", label: "Skyline view" }, { icon: "🏙️", label: "Rooftop terrace" },
      { icon: "🍳", label: "Full kitchen" }, { icon: "📶", label: "Fast WiFi" },
      { icon: "🚪", label: "Doorman" }, { icon: "❄️", label: "Air conditioning" },
      { icon: "🖥️", label: "Smart TV" }, { icon: "🧺", label: "Washer & dryer" },
      { icon: "🛗", label: "Private elevator" }, { icon: "🔒", label: "24/7 security" },
    ],
    host: { name: "Michael", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80", joined: "2018", totalReviews: 521, superhost: true },
    reviewList: [
      { name: "Emma", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&q=80", date: "April 2026", text: "The views are absolutely insane! Waking up to the NYC skyline every morning was surreal.", rating: 5 },
      { name: "David", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&q=80", date: "March 2026", text: "Luxury at its finest. Every detail was perfect.", rating: 5 },
      { name: "Aisha", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80", date: "February 2026", text: "Perfect location, stunning apartment. Will definitely be back!", rating: 5 },
    ],
  },
  {
    id: 2,
    title: "Malibu Beach House",
    location: "Malibu, California, United States",
    price: 580, rating: 4.99, reviews: 87, guests: 6, bedrooms: 3, beds: 4, baths: 2,
    description: "This iconic Malibu beach house sits directly on the sand with unobstructed Pacific Ocean views. Celebrity-worthy interiors, a wraparound deck, and private beach access make this the ultimate California dream.",
    images: [
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&q=80",
      "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    ],
    amenities: [
      { icon: "🌊", label: "Private beach" }, { icon: "🌅", label: "Ocean view" },
      { icon: "🍳", label: "Gourmet kitchen" }, { icon: "📶", label: "Fast WiFi" },
      { icon: "🚗", label: "2 car garage" }, { icon: "❄️", label: "Air conditioning" },
      { icon: "🔥", label: "Fire pit" }, { icon: "🛶", label: "Kayaks included" },
      { icon: "🐾", label: "Pet friendly" }, { icon: "🎵", label: "Sound system" },
    ],
    host: { name: "Jessica", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80", joined: "2020", totalReviews: 189, superhost: true },
    reviewList: [
      { name: "Ryan", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&q=80", date: "April 2026", text: "Dreams do come true! This place is everything the photos promise and more.", rating: 5 },
      { name: "Sofia", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&q=80", date: "March 2026", text: "Absolutely perfect. We saw dolphins on our first morning!", rating: 5 },
      { name: "Tom", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&q=80", date: "February 2026", text: "This is now our annual family tradition. Best beach house in Malibu, period.", rating: 5 },
    ],
  },
  {
    id: 3,
    title: "Mountain Retreat Cabin",
    location: "Aspen, Colorado, United States",
    price: 275, rating: 4.93, reviews: 156, guests: 6, bedrooms: 3, beds: 4, baths: 2,
    description: "Cozy mountain cabin surrounded by pine trees with stunning views of the Rockies. Perfect for skiing, hiking, and relaxing by the fireplace.",
    images: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80",
      "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    ],
    amenities: [
      { icon: "🏔️", label: "Mountain view" }, { icon: "🔥", label: "Fireplace" },
      { icon: "🍳", label: "Full kitchen" }, { icon: "📶", label: "Fast WiFi" },
      { icon: "🎿", label: "Ski-in/out" }, { icon: "❄️", label: "Heated floors" },
      { icon: "🛁", label: "Hot tub" }, { icon: "🪵", label: "Wood burning stove" },
      { icon: "🚗", label: "Garage parking" }, { icon: "🏋️", label: "Gym access" },
    ],
    host: { name: "Robert", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80", joined: "2017", totalReviews: 289, superhost: true },
    reviewList: [
      { name: "Lisa", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&q=80", date: "March 2026", text: "The most magical cabin experience. Waking up to snow-capped mountains was breathtaking.", rating: 5 },
      { name: "Chris", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&q=80", date: "February 2026", text: "Perfect ski trip base. Robert was incredibly helpful.", rating: 5 },
      { name: "Anna", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80", date: "January 2026", text: "Cozy, luxurious and perfectly located. We'll be back every winter!", rating: 5 },
    ],
  },
];

export default function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = use(params);
  const id = parseInt(rawId);
  const property = properties[id] || properties[0];

  const router = useRouter();
  const { isSignedIn } = useAuth();
  const { user } = useUser();

  const [activeImg, setActiveImg] = useState(0);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [wishlist, setWishlist] = useState(false);
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [paymentId, setPaymentId] = useState("");

  const today = new Date().toISOString().split("T")[0];
  const nights = checkIn && checkOut
    ? Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000))
    : 5;
  const subtotal = property.price * nights;
  const cleaningFee = 95;
  const serviceFee = Math.round(subtotal * 0.12);
  const total = subtotal + cleaningFee + serviceFee;
  const totalINR = Math.round(total * 83);

  function handleReserveClick() {
    if (!isSignedIn) { router.push("/sign-in"); return; }
    if (!checkIn || !checkOut) { setBookingError("Please select check-in and check-out dates."); return; }
    if (new Date(checkOut) <= new Date(checkIn)) { setBookingError("Check-out must be after check-in."); return; }
    setBookingError("");
    setShowPaymentModal(true);
  }

  async function handleRazorpayPayment() {
    setBookingLoading(true);
    try {
      const res = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: totalINR, currency: "INR", receipt: `booking_${Date.now()}` }),
      });
      const { orderId } = await res.json();
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      document.body.appendChild(script);
      script.onload = () => {
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: totalINR * 100,
          currency: "INR",
          name: "Vilora's",
          description: `${property.title} - ${nights} nights`,
          order_id: orderId,
          prefill: {
            name: user?.firstName + " " + user?.lastName,
            email: user?.emailAddresses[0]?.emailAddress,
          },
          theme: { color: "#c9a96e" },
          handler: async function (response: any) {
            setPaymentId(response.razorpay_payment_id);
            await saveBooking(response.razorpay_payment_id);
          },
          modal: { ondismiss: function () { setBookingLoading(false); } },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
        setShowPaymentModal(false);
        setBookingLoading(false);
      };
    } catch {
      setBookingError("Payment failed. Please try again.");
      setBookingLoading(false);
    }
  }

  async function saveBooking(razorpayPaymentId: string) {
    const { error } = await supabase.from("bookings").insert({
      property_id: id,
      user_id: user?.id,
      user_email: user?.emailAddresses[0]?.emailAddress,
      check_in: checkIn,
      check_out: checkOut,
      guests,
      total_price: total,
      status: "confirmed",
    });
    if (error) {
      setBookingError("Payment successful but booking save failed. Contact support.");
    } else {
      setShowPaymentModal(false);
      setBookingSuccess(true);
    }
  }

  // SUCCESS SCREEN
  if (bookingSuccess) {
    return (
      <div style={{ background: "#080808", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif" }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500&family=DM+Sans:wght@400;500;600&display=swap');`}</style>
        <div style={{ textAlign: "center", padding: 48, background: "#0f0f0f", border: "1px solid rgba(201,169,110,0.25)", borderRadius: 24, maxWidth: 480, width: "90%" }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>✅</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 36, fontWeight: 300, color: "#fff", marginBottom: 10 }}>Payment Successful!</h2>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginBottom: 6 }}>{property.title}</p>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginBottom: 6 }}>{checkIn} → {checkOut} · {nights} nights · {guests} guest{guests > 1 ? "s" : ""}</p>
          <p style={{ color: "#c9a96e", fontFamily: "'Cormorant Garamond', serif", fontSize: 26, marginBottom: 8 }}>₹{totalINR.toLocaleString()} paid</p>
          {paymentId && <p style={{ color: "rgba(255,255,255,0.2)", fontSize: 11, marginBottom: 32, letterSpacing: 1 }}>Payment ID: {paymentId}</p>}
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => router.push("/dashboard")}
              style={{ background: "linear-gradient(135deg, #c9a96e, #a07840)", color: "#080808", border: "none", borderRadius: 40, padding: "12px 28px", fontSize: 12, fontWeight: 700, cursor: "pointer", letterSpacing: 1.5, textTransform: "uppercase" }}>
              View My Bookings
            </button>
            <button onClick={() => router.push("/")}
              style={{ background: "transparent", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 40, padding: "12px 28px", fontSize: 12, cursor: "pointer" }}>
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #c9a96e; border-radius: 2px; }

        /* DATE INPUT FIX */
        input[type="date"] { color-scheme: dark; }
        input[type="date"]::-webkit-calendar-picker-indicator {
          filter: invert(1) opacity(0.7);
          cursor: pointer;
          width: 18px;
          height: 18px;
          padding: 0;
        }
        input[type="date"]::-webkit-datetime-edit { color: rgba(255,255,255,0.85); }
        input[type="date"]::-webkit-datetime-edit-fields-wrapper { color: rgba(255,255,255,0.85); }
        input[type="date"]::-webkit-datetime-edit-text { color: rgba(201,169,110,0.5); }
        input[type="date"]::-webkit-datetime-edit-month-field:focus,
        input[type="date"]::-webkit-datetime-edit-day-field:focus,
        input[type="date"]::-webkit-datetime-edit-year-field:focus {
          background: rgba(201,169,110,0.2);
          border-radius: 3px;
          color: #fff;
          outline: none;
        }

        .v-logo { font-family: 'Cormorant Garamond', serif; font-size: 20px; font-weight: 600; font-style: italic; background: linear-gradient(135deg, #c9a96e, #f0d898, #a07840); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .brand-name { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 5px; text-transform: uppercase; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .gold-text { background: linear-gradient(135deg, #c9a96e, #f0d898, #a07840); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .section-label { font-family: 'DM Sans', sans-serif; font-size: 10px; letter-spacing: 4px; text-transform: uppercase; color: #c9a96e; }
        .nav { position: sticky; top: 0; z-index: 100; background: rgba(8,8,8,0.95); backdrop-filter: blur(24px); border-bottom: 1px solid rgba(201,169,110,0.1); padding: 0 56px; }
        .nav-inner { max-width: 1440px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 74px; }
        .btn-gold { background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; border-radius: 40px; padding: 14px 28px; font-size: 13px; font-weight: 700; cursor: pointer; font-family: 'DM Sans', sans-serif; letter-spacing: 1px; transition: all 0.3s; width: 100%; margin-top: 14px; text-transform: uppercase; }
        .btn-gold:hover { opacity: 0.9; box-shadow: 0 8px 24px rgba(201,169,110,0.35); transform: translateY(-1px); }
        .btn-gold:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
        .btn-outline-sm { background: transparent; color: rgba(255,255,255,0.6); border: 1px solid rgba(255,255,255,0.12); border-radius: 40px; padding: 9px 18px; font-size: 12px; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.3s; display: flex; align-items: center; gap: 6px; }
        .btn-outline-sm:hover { border-color: #c9a96e; color: #c9a96e; }
        .btn-show-more { background: transparent; border: 1px solid rgba(201,169,110,0.3); border-radius: 10px; padding: 12px 24px; color: #c9a96e; font-size: 13px; font-family: 'DM Sans', sans-serif; cursor: pointer; margin-top: 16px; transition: all 0.3s; }
        .btn-show-more:hover { background: rgba(201,169,110,0.08); }
        .photo-grid { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 260px 260px; gap: 10px; border-radius: 20px; overflow: hidden; cursor: pointer; }
        .photo-main { grid-row: 1 / 3; overflow: hidden; }
        .photo-main img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s; }
        .photo-main:hover img { transform: scale(1.04); }
        .photo-side-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .photo-thumb { overflow: hidden; position: relative; }
        .photo-thumb img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s; display: block; }
        .photo-thumb:hover img { transform: scale(1.06); }
        .show-all-btn { position: absolute; bottom: 12px; right: 12px; background: rgba(8,8,8,0.8); backdrop-filter: blur(8px); border: 1px solid rgba(201,169,110,0.3); border-radius: 8px; padding: 6px 14px; font-size: 11px; font-family: 'DM Sans', sans-serif; color: #c9a96e; cursor: pointer; }
        .gallery-overlay { position: fixed; inset: 0; background: rgba(4,4,4,0.97); z-index: 1000; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; }
        .gallery-close { position: absolute; top: 24px; right: 24px; background: rgba(201,169,110,0.1); border: 1px solid rgba(201,169,110,0.2); color: #c9a96e; font-size: 18px; cursor: pointer; border-radius: 50%; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; }
        .gallery-arrow { background: rgba(201,169,110,0.1); border: 1px solid rgba(201,169,110,0.2); color: #c9a96e; font-size: 22px; cursor: pointer; border-radius: 50%; width: 52px; height: 52px; display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0; }
        .gallery-arrow:hover { background: rgba(201,169,110,0.2); }
        .content-wrap { max-width: 1440px; margin: 0 auto; padding: 48px 56px 100px; display: flex; gap: 72px; align-items: flex-start; }
        .content-left { flex: 1; min-width: 0; }
        .divider { border: none; border-top: 1px solid rgba(255,255,255,0.05); margin: 28px 0; }
        .highlight-item { display: flex; gap: 16px; align-items: flex-start; margin-bottom: 22px; }
        .highlight-icon { width: 40px; height: 40px; border-radius: 50%; background: rgba(201,169,110,0.08); border: 1px solid rgba(201,169,110,0.15); display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
        .amenity-item { display: flex; align-items: center; gap: 14px; padding: 14px 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
        .rating-bar-wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 48px; margin-bottom: 32px; }
        .rating-bar-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .rating-bar-bg { flex: 1; height: 3px; background: rgba(255,255,255,0.08); border-radius: 2px; }
        .rating-bar-fill { height: 100%; background: linear-gradient(135deg, #c9a96e, #f0d898); border-radius: 2px; }
        .review-card { padding: 24px 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
        .booking-card { width: 400px; position: sticky; top: 88px; flex-shrink: 0; }
        .booking-box { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.15); border-radius: 20px; padding: 28px; box-shadow: 0 24px 64px rgba(0,0,0,0.5); }
        .date-box { border: 1px solid rgba(201,169,110,0.2); border-radius: 12px; overflow: hidden; margin-bottom: 12px; background: rgba(255,255,255,0.02); }
        .date-row { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid rgba(201,169,110,0.1); }
        .date-field { padding: 14px 18px; cursor: pointer; transition: background 0.2s; }
        .date-field:hover { background: rgba(201,169,110,0.05); }
        .date-field:first-child { border-right: 1px solid rgba(201,169,110,0.1); }
        .date-label { font-family: 'DM Sans', sans-serif; font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: rgba(201,169,110,0.7); margin-bottom: 8px; }
        .date-input { background: transparent; border: none; outline: none; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 14px; width: 100%; cursor: pointer; }
        .guests-field { padding: 14px 18px; }
        .price-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; font-family: 'DM Sans', sans-serif; font-size: 14px; }
        .price-row-underline { text-decoration: underline; color: rgba(255,255,255,0.5); text-underline-offset: 3px; }
        .total-row { display: flex; justify-content: space-between; font-family: 'DM Sans', sans-serif; font-size: 16px; font-weight: 600; padding-top: 16px; border-top: 1px solid rgba(201,169,110,0.1); }
        .host-card { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.12); border-radius: 18px; padding: 22px; margin-top: 16px; display: flex; align-items: center; gap: 14px; }
        .error-box { background: rgba(255,107,107,0.08); border: 1px solid rgba(255,107,107,0.2); border-radius: 10px; padding: 12px 16px; margin-top: 12px; font-family: 'DM Sans', sans-serif; font-size: 13px; color: #ff6b6b; }

        /* PAYMENT MODAL */
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(8px); z-index: 500; display: flex; align-items: center; justify-content: center; padding: 24px; }
        .modal-box { background: #0f0f0f; border: 1px solid rgba(201,169,110,0.25); border-radius: 24px; padding: 40px; max-width: 460px; width: 100%; box-shadow: 0 40px 100px rgba(0,0,0,0.8); }
        .modal-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.04); font-family: 'DM Sans', sans-serif; font-size: 14px; }
        .modal-total { display: flex; justify-content: space-between; padding: 18px 0 0; font-family: 'DM Sans', sans-serif; font-size: 16px; font-weight: 600; }
        .pay-btn { width: 100%; background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; border-radius: 40px; padding: 16px; font-size: 14px; font-weight: 700; cursor: pointer; font-family: 'DM Sans', sans-serif; letter-spacing: 1.5px; text-transform: uppercase; margin-top: 24px; transition: all 0.3s; display: flex; align-items: center; justify-content: center; gap: 10px; }
        .pay-btn:hover { box-shadow: 0 8px 28px rgba(201,169,110,0.4); transform: translateY(-1px); }
        .pay-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
        .cancel-btn { width: 100%; background: transparent; color: rgba(255,255,255,0.3); border: none; padding: 12px; font-size: 13px; cursor: pointer; font-family: 'DM Sans', sans-serif; margin-top: 8px; transition: color 0.2s; }
        .cancel-btn:hover { color: rgba(255,255,255,0.6); }

        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 900px) {
          .content-wrap { flex-direction: column; padding: 24px; }
          .booking-card { width: 100%; position: static; }
          .photo-grid { grid-template-columns: 1fr; grid-template-rows: 300px; }
          .photo-main { grid-row: auto; }
          .nav { padding: 0 24px; }
        }
      `}</style>

      {/* PAYMENT MODAL */}
      {showPaymentModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowPaymentModal(false)}>
          <div className="modal-box">
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{ width: 40, height: 40, background: "linear-gradient(135deg, #c9a96e, #a07840)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontStyle: "italic", fontWeight: 600, color: "#080808" }}>V</span>
              </div>
              <div>
                <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: "#fff", marginBottom: 0 }}>Confirm & Pay</p>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>Secure payment via Razorpay</p>
              </div>
            </div>

            {/* Booking Summary */}
            <div style={{ background: "#161616", borderRadius: 14, padding: "18px 20px", marginBottom: 20 }}>
              <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, marginBottom: 4 }}>{property.title}</p>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)", letterSpacing: 1, marginBottom: 12 }}>{property.location}</p>
              <div style={{ display: "flex", gap: 16 }}>
                {[
                  { label: "Check In", value: checkIn },
                  { label: "Check Out", value: checkOut },
                  { label: "Guests", value: String(guests) },
                ].map(d => (
                  <div key={d.label}>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, letterSpacing: 2, color: "rgba(255,255,255,0.3)", textTransform: "uppercase" }}>{d.label}</p>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#fff" }}>{d.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="modal-row">
              <span style={{ color: "rgba(255,255,255,0.5)" }}>${property.price} × {nights} nights</span>
              <span style={{ color: "rgba(255,255,255,0.8)" }}>${subtotal.toLocaleString()}</span>
            </div>
            <div className="modal-row">
              <span style={{ color: "rgba(255,255,255,0.5)" }}>Cleaning fee</span>
              <span style={{ color: "rgba(255,255,255,0.8)" }}>${cleaningFee}</span>
            </div>
            <div className="modal-row">
              <span style={{ color: "rgba(255,255,255,0.5)" }}>Service fee</span>
              <span style={{ color: "rgba(255,255,255,0.8)" }}>${serviceFee}</span>
            </div>
            <div className="modal-total">
              <span style={{ color: "#fff" }}>Total (USD)</span>
              <span style={{ color: "#c9a96e" }}>${total.toLocaleString()}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.25)" }}>≈ ₹{totalINR.toLocaleString()} INR</span>
            </div>

            <button className="pay-btn" onClick={handleRazorpayPayment} disabled={bookingLoading}>
              {bookingLoading
                ? <div style={{ width: 16, height: 16, border: "2px solid #080808", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                : <>💳 Pay ₹{totalINR.toLocaleString()} via Razorpay</>}
            </button>
            <button className="cancel-btn" onClick={() => setShowPaymentModal(false)}>Cancel</button>

            <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 16 }}>
              {["🔒 Secure", "⚡ Instant", "🛡️ Protected"].map(b => (
                <span key={b} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.2)" }}>{b}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* NAVBAR */}
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <div style={{ width: 34, height: 34, background: "linear-gradient(135deg, #c9a96e, #a07840)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="v-logo">V</span>
            </div>
            <span className="brand-name">Vilora's</span>
          </Link>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setWishlist(!wishlist)} className="btn-outline-sm">
              {wishlist ? "❤️" : "🤍"} Save
            </button>
            <button className="btn-outline-sm" onClick={() => { if (navigator.share) { navigator.share({ title: property.title, url: window.location.href }); } else { navigator.clipboard.writeText(window.location.href); alert("Link copied!"); } }}>
              🔗 Share
            </button>
          </div>
        </div>
      </nav>

      {/* PHOTO SECTION */}
      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "32px 56px 0" }}>
        <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "rgba(255,255,255,0.4)", textDecoration: "none", fontFamily: "'DM Sans', sans-serif", fontSize: 13, marginBottom: 20, transition: "color 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.color = "#c9a96e"}
          onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.4)"}>
          ← Back to listings
        </Link>

        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(28px, 4vw, 46px)", fontWeight: 400, marginBottom: 10, lineHeight: 1.1 }}>{property.title}</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 24, fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ color: "#c9a96e" }}>★</span><strong>{property.rating}</strong></span>
          <span style={{ color: "rgba(255,255,255,0.2)" }}>·</span>
          <span style={{ color: "rgba(255,255,255,0.5)" }}>{property.reviews} reviews</span>
          <span style={{ color: "rgba(255,255,255,0.2)" }}>·</span>
          {property.host.superhost && <span style={{ color: "#c9a96e" }}>🏅 Superhost</span>}
          <span style={{ color: "rgba(255,255,255,0.2)" }}>·</span>
          <span style={{ color: "rgba(255,255,255,0.5)" }}>{property.location}</span>
        </div>

        <div className="photo-grid" onClick={() => setShowGallery(true)}>
          <div className="photo-main"><img src={property.images[0]} alt={property.title} /></div>
          <div style={{ display: "grid", gridTemplateRows: "1fr 1fr", gap: 10 }}>
            <div className="photo-side-grid">
              {property.images.slice(1, 3).map((img, i) => <div key={i} className="photo-thumb"><img src={img} alt="" /></div>)}
            </div>
            <div className="photo-side-grid">
              {property.images.slice(3, 5).map((img, i) => (
                <div key={i} className="photo-thumb" style={{ position: "relative" }}>
                  <img src={img} alt="" />
                  {i === 1 && <button className="show-all-btn">Show all photos</button>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* GALLERY */}
      {showGallery && (
        <div className="gallery-overlay">
          <button className="gallery-close" onClick={() => setShowGallery(false)}>✕</button>
          <div style={{ display: "flex", alignItems: "center", gap: 20, width: "100%", maxWidth: 920 }}>
            <button className="gallery-arrow" onClick={() => setActiveImg(Math.max(0, activeImg - 1))}>‹</button>
            <img src={property.images[activeImg]} alt="" style={{ flex: 1, maxHeight: "72vh", objectFit: "contain", borderRadius: 16 }} />
            <button className="gallery-arrow" onClick={() => setActiveImg(Math.min(property.images.length - 1, activeImg + 1))}>›</button>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            {property.images.map((img, i) => (
              <img key={i} src={img} alt="" onClick={() => setActiveImg(i)}
                style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 10, cursor: "pointer", opacity: activeImg === i ? 1 : 0.4, border: activeImg === i ? "2px solid #c9a96e" : "2px solid transparent" }} />
            ))}
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="content-wrap">
        <div className="content-left">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
            <div>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 400, marginBottom: 6 }}>Hosted by {property.host.name}</h2>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.35)" }}>
                {property.guests} guests · {property.bedrooms} bedrooms · {property.beds} beds · {property.baths} baths
              </p>
            </div>
            <img src={property.host.avatar} alt={property.host.name} style={{ width: 56, height: 56, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(201,169,110,0.3)" }} />
          </div>

          <hr className="divider" />

          <div style={{ marginBottom: 28 }}>
            {[
              { icon: "🏅", title: `${property.host.name} is a Superhost`, desc: "Superhosts are experienced, highly rated hosts committed to great stays." },
              { icon: "📍", title: "Great location", desc: "95% of recent guests gave the location a 5-star rating." },
              { icon: "🔑", title: "Seamless check-in", desc: "100% of recent guests gave the check-in process a 5-star rating." },
            ].map(h => (
              <div key={h.title} className="highlight-item">
                <div className="highlight-icon">{h.icon}</div>
                <div>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, marginBottom: 3 }}>{h.title}</p>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.35)", lineHeight: 1.6 }}>{h.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <hr className="divider" />
          <div style={{ marginBottom: 28 }}>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, lineHeight: 1.85, color: "rgba(255,255,255,0.75)", fontWeight: 300 }}>{property.description}</p>
          </div>

          <hr className="divider" />
          <div style={{ marginBottom: 28 }}>
            <span className="section-label" style={{ display: "block", marginBottom: 20 }}>What this place offers</span>
            {(showAllAmenities ? property.amenities : property.amenities.slice(0, 6)).map(a => (
              <div key={a.label} className="amenity-item">
                <span style={{ fontSize: 20 }}>{a.icon}</span>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.7)" }}>{a.label}</span>
              </div>
            ))}
            <button className="btn-show-more" onClick={() => setShowAllAmenities(!showAllAmenities)}>
              {showAllAmenities ? "Show less" : `Show all ${property.amenities.length} amenities`}
            </button>
          </div>

          <hr className="divider" />
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
              <span style={{ color: "#c9a96e", fontSize: 18 }}>★</span>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 400 }}>{property.rating} · {property.reviews} reviews</h2>
            </div>
            <div className="rating-bar-wrap">
              {[["Cleanliness", 4.9], ["Accuracy", 4.8], ["Check-in", 5.0], ["Communication", 4.9], ["Location", 4.7], ["Value", 4.6]].map(([label, val]) => (
                <div key={String(label)} className="rating-bar-row">
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", minWidth: 100 }}>{label}</span>
                  <div className="rating-bar-bg"><div className="rating-bar-fill" style={{ width: `${(Number(val) / 5) * 100}%` }} /></div>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.5)", minWidth: 24 }}>{val}</span>
                </div>
              ))}
            </div>
            {property.reviewList.map(r => (
              <div key={r.name} className="review-card">
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <img src={r.avatar} alt={r.name} style={{ width: 42, height: 42, borderRadius: "50%", objectFit: "cover" }} />
                  <div>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{r.name}</p>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)" }}>{r.date}</p>
                  </div>
                  <div style={{ marginLeft: "auto", color: "#c9a96e", fontSize: 12 }}>{"★".repeat(r.rating)}</div>
                </div>
                <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, lineHeight: 1.7, color: "rgba(255,255,255,0.65)", fontWeight: 300 }}>{r.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* BOOKING CARD */}
        <div className="booking-card">
          <div className="booking-box">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 22 }}>
              <div>
                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 500 }} className="gold-text">${property.price}</span>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.3)", marginLeft: 6 }}>/night</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>
                <span style={{ color: "#c9a96e" }}>★</span>
                <span style={{ color: "rgba(255,255,255,0.6)" }}>{property.rating}</span>
              </div>
            </div>

            <div className="date-box">
              <div className="date-row">
                <div className="date-field" onClick={() => (document.getElementById("checkin-input") as HTMLInputElement)?.showPicker?.()}>
                  <div className="date-label">Check-in</div>
                  <input
                    id="checkin-input"
                    className="date-input"
                    type="date"
                    value={checkIn}
                    onChange={e => setCheckIn(e.target.value)}
                    min={today}
                  />
                </div>
                <div className="date-field" onClick={() => (document.getElementById("checkout-input") as HTMLInputElement)?.showPicker?.()}>
                  <div className="date-label">Checkout</div>
                  <input
                    id="checkout-input"
                    className="date-input"
                    type="date"
                    value={checkOut}
                    onChange={e => setCheckOut(e.target.value)}
                    min={checkIn || today}
                  />
                </div>
              </div>
              <div className="guests-field">
                <div className="date-label">Guests</div>
                <select value={guests} onChange={e => setGuests(Number(e.target.value))}
                  style={{ background: "transparent", border: "none", outline: "none", color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: 14, cursor: "pointer", width: "100%" }}>
                  {Array.from({ length: property.guests }, (_, i) => (
                    <option key={i + 1} value={i + 1} style={{ background: "#111" }}>{i + 1} guest{i > 0 ? "s" : ""}</option>
                  ))}
                </select>
              </div>
            </div>

            <button className="btn-gold" onClick={handleReserveClick} disabled={bookingLoading}>
              {isSignedIn ? "Reserve Now →" : "Sign In to Reserve →"}
            </button>

            {bookingError && <div className="error-box">{bookingError}</div>}

            <p style={{ textAlign: "center", fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.25)", marginTop: 12 }}>You won't be charged yet</p>

            {checkIn && checkOut && (
              <div style={{ marginTop: 22, paddingTop: 22, borderTop: "1px solid rgba(201,169,110,0.08)" }}>
                <div className="price-row">
                  <span className="price-row-underline">${property.price} × {nights} nights</span>
                  <span style={{ color: "rgba(255,255,255,0.7)" }}>${subtotal.toLocaleString()}</span>
                </div>
                <div className="price-row">
                  <span className="price-row-underline">Cleaning fee</span>
                  <span style={{ color: "rgba(255,255,255,0.7)" }}>${cleaningFee}</span>
                </div>
                <div className="price-row">
                  <span className="price-row-underline">Vilora's service fee</span>
                  <span style={{ color: "rgba(255,255,255,0.7)" }}>${serviceFee}</span>
                </div>
                <div className="total-row">
                  <span>Total before taxes</span>
                  <span className="gold-text">${total.toLocaleString()}</span>
                </div>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.2)", textAlign: "right", marginTop: 4 }}>≈ ₹{totalINR.toLocaleString()} INR</p>
              </div>
            )}

            {(!checkIn || !checkOut) && (
              <div style={{ marginTop: 22, paddingTop: 22, borderTop: "1px solid rgba(201,169,110,0.08)", textAlign: "center" }}>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.2)" }}>Select dates to see total price</p>
              </div>
            )}
          </div>

          <div className="host-card">
            <img src={property.host.avatar} alt={property.host.name} style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(201,169,110,0.25)", flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, marginBottom: 3 }}>Hosted by {property.host.name}</p>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 4 }}>Member since {property.host.joined} · {property.host.totalReviews} reviews</p>
              {property.host.superhost && <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#c9a96e" }}>🏅 Superhost</p>}
            </div>
          </div>

          <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[{ icon: "🛡️", label: "Vilora's Cover" }, { icon: "💳", label: "Secure Payment" }, { icon: "🔄", label: "Free Cancellation" }, { icon: "⚡", label: "Instant Confirm" }].map(b => (
              <div key={b.label} style={{ background: "rgba(201,169,110,0.04)", border: "1px solid rgba(201,169,110,0.08)", borderRadius: 12, padding: "12px 14px", display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 16 }}>{b.icon}</span>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.35)" }}>{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer style={{ borderTop: "1px solid rgba(201,169,110,0.08)", padding: "28px 56px", background: "#050505", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 26, height: 26, background: "linear-gradient(135deg, #c9a96e, #a07840)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span className="v-logo" style={{ fontSize: 14 }}>V</span>
          </div>
          <span className="brand-name" style={{ fontSize: 11 }}>Vilora's</span>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.2)", marginLeft: 8 }}>© 2026 Vilora's, Inc.</span>
        </div>
        <div style={{ display: "flex", gap: 20 }}>
          {["Privacy", "Terms", "Support"].map(l => (
            <a key={l} href="#" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.2)", textDecoration: "none" }}
              onMouseEnter={e => e.currentTarget.style.color = "#c9a96e"}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.2)"}>{l}</a>
          ))}
        </div>
      </footer>
    </main>
  );
}