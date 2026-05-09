"use client";

import { useState } from "react";
import Link from "next/link";
import { useUser, UserButton } from "@clerk/nextjs";

const mockListings = [
  {
    id: 0,
    title: "Luxury Beachfront Villa",
    location: "Miami, Florida",
    image: "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=400&q=80",
    price: 320,
    rating: 4.97,
    reviews: 128,
    status: "active",
    bookings: 24,
    earnings: 7680,
    occupancy: 78,
  },
  {
    id: 1,
    title: "Modern Penthouse Suite",
    location: "New York, NY",
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&q=80",
    price: 450,
    rating: 4.95,
    reviews: 214,
    status: "active",
    bookings: 31,
    earnings: 13950,
    occupancy: 85,
  },
  {
    id: 2,
    title: "Malibu Beach House",
    location: "Malibu, California",
    image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=400&q=80",
    price: 580,
    rating: 4.99,
    reviews: 87,
    status: "paused",
    bookings: 15,
    earnings: 8700,
    occupancy: 62,
  },
];

const mockBookingRequests = [
  { id: 1, guest: "Arjun Sharma", avatar: "🧑", property: "Luxury Beachfront Villa", checkIn: "2026-05-15", checkOut: "2026-05-20", guests: 4, total: 1695, status: "pending" },
  { id: 2, guest: "Priya Mehta", avatar: "👩", property: "Modern Penthouse Suite", checkIn: "2026-05-22", checkOut: "2026-05-25", guests: 2, total: 1350, status: "pending" },
  { id: 3, guest: "Rahul Singh", avatar: "👨", property: "Luxury Beachfront Villa", checkIn: "2026-06-01", checkOut: "2026-06-07", guests: 6, total: 2240, status: "confirmed" },
];

const recentEarnings = [
  { month: "Jan", amount: 4200 },
  { month: "Feb", amount: 5800 },
  { month: "Mar", amount: 7200 },
  { month: "Apr", amount: 6100 },
  { month: "May", amount: 8900 },
  { month: "Jun", amount: 9200 },
];

export default function HostDashboard() {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState("overview");
  const [listings, setListings] = useState(mockListings);

  const totalEarnings = listings.reduce((sum, l) => sum + l.earnings, 0);
  const totalBookings = listings.reduce((sum, l) => sum + l.bookings, 0);
  const avgRating = (listings.reduce((sum, l) => sum + l.rating, 0) / listings.length).toFixed(2);
  const activeListings = listings.filter(l => l.status === "active").length;
  const maxEarning = Math.max(...recentEarnings.map(e => e.amount));

  const toggleStatus = (id: number) => {
    setListings(prev => prev.map(l => l.id === id ? { ...l, status: l.status === "active" ? "paused" : "active" } : l));
  };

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

        .avatar-wrap { width: 64px; height: 64px; border-radius: 50%; background: linear-gradient(135deg, #c9a96e, #a07840); display: flex; align-items: center; justify-content: center; font-family: 'Cormorant Garamond', serif; font-size: 26px; font-weight: 500; color: #080808; margin-bottom: 12px; overflow: hidden; }
        .avatar-wrap img { width: 100%; height: 100%; object-fit: cover; }
        .host-badge { display: inline-flex; align-items: center; gap: 6px; background: rgba(201,169,110,0.1); border: 1px solid rgba(201,169,110,0.2); border-radius: 20px; padding: 4px 12px; font-family: 'DM Sans', sans-serif; font-size: 10px; color: #c9a96e; letter-spacing: 1px; text-transform: uppercase; }

        .nav-item { display: flex; align-items: center; gap: 12px; padding: 11px 14px; border-radius: 12px; cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif; font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 3px; border: 1px solid transparent; }
        .nav-item:hover { color: rgba(255,255,255,0.8); background: rgba(255,255,255,0.03); }
        .nav-item.active { color: #c9a96e; background: rgba(201,169,110,0.08); border-color: rgba(201,169,110,0.15); }

        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
        .stat-card { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.1); border-radius: 18px; padding: 22px; transition: all 0.3s; }
        .stat-card:hover { border-color: rgba(201,169,110,0.25); }
        .stat-icon { font-size: 22px; margin-bottom: 10px; }
        .stat-num { font-family: 'Cormorant Garamond', serif; font-size: 34px; font-weight: 500; margin-bottom: 4px; }
        .stat-label { font-family: 'DM Sans', sans-serif; font-size: 11px; color: rgba(255,255,255,0.3); letter-spacing: 0.5px; }
        .stat-change { font-family: 'DM Sans', sans-serif; font-size: 11px; color: #7dcf7d; margin-top: 4px; }

        .tabs { display: flex; gap: 4px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 4px; margin-bottom: 28px; }
        .tab { flex: 1; padding: 10px; border-radius: 10px; border: none; background: transparent; color: rgba(255,255,255,0.4); font-family: 'DM Sans', sans-serif; font-size: 13px; cursor: pointer; transition: all 0.2s; }
        .tab.active { background: rgba(201,169,110,0.12); color: #c9a96e; border: 1px solid rgba(201,169,110,0.2); }

        .listing-card { background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; overflow: hidden; margin-bottom: 16px; display: flex; transition: all 0.3s; }
        .listing-card:hover { border-color: rgba(201,169,110,0.2); }
        .listing-img { width: 180px; height: 160px; object-fit: cover; flex-shrink: 0; }
        .listing-info { padding: 20px 24px; flex: 1; }
        .listing-title { font-family: 'Cormorant Garamond', serif; font-size: 20px; font-weight: 500; margin-bottom: 4px; }
        .listing-location { font-family: 'DM Sans', sans-serif; font-size: 12px; color: rgba(255,255,255,0.35); margin-bottom: 14px; }
        .listing-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 14px; }
        .listing-stat { background: rgba(255,255,255,0.03); border-radius: 10px; padding: 10px 12px; }
        .lst-label { font-family: 'DM Sans', sans-serif; font-size: 9px; letter-spacing: 1.5px; text-transform: uppercase; color: rgba(201,169,110,0.5); margin-bottom: 4px; }
        .lst-value { font-family: 'Cormorant Garamond', serif; font-size: 18px; font-weight: 500; }
        .listing-actions { display: flex; gap: 8px; align-items: center; }
        .status-toggle { padding: 6px 16px; border-radius: 20px; font-family: 'DM Sans', sans-serif; font-size: 11px; cursor: pointer; border: none; font-weight: 500; letter-spacing: 0.5px; transition: all 0.2s; }
        .active-toggle { background: rgba(100,200,100,0.1); color: #7dcf7d; border: 1px solid rgba(100,200,100,0.2); }
        .paused-toggle { background: rgba(200,150,50,0.1); color: #e0a050; border: 1px solid rgba(200,150,50,0.2); }
        .action-btn { padding: 8px 16px; border-radius: 10px; font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; transition: all 0.2s; letter-spacing: 0.3px; }
        .btn-gold { background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; font-weight: 600; }
        .btn-gold:hover { opacity: 0.9; }
        .btn-outline { background: transparent; color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.1); }
        .btn-outline:hover { border-color: rgba(201,169,110,0.3); color: #c9a96e; }

        .request-card { background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; padding: 20px 22px; margin-bottom: 12px; display: flex; align-items: center; gap: 16px; transition: all 0.3s; }
        .request-card:hover { border-color: rgba(201,169,110,0.15); }
        .guest-avatar { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, #c9a96e, #a07840); display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
        .request-info { flex: 1; }
        .request-name { font-family: 'DM Sans', sans-serif; font-size: 14px; fontWeight: 500; margin-bottom: 3px; }
        .request-property { font-family: 'DM Sans', sans-serif; font-size: 12px; color: rgba(255,255,255,0.35); }
        .request-dates { font-family: 'DM Sans', sans-serif; font-size: 12px; color: rgba(255,255,255,0.35); margin-top: 2px; }
        .request-total { font-family: 'Cormorant Garamond', serif; font-size: 20px; font-weight: 500; margin-right: 16px; }
        .request-actions { display: flex; gap: 8px; }
        .accept-btn { background: rgba(100,200,100,0.12); color: #7dcf7d; border: 1px solid rgba(100,200,100,0.2); border-radius: 8px; padding: 7px 16px; font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; }
        .decline-btn { background: rgba(200,80,80,0.08); color: #e07070; border: 1px solid rgba(200,80,80,0.15); border-radius: 8px; padding: 7px 16px; font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; }

        .chart-wrap { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.1); border-radius: 18px; padding: 28px; margin-bottom: 24px; }
        .chart-bars { display: flex; align-items: flex-end; gap: 12px; height: 120px; margin-top: 20px; }
        .chart-bar-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; }
        .chart-bar { width: 100%; border-radius: 4px 4px 0 0; background: linear-gradient(to top, #a07840, #c9a96e); transition: all 0.3s; }
        .chart-bar:hover { opacity: 0.8; }
        .chart-label { font-family: 'DM Sans', sans-serif; font-size: 11px; color: rgba(255,255,255,0.3); }
        .chart-amount { font-family: 'DM Sans', sans-serif; font-size: 10px; color: #c9a96e; }

        .add-listing-btn { display: flex; align-items: center; justify-content: center; gap: 10px; background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; border-radius: 14px; padding: 14px 28px; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; letter-spacing: 0.5px; transition: all 0.3s; }
        .add-listing-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(201,169,110,0.3); }

        .occupancy-bar { height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden; margin-top: 6px; }
        .occupancy-fill { height: 100%; background: linear-gradient(135deg, #c9a96e, #f0d898); border-radius: 3px; }

        @media (max-width: 900px) {
          .layout { grid-template-columns: 1fr; padding: 24px; }
          .sidebar { position: static; }
          .stats-grid { grid-template-columns: 1fr 1fr; }
          .listing-card { flex-direction: column; }
          .listing-img { width: 100%; height: 200px; }
          .listing-stats { grid-template-columns: 1fr 1fr; }
          .nav { padding: 0 24px; }
        }
      `}</style>

      {/* NAVBAR */}
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <div className="brand-circle">V</div>
            <span className="brand-name">Vilora's</span>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#c9a96e", letterSpacing: 1, textTransform: "uppercase" }}>Host Dashboard</span>
            <UserButton afterSignOutUrl="/" />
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
            <div className="host-badge">🏅 Superhost</div>
          </div>

          <div className="sidebar-card" style={{ padding: "12px" }}>
            {[
              { id: "overview", icon: "📊", label: "Overview" },
              { id: "listings", icon: "🏠", label: "My Listings" },
              { id: "requests", icon: "📨", label: "Booking Requests", badge: mockBookingRequests.filter(r => r.status === "pending").length },
              { id: "earnings", icon: "💰", label: "Earnings" },
              { id: "calendar", icon: "📅", label: "Calendar" },
              { id: "reviews", icon: "⭐", label: "Guest Reviews" },
              { id: "settings", icon: "⚙️", label: "Host Settings" },
            ].map(item => (
              <div key={item.id} className={`nav-item ${activeTab === item.id ? "active" : ""}`} onClick={() => setActiveTab(item.id)}>
                <span style={{ fontSize: 15 }}>{item.icon}</span>
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge ? <span style={{ background: "#c9a96e", color: "#080808", borderRadius: "50%", width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700 }}>{item.badge}</span> : null}
              </div>
            ))}
          </div>

          <div className="sidebar-card">
            <span className="section-label" style={{ display: "block", marginBottom: 14 }}>Host Score</span>
            {[
              { label: "Response rate", value: "98%", color: "#7dcf7d" },
              { label: "Acceptance rate", value: "94%", color: "#7dcf7d" },
              { label: "Overall rating", value: "4.97 ★", color: "#c9a96e" },
            ].map(s => (
              <div key={s.label} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontFamily: "'DM Sans', sans-serif" }}>
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>{s.label}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: s.color }}>{s.value}</span>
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
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Welcome back, <em style={{ color: "#c9a96e" }}>{user?.firstName}!</em></h1>

              {/* Stats */}
              <div className="stats-grid">
                {[
                  { icon: "💰", num: `$${totalEarnings.toLocaleString()}`, label: "Total Earnings", change: "+12% this month" },
                  { icon: "📅", num: totalBookings, label: "Total Bookings", change: "+8% this month" },
                  { icon: "🏠", num: activeListings, label: "Active Listings", change: `${listings.length} total` },
                  { icon: "⭐", num: avgRating, label: "Average Rating", change: "Top 5% host" },
                ].map(s => (
                  <div key={s.label} className="stat-card">
                    <div className="stat-icon">{s.icon}</div>
                    <div className="stat-num gold">{s.num}</div>
                    <div className="stat-label">{s.label}</div>
                    <div className="stat-change">{s.change}</div>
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
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 500 }} className="gold">
                    ${recentEarnings.reduce((s, e) => s + e.amount, 0).toLocaleString()}
                  </div>
                </div>
                <div className="chart-bars">
                  {recentEarnings.map(e => (
                    <div key={e.month} className="chart-bar-wrap">
                      <div className="chart-amount">${(e.amount / 1000).toFixed(1)}k</div>
                      <div className="chart-bar" style={{ height: `${(e.amount / maxEarning) * 100}%` }} />
                      <div className="chart-label">{e.month}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pending requests */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400 }}>Pending Requests</h3>
                  <button className="action-btn btn-outline" onClick={() => setActiveTab("requests")}>View all</button>
                </div>
                {mockBookingRequests.filter(r => r.status === "pending").map(r => (
                  <div key={r.id} className="request-card">
                    <div className="guest-avatar">{r.avatar}</div>
                    <div className="request-info">
                      <div className="request-name">{r.guest}</div>
                      <div className="request-property">{r.property}</div>
                      <div className="request-dates">{r.checkIn} → {r.checkOut} · {r.guests} guests</div>
                    </div>
                    <div className="request-total gold">${r.total.toLocaleString()}</div>
                    <div className="request-actions">
                      <button className="accept-btn">✓ Accept</button>
                      <button className="decline-btn">✗ Decline</button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add new listing CTA */}
              <div style={{ background: "rgba(201,169,110,0.04)", border: "1px solid rgba(201,169,110,0.15)", borderRadius: 18, padding: "28px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400, marginBottom: 6 }}>Add a new property</h3>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)" }}>List another property and earn more</p>
                </div>
                <button className="add-listing-btn" onClick={() => setActiveTab("listings")}>
                  + Add Listing
                </button>
              </div>
            </div>
          )}

          {/* LISTINGS TAB */}
          {activeTab === "listings" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
                <div>
                  <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Properties</span>
                  <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300 }}>Your <em style={{ color: "#c9a96e" }}>listings</em></h1>
                </div>
                <Link href="/host/create-listing">
                  <button className="add-listing-btn">+ Add New Listing</button>
                </Link>
              </div>

              {listings.map(l => (
                <div key={l.id} className="listing-card">
                  <img src={l.image} alt={l.title} className="listing-img" />
                  <div className="listing-info">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                      <div className="listing-title">{l.title}</div>
                      <button className={`status-toggle ${l.status === "active" ? "active-toggle" : "paused-toggle"}`} onClick={() => toggleStatus(l.id)}>
                        {l.status === "active" ? "● Active" : "⏸ Paused"}
                      </button>
                    </div>
                    <div className="listing-location">📍 {l.location}</div>
                    <div className="listing-stats">
                      <div className="listing-stat">
                        <div className="lst-label">Price</div>
                        <div className="lst-value gold">${l.price}</div>
                      </div>
                      <div className="listing-stat">
                        <div className="lst-label">Bookings</div>
                        <div className="lst-value">{l.bookings}</div>
                      </div>
                      <div className="listing-stat">
                        <div className="lst-label">Earnings</div>
                        <div className="lst-value gold">${l.earnings.toLocaleString()}</div>
                      </div>
                      <div className="listing-stat">
                        <div className="lst-label">Rating</div>
                        <div className="lst-value">★ {l.rating}</div>
                      </div>
                    </div>
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.35)", marginBottom: 4 }}>
                        <span>Occupancy rate</span>
                        <span style={{ color: "#c9a96e" }}>{l.occupancy}%</span>
                      </div>
                      <div className="occupancy-bar">
                        <div className="occupancy-fill" style={{ width: `${l.occupancy}%` }} />
                      </div>
                    </div>
                    <div className="listing-actions">
                      <button className="action-btn btn-gold">Edit listing</button>
                      <button className="action-btn btn-outline">View on site</button>
                      <button className="action-btn btn-outline">Manage calendar</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* REQUESTS TAB */}
          {activeTab === "requests" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Incoming</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Booking <em style={{ color: "#c9a96e" }}>requests</em></h1>

              <div className="tabs">
                {["All", "Pending", "Confirmed", "Declined"].map(t => (
                  <button key={t} className={`tab ${t === "All" ? "active" : ""}`}>{t}</button>
                ))}
              </div>

              {mockBookingRequests.map(r => (
                <div key={r.id} className="request-card">
                  <div className="guest-avatar">{r.avatar}</div>
                  <div className="request-info">
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{r.guest}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 2 }}>{r.property}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.25)" }}>{r.checkIn} → {r.checkOut} · {r.guests} guests</div>
                  </div>
                  <div style={{ textAlign: "right", marginRight: 16 }}>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500 }} className="gold">${r.total.toLocaleString()}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: r.status === "pending" ? "#e0a050" : "#7dcf7d", marginTop: 3 }}>
                      {r.status === "pending" ? "⏳ Pending" : "✅ Confirmed"}
                    </div>
                  </div>
                  {r.status === "pending" && (
                    <div className="request-actions">
                      <button className="accept-btn">✓ Accept</button>
                      <button className="decline-btn">✗ Decline</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* EARNINGS TAB */}
          {activeTab === "earnings" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Financials</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Your <em style={{ color: "#c9a96e" }}>earnings</em></h1>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 32 }}>
                {[
                  { label: "This month", value: "$9,200", change: "+14%" },
                  { label: "Last month", value: "$8,900", change: "+8%" },
                  { label: "Total lifetime", value: `$${totalEarnings.toLocaleString()}`, change: "All time" },
                ].map(e => (
                  <div key={e.label} className="stat-card">
                    <div className="stat-label" style={{ marginBottom: 8 }}>{e.label}</div>
                    <div className="stat-num gold">{e.value}</div>
                    <div className="stat-change">{e.change}</div>
                  </div>
                ))}
              </div>

              <div className="chart-wrap">
                <span className="section-label" style={{ display: "block", marginBottom: 4 }}>Monthly Breakdown</span>
                <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400, marginBottom: 20 }}>6-month earnings chart</h3>
                <div className="chart-bars">
                  {recentEarnings.map(e => (
                    <div key={e.month} className="chart-bar-wrap">
                      <div className="chart-amount">${(e.amount / 1000).toFixed(1)}k</div>
                      <div className="chart-bar" style={{ height: `${(e.amount / maxEarning) * 100}%` }} />
                      <div className="chart-label">{e.month}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Per listing breakdown */}
              <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400, marginBottom: 16 }}>Per listing earnings</h3>
              {listings.map(l => (
                <div key={l.id} style={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "18px 22px", marginBottom: 12, display: "flex", alignItems: "center", gap: 16 }}>
                  <img src={l.image} alt="" style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, marginBottom: 3 }}>{l.title}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>{l.bookings} bookings · {l.occupancy}% occupancy</div>
                    <div className="occupancy-bar" style={{ marginTop: 8, width: 200 }}>
                      <div className="occupancy-fill" style={{ width: `${l.occupancy}%` }} />
                    </div>
                  </div>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 500 }} className="gold">${l.earnings.toLocaleString()}</div>
                </div>
              ))}

              <div style={{ background: "rgba(201,169,110,0.04)", border: "1px solid rgba(201,169,110,0.15)", borderRadius: 14, padding: "18px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.5)" }}>Total earnings all listings</span>
                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 500 }} className="gold">${totalEarnings.toLocaleString()}</span>
              </div>

              <button style={{ marginTop: 20, background: "linear-gradient(135deg, #c9a96e, #a07840)", color: "#080808", border: "none", borderRadius: 12, padding: "13px 28px", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, cursor: "pointer", letterSpacing: "0.5px" }}>
                Request Payout →
              </button>
            </div>
          )}

          {/* CALENDAR TAB */}
          {activeTab === "calendar" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Availability</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Booking <em style={{ color: "#c9a96e" }}>calendar</em></h1>
              <div style={{ background: "#0d0d0d", border: "1px solid rgba(201,169,110,0.1)", borderRadius: 18, padding: "60px 40px", textAlign: "center" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📅</div>
                <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, marginBottom: 8 }}>Calendar coming soon</p>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.3)" }}>Manage your property availability dates</p>
              </div>
            </div>
          )}

          {/* REVIEWS TAB */}
          {activeTab === "reviews" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Feedback</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Guest <em style={{ color: "#c9a96e" }}>reviews</em></h1>
              {[
                { name: "Arjun S.", rating: 5, text: "Amazing villa! Everything was perfect. Will definitely book again.", property: "Luxury Beachfront Villa", date: "April 2026" },
                { name: "Priya M.", rating: 5, text: "The penthouse exceeded all expectations. Stunning views!", property: "Modern Penthouse Suite", date: "March 2026" },
                { name: "Rahul K.", rating: 4, text: "Great stay overall. Minor issue with WiFi but host resolved quickly.", property: "Luxury Beachfront Villa", date: "February 2026" },
              ].map(r => (
                <div key={r.name} style={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "20px 22px", marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <div>
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{r.name}</div>
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)" }}>{r.property} · {r.date}</div>
                    </div>
                    <div style={{ color: "#c9a96e", fontSize: 14 }}>{"★".repeat(r.rating)}</div>
                  </div>
                  <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, lineHeight: 1.6, color: "rgba(255,255,255,0.65)", fontStyle: "italic" }}>{r.text}</p>
                </div>
              ))}
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === "settings" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Preferences</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Host <em style={{ color: "#c9a96e" }}>settings</em></h1>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {[
                  { label: "Instant booking", desc: "Allow guests to book without approval", enabled: true },
                  { label: "Email notifications", desc: "Get notified for new bookings", enabled: true },
                  { label: "SMS alerts", desc: "Text alerts for booking requests", enabled: false },
                  { label: "Auto-respond", desc: "Auto reply to guest messages", enabled: false },
                ].map(s => (
                  <div key={s.label} style={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "18px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, marginBottom: 3 }}>{s.label}</div>
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)" }}>{s.desc}</div>
                    </div>
                    <div style={{ width: 44, height: 24, borderRadius: 12, background: s.enabled ? "linear-gradient(135deg, #c9a96e, #a07840)" : "rgba(255,255,255,0.1)", cursor: "pointer", position: "relative", flexShrink: 0 }}>
                      <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: s.enabled ? "calc(100% - 21px)" : 3, transition: "left 0.2s" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </main>
  );
}