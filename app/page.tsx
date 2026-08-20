"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth, useUser, SignInButton, SignUpButton, UserButton, SignOutButton } from "@clerk/nextjs";
import { convertLegacyPriceToINR, formatINR } from "@/lib/preferences";

const categories = [
  { icon: "🏖️", label: "Beachfront" },
  { icon: "⛰️", label: "Mountain" },
  { icon: "🌆", label: "City" },
  { icon: "🌴", label: "Tropical" },
  { icon: "🏡", label: "Countryside" },
  { icon: "🏊", label: "Pool" },
  { icon: "🌊", label: "Lakefront" },
  { icon: "⛷️", label: "Ski-in/out" },
  { icon: "🏕️", label: "Cabins" },
  { icon: "🌇", label: "Rooftop" },
];

const heroSlides = [
  { img: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=1800&q=90", tag: "Island Escapes", location: "Maldives" },
  { img: "https://images.unsplash.com/photo-1602343168117-bb8ffe3e2e9f?w=1800&q=90", tag: "Cliffside Villas", location: "Santorini" },
  { img: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1800&q=90", tag: "Jungle Retreats", location: "Bali" },
  { img: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1800&q=90", tag: "Coastal Dreams", location: "Amalfi" },
];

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

const footerColumns = [
  {
    title: "Discover",
    links: [
      { label: "Luxury Villas", href: "/search?category=villa" },
      { label: "Beachfront Stays", href: "/search?category=beachfront" },
      { label: "Mountain Retreats", href: "/search?category=mountain" },
      { label: "City Penthouses", href: "/search?category=city" },
      { label: "Unique Stays", href: "/search" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Support", href: "/support" },
      { label: "Help Centre", href: "/help" },
      { label: "Safety Info", href: "/safety" },
      { label: "Cancellation Policy", href: "/terms#cancellation" },
      { label: "Accessibility", href: "/accessibility" },
      { label: "📧 stays@viloras.in", href: "mailto:stays@viloras.in" },
    ],
  },
  {
    title: "Hosting",
    links: [
      { label: "Start Hosting", href: "/host/create-listing" },
      { label: "Host Resources", href: "/host/dashboard" },
      { label: "Community", href: "/community" },
      { label: "Responsible Hosting", href: "/terms#hosting" },
    ],
  },
  {
    title: "Vilora's",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Newsroom", href: "/newsroom" },
      { label: "Careers", href: "/careers" },
      { label: "Investors", href: "/investors" },
      { label: "Gift Cards", href: "/gift-cards" },
    ],
  },
];

export default function Home() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [activeCategory, setActiveCategory] = useState("Beachfront");
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroIndex, setHeroIndex] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [currency, setCurrency] = useState("INR");
  const [language, setLanguage] = useState("English");
  const [hostPropertyCount, setHostPropertyCount] = useState<number | null>(null);
  const [showFooterLang, setShowFooterLang] = useState(false);
  const [showFooterCurrency, setShowFooterCurrency] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu on ESC press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Disable background scrolling when drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    async function fetchProperties() {
      setLoading(true);
      const { data, error } = await supabase.from("properties").select("*").order("id");
      if (!error) setProperties(data || []);
      setLoading(false);
    }
    fetchProperties();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setHeroIndex(i => (i + 1) % heroSlides.length), 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Check if signed-in user is a host
  useEffect(() => {
    if (!isSignedIn || !user?.id) {
      setHostPropertyCount(null);
      return;
    }
    async function checkHostStatus() {
      const { count } = await supabase
        .from("properties")
        .select("id", { count: "exact", head: true })
        .eq("host_id", user!.id);
      setHostPropertyCount(count ?? 0);
    }
    checkHostStatus();
  }, [isSignedIn, user?.id]);

  const toggleWishlist = (id: number) => {
    setWishlist(prev => prev.includes(id) ? prev.filter(w => w !== id) : [...prev, id]);
  };

  const filtered = properties.filter(p =>
    p.location.toLowerCase().includes(search.toLowerCase()) ||
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  function formatPrice(price: number) {
    return formatINR(convertLegacyPriceToINR(price));
  }

  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0a0a0a; }
        ::-webkit-scrollbar-thumb { background: #c9a96e; border-radius: 2px; }
        .v-logo { font-family: 'Cormorant Garamond', serif; font-size: 28px; font-weight: 600; font-style: italic; background: linear-gradient(135deg, #c9a96e 0%, #f0d898 50%, #a07840 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; letter-spacing: -1px; }
        .brand-name { font-family: 'DM Sans', sans-serif; font-size: 15px; font-weight: 600; letter-spacing: 6px; text-transform: uppercase; background: linear-gradient(135deg, #c9a96e, #f0d898, #a07840); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .nav-wrap { position: fixed; top: 0; left: 0; right: 0; z-index: 200; transition: all 0.5s ease; padding: 0 56px; }
        .nav-wrap.scrolled { background: rgba(8,8,8,0.95); backdrop-filter: blur(24px); border-bottom: 1px solid rgba(201,169,110,0.12); }
        .nav-inner { max-width: 1440px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 80px; }
        .nav-links { display: flex; align-items: center; gap: 36px; }
        .nav-link { color: rgba(255,255,255,0.6); text-decoration: none; font-family: 'DM Sans', sans-serif; font-size: 13px; letter-spacing: 0.5px; transition: color 0.2s; cursor: pointer; background: none; border: none; }
        .nav-link:hover { color: #c9a96e; }
        .nav-actions { display: flex; align-items: center; gap: 12px; }
        .mobile-search-link { display: none; align-items: center; justify-content: center; width: 38px; height: 38px; border: 1px solid rgba(201,169,110,0.25); border-radius: 50%; color: #c9a96e; text-decoration: none; font-size: 15px; }
        .btn-gold { background: linear-gradient(135deg, #c9a96e 0%, #a07840 100%); color: #080808; border: none; border-radius: 40px; padding: 10px 24px; font-size: 12px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; letter-spacing: 1px; text-transform: uppercase; transition: all 0.3s; }
        .btn-gold:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(201,169,110,0.4); }
        .btn-outline { background: transparent; color: rgba(255,255,255,0.7); border: 1px solid rgba(255,255,255,0.15); border-radius: 40px; padding: 10px 24px; font-size: 12px; cursor: pointer; font-family: 'DM Sans', sans-serif; letter-spacing: 1px; text-transform: uppercase; transition: all 0.3s; }
        .btn-outline:hover { border-color: #c9a96e; color: #c9a96e; }
        .hero { position: relative; height: 100vh; min-height: 720px; overflow: hidden; }
        .hero-slide { position: absolute; inset: 0; transition: opacity 2s ease; }
        .hero-slide.active { opacity: 1; }
        .hero-slide.inactive { opacity: 0; }
        .hero-img { width: 100%; height: 100%; object-fit: cover; }
        .hero-overlay { position: absolute; inset: 0; background: linear-gradient(160deg, rgba(8,8,8,0.3) 0%, rgba(8,8,8,0.85) 100%); }
        .hero-content { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 24px; }
        .search-wrap { background: rgba(255,255,255,0.05); border: 1px solid rgba(201,169,110,0.2); border-radius: 60px; backdrop-filter: blur(20px); display: flex; align-items: center; width: 100%; max-width: 720px; transition: all 0.3s; }
        .search-wrap:focus-within { background: rgba(255,255,255,0.08); border-color: rgba(201,169,110,0.5); }
        .search-input { background: transparent; border: none; outline: none; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 14px; padding: 20px 28px; flex: 1; min-width: 0; }
        .search-input::placeholder { color: rgba(255,255,255,0.35); }
        .search-sep { width: 1px; height: 24px; background: rgba(201,169,110,0.2); flex-shrink: 0; }
        .search-date { background: transparent; border: none; outline: none; color: rgba(255,255,255,0.6); font-family: 'DM Sans', sans-serif; font-size: 13px; padding: 20px 16px; width: 138px; cursor: pointer; flex-shrink: 0; color-scheme: dark; }
        .search-btn { background: linear-gradient(135deg, #c9a96e, #a07840); border: none; border-radius: 50%; width: 50px; height: 50px; margin: 7px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; transition: transform 0.2s, box-shadow 0.2s; }
        .search-btn:hover { transform: scale(1.05); box-shadow: 0 4px 16px rgba(201,169,110,0.5); }
        .hero-dots { display: flex; gap: 10px; align-items: center; margin-top: 32px; }
        .hero-dot { background: none; border: none; cursor: pointer; display: flex; align-items: center; gap: 10px; padding: 4px; transition: opacity 0.3s; }
        .hero-dot-bar { height: 2px; border-radius: 1px; transition: all 0.4s; }
        .marquee-wrap { overflow: hidden; padding: 18px 0; border-top: 1px solid rgba(201,169,110,0.1); border-bottom: 1px solid rgba(201,169,110,0.1); background: rgba(201,169,110,0.03); }
        .marquee-inner { display: inline-flex; animation: marquee 30s linear infinite; white-space: nowrap; }
        @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .marquee-item { display: inline-flex; align-items: center; gap: 10px; margin-right: 56px; font-family: 'DM Sans', sans-serif; font-size: 11px; color: rgba(255,255,255,0.25); letter-spacing: 2px; text-transform: uppercase; }
        .marquee-dot { color: #c9a96e; font-size: 8px; }
        .section-wrap { max-width: 1440px; margin: 0 auto; padding: 0 56px; }
        .section-label { font-family: 'DM Sans', sans-serif; font-size: 10px; letter-spacing: 5px; text-transform: uppercase; color: #c9a96e; margin-bottom: 14px; display: block; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1px; background: rgba(201,169,110,0.1); border: 1px solid rgba(201,169,110,0.1); border-radius: 20px; overflow: hidden; }
        .stat-box { background: #0d0d0d; padding: 36px 28px; text-align: center; transition: background 0.3s; }
        .stat-box:hover { background: rgba(201,169,110,0.05); }
        .stat-num { font-family: 'Cormorant Garamond', serif; font-size: 48px; font-weight: 500; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; line-height: 1; margin-bottom: 8px; }
        .stat-label { font-family: 'DM Sans', sans-serif; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: rgba(255,255,255,0.3); }
        .cat-scroll { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: none; }
        .cat-scroll::-webkit-scrollbar { display: none; }
        .cat-pill { display: flex; align-items: center; gap: 8px; padding: 10px 20px; border: 1px solid rgba(255,255,255,0.08); border-radius: 40px; background: transparent; cursor: pointer; transition: all 0.3s; color: rgba(255,255,255,0.4); font-size: 12px; font-family: 'DM Sans', sans-serif; white-space: nowrap; letter-spacing: 0.5px; }
        .cat-pill.active { background: rgba(201,169,110,0.12); border-color: rgba(201,169,110,0.4); color: #c9a96e; }
        .cat-pill:hover { border-color: rgba(201,169,110,0.3); color: rgba(255,255,255,0.7); }
        .grid-4 { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px; }
        .prop-card { border-radius: 20px; overflow: hidden; background: #0f0f0f; border: 1px solid rgba(255,255,255,0.05); transition: all 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94); cursor: pointer; }
        .prop-card:hover { transform: translateY(-10px); border-color: rgba(201,169,110,0.25); box-shadow: 0 40px 80px rgba(0,0,0,0.6); }
        .prop-img-wrap { position: relative; overflow: hidden; height: 260px; }
        .prop-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94); display: block; }
        .prop-card:hover .prop-img { transform: scale(1.1); }
        .prop-img-overlay { position: absolute; inset: 0; background: linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.75) 100%); pointer-events: none; }
        .prop-location { position: absolute; bottom: 16px; left: 16px; font-family: 'DM Sans', sans-serif; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: rgba(255,255,255,0.75); }
        .prop-badge { position: absolute; top: 16px; left: 16px; background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; font-size: 9px; font-weight: 700; padding: 4px 12px; border-radius: 20px; font-family: 'DM Sans', sans-serif; letter-spacing: 1.5px; text-transform: uppercase; z-index: 2; }
        .heart-btn { position: absolute; top: 14px; right: 14px; background: rgba(8,8,8,0.6); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.1); border-radius: 50%; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 15px; z-index: 2; transition: all 0.2s; }
        .heart-btn:hover { border-color: #c9a96e; background: rgba(201,169,110,0.15); }
        .prop-info { padding: 18px 20px 22px; }
        .prop-title { font-family: 'Cormorant Garamond', serif; font-size: 20px; font-weight: 500; line-height: 1.2; margin-bottom: 6px; }
        .prop-meta { font-family: 'DM Sans', sans-serif; font-size: 11px; color: rgba(255,255,255,0.28); letter-spacing: 0.3px; margin-bottom: 14px; }
        .prop-price { font-family: 'Cormorant Garamond', serif; font-size: 26px; font-weight: 500; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .prop-price-label { font-family: 'DM Sans', sans-serif; font-size: 11px; color: rgba(255,255,255,0.25); margin-left: 4px; }
        .prop-rating { display: flex; align-items: center; gap: 4px; font-family: 'DM Sans', sans-serif; font-size: 12px; color: rgba(255,255,255,0.6); }
        .skeleton { background: linear-gradient(90deg, #151515 25%, #1e1e1e 50%, #151515 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 20px; height: 380px; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        .dest-grid { display: grid; grid-template-columns: 1.6fr 1fr 1fr; grid-template-rows: 320px 240px; gap: 14px; }
        .dest-card { position: relative; border-radius: 18px; overflow: hidden; cursor: pointer; }
        .dest-card img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease; display: block; }
        .dest-card:hover img { transform: scale(1.07); }
        .dest-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 55%); display: flex; flex-direction: column; justify-content: flex-end; padding: 22px; }
        .dest-country { font-family: 'DM Sans', sans-serif; font-size: 9px; letter-spacing: 3px; text-transform: uppercase; color: #c9a96e; margin-bottom: 5px; }
        .dest-city { font-family: 'Cormorant Garamond', serif; font-weight: 400; margin-bottom: 4px; }
        .dest-count { font-family: 'DM Sans', sans-serif; font-size: 11px; color: rgba(255,255,255,0.4); }
        .why-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 100px; align-items: center; }
        .feature-item { display: flex; align-items: flex-start; gap: 16px; padding: 20px 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
        .feature-icon { width: 36px; height: 36px; border-radius: 50%; background: rgba(201,169,110,0.1); border: 1px solid rgba(201,169,110,0.2); display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; margin-top: 2px; }
        .review-float { position: absolute; bottom: -28px; left: -28px; background: #0f0f0f; border: 1px solid rgba(201,169,110,0.2); border-radius: 18px; padding: 20px 22px; min-width: 240px; box-shadow: 0 20px 60px rgba(0,0,0,0.5); }
        .host-banner { position: relative; border-radius: 28px; overflow: hidden; min-height: 420px; display: flex; align-items: center; }
        .host-banner img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .host-overlay { position: absolute; inset: 0; background: linear-gradient(105deg, rgba(8,8,8,0.92) 0%, rgba(8,8,8,0.5) 60%, rgba(8,8,8,0.2) 100%); }
        .host-content { position: relative; padding: 80px 72px; display: flex; align-items: center; justify-content: space-between; width: 100%; flex-wrap: wrap; gap: 40px; }
        .footer { background: #050505; border-top: 1px solid rgba(201,169,110,0.08); padding: 72px 56px 40px; }
        .footer-grid { max-width: 1440px; margin: 0 auto; display: grid; grid-template-columns: 1.8fr 1fr 1fr 1fr 1fr; gap: 48px; margin-bottom: 64px; }
        .footer-col-title { font-family: 'DM Sans', sans-serif; font-size: 9px; font-weight: 600; letter-spacing: 3px; color: #c9a96e; text-transform: uppercase; margin-bottom: 22px; }
        .footer-link { display: block; font-family: 'DM Sans', sans-serif; font-size: 13px; color: rgba(255,255,255,0.28); text-decoration: none; margin-bottom: 13px; transition: color 0.2s; }
        .footer-link:hover { color: #c9a96e; }
        .footer-bottom { max-width: 1440px; margin: 0 auto; border-top: 1px solid rgba(255,255,255,0.04); padding-top: 32px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
        .fade-up { animation: fadeUp 0.8s ease both; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
        .prefs-fab { position: fixed; right: 22px; bottom: 22px; z-index: 320; width: 52px; height: 52px; border-radius: 50%; border: 1px solid rgba(201,169,110,0.35); background: rgba(8,8,8,0.88); color: #c9a96e; display: flex; align-items: center; justify-content: center; font-size: 20px; cursor: pointer; backdrop-filter: blur(10px); }
        .prefs-card { position: fixed; right: 22px; bottom: 84px; z-index: 320; width: 280px; padding: 16px; border-radius: 14px; background: rgba(10,10,10,0.97); border: 1px solid rgba(201,169,110,0.22); box-shadow: 0 18px 46px rgba(0,0,0,0.55); }
        .prefs-title { font-family: 'DM Sans', sans-serif; font-size: 11px; letter-spacing: 2px; color: #c9a96e; text-transform: uppercase; margin-bottom: 12px; }
        .prefs-label { font-family: 'DM Sans', sans-serif; font-size: 11px; color: rgba(255,255,255,0.45); margin-bottom: 6px; display: block; }
        .prefs-select { width: 100%; background: #121212; border: 1px solid rgba(255,255,255,0.12); color: #fff; border-radius: 10px; padding: 10px 12px; font-family: 'DM Sans', sans-serif; margin-bottom: 12px; outline: none; }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(1) opacity(0.5); cursor: pointer; }
        input[type="date"]::-webkit-datetime-edit { color: rgba(255,255,255,0.5); }
        .desktop-auth {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .hamburger {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          width: 48px;
          height: 48px;
          position: relative;
          z-index: 310;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 6px;
          padding: 0;
        }
        .hamburger-line {
          width: 24px;
          height: 2px;
          background-color: #c9a96e;
          transition: all 0.3s ease;
        }
        .hamburger.open .hamburger-line:nth-child(1) {
          transform: translateY(8px) rotate(45deg);
        }
        .hamburger.open .hamburger-line:nth-child(2) {
          opacity: 0;
        }
        .hamburger.open .hamburger-line:nth-child(3) {
          transform: translateY(-8px) rotate(-45deg);
        }
        .drawer-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.65);
          backdrop-filter: blur(8px);
          z-index: 299;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.35s ease;
        }
        .drawer-overlay.open {
          opacity: 1;
          pointer-events: auto;
        }
        .drawer-container {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: 320px;
          max-width: 100%;
          background: #080808;
          border-left: 1px solid rgba(201, 169, 110, 0.15);
          z-index: 300;
          display: flex;
          flex-direction: column;
          padding: 32px;
          transform: translateX(100%);
          transition: transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          overflow-y: auto;
        }
        .drawer-container.open {
          transform: translateX(0);
        }
        .drawer-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          padding-bottom: 16px;
          border-bottom: 1px solid rgba(201, 169, 110, 0.15);
        }
        .drawer-close-btn {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.65);
          font-size: 24px;
          cursor: pointer;
          padding: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s;
        }
        .drawer-close-btn:hover {
          color: #c9a96e;
        }
        .drawer-brand {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 5px;
          text-transform: uppercase;
          background: linear-gradient(135deg, #c9a96e, #f0d898);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .drawer-section {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .drawer-section-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 2px;
          color: #c9a96e;
          text-transform: uppercase;
          margin-bottom: 8px;
          opacity: 0.8;
        }
        .mobile-nav-link {
          display: flex;
          align-items: center;
          width: 100%;
          min-height: 48px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.7);
          background: none;
          border: none;
          cursor: pointer;
          text-decoration: none;
          transition: color 0.2s, padding-left 0.2s;
          padding: 8px 0;
          text-align: left;
        }
        .mobile-nav-link:hover,
        .mobile-nav-link:active {
          color: #c9a96e;
          padding-left: 8px;
        }
        .drawer-divider {
          height: 1px;
          background: rgba(201, 169, 110, 0.12);
          margin: 20px 0;
          width: 100%;
        }

        @media (max-width: 900px) {
          .nav-links { display: none; }
          .mobile-search-link { display: flex; }
          .desktop-auth { display: none; }
          .hamburger { display: flex; }
          .grid-4 { grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
          .why-grid { grid-template-columns: 1fr; }
          .dest-grid { grid-template-columns: 1fr 1fr; grid-template-rows: auto; }
          .footer-grid { grid-template-columns: 1fr 1fr; }
          .stats-grid { grid-template-columns: 1fr 1fr; }
          .section-wrap { padding: 0 24px; }
          .nav-wrap { padding: 0 24px; }
          .search-date { display: none; }
          .footer { padding: 48px 24px 32px; }
        }
      `}</style>

      {/* NAVBAR */}
      <nav className={`nav-wrap ${scrolled ? "scrolled" : ""}`}>
        <div className="nav-inner">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, background: "linear-gradient(135deg, #c9a96e, #a07840)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="v-logo" style={{ fontSize: 22, marginTop: 2 }}>V</span>
            </div>
            <span className="brand-name">Vilora's</span>
          </div>
          <div className="nav-links">
            <button className="nav-link" onClick={() => scrollTo("properties")}>Discover</button>
            <button className="nav-link" onClick={() => scrollTo("experiences")}>Experiences</button>
            <button className="nav-link" onClick={() => scrollTo("destinations")}>Destinations</button>
            <button className="nav-link" onClick={() => scrollTo("map")}>Map</button>
            <Link href="/search" className="nav-link">Search</Link>
            {isSignedIn && hostPropertyCount !== null && hostPropertyCount > 0 ? (
              <>
                <Link href="/host/dashboard" className="nav-link" style={{ textDecoration: "none" }}>Host Dashboard</Link>
                <Link href="/dashboard" className="nav-link" style={{ textDecoration: "none" }}>Guest Dashboard</Link>
                <Link href="/host/reviews" className="nav-link" style={{ textDecoration: "none" }}>Reviews</Link>
              </>
            ) : (
              <Link href="/host/create-listing" className="nav-link" style={{ textDecoration: "none" }}>Start Hosting</Link>
            )}
          </div>
          <div className="nav-actions">
            <Link href="/search" className="mobile-search-link" aria-label="Search">🔍</Link>
            <div className="desktop-auth">
              {!isSignedIn ? (
                <>
                  <SignInButton mode="modal"><button className="btn-outline">Sign In</button></SignInButton>
                  <SignUpButton mode="modal"><button className="btn-gold">Join Free</button></SignUpButton>
                </>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <Link href="/dashboard" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.5)", textDecoration: "none" }}>{user?.firstName}</Link>
                  <UserButton appearance={{ variables: { colorPrimary: "#c9a96e" } }} />
                </div>
              )}
            </div>

            {/* Hamburger button */}
            <button 
              className={`hamburger ${mobileMenuOpen ? "open" : ""}`}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              <div className="hamburger-line" />
              <div className="hamburger-line" />
              <div className="hamburger-line" />
            </button>
          </div>
        </div>
      </nav>

      {/* MOBILE DRAWER OVERLAY */}
      <div 
        className={`drawer-overlay ${mobileMenuOpen ? "open" : ""}`} 
        onClick={() => setMobileMenuOpen(false)} 
      />

      {/* MOBILE DRAWER CONTAINER */}
      <div className={`drawer-container ${mobileMenuOpen ? "open" : ""}`} aria-hidden={!mobileMenuOpen}>
        {/* Drawer header */}
        <div className="drawer-header">
          <button 
            className="drawer-close-btn" 
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            ✕
          </button>
          <span className="drawer-brand">VILORA</span>
        </div>

        {/* EXPLORE Section */}
        <div className="drawer-section">
          <span className="drawer-section-label">EXPLORE</span>
          <button className="mobile-nav-link" onClick={() => { scrollTo("properties"); setMobileMenuOpen(false); }}>
            Discover
          </button>
          <button className="mobile-nav-link" onClick={() => { scrollTo("experiences"); setMobileMenuOpen(false); }}>
            Experiences
          </button>
          <button className="mobile-nav-link" onClick={() => { scrollTo("destinations"); setMobileMenuOpen(false); }}>
            Destinations
          </button>
          <button className="mobile-nav-link" onClick={() => { scrollTo("map"); setMobileMenuOpen(false); }}>
            Map
          </button>
          <Link href="/search" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
            Search
          </Link>
        </div>

        <div className="drawer-divider" />

        {/* HOST TOOLS Section */}
        <div className="drawer-section">
          <span className="drawer-section-label">HOST TOOLS</span>
          {isSignedIn && hostPropertyCount !== null && hostPropertyCount > 0 ? (
            <>
              <Link href="/host/dashboard" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                Host Dashboard
              </Link>
              <Link href="/host/reviews" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                Reviews
              </Link>
              <Link href="/host/create-listing" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                + Add New Property
              </Link>
            </>
          ) : (
            <Link href="/host/create-listing" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
              Start Hosting
            </Link>
          )}
        </div>

        <div className="drawer-divider" />

        {/* ACCOUNT Section */}
        <div className="drawer-section">
          <span className="drawer-section-label">ACCOUNT</span>
          {!isSignedIn ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
              <SignInButton mode="modal">
                <button className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                  Sign In
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button 
                  className="mobile-nav-link" 
                  style={{ 
                    background: "linear-gradient(135deg, #c9a96e 0%, #a07840 100%)", 
                    color: "#080808", 
                    borderRadius: "30px", 
                    justifyContent: "center",
                    padding: "10px 24px",
                    fontWeight: 600
                  }} 
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Join Free
                </button>
              </SignUpButton>
            </div>
          ) : (
            <>
              <Link href="/dashboard" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                Guest Dashboard
              </Link>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0" }}>
                <UserButton appearance={{ variables: { colorPrimary: "#c9a96e" } }} />
                <span className="mobile-nav-link" style={{ textTransform: "none", padding: 0, minHeight: "auto", display: "inline" }}>
                  👤 Profile ({user?.firstName})
                </span>
              </div>
              <SignOutButton>
                <button 
                  className="mobile-nav-link" 
                  style={{ color: "#e07070", display: "flex", alignItems: "center", gap: 8 }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  ↪ Sign Out
                </button>
              </SignOutButton>
            </>
          )}
        </div>
      </div>

      {/* HERO */}
      <section className="hero">
        {heroSlides.map((slide, i) => (
          <div key={i} className={`hero-slide ${i === heroIndex ? "active" : "inactive"}`}>
            <img src={slide.img} alt={slide.location} className="hero-img" />
            <div className="hero-overlay" />
          </div>
        ))}
        <div className="hero-content">
          <span className="section-label fade-up" style={{ animationDelay: "0.1s" }}>The World's Finest Stays</span>
          <h1 className="fade-up" style={{ animationDelay: "0.3s", fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(52px, 8vw, 100px)", fontWeight: 300, lineHeight: 1.02, marginBottom: 20, maxWidth: 860, letterSpacing: "-2px" }}>
            Where every stay<br />
            <em style={{ fontStyle: "italic", background: "linear-gradient(135deg, #c9a96e, #f0d898)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>becomes legendary</em>
          </h1>
          <p className="fade-up" style={{ animationDelay: "0.5s", fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: 16, marginBottom: 44, fontWeight: 300 }}>
            Handpicked villas, penthouses & hideaways across 190+ countries
          </p>
          <div className="fade-up search-wrap" style={{ animationDelay: "0.7s" }}>
            <input className="search-input" type="text" placeholder="Where do you want to go?" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === "Enter" && scrollTo("properties")} />
            <div className="search-sep" />
            <input className="search-date" type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} style={{ colorScheme: "dark" }} />
            <div className="search-sep" />
            <input className="search-date" type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} style={{ colorScheme: "dark" }} />
            <div className="search-sep" />
            <select style={{ background: "transparent", border: "none", outline: "none", color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif", fontSize: 13, padding: "20px 16px", cursor: "pointer", width: 100, flexShrink: 0 }}>
              <option value="" style={{ background: "#111" }}>Guests</option>
              {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n} style={{ background: "#111" }}>{n} guest{n > 1 ? "s" : ""}</option>)}
            </select>
            <button className="search-btn" onClick={() => scrollTo("properties")}>🔍</button>
          </div>
          <div className="hero-dots fade-up" style={{ animationDelay: "0.9s" }}>
            {heroSlides.map((slide, i) => (
              <button key={i} className="hero-dot" onClick={() => setHeroIndex(i)} style={{ opacity: i === heroIndex ? 1 : 0.35 }}>
                <div className="hero-dot-bar" style={{ width: i === heroIndex ? 32 : 8, background: i === heroIndex ? "#c9a96e" : "#fff" }} />
                {i === heroIndex && <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: "#c9a96e", letterSpacing: 2, textTransform: "uppercase" }}>{slide.tag}</span>}
              </button>
            ))}
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 36, right: 56, display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#c9a96e" }} />
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, letterSpacing: 2, color: "rgba(255,255,255,0.4)", textTransform: "uppercase" }}>{heroSlides[heroIndex].location}</span>
        </div>
      </section>

      {/* PREFS FAB */}
      <button className="prefs-fab" onClick={() => setShowPrefs(s => !s)}>⚙️</button>
      {showPrefs && (
        <div className="prefs-card">
          <p className="prefs-title">Language & Currency</p>
          <label className="prefs-label">Language</label>
          <select className="prefs-select" value={language} onChange={e => setLanguage(e.target.value)}>
            <option value="English">English</option>
            <option value="Hindi">हिंदी</option>
            <option value="Spanish">Español</option>
            <option value="French">Français</option>
          </select>
          <label className="prefs-label">Currency</label>
          <select className="prefs-select" value={currency} onChange={e => setCurrency(e.target.value)}>
            <option value="INR">INR (₹)</option>
          </select>
        </div>
      )}

      {/* MARQUEE */}
      <div className="marquee-wrap">
        <div className="marquee-inner">
          {["🏖️ Maldives Villas", "⛰️ Swiss Chalets", "🌴 Bali Retreats", "🛕 Santorini Suites", "🌊 Amalfi Coast", "🎿 Aspen Lodges", "🏯 Kyoto Ryokans", "🦁 Safari Glamping",
            "🏖️ Maldives Villas", "⛰️ Swiss Chalets", "🌴 Bali Retreats", "🛕 Santorini Suites", "🌊 Amalfi Coast", "🎿 Aspen Lodges", "🏯 Kyoto Ryokans", "🦁 Safari Glamping"].map((item, i) => (
            <span key={i} className="marquee-item">{item} <span className="marquee-dot">◆</span></span>
          ))}
        </div>
      </div>

      {/* STATS */}
      <section style={{ padding: "80px 0" }}>
        <div className="section-wrap">
          <div className="stats-grid">
            {[
              { num: "50K+", label: "Luxury Properties", icon: "🏡" },
              { num: "190+", label: "Countries & Territories", icon: "🌍" },
              { num: "4.97★", label: "Average Rating", icon: "⭐" },
              { num: "2M+", label: "Happy Travelers", icon: "✈️" },
            ].map((s, i) => (
              <div key={i} className="stat-box">
                <div style={{ fontSize: 24, marginBottom: 14 }}>{s.icon}</div>
                <div className="stat-num">{s.num}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section style={{ paddingBottom: 72 }}>
        <div className="section-wrap">
          <span className="section-label">Browse by type</span>
          <div className="cat-scroll">
            {categories.map(cat => (
              <button key={cat.label} className={`cat-pill ${activeCategory === cat.label ? "active" : ""}`} onClick={() => setActiveCategory(cat.label)}>
                <span style={{ fontSize: 16 }}>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* PROPERTIES — render only while loading or when Supabase returns real listings. */}
      <section id="properties" style={{ paddingBottom: 100 }}>
        <div className="section-wrap">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 44 }}>
            <div>
              <span className="section-label">Featured Stays</span>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(32px, 4vw, 54px)", fontWeight: 300, lineHeight: 1.1 }}>
                {search ? `Results for "${search}"` : `Exceptional ${activeCategory} Properties`}
              </h2>
            </div>
            <button className="btn-outline" style={{ fontSize: 11 }} onClick={() => scrollTo("properties")}>View All →</button>
          </div>
          {loading && <div className="grid-4">{[1,2,3,4,5,6,7,8].map(i => <div key={i} className="skeleton" />)}</div>}
          {!loading && properties.length > 0 && (
            <div className="grid-4">
              {filtered.map((p, i) => (
                <div key={p.id} style={{ animationDelay: `${i * 70}ms` }} className="fade-up">
                  <Link href={`/property/${p.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                    <div className="prop-card">
                      <div className="prop-img-wrap">
                        {i < 3 && <div className="prop-badge">{i === 0 ? "Top Pick" : i === 1 ? "Superhost" : "New"}</div>}
                        <button className="heart-btn" onClick={e => { e.preventDefault(); toggleWishlist(p.id); }}>{wishlist.includes(p.id) ? "❤️" : "🤍"}</button>
                        <img src={p.image} alt={p.title} className="prop-img" />
                        <div className="prop-img-overlay" />
                        <div className="prop-location">{p.location}</div>
                      </div>
                      <div className="prop-info">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                          <h4 className="prop-title">{p.title}</h4>
                          <div className="prop-rating" style={{ flexShrink: 0, marginLeft: 8, marginTop: 4 }}>
                            <span style={{ color: "#c9a96e" }}>★</span>
                            <span>{p.rating}</span>
                          </div>
                        </div>
                        <p className="prop-meta">{p.reviews} reviews · Entire villa</p>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                          <div>
                            <span className="prop-price">{formatPrice(p.price)}</span>
                            <span className="prop-price-label">/night</span>
                          </div>
                          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.18)" }}>est. {formatPrice(p.price * 5)} / 5 nights</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
          {!loading && properties.length === 0 && (
            <div style={{ textAlign: "center", padding: "100px 20px", border: "1px solid rgba(201,169,110,0.12)", borderRadius: 24, background: "rgba(201,169,110,0.03)" }}>
              <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 36, marginBottom: 10 }}>No properties available yet.</p>
              <p style={{ fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.38)", fontSize: 14, marginBottom: 28 }}>Be the first host to list your property.</p>
              <Link href="/host/create-listing">
                <button className="btn-gold" style={{ fontSize: 12 }}>Start Hosting</button>
              </Link>
            </div>
          )}
          {!loading && properties.length > 0 && filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "100px 20px" }}>
              <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 36, marginBottom: 10 }}>No results found</p>
              <p style={{ fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.3)", fontSize: 14 }}>Try a different destination</p>
            </div>
          )}
        </div>
      </section>

      {/* DESTINATIONS */}
      <section id="destinations" style={{ paddingBottom: 100 }}>
        <div className="section-wrap">
          <span className="section-label">Top Destinations</span>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40 }}>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(32px, 4vw, 54px)", fontWeight: 300 }}>
              Dream destinations <em style={{ background: "linear-gradient(135deg, #c9a96e, #f0d898)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>await</em>
            </h2>
            <button className="btn-outline" style={{ fontSize: 11 }}>Explore All →</button>
          </div>
          <div className="dest-grid">
            {[
              { city: "Maldives", country: "Indian Ocean", img: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=900&q=80", span: true, props: "248 stays" },
              { city: "Santorini", country: "Greece", img: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600&q=80", span: false, props: "124 stays" },
              { city: "Bali", country: "Indonesia", img: "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=600&q=80", span: false, props: "312 stays" },
              { city: "Amalfi", country: "Italy", img: "https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?w=600&q=80", span: false, props: "89 stays" },
              { city: "Kyoto", country: "Japan", img: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&q=80", span: false, props: "167 stays" },
            ].map(d => (
              <div key={d.city} className="dest-card" style={{ gridRow: d.span ? "1 / 3" : "auto" }}>
                <img src={d.img} alt={d.city} />
                <div className="dest-overlay">
                  <p className="dest-country">{d.country}</p>
                  <h3 className="dest-city" style={{ fontSize: d.span ? 38 : 22 }}>{d.city}</h3>
                  <p className="dest-count">{d.props}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MAP */}
      <section id="map" style={{ paddingBottom: 100 }}>
        <div className="section-wrap">
          <span className="section-label">Map Explorer</span>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(32px, 4vw, 54px)", fontWeight: 300, marginBottom: 32 }}>
            Explore stays by <em style={{ background: "linear-gradient(135deg, #c9a96e, #f0d898)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>location</em>
          </h2>
          <div style={{ border: "1px solid rgba(201,169,110,0.18)", borderRadius: 24, overflow: "hidden", background: "#0e0e0e" }}>
            <iframe title="Vilora's destination map" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade"
              style={{ width: "100%", height: 460, border: 0 }}
              src="https://maps.google.com/maps?q=luxury%20vacation%20rentals&t=&z=2&ie=UTF8&iwloc=&output=embed" />
          </div>
        </div>
      </section>

      {/* EXPERIENCES / WHY VILORA'S */}
      <section id="experiences" style={{ background: "rgba(201,169,110,0.02)", borderTop: "1px solid rgba(201,169,110,0.07)", borderBottom: "1px solid rgba(201,169,110,0.07)", padding: "100px 0" }}>
        <div className="section-wrap">
          <div className="why-grid">
            <div>
              <span className="section-label">Why Vilora's</span>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(32px, 4vw, 56px)", fontWeight: 300, lineHeight: 1.1, marginBottom: 28 }}>
                Beyond ordinary<br />
                <em style={{ background: "linear-gradient(135deg, #c9a96e, #f0d898)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>hospitality</em>
              </h2>
              <p style={{ fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.4)", fontSize: 15, lineHeight: 1.85, marginBottom: 36 }}>
                Every property on Vilora's is personally vetted by our luxury travel experts. We curate only the finest stays — so you travel with complete confidence.
              </p>
              {[
                { icon: "✦", title: "Personally Vetted Properties", desc: "Every property inspected by our luxury travel team" },
                { icon: "✦", title: "24/7 Concierge Support", desc: "Round-the-clock assistance wherever you are" },
                { icon: "✦", title: "Best Price Guarantee", desc: "Find it cheaper? We'll match it — guaranteed" },
                { icon: "✦", title: "Instant Confirmation", desc: "Book and receive instant confirmation every time" },
              ].map(f => (
                <div key={f.title} className="feature-item">
                  <div className="feature-icon">{f.icon}</div>
                  <div>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, marginBottom: 3, color: "rgba(255,255,255,0.85)" }}>{f.title}</p>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.32)", lineHeight: 1.5 }}>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ position: "relative" }}>
              <div style={{ borderRadius: 24, overflow: "hidden", aspectRatio: "3/4" }}>
                <img src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=90" alt="Luxury" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div className="review-float">
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, letterSpacing: 2, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", marginBottom: 10 }}>Guest Review</p>
                <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, lineHeight: 1.6, color: "rgba(255,255,255,0.8)", marginBottom: 14, fontStyle: "italic" }}>"The most incredible villa I've ever stayed in. Vilora's is pure magic."</p>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg, #c9a96e, #a07840)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600, color: "#080808" }}>J</div>
                  <div>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600 }}>James K.</p>
                    <p style={{ color: "#c9a96e", fontSize: 11 }}>★★★★★</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOST BANNER */}
      <section style={{ padding: "100px 0" }}>
        <div className="section-wrap">
          <div className="host-banner">
            <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1400&q=90" alt="Host" />
            <div className="host-overlay" />
            <div className="host-content">
              <div style={{ maxWidth: 580 }}>
                <span className="section-label">For Property Owners</span>
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(32px, 4vw, 58px)", fontWeight: 300, lineHeight: 1.1, marginBottom: 18 }}>
                  Turn your property into a<br />
                  <em style={{ background: "linear-gradient(135deg, #c9a96e, #f0d898)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>luxury income stream</em>
                </h2>
                <p style={{ fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: 15, lineHeight: 1.75 }}>
                  Join 50,000+ hosts earning premium rates on Vilora's. Our concierge team handles everything — you just enjoy the income.
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <Link href="/host/create-listing"><button className="btn-gold" style={{ fontSize: 13, padding: "16px 44px" }}>Start Hosting →</button></Link>
                <button className="btn-outline" style={{ fontSize: 13 }} onClick={() => scrollTo("experiences")}>Learn More</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-grid">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
              <div style={{ width: 34, height: 34, background: "linear-gradient(135deg, #c9a96e, #a07840)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span className="v-logo" style={{ fontSize: 18 }}>V</span>
              </div>
              <span className="brand-name" style={{ fontSize: 13 }}>Vilora's</span>
            </div>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.25)", lineHeight: 1.85, maxWidth: 260, marginBottom: 24 }}>
              The world's most curated collection of luxury stays, villas, and unforgettable experiences.
            </p>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 13, color: "rgba(201,169,110,0.6)", fontStyle: "italic" }}>"The World's Finest Stays"</p>
          </div>

          {footerColumns.map(col => (
            <div key={col.title}>
              <p className="footer-col-title">{col.title}</p>
              {col.links.map(l => (
                <Link key={l.label} href={l.href} className="footer-link">{l.label}</Link>
              ))}
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.18)" }}>© 2026 Vilora's, Inc. All rights reserved.</p>
          <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center" }}>
            <Link href="/privacy" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.18)", textDecoration: "none", cursor: "pointer" }}
              onMouseEnter={e => e.currentTarget.style.color = "#c9a96e"}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.18)"}>Privacy Policy</Link>
            <Link href="/terms" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.18)", textDecoration: "none", cursor: "pointer" }}
              onMouseEnter={e => e.currentTarget.style.color = "#c9a96e"}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.18)"}>Terms of Service</Link>
            <Link href="/cookies" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.18)", textDecoration: "none", cursor: "pointer" }}
              onMouseEnter={e => e.currentTarget.style.color = "#c9a96e"}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.18)"}>Cookie Settings</Link>
            <Link href="/sitemap" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.18)", textDecoration: "none", cursor: "pointer" }}
              onMouseEnter={e => e.currentTarget.style.color = "#c9a96e"}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.18)"}>Sitemap</Link>

            {/* Language selector */}
            <div style={{ position: "relative" }}>
              <button
                onClick={() => { setShowFooterLang(v => !v); setShowFooterCurrency(false); }}
                style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.18)", background: "none", border: "none", cursor: "pointer", padding: 0 }}
                onMouseEnter={e => e.currentTarget.style.color = "#c9a96e"}
                onMouseLeave={e => { if (!showFooterLang) e.currentTarget.style.color = "rgba(255,255,255,0.18)"; }}
              >
                🌐 {language} ▾
              </button>
              {showFooterLang && (
                <div style={{ position: "absolute", bottom: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)", background: "#0f0f0f", border: "1px solid rgba(201,169,110,0.25)", borderRadius: 12, padding: 6, minWidth: 140, zIndex: 500 }}>
                  {["English", "Hindi", "Spanish", "French"].map(lang => (
                    <button
                      key={lang}
                      onClick={() => { setLanguage(lang); setShowFooterLang(false); }}
                      style={{ display: "block", width: "100%", textAlign: "left", padding: "8px 14px", background: language === lang ? "rgba(201,169,110,0.12)" : "transparent", border: "none", borderRadius: 8, color: language === lang ? "#c9a96e" : "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif", fontSize: 12, cursor: "pointer" }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(201,169,110,0.08)"}
                      onMouseLeave={e => e.currentTarget.style.background = language === lang ? "rgba(201,169,110,0.12)" : "transparent"}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Currency selector */}
            <div style={{ position: "relative" }}>
              <button
                onClick={() => { setShowFooterCurrency(v => !v); setShowFooterLang(false); }}
                style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.18)", background: "none", border: "none", cursor: "pointer", padding: 0 }}
                onMouseEnter={e => e.currentTarget.style.color = "#c9a96e"}
                onMouseLeave={e => { if (!showFooterCurrency) e.currentTarget.style.color = "rgba(255,255,255,0.18)"; }}
              >
                ₹ {currency} ▾
              </button>
              {showFooterCurrency && (
                <div style={{ position: "absolute", bottom: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)", background: "#0f0f0f", border: "1px solid rgba(201,169,110,0.25)", borderRadius: 12, padding: 6, minWidth: 140, zIndex: 500 }}>
                  {["INR"].map(cur => (
                    <button
                      key={cur}
                      onClick={() => { setCurrency(cur); setShowFooterCurrency(false); }}
                      style={{ display: "block", width: "100%", textAlign: "left", padding: "8px 14px", background: currency === cur ? "rgba(201,169,110,0.12)" : "transparent", border: "none", borderRadius: 8, color: currency === cur ? "#c9a96e" : "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif", fontSize: 12, cursor: "pointer" }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(201,169,110,0.08)"}
                      onMouseLeave={e => e.currentTarget.style.background = currency === cur ? "rgba(201,169,110,0.12)" : "transparent"}
                    >
                      ₹ {cur}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
