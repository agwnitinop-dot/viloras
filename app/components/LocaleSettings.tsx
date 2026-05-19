"use client";

import { useEffect, useState } from "react";

const languageOptions = [
  "English (India)",
  "English (United States)",
  "हिन्दी (भारत)",
  "मराठी (भारत)",
  "ಕನ್ನಡ (ಭಾರತ)",
  "Deutsch (Deutschland)",
  "Français (France)",
  "Español (España)",
];

const currencyOptions = [
  "INR - Indian Rupee",
  "USD - US Dollar",
  "EUR - Euro",
  "GBP - Pound Sterling",
  "AED - UAE Dirham",
  "JPY - Japanese Yen",
  "CAD - Canadian Dollar",
  "AUD - Australian Dollar",
];

export default function LocaleSettings() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"language" | "currency">("language");
  const [language, setLanguage] = useState(() =>
    typeof window !== "undefined"
      ? window.localStorage.getItem("viloras_language") || "English (India)"
      : "English (India)"
  );
  const [currency, setCurrency] = useState(() =>
    typeof window !== "undefined"
      ? window.localStorage.getItem("viloras_currency") || "INR - Indian Rupee"
      : "INR - Indian Rupee"
  );

  useEffect(() => {
    window.localStorage.setItem("viloras_language", language);
    window.localStorage.setItem("viloras_currency", currency);
    window.dispatchEvent(new CustomEvent("viloras:locale-changed", { detail: { language, currency } }));
  }, [language, currency]);

  useEffect(() => {
    const openHandler = (event: Event) => {
      const detail = (event as CustomEvent<{ tab?: "language" | "currency" }>).detail;
      setTab(detail?.tab === "currency" ? "currency" : "language");
      setOpen(true);
    };
    window.addEventListener("viloras:open-locale", openHandler as EventListener);
    return () => window.removeEventListener("viloras:open-locale", openHandler as EventListener);
  }, []);

  return (
    <>
      <button
        onClick={() => {
          setTab("language");
          setOpen(true);
        }}
        style={{
          position: "fixed",
          right: 20,
          bottom: 20,
          zIndex: 400,
          borderRadius: 999,
          border: "1px solid rgba(201,169,110,0.35)",
          background: "rgba(10,10,10,0.86)",
          color: "#e6d2a3",
          padding: "10px 14px",
          fontSize: 12,
          fontFamily: "DM Sans, sans-serif",
          backdropFilter: "blur(8px)",
          cursor: "pointer",
        }}
      >
        🌐 {language.split(" (")[0]} · {currency.split(" - ")[0]}
      </button>

      {open && (
        <div
          onClick={(e) => e.currentTarget === e.target && setOpen(false)}
          style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.62)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
        >
          <div style={{ width: "min(1060px, 100%)", maxHeight: "90vh", overflow: "auto", borderRadius: 26, background: "#f8f8f8", color: "#222", padding: "28px 30px" }}>
            <button onClick={() => setOpen(false)} style={{ border: "none", background: "transparent", fontSize: 28, cursor: "pointer", marginBottom: 12 }}>×</button>
            <div style={{ display: "flex", gap: 30, borderBottom: "1px solid rgba(0,0,0,0.12)", marginBottom: 24 }}>
              <button onClick={() => setTab("language")} style={{ background: "transparent", border: "none", borderBottom: tab === "language" ? "3px solid #111" : "3px solid transparent", padding: "8px 0 14px", fontSize: 18, color: tab === "language" ? "#111" : "rgba(0,0,0,0.6)", cursor: "pointer" }}>Language and region</button>
              <button onClick={() => setTab("currency")} style={{ background: "transparent", border: "none", borderBottom: tab === "currency" ? "3px solid #111" : "3px solid transparent", padding: "8px 0 14px", fontSize: 18, color: tab === "currency" ? "#111" : "rgba(0,0,0,0.6)", cursor: "pointer" }}>Currency</button>
            </div>

            {tab === "language" ? (
              <div>
                <h3 style={{ fontSize: 34, marginBottom: 24 }}>Choose a language and region</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(140px, 1fr))", gap: 12 }}>
                  {languageOptions.map((item) => (
                    <button key={item} onClick={() => setLanguage(item)} style={{ textAlign: "left", background: "#fff", border: language === item ? "1px solid #111" : "1px solid rgba(0,0,0,0.15)", borderRadius: 12, padding: "14px", cursor: "pointer" }}>
                      <div style={{ fontSize: 22, marginBottom: 4 }}>{item.split(" (")[0]}</div>
                      <div style={{ fontSize: 14, opacity: 0.6 }}>{item.includes("(") ? item.split("(")[1].replace(")", "") : ""}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <h3 style={{ fontSize: 34, marginBottom: 24 }}>Choose a currency</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(140px, 1fr))", gap: 12 }}>
                  {currencyOptions.map((item) => (
                    <button key={item} onClick={() => setCurrency(item)} style={{ textAlign: "left", background: "#fff", border: currency === item ? "1px solid #111" : "1px solid rgba(0,0,0,0.15)", borderRadius: 12, padding: "14px", cursor: "pointer" }}>
                      <div style={{ fontSize: 20, marginBottom: 4 }}>{item.split(" - ")[0]}</div>
                      <div style={{ fontSize: 14, opacity: 0.6 }}>{item.split(" - ")[1]}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
