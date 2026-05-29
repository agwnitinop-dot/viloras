"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { convertINRToLegacyPrice, convertLegacyPriceToINR } from "@/lib/preferences";

export default function EditListing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    price: "",
    guests: 2,
    bedrooms: 1,
    beds: 1,
    baths: 1,
  });

  useEffect(() => {
    async function fetchListing() {
      setLoading(true);
      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id)
        .single();
      if (data) {
        setForm({
          title: data.title || "",
          description: data.description || "",
          location: data.location || "",
          price: data.price ? String(convertLegacyPriceToINR(data.price)) : "",
          guests: data.guests || 2,
          bedrooms: data.bedrooms || 1,
          beds: data.beds || 1,
          baths: data.baths || 1,
        });
      }
      setLoading(false);
    }
    fetchListing();
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("properties")
      .update({
        title: form.title,
        description: form.description,
        location: form.location,
        price: convertINRToLegacyPrice(parseInt(form.price) || 0),
        guests: form.guests,
        bedrooms: form.bedrooms,
        beds: form.beds,
        baths: form.baths,
      })
      .eq("id", id);

    setSaving(false);
    if (!error) router.push("/host/dashboard");
    else alert("Error saving: " + error.message);
  };

  const update = (key: string, val: any) =>
    setForm(prev => ({ ...prev, [key]: val }));

  if (loading) return (
    <div style={{ background: "#080808", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#c9a96e", fontFamily: "'DM Sans', sans-serif" }}>
      Loading...
    </div>
  );

  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,400&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .input-label { font-family: 'DM Sans', sans-serif; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: rgba(201,169,110,0.6); margin-bottom: 8px; display: block; }
        .input-field { width: 100%; background: #0d0d0d; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 14px 18px; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 14px; outline: none; transition: border-color 0.2s; margin-bottom: 20px; }
        .input-field:focus { border-color: rgba(201,169,110,0.4); }
        textarea.input-field { min-height: 120px; resize: vertical; }
        .counter-wrap { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); }
        .counter-btn { width: 36px; height: 36px; border-radius: 50%; border: 1px solid rgba(201,169,110,0.3); background: transparent; color: #c9a96e; font-size: 18px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
        .counter-btn:hover { background: rgba(201,169,110,0.1); }
        .btn-gold { background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; border-radius: 12px; padding: 14px 32px; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.3s; }
        .btn-gold:hover { opacity: 0.9; transform: translateY(-1px); }
        .btn-outline { background: transparent; color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 14px 32px; font-family: 'DM Sans', sans-serif; font-size: 14px; cursor: pointer; }
      `}</style>

      {/* Nav */}
      <nav style={{ background: "rgba(8,8,8,0.98)", borderBottom: "1px solid rgba(201,169,110,0.1)", padding: "0 48px", height: 72, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, background: "linear-gradient(135deg, #c9a96e, #a07840)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontStyle: "italic", fontWeight: 600, color: "#080808" }}>V</div>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: 5, textTransform: "uppercase", background: "linear-gradient(135deg, #c9a96e, #f0d898)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Vilora's</span>
        </div>
        <Link href="/host/dashboard" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>← Back to Dashboard</Link>
      </nav>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "48px 24px 100px" }}>
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", color: "#c9a96e", display: "block", marginBottom: 8 }}>Edit Listing</span>
        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, marginBottom: 40 }}>
          Update your <em style={{ color: "#c9a96e" }}>property</em>
        </h1>

        {/* Title */}
        <label className="input-label">Property Title</label>
        <input className="input-field" type="text" value={form.title} onChange={e => update("title", e.target.value)} placeholder="e.g. Luxury Beachfront Villa" />

        {/* Description */}
        <label className="input-label">Description</label>
        <textarea className="input-field" value={form.description} onChange={e => update("description", e.target.value)} placeholder="Describe your property..." />

        {/* Location */}
        <label className="input-label">Location</label>
        <input className="input-field" type="text" value={form.location} onChange={e => update("location", e.target.value)} placeholder="e.g. Mumbai, India" />

        {/* Price */}
        <label className="input-label">Price per night (INR)</label>
        <input className="input-field" type="number" value={form.price} onChange={e => update("price", e.target.value)} placeholder="e.g. 15000" />

        {/* Counters */}
        <div style={{ background: "#0d0d0d", border: "1px solid rgba(201,169,110,0.1)", borderRadius: 14, marginBottom: 28 }}>
          {[
            { key: "guests", label: "Max Guests", min: 1, max: 20 },
            { key: "bedrooms", label: "Bedrooms", min: 0, max: 20 },
            { key: "beds", label: "Beds", min: 1, max: 30 },
            { key: "baths", label: "Bathrooms", min: 1, max: 15 },
          ].map(c => (
            <div key={c.key} className="counter-wrap">
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.7)" }}>{c.label}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <button className="counter-btn" disabled={(form as any)[c.key] <= c.min} onClick={() => update(c.key, (form as any)[c.key] - 1)}>−</button>
                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, minWidth: 24, textAlign: "center" }}>{(form as any)[c.key]}</span>
                <button className="counter-btn" disabled={(form as any)[c.key] >= c.max} onClick={() => update(c.key, (form as any)[c.key] + 1)}>+</button>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 12 }}>
          <button className="btn-gold" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "💾 Save Changes"}
          </button>
          <Link href="/host/dashboard">
            <button className="btn-outline">Cancel</button>
          </Link>
        </div>
      </div>
    </main>
  );
}
