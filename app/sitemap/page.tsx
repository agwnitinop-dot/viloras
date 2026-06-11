"use client";

import Link from "next/link";

const sitemapSections = [
  {
    title: "Discover",
    links: [
      { label: "Home", href: "/" },
      { label: "Search Properties", href: "/search" },
      { label: "All Properties", href: "/search" },
    ],
  },
  {
    title: "Hosting",
    links: [
      { label: "Start Hosting", href: "/host/create-listing" },
      { label: "Host Dashboard", href: "/host/dashboard" },
      { label: "Host Calendar", href: "/host/calendar" },
    ],
  },
  {
    title: "Guest",
    links: [
      { label: "Guest Dashboard", href: "/dashboard" },
      { label: "Reviews", href: "/reviews" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Newsroom", href: "/newsroom" },
      { label: "Community", href: "/community" },
      { label: "Support", href: "/support" },
      { label: "Help Centre", href: "/help" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Cookie Settings", href: "/cookies" },
      { label: "Accessibility", href: "/accessibility" },
      { label: "Safety Info", href: "/safety" },
    ],
  },
];

export default function SitemapPage() {
  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .sitemap-link { display: block; font-family: 'DM Sans', sans-serif; font-size: 14px; color: rgba(255,255,255,0.4); text-decoration: none; padding: 8px 0; transition: color 0.2s; }
        .sitemap-link:hover { color: #c9a96e; }
      `}</style>

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "120px 48px 80px" }}>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 5, textTransform: "uppercase", color: "#c9a96e", marginBottom: 14 }}>
          Navigation
        </p>
        <h1 style={{ fontSize: 48, fontWeight: 300, marginBottom: 60 }}>
          <em style={{ color: "#c9a96e" }}>Sitemap</em>
        </h1>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 48 }}>
          {sitemapSections.map(section => (
            <div key={section.title}>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, fontWeight: 600, letterSpacing: 3, color: "#c9a96e", textTransform: "uppercase", marginBottom: 16 }}>
                {section.title}
              </p>
              {section.links.map(link => (
                <Link key={link.href + link.label} href={link.href} className="sitemap-link">
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
