'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'glass border-b border-white/6 shadow-xl shadow-black/20'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl gradient-text tracking-tight">
          PropFirmPassing
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            How It Works
          </Link>
          <Link href="/#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Pricing
          </Link>
          {user ? (
            <>
              <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Dashboard
              </Link>
              <button
                onClick={handleSignOut}
                className="px-4 py-2 text-sm glass rounded-lg border border-white/10 hover:border-white/20 transition-all text-muted-foreground hover:text-foreground"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Login
              </Link>
              <Link
                href="/signup"
                className="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all font-semibold glow-blue"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2 text-muted-foreground hover:text-foreground" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden glass border-b border-white/8"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              <Link href="/#how-it-works" onClick={() => setMobileOpen(false)} className="text-sm py-2.5 px-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/4 transition-all">How It Works</Link>
              <Link href="/#pricing" onClick={() => setMobileOpen(false)} className="text-sm py-2.5 px-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/4 transition-all">Pricing</Link>
              {user ? (
                <>
                  <Link href="/dashboard" className="text-sm py-2.5 px-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/4 transition-all">Dashboard</Link>
                  <button onClick={handleSignOut} className="text-sm py-2.5 px-3 rounded-lg text-left text-muted-foreground hover:text-foreground hover:bg-white/4 transition-all">Sign Out</button>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-sm py-2.5 px-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/4 transition-all">Login</Link>
                  <Link href="/signup" className="text-sm py-2.5 px-3 mt-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-center transition-all">Get Started</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
