"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { convertLegacyPriceToINR, formatINR, formatMoney, readCurrencyPreference, readLanguagePreference, subscribeToPreferenceChanges, type CurrencyCode } from "@/lib/preferences";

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

const propertyTypes = ["Villa", "Apartment", "Cabin", "Penthouse", "Beach House", "Treehouse", "Castle", "Bungalow"];
const amenityOptions = ["Pool", "Beachfront", "WiFi", "Parking", "AC", "Kitchen", "Gym", "Hot tub", "Pet friendly", "Ocean view"];

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [properties, setProperties] = useState<Property[]>([]);
  const [filtered, setFiltered] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Search state
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [checkIn, setCheckIn] = useState(searchParams.get("checkIn") || "");
  const [checkOut, setCheckOut] = useState(searchParams.get("checkOut") || "");
  const [guests, setGuests] = useState(Number(searchParams.get("guests")) || 1);

  // Filter state
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(convertLegacyPriceToINR(2000));
  const [minRating, setMinRating] = useState(0);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("recommended");
  const [instantBook, setInstantBook] = useState(false);
  const [superhost, setSuperhost] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [language, setLanguage] = useState("English");
  const isHindi = language.toLowerCase().includes("hindi");

  useEffect(() => {
    fetchProperties();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [properties, location, minPrice, maxPrice, minRating, selectedTypes, sortBy, instantBook, superhost]);

  useEffect(() => {
    const syncPreferences = () => {
      setCurrency(readCurrencyPreference());
      setLanguage(readLanguagePreference());
    };
    syncPreferences();
    const unsubscribe = subscribeToPreferenceChanges(syncPreferences);
    return unsubscribe;
  }, []);

  const fetchProperties = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("properties").select("*");
    if (!error && data) {
      setProperties(data);
      setFiltered(data);
    }
    setLoading(false);
  };

  const applyFilters = () => {
    let result = [...properties];

    // Location filter
    if (location.trim()) {
      result = result.filter(p =>
        p.location.toLowerCase().includes(location.toLowerCase()) ||
        p.title.toLowerCase().includes(location.toLowerCase())
      );
    }

    // Price filter
    result = result.filter(p => {
      const priceINR = convertLegacyPriceToINR(p.price);
      return priceINR >= minPrice && priceINR <= maxPrice;
    });

    // Rating filter
    if (minRating > 0) {
      result = result.filter(p => p.rating >= minRating);
    }

    // Sort
    if (sortBy === "price_low") result.sort((a, b) => a.price - b.price);
    else if (sortBy === "price_high") result.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") result.sort((a, b) => b.rating - a.rating);
    else if (sortBy === "reviews") result.sort((a, b) => b.reviews - a.reviews);

    setFiltered(result);
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests > 1) params.set("guests", String(guests));
    router.push(`/search?${params.toString()}`);
    applyFilters();
  };

  const toggleWishlist = (id: number) => {
    setWishlist(prev => prev.includes(id) ? prev.filter(w => w !== id) : [...prev, id]);
  };

  const toggleType = (type: string) => {
    setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities(prev => prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]);
  };

  const clearFilters = () => {
    setMinPrice(0);
    setMaxPrice(convertLegacyPriceToINR(2000));
    setMinRating(0);
    setSelectedTypes([]);
    setSelectedAmenities([]);
    setSortBy("recommended");
    setInstantBook(false);
    setSuperhost(false);
  };

  const activeFilterCount = [
    minPrice > 0 || maxPrice < convertLegacyPriceToINR(2000),
    minRating > 0,
    selectedTypes.length > 0,
    selectedAmenities.length > 0,
    instantBook,
    superhost,
  ].filter(Boolean).length;

  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #c9a96e; border-radius: 2px; }
        .gold { background: linear-gradient(135deg, #c9a96e, #f0d898, #a07840); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

        /* NAV */
        .nav { background: rgba(8,8,8,0.98); border-bottom: 1px solid rgba(201,169,110,0.1); padding: 0 40px; position: sticky; top: 0; z-index: 200; }
        .nav-inner { max-width: 1440px; margin: 0 auto; display: flex; align-items: center; gap: 20px; height: 72px; }
        .brand { display: flex; align-items: center; gap: 8px; text-decoration: none; flex-shrink: 0; }
        .brand-circle { width: 32px; height: 32px; background: linear-gradient(135deg, #c9a96e, #a07840); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Cormorant Garamond', serif; font-size: 16px; font-style: italic; font-weight: 600; color: #080808; }
        .brand-name { font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 600; letter-spacing: 4px; text-transform: uppercase; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

        /* SEARCH BAR */
        .search-bar { flex: 1; display: flex; align-items: center; background: rgba(255,255,255,0.05); border: 1px solid rgba(201,169,110,0.15); border-radius: 50px; overflow: hidden; transition: all 0.3s; }
        .search-bar:focus-within { border-color: rgba(201,169,110,0.4); background: rgba(255,255,255,0.08); }
        .search-input { background: transparent; border: none; outline: none; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 13px; padding: 12px 20px; flex: 1; min-width: 0; }
        .search-input::placeholder { color: rgba(255,255,255,0.3); }
        .search-sep { width: 1px; height: 20px; background: rgba(201,169,110,0.15); flex-shrink: 0; }
        .search-date { background: transparent; border: none; outline: none; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 12px; padding: 12px 16px; width: 130px; cursor: pointer; flex-shrink: 0; }
        .search-btn { background: linear-gradient(135deg, #c9a96e, #a07840); border: none; border-radius: 50%; width: 40px; height: 40px; margin: 5px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; transition: transform 0.2s; }
        .search-btn:hover { transform: scale(1.05); }

        /* FILTER BAR */
        .filter-bar { background: #0a0a0a; border-bottom: 1px solid rgba(255,255,255,0.05); padding: 14px 40px; display: flex; align-items: center; gap: 10px; overflow-x: auto; scrollbar-width: none; }
        .filter-bar::-webkit-scrollbar { display: none; }
        .filter-chip { display: flex; align-items: center; gap: 6px; padding: 8px 16px; border: 1px solid rgba(255,255,255,0.08); border-radius: 30px; background: transparent; color: rgba(255,255,255,0.5); font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; white-space: nowrap; transition: all 0.2s; flex-shrink: 0; }
        .filter-chip:hover { border-color: rgba(201,169,110,0.3); color: rgba(255,255,255,0.8); }
        .filter-chip.active { background: rgba(201,169,110,0.1); border-color: rgba(201,169,110,0.4); color: #c9a96e; }
        .filter-btn-main { display: flex; align-items: center; gap: 8px; padding: 8px 18px; border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; background: transparent; color: rgba(255,255,255,0.6); font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; white-space: nowrap; transition: all 0.2s; flex-shrink: 0; position: relative; }
        .filter-btn-main:hover { border-color: rgba(201,169,110,0.3); color: #c9a96e; }
        .filter-btn-main.active { border-color: #c9a96e; color: #c9a96e; background: rgba(201,169,110,0.06); }
        .filter-badge { position: absolute; top: -6px; right: -6px; background: #c9a96e; color: #080808; width: 18px; height: 18px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; }

        /* SORT */
        .sort-select { background: transparent; border: 1px solid rgba(255,255,255,0.08); border-radius: 30px; color: rgba(255,255,255,0.5); font-family: 'DM Sans', sans-serif; font-size: 12px; padding: 8px 14px; cursor: pointer; outline: none; appearance: none; margin-left: auto; flex-shrink: 0; }

        /* FILTER PANEL */
        .filter-panel { position: fixed; top: 0; right: 0; bottom: 0; width: 380px; background: #0d0d0d; border-left: 1px solid rgba(201,169,110,0.12); z-index: 300; overflow-y: auto; transform: translateX(100%); transition: transform 0.35s ease; padding: 28px; }
        .filter-panel.open { transform: translateX(0); }
        .filter-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 299; display: none; }
        .filter-overlay.open { display: block; }
        .filter-section { margin-bottom: 28px; padding-bottom: 28px; border-bottom: 1px solid rgba(255,255,255,0.05); }
        .filter-title { font-family: 'DM Sans', sans-serif; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #c9a96e; margin-bottom: 16px; }
        .price-range { display: flex; gap: 12px; }
        .price-input { background: #151515; border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 10px 14px; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 13px; width: 100%; outline: none; }
        .price-input:focus { border-color: rgba(201,169,110,0.3); }
        .type-chips { display: flex; flex-wrap: wrap; gap: 8px; }
        .type-chip { padding: 8px 14px; border: 1px solid rgba(255,255,255,0.08); border-radius: 30px; background: transparent; color: rgba(255,255,255,0.4); font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; transition: all 0.2s; }
        .type-chip.selected { background: rgba(201,169,110,0.1); border-color: rgba(201,169,110,0.4); color: #c9a96e; }
        .rating-options { display: flex; gap: 8px; }
        .rating-opt { padding: 8px 16px; border: 1px solid rgba(255,255,255,0.08); border-radius: 30px; background: transparent; color: rgba(255,255,255,0.4); font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; transition: all 0.2s; }
        .rating-opt.selected { background: rgba(201,169,110,0.1); border-color: rgba(201,169,110,0.4); color: #c9a96e; }
        .toggle-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; }
        .toggle-label { font-family: 'DM Sans', sans-serif; font-size: 14px; color: rgba(255,255,255,0.7); }
        .toggle-sub { font-family: 'DM Sans', sans-serif; font-size: 11px; color: rgba(255,255,255,0.3); margin-top: 2px; }
        .toggle { width: 44px; height: 24px; border-radius: 12px; cursor: pointer; position: relative; border: none; flex-shrink: 0; transition: background 0.2s; }
        .toggle-dot { width: 18px; height: 18px; border-radius: 50%; background: #fff; position: absolute; top: 3px; transition: left 0.2s; }
        .btn-apply { width: 100%; background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; border-radius: 12px; padding: 14px; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; letter-spacing: 0.5px; margin-top: 8px; }
        .btn-clear { width: 100%; background: transparent; color: rgba(255,255,255,0.4); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 12px; font-family: 'DM Sans', sans-serif; font-size: 14px; cursor: pointer; margin-bottom: 12px; }

        /* RESULTS */
        .results-wrap { max-width: 1440px; margin: 0 auto; padding: 28px 40px 80px; }
        .results-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
        .results-count { font-family: 'DM Sans', sans-serif; font-size: 13px; color: rgba(255,255,255,0.4); }
        .view-toggle { display: flex; gap: 4px; }
        .view-btn { background: transparent; border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 7px 10px; cursor: pointer; color: rgba(255,255,255,0.3); font-size: 16px; transition: all 0.2s; }
        .view-btn.active { border-color: rgba(201,169,110,0.3); color: #c9a96e; background: rgba(201,169,110,0.06); }

        /* PROPERTY GRID */
        .grid-4 { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
        .grid-list { display: flex; flex-direction: column; gap: 16px; }

        /* PROPERTY CARD - GRID */
        .prop-card { border-radius: 18px; overflow: hidden; background: #0d0d0d; border: 1px solid rgba(255,255,255,0.05); transition: all 0.4s ease; cursor: pointer; }
        .prop-card:hover { transform: translateY(-6px); border-color: rgba(201,169,110,0.2); box-shadow: 0 24px 48px rgba(0,0,0,0.4); }
        .prop-img-wrap { position: relative; overflow: hidden; height: 240px; }
        .prop-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease; display: block; }
        .prop-card:hover .prop-img { transform: scale(1.08); }
        .prop-overlay { position: absolute; inset: 0; background: linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.7) 100%); pointer-events: none; }
        .prop-location-tag { position: absolute; bottom: 12px; left: 12px; font-family: 'DM Sans', sans-serif; font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; color: rgba(255,255,255,0.7); }
        .heart-btn { position: absolute; top: 12px; right: 12px; background: rgba(8,8,8,0.6); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.1); border-radius: 50%; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 14px; z-index: 2; transition: all 0.2s; }
        .heart-btn:hover { border-color: #c9a96e; }
        .badge { position: absolute; top: 12px; left: 12px; background: rgba(201,169,110,0.9); color: #080808; font-size: 9px; font-weight: 700; padding: 3px 10px; border-radius: 20px; font-family: 'DM Sans', sans-serif; letter-spacing: 1px; text-transform: uppercase; z-index: 2; }
        .prop-info { padding: 16px 18px 18px; }
        .prop-title { font-family: 'Cormorant Garamond', serif; font-size: 18px; font-weight: 500; margin-bottom: 4px; line-height: 1.2; }
        .prop-meta { font-family: 'DM Sans', sans-serif; font-size: 11px; color: rgba(255,255,255,0.28); margin-bottom: 10px; }
        .prop-price { font-family: 'Cormorant Garamond', serif; font-size: 22px; font-weight: 500; }
        .prop-rating { display: flex; align-items: center; gap: 4px; font-family: 'DM Sans', sans-serif; font-size: 12px; color: rgba(255,255,255,0.5); }

        /* PROPERTY CARD - LIST */
        .prop-card-list { border-radius: 18px; overflow: hidden; background: #0d0d0d; border: 1px solid rgba(255,255,255,0.05); transition: all 0.3s; display: flex; cursor: pointer; }
        .prop-card-list:hover { border-color: rgba(201,169,110,0.2); box-shadow: 0 8px 32px rgba(0,0,0,0.3); }
        .prop-img-list { width: 260px; height: 180px; object-fit: cover; flex-shrink: 0; }
        .prop-info-list { padding: 20px 24px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; }

        /* SKELETON */
        .skeleton { background: linear-gradient(90deg, #151515 25%, #1e1e1e 50%, #151515 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 18px; height: 320px; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

        /* EMPTY */
        .empty { text-align: center; padding: 100px 20px; }
        .empty-icon { font-size: 52px; margin-bottom: 20px; }
        .empty-title { font-family: 'Cormorant Garamond', serif; font-size: 32px; margin-bottom: 8px; }
        .empty-sub { font-family: 'DM Sans', sans-serif; font-size: 14px; color: rgba(255,255,255,0.35); }

        /* RANGE SLIDER */
        .range-slider { width: 100%; accent-color: #c9a96e; }

        @media (max-width: 768px) {
          .nav-inner { gap: 12px; }
          .search-date { display: none; }
          .results-wrap { padding: 20px; }
          .filter-bar { padding: 12px 20px; }
          .grid-4 { grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }
          .filter-panel { width: 100%; }
          .prop-card-list { flex-direction: column; }
          .prop-img-list { width: 100%; height: 200px; }
        }
      `}</style>

      {/* NAVBAR */}
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <div className="brand-circle">V</div>
            <span className="brand-name">Vilora's</span>
          </Link>

          {/* Search bar */}
          <div className="search-bar">
            <input className="search-input" type="text" placeholder="Search destinations, properties..." value={location} onChange={e => setLocation(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSearch()} />
            <div className="search-sep" />
            <input className="search-date" type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} placeholder="Check in" />
            <div className="search-sep" />
            <input className="search-date" type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} />
            <div className="search-sep" />
            <select value={guests} onChange={e => setGuests(Number(e.target.value))} style={{ background: "transparent", border: "none", outline: "none", color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif", fontSize: 12, padding: "12px 16px", cursor: "pointer", width: 90, flexShrink: 0 }}>
              {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n} style={{ background: "#111" }}>{n} guest{n > 1 ? "s" : ""}</option>)}
            </select>
            <button className="search-btn" onClick={handleSearch}>🔍</button>
          </div>
        </div>
      </nav>

      {/* FILTER BAR */}
      <div className="filter-bar">
        <button className={`filter-btn-main ${showFilters ? "active" : ""}`} onClick={() => setShowFilters(!showFilters)}>
          ⚙️ Filters
          {activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
        </button>

        {/* Quick filters */}
        {[
          { label: "Superhost", key: "superhost" },
          { label: "Instant Book", key: "instant" },
        ].map(f => (
          <button key={f.label} className={`filter-chip ${(f.key === "superhost" ? superhost : instantBook) ? "active" : ""}`}
            onClick={() => f.key === "superhost" ? setSuperhost(!superhost) : setInstantBook(!instantBook)}>
            {f.label}
          </button>
        ))}

        {/* Price quick filters */}
        {[
          { label: `Under ${formatINR(convertLegacyPriceToINR(200))}`, min: 0, max: convertLegacyPriceToINR(200) },
          { label: `${formatINR(convertLegacyPriceToINR(200))}-${formatINR(convertLegacyPriceToINR(500))}`, min: convertLegacyPriceToINR(200), max: convertLegacyPriceToINR(500) },
          { label: `${formatINR(convertLegacyPriceToINR(500))}+`, min: convertLegacyPriceToINR(500), max: convertLegacyPriceToINR(2000) },
        ].map(p => (
          <button key={p.label} className={`filter-chip ${minPrice === p.min && maxPrice === p.max ? "active" : ""}`}
            onClick={() => { setMinPrice(p.min); setMaxPrice(p.max); }}>
            {p.label}
          </button>
        ))}

        {/* Rating quick filters */}
        {[4.5, 4.8, 4.9].map(r => (
          <button key={r} className={`filter-chip ${minRating === r ? "active" : ""}`}
            onClick={() => setMinRating(minRating === r ? 0 : r)}>
            ★ {r}+
          </button>
        ))}

        {/* Property type quick filters */}
        {["Villa", "Apartment", "Cabin"].map(t => (
          <button key={t} className={`filter-chip ${selectedTypes.includes(t) ? "active" : ""}`}
            onClick={() => toggleType(t)}>
            {t}
          </button>
        ))}

        {/* Sort */}
        <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="recommended" style={{ background: "#111" }}>Recommended</option>
          <option value="price_low" style={{ background: "#111" }}>Price: Low to High</option>
          <option value="price_high" style={{ background: "#111" }}>Price: High to Low</option>
          <option value="rating" style={{ background: "#111" }}>Top Rated</option>
          <option value="reviews" style={{ background: "#111" }}>Most Reviewed</option>
        </select>
      </div>

      {/* FILTER PANEL OVERLAY */}
      <div className={`filter-overlay ${showFilters ? "open" : ""}`} onClick={() => setShowFilters(false)} />

      {/* FILTER PANEL */}
      <div className={`filter-panel ${showFilters ? "open" : ""}`}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 400 }}>Filters</h2>
          <button onClick={() => setShowFilters(false)} style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "rgba(255,255,255,0.5)", borderRadius: "50%", width: 34, height: 34, cursor: "pointer", fontSize: 18 }}>✕</button>
        </div>

        {/* Price Range */}
        <div className="filter-section">
          <div className="filter-title">Price per night</div>
          <div className="price-range">
            <div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: "rgba(255,255,255,0.3)", marginBottom: 6, letterSpacing: 1 }}>MIN</div>
              <input className="price-input" type="number" value={minPrice} onChange={e => setMinPrice(Number(e.target.value))} placeholder="₹0" min={0} max={maxPrice} />
            </div>
            <div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: "rgba(255,255,255,0.3)", marginBottom: 6, letterSpacing: 1 }}>MAX</div>
              <input className="price-input" type="number" value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))} placeholder="₹1,66,000" min={minPrice} max={convertLegacyPriceToINR(10000)} />
            </div>
          </div>
          <input type="range" className="range-slider" min={0} max={convertLegacyPriceToINR(2000)} value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))} style={{ marginTop: 14, width: "100%" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 4 }}>
            <span>₹0</span><span style={{ color: "#c9a96e" }}>{formatINR(maxPrice)}</span><span>{formatINR(convertLegacyPriceToINR(2000))}+</span>
          </div>
        </div>

        {/* Property Type */}
        <div className="filter-section">
          <div className="filter-title">Property type</div>
          <div className="type-chips">
            {propertyTypes.map(t => (
              <button key={t} className={`type-chip ${selectedTypes.includes(t) ? "selected" : ""}`} onClick={() => toggleType(t)}>{t}</button>
            ))}
          </div>
        </div>

        {/* Rating */}
        <div className="filter-section">
          <div className="filter-title">Minimum rating</div>
          <div className="rating-options">
            {[4.0, 4.5, 4.8, 4.9].map(r => (
              <button key={r} className={`rating-opt ${minRating === r ? "selected" : ""}`} onClick={() => setMinRating(minRating === r ? 0 : r)}>★ {r}+</button>
            ))}
          </div>
        </div>

        {/* Amenities */}
        <div className="filter-section">
          <div className="filter-title">Amenities</div>
          <div className="type-chips">
            {amenityOptions.map(a => (
              <button key={a} className={`type-chip ${selectedAmenities.includes(a) ? "selected" : ""}`} onClick={() => toggleAmenity(a)}>{a}</button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="filter-section">
          <div className="filter-title">Special features</div>
          {[
            { label: "Superhost only", sub: "Stay with experienced hosts", val: superhost, set: setSuperhost },
            { label: "Instant Book", sub: "Book without waiting for approval", val: instantBook, set: setInstantBook },
          ].map(t => (
            <div key={t.label} className="toggle-row">
              <div>
                <div className="toggle-label">{t.label}</div>
                <div className="toggle-sub">{t.sub}</div>
              </div>
              <button className="toggle" onClick={() => t.set(!t.val)} style={{ background: t.val ? "linear-gradient(135deg, #c9a96e, #a07840)" : "rgba(255,255,255,0.1)" }}>
                <div className="toggle-dot" style={{ left: t.val ? "calc(100% - 21px)" : 3 }} />
              </button>
            </div>
          ))}
        </div>

        <button className="btn-clear" onClick={clearFilters}>Clear all filters</button>
        <button className="btn-apply" onClick={() => { applyFilters(); setShowFilters(false); }}>
          Show {filtered.length} results
        </button>
      </div>

      {/* RESULTS */}
      <div className="results-wrap">
        <div className="results-header">
          <div>
            {location && <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 300, marginBottom: 4 }}>Results for "<em style={{ color: "#c9a96e" }}>{location}</em>"</h2>}
            <p className="results-count">
              {loading ? "Searching..." : `${filtered.length} ${filtered.length === 1 ? "property" : "properties"} found`}
              {activeFilterCount > 0 && ` · ${activeFilterCount} filter${activeFilterCount > 1 ? "s" : ""} applied`}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 30, padding: "6px 14px", color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif", fontSize: 12, cursor: "pointer" }}>
                Clear filters ✕
              </button>
            )}
            <div className="view-toggle">
              <button className={`view-btn ${viewMode === "grid" ? "active" : ""}`} onClick={() => setViewMode("grid")}>⊞</button>
              <button className={`view-btn ${viewMode === "list" ? "active" : ""}`} onClick={() => setViewMode("list")}>☰</button>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid-4">
            {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="skeleton" />)}
          </div>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div className="empty">
            <div className="empty-icon">🔍</div>
            <div className="empty-title">No properties found</div>
            <div className="empty-sub" style={{ marginBottom: 20 }}>Try adjusting your search or filters</div>
            <button onClick={clearFilters} style={{ background: "linear-gradient(135deg, #c9a96e, #a07840)", color: "#080808", border: "none", borderRadius: 40, padding: "12px 28px", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              Clear all filters
            </button>
          </div>
        )}

        {/* Grid view */}
        {!loading && filtered.length > 0 && viewMode === "grid" && (
          <div className="grid-4">
            {filtered.map((p, i) => (
              <Link key={p.id} href={`/property/${p.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                <div className="prop-card">
                  <div className="prop-img-wrap">
                    {i < 3 && <div className="badge">{i === 0 ? "Top Pick" : i === 1 ? "Superhost" : "New"}</div>}
                    <button className="heart-btn" onClick={e => { e.preventDefault(); toggleWishlist(p.id); }}>
                      {wishlist.includes(p.id) ? "❤️" : "🤍"}
                    </button>
                    <img src={p.image} alt={p.title} className="prop-img" />
                    <div className="prop-overlay" />
                    <div className="prop-location-tag">{p.location}</div>
                  </div>
                  <div className="prop-info">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                      <h4 className="prop-title" style={{ flex: 1, marginRight: 8 }}>{p.title}</h4>
                      <div className="prop-rating" style={{ flexShrink: 0 }}>
                        <span style={{ color: "#c9a96e" }}>★</span>
                        <span>{p.rating}</span>
                      </div>
                    </div>
                    <p className="prop-meta">{p.reviews} {isHindi ? "समीक्षाएँ" : "reviews"} · {isHindi ? "पूरा विला" : "Entire villa"}</p>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <span className="prop-price gold">{formatMoney(convertLegacyPriceToINR(p.price, currency), currency)}<span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)", WebkitTextFillColor: "rgba(255,255,255,0.3)" }}>{isHindi ? "/रात" : "/night"}</span></span>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.2)" }}>{isHindi ? "लगभग" : "est."} {formatMoney(convertLegacyPriceToINR(p.price * 5, currency), currency)}/5 {isHindi ? "रातें" : "nights"}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* List view */}
        {!loading && filtered.length > 0 && viewMode === "list" && (
          <div className="grid-list">
            {filtered.map((p, i) => (
              <Link key={p.id} href={`/property/${p.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                <div className="prop-card-list">
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    <img src={p.image} alt={p.title} className="prop-img-list" />
                    <button className="heart-btn" style={{ position: "absolute", top: 12, right: 12 }} onClick={e => { e.preventDefault(); toggleWishlist(p.id); }}>
                      {wishlist.includes(p.id) ? "❤️" : "🤍"}
                    </button>
                  </div>
                  <div className="prop-info-list">
                    <div>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 6, letterSpacing: 1, textTransform: "uppercase" }}>{p.location}</p>
                      <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 400, marginBottom: 6 }}>{p.title}</h3>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.35)", lineHeight: 1.6, marginBottom: 16 }}>{p.description?.slice(0, 120)}...</p>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 500, background: "linear-gradient(135deg, #c9a96e, #f0d898)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{formatMoney(convertLegacyPriceToINR(p.price, currency), currency)}</span>
                        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.3)" }}> {isHindi ? "/रात" : "/night"}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>
                        <span style={{ color: "#c9a96e" }}>★</span>
                        <span style={{ color: "rgba(255,255,255,0.6)" }}>{p.rating}</span>
                        <span style={{ color: "rgba(255,255,255,0.25)" }}>·</span>
                        <span style={{ color: "rgba(255,255,255,0.35)" }}>{p.reviews} {isHindi ? "समीक्षाएँ" : "reviews"}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div style={{ background: "#080808", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#c9a96e", letterSpacing: 2 }}>Searching...</div>
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
