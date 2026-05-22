import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Truck, Shield, ArrowLeft, Check, AlertCircle, CreditCard, Wallet } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Form, FormField } from '../components/ui'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { cartService, ordersService } from '../services/products'
import { useAuth } from '../contexts/AuthContext'
import { loadStripe } from '@stripe/stripe-js'
import { Elements } from '@stripe/react-stripe-js'
import StripeCardForm from '../components/StripeCardForm'
import api from '../services/api'

// Load Stripe outside component to avoid re-creating on every render
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '')

interface CartItem {
  id: number
  product_id: number
  name: string
  price: number
  images: string[]
  quantity: number
}

interface FormData {
  email: string
  firstName: string
  lastName: string
  address: string
  apartment: string
  city: string
  state: string
  zipCode: string
  country: string
  phone: string
  cardNumber: string
  cardName: string
  expiryDate: string
  cvv: string
}

type PayMethod = 'card' | 'paypal' | 'apple' | 'google' | 'telebir'

const payMethods: { id: PayMethod; label: string; icon: React.ReactNode }[] = [
  {
    id: 'card',
    label: 'Credit / Debit Card',
    icon: <CreditCard className="w-5 h-5" />,
  },
  {
    id: 'paypal',
    label: 'PayPal',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zm14.146-14.42a3.35 3.35 0 0 0-.607-.541c-.013.076-.026.175-.041.254-.93 4.778-4.005 7.201-9.138 7.201h-2.19a.563.563 0 0 0-.556.479l-1.187 7.527h-.506l-.24 1.516a.56.56 0 0 0 .554.647h3.882c.46 0 .85-.334.922-.788.06-.26.76-4.852.816-5.09a.932.932 0 0 1 .923-.788h.58c3.76 0 6.705-1.528 7.565-5.946.36-1.847.174-3.388-.777-4.471z" />
      </svg>
    ),
  },
  {
    id: 'apple',
    label: 'Apple Pay',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
      </svg>
    ),
  },
  {
    id: 'google',
    label: 'Google Pay',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
      </svg>
    ),
  },
  {
    id: 'telebir',
    label: 'Telebir',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <rect x="3" y="6" width="18" height="12" rx="2" fill="#1E88E5"/>
        <path d="M7 10h2v4H7v-4zm4 0h2v4h-2v-4zm4 0h2v4h-2v-4z" fill="white"/>
        <text x="12" y="20" textAnchor="middle" fontSize="3" fill="#1E88E5" fontWeight="bold">TELEBIR</text>
      </svg>
    ),
  },
]

const CheckoutPage: React.FC = () => {
  const { user } = useAuth()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [payMethod, setPayMethod] = useState<PayMethod>('card')
  const [deliveryMethod, setDeliveryMethod] = useState<number | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null)
  const [formData, setFormData] = useState<FormData>({
    email: user?.email || '',
    firstName: user?.first_name || '',
    lastName: user?.last_name || '',
    address: '', apartment: '', city: '', state: '', zipCode: '',
    country: 'United States', phone: user?.phone || '',
    cardNumber: '', cardName: '', expiryDate: '', cvv: ''
  })
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    cartService.get()
      .then(r => setCartItems(r.data.data || []))
      .catch(() => setCartItems([]))
      .finally(() => setLoading(false))
  }, [user, navigate])

  const subtotal = cartItems.reduce((s, i) => s + parseFloat(i.price as any) * i.quantity, 0)
  const shipping = subtotal > 100 ? 0 : 9.99
  const tax = subtotal * 0.08
  const total = subtotal + shipping + tax

  const validateStep = (step: number) => {
    const e: Record<string, string> = {}
    if (step === 1) {
      if (!formData.email) e.email = 'Required'
      else if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Invalid email'
      if (!formData.firstName) e.firstName = 'Required'
      if (!formData.lastName) e.lastName = 'Required'
      if (!formData.address) e.address = 'Required'
      if (!formData.city) e.city = 'Required'
      if (!formData.state) e.state = 'Required'
      if (!formData.zipCode) e.zipCode = 'Required'
      if (!formData.phone) e.phone = 'Required'
    }
    if (step === 2) {
      if (!deliveryMethod) e.deliveryMethod = 'Please select a delivery method'
    }
    // Step 3 validation removed — Stripe handles card validation
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(p => ({ ...p, [name]: value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateStep(currentStep)) return

    // Steps 1 & 2 just advance
    if (currentStep < 3) {
      setCurrentStep(s => s + 1)
      return
    }    // Step 3 — card: create Stripe PaymentIntent first
    if (payMethod === 'card' && !clientSecret) {
      setProcessing(true)
      setErrors({}) // Clear previous errors
      try {
        console.log('Creating payment intent for amount:', total)
        const res = await api.post('/payment/create-intent', { amount: total })
        console.log('Payment intent response:', res.data)
        setClientSecret(res.data.data.clientSecret)
        setPaymentIntentId(res.data.data.paymentIntentId)
      } catch (err: any) {
        console.error('Payment intent error:', err)
        setErrors({ general: err.response?.data?.error || 'Failed to initialize payment. Check console for details.' })
      } finally {
        setProcessing(false)
      }
      return
    }

    // Non-card methods or payment already confirmed → create order
    await createOrder()
  }

  const handleStripeSuccess = async (stripePaymentIntentId: string) => {
    await createOrder(stripePaymentIntentId)
  }

  const createOrder = async (stripePaymentIntentId?: string) => {
    setProcessing(true)
    try {
      const orderData = {
        shipping_address: {
          first_name: formData.firstName, last_name: formData.lastName,
          address: formData.address, apartment: formData.apartment,
          city: formData.city, state: formData.state,
          zip_code: formData.zipCode, country: formData.country, phone: formData.phone
        },
        billing_address: {
          first_name: formData.firstName, last_name: formData.lastName,
          address: formData.address, city: formData.city, state: formData.state,
          zip_code: formData.zipCode, country: formData.country
        },
        delivery_method_id: deliveryMethod,
        payment_method: payMethod,
        payment_id: stripePaymentIntentId || paymentIntentId || undefined,
        items: cartItems.map(i => ({ product_id: i.product_id, quantity: i.quantity }))
      }

      const response = await ordersService.create(orderData)
      const orderId = response.data.data?.id

      // Link Stripe payment to order for webhook tracking
      if ((stripePaymentIntentId || paymentIntentId) && orderId) {
        await api.post('/payment/update-metadata', {
          paymentIntentId: stripePaymentIntentId || paymentIntentId,
          orderId,
        }).catch(() => {}) // Non-critical
      }

      await cartService.clear()
      navigate('/orders')
    } catch (error: any) {
      setErrors({ general: error.response?.data?.error || 'Order failed. Please try again.' })
    } finally {
      setProcessing(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  )

  if (cartItems.length === 0) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-foreground mb-4">Your cart is empty</h1>
        <Link to="/products"><Button>Continue Shopping</Button></Link>
      </div>
    </div>
  )

  const stepClass = (n: number) =>
    `w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
      currentStep >= n
        ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
        : 'bg-white/10 text-muted-foreground'
    }`

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link to="/cart" className="flex items-center text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Cart
          </Link>
          <h1 className="text-3xl font-bold text-foreground">Checkout</h1>
        </div>

        {/* Steps */}
        <div className="flex items-center justify-center mb-8 gap-4">
          {['Shipping', 'Delivery', 'Payment'].map((label, i) => (
            <React.Fragment key={label}>
              <div className="flex items-center gap-2">
                <div className={stepClass(i + 1)}>
                  {currentStep > i + 1 ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`font-medium text-sm ${currentStep >= i + 1 ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</span>
              </div>
              {i < 2 && <div className={`w-12 h-0.5 ${currentStep > i + 1 ? 'bg-purple-500' : 'bg-white/10'}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Form onSubmit={handleSubmit}>

              {/* Step 1 — Shipping */}
              {currentStep === 1 && (
                <Card className="glass">
                  <CardHeader><CardTitle>Shipping Information</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {errors.general && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{errors.general}</div>}
                    <FormField label="Email Address" error={errors.email} required>
                      <Input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="you@example.com" />
                    </FormField>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField label="First Name" error={errors.firstName} required>
                        <Input name="firstName" value={formData.firstName} onChange={handleInputChange} placeholder="John" />
                      </FormField>
                      <FormField label="Last Name" error={errors.lastName} required>
                        <Input name="lastName" value={formData.lastName} onChange={handleInputChange} placeholder="Doe" />
                      </FormField>
                    </div>
                    <FormField label="Street Address" error={errors.address} required>
                      <Input name="address" value={formData.address} onChange={handleInputChange} placeholder="123 Main St" />
                    </FormField>
                    <FormField label="Apartment (optional)">
                      <Input name="apartment" value={formData.apartment} onChange={handleInputChange} placeholder="Apt 4B" />
                    </FormField>
                    <div className="grid grid-cols-3 gap-4">
                      <FormField label="City" error={errors.city} required>
                        <Input name="city" value={formData.city} onChange={handleInputChange} placeholder="New York" />
                      </FormField>
                      <FormField label="State" error={errors.state} required>
                        <Input name="state" value={formData.state} onChange={handleInputChange} placeholder="NY" />
                      </FormField>
                      <FormField label="ZIP" error={errors.zipCode} required>
                        <Input name="zipCode" value={formData.zipCode} onChange={handleInputChange} placeholder="10001" />
                      </FormField>
                    </div>
                    <FormField label="Phone" error={errors.phone} required>
                      <Input name="phone" value={formData.phone} onChange={handleInputChange} placeholder="+1 555 000 0000" />
                    </FormField>
                  </CardContent>
                </Card>
              )}

              {/* Step 2 — Delivery Method */}
              {currentStep === 2 && (
                <Card className="glass">
                  <CardHeader><CardTitle>Delivery Method</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {errors.general && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{errors.general}</div>}
                    <div className="space-y-3">
                      <FormField label="Select Delivery Method" error={errors.deliveryMethod} required>
                        <select 
                          value={deliveryMethod || ''} 
                          onChange={(e) => setDeliveryMethod(Number(e.target.value))}
                          className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <option value="">Choose delivery method...</option>
                          <option value="1">Standard Shipping (5-7 days) - $9.99</option>
                          <option value="2">Express Shipping (2-3 days) - $19.99</option>
                          <option value="3">Overnight Shipping (1 day) - $29.99</option>
                          <option value="4">Local Pickup - Free</option>
                          <option value="5">Same Day Delivery - $39.99</option>
                          <option value="6">Store Delivery (Within 10 miles) - $14.99</option>
                        </select>
                      </FormField>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 3 — Payment */}
              {currentStep === 3 && (
                <Card className="glass">
                  <CardHeader><CardTitle>Payment</CardTitle></CardHeader>
                  <CardContent className="space-y-5">
                    {errors.general && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{errors.general}</div>}

                    {/* Pay with selector */}
                    <div>
                      <p className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                        <Wallet className="w-4 h-4 text-muted-foreground" /> Pay with
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {payMethods.map(m => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setPayMethod(m.id)}
                            className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-sm font-medium ${
                              payMethod === m.id
                                ? 'border-blue-500 bg-blue-500/10 text-blue-600'
                                : 'border-border bg-white hover:border-blue-300 text-muted-foreground hover:text-foreground'
                            }`}
                          >
                            <span className={payMethod === m.id ? 'text-blue-500' : ''}>{m.icon}</span>
                            <span className="text-xs text-center leading-tight">{m.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Card form — real Stripe */}
                    {payMethod === 'card' && (
                      <div className="space-y-4 pt-1">
                        {!clientSecret ? (
                          // Before PaymentIntent is created — show placeholder
                          <div className="p-4 rounded-xl border-2 border-dashed border-[hsl(var(--border))] text-center text-sm text-[hsl(var(--muted-foreground))]">
                            Click "Continue to Payment" below to enter your card details securely.
                          </div>
                        ) : (
                          // Real Stripe card form
                          <Elements stripe={stripePromise} options={{ clientSecret }}>
                            <StripeCardForm
                              clientSecret={clientSecret}
                              amount={total}
                              onSuccess={handleStripeSuccess}
                              onError={(err) => setErrors({ general: err })}
                            />
                          </Elements>
                        )}
                      </div>
                    )}

                    {/* PayPal */}
                    {payMethod === 'paypal' && (
                      <div className="flex flex-col items-center gap-4 py-6 rounded-xl border border-border bg-[#ffc439]/5">
                        <div className="w-16 h-16 rounded-full bg-[#003087]/10 flex items-center justify-center">
                          {payMethods[1].icon}
                        </div>
                        <div className="text-center">
                          <p className="font-semibold text-foreground">Continue with PayPal</p>
                          <p className="text-sm text-muted-foreground mt-1">You'll be redirected to PayPal to complete your payment securely.</p>
                        </div>
                        <div className="w-full max-w-xs h-12 rounded-xl bg-[#ffc439] flex items-center justify-center font-bold text-[#003087] text-sm cursor-pointer hover:bg-[#f0b429] transition-colors">
                          Pay with PayPal
                        </div>
                      </div>
                    )}

                    {/* Apple Pay */}
                    {payMethod === 'apple' && (
                      <div className="flex flex-col items-center gap-4 py-6 rounded-xl border border-border bg-black/5">
                        <div className="w-16 h-16 rounded-full bg-black/10 flex items-center justify-center text-black">
                          {payMethods[2].icon}
                        </div>
                        <div className="text-center">
                          <p className="font-semibold text-foreground">Apple Pay</p>
                          <p className="text-sm text-muted-foreground mt-1">Use Face ID or Touch ID to pay instantly.</p>
                        </div>
                        <div className="w-full max-w-xs h-12 rounded-xl bg-black flex items-center justify-center font-semibold text-white text-sm cursor-pointer hover:bg-gray-900 transition-colors gap-2">
                          {payMethods[2].icon} Pay with Apple Pay
                        </div>
                      </div>
                    )}

                    {/* Google Pay */}
                    {payMethod === 'google' && (
                      <div className="flex flex-col items-center gap-4 py-6 rounded-xl border border-gray-200 bg-white">
                        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                          {payMethods[3].icon}
                        </div>
                        <div className="text-center">
                          <p className="font-semibold text-gray-900">Google Pay</p>
                          <p className="text-sm text-gray-600 mt-1">Fast, simple checkout with your Google account.</p>
                        </div>
                        <div className="w-full max-w-xs h-12 rounded-xl border-2 border-gray-300 flex items-center justify-center font-semibold text-gray-700 text-sm cursor-pointer hover:bg-gray-50 transition-colors gap-2">
                          {payMethods[3].icon} Pay with Google Pay
                        </div>
                      </div>
                    )}

                    {/* Telebir */}
                    {payMethod === 'telebir' && (
                      <div className="flex flex-col items-center gap-4 py-6 rounded-xl border border-blue-200 bg-blue-50/30">
                        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                          {payMethods[4].icon}
                        </div>
                        <div className="text-center">
                          <p className="font-semibold text-gray-900">Telebir</p>
                          <p className="text-sm text-gray-600 mt-1">Fast and secure payments with Telebir Ethiopia.</p>
                        </div>
                        <div className="w-full max-w-xs h-12 rounded-xl bg-blue-600 hover:bg-blue-700 flex items-center justify-center font-semibold text-white text-sm cursor-pointer transition-colors gap-2">
                          {payMethods[4].icon} Pay with Telebir
                        </div>
                        <div className="text-xs text-gray-500 text-center max-w-xs">
                          You will be redirected to Telebir to complete your payment securely.
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-3 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                      <Shield className="w-5 h-5 text-blue-400 shrink-0" />
                      <p className="text-sm text-blue-600">Your payment info is encrypted and secure. We never store card details.</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 3 — Review (remove duplicate, order summary is in sidebar) */}
              {currentStep === 3 && (
                <Card className="glass mt-4">
                  <CardHeader><CardTitle>Order Review</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      {cartItems.map(item => (
                        <div key={item.id} className="flex items-center gap-4">
                          <img src={item.images?.[0] || ''} alt={item.name}
                            className="w-14 h-14 object-cover rounded-lg border border-border" />
                          <div className="flex-1">
                            <p className="font-medium text-foreground text-sm">{item.name}</p>
                            <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                          </div>
                          <p className="font-semibold text-foreground text-sm">${(parseFloat(item.price as any) * item.quantity).toFixed(2)}</p>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-border pt-3 text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Ship to: </span>
                      {formData.firstName} {formData.lastName}, {formData.address}, {formData.city}, {formData.state} {formData.zipCode}
                    </div>
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                      <AlertCircle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                      <p className="text-xs text-yellow-600">By placing this order you agree to our Terms of Service and Privacy Policy.</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex justify-between mt-6">
                {currentStep > 1 && (
                  <Button type="button" variant="outline-secondary" onClick={() => setCurrentStep(s => s - 1)}>Back</Button>
                )}
                <div className="flex-1" />
                {/* Hide the main submit button when Stripe card form is shown — it has its own Pay button */}
                {!(currentStep === 3 && payMethod === 'card' && clientSecret) && (
                  <Button type="submit" disabled={processing}>
                    {processing ? (
                      <><LoadingSpinner size="sm" className="mr-2" />Processing...</>
                    ) : currentStep < 3 ? (
                      'Continue'
                    ) : payMethod === 'card' && !clientSecret ? (
                      'Continue to Payment'
                    ) : (
                      'Place Order'
                    )}
                  </Button>
                )}
              </div>
            </Form>
          </div>

          {/* Summary */}
          <div>
            <Card className="glass sticky top-8">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold text-foreground mb-6">Order Summary</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  {cartItems.reduce((s, i) => s + i.quantity, 0)} items
                </p>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-foreground">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="text-foreground">{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span className="text-foreground">${tax.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-border pt-3 flex justify-between font-semibold">
                    <span className="text-foreground">Total</span>
                    <span className="text-foreground">${total.toFixed(2)}</span>
                  </div>
                </div>
                {shipping === 0 && (
                  <div className="flex items-center gap-2 text-sm text-green-600 bg-green-500/10 border border-green-500/20 rounded-lg p-3">
                    <Truck className="w-4 h-4" />
                    <span>Free shipping on this order!</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
