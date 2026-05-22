import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, Truck, CheckCircle, Clock, XCircle, Eye } from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { ordersService } from '../services/products'

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
  pending:    { color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30', icon: <Clock className="w-3 h-3" /> },
  confirmed:  { color: 'bg-blue-500/20 text-blue-300 border-blue-500/30',   icon: <CheckCircle className="w-3 h-3" /> },
  processing: { color: 'bg-purple-500/20 text-purple-300 border-purple-500/30', icon: <Clock className="w-3 h-3" /> },
  shipped:    { color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30', icon: <Truck className="w-3 h-3" /> },
  delivered:  { color: 'bg-green-500/20 text-green-300 border-green-500/30',  icon: <CheckCircle className="w-3 h-3" /> },
  cancelled:  { color: 'bg-red-500/20 text-red-300 border-red-500/30',     icon: <XCircle className="w-3 h-3" /> },
  refunded:   { color: 'bg-gray-500/20 text-gray-300 border-gray-500/30',   icon: <XCircle className="w-3 h-3" /> },
}

const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<any>(null)

  useEffect(() => {
    ordersService.getAll().then(r => setOrders(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  const filtered = statusFilter === 'all' ? orders : orders.filter(o => o.status === statusFilter)
  const inputCls = "px-3 py-2 glass rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500 border border-border text-sm"

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-1">My Orders</h1>
        <p className="text-muted-foreground mb-6">Track and manage your orders</p>

        <div className="flex justify-between items-center mb-6">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={inputCls}>
            <option value="all">All Orders</option>
            {Object.keys(statusConfig).map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="glass rounded-2xl p-16 text-center">
            <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No orders found</h3>
            <Link to="/products" className="inline-block mt-4 px-6 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg text-sm font-medium">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(order => {
              const cfg = statusConfig[order.status] || statusConfig.pending
              const addr = typeof order.shipping_address === 'string' ? JSON.parse(order.shipping_address) : order.shipping_address
              return (
                <div key={order.id} className="glass rounded-2xl p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-semibold text-foreground">{order.order_number}</h3>
                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium border ${cfg.color}`}>
                          {cfg.icon}{order.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-foreground text-lg">${parseFloat(order.total_amount).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground capitalize">{order.payment_status}</p>
                    </div>
                  </div>
                  {addr && <p className="text-sm text-muted-foreground mb-3">Ship to: {addr.first_name} {addr.last_name}, {addr.city}</p>}
                  <button onClick={() => setSelectedOrder(order)}
                    className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors">
                    <Eye className="w-4 h-4" />View Details
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {selectedOrder && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={() => setSelectedOrder(null)}>
            <div className="glass rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-foreground">Order {selectedOrder.order_number}</h2>
                <button onClick={() => setSelectedOrder(null)} className="text-muted-foreground hover:text-foreground text-2xl leading-none">&times;</button>
              </div>
              <div className="space-y-3 text-sm">
                {[['Status', selectedOrder.status], ['Payment', selectedOrder.payment_status], ['Subtotal', `$${parseFloat(selectedOrder.subtotal).toFixed(2)}`], ['Shipping', `$${parseFloat(selectedOrder.shipping_amount).toFixed(2)}`], ['Tax', `$${parseFloat(selectedOrder.tax_amount).toFixed(2)}`]].map(([k, v]) => (
                  <div key={k} className="flex justify-between"><span className="text-muted-foreground">{k}</span><span className="text-foreground capitalize">{v}</span></div>
                ))}
                <div className="flex justify-between font-bold border-t border-border pt-2 text-foreground"><span>Total</span><span>${parseFloat(selectedOrder.total_amount).toFixed(2)}</span></div>
              </div>
              <button onClick={() => setSelectedOrder(null)}
                className="w-full mt-4 py-2 glass border border-border text-foreground rounded-lg text-sm hover:bg-white/10 transition-colors">Close</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default OrdersPage
