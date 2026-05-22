import React, { useState, useEffect } from 'react'
import { Cookie, X } from 'lucide-react'
import { Link } from 'react-router-dom'

const CookieBanner: React.FC = () => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('cookie_consent')
    if (!consent) setTimeout(() => setVisible(true), 1500)
  }, [])

  const accept = () => { localStorage.setItem('cookie_consent', 'accepted'); setVisible(false) }
  const decline = () => { localStorage.setItem('cookie_consent', 'declined'); setVisible(false) }

  if (!visible) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-[200] animate-in slide-in-from-bottom-4 duration-300">
      <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-5 shadow-2xl">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
            <Cookie className="w-5 h-5 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-[hsl(var(--foreground))] text-sm mb-1">We use cookies 🍪</h3>
            <p className="text-xs text-[hsl(var(--muted-foreground))] leading-relaxed">
              We use cookies to improve your experience, analyze traffic, and personalize content.
              By clicking "Accept", you agree to our{' '}
              <Link to="/privacy" className="text-purple-500 hover:underline">Privacy Policy</Link>.
            </p>
          </div>
          <button onClick={decline} className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-2">
          <button onClick={decline}
            className="flex-1 py-2 rounded-lg border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] text-sm hover:bg-[hsl(var(--muted))] transition-colors">
            Decline
          </button>
          <button onClick={accept}
            className="flex-1 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-blue-500 text-white text-sm font-medium hover:from-purple-600 hover:to-blue-600 transition-all">
            Accept All
          </button>
        </div>
      </div>
    </div>
  )
}

export default CookieBanner
