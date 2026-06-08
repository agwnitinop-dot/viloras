"use client";

import { useEffect, useState, use } from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { formatINR } from "@/lib/preferences";

interface CalendarEntry {
  date: string;
  status: "available" | "blocked" | "booked";
  custom_price?: number;
  minimum_nights?: number;
  maximum_nights?: number;
}

export default function PropertyCalendarPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const propertyId = unwrappedParams.id;
  const { user } = useUser();
  const [entries, setEntries] = useState<Record<string, CalendarEntry>>({});
  const [loading, setLoading] = useState(true);
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Modals
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showSingleModal, setShowSingleModal] = useState(false);
  
  const [bulkStart, setBulkStart] = useState<string | null>(null);
  const [bulkEnd, setBulkEnd] = useState<string | null>(null);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [isBulkSelecting, setIsBulkSelecting] = useState(false);

  // Form states
  const [status, setStatus] = useState<"available" | "blocked" | "booked">("available");
  const [customPrice, setCustomPrice] = useState("");
  const [minNights, setMinNights] = useState("");
  const [maxNights, setMaxNights] = useState("");
  const [saving, setSaving] = useState(false);

  const [toast, setToast] = useState("");

  useEffect(() => {
    fetchCalendarData();
  }, [propertyId, year, month]);

  async function fetchCalendarData() {
    setLoading(true);
    try {
      const res = await fetch(`/api/host/calendar/property/${propertyId}?year=${year}&month=${month + 1}`);
      const json = await res.json();
      if (json.success) {
        const newEntries: Record<string, CalendarEntry> = {};
        json.data.forEach((entry: CalendarEntry) => {
          newEntries[entry.date] = entry;
        });
        setEntries(newEntries);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  // Generate calendar grid
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const calendarDays = [];
  
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(i);
  }

  function handlePrevMonth() {
    setCurrentDate(new Date(year, month - 1, 1));
  }
  function handleNextMonth() {
    setCurrentDate(new Date(year, month + 1, 1));
  }

  function handleDateClick(day: number) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    
    if (isBulkSelecting) {
      if (!bulkStart) {
        setBulkStart(dateStr);
        showToast("Select the end date");
      } else if (!bulkEnd) {
        const start = new Date(bulkStart);
        const end = new Date(dateStr);
        if (end < start) {
          setBulkStart(dateStr); // Reset start if selected date is before
          showToast("Select the end date");
        } else {
          setBulkEnd(dateStr);
          setIsBulkSelecting(false);
          setStatus("available");
          setCustomPrice("");
          setMinNights("");
          setMaxNights("");
          setShowBulkModal(true);
        }
      }
      return;
    }

    const existing = entries[dateStr];
    setSelectedDate(dateStr);
    setStatus(existing?.status || "available");
    setCustomPrice(existing?.custom_price?.toString() || "");
    setMinNights(existing?.minimum_nights?.toString() || "");
    setMaxNights(existing?.maximum_nights?.toString() || "");
    setShowSingleModal(true);
  }

  async function handleSaveSingle() {
    if (!selectedDate) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/host/calendar/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property_id: parseInt(propertyId),
          date: selectedDate,
          status,
          custom_price: customPrice ? parseInt(customPrice) : null,
          minimum_nights: minNights ? parseInt(minNights) : null,
          maximum_nights: maxNights ? parseInt(maxNights) : null,
        })
      });
      const json = await res.json();
      if (json.success) {
        showToast("Date updated!");
        fetchCalendarData();
        setShowSingleModal(false);
      } else {
        showToast("Error updating date");
      }
    } catch (e) {
      showToast("Network error");
    }
    setSaving(false);
  }

  async function handleSaveBulk() {
    if (!bulkStart || !bulkEnd) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/host/calendar/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property_id: parseInt(propertyId),
          startDate: bulkStart,
          endDate: bulkEnd,
          status,
          custom_price: customPrice ? parseInt(customPrice) : null,
          minimum_nights: minNights ? parseInt(minNights) : null,
          maximum_nights: maxNights ? parseInt(maxNights) : null,
        })
      });
      const json = await res.json();
      if (json.success) {
        showToast("Dates updated!");
        fetchCalendarData();
        setShowBulkModal(false);
        setBulkStart(null);
        setBulkEnd(null);
      } else {
        showToast("Error updating dates");
      }
    } catch (e) {
      showToast("Network error");
    }
    setSaving(false);
  }

  function cancelBulkAction() {
    setIsBulkSelecting(false);
    setBulkStart(null);
    setBulkEnd(null);
    setShowBulkModal(false);
  }

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .gold { background: linear-gradient(135deg, #c9a96e, #f0d898, #a07840); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .nav { background: rgba(8,8,8,0.98); border-bottom: 1px solid rgba(201,169,110,0.1); padding: 0 48px; position: sticky; top: 0; z-index: 100; }
        .nav-inner { max-width: 1400px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 72px; }
        .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .brand-circle { width: 34px; height: 34px; background: linear-gradient(135deg, #c9a96e, #a07840); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Cormorant Garamond', serif; font-size: 18px; font-style: italic; font-weight: 600; color: #080808; }
        .brand-name { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 5px; text-transform: uppercase; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .action-btn { padding: 9px 18px; border-radius: 10px; font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; transition: all 0.2s; border: none; white-space: nowrap; }
        .btn-gold { background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; font-weight: 600; }
        .btn-gold:hover { opacity: 0.9; }
        .btn-outline { background: transparent; color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.1) !important; }
        .btn-outline:hover { border-color: rgba(201,169,110,0.3) !important; color: #c9a96e; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(8px); z-index: 500; display: flex; align-items: center; justify-content: center; padding: 24px; }
        .modal-box { background: #0f0f0f; border: 1px solid rgba(201,169,110,0.25); border-radius: 24px; padding: 32px; max-width: 440px; width: 100%; }
        .toast { position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%); background: #0f0f0f; border: 1px solid rgba(201,169,110,0.3); border-radius: 40px; padding: 14px 28px; font-family: 'DM Sans', sans-serif; font-size: 14px; color: #fff; z-index: 1000; box-shadow: 0 8px 32px rgba(0,0,0,0.5); animation: slideUp 0.3s ease; }
        @keyframes slideUp { from { transform: translateX(-50%) translateY(20px); opacity: 0; } to { transform: translateX(-50%) translateY(0); opacity: 1; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        
        .calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; margin-top: 16px; }
        .calendar-day-header { text-align: center; font-family: 'DM Sans', sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: rgba(255,255,255,0.4); padding-bottom: 8px; }
        .calendar-cell { aspect-ratio: 1; background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; padding: 12px; cursor: pointer; transition: all 0.2s; display: flex; flex-direction: column; position: relative; }
        .calendar-cell:hover { border-color: rgba(201,169,110,0.4); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.2); }
        .calendar-cell.empty { background: transparent; border: none; cursor: default; }
        .calendar-cell.empty:hover { transform: none; box-shadow: none; }
        
        .status-available { border-top: 3px solid rgba(100,200,100,0.5); }
        .status-booked { border-top: 3px solid #c9a96e; background: rgba(201,169,110,0.05); }
        .status-blocked { border-top: 3px solid rgba(200,80,80,0.5); background: rgba(200,80,80,0.03); }
        .cell-date { font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500; }
        .cell-price { font-family: 'DM Sans', sans-serif; font-size: 11px; color: #c9a96e; margin-top: auto; }
        .cell-status-dot { width: 6px; height: 6px; border-radius: 50%; position: absolute; top: 14px; right: 14px; }
        .dot-available { background: rgba(100,200,100,0.8); }
        .dot-booked { background: #c9a96e; }
        .dot-blocked { background: rgba(200,80,80,0.8); }
        
        .input-group { margin-bottom: 16px; }
        .input-label { display: block; font-family: 'DM Sans', sans-serif; font-size: 12px; color: rgba(255,255,255,0.6); margin-bottom: 6px; }
        .input-field { width: 100%; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 12px 16px; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 14px; outline: none; transition: border 0.2s; }
        .input-field:focus { border-color: #c9a96e; }
        .status-selector { display: flex; gap: 8px; margin-bottom: 20px; }
        .status-opt { flex: 1; padding: 10px; text-align: center; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: 12px; transition: all 0.2s; }
        .status-opt.active { background: rgba(201,169,110,0.1); border-color: #c9a96e; color: #c9a96e; }
        
        .bulk-banner { background: linear-gradient(135deg, rgba(201,169,110,0.1), rgba(201,169,110,0.05)); border: 1px solid rgba(201,169,110,0.3); border-radius: 12px; padding: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
      `}</style>

      {toast && <div className="toast">{toast}</div>}

      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <div className="brand-circle">V</div>
            <span className="brand-name">Vilora's</span>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Link href="/host/dashboard" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>Dashboard</Link>
            <Link href="/host/calendar" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>All Properties</Link>
            <UserButton />
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: 1000, margin: "40px auto", padding: "0 24px" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
          <div>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#c9a96e", display: "block", marginBottom: 8 }}>Availability</span>
            <h1 style={{ fontSize: 40, fontWeight: 300 }}>Property <em style={{ color: "#c9a96e" }}>Calendar</em></h1>
          </div>
          <div>
            {!isBulkSelecting ? (
              <button className="action-btn btn-outline" onClick={() => { setIsBulkSelecting(true); showToast("Select the start date"); }}>
                ▤ Bulk Edit Dates
              </button>
            ) : (
              <button className="action-btn" style={{ background: "rgba(200,80,80,0.1)", color: "#e07070", border: "1px solid rgba(200,80,80,0.2)" }} onClick={cancelBulkAction}>
                Cancel Bulk Select
              </button>
            )}
          </div>
        </div>

        {isBulkSelecting && (
          <div className="bulk-banner">
            <div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#c9a96e", marginBottom: 4 }}>
                <strong>Bulk Selection Mode</strong>
              </div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.6)" }}>
                {!bulkStart ? "Click on the start date." : "Now click on the end date."}
                {bulkStart && <span style={{ marginLeft: 12 }}>Start: <span style={{ color: "#fff" }}>{bulkStart}</span></span>}
              </div>
            </div>
          </div>
        )}

        <div style={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 24, padding: 32 }}>
          
          {/* Header Controls */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <h2 style={{ fontSize: 28, fontWeight: 400 }}>{monthNames[month]} {year}</h2>
            <div style={{ display: "flex", gap: 12 }}>
              <button className="action-btn btn-outline" onClick={handlePrevMonth}>&larr; Prev</button>
              <button className="action-btn btn-outline" onClick={handleNextMonth}>Next &rarr;</button>
            </div>
          </div>

          <div style={{ display: "flex", gap: 24, marginBottom: 24, padding: "12px 16px", background: "rgba(255,255,255,0.02)", borderRadius: 12, fontFamily: "'DM Sans', sans-serif", fontSize: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div className="cell-status-dot dot-available" style={{ position: "static" }}/> Available</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div className="cell-status-dot dot-booked" style={{ position: "static" }}/> Booked</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div className="cell-status-dot dot-blocked" style={{ position: "static" }}/> Blocked</div>
          </div>

          {/* Calendar */}
          {loading ? (
            <div style={{ height: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 30, height: 30, border: "2px solid #c9a96e", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            </div>
          ) : (
            <>
              <div className="calendar-grid">
                {weekDays.map(day => <div key={day} className="calendar-day-header">{day}</div>)}
                
                {calendarDays.map((day, idx) => {
                  if (!day) return <div key={`empty-${idx}`} className="calendar-cell empty" />;
                  
                  const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                  const entry = entries[dateStr] || { status: "available" };
                  const isSelectedForBulk = bulkStart && !bulkEnd && dateStr === bulkStart;
                  
                  return (
                    <div 
                      key={dateStr} 
                      className={`calendar-cell status-${entry.status}`}
                      style={isSelectedForBulk ? { borderColor: "#c9a96e", background: "rgba(201,169,110,0.1)" } : {}}
                      onClick={() => handleDateClick(day)}
                    >
                      <div className="cell-date">{day}</div>
                      <div className={`cell-status-dot dot-${entry.status}`} />
                      
                      {entry.custom_price && (
                        <div className="cell-price">{formatINR(entry.custom_price)}</div>
                      )}
                      {entry.minimum_nights && entry.minimum_nights > 1 && (
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: "rgba(255,255,255,0.4)", marginTop: 2 }}>
                          Min: {entry.minimum_nights}n
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

        </div>
      </div>

      {/* SINGLE EDIT MODAL */}
      {showSingleModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowSingleModal(false)}>
          <div className="modal-box">
            <h2 style={{ fontSize: 24, marginBottom: 6 }}>Edit Date</h2>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.4)", marginBottom: 24 }}>{selectedDate}</p>

            <div className="status-selector">
              {(["available", "booked", "blocked"] as const).map(s => (
                <div key={s} className={`status-opt ${status === s ? "active" : ""}`} onClick={() => setStatus(s)}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </div>
              ))}
            </div>

            <div className="input-group">
              <label className="input-label">Custom Price (INR) - Optional</label>
              <input type="number" className="input-field" placeholder="e.g. 5000" value={customPrice} onChange={e => setCustomPrice(e.target.value)} />
            </div>

            <div style={{ display: "flex", gap: 16 }}>
              <div className="input-group" style={{ flex: 1 }}>
                <label className="input-label">Min Nights</label>
                <input type="number" className="input-field" placeholder="e.g. 1" value={minNights} onChange={e => setMinNights(e.target.value)} />
              </div>
              <div className="input-group" style={{ flex: 1 }}>
                <label className="input-label">Max Nights</label>
                <input type="number" className="input-field" placeholder="e.g. 30" value={maxNights} onChange={e => setMaxNights(e.target.value)} />
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              <button className="action-btn btn-outline" style={{ flex: 1 }} onClick={() => setShowSingleModal(false)}>Cancel</button>
              <button className="action-btn btn-gold" style={{ flex: 1 }} onClick={handleSaveSingle} disabled={saving}>
                {saving ? "Saving..." : "Save Date"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BULK EDIT MODAL */}
      {showBulkModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && cancelBulkAction()}>
          <div className="modal-box">
            <h2 style={{ fontSize: 24, marginBottom: 6 }}>Bulk Edit Dates</h2>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.4)", marginBottom: 24 }}>
              {bulkStart} &rarr; {bulkEnd}
            </p>

            <div className="status-selector">
              {(["available", "booked", "blocked"] as const).map(s => (
                <div key={s} className={`status-opt ${status === s ? "active" : ""}`} onClick={() => setStatus(s)}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </div>
              ))}
            </div>

            <div className="input-group">
              <label className="input-label">Custom Price (INR) - Optional</label>
              <input type="number" className="input-field" placeholder="Leave empty to clear or keep existing" value={customPrice} onChange={e => setCustomPrice(e.target.value)} />
            </div>

            <div style={{ display: "flex", gap: 16 }}>
              <div className="input-group" style={{ flex: 1 }}>
                <label className="input-label">Min Nights</label>
                <input type="number" className="input-field" placeholder="Optional" value={minNights} onChange={e => setMinNights(e.target.value)} />
              </div>
              <div className="input-group" style={{ flex: 1 }}>
                <label className="input-label">Max Nights</label>
                <input type="number" className="input-field" placeholder="Optional" value={maxNights} onChange={e => setMaxNights(e.target.value)} />
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              <button className="action-btn btn-outline" style={{ flex: 1 }} onClick={cancelBulkAction}>Cancel</button>
              <button className="action-btn btn-gold" style={{ flex: 1 }} onClick={handleSaveBulk} disabled={saving}>
                {saving ? "Saving..." : "Save Selection"}
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}
