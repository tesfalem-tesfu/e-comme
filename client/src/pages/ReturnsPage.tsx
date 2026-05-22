import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { RotateCcw, Shield, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Form, FormField } from '../components/ui'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const ReturnsPage: React.FC = () => {
  const [formData, setFormData] = useState({ orderNumber: '', email: '', reason: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 1000))
    setSubmitted(true)
    setSubmitting(false)
    setFormData({ orderNumber: '', email: '', reason: '', message: '' })
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setFormData(p => ({ ...p, [e.target.name]: e.target.value }))

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-foreground mb-2">Returns & Exchanges</h1>
          <p className="text-muted-foreground text-lg">Easy returns within 30 days</p>
        </div>

        <Card className="glass mb-6">
          <CardHeader><CardTitle>Our Return Policy</CardTitle></CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="flex items-start gap-3 mb-4">
                  <Shield className="w-6 h-6 text-green-400 shrink-0 mt-1" />
                  <div>
                    <h3 className="font-bold text-foreground mb-1">30-Day Return Policy</h3>
                    <p className="text-sm text-muted-foreground">If you're not satisfied, return most items within 30 days of delivery.</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground mb-2">Eligible items:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {['Unused and unworn items', 'Original packaging and tags', 'Non-final sale items'].map(i => (
                      <li key={i} className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-400" />{i}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground mb-2">Non-returnable:</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {['Final sale items', 'Personalized items', 'Perishable goods', 'Intimate apparel'].map(i => (
                    <li key={i} className="flex items-center gap-2"><AlertCircle className="w-3 h-3 text-red-400" />{i}</li>
                  ))}
                </ul>
                <div className="mt-4 p-3 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
                  <p className="text-sm text-green-300">Free prepaid return labels provided</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass mb-6">
          <CardHeader><CardTitle>How to Return</CardTitle></CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { n: 1, title: 'Initiate Return', desc: 'Start online or contact support' },
                { n: 2, title: 'Package Item', desc: 'Pack securely in original packaging' },
                { n: 3, title: 'Ship Back', desc: 'Use our prepaid label' },
                { n: 4, title: 'Get Refund', desc: '5–7 business days after receipt' },
              ].map(s => (
                <div key={s.n} className="text-center">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold mx-auto mb-3">{s.n}</div>
                  <p className="font-medium text-foreground text-sm mb-1">{s.title}</p>
                  <p className="text-xs text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass mb-6">
          <CardHeader><CardTitle>Refund & Exchange Info</CardTitle></CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 rounded-lg border border-border bg-white/5">
                <div className="flex items-center gap-3 mb-3">
                  <Clock className="w-5 h-5 text-blue-400" />
                  <p className="font-medium text-foreground">Refund Timeline</p>
                </div>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• 5–7 business days after we receive your return</li>
                  <li>• Original shipping charges non-refundable</li>
                  <li>• Refunded to original payment method</li>
                </ul>
              </div>
              <div className="p-4 rounded-lg border border-border bg-white/5">
                <div className="flex items-center gap-3 mb-3">
                  <RotateCcw className="w-5 h-5 text-yellow-400" />
                  <p className="font-medium text-foreground">Exchanges</p>
                </div>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• No additional shipping fees for exchanges</li>
                  <li>• Exchange for same or higher value items</li>
                  <li>• Pay difference for higher-priced items</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass mb-6">
          <CardHeader><CardTitle>Start Your Return</CardTitle></CardHeader>
          <CardContent className="p-6">
            {submitted ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Return Request Submitted!</h3>
                <p className="text-muted-foreground mb-6">You'll receive return instructions within 24 hours.</p>
                <Button onClick={() => setSubmitted(false)}>Submit Another</Button>
              </div>
            ) : (
              <Form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Order Number" required>
                    <Input name="orderNumber" value={formData.orderNumber} onChange={handleChange} placeholder="ORD-123456" required />
                  </FormField>
                  <FormField label="Email Address" required>
                    <Input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" required />
                  </FormField>
                </div>
                <FormField label="Return Reason" required>
                  <select name="reason" value={formData.reason} onChange={handleChange} required
                    className="w-full rounded-lg border border-border bg-input px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                    <option value="">Select a reason</option>
                    <option value="wrong-item">Wrong item received</option>
                    <option value="defective">Defective or damaged</option>
                    <option value="wrong-size">Wrong size</option>
                    <option value="not-as-described">Not as described</option>
                    <option value="no-longer-needed">No longer needed</option>
                    <option value="other">Other</option>
                  </select>
                </FormField>
                <FormField label="Additional Details">
                  <textarea name="message" value={formData.message} onChange={handleChange}
                    placeholder="Any additional details..." rows={4}
                    className="w-full rounded-lg border border-border bg-input px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
                </FormField>
                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? <><LoadingSpinner size="sm" className="mr-2" />Processing...</> : 'Submit Return Request'}
                </Button>
              </Form>
            )}
          </CardContent>
        </Card>

        <div className="rounded-2xl p-8 text-center bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30">
          <h3 className="text-xl font-bold text-foreground mb-2">Need Help?</h3>
          <p className="text-muted-foreground mb-6">Our support team is here to assist with any return questions.</p>
          <Link to="/contact"><Button>Contact Support</Button></Link>
        </div>
      </div>
    </div>
  )
}

export default ReturnsPage
