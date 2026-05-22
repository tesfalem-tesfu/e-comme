import React from 'react'
import { Link } from 'react-router-dom'
import { Shield, Eye, Database, Gavel } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, CardTitle } from '../components/ui'

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <Card className="glass mb-6">
    <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
    <CardContent className="p-6">{children}</CardContent>
  </Card>
)

const PrivacyPage: React.FC = () => (
  <div className="min-h-screen py-12">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-foreground mb-2">Privacy Policy</h1>
        <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
      </div>

      <Section title="Our Privacy Commitment">
        <p className="text-muted-foreground mb-4">
          At TESFALEMSHOPPING, we are committed to protecting your privacy and ensuring the security of your personal information.
          This policy outlines how we collect, use, and protect your data.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: <Shield className="w-6 h-6 text-green-400" />, title: 'Secure Storage', desc: 'Industry-standard encryption for all data' },
            { icon: <Eye className="w-6 h-6 text-blue-400" />, title: 'Transparency', desc: 'Clear about what we collect and why' },
            { icon: <Gavel className="w-6 h-6 text-purple-400" />, title: 'Your Rights', desc: 'Access, modify, or delete your data anytime' },
          ].map(c => (
            <div key={c.title} className="p-4 rounded-lg border border-border bg-white/5 text-center">
              <div className="flex justify-center mb-2">{c.icon}</div>
              <p className="font-medium text-foreground text-sm mb-1">{c.title}</p>
              <p className="text-xs text-muted-foreground">{c.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Information We Collect">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Database className="w-5 h-5 text-purple-400" />
              <p className="font-medium text-foreground">Personal Information</p>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1">
              {['Name and contact information', 'Billing and shipping addresses', 'Payment information (encrypted)', 'Account credentials'].map(i => <li key={i}>• {i}</li>)}
            </ul>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Eye className="w-5 h-5 text-blue-400" />
              <p className="font-medium text-foreground">Usage Information</p>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1">
              {['IP address and browser type', 'Pages visited and time spent', 'Click patterns and navigation', 'Device information'].map(i => <li key={i}>• {i}</li>)}
            </ul>
          </div>
        </div>
      </Section>

      <Section title="How We Use Your Information">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Service Delivery', items: ['Process and fulfill orders', 'Provide customer support', 'Send order confirmations', 'Process payments securely'] },
            { title: 'Personalization', items: ['Personalize your experience', 'Recommend products', 'Remember your cart', 'Save preferences'] },
            { title: 'Communication', items: ['Send promotional emails (with consent)', 'Respond to inquiries', 'Account notifications', 'Customer service'] },
          ].map(s => (
            <div key={s.title}>
              <p className="font-medium text-foreground mb-2">{s.title}</p>
              <ul className="text-sm text-muted-foreground space-y-1">{s.items.map(i => <li key={i}>• {i}</li>)}</ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Data Sharing">
        <p className="text-muted-foreground mb-4">We do not sell your personal information. We only share data in limited circumstances:</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="font-medium text-foreground mb-2">When We Share</p>
            <ul className="text-sm text-muted-foreground space-y-1">
              {['With payment processors', 'With shipping carriers', 'With analytics providers (anonymized)', 'When required by law'].map(i => <li key={i}>• {i}</li>)}
            </ul>
          </div>
          <div>
            <p className="font-medium text-foreground mb-2">Third-Party Services</p>
            <ul className="text-sm text-muted-foreground space-y-1">
              {['Stripe, PayPal, Telebir (payments)', 'FedEx, UPS, USPS (shipping)', 'Google Analytics (analytics)', 'Mailchimp (email)'].map(i => <li key={i}>• {i}</li>)}
            </ul>
          </div>
        </div>
      </Section>

      <Section title="Your Privacy Rights">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: <Gavel className="w-6 h-6 text-yellow-400" />, title: 'Access', desc: 'Request a copy of your personal data' },
            { icon: <Database className="w-6 h-6 text-blue-400" />, title: 'Correction', desc: 'Update or correct inaccurate information' },
            { icon: <Shield className="w-6 h-6 text-green-400" />, title: 'Deletion', desc: 'Request deletion of your personal data' },
          ].map(r => (
            <div key={r.title} className="p-4 rounded-lg border border-border bg-white/5 text-center">
              <div className="flex justify-center mb-2">{r.icon}</div>
              <p className="font-medium text-foreground text-sm mb-1">{r.title}</p>
              <p className="text-xs text-muted-foreground">{r.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Contact Us About Privacy">
        <p className="text-muted-foreground mb-4">Questions about this Privacy Policy? Contact our privacy team:</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg border border-border bg-white/5">
            <p className="font-medium text-foreground text-sm mb-1">Email</p>
            <p className="text-muted-foreground text-sm">privacy@TESFALEMSHOPPING.com</p>
          </div>
          <div className="p-4 rounded-lg border border-border bg-white/5">
            <p className="font-medium text-foreground text-sm mb-1">Mail</p>
            <p className="text-muted-foreground text-sm">TESFALEMSHOPPING Privacy Officer, 123 Shop St, Commerce City, CC 12345</p>
          </div>
        </div>
      </Section>

      <div className="rounded-2xl p-8 text-center bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30">
        <h3 className="text-xl font-bold text-foreground mb-2">Privacy Questions?</h3>
        <p className="text-muted-foreground mb-6">Our privacy team is here to help.</p>
        <Link to="/contact"><Button>Contact Privacy Team</Button></Link>
      </div>
    </div>
  </div>
)

export default PrivacyPage
