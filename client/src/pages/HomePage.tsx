import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Truck, Shield, RotateCcw, Zap, Clock, TrendingUp, Tag,
  Cpu, Home, Footprints, Shirt, Sofa, Sparkles, Baby, Briefcase, Gamepad2, PartyPopper, ShoppingCart } from 'lucide-react'
import { productsService } from '../services/products'
import ProductCard from '../components/ProductCard'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const CATEGORIES = [
  { label: 'Electronics',              slug: 'electronics',              icon: Cpu,          color: 'from-blue-500 to-cyan-600' },
  { label: 'Home Appliances',          slug: 'home-appliances',          icon: Home,         color: 'from-violet-500 to-purple-600' },
  { label: 'Shoes',                    slug: 'shoes',                    icon: Footprints,   color: 'from-rose-500 to-pink-600' },
  { label: "Men's Clothing",           slug: 'mens-clothing',            icon: Shirt,        color: 'from-indigo-500 to-blue-600' },
  { label: 'Furniture',                slug: 'furniture',                icon: Sofa,         color: 'from-amber-500 to-orange-600' },
  { label: 'Beauty & Health',          slug: 'beauty-health',            icon: Sparkles,     color: 'from-pink-500 to-rose-600' },
  { label: 'Baby & Maternity',         slug: 'baby-maternity',           icon: Baby,         color: 'from-green-500 to-emerald-600' },
  { label: 'Luggages & Bags',          slug: 'luggages-bags',            icon: Briefcase,    color: 'from-teal-500 to-cyan-600' },
  { label: 'Toys & Games',             slug: 'toys-games',               icon: Gamepad2,     color: 'from-orange-500 to-amber-600' },
  { label: 'Special Occasion Costume', slug: 'special-occasion-costume', icon: PartyPopper,  color: 'from-fuchsia-500 to-purple-600' },
]

const toCard = (p: any) => ({
  id: p.id, name: p.name, slug: p.slug, price: p.price,
  compare_price: p.compare_price, image: p.images?.[0] || '',
  rating: p.avg_rating, reviews: p.review_count,
  category: p.category_name, in_stock: p.quantity > 0,
})

const HomePage: React.FC = () => {
  const [featured, setFeatured] = useState<any[]>([])
  const [newest, setNewest] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [countdown, setCountdown] = useState({ h: 5, m: 59, s: 59 })
  const [currentDiscount, setCurrentDiscount] = useState(0)

  // Dynamic discounts that change every 2 seconds
  const discounts = [
    { percentage: '20%', description: 'FLASH SALE', color: 'from-red-600 to-orange-600' },
    { percentage: '30%', description: 'HOT DEAL', color: 'from-orange-600 to-yellow-600' },
    { percentage: '50%', description: 'MEGA OFFER', color: 'from-yellow-600 to-green-600' },
    { percentage: '70%', description: 'SUPER SALE', color: 'from-green-600 to-blue-600' },
    { percentage: '80%', description: 'MAXIMUM DISCOUNT', color: 'from-blue-600 to-purple-600' }
  ]

  // Auto-rotate discounts every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDiscount((prev) => (prev + 1) % discounts.length)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    Promise.all([
      productsService.getAll({ featured: true, limit: 8 }),
      productsService.getAll({ sort: 'created_at', order: 'desc', limit: 8 }),
    ]).then(([f, n]) => {
      setFeatured(f.data.data?.data || [])
      setNewest(n.data.data?.data || [])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  // Countdown timer
  useEffect(() => {
    const t = setInterval(() => {
      setCountdown(prev => {
        let { h, m, s } = prev
        s--
        if (s < 0) { s = 59; m-- }
        if (m < 0) { m = 59; h-- }
        if (h < 0) { h = 23; m = 59; s = 59 }
        return { h, m, s }
      })
    }, 1000)
    return () => clearInterval(t)
  }, [])

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="min-h-screen bg-white">

      {/* Welcome Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-purple-50 py-2 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Welcome to <span className="text-blue-600">TESFALEM</span>SHOPING
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Discover amazing products at unbeatable prices. From electronics to fashion, we have everything you need!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/products" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors">
              <ShoppingCart className="w-5 h-5" />
              Shop Now
            </Link>
            <Link to="/products?featured=true" className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-blue-600 border-2 border-blue-600 px-8 py-3 rounded-lg font-semibold transition-colors">
              <Tag className="w-5 h-5" />
              View Deals
            </Link>
          </div>
        </div>
      </section>

      {/* ── Sale Banner ─────────────────────────────────────────────────── */}
      <section className={`bg-gradient-to-r ${discounts[currentDiscount].color} text-white py-3 px-4 overflow-hidden`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Zap className="w-5 h-5 text-yellow-300 shrink-0 animate-pulse" />
            <div>
              <p className="text-xs font-medium opacity-90 animate-pulse">{discounts[currentDiscount].description}</p>
              <p className="text-lg font-extrabold leading-tight transition-all duration-500">
                UP TO{discounts[currentDiscount].percentage}OFF
              </p>
            </div>
          </div>

          {/* Coupon codes */}
          <div className="flex gap-2 flex-wrap justify-center overflow-x-auto">
            {[['SAVE20', '20%'], ['SAVE30', '30%'], ['SAVE50', '50%'], ['SAVE70', '70%'], ['SAVE80', '80%']].map(([code, discount], index) => (
              <div 
                key={code} 
                className={`bg-white/15 border border-white/30 rounded-lg px-3 py-1.5 text-center transition-all duration-500 ${
                  index === currentDiscount ? 'bg-white/30 border-white/50 scale-110' : ''
                }`}
              >
                <div className="text-xs font-medium">{code}</div>
                <div className="text-lg font-bold">{discount}</div>
              </div>
            ))}
            <Clock className="w-4 h-4 text-yellow-300" />
            <span className="text-sm font-medium">Ends in:</span>
            <div className="flex items-center gap-1 font-mono font-bold text-lg">
              <span className="bg-black/20 rounded px-1.5 py-0.5">{pad(countdown.h)}</span>
              <span>:</span>
              <span className="bg-black/20 rounded px-1.5 py-0.5">{pad(countdown.m)}</span>
              <span>:</span>
              <span className="bg-black/20 rounded px-1.5 py-0.5">{pad(countdown.s)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust bar ───────────────────────────────────────────────────── */}
      <section className="bg-[hsl(var(--muted))] border-b border-[hsl(var(--border))] py-3 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
            {[
              { icon: <Truck className="w-4 h-4" />, text: 'Free Shipping $50+', color: 'text-blue-500' },
              { icon: <Shield className="w-4 h-4" />, text: 'Buyer Protection', color: 'text-green-500' },
              { icon: <RotateCcw className="w-4 h-4" />, text: '30-Day Returns', color: 'text-amber-500' },
              { icon: <Tag className="w-4 h-4" />, text: 'Best Price Guarantee', color: 'text-[hsl(var(--primary))]' },
            ].map(item => (
              <div key={item.text} className={`flex items-center gap-2 text-sm font-medium ${item.color}`}>
                {item.icon}
                <span className="text-[hsl(var(--foreground))]">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ──────────────────────────────────────────────────── */}
      <section className="py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[hsl(var(--foreground))]">Shop by Category</h2>
            <Link to="/products" className="text-sm text-[hsl(var(--primary))] hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {CATEGORIES.map(cat => {
              const Icon = cat.icon
              return (
                <Link key={cat.slug} to={`/products?category=${cat.slug}`}
                  className="group flex flex-col items-center gap-3 p-5 rounded-2xl bg-white border border-gray-200 hover:border-transparent hover:shadow-lg transition-all card-hover">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <span className="text-sm text-center text-gray-800 font-semibold leading-tight">{cat.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Today's Deals (Featured) ─────────────────────────────────────── */}
      <section className="py-10 px-4 bg-[hsl(var(--muted))]">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-[hsl(var(--primary))]" />
              <h2 className="text-xl font-bold text-[hsl(var(--foreground))]">Today's Deals</h2>
              <div className="flex items-center gap-1 text-sm text-[hsl(var(--primary))] font-mono font-bold">
                <Clock className="w-4 h-4" />
                Ends in: {pad(countdown.h)}:{pad(countdown.m)}:{pad(countdown.s)}
              </div>
            </div>
            <Link to="/products?featured=true" className="text-sm text-[hsl(var(--primary))] hover:underline flex items-center gap-1">
              See all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {loading ? (
            <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {featured.map(p => <ProductCard key={p.id} product={toCard(p)} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Promo banners ───────────────────────────────────────────────── */}
      <section className="py-10 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[hsl(var(--primary))] to-pink-600 p-8 text-white">
            <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10" />
            <div className="absolute -right-2 -bottom-4 w-20 h-20 rounded-full bg-white/5" />
            <Zap className="w-8 h-8 mb-3 text-yellow-300" />
            <h3 className="text-2xl font-extrabold mb-1">Flash Sale</h3>
            <p className="text-white/80 text-sm mb-4">Up to 70% off on electronics. Today only!</p>
            <Link to="/products" className="inline-flex items-center gap-2 bg-white text-[hsl(var(--primary))] px-5 py-2 rounded-lg font-bold text-sm hover:bg-gray-50 transition-all">
              Shop Now <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 p-8 text-white">
            <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10" />
            <div className="absolute -right-2 -bottom-4 w-20 h-20 rounded-full bg-white/5" />
            <TrendingUp className="w-8 h-8 mb-3 text-yellow-300" />
            <h3 className="text-2xl font-extrabold mb-1">New Arrivals</h3>
            <p className="text-white/80 text-sm mb-4">Fresh products added daily. Be first to discover!</p>
            <Link to="/products" className="inline-flex items-center gap-2 bg-white text-violet-700 px-5 py-2 rounded-lg font-bold text-sm hover:bg-gray-50 transition-all">
              Explore <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── New Arrivals ─────────────────────────────────────────────────── */}
      <section className="py-10 px-4 bg-[hsl(var(--muted))]">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[hsl(var(--foreground))]">New Arrivals</h2>
            <Link to="/products" className="text-sm text-[hsl(var(--primary))] hover:underline flex items-center gap-1">
              See all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {loading ? (
            <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {newest.map(p => <ProductCard key={p.id} product={toCard(p)} />)}
            </div>
          )}
        </div>
      </section>

    </div>
  )
}

export default HomePage
