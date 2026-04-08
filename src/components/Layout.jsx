import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, FileText, Wand2, ShieldCheck, Printer, Home } from 'lucide-react'
import Logo from './Logo'
import { DisclaimerBanner } from './Disclaimer'

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/fact-builder', label: 'Build Your Case', icon: FileText },
  { to: '/prompt-builder', label: 'Safe Prompts', icon: Wand2 },
  { to: '/red-flag-checker', label: 'Red-Flag Checker', icon: ShieldCheck },
  { to: '/court-packet', label: 'Court Packet', icon: Printer },
]

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col bg-surface-50">
      {/* Disclaimer banner */}
      <DisclaimerBanner />

      {/* Header */}
      <header className="bg-white border-b border-surface-200 sticky top-0 z-50 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="no-underline">
              <Logo size="md" />
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(({ to, label, icon: Icon }) => {
                const active = location.pathname === to
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors no-underline ${
                      active
                        ? 'bg-brand-50 text-brand-700'
                        : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                )
              })}
            </nav>

            {/* Mobile toggle */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-surface-100"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-surface-200 bg-white">
            <nav className="px-4 py-3 space-y-1">
              {navItems.map(({ to, label, icon: Icon }) => {
                const active = location.pathname === to
                return (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium no-underline ${
                      active
                        ? 'bg-brand-50 text-brand-700'
                        : 'text-surface-600 hover:bg-surface-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                )
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-surface-900 text-surface-400 py-10 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <Logo size="sm" showText dark />
            <p className="text-xs text-center md:text-right max-w-md leading-relaxed">
              Pro-Se Pro is an educational tool for informational purposes only.
              It does <strong className="text-warning-500">NOT</strong> provide
              legal advice. No attorney-client relationship is created. Always
              consult a licensed attorney.
            </p>
          </div>
          <div className="mt-6 pt-6 border-t border-surface-700 text-center text-xs text-surface-500">
            &copy; {new Date().getFullYear()} Pro-Se Pro. All rights reserved. Not a law firm.
          </div>
        </div>
      </footer>
    </div>
  )
}
