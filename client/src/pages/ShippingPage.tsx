import React from 'react'
import { Link } from 'react-router-dom'
import { Truck, Clock, Shield, MapPin, Package } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, CardTitle } from '../components/ui'

const ShippingPage: React.FC = () => (
  <div className="min-h-screen py-12">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-foreground mb-2">Shipping Information</h1>
        <p className="text-muted-foreground text-lg">Everything you need to know about shipping at TESFALEMSHOPPING</p>
      </div>

      <Card className="glass mb-6">
        <CardHeader><CardTitle>Shipping Options</CardTitle></CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            {[
              { icon: <Truck className="w-10 h-10 text-purple-400" />, title: 'Standard', time: '5–7 business days', price: '$9.99', note: 'Free over $100', bg: 'bg-purple-500/10 border-purple-500/20' },
              { icon: <Clock className="w-10 h-10 text-blue-400" />, title: 'Express', time: '2–3 business days', price: '$19.99', note: 'Free over $200', bg: 'bg-blue-500/10 border-blue-500/20' },
              { icon: <Package className="w-10 h-10 text-pink-400" />, title: 'Overnight', time: '1 business day', price: '$29.99', note: 'Order by 2 PM', bg: 'bg-pink-500/10 border-pink-500/20' },
            ].map(s => (
              <div key={s.title} className={`rounded-xl p-6 border ${s.bg}`}>
                <div className="flex justify-center mb-3">{s.icon}</div>
                <h3 className="font-bold text-foreground mb-1">{s.title}</h3>
                <p className="text-muted-foreground text-sm mb-2">{s.time}</p>
                <p className="text-xl font-bold text-foreground mb-1">{s.price}</p>
                <p className="text-xs text-muted-foreground">{s.note}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="glass mb-6">
        <CardHeader><CardTitle>International Shipping</CardTitle></CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-foreground mb-3">Rates</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {[['Canada & Mexico', '$15.99'], ['Europe', '$24.99'], ['Asia', '$29.99'], ['Australia', '$34.99']].map(([r, p]) => (
                  <li key={r} className="flex justify-between"><span>{r}</span><span className="text-foreground font-medium">{p}</span></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-3">Delivery Times</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {[['Canada & Mexico', '7–10 days'], ['Europe', '10–14 days'], ['Asia', '14–21 days'], ['Australia', '14–21 days']].map(([r, t]) => (
                  <li key={r} className="flex justify-between"><span>{r}</span><span className="text-foreground font-medium">{t}</span></li>
                ))}
              </ul>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4">International customers are responsible for any customs duties or taxes.</p>
        </CardContent>
      </Card>

      <Card className="glass mb-6">
        <CardHeader><CardTitle>Carriers We Use</CardTitle></CardHeader>
        <CardContent className="p-6">
          <div className="flex flex-wrap gap-3">
            {['FedEx', 'UPS', 'USPS', 'DHL'].map(c => (
              <span key={c} className="px-4 py-2 rounded-full border border-border text-muted-foreground text-sm">{c}</span>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="glass mb-6">
        <CardHeader><CardTitle>Special Services</CardTitle></CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: <Shield className="w-6 h-6 text-green-400" />, title: 'Package Protection', desc: 'Add for $2.99 — full refund or replacement for lost/damaged packages.' },
              { icon: <Package className="w-6 h-6 text-purple-400" />, title: 'Gift Wrapping', desc: 'Professional gift wrapping for $4.99, includes personalized message.' },
              { icon: <Truck className="w-6 h-6 text-blue-400" />, title: 'Scheduled Delivery', desc: 'Schedule delivery for a specific date. Available in select areas.' },
            ].map(s => (
              <div key={s.title} className="flex gap-3">
                <div className="shrink-0 mt-1">{s.icon}</div>
                <div>
                  <p className="font-medium text-foreground text-sm mb-1">{s.title}</p>
                  <p className="text-xs text-muted-foreground">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="rounded-2xl p-8 text-center bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30">
        <h3 className="text-xl font-bold text-foreground mb-2">Shipping Questions?</h3>
        <p className="text-muted-foreground mb-6">Our support team is here to help.</p>
        <div className="flex gap-4 justify-center">
          <Link to="/contact"><Button>Contact Support</Button></Link>
          <Link to="/faq"><Button variant="outline-secondary">View FAQ</Button></Link>
        </div>
      </div>
    </div>
  </div>
)

export default ShippingPage
