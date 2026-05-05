import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#080808",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500&family=DM+Sans:wght@300;400;500;600&display=swap');

        /* Card */
        .cl-card {
          background: #111111 !important;
          border: 1px solid rgba(201,169,110,0.25) !important;
          border-radius: 20px !important;
          box-shadow: 0 32px 80px rgba(0,0,0,0.8) !important;
          padding: 8px !important;
        }

        /* Header title */
        .cl-headerTitle {
          font-family: 'Cormorant Garamond', serif !important;
          font-size: 28px !important;
          font-weight: 400 !important;
          color: #ffffff !important;
          letter-spacing: -0.5px !important;
        }

        /* Header subtitle */
        .cl-headerSubtitle {
          font-family: 'DM Sans', sans-serif !important;
          color: rgba(255,255,255,0.45) !important;
          font-size: 14px !important;
        }

        /* Social buttons (Google, Apple) */
        .cl-socialButtonsBlockButton {
          background: #1a1a1a !important;
          border: 1px solid rgba(255,255,255,0.1) !important;
          border-radius: 12px !important;
          color: #ffffff !important;
          font-family: 'DM Sans', sans-serif !important;
          font-size: 14px !important;
          transition: all 0.2s !important;
        }
        .cl-socialButtonsBlockButton:hover {
          background: #222222 !important;
          border-color: rgba(201,169,110,0.3) !important;
        }
        .cl-socialButtonsBlockButtonText {
          color: #ffffff !important;
          font-weight: 500 !important;
        }

        /* Divider */
        .cl-dividerText {
          color: rgba(255,255,255,0.25) !important;
          font-family: 'DM Sans', sans-serif !important;
          font-size: 12px !important;
        }
        .cl-dividerLine {
          background: rgba(255,255,255,0.08) !important;
        }

        /* Labels */
        .cl-formFieldLabel {
          color: rgba(255,255,255,0.7) !important;
          font-family: 'DM Sans', sans-serif !important;
          font-size: 13px !important;
          font-weight: 500 !important;
          letter-spacing: 0.3px !important;
        }

        /* Input fields */
        .cl-formFieldInput {
          background: #1a1a1a !important;
          border: 1px solid rgba(255,255,255,0.1) !important;
          border-radius: 10px !important;
          color: #ffffff !important;
          font-family: 'DM Sans', sans-serif !important;
          font-size: 14px !important;
          padding: 12px 16px !important;
          transition: border-color 0.2s !important;
        }
        .cl-formFieldInput:focus {
          border-color: rgba(201,169,110,0.5) !important;
          outline: none !important;
          box-shadow: 0 0 0 3px rgba(201,169,110,0.08) !important;
        }
        .cl-formFieldInput::placeholder {
          color: rgba(255,255,255,0.2) !important;
        }

        /* Continue / Submit button */
        .cl-formButtonPrimary {
          background: linear-gradient(135deg, #c9a96e, #a07840) !important;
          color: #080808 !important;
          font-family: 'DM Sans', sans-serif !important;
          font-weight: 700 !important;
          font-size: 13px !important;
          letter-spacing: 1.5px !important;
          text-transform: uppercase !important;
          border-radius: 40px !important;
          border: none !important;
          padding: 14px !important;
          transition: all 0.3s !important;
          box-shadow: 0 4px 20px rgba(201,169,110,0.25) !important;
        }
        .cl-formButtonPrimary:hover {
          opacity: 0.9 !important;
          box-shadow: 0 8px 28px rgba(201,169,110,0.4) !important;
          transform: translateY(-1px) !important;
        }

        /* "Use phone" link */
        .cl-formFieldAction {
          color: #c9a96e !important;
          font-family: 'DM Sans', sans-serif !important;
          font-size: 13px !important;
        }

        /* Footer links (Sign up, etc.) */
        .cl-footerActionLink {
          color: #c9a96e !important;
          font-family: 'DM Sans', sans-serif !important;
          font-weight: 600 !important;
        }
        .cl-footerActionText {
          color: rgba(255,255,255,0.35) !important;
          font-family: 'DM Sans', sans-serif !important;
        }

        /* "Secured by Clerk" */
        .cl-footer {
          background: transparent !important;
        }
        .cl-internal-b3fm6y {
          color: rgba(255,255,255,0.2) !important;
        }
      `}</style>

      <SignIn
        appearance={{
          variables: {
            colorPrimary: '#c9a96e',
            colorBackground: '#111111',
            colorText: '#ffffff',
            colorTextSecondary: 'rgba(255,255,255,0.45)',
            colorInputBackground: '#1a1a1a',
            colorInputText: '#ffffff',
            borderRadius: '12px',
            fontFamily: 'DM Sans, sans-serif',
          },
        }}
      />
    </div>
  )
}