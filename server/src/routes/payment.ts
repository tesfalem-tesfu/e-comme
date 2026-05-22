import express from 'express'
import { authenticate, AuthRequest } from '../middleware/auth'
import { createPaymentIntent, constructWebhookEvent, stripe } from '../services/stripe'
import { executeQuery } from '../utils/database'

const router = express.Router()

// POST /api/payment/create-intent
router.post('/create-intent', authenticate, async (req: AuthRequest, res) => {
  try {
    const { amount } = req.body

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid amount' })
    }

    // Safety check — amount should be in dollars (e.g. 29.99), not cents
    // If someone passes 2900, that's $2900 which is likely a bug
    const amountDollars = parseFloat(amount)
    if (isNaN(amountDollars) || amountDollars <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid amount' })
    }

    console.log('Creating PaymentIntent for $', amountDollars)
    console.log('Stripe key prefix:', process.env.STRIPE_SECRET_KEY?.substring(0, 20))

    const paymentIntent = await createPaymentIntent(amountDollars, 'usd', {
      userId: req.user!.userId.toString(),
      userEmail: req.user!.email,
    })

    console.log('PaymentIntent created:', paymentIntent.id)

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      },
    })
  } catch (error: any) {
    console.error('Payment intent error FULL:', error)
    console.error('Stripe error message:', error.message)
    console.error('Stripe error type:', error.type)
    res.status(500).json({ success: false, error: error.message || 'Payment initialization failed' })
  }
})

// POST /api/payment/update-metadata - link payment to order
router.post('/update-metadata', authenticate, async (req: AuthRequest, res) => {
  try {
    const { paymentIntentId, orderId } = req.body

    await stripe.paymentIntents.update(paymentIntentId, {
      metadata: { orderId: orderId.toString() },
    })

    res.json({ success: true })
  } catch (error: any) {
    console.error('Metadata update error:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// POST /api/payment/webhook - Stripe webhook (raw body required)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature']

  if (!sig) {
    return res.status(400).send('Missing stripe-signature header')
  }

  try {
    const event = constructWebhookEvent(req.body, Array.isArray(sig) ? sig[0] : sig)

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const pi = event.data.object as any
        const orderId = pi.metadata?.orderId

        if (orderId) {
          await executeQuery(
            "UPDATE orders SET payment_status = 'paid', payment_id = ? WHERE id = ?",
            [pi.id, orderId]
          )
          console.log(`✅ Payment succeeded for order ${orderId}`)
        }
        break
      }

      case 'payment_intent.payment_failed': {
        const pi = event.data.object as any
        const orderId = pi.metadata?.orderId

        if (orderId) {
          await executeQuery(
            "UPDATE orders SET payment_status = 'failed' WHERE id = ?",
            [orderId]
          )
          console.log(`❌ Payment failed for order ${orderId}`)
        }
        break
      }

      default:
        console.log(`Unhandled webhook event: ${event.type}`)
    }

    res.json({ received: true })
  } catch (error: any) {
    console.error('Webhook error:', error.message)
    res.status(400).send(`Webhook Error: ${error.message}`)
  }
})

export default router
