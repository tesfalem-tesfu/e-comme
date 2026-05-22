import React from 'react'
import { Link } from 'react-router-dom'
import { Users, Target, Award } from 'lucide-react'
import { Button, Card, CardContent } from '../components/ui'

const AboutPage: React.FC = () => (
  <div className="min-h-screen py-12">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-foreground mb-2">About TESFALEMSHOPPING</h1>
        <p className="text-muted-foreground text-lg">Your trusted online shopping destination</p>
      </div>

      <Card className="glass mb-8">
        <CardContent className="p-8 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Our Mission</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            To provide customers with an exceptional online shopping experience by offering quality products,
            competitive prices, and outstanding customer service.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { icon: <Users className="w-12 h-12 text-purple-400" />, title: 'Customer First', desc: 'We prioritize our customers\' needs and strive to exceed their expectations with every purchase.' },
          { icon: <Target className="w-12 h-12 text-blue-400" />, title: 'Quality Products', desc: 'We carefully select and curate our products to ensure they meet the highest standards of quality.' },
          { icon: <Award className="w-12 h-12 text-pink-400" />, title: 'Best Prices', desc: 'We offer competitive prices and regular promotions to make quality products affordable for everyone.' },
        ].map(v => (
          <Card key={v.title} className="glass glass-hover text-center">
            <CardContent className="p-6">
              <div className="flex justify-center mb-4">{v.icon}</div>
              <h3 className="font-bold text-foreground mb-2">{v.title}</h3>
              <p className="text-muted-foreground text-sm">{v.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="glass mb-8">
        <CardContent className="p-8">
          <h2 className="text-2xl font-bold text-foreground mb-6 text-center">By the Numbers</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: '50K+', label: 'Happy Customers', color: 'text-purple-400' },
              { value: '1000+', label: 'Products', color: 'text-blue-400' },
              { value: '4.8★', label: 'Avg Rating', color: 'text-yellow-400' },
              { value: '24/7', label: 'Support', color: 'text-green-400' },
            ].map(s => (
              <div key={s.label}>
                <p className={`text-4xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-muted-foreground text-sm mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="rounded-2xl p-8 text-center bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30">
        <h2 className="text-2xl font-bold text-foreground mb-3">Ready to Start Shopping?</h2>
        <p className="text-muted-foreground mb-6">Join thousands of satisfied customers who trust TESFALEMSHOPPING.</p>
        <div className="flex gap-4 justify-center">
          <Link to="/products"><Button>Browse Products</Button></Link>
          <Link to="/register"><Button variant="outline-secondary">Create Account</Button></Link>
        </div>
      </div>
    </div>
  </div>
)

export default AboutPage
