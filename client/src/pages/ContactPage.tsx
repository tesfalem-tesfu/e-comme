import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin, Send } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Form, FormField } from '../components/ui'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 1000))
    setSubmitted(true)
    setSubmitting(false)
    setFormData({ name: '', email: '', subject: '', message: '' })
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFormData(p => ({ ...p, [e.target.name]: e.target.value }))

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-foreground mb-2">Contact Us</h1>
          <p className="text-muted-foreground text-lg">We'd love to hear from you</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <Card className="glass h-full">
              <CardHeader><CardTitle>Get in Touch</CardTitle></CardHeader>
              <CardContent className="p-6 space-y-6">
                {[
                  { icon: <Mail className="w-5 h-5 text-purple-400" />, label: 'Email', value: 'support@TESFALEMSHOPPING.com', bg: 'bg-purple-500/10' },
                  { icon: <Phone className="w-5 h-5 text-blue-400" />, label: 'Phone', value: '+251 993 325 152', bg: 'bg-blue-500/10' },
                  { icon: <MapPin className="w-5 h-5 text-pink-400" />, label: 'Address', value: '123 Shop St, Commerce City', bg: 'bg-pink-500/10' },
                ].map(c => (
                  <div key={c.label} className="flex items-start gap-4">
                    <div className={`p-2 rounded-lg ${c.bg} shrink-0`}>{c.icon}</div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{c.label}</p>
                      <p className="text-muted-foreground text-sm">{c.value}</p>
                    </div>
                  </div>
                ))}
                <div className="rounded-lg border border-border bg-white/5 p-4">
                  <p className="font-medium text-foreground text-sm mb-3">Business Hours</p>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div className="flex justify-between"><span>Mon – Fri</span><span>9 AM – 6 PM</span></div>
                    <div className="flex justify-between"><span>Saturday</span><span>10 AM – 4 PM</span></div>
                    <div className="flex justify-between"><span>Sunday</span><span>Closed</span></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-3">
            <Card className="glass">
              <CardHeader><CardTitle>Send us a Message</CardTitle></CardHeader>
              <CardContent className="p-6">
                {submitted ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                      <Send className="w-8 h-8 text-green-400" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">Message Sent!</h3>
                    <p className="text-muted-foreground mb-6">We'll get back to you within 24 hours.</p>
                    <Button onClick={() => setSubmitted(false)}>Send Another</Button>
                  </div>
                ) : (
                  <Form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField label="Name" required>
                        <Input name="name" value={formData.name} onChange={handleChange} placeholder="Your name" required />
                      </FormField>
                      <FormField label="Email" required>
                        <Input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" required />
                      </FormField>
                    </div>
                    <FormField label="Subject" required>
                      <Input name="subject" value={formData.subject} onChange={handleChange} placeholder="How can we help?" required />
                    </FormField>
                    <FormField label="Message" required>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Tell us more..."
                        rows={5}
                        required
                        className="w-full rounded-lg border border-border bg-input px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                      />
                    </FormField>
                    <Button type="submit" disabled={submitting} className="w-full">
                      {submitting ? <><LoadingSpinner size="sm" className="mr-2" />Sending...</> : <><Send className="w-4 h-4 mr-2" />Send Message</>}
                    </Button>
                  </Form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <p className="text-center text-muted-foreground mt-8 text-sm">
          Have a question? Check out our <Link to="/faq" className="text-purple-400 hover:text-purple-300">FAQ page</Link>
        </p>
      </div>
    </div>
  )
}

export default ContactPage
