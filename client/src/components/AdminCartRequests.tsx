import React, { useState, useEffect } from 'react'
import { ShoppingCart, Clock, CheckCircle, XCircle, AlertCircle, Package, User, Mail } from 'lucide-react'

interface CartRequest {
  id: number
  product_id: number
  product_name: string
  price: number
  images: string
  quantity: number
  status: 'pending' | 'approved' | 'rejected' | 'expired'
  admin_notes?: string
  created_at: string
  expires_at: string
  user: {
    first_name: string
    last_name: string
    email: string
  }
  category_name?: string
}

interface AdminCartRequestsProps {
  onApprove?: (requestId: number) => void
  onReject?: (requestId: number) => void
}

const AdminCartRequests: React.FC<AdminCartRequestsProps> = ({ onApprove, onReject }) => {
  const [requests, setRequests] = useState<CartRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const [actionLoading, setActionLoading] = useState<number | null>(null)
  const [showRejectModal, setShowRejectModal] = useState<number | null>(null)
  const [rejectNotes, setRejectNotes] = useState('')

  useEffect(() => {
    fetchRequests()
  }, [filter])

  const fetchRequests = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const params = new URLSearchParams()
      if (filter !== 'all') {
        params.append('status', filter)
      }
      
      const response = await fetch(`/api/cart-approval/requests?${params}`)
      if (!response.ok) throw new Error('Failed to fetch cart requests')
      
      const data = await response.json()
      setRequests(data.data.data)
    } catch (err) {
      setError('Failed to load cart requests')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (requestId: number) => {
    setActionLoading(requestId)
    
    try {
      const response = await fetch(`/api/cart-approval/requests/${requestId}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_notes: 'Approved by admin' })
      })
      
      if (!response.ok) throw new Error('Failed to approve request')
      
      // Update local state
      setRequests(prev => prev.map(req => 
        req.id === requestId ? { ...req, status: 'approved' } : req
      ))
      
      onApprove?.(requestId)
    } catch (err) {
      setError('Failed to approve request')
      console.error(err)
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async () => {
    if (!showRejectModal) return
    
    setActionLoading(showRejectModal)
    
    try {
      const response = await fetch(`/api/cart-approval/requests/${showRejectModal}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_notes: rejectNotes })
      })
      
      if (!response.ok) throw new Error('Failed to reject request')
      
      // Update local state
      setRequests(prev => prev.map(req => 
        req.id === showRejectModal ? { ...req, status: 'rejected', admin_notes: rejectNotes } : req
      ))
      
      setShowRejectModal(null)
      setRejectNotes('')
      onReject?.(showRejectModal)
    } catch (err) {
      setError('Failed to reject request')
      console.error(err)
    } finally {
      setActionLoading(null)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" />
      case 'expired':
        return <Clock className="w-5 h-5 text-gray-600" />
      default:
        return <AlertCircle className="w-5 h-5 text-yellow-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-50 text-green-800 border-green-200'
      case 'rejected':
        return 'bg-red-50 text-red-800 border-red-200'
      case 'expired':
        return 'bg-gray-50 text-gray-800 border-gray-200'
      default:
        return 'bg-yellow-50 text-yellow-800 border-yellow-200'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isExpired = (expiresAt: string) => {
    return new Date(expiresAt) < new Date()
  }

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <p className="text-red-600">{error}</p>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900">Cart Requests</h2>
            <span className="px-2 py-1 bg-purple-100 text-purple-800 text-sm rounded-full">
              {requests.filter(r => r.status === 'pending').length} pending
            </span>
          </div>
          
          {/* Filter */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Requests</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Requests List */}
      <div className="divide-y divide-gray-200">
        {requests.length > 0 ? (
          requests.map((request) => (
            <div key={request.id} className="p-6 hover:bg-gray-50">
              <div className="flex items-start justify-between">
                {/* Product Info */}
                <div className="flex gap-4">
                  <img
                    src={JSON.parse(request.images || '[]')[0] || '/placeholder-product.jpg'}
                    alt={request.product_name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div>
                    <h3 className="font-medium text-gray-900">{request.product_name}</h3>
                    <p className="text-sm text-gray-600">{request.category_name}</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">
                      ${request.price} × {request.quantity} = ${(request.price * request.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Request Info */}
                <div className="text-right">
                  <div className="flex items-center gap-2 mb-2">
                    {getStatusIcon(request.status)}
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2">
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {request.user.first_name} {request.user.last_name}
                    </div>
                    <div className="flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {request.user.email}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(request.created_at)}
                    </div>
                  </div>

                  {/* Actions */}
                  {request.status === 'pending' && !isExpired(request.expires_at) && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(request.id)}
                        disabled={actionLoading === request.id}
                        className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 disabled:opacity-50"
                      >
                        {actionLoading === request.id ? 'Approving...' : 'Approve'}
                      </button>
                      <button
                        onClick={() => setShowRejectModal(request.id)}
                        disabled={actionLoading === request.id}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  
                  {request.status === 'pending' && isExpired(request.expires_at) && (
                    <span className="text-xs text-gray-500">Expired</span>
                  )}
                </div>
              </div>

              {/* Admin Notes */}
              {request.admin_notes && (
                <div className="mt-3 p-2 bg-gray-50 rounded text-sm text-gray-600">
                  <strong>Admin Notes:</strong> {request.admin_notes}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="p-12 text-center">
            <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No cart requests found</p>
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reject Cart Request</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for rejection (optional)
              </label>
              <textarea
                value={rejectNotes}
                onChange={(e) => setRejectNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                rows={3}
                placeholder="Enter reason for rejection..."
              />
            </div>
            
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowRejectModal(null)
                  setRejectNotes('')
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={actionLoading === showRejectModal}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {actionLoading === showRejectModal ? 'Rejecting...' : 'Reject Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminCartRequests
