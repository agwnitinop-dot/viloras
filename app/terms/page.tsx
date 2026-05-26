"use client";

import Link from "next/link";

export default function TermsOfService() {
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
        .warning-box { background: rgba(200,60,60,0.05); border: 1px solid rgba(200,60,60,0.2); border-radius: 14px; padding: 20px 24px; margin: 24px 0; }
        .warning-box p { color: rgba(255,150,150,0.8); margin-bottom: 0; }
        .legal-links { display: flex; gap: 24px; margin-top: 48px; padding-top: 32px; border-top: 1px solid rgba(255,255,255,0.05); flex-wrap: wrap; }
        .legal-link { font-family: 'DM Sans', sans-serif; font-size: 13px; color: rgba(255,255,255,0.3); text-decoration: none; transition: color 0.2s; }
        .legal-link:hover { color: #c9a96e; }
        @media (max-width: 768px) { .content { padding: 40px 24px 80px; } h1 { font-size: 36px; } .nav { padding: 0 24px; } }
      `}</style>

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
        <h1>Terms of <em style={{ color: "#c9a96e" }}>Service</em></h1>
        <p className="meta">Last updated: May 25, 2026 · Effective date: January 1, 2026</p>

        <div className="highlight-box">
          <p>Please read these Terms of Service carefully before using Vilora's. By accessing or using our platform, you agree to be bound by these terms. These terms apply globally including to users in India, the EU, the UK, the US, and all other jurisdictions.</p>
        </div>

        <h2>1. About Vilora's</h2>
        <p>Vilora's is an online marketplace that connects guests seeking luxury accommodation with hosts offering properties for short-term rental. Vilora's acts as an intermediary and is not a party to the rental agreement between guests and hosts.</p>

        <h2>2. Eligibility</h2>
        <ul>
          <li>You must be at least 18 years old to use Vilora's</li>
          <li>You must have the legal capacity to enter into binding contracts</li>
          <li>You must not be prohibited from using our services under applicable law</li>
          <li>By using Vilora's, you represent and warrant that you meet these requirements</li>
        </ul>

        <h2>3. User Accounts</h2>
        <h3>3.1 Account Registration</h3>
        <p>You must create an account to make or receive bookings. You agree to provide accurate, current, and complete information. You are responsible for maintaining the confidentiality of your account credentials.</p>
        <h3>3.2 Account Termination</h3>
        <p>Vilora's reserves the right to suspend or terminate accounts that violate these Terms, engage in fraudulent activity, or pose a risk to our community.</p>

        <h2>4. Bookings & Payments</h2>
        <h3>4.1 Booking Process</h3>
        <p>When you book a property, you enter into a rental agreement directly with the host. Vilora's facilitates the transaction but is not a party to this agreement.</p>
        <h3>4.2 Payments</h3>
        <ul>
          <li>All payments are processed securely via Razorpay</li>
          <li>Prices are displayed in USD; INR conversion is approximate</li>
          <li>Vilora's charges a service fee on each booking (displayed before payment)</li>
          <li>Hosts receive payouts after the guest's check-in, minus Vilora's commission (10%)</li>
        </ul>
        <h3>4.3 Taxes</h3>
        <p>For users in India, GST may be applicable on service fees as per the GST Act. Hosts are responsible for compliance with local tax regulations including GST registration if applicable.</p>

        <h2>5. Cancellation Policy</h2>
        <h3>5.1 Guest Cancellations</h3>
        <ul>
          <li><strong>Free cancellation:</strong> Cancel within 48 hours of booking for a full refund</li>
          <li><strong>7+ days before check-in:</strong> 50% refund of accommodation cost</li>
          <li><strong>Less than 7 days:</strong> No refund unless host agrees</li>
        </ul>
        <h3>5.2 Host Cancellations</h3>
        <p>If a host cancels a confirmed booking, the guest receives a full refund. Hosts who repeatedly cancel may face penalties including removal from the platform.</p>

        <h2>6. Host Responsibilities</h2>
        <ul>
          <li>Provide accurate property descriptions, photos, and pricing</li>
          <li>Maintain the property in a safe and clean condition</li>
          <li>Comply with all local laws, regulations, and zoning requirements</li>
          <li>Obtain necessary licenses and permits for short-term rentals</li>
          <li>Pay applicable taxes including GST (India) or equivalent</li>
          <li>Respond to booking requests within 24 hours</li>
          <li>Not discriminate against guests based on race, religion, gender, nationality, or any protected characteristic</li>
        </ul>

        <h2>7. Guest Responsibilities</h2>
        <ul>
          <li>Treat the property and host's belongings with respect</li>
          <li>Comply with house rules set by the host</li>
          <li>Not exceed the maximum number of guests specified in the listing</li>
          <li>Report any damage to the host and Vilora's promptly</li>
          <li>Vacate the property by the agreed check-out time</li>
          <li>Not engage in illegal activities on the premises</li>
        </ul>

        <h2>8. Prohibited Activities</h2>
        <div className="warning-box">
          <p>The following activities are strictly prohibited on Vilora's and may result in immediate account termination and legal action.</p>
        </div>
        <ul>
          <li>Providing false or misleading information</li>
          <li>Using Vilora's for commercial purposes other than legitimate hosting</li>
          <li>Attempting to circumvent Vilora's platform to avoid service fees</li>
          <li>Harassment, abuse, or threatening behaviour towards other users</li>
          <li>Posting illegal content or content that violates third-party rights</li>
          <li>Using automated tools to scrape or misuse the platform</li>
          <li>Money laundering or fraudulent payment activity</li>
        </ul>

        <h2>9. Intellectual Property</h2>
        <p>All content on Vilora's including logos, trademarks, designs, and software is owned by Vilora's or its licensors. You may not reproduce, distribute, or create derivative works without our written permission. By uploading photos or content, you grant Vilora's a non-exclusive licence to use that content on our platform.</p>

        <h2>10. Limitation of Liability</h2>
        <p>To the maximum extent permitted by law:</p>
        <ul>
          <li>Vilora's is not liable for disputes between guests and hosts</li>
          <li>Vilora's is not responsible for property damage, personal injury, or loss of belongings</li>
          <li>Our total liability shall not exceed the amount paid by you in the 12 months preceding the claim</li>
          <li>We are not liable for indirect, consequential, or punitive damages</li>
        </ul>
        <p>Nothing in these Terms limits liability for fraud, death, or personal injury caused by negligence.</p>

        <h2>11. Governing Law & Dispute Resolution</h2>
        <h3>For users in India:</h3>
        <p>These Terms are governed by the laws of India. Disputes shall be subject to the exclusive jurisdiction of courts in Mumbai, Maharashtra. Consumer disputes may be referred to the Consumer Disputes Redressal Commission as per the Consumer Protection Act, 2019.</p>
        <h3>For users in the EU/UK:</h3>
        <p>EU/UK users may also have rights under applicable consumer protection laws. Nothing in these Terms affects your statutory rights as a consumer.</p>
        <h3>For users in the US:</h3>
        <p>US users agree to binding arbitration for disputes, except for claims eligible for small claims court.</p>

        <h2>12. Changes to Terms</h2>
        <p>We may update these Terms from time to time. We will notify you of material changes via email or a prominent notice on the platform. Continued use after changes constitutes acceptance of the new Terms.</p>

        <h2>13. Contact</h2>
        <p>For legal queries: <a href="mailto:legal@viloras.in">legal@viloras.in</a></p>
        <p>For support: <a href="mailto:support@viloras.in">support@viloras.in</a></p>

        <div className="legal-links">
          <Link href="/privacy" className="legal-link">Privacy Policy</Link>
          <Link href="/cookies" className="legal-link">Cookie Settings</Link>
          <Link href="/" className="legal-link">← Back to Vilora's</Link>
        </div>
      </div>
    </main>
  );
}