"use client";

import { useEffect, useState } from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function CalendarIndexPage() {
  const { user, isLoaded } = useUser();
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState<any[]>([]);

  useEffect(() => {
    if (!isLoaded) return;

    const userId = user?.id;
    if (!userId) {
      setLoading(false);
      return;
    }

    async function fetchProperties() {
      console.log("Clerk User:", userId);

      const { data, error } = await supabase
        .from("properties")
        .select("id, title, image")
        .eq("host_id", userId)
        .order("id");

      console.log("Properties:", data);
      console.log("Error:", error);

      setProperties(data || []);
      setLoading(false);
    }

    fetchProperties();
  }, [isLoaded, user?.id]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#080808", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 40, height: 40, border: "2px solid #c9a96e", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .nav { background: rgba(8,8,8,0.98); border-bottom: 1px solid rgba(201,169,110,0.1); padding: 0 48px; position: sticky; top: 0; z-index: 100; }
        .nav-inner { max-width: 1400px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 72px; }
        .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .brand-circle { width: 34px; height: 34px; background: linear-gradient(135deg, #c9a96e, #a07840); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Cormorant Garamond', serif; font-size: 18px; font-style: italic; font-weight: 600; color: #080808; }
        .brand-name { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 5px; text-transform: uppercase; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .card { background: #0d0d0d; border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 24px; cursor: pointer; transition: all 0.3s; display: flex; align-items: center; gap: 20px; text-decoration: none; color: inherit; }
        .card:hover { border-color: rgba(201,169,110,0.3); background: rgba(255,255,255,0.02); }
      `}</style>
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <div className="brand-circle">V</div>
            <span className="brand-name">Vilora's</span>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Link href="/host/dashboard" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>Dashboard</Link>
            <UserButton />
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: 800, margin: "60px auto", padding: "0 24px" }}>
        <h1 style={{ fontSize: 40, fontWeight: 300, marginBottom: 12 }}>Select a <em style={{ color: "#c9a96e" }}>property</em></h1>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.4)", marginBottom: 40 }}>Choose a listing to manage its availability calendar and pricing.</p>
        
        {properties.length === 0 ? (
          <p style={{ fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.3)" }}>No properties found.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {properties.map(p => (
              <Link key={p.id} href={`/host/calendar/${p.id}`} className="card">
                <img src={p.image} alt={p.title} style={{ width: 80, height: 80, borderRadius: 12, objectFit: "cover" }} />
                <div>
                  <h3 style={{ fontSize: 22, fontWeight: 500, marginBottom: 4 }}>{p.title}</h3>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#c9a96e" }}>Manage calendar →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
