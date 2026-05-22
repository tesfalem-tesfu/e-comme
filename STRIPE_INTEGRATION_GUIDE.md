# Stripe Payment Integration Guide

## Overview
This guide implements **real Stripe payment processing** for your e-commerce store. After completion, customers will be charged real money and you'll receive funds in your Stripe account.

---

## Architecture

### Flow
```
1. User clicks "Place Order" → Frontend creates Stripe PaymentIntent
2. Stripe returns client_secret → Frontend shows Stripe card form
3. User enters card → Stripe validates & charges
4. Payment succeeds → Backend creates order & clears cart
5. Webhook confirms → Backend marks order as "paid"
```

### Why This Approach?
- **PCI Compliant**: Card data never touches your server
- **3D Secure**: Automatic fraud protection
- **Webhooks**: Handles edge cases (user closes browser mid-payment)
- **Idempotent**: Prevents double-charging

---

## Step 1: Get Stripe Keys

### 1.1 Create Stripe Account
1. Go to https://dashboard.stripe.com/register
2. Complete business verification
3. Navigate to **Developers → API Keys**

### 1.2 Copy Keys
You'll see:
- **Publishable key** (starts with `pk_test_...`) → Goes in frontend `.env`
- **Secret key** (starts with `sk_test_...`) → Goes in backend `.env`
- **Webhook secret** (starts with `whsec_...`) → We'll get this in Step 4

### 1.3 Update Environment Files

**`server/.env`**
```env
STRIPE_SECRET_KEY=sk_test_YOUR_ACTUAL_KEY_HERE
STRIPE_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET_HERE
```

**`client/.env`**
```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_ACTUAL_KEY_HERE
```

---

## Step 2: Install Dependencies

### Backend
```bash
cd server
npm install stripe
```

### Frontend
```bash
cd client
npm install @stripe/stripe-js @stripe/react-stripe-js
```

---

## Step 3: Backend Implementation

### 3.1 Create Stripe Service
**File: `server/src/services/stripe.ts`**

```typescript
import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set in environment variables')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-11-20.acacia', // Use latest version
  typescript: true,
})

/**
 * Create a PaymentIntent for checkout
 * @param amount - Amount in cents (e.g., 1999 = $19.99)
 * @param currency - Currency code (e.g., 'usd')
 * @param metadata - Order metadata for tracking
 */
export async function createPaymentIntent(
  amount: number,
  currency: string = 'usd',
  metadata: Record<string, string> = {}
) {
  return await stripe.paymentIntents.create({
    amount: Math.round(amount), // Stripe requires integer cents
    currency,
    metadata,
    automatic_payment_methods: { enabled: true }, // Enables cards, wallets, etc.
  })
}

/**
 * Verify webhook signature
 */
export function constructWebhookEvent(
  payload: string | Buffer,
  signature: string
) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    throw new Error('STRIPE_WEBHOOK_SECRET is not set')
  }
  return stripe.webhooks.constructEvent(payload, signature, webhookSecret)
}
```

### 3.2 Create Payment Route
**File: `server/src/routes/payment.ts`**

```typescript
import express from 'express'
import { authenticate, AuthRequest } from '../middleware/auth'
import { createPaymentIntent, constructWebhookEvent, stripe } from '../services/stripe'
import { executeQuery, executeQuerySingle } from '../utils/database'

const router = express.Router()

// POST /api/payment/create-intent
router.post('/create-intent', authenticate, async (req: AuthRequest, res) => {
  try {
    const { amount, orderId } = req.body

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid amount' })
    }

    // Convert dollars to cents
    const amountInCents = Math.round(amount * 100)

    const paymentIntent = await createPaymentIntent(amountInCents, 'usd', {
      userId: req.user!.userId.toString(),
      orderId: orderId?.toString() || 'pending',
    })

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      },
    })
  } catch (error: any) {
    console.error('Payment intent creation failed:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// POST /api/payment/webhook - Stripe webhook handler
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'] as string

  try {
    const event = constructWebhookEvent(req.body, sig)

    // Handle different event types
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as any
        const orderId = paymentIntent.metadata.orderId

        if (orderId && orderId !== 'pending') {
          // Mark order as paid
          await executeQuery(
            "UPDATE orders SET payment_status = 'paid', payment_id = ? WHERE id = ?",
            [paymentIntent.id, orderId]
          )
          console.log(`✅ Order ${orderId} marked as paid`)
        }
        break
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as any
        const orderId = paymentIntent.metadata.orderId

        if (orderId && orderId !== 'pending') {
          await executeQuery(
            "UPDATE orders SET payment_status = 'failed' WHERE id = ?",
            [orderId]
          )
          console.log(`❌ Order ${orderId} payment failed`)
        }
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    res.json({ received: true })
  } catch (error: any) {
    console.error('Webhook error:', error.message)
    res.status(400).send(`Webhook Error: ${error.message}`)
  }
})

export default router
```

### 3.3 Register Payment Route
**File: `server/src/index.ts`**

Add near the top:
```typescript
import paymentRoutes from './routes/payment'
```

Add with other routes (BEFORE error handlers):
```typescript
// Special handling for Stripe webhook (needs raw body)
app.use('/api/payment/webhook', paymentRoutes)

// Regular routes
app.use('/api/payment', paymentRoutes)
```

**⚠️ CRITICAL**: The webhook route MUST come before `express.json()` middleware or use a separate raw body parser.

---

## Step 4: Frontend Implementation

### 4.1 Create Stripe Context
**File: `client/src/contexts/StripeContext.tsx`**

```typescript
import React, { createContext, useContext } from 'react'
import { loadStripe, Stripe } from '@stripe/stripe-js'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)

const StripeContext = createContext<Promise<Stripe | null>>(stripePromise)

export const StripeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <StripeContext.Provider value={stripePromise}>{children}</StripeContext.Provider>
}

export const useStripe = () => useContext(StripeContext)
```

### 4.2 Wrap App with Stripe Provider
**File: `client/src/main.tsx`**

```typescript
import { StripeProvider } from './contexts/StripeContext'

// Wrap your app
<StripeProvider>
  <App />
</StripeProvider>
```

### 4.3 Create Payment Component
**File: `client/src/components/StripeCheckoutForm.tsx`**

```typescript
import React, { useState } from 'react'
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { Button } from './ui'
import LoadingSpinner from './ui/LoadingSpinner'

interface Props {
  clientSecret: string
  amount: number
  onSuccess: () => void
  onError: (error: string) => void
}

const StripeCheckoutForm: React.FC<Props> = ({ clientSecret, amount, onSuccess, onError }) => {
  const stripe = useStripe()
  const elements = useElements()
  const [processing, setProcessing] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) {
      onError('Stripe not loaded')
      return
    }

    setProcessing(true)

    const cardElement = elements.getElement(CardElement)
    if (!cardElement) {
      onError('Card element not found')
      setProcessing(false)
      return
    }

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card: cardElement },
    })

    setProcessing(false)

    if (error) {
      onError(error.message || 'Payment failed')
    } else if (paymentIntent?.status === 'succeeded') {
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 border border-border rounded-lg bg-card">
        <CardElement
          options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': { color: '#aab7c4' },
              },
              invalid: { color: '#9e2146' },
            },
          }}
        />
      </div>

      <Button type="submit" disabled={!stripe || processing} className="w-full">
        {processing ? (
          <>
            <LoadingSpinner size="sm" className="mr-2" />
            Processing ${amount.toFixed(2)}...
          </>
        ) : (
          `Pay $${amount.toFixed(2)}`
        )}
      </Button>
    </form>
  )
}

export default StripeCheckoutForm
```

### 4.4 Update CheckoutPage
**File: `client/src/pages/CheckoutPage.tsx`**

Add imports:
```typescript
import { Elements } from '@stripe/react-stripe-js'
import { useStripe } from '../contexts/StripeContext'
import StripeCheckoutForm from '../components/StripeCheckoutForm'
import api from '../services/api'
```

Add state:
```typescript
const [clientSecret, setClientSecret] = useState<string | null>(null)
const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null)
const stripePromise = useStripe()
```

Modify `handleSubmit` to create payment intent:
```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  
  if (!validateStep(currentStep)) return
  
  if (currentStep < 3) {
    setCurrentStep(s => s + 1)
    return
  }

  // Step 3: Create payment intent
  if (payMethod === 'card' && !clientSecret) {
    setProcessing(true)
    try {
      const res = await api.post('/payment/create-intent', { amount: total })
      setClientSecret(res.data.data.clientSecret)
      setPaymentIntentId(res.data.data.paymentIntentId)
    } catch (error) {
      setErrors({ general: 'Failed to initialize payment' })
    } finally {
      setProcessing(false)
    }
    return
  }

  // If payment succeeded, create order
  await createOrder()
}

const createOrder = async () => {
  setProcessing(true)
  try {
    const orderData = {
      shipping_address: { /* ... */ },
      payment_method: payMethod,
      items: cartItems.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
    }
    
    const response = await ordersService.create(orderData)
    
    // Update payment intent with order ID
    if (paymentIntentId) {
      await api.post(`/payment/update-metadata`, {
        paymentIntentId,
        orderId: response.data.data.id,
      })
    }
    
    await cartService.clear()
    navigate('/orders')
  } catch (error) {
    setErrors({ general: 'Order failed' })
  } finally {
    setProcessing(false)
  }
}
```

Replace card form section with:
```typescript
{payMethod === 'card' && clientSecret && (
  <Elements stripe={stripePromise}>
    <StripeCheckoutForm
      clientSecret={clientSecret}
      amount={total}
      onSuccess={createOrder}
      onError={(err) => setErrors({ general: err })}
    />
  </Elements>
)}
```

---

## Step 5: Setup Webhook Endpoint

### 5.1 Expose Local Server (Development)
```bash
# Install Stripe CLI
# Windows: scoop install stripe
# Mac: brew install stripe/stripe-cli/stripe
# Linux: https://stripe.com/docs/stripe-cli

# Login
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:5000/api/payment/webhook
```

Copy the webhook signing secret (starts with `whsec_`) and add to `server/.env`:
```env
STRIPE_WEBHOOK_SECRET=whsec_...
```

### 5.2 Production Webhook
1. Go to https://dashboard.stripe.com/webhooks
2. Click **Add endpoint**
3. URL: `https://yourdomain.com/api/payment/webhook`
4. Events: Select `payment_intent.succeeded` and `payment_intent.payment_failed`
5. Copy the signing secret → Update production `.env`

---

## Step 6: Testing

### Test Cards (Use in Stripe test mode)
```
Success: 4242 4242 4242 4242
Decline: 4000 0000 0000 0002
3D Secure: 4000 0025 0000 3155
```

Any future expiry date, any 3-digit CVV.

### Test Flow
1. Add products to cart
2. Go to checkout
3. Fill shipping info
4. Select "Credit/Debit Card"
5. Enter test card `4242 4242 4242 4242`
6. Click "Pay"
7. Check terminal for webhook event
8. Verify order status in database

---

## Security Checklist

✅ **Never log card numbers**  
✅ **Use HTTPS in production**  
✅ **Validate webhook signatures**  
✅ **Store payment_intent_id, not card details**  
✅ **Use environment variables for keys**  
✅ **Enable Stripe Radar (fraud detection)**  
✅ **Set up email receipts in Stripe Dashboard**

---

## Going Live

1. **Switch to live keys** in Stripe Dashboard → API Keys
2. **Update `.env` files** with `pk_live_...` and `sk_live_...`
3. **Add production webhook** endpoint
4. **Enable 3D Secure** (automatic with `automatic_payment_methods`)
5. **Test with real card** (will charge real money!)
6. **Monitor** Stripe Dashboard for payments

---

## Troubleshooting

### "No such payment_intent"
- Check `clientSecret` is passed correctly
- Verify Stripe keys match (test vs live)

### Webhook not firing
- Check `stripe listen` is running (dev)
- Verify webhook URL is accessible (prod)
- Check webhook signing secret matches

### Payment succeeds but order not created
- Check webhook handler logs
- Verify `orderId` is in payment intent metadata
- Check database connection in webhook handler

---

## Cost
- **Stripe fees**: 2.9% + $0.30 per successful charge
- **No monthly fees** for standard integration
- **Disputes**: $15 fee if you lose

---

## Next Steps
1. Implement this guide step-by-step
2. Test with test cards
3. Add email receipts (Stripe can send automatically)
4. Add refund functionality in admin panel
5. Set up Stripe billing portal for subscriptions (if needed)

---

**Questions?** Check Stripe docs: https://stripe.com/docs/payments/accept-a-payment
