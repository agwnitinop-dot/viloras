"use client";

import { useState } from "react";
import Link from "next/link";
import { useUser, UserButton } from "@clerk/nextjs";

const mockBookings = [
  {
    id: 1,
    property: "Luxury Beachfront Villa",
    location: "Miami, Florida",
    image: "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=400&q=80",
    checkIn: "2026-05-15",
    checkOut: "2026-05-20",
    guests: 4,
    total: 1695,
    status: "upcoming",
    nights: 5,
    rating: 4.97,
  },
  {
    id: 2,
    property: "Modern Penthouse Suite",
    location: "New York, NY",
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&q=80",
    checkIn: "2026-04-01",
    checkOut: "2026-04-05",
    guests: 2,
    total: 1980,
    status: "completed",
    nights: 4,
    rating: 4.95,
  },
  {
    id: 3,
    property: "Santorini Cave Suite",
    location: "Oia, Greece",
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400&q=80",
    checkIn: "2026-06-10",
    checkOut: "2026-06-15",
    guests: 2,
    total: 3190,
    status: "upcoming",
    nights: 5,
    rating: 4.99,
  },
  {
    id: 4,
    property: "Bali Jungle Treehouse",
    location: "Ubud, Bali",
    image: "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400&q=80",
    checkIn: "2026-03-10",
    checkOut: "2026-03-14",
    guests: 2,
    total: 832,
    status: "completed",
    nights: 4,
    rating: 4.94,
  },
];

const wishlist = [
  { id: 5, property: "Malibu Beach House", location: "Malibu, California", price: 580, image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=400&q=80", rating: 4.99 },
  { id: 6, property: "Tuscany Countryside Villa", location: "Florence, Italy", price: 390, image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&q=80", rating: 4.98 },
  { id: 7, property: "Mountain Retreat Cabin", location: "Aspen, Colorado", price: 275, image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&q=80", rating: 4.93 },
];

export default function GuestDashboard() {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState("bookings");
  const [filterStatus, setFilterStatus] = useState("all");

  const filteredBookings = filterStatus === "all"
    ? mockBookings
    : mockBookings.filter(b => b.status === filterStatus);

  const upcomingCount = mockBookings.filter(b => b.status === "upcoming").length;
  const completedCount = mockBookings.filter(b => b.status === "completed").length;
  const totalSpent = mockBookings.filter(b => b.status === "completed").reduce((sum, b) => sum + b.total, 0);

  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #c9a96e; border-radius: 2px; }

        .gold { background: linear-gradient(135deg, #c9a96e, #f0d898, #a07840); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .gold-border { border-color: rgba(201,169,110,0.2) !important; }
        .section-label { font-family: 'DM Sans', sans-serif; font-size: 10px; letter-spacing: 4px; text-transform: uppercase; color: #c9a96e; }

        /* NAV */
        .nav { background: rgba(8,8,8,0.98); border-bottom: 1px solid rgba(201,169,110,0.1); padding: 0 48px; position: sticky; top: 0; z-index: 100; }
        .nav-inner { max-width: 1400px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 72px; }
        .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .brand-circle { width: 34px; height: 34px; background: linear-gradient(135deg, #c9a96e, #a07840); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Cormorant Garamond', serif; font-size: 18px; font-style: italic; font-weight: 600; color: #080808; }
        .brand-name { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 5px; text-transform: uppercase; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

        /* SIDEBAR */
        .layout { display: grid; grid-template-columns: 260px 1fr; max-width: 1400px; margin: 0 auto; padding: 40px 48px; gap: 40px; }
        .sidebar { position: sticky; top: 112px; height: fit-content; }
        .sidebar-card { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.12); border-radius: 20px; padding: 28px; margin-bottom: 16px; }
        .avatar-wrap { width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg, #c9a96e, #a07840); display: flex; align-items: center; justify-content: center; font-family: 'Cormorant Garamond', serif; font-size: 28px; font-weight: 500; color: #080808; margin-bottom: 14px; overflow: hidden; }
        .avatar-wrap img { width: 100%; height: 100%; object-fit: cover; }
        .user-name { font-family: 'Cormorant Garamond', serif; font-size: 22px; font-weight: 500; margin-bottom: 4px; }
        .user-email { font-family: 'DM Sans', sans-serif; font-size: 12px; color: rgba(255,255,255,0.35); margin-bottom: 16px; }
        .member-badge { display: inline-flex; align-items: center; gap: 6px; background: rgba(201,169,110,0.1); border: 1px solid rgba(201,169,110,0.2); border-radius: 20px; padding: 4px 12px; font-family: 'DM Sans', sans-serif; font-size: 11px; color: #c9a96e; letter-spacing: 0.5px; }

        .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px; cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif; font-size: 14px; color: rgba(255,255,255,0.45); margin-bottom: 4px; border: 1px solid transparent; }
        .nav-item:hover { color: rgba(255,255,255,0.8); background: rgba(255,255,255,0.03); }
        .nav-item.active { color: #c9a96e; background: rgba(201,169,110,0.08); border-color: rgba(201,169,110,0.15); }
        .nav-icon { font-size: 16px; width: 20px; text-align: center; }

        /* STATS */
        .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px; }
        .stat-card { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.1); border-radius: 18px; padding: 24px; transition: all 0.3s; }
        .stat-card:hover { border-color: rgba(201,169,110,0.25); background: rgba(201,169,110,0.04); }
        .stat-num { font-family: 'Cormorant Garamond', serif; font-size: 38px; font-weight: 500; margin: 8px 0 4px; }
        .stat-label { font-family: 'DM Sans', sans-serif; font-size: 12px; color: rgba(255,255,255,0.35); letter-spacing: 0.5px; }

        /* TABS */
        .tabs { display: flex; gap: 4px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 4px; margin-bottom: 28px; }
        .tab { flex: 1; padding: 10px; border-radius: 10px; border: none; background: transparent; color: rgba(255,255,255,0.4); font-family: 'DM Sans', sans-serif; font-size: 13px; cursor: pointer; transition: all 0.2s; letter-spacing: 0.3px; }
        .tab.active { background: rgba(201,169,110,0.12); color: #c9a96e; border: 1px solid rgba(201,169,110,0.2); }

        /* FILTER */
        .filter-wrap { display: flex; gap: 8px; margin-bottom: 24px; }
        .filter-btn { padding: 8px 18px; border-radius: 30px; border: 1px solid rgba(255,255,255,0.08); background: transparent; color: rgba(255,255,255,0.4); font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; transition: all 0.2s; letter-spacing: 0.5px; }
        .filter-btn.active { background: rgba(201,169,110,0.1); border-color: rgba(201,169,110,0.3); color: #c9a96e; }

        /* BOOKING CARD */
        .booking-card { background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; overflow: hidden; margin-bottom: 16px; display: flex; transition: all 0.3s; }
        .booking-card:hover { border-color: rgba(201,169,110,0.2); box-shadow: 0 8px 32px rgba(0,0,0,0.3); }
        .booking-img { width: 180px; height: 160px; object-fit: cover; flex-shrink: 0; }
        .booking-info { padding: 20px 24px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
        .booking-title { font-family: 'Cormorant Garamond', serif; font-size: 20px; font-weight: 500; margin-bottom: 4px; }
        .booking-location { font-family: 'DM Sans', sans-serif; font-size: 12px; color: rgba(255,255,255,0.35); margin-bottom: 12px; letter-spacing: 0.5px; }
        .booking-dates { display: flex; gap: 24px; margin-bottom: 12px; }
        .date-item { font-family: 'DM Sans', sans-serif; }
        .date-label { font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: rgba(201,169,110,0.6); margin-bottom: 3px; }
        .date-value { font-size: 13px; color: rgba(255,255,255,0.8); }
        .booking-footer { display: flex; align-items: center; justify-content: space-between; }
        .status-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 12px; border-radius: 20px; font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 500; letter-spacing: 0.5px; }
        .status-upcoming { background: rgba(201,169,110,0.12); color: #c9a96e; border: 1px solid rgba(201,169,110,0.2); }
        .status-completed { background: rgba(100,200,100,0.08); color: #7dcf7d; border: 1px solid rgba(100,200,100,0.15); }
        .status-cancelled { background: rgba(200,80,80,0.08); color: #e07070; border: 1px solid rgba(200,80,80,0.15); }
        .booking-total { font-family: 'Cormorant Garamond', serif; font-size: 22px; font-weight: 500; }
        .booking-actions { display: flex; gap: 8px; padding: 20px; flex-direction: column; justify-content: center; border-left: 1px solid rgba(255,255,255,0.05); }
        .action-btn { padding: 9px 18px; border-radius: 10px; font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; transition: all 0.2s; white-space: nowrap; letter-spacing: 0.3px; }
        .action-primary { background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; font-weight: 600; }
        .action-primary:hover { opacity: 0.9; transform: translateY(-1px); }
        .action-secondary { background: transparent; color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.1); }
        .action-secondary:hover { border-color: rgba(201,169,110,0.3); color: #c9a96e; }

        /* WISHLIST */
        .wishlist-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; }
        .wish-card { background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; overflow: hidden; transition: all 0.3s; cursor: pointer; }
        .wish-card:hover { border-color: rgba(201,169,110,0.2); transform: translateY(-4px); }
        .wish-img { width: 100%; height: 180px; object-fit: cover; display: block; }
        .wish-info { padding: 16px 18px; }
        .wish-title { font-family: 'Cormorant Garamond', serif; font-size: 18px; margin-bottom: 4px; }
        .wish-location { font-family: 'DM Sans', sans-serif; font-size: 12px; color: rgba(255,255,255,0.35); margin-bottom: 10px; }
        .wish-price { font-family: 'Cormorant Garamond', serif; font-size: 20px; }

        /* PROFILE */
        .profile-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .profile-field { background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 18px 20px; }
        .field-label { font-family: 'DM Sans', sans-serif; font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: rgba(201,169,110,0.6); margin-bottom: 8px; }
        .field-value { font-family: 'DM Sans', sans-serif; font-size: 14px; color: rgba(255,255,255,0.8); }
        .edit-btn { background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; border-radius: 12px; padding: 12px 28px; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; margin-top: 20px; letter-spacing: 0.5px; }

        /* EMPTY STATE */
        .empty { text-align: center; padding: 80px 20px; }
        .empty-icon { font-size: 48px; margin-bottom: 16px; }
        .empty-title { font-family: 'Cormorant Garamond', serif; font-size: 28px; margin-bottom: 8px; }
        .empty-sub { font-family: 'DM Sans', sans-serif; font-size: 14px; color: rgba(255,255,255,0.35); margin-bottom: 24px; }
        .explore-btn { background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; border-radius: 40px; padding: 12px 32px; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; letter-spacing: 0.5px; }

        @media (max-width: 900px) {
          .layout { grid-template-columns: 1fr; padding: 24px; }
          .sidebar { position: static; }
          .stats-grid { grid-template-columns: 1fr 1fr; }
          .booking-card { flex-direction: column; }
          .booking-img { width: 100%; height: 200px; }
          .booking-actions { flex-direction: row; border-left: none; border-top: 1px solid rgba(255,255,255,0.05); }
          .profile-grid { grid-template-columns: 1fr; }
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
            <Link href="/" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none", letterSpacing: "0.5px" }}>← Browse stays</Link>
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </nav>

      <div className="layout">
        {/* SIDEBAR */}
        <aside className="sidebar">
          {/* User card */}
          <div className="sidebar-card">
            <div className="avatar-wrap">
              {user?.imageUrl ? <img src={user.imageUrl} alt="avatar" /> : (user?.firstName?.[0] || "G")}
            </div>
            <div className="user-name">{user?.firstName} {user?.lastName}</div>
            <div className="user-email">{user?.emailAddresses?.[0]?.emailAddress}</div>
            <div className="member-badge">✦ Vilora's Member</div>
          </div>

          {/* Navigation */}
          <div className="sidebar-card" style={{ padding: "16px" }}>
            {[
              { id: "bookings", icon: "📅", label: "My Bookings" },
              { id: "wishlist", icon: "❤️", label: "Wishlist" },
              { id: "profile", icon: "👤", label: "Profile" },
              { id: "payments", icon: "💳", label: "Payment History" },
              { id: "reviews", icon: "⭐", label: "My Reviews" },
            ].map(item => (
              <div key={item.id} className={`nav-item ${activeTab === item.id ? "active" : ""}`} onClick={() => setActiveTab(item.id)}>
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          {/* Quick stats */}
          <div className="sidebar-card">
            <span className="section-label" style={{ display: "block", marginBottom: 16 }}>Quick Stats</span>
            {[
              { label: "Total stays", value: completedCount },
              { label: "Upcoming trips", value: upcomingCount },
              { label: "Total spent", value: `$${totalSpent.toLocaleString()}` },
              { label: "Wishlist items", value: wishlist.length },
            ].map(s => (
              <div key={s.label} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontFamily: "'DM Sans', sans-serif" }}>
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.35)" }}>{s.label}</span>
                <span style={{ fontSize: 13, fontWeight: 500, color: "#c9a96e" }}>{s.value}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main>
          {/* BOOKINGS TAB */}
          {activeTab === "bookings" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>My Trips</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Your <em style={{ color: "#c9a96e" }}>journeys</em></h1>

              {/* Stats */}
              <div className="stats-grid">
                {[
                  { icon: "✈️", num: mockBookings.length, label: "Total Bookings" },
                  { icon: "⏳", num: upcomingCount, label: "Upcoming Trips" },
                  { icon: "💰", num: `$${totalSpent.toLocaleString()}`, label: "Total Spent" },
                ].map(s => (
                  <div key={s.label} className="stat-card">
                    <div style={{ fontSize: 24 }}>{s.icon}</div>
                    <div className="stat-num gold">{s.num}</div>
                    <div className="stat-label">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Filters */}
              <div className="filter-wrap">
                {["all", "upcoming", "completed"].map(f => (
                  <button key={f} className={`filter-btn ${filterStatus === f ? "active" : ""}`} onClick={() => setFilterStatus(f)}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                    <span style={{ marginLeft: 6, opacity: 0.6 }}>
                      ({f === "all" ? mockBookings.length : mockBookings.filter(b => b.status === f).length})
                    </span>
                  </button>
                ))}
              </div>

              {/* Booking cards */}
              {filteredBookings.length === 0 ? (
                <div className="empty">
                  <div className="empty-icon">✈️</div>
                  <div className="empty-title">No trips yet</div>
                  <div className="empty-sub">Start exploring luxury stays around the world</div>
                  <Link href="/"><button className="explore-btn">Explore stays →</button></Link>
                </div>
              ) : (
                filteredBookings.map(b => (
                  <div key={b.id} className="booking-card">
                    <img src={b.image} alt={b.property} className="booking-img" />
                    <div className="booking-info">
                      <div>
                        <div className="booking-title">{b.property}</div>
                        <div className="booking-location">📍 {b.location}</div>
                        <div className="booking-dates">
                          <div className="date-item">
                            <div className="date-label">Check-in</div>
                            <div className="date-value">{new Date(b.checkIn).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</div>
                          </div>
                          <div className="date-item">
                            <div className="date-label">Check-out</div>
                            <div className="date-value">{new Date(b.checkOut).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</div>
                          </div>
                          <div className="date-item">
                            <div className="date-label">Guests</div>
                            <div className="date-value">{b.guests} guests</div>
                          </div>
                          <div className="date-item">
                            <div className="date-label">Duration</div>
                            <div className="date-value">{b.nights} nights</div>
                          </div>
                        </div>
                      </div>
                      <div className="booking-footer">
                        <span className={`status-badge ${b.status === "upcoming" ? "status-upcoming" : b.status === "completed" ? "status-completed" : "status-cancelled"}`}>
                          {b.status === "upcoming" ? "⏳" : b.status === "completed" ? "✅" : "❌"} {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                        </span>
                        <div className="booking-total gold">${b.total.toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="booking-actions">
                      {b.status === "upcoming" ? (
                        <>
                          <button className="action-btn action-primary">View details</button>
                          <button className="action-btn action-secondary">Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="action-btn action-primary">Book again</button>
                          <button className="action-btn action-secondary">Write review</button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* WISHLIST TAB */}
          {activeTab === "wishlist" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Saved Stays</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Your <em style={{ color: "#c9a96e" }}>wishlist</em></h1>
              {wishlist.length === 0 ? (
                <div className="empty">
                  <div className="empty-icon">❤️</div>
                  <div className="empty-title">No saved stays</div>
                  <div className="empty-sub">Heart properties you love to save them here</div>
                  <Link href="/"><button className="explore-btn">Explore stays →</button></Link>
                </div>
              ) : (
                <div className="wishlist-grid">
                  {wishlist.map(w => (
                    <Link key={w.id} href={`/property/${w.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                      <div className="wish-card">
                        <img src={w.image} alt={w.property} className="wish-img" />
                        <div className="wish-info">
                          <div className="wish-title">{w.property}</div>
                          <div className="wish-location">📍 {w.location}</div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span className="wish-price gold">${w.price}<span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)" }}>/night</span></span>
                            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.4)" }}>★ {w.rating}</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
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
              <button className="edit-btn">Edit Profile</button>
            </div>
          )}

          {/* PAYMENTS TAB */}
          {activeTab === "payments" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Transactions</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Payment <em style={{ color: "#c9a96e" }}>history</em></h1>
              {mockBookings.filter(b => b.status === "completed").map(b => (
                <div key={b.id} style={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "18px 22px", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <img src={b.image} alt="" style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover" }} />
                    <div>
                      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, marginBottom: 3 }}>{b.property}</div>
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>{new Date(b.checkIn).toLocaleDateString()} — {b.nights} nights</div>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500 }} className="gold">${b.total.toLocaleString()}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(100,200,100,0.7)", marginTop: 3 }}>✅ Paid</div>
                  </div>
                </div>
              ))}
              <div style={{ background: "rgba(201,169,110,0.05)", border: "1px solid rgba(201,169,110,0.15)", borderRadius: 14, padding: "18px 22px", display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.5)" }}>Total spent on Vilora's</span>
                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 500 }} className="gold">${totalSpent.toLocaleString()}</span>
              </div>
            </div>
          )}

          {/* REVIEWS TAB */}
          {activeTab === "reviews" && (
            <div>
              <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Feedback</span>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 32 }}>Your <em style={{ color: "#c9a96e" }}>reviews</em></h1>
              <div className="empty">
                <div className="empty-icon">⭐</div>
                <div className="empty-title">No reviews yet</div>
                <div className="empty-sub">Complete a stay to leave your first review</div>
                <Link href="/"><button className="explore-btn">Explore stays →</button></Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </main>
  );
}