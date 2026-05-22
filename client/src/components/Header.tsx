import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ShoppingCart, User, Menu, X, ChevronDown } from 'lucide-react'
import LiveSearch from './LiveSearch'

const CATEGORIES = [
  { label: 'Electronics', slug: 'electronics' },
  { label: 'Home Appliances', slug: 'home-appliances' },
  { label: 'Shoes', slug: 'shoes' },
  { label: "Men's Clothing", slug: 'mens-clothing' },
  { label: 'Furniture', slug: 'furniture' },
  { label: 'Beauty & Health', slug: 'beauty-health' },
  { label: 'Baby & Maternity', slug: 'baby-maternity' },
  { label: 'Luggages & Bags', slug: 'luggages-bags' },
  { label: 'Toys & Games', slug: 'toys-games' },
  { label: 'Special Occasion Costume', slug: 'special-occasion-costume' },
]

const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = React.useState(false)
  const [catsOpen, setCatsOpen] = React.useState(false)
  const [mobileCatsOpen, setMobileCatsOpen] = React.useState(false)
  const catRef = React.useRef<HTMLDivElement>(null)

  const handleLogout = () => { logout(); navigate('/'); setIsMenuOpen(false) }

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) {
        setCatsOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 site-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20 gap-4">
            {/* Logo */}
            <Link to="/" className="shrink-0">
              <span className="text-2xl font-bold gradient-text">TESFALEMSHOPING</span>
            </Link>

            {/* Live Search — Desktop */}
            <div className="hidden md:flex flex-1 max-w-lg">
              <LiveSearch />
            </div>

            {/* Nav — Desktop */}
            <nav className="hidden md:flex items-center gap-5 shrink-0">
              <Link to="/products" className="text-foreground hover:text-purple-500 transition-colors text-sm font-medium">All Products</Link>
              <Link to="/cart" className="text-foreground hover:text-purple-500 transition-colors">
                <ShoppingCart className="h-5 w-5" />
              </Link>
              {isAuthenticated ? (
                <div className="relative group">
                  <button className="flex items-center gap-2 text-foreground hover:text-purple-500 transition-colors text-sm">
                    <User className="h-5 w-5" />
                    <span>{user?.first_name}</span>
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 border border-gray-200 shadow-xl">
                    <Link to="/profile" className="block px-4 py-2 text-sm text-foreground hover:bg-[hsl(var(--muted))] transition-colors">Profile</Link>
                    <Link to="/orders" className="block px-4 py-2 text-sm text-foreground hover:bg-[hsl(var(--muted))] transition-colors">Orders</Link>
                    <Link to="/wishlist" className="block px-4 py-2 text-sm text-foreground hover:bg-[hsl(var(--muted))] transition-colors">Wishlist</Link>
                    {user?.role === 'admin' && (
                      <Link to="/admin" className="block px-4 py-2 text-sm text-purple-500 hover:bg-[hsl(var(--muted))] transition-colors">Admin Panel</Link>
                    )}
                    <div className="border-t border-[hsl(var(--border))] my-1" />
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-[hsl(var(--muted))] transition-colors">Logout</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link to="/login" className="text-foreground hover:text-purple-500 transition-colors text-sm">Login</Link>
                  <Link to="/register" className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:from-purple-600 hover:to-blue-600 transition-all">Register</Link>
                </div>
              )}
            </nav>

            {/* Mobile menu button */}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 rounded-lg text-foreground">
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* ── Category bar — Desktop ── */}
        <div className="hidden md:block border-t border-[hsl(var(--border))] bg-[hsl(var(--muted))]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-1 h-10 overflow-x-auto scrollbar-none">
              {/* All Categories dropdown trigger */}
              <div ref={catRef} className="relative shrink-0">
                <button
                  onClick={() => setCatsOpen(o => !o)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-semibold text-foreground hover:bg-[hsl(var(--border))] transition-colors"
                >
                  All Categories
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${catsOpen ? 'rotate-180' : ''}`} />
                </button>
                {catsOpen && (
                  <div className="absolute left-0 top-full mt-1 w-56 bg-white rounded-xl py-1.5 z-[100] border border-gray-200 shadow-2xl">
                    {CATEGORIES.map(c => (
                      <Link key={c.slug} to={`/products?category=${c.slug}`}
                        onClick={() => setCatsOpen(false)}
                        className="block px-4 py-2 text-sm text-foreground hover:bg-[hsl(var(--muted))] hover:text-purple-500 transition-colors">
                        {c.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="w-px h-5 bg-[hsl(var(--border))] mx-1 shrink-0" />

              {/* Individual category pills */}
              {CATEGORIES.map(c => (
                <Link key={c.slug} to={`/products?category=${c.slug}`}
                  className="shrink-0 px-3 py-1 rounded-md text-xs text-[hsl(var(--muted-foreground))] hover:text-purple-500 hover:bg-[hsl(var(--border))] transition-colors whitespace-nowrap">
                  {c.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-4 pt-3 pb-4 space-y-2">
              <LiveSearch />
              <Link to="/products" className="block py-2 text-foreground hover:text-purple-500 transition-colors text-sm font-medium" onClick={() => setIsMenuOpen(false)}>All Products</Link>

              {/* Categories accordion */}
              <div>
                <button onClick={() => setMobileCatsOpen(o => !o)}
                  className="flex items-center justify-between w-full py-2 text-foreground text-sm font-medium">
                  Categories
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${mobileCatsOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileCatsOpen && (
                  <div className="pl-3 mt-1 space-y-0.5 border-l-2 border-purple-400/40 ml-1">
                    {CATEGORIES.map(c => (
                      <Link key={c.slug} to={`/products?category=${c.slug}`}
                        className="block py-1.5 text-sm text-[hsl(var(--muted-foreground))] hover:text-purple-500 transition-colors"
                        onClick={() => setIsMenuOpen(false)}>
                        {c.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link to="/cart" className="block py-2 text-foreground hover:text-purple-500 transition-colors text-sm" onClick={() => setIsMenuOpen(false)}>Cart</Link>
              {isAuthenticated ? (
                <>
                  <Link to="/profile" className="block py-2 text-foreground hover:text-purple-500 transition-colors text-sm" onClick={() => setIsMenuOpen(false)}>Profile</Link>
                  <Link to="/orders" className="block py-2 text-foreground hover:text-purple-500 transition-colors text-sm" onClick={() => setIsMenuOpen(false)}>Orders</Link>
                  <Link to="/wishlist" className="block py-2 text-foreground hover:text-purple-500 transition-colors text-sm" onClick={() => setIsMenuOpen(false)}>Wishlist</Link>
                  {user?.role === 'admin' && (
                    <Link to="/admin" className="block py-2 text-purple-500 text-sm" onClick={() => setIsMenuOpen(false)}>Admin Panel</Link>
                  )}
                  <button onClick={handleLogout} className="block w-full text-left py-2 text-red-500 text-sm">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block py-2 text-foreground hover:text-purple-500 transition-colors text-sm" onClick={() => setIsMenuOpen(false)}>Login</Link>
                  <Link to="/register" className="block py-2 text-foreground hover:text-purple-500 transition-colors text-sm" onClick={() => setIsMenuOpen(false)}>Register</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Spacer to push content below fixed header (header 64px + category bar 40px) */}
      <div className="h-[104px] md:block hidden" />
      <div className="h-16 md:hidden" />
    </>
  )
}

export default Header
