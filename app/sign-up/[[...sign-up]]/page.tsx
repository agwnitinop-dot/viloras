import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#080808",
    }}>
      <SignUp appearance={{
        variables: {
          colorPrimary: '#c9a96e',
          colorBackground: '#111111',
          colorText: '#ffffff',
          colorTextSecondary: 'rgba(255,255,255,0.45)',
          colorInputBackground: '#1a1a1a',
          colorInputText: '#ffffff',
          borderRadius: '12px',
        },
      }} />
    </div>
  )
}