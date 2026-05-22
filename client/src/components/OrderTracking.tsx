import React, { useState, useEffect } from 'react'
import { Package, Truck, MapPin, Clock, CheckCircle, AlertCircle, Phone } from 'lucide-react'

interface TrackingEvent {
  id: number
  event_type: 'created' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'failed' | 'exception'
  location: string
  description: string
  timestamp: string
  lat?: number
  lng?: number
}

interface Shipment {
  id: number
  tracking_number: string
  status: 'pending' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'failed' | 'returned'
  estimated_delivery_date: string
  actual_delivery_date?: string
  delivery_address: any
  delivery_method_name: string
  courier_name: string
  driver_first_name?: string
  driver_last_name?: string
  driver_phone?: string
  tracking_events: TrackingEvent[]
}

interface OrderTrackingProps {
  trackingNumber?: string
  orderId?: number
}

const OrderTracking: React.FC<OrderTrackingProps> = ({ trackingNumber, orderId }) => {
  const [shipment, setShipment] = useState<Shipment | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [trackingInput, setTrackingInput] = useState('')

  useEffect(() => {
    if (trackingNumber) {
      fetchTracking(trackingNumber)
    }
  }, [trackingNumber])

  const fetchTracking = async (number: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/delivery/shipments/${number}`)
      if (!response.ok) {
        if (response.status === 404) {
          setError('Tracking number not found')
        } else {
          throw new Error('Failed to fetch tracking information')
        }
        return
      }
      
      const data = await response.json()
      setShipment(data.data)
    } catch (err) {
      setError('Unable to load tracking information')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (trackingInput.trim()) {
      fetchTracking(trackingInput.trim())
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'out_for_delivery':
        return <Truck className="w-5 h-5 text-blue-600" />
      case 'failed':
      case 'exception':
        return <AlertCircle className="w-5 h-5 text-red-600" />
      default:
        return <Package className="w-5 h-5 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'text-green-600 bg-green-50 border-green-200'
      case 'out_for_delivery':
        return 'text-blue-600 bg-blue-50 border-blue-200'
      case 'failed':
      case 'exception':
        return 'text-red-600 bg-red-50 border-red-200'
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'created':
        return <Package className="w-4 h-4" />
      case 'picked_up':
        return <Truck className="w-4 h-4" />
      case 'in_transit':
        return <Truck className="w-4 h-4" />
      case 'out_for_delivery':
        return <Truck className="w-4 h-4" />
      case 'delivered':
        return <CheckCircle className="w-4 h-4" />
      case 'failed':
      case 'exception':
        return <AlertCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (!trackingNumber) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Track Your Order</h3>
        
        <form onSubmit={handleTrackSubmit} className="flex gap-3">
          <input
            type="text"
            value={trackingInput}
            onChange={(e) => setTrackingInput(e.target.value)}
            placeholder="Enter tracking number"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
          >
            {loading ? 'Tracking...' : 'Track'}
          </button>
        </form>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-4 h-4 bg-gray-200 rounded-full"></div>
                <div className="h-3 bg-gray-200 rounded flex-1"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <div>
            <p className="text-red-800 font-medium">Tracking Error</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  if (!shipment) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
        <p className="text-gray-600">No tracking information available</p>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold">Order Tracking</h3>
            <p className="text-purple-100 mt-1">Tracking Number: {shipment.tracking_number}</p>
          </div>
          <div className={`px-3 py-1 rounded-full border ${getStatusColor(shipment.status)}`}>
            <span className="font-medium capitalize">
              {shipment.status.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Delivery Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Delivery Address
            </h4>
            <div className="text-sm text-gray-600">
              {JSON.parse(shipment.delivery_address).first_name} {JSON.parse(shipment.delivery_address).last_name}<br />
              {JSON.parse(shipment.delivery_address).address1}<br />
              {JSON.parse(shipment.delivery_address).city}, {JSON.parse(shipment.delivery_address).province}<br />
              {JSON.parse(shipment.delivery_address).postal_code}
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3">Delivery Details</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p><strong>Method:</strong> {shipment.delivery_method_name}</p>
              <p><strong>Courier:</strong> {shipment.courier_name}</p>
              {shipment.estimated_delivery_date && (
                <p><strong>Est. Delivery:</strong> {formatDate(shipment.estimated_delivery_date)}</p>
              )}
              {shipment.actual_delivery_date && (
                <p><strong>Delivered:</strong> {formatDate(shipment.actual_delivery_date)}</p>
              )}
            </div>
          </div>
        </div>

        {/* Driver Info */}
        {shipment.driver_first_name && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-blue-900">Delivery Driver</h4>
                <p className="text-blue-700">
                  {shipment.driver_first_name} {shipment.driver_last_name}
                </p>
              </div>
              {shipment.driver_phone && (
                <a
                  href={`tel:${shipment.driver_phone}`}
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                >
                  <Phone className="w-4 h-4" />
                  {shipment.driver_phone}
                </a>
              )}
            </div>
          </div>
        )}

        {/* Tracking Timeline */}
        <div>
          <h4 className="font-medium text-gray-900 mb-4">Tracking History</h4>
          <div className="space-y-4">
            {shipment.tracking_events.map((event, index) => (
              <div key={event.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    index === 0 ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {getEventIcon(event.event_type)}
                  </div>
                  {index < shipment.tracking_events.length - 1 && (
                    <div className="w-0.5 h-16 bg-gray-200 mt-2"></div>
                  )}
                </div>
                <div className="flex-1 pb-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900 capitalize">
                        {event.event_type.replace('_', ' ')}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                      {event.location && (
                        <p className="text-sm text-gray-500 mt-1">{event.location}</p>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 whitespace-nowrap">
                      {formatDate(event.timestamp)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderTracking
