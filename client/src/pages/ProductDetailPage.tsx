import React, { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ShoppingCart, Heart, Star, Minus, Plus, Truck, Shield, RotateCcw,
  ZoomIn, Bell, BellOff, ChevronRight, ChevronDown, ChevronUp,
  MessageCircle, Package, Search, Sparkles, Info
} from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { productsService, cartService, wishlistService, reviewsService, recommendationsService } from '../services/products'
import { useAuth } from '../contexts/AuthContext'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'
import ProductCard from '../components/ProductCard'
import Reviews from '../components/Reviews'

// ── helpers ───────────────────────────────────────────────────────────────────
const toCard = (p: any) => ({
  id: p.id, name: p.name, slug: p.slug, price: p.price,
  compare_price: p.compare_price, image: p.images?.[0] || '',
  rating: p.avg_rating, reviews: p.review_count,
  category: p.category_name, in_stock: p.quantity > 0,
})

// ── Image Zoom ────────────────────────────────────────────────────────────────
const ZoomImage: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const [zoomed, setZoomed] = useState(false)
  const [pos, setPos] = useState({ x: 50, y: 50 })
  const ref = useRef<HTMLDivElement>(null)
  const handleMove = (e: React.MouseEvent) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    setPos({ x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 })
  }
  return (
    <div ref={ref} className="aspect-square rounded-2xl overflow-hidden cursor-zoom-in relative border border-[hsl(var(--border))] bg-[hsl(var(--muted))]"
      onMouseEnter={() => setZoomed(true)} onMouseLeave={() => setZoomed(false)} onMouseMove={handleMove}>
      <img src={src} alt={alt} className="w-full h-full object-cover transition-transform duration-100"
        style={zoomed ? { transform: 'scale(2)', transformOrigin: `${pos.x}% ${pos.y}%` } : {}} />
      {!zoomed && (
        <div className="absolute bottom-3 right-3 bg-white/80 rounded-lg px-2 py-1 flex items-center gap-1 text-xs text-gray-500 border border-gray-200">
          <ZoomIn className="w-3 h-3" /> Hover to zoom
        </div>
      )}
    </div>
  )
}

// ── Stock bar ─────────────────────────────────────────────────────────────────
const StockBar: React.FC<{ qty: number }> = ({ qty }) => {
  if (qty <= 0) return <span className="text-sm font-medium text-red-500">Out of Stock</span>
  if (qty > 10) return <span className="text-sm font-medium text-green-600">✓ In Stock ({qty} available)</span>
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">{Array.from({ length: 10 }, (_, i) => (
        <div key={i} className={`h-2 w-4 rounded-sm ${i < qty ? 'bg-orange-400' : 'bg-gray-200'}`} />
      ))}</div>
      <span className="text-sm font-medium text-orange-500 animate-pulse">Only {qty} left!</span>
    </div>
  )
}

// ── Collapsible section ───────────────────────────────────────────────────────
const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, icon, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-[hsl(var(--border))] rounded-2xl overflow-hidden">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-6 py-4 bg-white hover:bg-gray-50 transition-colors">
        <div className="flex items-center gap-2 font-semibold text-[hsl(var(--foreground))]">
          {icon}{title}
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-[hsl(var(--muted-foreground))]" /> : <ChevronDown className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />}
      </button>
      {open && <div className="px-6 py-5 bg-[hsl(var(--background))] border-t border-[hsl(var(--border))]">{children}</div>}
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const { isAuthenticated } = useAuth()
  const { add: addRecentlyViewed } = useRecentlyViewed()

  const [product, setProduct] = useState<any>(null)
  const [reviews, setReviews] = useState<any[]>([])
  const [related, setRelated] = useState<any[]>([])
  const [moreToLove, setMoreToLove] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState<any>(null)
  const [addingCart, setAddingCart] = useState(false)
  const [cartMsg, setCartMsg] = useState('')
  const [wishlisted, setWishlisted] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', content: '' })
  const [submittingReview, setSubmittingReview] = useState(false)
  const [reviewMsg, setReviewMsg] = useState('')
  const [alertPrice, setAlertPrice] = useState('')
  const [alertSet, setAlertSet] = useState(false)
  const [alertMsg, setAlertMsg] = useState('')
  const [qaList, setQaList] = useState<{ q: string; a: string }[]>([])
  const [qaInput, setQaInput] = useState('')
  const [qaSubmitting, setQaSubmitting] = useState(false)
  const [searchTerms, setSearchTerms] = useState<string[]>([])

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    productsService.getBySlug(slug)
      .then(r => {
        const p = r.data.data
        setProduct(p)
        addRecentlyViewed({ id: p.id, name: p.name, slug: p.slug, price: p.price, image: p.images?.[0] || '' })
        // Generate search terms from product name words
        const words = p.name.split(' ').filter((w: string) => w.length > 3)
        setSearchTerms(words.slice(0, 6))
        return Promise.all([
          reviewsService.getByProduct(p.id),
          recommendationsService.forProduct(p.id),
          productsService.getAll({ category: p.category?.slug, limit: 8 }),
        ])
      })
      .then(([rv, rc, ml]) => {
        setReviews(rv.data.data || [])
        setRelated((rc.data.data || []).slice(0, 4))
        const all = ml.data.data?.data || []
        setMoreToLove(all.filter((p: any) => p.slug !== slug).slice(0, 8))
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [slug])

  const handleAddToCart = async () => {
    if (!isAuthenticated) { window.location.href = '/login'; return }
    setAddingCart(true)
    try {
      await cartService.add(product.id, quantity, selectedVariant?.id)
      setCartMsg('Added to cart!'); setTimeout(() => setCartMsg(''), 2500)
    } catch (err: any) {
      setCartMsg(err.response?.data?.error || 'Error'); setTimeout(() => setCartMsg(''), 2500)
    } finally { setAddingCart(false) }
  }

  const handleWishlist = async () => {
    if (!isAuthenticated) { window.location.href = '/login'; return }
    try {
      if (wishlisted) await wishlistService.remove(product.id)
      else await wishlistService.add(product.id)
      setWishlisted(w => !w)
    } catch { }
  }

  const handleSetAlert = async () => {
    if (!isAuthenticated) { window.location.href = '/login'; return }
    const price = parseFloat(alertPrice)
    if (!price || price <= 0) { setAlertMsg('Enter a valid price'); return }
    try {
      await recommendationsService.setPriceAlert(product.id, price)
      setAlertSet(true); setAlertMsg(`Alert set for $${price.toFixed(2)}!`)
    } catch { setAlertMsg('Failed to set alert') }
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAuthenticated) { window.location.href = '/login'; return }
    setSubmittingReview(true)
    try {
      await reviewsService.create({ product_id: product.id, ...reviewForm })
      setReviewMsg('Review submitted! It will appear after approval.')
      setReviewForm({ rating: 5, title: '', content: '' })
    } catch (err: any) { setReviewMsg(err.response?.data?.error || 'Failed to submit') }
    finally { setSubmittingReview(false) }
  }

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault()
    if (!qaInput.trim()) return
    setQaSubmitting(true)
    setTimeout(() => {
      setQaList(prev => [...prev, { q: qaInput, a: 'Thank you for your question! Our team will respond shortly.' }])
      setQaInput('')
      setQaSubmitting(false)
    }, 800)
  }

  const inputCls = "w-full px-4 py-2.5 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>
  if (!product) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Product not found</h1>
        <Link to="/products" className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg">Back to Products</Link>
      </div>
    </div>
  )

  const images = product.images?.length ? product.images : ['/images/products/placeholder.jpg']
  const variants: any[] = product.variants || []
  const effectivePrice = selectedVariant?.price || product.price

  // Parse specs from description (key: value lines)
  const specs: { key: string; val: string }[] = (product.description || '')
    .split('\n')
    .map((l: string) => l.match(/^(.+?):\s*(.+)$/))
    .filter(Boolean)
    .map((m: RegExpMatchArray) => ({ key: m[1].trim(), val: m[2].trim() }))
    .slice(0, 10)

  const avgRating = parseFloat(product.avg_rating) || 0
  const ratingDist = [5, 4, 3, 2, 1].map(n => ({
    n, count: reviews.filter(r => r.rating === n).length
  }))


  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))] mb-8">
          <Link to="/" className="hover:text-[hsl(var(--foreground))] transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link to="/products" className="hover:text-[hsl(var(--foreground))] transition-colors">Products</Link>
          {product.category_name && <>
            <ChevronRight className="w-3 h-3" />
            <Link to={`/products?category=${product.category?.slug}`} className="hover:text-[hsl(var(--foreground))] transition-colors">{product.category_name}</Link>
          </>}
          <ChevronRight className="w-3 h-3" />
          <span className="text-[hsl(var(--foreground))] truncate max-w-[200px]">{product.name}</span>
        </nav>

        {/* Main product grid */}
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          {/* Images */}
          <div className="space-y-4">
            <ZoomImage src={images[selectedImage]} alt={product.name} />
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((img: string, i: number) => (
                  <button key={i} onClick={() => setSelectedImage(i)}
                    className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${selectedImage === i ? 'border-purple-500 shadow-lg shadow-purple-500/20' : 'border-[hsl(var(--border))] hover:border-purple-400'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-6">
            {/* Title & badges */}
            <div>
              {product.featured && (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300 mb-3">
                  <Sparkles className="w-3 h-3" /> Featured
                </span>
              )}
              <h1 className="text-3xl font-bold text-[hsl(var(--foreground))] leading-tight">{product.name}</h1>
              {product.short_description && (
                <p className="mt-2 text-[hsl(var(--muted-foreground))]">{product.short_description}</p>
              )}
            </div>

            {/* Rating */}
            {avgRating > 0 && (
              <div className="flex items-center gap-3">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className={`w-5 h-5 ${i < Math.round(avgRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                  ))}
                </div>
                <span className="font-semibold text-[hsl(var(--foreground))]">{avgRating.toFixed(1)}</span>
                <span className="text-[hsl(var(--muted-foreground))] text-sm">({product.review_count} reviews)</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-[hsl(var(--foreground))]">${parseFloat(effectivePrice).toFixed(2)}</span>
              {product.compare_price && parseFloat(product.compare_price) > parseFloat(effectivePrice) && (
                <>
                  <span className="text-xl text-[hsl(var(--muted-foreground))] line-through">${parseFloat(product.compare_price).toFixed(2)}</span>
                  <span className="text-sm font-semibold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                    -{Math.round((1 - parseFloat(effectivePrice) / parseFloat(product.compare_price)) * 100)}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Stock */}
            <StockBar qty={product.quantity} />

            {/* Variants */}
            {variants.length > 0 && (
              <div>
                <p className="text-sm font-medium text-[hsl(var(--foreground))] mb-2">Options</p>
                <div className="flex flex-wrap gap-2">
                  {variants.map((v: any) => (
                    <button key={v.id} onClick={() => setSelectedVariant(v === selectedVariant ? null : v)}
                      className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${selectedVariant?.id === v.id ? 'border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300' : 'border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:border-purple-400'}`}>
                      {v.name} {v.price && `(+$${(parseFloat(v.price) - parseFloat(product.price)).toFixed(2)})`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + Add to cart */}
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-3 hover:bg-[hsl(var(--muted))] transition-colors text-[hsl(var(--foreground))]">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-5 py-3 font-semibold text-[hsl(var(--foreground))] min-w-[3rem] text-center">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.quantity, q + 1))} className="px-4 py-3 hover:bg-[hsl(var(--muted))] transition-colors text-[hsl(var(--foreground))]">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button onClick={handleAddToCart} disabled={addingCart || product.quantity === 0}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold hover:from-purple-600 hover:to-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20">
                <ShoppingCart className="w-5 h-5" />
                {addingCart ? 'Adding...' : product.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button onClick={handleWishlist}
                className={`p-3 rounded-xl border transition-all ${wishlisted ? 'border-red-400 bg-red-50 text-red-500 dark:bg-red-500/10' : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-red-400 hover:text-red-400'}`}>
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {cartMsg && (
              <div className={`text-sm font-medium px-4 py-2 rounded-lg ${cartMsg.includes('Error') || cartMsg.includes('error') ? 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400' : 'bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400'}`}>
                {cartMsg}
              </div>
            )}

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { icon: <Truck className="w-4 h-4" />, label: 'Free Shipping', sub: 'Orders $50+' },
                { icon: <Shield className="w-4 h-4" />, label: 'Secure Pay', sub: '256-bit SSL' },
                { icon: <RotateCcw className="w-4 h-4" />, label: 'Easy Returns', sub: '30-day policy' },
              ].map(b => (
                <div key={b.label} className="flex flex-col items-center text-center p-3 rounded-xl bg-[hsl(var(--muted))] gap-1">
                  <span className="text-purple-500">{b.icon}</span>
                  <span className="text-xs font-semibold text-[hsl(var(--foreground))]">{b.label}</span>
                  <span className="text-xs text-[hsl(var(--muted-foreground))]">{b.sub}</span>
                </div>
              ))}
            </div>

            {/* Price alert */}
            <div className="p-4 rounded-xl border border-gray-200 bg-white">
              <div className="flex items-center gap-2 mb-3">
                {alertSet ? <BellOff className="w-4 h-4 text-purple-500" /> : <Bell className="w-4 h-4 text-purple-500" />}
                <span className="text-sm font-medium text-[hsl(var(--foreground))]">Price Drop Alert</span>
              </div>
              <div className="flex gap-2">
                <input type="number" step="0.01" value={alertPrice} onChange={e => setAlertPrice(e.target.value)}
                  placeholder="Alert me when price drops to $..."
                  className="flex-1 px-3 py-2 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm" />
                <button onClick={handleSetAlert} className="px-4 py-2 rounded-lg bg-purple-500 text-white text-sm font-medium hover:bg-purple-600 transition-colors">Set</button>
              </div>
              {alertMsg && <p className="text-xs mt-2 text-purple-500">{alertMsg}</p>}
            </div>
          </div>
        </div>

        {/* Details sections */}
        <div className="space-y-4 mb-16">
          {product.description && (
            <Section title="Description" icon={<Info className="w-4 h-4" />} defaultOpen>
              <p className="text-[hsl(var(--muted-foreground))] leading-relaxed whitespace-pre-line">{product.description}</p>
            </Section>
          )}

          {specs.length > 0 && (
            <Section title="Specifications" icon={<Package className="w-4 h-4" />}>
              <div className="grid sm:grid-cols-2 gap-3">
                {specs.map((s, i) => (
                  <div key={i} className="flex justify-between gap-4 py-2 border-b border-[hsl(var(--border))] last:border-0">
                    <span className="text-sm text-[hsl(var(--muted-foreground))]">{s.key}</span>
                    <span className="text-sm font-medium text-[hsl(var(--foreground))] text-right">{s.val}</span>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Reviews */}
          <Section title={`Reviews (${reviews.length})`} icon={<Star className="w-4 h-4" />} defaultOpen={reviews.length > 0}>
            {reviews.length > 0 && (
              <div className="flex flex-col sm:flex-row gap-8 mb-8">
                <div className="text-center">
                  <div className="text-5xl font-bold text-[hsl(var(--foreground))]">{avgRating.toFixed(1)}</div>
                  <div className="flex justify-center gap-0.5 my-2">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < Math.round(avgRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  <div className="text-sm text-[hsl(var(--muted-foreground))]">{reviews.length} reviews</div>
                </div>
                <div className="flex-1 space-y-2">
                  {ratingDist.map(({ n, count }) => (
                    <div key={n} className="flex items-center gap-3">
                      <span className="text-xs text-[hsl(var(--muted-foreground))] w-4">{n}</span>
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <div className="flex-1 h-2 rounded-full bg-[hsl(var(--muted))] overflow-hidden">
                        <div className="h-full rounded-full bg-yellow-400 transition-all" style={{ width: reviews.length ? `${(count / reviews.length) * 100}%` : '0%' }} />
                      </div>
                      <span className="text-xs text-[hsl(var(--muted-foreground))] w-4">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4 mb-8">
              {reviews.map(r => (
                <div key={r.id} className="p-4 rounded-xl bg-[hsl(var(--muted))]">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <p className="font-medium text-sm text-[hsl(var(--foreground))]">{r.first_name} {r.last_name}</p>
                      <div className="flex gap-0.5 mt-0.5">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs text-[hsl(var(--muted-foreground))]">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  {r.title && <p className="font-semibold text-sm text-[hsl(var(--foreground))] mb-1">{r.title}</p>}
                  {r.content && <p className="text-sm text-[hsl(var(--muted-foreground))]">{r.content}</p>}
                </div>
              ))}
            </div>

            {/* Write review */}
            <div className="border-t border-[hsl(var(--border))] pt-6">
              <h4 className="font-semibold text-[hsl(var(--foreground))] mb-4">Write a Review</h4>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-2">Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button key={n} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: n }))}>
                        <Star className={`w-7 h-7 transition-colors ${n <= reviewForm.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 hover:text-yellow-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <input value={reviewForm.title} onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="Review title" className={inputCls} />
                <textarea value={reviewForm.content} onChange={e => setReviewForm(f => ({ ...f, content: e.target.value }))}
                  placeholder="Share your experience..." rows={4} className={`${inputCls} resize-none`} />
                <button type="submit" disabled={submittingReview}
                  className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-purple-500 to-blue-500 text-white font-medium hover:from-purple-600 hover:to-blue-600 transition-all disabled:opacity-50">
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
                {reviewMsg && <p className="text-sm text-purple-500">{reviewMsg}</p>}
              </form>
            </div>
          </Section>

          {/* Q&A */}
          <Section title="Questions & Answers" icon={<MessageCircle className="w-4 h-4" />}>
            <div className="space-y-4 mb-6">
              {qaList.length === 0 && <p className="text-sm text-[hsl(var(--muted-foreground))]">No questions yet. Be the first to ask!</p>}
              {qaList.map((qa, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex gap-2">
                    <span className="text-xs font-bold text-purple-500 mt-0.5">Q</span>
                    <p className="text-sm text-[hsl(var(--foreground))]">{qa.q}</p>
                  </div>
                  <div className="flex gap-2 pl-4">
                    <span className="text-xs font-bold text-blue-500 mt-0.5">A</span>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">{qa.a}</p>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleAskQuestion} className="flex gap-3">
              <input value={qaInput} onChange={e => setQaInput(e.target.value)}
                placeholder="Ask a question about this product..." className={`${inputCls} flex-1`} />
              <button type="submit" disabled={qaSubmitting}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-blue-500 text-white text-sm font-medium hover:from-purple-600 hover:to-blue-600 transition-all disabled:opacity-50 whitespace-nowrap">
                {qaSubmitting ? '...' : 'Ask'}
              </button>
            </form>
          </Section>

          {/* Reviews Section */}
          <Reviews 
            reviews={reviews}
            onAddReview={async (reviewData) => {
              if (!isAuthenticated) {
                setReviewMsg('Please login to write a review')
                return
              }
              try {
                await reviewsService.create(product.id, { ...reviewData, rating: parseInt(reviewData.rating) })
                setReviewMsg('Review submitted successfully! It will be visible after approval.')
                setReviewForm({ rating: 5, title: '', content: '' })
                // Refresh reviews
                const rv = await reviewsService.getByProduct(product.id)
                setReviews(rv.data.data || [])
              } catch (error: any) {
                setReviewMsg(error.response?.data?.error || 'Failed to submit review')
              }
            }}
            canReview={isAuthenticated && !reviews.some(r => r.user_id === 2)} // Assuming user ID 2 for demo
          />
        </div>

        {/* Search terms */}
        {searchTerms.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-3">
              <Search className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
              <span className="text-sm text-[hsl(var(--muted-foreground))]">Related searches:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {searchTerms.map(t => (
                <Link key={t} to={`/products?q=${encodeURIComponent(t)}`}
                  className="text-xs px-3 py-1.5 rounded-full border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-purple-400 hover:text-purple-500 transition-colors">
                  {t}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Related products */}
        {related.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-[hsl(var(--foreground))] mb-6">You Might Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map(p => <ProductCard key={p.id} product={toCard(p)} />)}
            </div>
          </div>
        )}

        {/* More to love */}
        {moreToLove.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-[hsl(var(--foreground))] mb-6">More to Love</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {moreToLove.map(p => <ProductCard key={p.id} product={toCard(p)} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductDetailPage
