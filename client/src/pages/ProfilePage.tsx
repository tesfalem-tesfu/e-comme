import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Package, Heart, Settings, LogOut, Edit, Save, X, CreditCard, Shield, Bell, MapPin } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Form, FormField, Badge } from '../components/ui'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { ordersService } from '../services/products'

const ProfilePage: React.FC = () => {
  const { user, logout, updateProfile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [formData, setFormData] = useState({ first_name: '', last_name: '', email: '', phone: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saveMessage, setSaveMessage] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    setFormData({ first_name: user.first_name || '', last_name: user.last_name || '', email: user.email || '', phone: user.phone || '' })
    ordersService.getAll()
      .then(r => setRecentOrders((r.data.data || []).slice(0, 3)))
      .catch(() => setRecentOrders([]))
      .finally(() => setLoading(false))
  }, [user, navigate])

  const handleSave = async () => {
    const e: Record<string, string> = {}
    if (!formData.first_name) e.first_name = 'Required'
    if (!formData.last_name) e.last_name = 'Required'
    if (!formData.email) e.email = 'Required'
    else if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Invalid email'
    if (Object.keys(e).length > 0) { setErrors(e); return }
    try {
      await updateProfile(formData)
      setEditing(false)
      setSaveMessage('Profile updated!')
      setTimeout(() => setSaveMessage(''), 3000)
    } catch (err: any) {
      setErrors({ general: err.message })
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(p => ({ ...p, [name]: value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }))
  }

  const statusColor = (s: string) => {
    const map: Record<string, string> = {
      delivered: 'bg-green-500/20 text-green-400',
      shipped: 'bg-blue-500/20 text-blue-400',
      processing: 'bg-yellow-500/20 text-yellow-400',
      pending: 'bg-gray-500/20 text-gray-400',
      cancelled: 'bg-red-500/20 text-red-400',
    }
    return map[s] || 'bg-gray-500/20 text-gray-400'
  }

  const tabClass = (t: string) =>
    `w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors text-sm ${
      activeTab === t
        ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-foreground border border-purple-500/30'
        : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
    }`

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>
  if (!user) return null

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-1">My Account</h1>
          <p className="text-muted-foreground">Manage your profile and preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="glass">
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center bg-gradient-to-br from-purple-500/30 to-blue-500/30 border border-purple-500/30">
                    <User className="w-10 h-10 text-purple-300" />
                  </div>
                  <h3 className="font-semibold text-foreground">{user.first_name} {user.last_name}</h3>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <span className="inline-block mt-2 text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {user.role === 'admin' ? 'Admin' : 'Customer'}
                  </span>
                </div>
                <nav className="space-y-1">
                  {[
                    { id: 'overview', icon: <User className="w-4 h-4" />, label: 'Overview' },
                    { id: 'orders', icon: <Package className="w-4 h-4" />, label: 'Orders' },
                    { id: 'addresses', icon: <MapPin className="w-4 h-4" />, label: 'Addresses' },
                    { id: 'wishlist', icon: <Heart className="w-4 h-4" />, label: 'Wishlist' },
                    { id: 'settings', icon: <Settings className="w-4 h-4" />, label: 'Settings' },
                  ].map(t => (
                    <button key={t.id} onClick={() => setActiveTab(t.id)} className={tabClass(t.id)}>
                      {t.icon}{t.label}
                    </button>
                  ))}
                </nav>
                <div className="pt-6 mt-6 border-t border-border">
                  <button onClick={() => { logout(); navigate('/') }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors text-sm">
                    <LogOut className="w-4 h-4" />Logout
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main */}
          <div className="lg:col-span-3 space-y-6">
            {activeTab === 'overview' && (
              <>
                <Card className="glass">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Personal Information</CardTitle>
                    {!editing ? (
                      <Button variant="outline-secondary" size="sm" onClick={() => { setEditing(true); setSaveMessage('') }}>
                        <Edit className="w-4 h-4 mr-2" />Edit
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button variant="outline-secondary" size="sm" onClick={() => { setEditing(false); setErrors({}) }}>
                          <X className="w-4 h-4 mr-2" />Cancel
                        </Button>
                        <Button size="sm" onClick={handleSave}>
                          <Save className="w-4 h-4 mr-2" />Save
                        </Button>
                      </div>
                    )}
                  </CardHeader>
                  <CardContent>
                    {saveMessage && <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 text-green-400 text-sm mb-4">{saveMessage}</div>}
                    {errors.general && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm mb-4">{errors.general}</div>}
                    <Form>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField label="First Name" error={errors.first_name}>
                          <Input name="first_name" value={formData.first_name} onChange={handleInputChange} disabled={!editing} />
                        </FormField>
                        <FormField label="Last Name" error={errors.last_name}>
                          <Input name="last_name" value={formData.last_name} onChange={handleInputChange} disabled={!editing} />
                        </FormField>
                      </div>
                      <FormField label="Email" error={errors.email}>
                        <Input type="email" name="email" value={formData.email} onChange={handleInputChange} disabled={!editing} />
                      </FormField>
                      <FormField label="Phone" error={errors.phone}>
                        <Input name="phone" value={formData.phone} onChange={handleInputChange} disabled={!editing} placeholder="+1 555 000 0000" />
                      </FormField>
                    </Form>
                  </CardContent>
                </Card>

                <Card className="glass">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Recent Orders</CardTitle>
                    <Link to="/orders"><Button variant="outline-secondary" size="sm">View All</Button></Link>
                  </CardHeader>
                  <CardContent>
                    {recentOrders.length === 0 ? (
                      <p className="text-muted-foreground text-sm text-center py-4">No orders yet</p>
                    ) : (
                      <div className="space-y-3">
                        {recentOrders.map(o => (
                          <div key={o.id} className="flex items-center justify-between p-4 rounded-lg border border-border bg-white/5">
                            <div>
                              <p className="font-medium text-foreground">{o.order_number}</p>
                              <p className="text-sm text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-foreground">${parseFloat(o.total_amount).toFixed(2)}</p>
                              <span className={`text-xs px-2 py-1 rounded-full capitalize ${statusColor(o.status)}`}>{o.status}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === 'orders' && (
              <Card className="glass">
                <CardHeader><CardTitle>Order History</CardTitle></CardHeader>
                <CardContent>
                  {recentOrders.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No orders yet</p>
                  ) : (
                    <div className="space-y-4">
                      {recentOrders.map(o => (
                        <div key={o.id} className="rounded-lg border border-border bg-white/5 p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <p className="font-semibold text-foreground">{o.order_number}</p>
                              <p className="text-sm text-muted-foreground">Placed {new Date(o.created_at).toLocaleDateString()}</p>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded-full capitalize ${statusColor(o.status)}`}>{o.status}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">{o.item_count || '—'} items</p>
                            <p className="font-semibold text-foreground">${parseFloat(o.total_amount).toFixed(2)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {activeTab === 'addresses' && (
              <Card className="glass">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Shipping Addresses</CardTitle>
                  <Button>Add Address</Button>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center py-8">No saved addresses yet. Add one during checkout.</p>
                </CardContent>
              </Card>
            )}

            {activeTab === 'wishlist' && (
              <Card className="glass">
                <CardHeader><CardTitle>My Wishlist</CardTitle></CardHeader>
                <CardContent className="text-center py-8">
                  <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Your wishlist is empty</h3>
                  <p className="text-muted-foreground mb-4">Save items you love for later</p>
                  <Link to="/products"><Button>Browse Products</Button></Link>
                </CardContent>
              </Card>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <Card className="glass">
                  <CardHeader><CardTitle>Email Preferences</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { label: 'Order Updates', desc: 'Get notified about your order status', checked: true },
                      { label: 'Newsletter', desc: 'Receive updates about new products and offers', checked: true },
                      { label: 'Promotional Emails', desc: 'Get exclusive deals and discounts', checked: false },
                    ].map(item => (
                      <div key={item.label} className="flex items-center justify-between p-3 rounded-lg border border-border bg-white/5">
                        <div>
                          <p className="font-medium text-foreground text-sm">{item.label}</p>
                          <p className="text-xs text-muted-foreground">{item.desc}</p>
                        </div>
                        <input type="checkbox" defaultChecked={item.checked} className="w-4 h-4 accent-purple-500" />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="glass">
                  <CardHeader><CardTitle>Security</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { icon: <Shield className="w-5 h-5" />, label: 'Change Password', desc: 'Update your account password' },
                      { icon: <CreditCard className="w-5 h-5" />, label: 'Payment Methods', desc: 'Manage saved payment methods' },
                      { icon: <Bell className="w-5 h-5" />, label: 'Two-Factor Auth', desc: 'Add an extra layer of security' },
                    ].map(item => (
                      <div key={item.label} className="flex items-center justify-between p-4 rounded-lg border border-border bg-white/5">
                        <div className="flex items-center gap-3">
                          <span className="text-muted-foreground">{item.icon}</span>
                          <div>
                            <p className="font-medium text-foreground text-sm">{item.label}</p>
                            <p className="text-xs text-muted-foreground">{item.desc}</p>
                          </div>
                        </div>
                        <Button variant="outline-secondary" size="sm">Manage</Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="glass border-red-500/20">
                  <CardHeader><CardTitle className="text-red-400">Danger Zone</CardTitle></CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between p-4 rounded-lg border border-red-500/20 bg-red-500/5">
                      <div>
                        <p className="font-medium text-red-400 text-sm">Delete Account</p>
                        <p className="text-xs text-muted-foreground">Permanently delete your account and all data</p>
                      </div>
                      <Button variant="outline-secondary" size="sm" className="border-red-500/30 text-red-400 hover:bg-red-500/10">Delete</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
