"use client";

import { useAuth, useUser, SignInButton, UserButton } from '@clerk/nextjs'

export default function Navbar() {
  const { isSignedIn } = useAuth()
  const { user } = useUser()

  return (
    <nav className="flex items-center justify-between px-8 py-5 bg-black border-b border-yellow-900/30">
      
      {/* Logo */}
      <h1 className="text-xl font-bold italic text-yellow-500 tracking-widest">
        Vilora's
      </h1>

      {/* Nav Links */}
      <div className="space-x-8 hidden md:flex text-sm text-gray-300">
        <a href="/" className="hover:text-yellow-500 transition-colors">Home</a>
        <a href="#" className="hover:text-yellow-500 transition-colors">Explore</a>
        <a href="#" className="hover:text-yellow-500 transition-colors">Contact</a>
      </div>

      {/* Auth Buttons */}
      <div className="flex items-center gap-4">
        {!isSignedIn ? (
          <SignInButton mode="modal">
            <button className="px-5 py-2 bg-yellow-500 text-black font-bold rounded-full hover:bg-yellow-400 transition-all text-sm">
              Sign In
            </button>
          </SignInButton>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400">{user?.firstName}</span>
            <UserButton appearance={{ variables: { colorPrimary: '#D4AF37' } }} />
          </div>
        )}
      </div>

    </nav>
  )
}