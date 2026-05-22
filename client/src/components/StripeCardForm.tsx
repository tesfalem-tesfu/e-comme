import React, { useState } from 'react'
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { Shield, Lock } from 'lucide-react'
import LoadingSpinner from './ui/LoadingSpinner'

interface Props {
  clientSecret: string
  amount: number
  onSuccess: (paymentIntentId: string) => void
  onError: (error: string) => void
}

const StripeCardForm: React.FC<Props> = ({ clientSecret, amount, onSuccess, onError }) => {
  const stripe = useStripe()
  const elements = useElements()
  const [processing, setProcessing] = useState(false)
  const [cardError, setCardError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements) return

    setProcessing(true)
    setCardError('')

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
      setCardError(error.message || 'Payment failed')
      onError(error.message || 'Payment failed')
    } else if (paymentIntent?.status === 'succeeded') {
      onSuccess(paymentIntent.id)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Stripe card input */}
      <div className="p-4 rounded-xl border-2 border-[hsl(var(--border))] bg-white focus-within:border-purple-500 transition-colors">
        <CardElement
          options={{
            style: {
              base: {
                fontSize: '15px',
                color: '#1a1a2e',
                fontFamily: 'system-ui, sans-serif',
                '::placeholder': { color: '#9ca3af' },
                iconColor: '#7c3aed',
              },
              invalid: {
                color: '#ef4444',
                iconColor: '#ef4444',
              },
            },
            hidePostalCode: false,
          }}
        />
      </div>

      {cardError && (
        <p className="text-sm text-red-500 flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-full bg-red-100 text-red-500 flex items-center justify-center text-xs font-bold shrink-0">!</span>
          {cardError}
        </p>
      )}

      {/* Test card hint */}
      <div className="text-xs text-[hsl(var(--muted-foreground))] bg-[hsl(var(--muted))] rounded-lg px-3 py-2">
        <span className="font-medium">Test card:</span> 4242 4242 4242 4242 · Any future date · Any CVV
      </div>

      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold hover:from-purple-600 hover:to-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20 text-base"
      >
        {processing ? (
          <>
            <LoadingSpinner size="sm" />
            Processing payment...
          </>
        ) : (
          <>
            <Lock className="w-4 h-4" />
            Pay ${amount.toFixed(2)} securely
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-2 text-xs text-[hsl(var(--muted-foreground))]">
        <Shield className="w-3.5 h-3.5 text-green-500" />
        <span>256-bit SSL encryption · Powered by Stripe</span>
      </div>
    </form>
  )
}

export default StripeCardForm
