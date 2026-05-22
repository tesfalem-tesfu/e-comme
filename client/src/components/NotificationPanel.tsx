import React, { useState, useEffect } from 'react'
import { Bell, X, CheckCircle, AlertCircle, Package, ShoppingCart } from 'lucide-react'

interface Notification {
  id: number
  type: 'cart_request' | 'order_confirmation' | 'cart_approved' | 'cart_rejected' | 'order_confirmed' | 'delivery_update'
  title: string
  message: string
  is_read: boolean
  created_at: string
  related_id?: number
}

interface NotificationPanelProps {
  isAdmin?: boolean
  onClose?: () => void
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ isAdmin = false, onClose }) => {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const endpoint = isAdmin ? '/api/cart-approval/notifications/admin' : '/api/cart-approval/notifications/user'
      const response = await fetch(endpoint)
      if (!response.ok) throw new Error('Failed to fetch notifications')
      
      const data = await response.json()
      setNotifications(data.data)
    } catch (err) {
      setError('Failed to load notifications')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (notificationId: number) => {
    try {
      await fetch(`/api/cart-approval/notifications/${notificationId}/read`, {
        method: 'PUT'
      })
      
      setNotifications(prev => prev.map(notif => 
        notif.id === notificationId ? { ...notif, is_read: true } : notif
      ))
    } catch (err) {
      console.error('Failed to mark as read:', err)
    }
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'cart_request':
        return <ShoppingCart className="w-5 h-5 text-yellow-600" />
      case 'cart_approved':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'cart_rejected':
        return <AlertCircle className="w-5 h-5 text-red-600" />
      case 'order_confirmation':
      case 'order_confirmed':
        return <Package className="w-5 h-5 text-blue-600" />
      default:
        return <Bell className="w-5 h-5 text-gray-600" />
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    
    if (diff < 60000) return 'Just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`
    return date.toLocaleDateString()
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg w-96 max-h-96 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-purple-600" />
          <h3 className="font-semibold text-gray-900">
            {isAdmin ? 'Admin' : 'User'} Notifications
          </h3>
          {unreadCount > 0 && (
            <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        {onClose && (
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="overflow-y-auto max-h-80">
        {loading ? (
          <div className="p-4 text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mx-auto"></div>
          </div>
        ) : error ? (
          <div className="p-4 text-center text-red-600">
            {error}
          </div>
        ) : notifications.length > 0 ? (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                !notification.is_read ? 'bg-purple-50' : ''
              }`}
              onClick={() => !notification.is_read && markAsRead(notification.id)}
            >
              <div className="flex gap-3">
                <div className="flex-shrink-0 mt-1">
                  {getIcon(notification.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${!notification.is_read ? 'font-semibold' : ''} text-gray-900`}>
                    {notification.title}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                  <p className="text-xs text-gray-500 mt-2">{formatDate(notification.created_at)}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-gray-500">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No notifications</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default NotificationPanel
