"use client";

import Link from "next/link";

export default function PrivacyPolicy() {
  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #c9a96e; border-radius: 2px; }
        .gold { background: linear-gradient(135deg, #c9a96e, #f0d898, #a07840); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .nav { background: rgba(8,8,8,0.98); border-bottom: 1px solid rgba(201,169,110,0.1); padding: 0 56px; position: sticky; top: 0; z-index: 100; }
        .nav-inner { max-width: 900px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 72px; }
        .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .brand-circle { width: 34px; height: 34px; background: linear-gradient(135deg, #c9a96e, #a07840); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Cormorant Garamond', serif; font-size: 18px; font-style: italic; font-weight: 600; color: #080808; }
        .brand-name { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 5px; text-transform: uppercase; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .content { max-width: 900px; margin: 0 auto; padding: 64px 56px 100px; }
        h1 { font-family: 'Cormorant Garamond', serif; font-size: 52px; font-weight: 300; margin-bottom: 12px; }
        h2 { font-family: 'Cormorant Garamond', serif; font-size: 28px; font-weight: 400; color: #fff; margin: 40px 0 16px; padding-top: 40px; border-top: 1px solid rgba(255,255,255,0.05); }
        h3 { font-family: 'DM Sans', sans-serif; font-size: 16px; font-weight: 600; color: rgba(255,255,255,0.8); margin: 24px 0 10px; }
        p { font-family: 'DM Sans', sans-serif; font-size: 15px; color: rgba(255,255,255,0.55); line-height: 1.85; margin-bottom: 16px; }
        ul { padding-left: 20px; margin-bottom: 16px; }
        li { font-family: 'DM Sans', sans-serif; font-size: 15px; color: rgba(255,255,255,0.55); line-height: 1.85; margin-bottom: 8px; }
        a { color: #c9a96e; text-decoration: none; }
        a:hover { text-decoration: underline; }
        .meta { font-family: 'DM Sans', sans-serif; font-size: 13px; color: rgba(255,255,255,0.3); margin-bottom: 48px; }
        .highlight-box { background: rgba(201,169,110,0.05); border: 1px solid rgba(201,169,110,0.15); border-radius: 14px; padding: 20px 24px; margin: 24px 0; }
        .highlight-box p { color: rgba(255,255,255,0.65); margin-bottom: 0; }
        .legal-links { display: flex; gap: 24px; margin-top: 48px; padding-top: 32px; border-top: 1px solid rgba(255,255,255,0.05); flex-wrap: wrap; }
        .legal-link { font-family: 'DM Sans', sans-serif; font-size: 13px; color: rgba(255,255,255,0.3); text-decoration: none; transition: color 0.2s; }
        .legal-link:hover { color: #c9a96e; }
        @media (max-width: 768px) { .content { padding: 40px 24px 80px; } h1 { font-size: 36px; } .nav { padding: 0 24px; } }
      `}</style>

      {/* NAVBAR */}
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <div className="brand-circle">V</div>
            <span className="brand-name">Vilora's</span>
          </Link>
          <Link href="/" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>← Back to Home</Link>
        </div>
      </nav>

      <div className="content">
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", color: "#c9a96e", display: "block", marginBottom: 12 }}>Legal</span>
        <h1>Privacy <em style={{ color: "#c9a96e" }}>Policy</em></h1>
        <p className="meta">Last updated: May 25, 2026 · Effective date: January 1, 2026</p>

        <div className="highlight-box">
          <p>This Privacy Policy applies to all users of Vilora's globally, including users in India (governed by the Digital Personal Data Protection Act, 2023), the European Union (GDPR), the United Kingdom (UK GDPR), the United States, and other jurisdictions. By using Vilora's, you agree to the practices described in this policy.</p>
        </div>

        <h2>1. Who We Are</h2>
        <p>Vilora's ("we," "us," or "our") is a luxury villa rental platform operated by Vilora's, Inc. Our registered address is available upon request at <a href="mailto:legal@viloras.in">legal@viloras.in</a>. For users in India, our Data Fiduciary contact is <a href="mailto:privacy@viloras.in">privacy@viloras.in</a>.</p>

        <h2>2. Information We Collect</h2>
        <h3>2.1 Information You Provide</h3>
        <ul>
          <li><strong>Account information:</strong> Name, email address, phone number, profile photo when you register</li>
          <li><strong>Identity verification:</strong> Government-issued ID, passport details (for hosts)</li>
          <li><strong>Payment information:</strong> Credit/debit card details, UPI IDs, bank account details (processed via Razorpay — we do not store card numbers)</li>
          <li><strong>Listing information:</strong> Property details, photos, pricing, availability (for hosts)</li>
          <li><strong>Communications:</strong> Messages between guests and hosts, support tickets, reviews</li>
        </ul>
        <h3>2.2 Information Collected Automatically</h3>
        <ul>
          <li>IP address, browser type, device information, operating system</li>
          <li>Pages visited, time spent, search queries on Vilora's</li>
          <li>Cookies and similar tracking technologies</li>
          <li>Location data (with your permission) for property search</li>
        </ul>
        <h3>2.3 Information from Third Parties</h3>
        <ul>
          <li>Social login data from Google or Apple (if you sign in via these providers)</li>
          <li>Identity verification services</li>
          <li>Payment processors (Razorpay)</li>
        </ul>

        <h2>3. How We Use Your Information</h2>
        <ul>
          <li>To create and manage your account</li>
          <li>To process bookings and payments</li>
          <li>To facilitate communication between guests and hosts</li>
          <li>To send booking confirmations, receipts, and important service updates</li>
          <li>To send marketing communications (with your consent)</li>
          <li>To improve our platform, detect fraud, and ensure security</li>
          <li>To comply with legal obligations under applicable laws</li>
          <li>To resolve disputes and enforce our Terms of Service</li>
        </ul>

        <h2>4. Legal Basis for Processing (GDPR / UK GDPR)</h2>
        <p>For users in the EU and UK, we process your data on the following legal bases:</p>
        <ul>
          <li><strong>Contract performance:</strong> Processing necessary to fulfil your booking</li>
          <li><strong>Legitimate interests:</strong> Fraud prevention, platform security, service improvement</li>
          <li><strong>Consent:</strong> Marketing communications, non-essential cookies</li>
          <li><strong>Legal obligation:</strong> Compliance with tax, financial, and regulatory requirements</li>
        </ul>

        <h2>5. Data Protection — India (DPDP Act 2023)</h2>
        <p>For users in India, we comply with the Digital Personal Data Protection Act, 2023:</p>
        <ul>
          <li>We process your personal data only for lawful purposes with your consent</li>
          <li>You have the right to access, correct, and erase your personal data</li>
          <li>You may withdraw consent at any time by contacting <a href="mailto:privacy@viloras.in">privacy@viloras.in</a></li>
          <li>We appoint a Data Protection Officer reachable at <a href="mailto:dpo@viloras.in">dpo@viloras.in</a></li>
          <li>We do not transfer your data outside India without adequate safeguards</li>
          <li>In case of a data breach, we will notify affected users within 72 hours</li>
        </ul>

        <h2>6. Sharing Your Information</h2>
        <p>We share your information in the following circumstances:</p>
        <ul>
          <li><strong>With hosts/guests:</strong> Name, profile photo, and booking details are shared to complete your reservation</li>
          <li><strong>Service providers:</strong> Razorpay (payments), AWS S3 (photo storage), Resend (email), Clerk (authentication), Supabase (database), Vercel (hosting)</li>
          <li><strong>Legal requirements:</strong> When required by law, court order, or government authority</li>
          <li><strong>Business transfers:</strong> In case of merger, acquisition, or sale of assets</li>
        </ul>
        <p>We do not sell your personal data to third parties.</p>

        <h2>7. Data Retention</h2>
        <ul>
          <li>Account data is retained while your account is active</li>
          <li>Booking records are retained for 7 years for legal and tax compliance</li>
          <li>Marketing data is retained until you unsubscribe or withdraw consent</li>
          <li>You may request deletion of your account at any time</li>
        </ul>

        <h2>8. Cookies</h2>
        <p>We use the following types of cookies:</p>
        <ul>
          <li><strong>Essential cookies:</strong> Required for the platform to function (login, security)</li>
          <li><strong>Analytics cookies:</strong> Help us understand how users interact with Vilora's</li>
          <li><strong>Marketing cookies:</strong> Used to show relevant advertisements (with consent)</li>
        </ul>
        <p>You can manage cookie preferences in your browser settings or via our Cookie Settings page.</p>

        <h2>9. Your Rights</h2>
        <p>Depending on your location, you may have the following rights:</p>
        <ul>
          <li><strong>Access:</strong> Request a copy of your personal data</li>
          <li><strong>Correction:</strong> Correct inaccurate or incomplete data</li>
          <li><strong>Erasure:</strong> Request deletion of your data ("right to be forgotten")</li>
          <li><strong>Portability:</strong> Receive your data in a machine-readable format</li>
          <li><strong>Objection:</strong> Object to processing based on legitimate interests</li>
          <li><strong>Restriction:</strong> Request restriction of processing in certain circumstances</li>
          <li><strong>Withdraw consent:</strong> At any time, for consent-based processing</li>
        </ul>
        <p>To exercise these rights, contact us at <a href="mailto:privacy@viloras.in">privacy@viloras.in</a>. We will respond within 30 days.</p>

        <h2>10. International Data Transfers</h2>
        <p>Vilora's operates globally. Your data may be transferred to and processed in countries outside your home country. We ensure adequate safeguards are in place, including Standard Contractual Clauses (SCCs) for EU/UK transfers and compliance with applicable Indian data localisation requirements.</p>

        <h2>11. Children's Privacy</h2>
        <p>Vilora's is not directed at children under 18 years of age. We do not knowingly collect personal data from minors. If you believe a minor has provided us with personal data, please contact us at <a href="mailto:privacy@viloras.in">privacy@viloras.in</a>.</p>

        <h2>12. Security</h2>
        <p>We implement industry-standard security measures including SSL/TLS encryption, secure payment processing via Razorpay, access controls, and regular security audits. However, no system is completely secure, and we cannot guarantee absolute security.</p>

        <h2>13. Contact Us</h2>
        <p>For privacy-related queries, contact:</p>
        <ul>
          <li>Email: <a href="mailto:privacy@viloras.in">privacy@viloras.in</a></li>
          <li>Data Protection Officer: <a href="mailto:dpo@viloras.in">dpo@viloras.in</a></li>
          <li>General: <a href="mailto:support@viloras.in">support@viloras.in</a></li>
        </ul>
        <p>If you are in the EU/UK and unsatisfied with our response, you have the right to lodge a complaint with your local data protection authority.</p>

        <div className="legal-links">
          <Link href="/terms" className="legal-link">Terms of Service</Link>
          <Link href="/cookies" className="legal-link">Cookie Settings</Link>
          <Link href="/" className="legal-link">← Back to Vilora's</Link>
        </div>
      </div>
    </main>
  );
}