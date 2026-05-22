import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronUp, HelpCircle, ShoppingBag, CreditCard, Truck, Shield } from 'lucide-react'
import { Button, Card, CardContent } from '../components/ui'

const faqs = [
  { id: 1, q: 'How do I create an account?', a: 'Click "Sign Up" in the top navigation, fill in your details, and verify your email. You\'ll be ready to shop in minutes.', cat: 'account' },
  { id: 2, q: 'What payment methods do you accept?', a: 'We accept all major credit cards (Visa, MasterCard, Amex), PayPal, Apple Pay, Google Pay, and Telebir Ethiopia. All payments are encrypted and secure.', cat: 'payment' },
  { id: 3, q: 'How long does shipping take?', a: 'Standard shipping takes 5–7 business days. Express (2–3 days) and overnight options are available at checkout.', cat: 'shipping' },
  { id: 4, q: 'What is your return policy?', a: 'We offer a 30-day return policy for most items. Products must be unused and in original packaging. Contact support to initiate a return.', cat: 'returns' },
  { id: 5, q: 'How can I track my order?', a: 'Once your order ships, you\'ll receive a tracking number via email. Use it on our website or the carrier\'s site to track in real-time.', cat: 'shipping' },
  { id: 6, q: 'Do you offer international shipping?', a: 'Yes, we ship to over 50 countries. Rates and delivery times vary by destination — check availability at checkout.', cat: 'shipping' },
  { id: 7, q: 'How do I cancel my order?', a: 'Orders can be cancelled within 2 hours of placement. After that, wait for delivery and initiate a return. Contact support for help.', cat: 'orders' },
  { id: 8, q: 'Is my personal information secure?', a: 'Absolutely. We use SSL encryption to protect your data and never share personal information with third parties without consent.', cat: 'security' },
  { id: 9, q: 'How do I use a promo code?', a: 'Enter your promo code in the "Promo Code" field at checkout and click Apply. Only one code can be used per order.', cat: 'payment' },
]

const categories = [
  { id: 'all', label: 'All', icon: <HelpCircle className="w-4 h-4" /> },
  { id: 'account', label: 'Account', icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'payment', label: 'Payment', icon: <CreditCard className="w-4 h-4" /> },
  { id: 'shipping', label: 'Shipping', icon: <Truck className="w-4 h-4" /> },
  { id: 'returns', label: 'Returns', icon: <Shield className="w-4 h-4" /> },
  { id: 'orders', label: 'Orders', icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'security', label: 'Security', icon: <Shield className="w-4 h-4" /> },
]

const FAQPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('all')
  const [expanded, setExpanded] = useState<number[]>([])

  const toggle = (id: number) =>
    setExpanded(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  const filtered = activeCategory === 'all' ? faqs : faqs.filter(f => f.cat === activeCategory)

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-foreground mb-2">FAQ</h1>
          <p className="text-muted-foreground text-lg">Answers to common questions about TESFALEMSHOPPING</p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                activeCategory === c.id
                  ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white border-transparent'
                  : 'border-border text-muted-foreground hover:text-foreground hover:border-purple-500/50'
              }`}
            >
              {c.icon}{c.label}
            </button>
          ))}
        </div>

        <div className="space-y-3 mb-10">
          {filtered.map(item => (
            <Card key={item.id} className="glass overflow-hidden">
              <CardContent className="p-0">
                <button
                  className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors"
                  onClick={() => toggle(item.id)}
                >
                  <span className="font-medium text-foreground">{item.q}</span>
                  {expanded.includes(item.id)
                    ? <ChevronUp className="w-5 h-5 text-muted-foreground shrink-0" />
                    : <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />}
                </button>
                {expanded.includes(item.id) && (
                  <div className="px-6 pb-4 border-t border-border">
                    <p className="text-muted-foreground text-sm pt-4">{item.a}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="rounded-2xl p-8 text-center bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30">
          <h3 className="text-xl font-bold text-foreground mb-2">Still have questions?</h3>
          <p className="text-muted-foreground mb-6">Our support team is available 24/7.</p>
          <Link to="/contact"><Button>Contact Us</Button></Link>
        </div>
      </div>
    </div>
  )
}

export default FAQPage
