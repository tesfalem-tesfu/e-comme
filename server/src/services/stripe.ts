import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.startsWith('sk_test_your')) {
  console.warn('⚠️  STRIPE_SECRET_KEY not configured — payment features disabled')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2023-10-16' as any,
  typescript: true,
})

/** Convert dollar amount to cents */
export const toCents = (dollars: number) => Math.round(dollars * 100)

/** Create a PaymentIntent */
export async function createPaymentIntent(
  amountDollars: number,
  currency = 'usd',
  metadata: Record<string, string> = {}
) {
  return stripe.paymentIntents.create({
    amount: toCents(amountDollars),
    currency,
    metadata,
    automatic_payment_methods: { enabled: true },
  })
}

/** Verify Stripe webhook signature */
export function constructWebhookEvent(payload: Buffer | string, signature: string) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) throw new Error('STRIPE_WEBHOOK_SECRET not set')
  return stripe.webhooks.constructEvent(payload, signature, secret)
}
