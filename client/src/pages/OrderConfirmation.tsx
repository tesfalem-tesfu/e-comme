import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CheckCircle, Package, CreditCard, AlertCircle, Clock, ArrowRight } from 'lucide-react'

interface OrderDetails {
  product: {
    id: number
    name: string
    price: number
    images: string[]
  }
  quantity: number
  total_amount: number
  approved_by: number
}

interface ConfirmationData {
  id: number
  confirmation_token: string
  user_id: number
  status: 'pending' | 'confirmed' | 'expired' | 'cancelled'
  expires_at: string
  confirmed_at?: string
  order_details: OrderDetails
  user: {
    first_name: string
    last_name: string
    email: string
  }
}

const OrderConfirmation: React.FC = () => {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  
  const [confirmation, setConfirmation] = useState<ConfirmationData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  useEffect(() => {
    if (token) {
      fetchConfirmation()
    }
  }, [token])

  const fetchConfirmation = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/cart-approval/confirmations/${token}`)
      if (!response.ok) {
        if (response.status === 404) {
          setError('Invalid or expired confirmation link')
        } else {
          throw new Error('Failed to fetch confirmation details')
        }
        return
      }
      
      const data = await response.json()
      setConfirmation(data.data)
    } catch (err) {
      setError('Unable to load confirmation details')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmOrder = async () => {
    if (!token) return
    
    setConfirming(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/cart-approval/confirmations/${token}/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (!response.ok) {
        if (response.status === 401) {
          setError('Please login to confirm your order')
          // Redirect to login with return URL
          navigate('/login?return=' + encodeURIComponent(window.location.pathname))
          return
        }
        throw new Error('Failed to confirm order')
      }
      
      const data = await response.json()
      setConfirmed(true)
      
      // Redirect to order success page after 3 seconds
      setTimeout(() => {
        navigate(`/order-success/${data.data.order_id}`)
      }, 3000)
      
    } catch (err) {
      setError('Failed to confirm order. Please try again.')
      console.error(err)
    } finally {
      setConfirming(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date()
    const expires = new Date(expiresAt)
    const diff = expires.getTime() - now.getTime()
    
    if (diff <= 0) return 'Expired'
    
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    
    return `${hours}h ${minutes}m`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading confirmation details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Confirmation Error</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!confirmation) {
    return null
  }

  if (confirmed) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full mx-4 text-center">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Confirmed!</h2>
          <p className="text-gray-600 mb-4">Your order has been successfully placed and is being processed.</p>
          <p className="text-sm text-gray-500">Redirecting to order details...</p>
        </div>
      </div>
    )
  }

  const { order_details } = confirmation
  const timeRemaining = getTimeRemaining(confirmation.expires_at)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Confirm Your Order</h1>
              <p className="text-gray-600 mt-1">
                Hi {confirmation.user.first_name}, please review and confirm your order details
              </p>
            </div>
            <div className="text-right">
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                timeRemaining === 'Expired' 
                  ? 'bg-red-100 text-red-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                <Clock className="w-4 h-4" />
                {timeRemaining === 'Expired' ? 'Expired' : `Expires in ${timeRemaining}`}
              </div>
            </div>
          </div>
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Details</h2>
          
          <div className="border rounded-lg p-4 mb-4">
            <div className="flex gap-4">
              <img
                src={order_details.product.images[0] || '/placeholder-product.jpg'}
                alt={order_details.product.name}
                className="w-20 h-20 object-cover rounded-lg"
              />
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{order_details.product.name}</h3>
                <p className="text-gray-600">Quantity: {order_details.quantity}</p>
                <p className="text-lg font-semibold text-purple-600 mt-2">
                  {formatPrice(order_details.product.price)}
                </p>
              </div>
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="border-t pt-4">
            <div className="space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(order_details.product.price * order_details.quantity)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax (13%)</span>
                <span>{formatPrice(order_details.total_amount * 0.13)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span>Free</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span className="text-purple-600">
                    {formatPrice(order_details.total_amount * 1.13)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Features */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Package className="w-5 h-5 text-purple-600" />
              <span className="text-gray-700">Premium Quality Product</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-gray-700">Quality Guaranteed</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <CreditCard className="w-5 h-5 text-blue-600" />
              <span className="text-gray-700">Secure Payment</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <ArrowRight className="w-5 h-5 text-orange-600" />
              <span className="text-gray-700">Fast Delivery</span>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Process</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Request Submitted</p>
                <p className="text-sm text-gray-600">Your cart request was submitted</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Admin Approved</p>
                <p className="text-sm text-gray-600">Your request has been approved by admin</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <Clock className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Waiting for Confirmation</p>
                <p className="text-sm text-gray-600">Please confirm to complete your order</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 opacity-50">
              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                <Package className="w-4 h-4 text-gray-400" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Order Processing</p>
                <p className="text-sm text-gray-600">After confirmation, your order will be processed</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          {timeRemaining === 'Expired' ? (
            <div className="text-center">
              <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Confirmation Expired</h3>
              <p className="text-gray-600 mb-4">
                This confirmation link has expired. Please submit a new cart request.
              </p>
              <button
                onClick={() => navigate('/products')}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <div className="text-center">
              <button
                onClick={handleConfirmOrder}
                disabled={confirming}
                className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-lg font-semibold"
              >
                {confirming ? 'Confirming...' : 'Confirm Order'}
              </button>
              <p className="text-sm text-gray-500 mt-2">
                By confirming, you agree to purchase this product
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default OrderConfirmation
