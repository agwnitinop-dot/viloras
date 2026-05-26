import Link from "next/link";

type InfoSection = {
  title: string;
  body?: string;
  items?: string[];
};

type InfoPageProps = {
  eyebrow: string;
  title: string;
  accent?: string;
  description: string;
  sections: InfoSection[];
  contactEmail?: string;
};

export default function InfoPage({
  eyebrow,
  title,
  accent,
  description,
  sections,
  contactEmail = "support@viloras.in",
}: InfoPageProps) {
  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #c9a96e; border-radius: 2px; }
        .nav { background: rgba(8,8,8,0.98); border-bottom: 1px solid rgba(201,169,110,0.1); padding: 0 56px; position: sticky; top: 0; z-index: 100; }
        .nav-inner { max-width: 900px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 72px; }
        .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .brand-circle { width: 34px; height: 34px; background: linear-gradient(135deg, #c9a96e, #a07840); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Cormorant Garamond', serif; font-size: 18px; font-style: italic; font-weight: 600; color: #080808; }
        .brand-name { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 5px; text-transform: uppercase; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .content { max-width: 900px; margin: 0 auto; padding: 64px 56px 100px; }
        .eyebrow { font-family: 'DM Sans', sans-serif; font-size: 10px; letter-spacing: 4px; text-transform: uppercase; color: #c9a96e; display: block; margin-bottom: 12px; }
        h1 { font-family: 'Cormorant Garamond', serif; font-size: 52px; font-weight: 300; margin-bottom: 12px; }
        h2 { font-family: 'Cormorant Garamond', serif; font-size: 28px; font-weight: 400; color: #fff; margin: 40px 0 16px; padding-top: 40px; border-top: 1px solid rgba(255,255,255,0.05); }
        p { font-family: 'DM Sans', sans-serif; font-size: 15px; color: rgba(255,255,255,0.55); line-height: 1.85; margin-bottom: 16px; }
        ul { padding-left: 20px; margin-bottom: 16px; }
        li { font-family: 'DM Sans', sans-serif; font-size: 15px; color: rgba(255,255,255,0.55); line-height: 1.85; margin-bottom: 8px; }
        a { color: #c9a96e; text-decoration: none; }
        a:hover { text-decoration: underline; }
        .highlight-box { background: rgba(201,169,110,0.05); border: 1px solid rgba(201,169,110,0.15); border-radius: 14px; padding: 20px 24px; margin: 24px 0; }
        .highlight-box p { color: rgba(255,255,255,0.65); margin-bottom: 0; }
        .legal-links { display: flex; gap: 24px; margin-top: 48px; padding-top: 32px; border-top: 1px solid rgba(255,255,255,0.05); flex-wrap: wrap; }
        .legal-link { font-family: 'DM Sans', sans-serif; font-size: 13px; color: rgba(255,255,255,0.3); text-decoration: none; transition: color 0.2s; }
        .legal-link:hover { color: #c9a96e; }
        @media (max-width: 768px) { .content { padding: 40px 24px 80px; } h1 { font-size: 36px; } .nav { padding: 0 24px; } .brand-name { letter-spacing: 3px; } }
      `}</style>

      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <div className="brand-circle">V</div>
            <span className="brand-name">Vilora&apos;s</span>
          </Link>
          <Link href="/" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>{"<- Back to Home"}</Link>
        </div>
      </nav>

      <div className="content">
        <span className="eyebrow">{eyebrow}</span>
        <h1>
          {title}
          {accent && <> <em style={{ color: "#c9a96e" }}>{accent}</em></>}
        </h1>

        <div className="highlight-box">
          <p>{description}</p>
        </div>

        {sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.body && <p>{section.body}</p>}
            {section.items && (
              <ul>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <h2>Contact</h2>
        <p>
          Need help with this topic? Contact us at <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
        </p>

        <div className="legal-links">
          <Link href="/support" className="legal-link">Support</Link>
          <Link href="/help" className="legal-link">Help Centre</Link>
          <Link href="/safety" className="legal-link">Safety Info</Link>
          <Link href="/accessibility" className="legal-link">Accessibility</Link>
          <Link href="/" className="legal-link">{"<- Back to Vilora's"}</Link>
        </div>
      </div>
    </main>
  );
}
