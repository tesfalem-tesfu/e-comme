import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Instagram, Twitter, Mail, Phone, MapPin, ShoppingBag, ArrowRight, Heart, CheckCircle } from 'lucide-react'
import api from '../services/api'

const Footer: React.FC = () => {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'exists'>('idle')
  const [msg, setMsg] = useState('')

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setStatus('loading')
    try {
      await api.post('/newsletter/subscribe', { email })
      setStatus('success')
      setMsg('You\'re subscribed!')
      setEmail('')
    } catch (err: any) {
      const error = err.response?.data?.error || ''
      if (err.response?.status === 409) {
        setStatus('exists')
        setMsg('Already subscribed!')
      } else {
        setStatus('error')
        setMsg(error || 'Something went wrong')
      }
    }
    setTimeout(() => setStatus('idle'), 4000)
  }
  return (
    <footer className="site-footer">
      {/* Top accent bar */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />

      {/* Newsletter strip */}
      <div className="bg-gradient-to-r from-violet-600 to-blue-600 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            {/* Newsletter */}
            <div className="flex flex-col sm:flex-row items-center gap-6 w-full lg:w-auto">
              <div className="shrink-0 text-center sm:text-left">
                <h3 className="text-xl font-bold text-white mb-1">Stay in the loop</h3>
                <p className="text-violet-100 text-sm">Get deals, new arrivals and exclusive offers.</p>
              </div>
              <form className="flex flex-col gap-2 w-full sm:w-auto" onSubmit={handleSubscribe}>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    disabled={status === 'loading' || status === 'success'}
                    className="flex-1 sm:w-56 px-4 py-2.5 bg-white/20 rounded-xl border border-white/30 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 text-sm disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={status === 'loading' || status === 'success'}
                    className="px-5 py-2.5 bg-white text-violet-700 rounded-xl text-sm font-medium hover:bg-violet-50 transition-all flex items-center gap-2 shrink-0 disabled:opacity-60"
                  >
                    {status === 'loading' ? (
                      <span className="w-4 h-4 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
                    ) : status === 'success' ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <><span>Subscribe</span><ArrowRight className="w-4 h-4" /></>
                    )}
                  </button>
                </div>
                {status !== 'idle' && status !== 'loading' && (
                  <p className={`text-xs px-1 ${status === 'success' || status === 'exists' ? 'text-green-200' : 'text-red-200'}`}>
                    {msg}
                  </p>
                )}
              </form>
            </div>

            {/* Divider */}
            <div className="hidden lg:block w-px h-12 bg-white/20 shrink-0" />

            {/* Payment logos */}
            <div className="flex flex-col items-center lg:items-end gap-2 shrink-0">
              <p className="text-xs text-white/70 font-medium">Secure payments</p>
              <div className="flex items-center gap-2 flex-wrap justify-center lg:justify-end">
                {/* Visa */}
                <div className="bg-white rounded-md px-2.5 py-1.5 flex items-center justify-center h-8 w-14">
                  <svg viewBox="0 0 48 16" className="h-4 w-auto" fill="none">
                    <path d="M18.5 1.5L15 14.5H11.5L15 1.5H18.5Z" fill="#1A1F71"/>
                    <path d="M31.5 1.8C30.8 1.5 29.7 1.2 28.3 1.2C24.8 1.2 22.3 3 22.3 5.6C22.3 7.5 24 8.6 25.3 9.2C26.6 9.9 27 10.3 27 10.9C27 11.8 25.9 12.2 24.9 12.2C23.5 12.2 22.7 12 21.5 11.5L21 11.2L20.5 14.2C21.4 14.6 23 15 24.7 15C28.4 15 30.8 13.2 30.8 10.4C30.8 8.9 29.9 7.7 27.9 6.8C26.7 6.2 26 5.8 26 5.1C26 4.5 26.7 3.9 28.1 3.9C29.3 3.9 30.2 4.1 30.9 4.4L31.2 4.6L31.5 1.8Z" fill="#1A1F71"/>
                    <path d="M36 1.5H33.3C32.5 1.5 31.9 1.7 31.6 2.5L26.5 14.5H30.2L31 12.3H35.4L35.8 14.5H39L36 1.5ZM32 9.5L33.5 5.3L34.4 9.5H32Z" fill="#1A1F71"/>
                    <path d="M10.5 1.5L7 10.2L6.6 8.3C5.9 6.1 3.8 3.7 1.5 2.5L4.7 14.5H8.4L14.2 1.5H10.5Z" fill="#1A1F71"/>
                    <path d="M3.8 1.5H-0.2L-0.3 1.7C2.9 2.5 5.1 4.4 6 6.8L5 2.6C4.8 1.8 4.3 1.5 3.8 1.5Z" fill="#F9A533"/>
                  </svg>
                </div>
                {/* Mastercard */}
                <div className="bg-white rounded-md px-2 py-1.5 flex items-center justify-center h-8 w-14">
                  <svg viewBox="0 0 38 24" className="h-5 w-auto">
                    <circle cx="15" cy="12" r="10" fill="#EB001B"/>
                    <circle cx="23" cy="12" r="10" fill="#F79E1B"/>
                    <path d="M19 5.8A10 10 0 0 1 22.8 12 10 10 0 0 1 19 18.2 10 10 0 0 1 15.2 12 10 10 0 0 1 19 5.8Z" fill="#FF5F00"/>
                  </svg>
                </div>
                {/* PayPal */}
                <div className="bg-white rounded-md px-2.5 py-1.5 flex items-center justify-center h-8 w-16">
                  <svg viewBox="0 0 80 24" className="h-4 w-auto">
                    <path d="M9.5 2H19c4.5 0 7.5 2 6.5 7C24.5 14 21 16 16.5 16H14L12.5 22H7L9.5 2Z" fill="#003087"/>
                    <path d="M14 16H16.5C21 16 24.5 14 25.5 9C26.5 4 23.5 2 19 2H9.5L7 22H12.5L14 16Z" fill="#009CDE"/>
                    <path d="M30 6H39.5c4.5 0 7.5 2 6.5 7C45 18 41.5 20 37 20H34.5L33 26H27.5L30 6Z" fill="#003087"/>
                    <path d="M34.5 20H37C41.5 20 45 18 46 13C47 8 44 6 39.5 6H30L27.5 26H33L34.5 20Z" fill="#009CDE"/>
                  </svg>
                </div>
                {/* Apple Pay */}
                <div className="bg-black rounded-md px-2.5 py-1.5 flex items-center justify-center h-8 w-16">
                  <svg viewBox="0 0 50 20" className="h-4 w-auto" fill="white">
                    <path d="M9.5 3.5C8.8 4.3 7.7 4.9 6.7 4.8 6.6 3.8 7.1 2.7 7.8 2 8.5 1.2 9.7 0.6 10.6 0.6 10.7 1.7 10.2 2.7 9.5 3.5ZM10.6 5C9.1 4.9 7.8 5.8 7 5.8 6.2 5.8 5.1 5 3.8 5 2.1 5 0.5 6 -0.3 7.6 -1.9 10.8 -0.7 15.6 0.9 18.2 1.7 19.5 2.7 20.9 4 20.9 5.3 20.9 5.8 20.1 7.3 20.1 8.8 20.1 9.2 20.9 10.6 20.9 11.9 20.9 12.8 19.6 13.6 18.3 14.5 16.8 14.9 15.4 14.9 15.3 14.9 12.3 13.7 10.8 11.5 10.8 10.2 10.8 9.2 11.6 8.4 11.6 7.6 11.6 6.7 10.8 5.6 10.8 5.1 10.8 4.8 10.8 4.5 10.8L10.6 5Z"/>
                    <path d="M20 6.5V19.5H22V14.5H25.5C28.5 14.5 30.5 12.5 30.5 10.5 30.5 8.5 28.5 6.5 25.5 6.5H20ZM22 8.5H25C27 8.5 28.5 9.3 28.5 10.5 28.5 11.7 27 12.5 25 12.5H22V8.5Z"/>
                    <path d="M35 9.5C32.5 9.5 31 11 31 13.5 31 16 32.5 17.5 35 17.5 36.2 17.5 37.2 17 37.8 16.2V17.5H39.5V9.5H37.8V10.8C37.2 10 36.2 9.5 35 9.5ZM35.5 11.5C37 11.5 38 12.3 38 13.5 38 14.7 37 15.5 35.5 15.5 34 15.5 33 14.7 33 13.5 33 12.3 34 11.5 35.5 11.5Z"/>
                    <path d="M41 9.5V19.5H43V16.2C43.6 17 44.6 17.5 45.8 17.5 48.3 17.5 49.8 16 49.8 13.5 49.8 11 48.3 9.5 45.8 9.5 44.6 9.5 43.6 10 43 10.8V9.5H41ZM45.3 11.5C46.8 11.5 47.8 12.3 47.8 13.5 47.8 14.7 46.8 15.5 45.3 15.5 43.8 15.5 42.8 14.7 42.8 13.5 42.8 12.3 43.8 11.5 45.3 11.5Z"/>
                  </svg>
                </div>
                {/* Google Pay */}
                <div className="bg-white rounded-md px-2.5 py-1.5 flex items-center justify-center h-8 w-16 border border-gray-200">
                  <svg viewBox="0 0 60 24" className="h-4 w-auto">
                    <path d="M28.5 12.3C28.5 15.8 25.7 18.5 22.2 18.5C18.7 18.5 15.9 15.8 15.9 12.3C15.9 8.8 18.7 6 22.2 6C24.1 6 25.7 6.7 26.9 7.9L25.1 9.7C24.3 8.9 23.3 8.5 22.2 8.5C20.1 8.5 18.4 10.2 18.4 12.3C18.4 14.4 20.1 16.1 22.2 16.1C24.1 16.1 25.3 15.1 25.7 13.8H22.2V11.4H28.4C28.5 11.7 28.5 12 28.5 12.3Z" fill="#4285F4"/>
                    <path d="M38 8.2H35.5V6H33V8.2H30.5V10.7H33V16H35.5V10.7H38V8.2Z" fill="#34A853"/>
                    <path d="M44.5 8C42.1 8 40.1 9.9 40.1 12.3C40.1 14.7 42.1 16.6 44.5 16.6C46.9 16.6 48.9 14.7 48.9 12.3C48.9 9.9 46.9 8 44.5 8ZM44.5 14.2C43.4 14.2 42.6 13.4 42.6 12.3C42.6 11.2 43.4 10.4 44.5 10.4C45.6 10.4 46.4 11.2 46.4 12.3C46.4 13.4 45.6 14.2 44.5 14.2Z" fill="#FBBC05"/>
                    <path d="M55 8C52.6 8 50.6 9.9 50.6 12.3C50.6 14.7 52.6 16.6 55 16.6C57.4 16.6 59.4 14.7 59.4 12.3C59.4 9.9 57.4 8 55 8ZM55 14.2C53.9 14.2 53.1 13.4 53.1 12.3C53.1 11.2 53.9 10.4 55 10.4C56.1 10.4 56.9 11.2 56.9 12.3C56.9 13.4 56.1 14.2 55 14.2Z" fill="#EA4335"/>
                  </svg>
                </div>
                {/* Stripe */}
                <div className="bg-white rounded-md px-2.5 py-1.5 flex items-center justify-center h-8 w-14">
                  <svg viewBox="0 0 60 25" className="h-4 w-auto">
                    <path d="M27.5 10.2C27.5 8.5 28.9 7.8 31 7.8C33.9 7.8 37.5 8.7 40.4 10.2V3.5C37.2 2.2 34.1 1.7 31 1.7C23.8 1.7 19 5.4 19 11.5C19 21 32.5 19.4 32.5 23.7C32.5 25.7 30.8 26.4 28.6 26.4C25.4 26.4 21.4 25.1 18.2 23.4V30.2C21.7 31.7 25.2 32.4 28.6 32.4C36 32.4 41 28.8 41 22.6C41 12.4 27.5 14.3 27.5 10.2Z" fill="#635BFF"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-white" />
                </div>
                <span className="text-2xl font-bold text-white">TESFALEMSHOPPING</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed mb-5">
                Your trusted destination for quality products at unbeatable prices. Shop smarter, live better.
              </p>
              <div className="flex gap-3">
                <a href="https://instagram.com/markostesfalem" target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 bg-white/10 border border-white/20 rounded-lg flex items-center justify-center text-gray-300 hover:text-pink-400 hover:border-pink-500/40 transition-all">
                  <Instagram className="w-4 h-4" />
                </a>
                <a href="https://x.com/MarkosTesfu" target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 bg-white/10 border border-white/20 rounded-lg flex items-center justify-center text-gray-300 hover:text-blue-400 hover:border-blue-500/40 transition-all">
                  <Twitter className="w-4 h-4" />
                </a>
                <a href="https://t.me/tesfu_22" target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 bg-white/10 border border-white/20 rounded-lg flex items-center justify-center text-gray-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.64-.203-.658-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.941z"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Shop */}
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-widest mb-5">Shop</h4>
              <ul className="space-y-3">
                {[
                  { to: '/products', label: 'All Products' },
                  { to: '/products?featured=true', label: 'Featured' },
                  { to: '/products?sort=price-asc', label: 'Best Deals' },
                  { to: '/products?sort=rating-desc', label: 'Top Rated' },
                  { to: '/cart', label: 'My Cart' },
                  { to: '/wishlist', label: 'Wishlist' },
                ].map(l => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-sm text-gray-400 hover:text-purple-400 transition-colors flex items-center gap-1.5 group">
                      <span className="w-1 h-1 rounded-full bg-purple-500/40 group-hover:bg-purple-400 transition-colors" />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-widest mb-5">Company</h4>
              <ul className="space-y-3">
                {[
                  { to: '/about', label: 'About Us' },
                  { to: '/contact', label: 'Contact' },
                  { to: '/faq', label: 'FAQ' },
                  { to: '/shipping', label: 'Shipping Info' },
                  { to: '/returns', label: 'Returns' },
                  { to: '/privacy', label: 'Privacy Policy' },
                  { to: '/terms', label: 'Terms of Service' },
                ].map(l => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-sm text-gray-400 hover:text-blue-400 transition-colors flex items-center gap-1.5 group">
                      <span className="w-1 h-1 rounded-full bg-blue-500/40 group-hover:bg-blue-400 transition-colors" />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-widest mb-5">Contact</h4>
              <ul className="space-y-4">
                <li>
                  <a href="mailto:tesfutesfalemmarkos@gmail.com"
                    className="flex items-start gap-3 text-sm text-gray-400 hover:text-white transition-colors group">
                    <div className="w-8 h-8 bg-white/10 border border-white/20 rounded-lg flex items-center justify-center shrink-0 group-hover:border-purple-500/40 transition-colors">
                      <Mail className="w-3.5 h-3.5 text-purple-400" />
                    </div>
                    <span className="break-all">tesfutesfalemmarkos@gmail.com</span>
                  </a>
                </li>
                <li>
                  <a href="tel:+251993325152"
                    className="flex items-center gap-3 text-sm text-gray-400 hover:text-white transition-colors group">
                    <div className="w-8 h-8 bg-white/10 border border-white/20 rounded-lg flex items-center justify-center shrink-0 group-hover:border-blue-500/40 transition-colors">
                      <Phone className="w-3.5 h-3.5 text-blue-400" />
                    </div>
                    +251 993 325 152
                  </a>
                </li>
                <li>
                  <div className="flex items-start gap-3 text-sm text-gray-400">
                    <div className="w-8 h-8 bg-white/10 border border-white/20 rounded-lg flex items-center justify-center shrink-0">
                      <MapPin className="w-3.5 h-3.5 text-pink-400" />
                    </div>
                    Addis Ababa, Ethiopia
                  </div>
                </li>
              </ul>

              {/* Trust badges */}
              <div className="mt-6 flex flex-wrap gap-2">
                {['SSL Secure', '24/7 Support', 'Free Returns'].map(b => (
                  <span key={b} className="text-xs px-2.5 py-1 bg-white/10 border border-white/20 rounded-full text-gray-400">
                    ✓ {b}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-500">
              © {new Date().getFullYear()} TESFALEMSHOPPING. All rights reserved.
            </p>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              Made with <Heart className="w-3 h-3 text-red-400 fill-red-400" /> by Markos Tesfalem
            </p>
            <div className="flex gap-4">
              <Link to="/privacy" className="text-xs text-gray-500 hover:text-white transition-colors">Privacy</Link>
              <Link to="/terms" className="text-xs text-gray-500 hover:text-white transition-colors">Terms</Link>
              <Link to="/contact" className="text-xs text-gray-500 hover:text-white transition-colors">Contact</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
