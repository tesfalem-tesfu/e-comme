import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, Truck } from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { cartService, couponsService } from '../services/products'
import { useAuth } from '../contexts/AuthContext'

const CartPage: React.FC = () => {
  const { isAuthenticated } = useAuth()
  const [cartItems, setCartItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [promoCode, setPromoCode] = useState('')
  const [coupon, setCoupon] = useState<any>(null)
  const [promoError, setPromoError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return }
    cartService.get().then(r => setCartItems(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }, [isAuthenticated])

  const updateQuantity = async (id: number, qty: number) => {
    if (qty < 1) return
    await cartService.update(id, qty).catch(console.error)
    setCartItems(items => items.map(i => i.id === id ? { ...i, quantity: qty } : i))
  }

  const removeItem = async (id: number) => {
    await cartService.remove(id).catch(console.error)
    setCartItems(items => items.filter(i => i.id !== id))
  }

  const applyPromo = async () => {
    setPromoError('')
    try {
      const res = await couponsService.validate(promoCode, subtotal)
      setCoupon(res.data.data)
    } catch (err: any) { setPromoError(err.response?.data?.error || 'Invalid coupon'); setCoupon(null) }
  }

  const subtotal = cartItems.reduce((s, i) => s + (Number(i.price) * i.quantity), 0)
  const discountAmount = coupon ? (coupon.type === 'percentage' ? subtotal * (coupon.value / 100) : coupon.value) : 0
  const shipping = subtotal >= 50 ? 0 : 9.99
  const tax = subtotal * 0.1
  const total = subtotal - discountAmount + shipping + tax

  const inputCls = "px-3 py-2 glass rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-purple-500 border border-border text-sm"

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>

  if (!isAuthenticated) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h1 className="text-2xl font-bold text-foreground mb-2">Sign in to view your cart</h1>
        <Link to="/login" className="inline-block mt-4 px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-semibold">Sign In</Link>
      </div>
    </div>
  )

  if (cartItems.length === 0) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h1 className="text-2xl font-bold text-foreground mb-2">Your cart is empty</h1>
        <Link to="/products" className="inline-block mt-4 px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-semibold">Browse Products</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-1">Shopping Cart</h1>
        <p className="text-muted-foreground mb-8">{cartItems.length} item{cartItems.length !== 1 ? 's' : ''}</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map(item => (
              <div key={item.id} className="glass rounded-2xl p-5">
                <div className="flex gap-4">
                  <Link to={`/products/${item.slug}`}>
                    <img src={item.images?.[0] || ''} alt={item.name} className="w-24 h-24 object-cover rounded-xl" />
                  </Link>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <Link to={`/products/${item.slug}`}>
                        <h3 className="font-semibold text-foreground hover:text-purple-400">{item.name}</h3>
                      </Link>
                      <button onClick={() => removeItem(item.id)} className="text-muted-foreground hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">${Number(item.price).toFixed(2)} each</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center glass rounded-lg overflow-hidden border border-border">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}
                          className="px-3 py-1.5 hover:bg-white/10 disabled:opacity-40 text-foreground"><Minus className="w-3 h-3" /></button>
                        <span className="px-3 py-1.5 font-medium text-foreground text-sm">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-3 py-1.5 hover:bg-white/10 text-foreground"><Plus className="w-3 h-3" /></button>
                      </div>
                      <span className="font-bold text-foreground">${(Number(item.price) * item.quantity).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div className="flex justify-between pt-2">
              <Link to="/products" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm">
                <ArrowLeft className="w-4 h-4" />Continue Shopping
              </Link>
              <button onClick={() => { cartService.clear(); setCartItems([]) }} className="text-red-400 hover:text-red-300 text-sm transition-colors">Clear Cart</button>
            </div>
          </div>

          <div className="glass rounded-2xl p-6 h-fit sticky top-24">
            <h2 className="text-xl font-semibold text-foreground mb-5">Order Summary</h2>
            <div className="mb-5">
              <label className="block text-sm font-medium text-foreground mb-2">Promo Code</label>
              <div className="flex gap-2">
                <input placeholder="Enter code" value={promoCode} onChange={e => setPromoCode(e.target.value)} className={`${inputCls} flex-1`} />
                <button onClick={applyPromo} className="px-4 py-2 glass border border-purple-500/50 text-purple-400 rounded-lg text-sm hover:bg-purple-500/20 transition-colors">Apply</button>
              </div>
              {promoError && <p className="text-xs text-red-400 mt-1">{promoError}</p>}
              {coupon && <p className="text-xs text-green-400 mt-1">✓ {coupon.name} applied!</p>}
            </div>
            <div className="space-y-3 mb-5 text-sm">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span className="text-foreground">${subtotal.toFixed(2)}</span></div>
              {discountAmount > 0 && <div className="flex justify-between text-green-400"><span>Discount</span><span>-${discountAmount.toFixed(2)}</span></div>}
              <div className="flex justify-between text-muted-foreground"><span>Shipping</span><span className="text-foreground">{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Tax (10%)</span><span className="text-foreground">${tax.toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-foreground text-base border-t border-border pt-3"><span>Total</span><span>${total.toFixed(2)}</span></div>
            </div>
            {subtotal < 50 && (
              <div className="flex items-center gap-2 text-xs text-blue-400 glass rounded-lg p-3 mb-4 border border-blue-500/20">
                <Truck className="w-4 h-4 flex-shrink-0" />Add ${(50 - subtotal).toFixed(2)} more for free shipping!
              </div>
            )}
            <button onClick={() => navigate('/checkout')}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-semibold hover:from-purple-600 hover:to-blue-600 transition-all">
              Proceed to Checkout
            </button>
            <p className="text-center text-xs text-muted-foreground mt-3">🔒 Secure checkout</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartPage
