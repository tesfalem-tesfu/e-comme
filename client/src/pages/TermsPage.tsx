import React from 'react'
import { Link } from 'react-router-dom'
import { FileText, Shield, Gavel, Users, CreditCard } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, CardTitle } from '../components/ui'

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <Card className="glass mb-6">
    <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
    <CardContent className="p-6">{children}</CardContent>
  </Card>
)

const TermsPage: React.FC = () => (
  <div className="min-h-screen py-12">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-foreground mb-2">Terms of Service</h1>
        <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
      </div>

      <Section title="Agreement to Terms">
        <p className="text-muted-foreground mb-4">
          By accessing and using TESFALEMSHOPPING, you accept and agree to be bound by these Terms of Service.
          If you do not agree, please do not use this service.
        </p>
        <div className="p-4 rounded-lg border border-yellow-500/20 bg-yellow-500/10">
          <p className="text-sm text-yellow-300">These Terms apply to all users including browsers, customers, merchants, and contributors of content.</p>
        </div>
      </Section>

      <Section title="Our Services">
        <div className="flex items-start gap-4">
          <FileText className="w-8 h-8 text-purple-400 shrink-0 mt-1" />
          <div>
            <p className="text-muted-foreground mb-3">TESFALEMSHOPPING provides an online marketplace where users can browse, purchase, and review products. Our services include:</p>
            <ul className="text-sm text-muted-foreground space-y-1">
              {['Product browsing and search', 'Secure online purchasing', 'Order tracking and management', 'Customer reviews and ratings', 'Account management', 'Customer support'].map(i => <li key={i}>• {i}</li>)}
            </ul>
          </div>
        </div>
      </Section>

      <Section title="User Responsibilities">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-5 h-5 text-purple-400" />
              <p className="font-medium text-foreground">Account Security</p>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1">
              {['Keep your password secure', 'Notify us of unauthorized access', 'Provide accurate information'].map(i => <li key={i}>• {i}</li>)}
            </ul>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-5 h-5 text-green-400" />
              <p className="font-medium text-foreground">Acceptable Use</p>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1">
              {['No fraudulent activities', 'No illegal content', 'No interference with services'].map(i => <li key={i}>• {i}</li>)}
            </ul>
          </div>
        </div>
      </Section>

      <Section title="Payment Terms">
        <div className="flex items-start gap-4">
          <CreditCard className="w-8 h-8 text-blue-400 shrink-0 mt-1" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
            <div>
              <p className="font-medium text-foreground mb-2">Accepted Methods</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                {['Credit/Debit Cards (Visa, MasterCard)', 'PayPal', 'Apple Pay', 'Google Pay'].map(i => <li key={i}>• {i}</li>)}
              </ul>
            </div>
            <div>
              <p className="font-medium text-foreground mb-2">Payment Terms</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                {['Payment required at time of purchase', 'All prices in USD', 'Taxes calculated based on location'].map(i => <li key={i}>• {i}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Limitation of Liability">
        <p className="text-muted-foreground mb-4">
          TESFALEMSHOPPING shall not be liable for any indirect, incidental, special, consequential or punitive damages.
        </p>
        <div className="p-4 rounded-lg border border-border bg-white/5">
          <p className="font-medium text-foreground text-sm mb-2">Exclusions include:</p>
          <ul className="text-sm text-muted-foreground space-y-1">
            {['Service interruptions', 'Loss of data', 'Third-party services', 'Viruses or malicious software'].map(i => <li key={i}>• {i}</li>)}
          </ul>
        </div>
      </Section>

      <Section title="Governing Law">
        <p className="text-muted-foreground mb-4">
          These Terms shall be governed by and construed in accordance with the laws of the United States.
        </p>
        <div className="flex items-start gap-3">
          <Gavel className="w-5 h-5 text-yellow-400 shrink-0 mt-1" />
          <ul className="text-sm text-muted-foreground space-y-1">
            {['Jurisdiction: United States', 'Dispute resolution through arbitration', 'Severability clause applies'].map(i => <li key={i}>• {i}</li>)}
          </ul>
        </div>
      </Section>

      <Section title="Contact Information">
        <p className="text-muted-foreground mb-4">Questions about these Terms? Contact our legal team:</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg border border-border bg-white/5">
            <p className="font-medium text-foreground text-sm mb-1">Email</p>
            <p className="text-muted-foreground text-sm">legal@TESFALEMSHOPPING.com</p>
          </div>
          <div className="p-4 rounded-lg border border-border bg-white/5">
            <p className="font-medium text-foreground text-sm mb-1">Mail</p>
            <p className="text-muted-foreground text-sm">TESFALEMSHOPPING Legal, 123 Shop St, Commerce City, CC 12345</p>
          </div>
        </div>
      </Section>

      <div className="rounded-2xl p-8 text-center bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30">
        <h3 className="text-xl font-bold text-foreground mb-2">Legal Questions?</h3>
        <p className="text-muted-foreground mb-6">Our legal team is here to help.</p>
        <Link to="/contact"><Button>Contact Legal Team</Button></Link>
      </div>
    </div>
  </div>
)

export default TermsPage
