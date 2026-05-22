import React, { useState, useEffect } from 'react'
import { Truck, Clock, MapPin, DollarSign, Check } from 'lucide-react'

interface DeliveryMethod {
  id: number
  name: string
  description: string
  type: 'standard' | 'express' | 'same_day' | 'pickup' | 'international'
  estimated_days_min: number
  estimated_days_max: number
  cost: number
  tracking_available: boolean
}

interface DeliveryZone {
  id: number
  name: string
  delivery_fee: number
  free_delivery_threshold: number
  estimated_delivery_time: number
}

interface DeliveryOptionsProps {
  postalCode: string
  cartTotal: number
  onDeliverySelect: (method: DeliveryMethod, cost: number) => void
  selectedMethod?: DeliveryMethod
}

const DeliveryOptions: React.FC<DeliveryOptionsProps> = ({
  postalCode,
  cartTotal,
  onDeliverySelect,
  selectedMethod
}) => {
  const [methods, setMethods] = useState<DeliveryMethod[]>([])
  const [zone, setZone] = useState<DeliveryZone | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (postalCode) {
      fetchDeliveryOptions()
    }
  }, [postalCode])

  const fetchDeliveryOptions = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Fetch delivery methods
      const methodsResponse = await fetch('/api/delivery/methods')
      if (!methodsResponse.ok) throw new Error('Failed to fetch delivery methods')
      const methodsData = await methodsResponse.json()
      setMethods(methodsData.data)

      // Check delivery zone
      const zoneResponse = await fetch(`/api/delivery/zones?postal_code=${postalCode}`)
      if (zoneResponse.ok) {
        const zoneData = await zoneResponse.json()
        if (zoneData.data.length > 0) {
          setZone(zoneData.data[0])
        }
      }
    } catch (err) {
      setError('Unable to load delivery options')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const calculateDeliveryCost = (method: DeliveryMethod): number => {
    if (method.type === 'pickup') return 0
    
    let cost = method.cost
    
    // Apply free delivery threshold
    if (zone && cartTotal >= zone.free_delivery_threshold) {
      cost = 0
    }
    
    return cost
  }

  const getDeliveryIcon = (type: string) => {
    switch (type) {
      case 'express':
      case 'same_day':
        return <Clock className="w-5 h-5 text-orange-500" />
      case 'pickup':
        return <MapPin className="w-5 h-5 text-blue-500" />
      default:
        return <Truck className="w-5 h-5 text-green-500" />
    }
  }

  const getEstimatedTime = (method: DeliveryMethod) => {
    if (method.type === 'pickup') return 'Available today'
    if (method.type === 'same_day') return 'Today (order before 12 PM)'
    if (method.estimated_days_min === method.estimated_days_max) {
      return `${method.estimated_days_min} business day${method.estimated_days_min > 1 ? 's' : ''}`
    }
    return `${method.estimated_days_min}-${method.estimated_days_max} business days`
  }

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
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

  if (!zone) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
        <div className="flex items-center gap-3">
          <MapPin className="w-5 h-5 text-yellow-600" />
          <div>
            <p className="text-yellow-800 font-medium">Delivery not available</p>
            <p className="text-yellow-600 text-sm">We don't currently deliver to postal code {postalCode}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery Options</h3>
      
      {zone && cartTotal < zone.free_delivery_threshold && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
          <p className="text-green-800 text-sm">
            Add ${(zone.free_delivery_threshold - cartTotal).toFixed(2)} more for free delivery!
          </p>
        </div>
      )}

      <div className="space-y-3">
        {methods.map((method) => {
          const cost = calculateDeliveryCost(method)
          const isSelected = selectedMethod?.id === method.id
          
          return (
            <div
              key={method.id}
              onClick={() => onDeliverySelect(method, cost)}
              className={`
                border rounded-lg p-4 cursor-pointer transition-all
                ${isSelected 
                  ? 'border-purple-500 bg-purple-50' 
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }
              `}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex items-center gap-2 mt-1">
                    {getDeliveryIcon(method.type)}
                    {isSelected && <Check className="w-4 h-4 text-purple-600" />}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{method.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">{method.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <span className="text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {getEstimatedTime(method)}
                      </span>
                      {method.tracking_available && (
                        <span className="text-gray-500">Tracking available</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4 text-gray-400" />
                    <span className="font-semibold text-gray-900">
                      {cost === 0 ? 'FREE' : `$${cost.toFixed(2)}`}
                    </span>
                  </div>
                  {cost === 0 && cartTotal >= zone.free_delivery_threshold && (
                    <p className="text-xs text-green-600 mt-1">Free delivery unlocked!</p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-600">
          <strong>Delivery Area:</strong> {zone.name}
        </p>
        <p className="text-sm text-gray-500 mt-1">
          Estimated delivery time: {zone.estimated_delivery_time} minutes
        </p>
      </div>
    </div>
  )
}

export default DeliveryOptions
