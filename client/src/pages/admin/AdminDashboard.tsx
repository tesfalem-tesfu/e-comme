import React, { useState, useEffect, useCallback } from 'react'
import { Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import {
  BarChart2, Package, ShoppingBag, Star, LogOut, Menu, X,
  Users, Tag, Ticket, Plus, Edit, Trash2, Check, Search,
  TrendingUp, DollarSign, ShoppingCart, ChevronDown, Image as ImageIcon
} from 'lucide-react'
import { adminService } from '../../services/products'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

// ─── Shared helpers ────────────────────────────────────────────────────────────

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    confirmed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    processing: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    shipped: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    delivered: 'bg-green-500/20 text-green-400 border-green-500/30',
    cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
    refunded: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    active: 'bg-green-500/20 text-green-400 border-green-500/30',
    draft: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    archived: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    admin: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    customer: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    approved: 'bg-green-500/20 text-green-400 border-green-500/30',
    rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
  }
  return <span className={`capitalize text-xs px-2 py-0.5 rounded-full border ${map[status] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>{status}</span>
}

const Table = ({ headers, children, empty }: { headers: string[], children: React.ReactNode, empty?: string }) => (
  <div className="glass rounded-xl overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-border">
          <tr>{headers.map(h => <th key={h} className="text-left px-4 py-3 font-medium text-muted-foreground whitespace-nowrap">{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
    {!children || (Array.isArray(children) && children.length === 0) ? (
      <p className="text-center text-muted-foreground py-12">{empty || 'No data'}</p>
    ) : null}
  </div>
)

const Modal = ({ title, onClose, children }: { title: string, onClose: () => void, children: React.ReactNode }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
    <div className="relative glass rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between p-6 border-b border-border">
        <h3 className="text-lg font-bold text-foreground">{title}</h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
)

const Field = ({ label, children }: { label: string, children: React.ReactNode }) => (
  <div>
    <label className="block text-sm font-medium text-foreground mb-1">{label}</label>
    {children}
  </div>
)

const inputCls = "w-full px-3 py-2 rounded-lg border border-border bg-white/5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
const selectCls = `${inputCls} cursor-pointer`
const btnPrimary = "px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg text-sm font-medium hover:from-purple-600 hover:to-blue-600 transition-all disabled:opacity-50"
const btnSecondary = "px-4 py-2 glass border border-border text-foreground rounded-lg text-sm font-medium hover:bg-white/10 transition-all"
const btnDanger = "px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all"
const btnEdit = "px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-all"

// ─── Overview ─────────────────────────────────────────────────────────────────
const Overview: React.FC = () => {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminService.getStats().then(r => setStats(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
  if (!stats) return null

  const cards = [
    { label: 'Total Revenue', value: `$${parseFloat(stats.total_revenue || 0).toFixed(2)}`, icon: <DollarSign className="w-6 h-6" />, color: 'from-green-500/20 to-emerald-500/20 border-green-500/30 text-green-400' },
    { label: 'Total Orders', value: stats.total_orders, icon: <ShoppingBag className="w-6 h-6" />, color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-400' },
    { label: 'Active Products', value: stats.active_products, icon: <Package className="w-6 h-6" />, color: 'from-purple-500/20 to-violet-500/20 border-purple-500/30 text-purple-400' },
    { label: 'Total Users', value: stats.total_users, icon: <Users className="w-6 h-6" />, color: 'from-orange-500/20 to-amber-500/20 border-orange-500/30 text-orange-400' },
    { label: 'Pending Orders', value: stats.pending_orders, icon: <ShoppingCart className="w-6 h-6" />, color: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/30 text-yellow-400' },
    { label: 'Pending Reviews', value: stats.pending_reviews, icon: <Star className="w-6 h-6" />, color: 'from-red-500/20 to-rose-500/20 border-red-500/30 text-red-400' },
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold text-foreground mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {cards.map(c => (
          <div key={c.label} className={`rounded-xl p-5 border bg-gradient-to-br ${c.color} flex items-center gap-4`}>
            <div className="opacity-70">{c.icon}</div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">{c.label}</p>
              <p className="text-2xl font-bold">{c.value}</p>
            </div>
          </div>
        ))}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-4">Recent Orders</h3>
      <Table headers={['Order #', 'Customer', 'Total', 'Status', 'Date']}>
        {(stats.recent_orders || []).map((o: any) => (
          <tr key={o.id} className="border-b border-border/50 last:border-0 hover:bg-white/5 transition-colors">
            <td className="px-4 py-3 font-medium text-foreground">{o.order_number}</td>
            <td className="px-4 py-3 text-muted-foreground">{o.first_name} {o.last_name}</td>
            <td className="px-4 py-3 text-foreground">${parseFloat(o.total_amount).toFixed(2)}</td>
            <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
            <td className="px-4 py-3 text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</td>
          </tr>
        ))}
      </Table>
    </div>
  )
}

// ─── Orders ───────────────────────────────────────────────────────────────────
const Orders: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [updating, setUpdating] = useState<number | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    adminService.getOrders({ status: statusFilter || undefined })
      .then(r => setOrders(r.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [statusFilter])

  useEffect(() => { load() }, [load])

  const updateStatus = async (id: number, status: string) => {
    setUpdating(id)
    try {
      await adminService.updateOrderStatus(id, status)
      setOrders(p => p.map(o => o.id === id ? { ...o, status } : o))
    } catch { } finally { setUpdating(null) }
  }

  const statuses = ['pending','confirmed','processing','shipped','delivered','cancelled','refunded']

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-foreground">Orders</h2>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={`${selectCls} w-44`}>
          <option value="">All Statuses</option>
          {statuses.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>
      {loading ? <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div> : (
        <Table headers={['Order #', 'Customer', 'Total', 'Payment', 'Status', 'Actions']}>
          {orders.map(o => (
            <tr key={o.id} className="border-b border-border/50 last:border-0 hover:bg-white/5 transition-colors">
              <td className="px-4 py-3 font-medium text-foreground whitespace-nowrap">{o.order_number}</td>
              <td className="px-4 py-3">
                <p className="text-foreground text-sm">{o.first_name} {o.last_name}</p>
                <p className="text-xs text-muted-foreground">{o.email}</p>
              </td>
              <td className="px-4 py-3 text-foreground">${parseFloat(o.total_amount).toFixed(2)}</td>
              <td className="px-4 py-3"><StatusBadge status={o.payment_status} /></td>
              <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
              <td className="px-4 py-3">
                <div className="relative">
                  <select
                    value={o.status}
                    onChange={e => updateStatus(o.id, e.target.value)}
                    disabled={updating === o.id}
                    className="text-xs px-2 py-1 rounded-lg border border-border bg-white/5 text-foreground focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer"
                  >
                    {statuses.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  )
}

// ─── Products ─────────────────────────────────────────────────────────────────
const Products: React.FC = () => {
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ name: '', sku: '', price: '', compare_price: '', quantity: '0', status: 'active', featured: false, category_id: '', description: '', short_description: '' })
  const [images, setImages] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    Promise.all([
      adminService.getProducts({ q: search || undefined }),
      adminService.getCategories()
    ]).then(([pr, cr]) => {
      console.log('Categories loaded:', cr.data?.data || [], 'Count:', cr.data?.data?.length || 0)
      setProducts(pr.data.data || [])
      // Filter categories to show only Electronics, Accessories, and Clothing
      const filteredCategories = (cr.data?.data || []).filter((cat: any) => {
        const name = cat.name?.toLowerCase() || ''
        return name.includes('electronic') || name.includes('accessor') || name.includes('clothing')
      })
      setCategories(filteredCategories)
    }).catch(console.error).finally(() => setLoading(false))
  }, [search])

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t) }, [load])

  const openCreate = () => {
    setForm({ name: '', sku: '', price: '', compare_price: '', quantity: '0', status: 'active', featured: false, category_id: '', description: '', short_description: '' })
    setImages([])
    setEditing(null); setModal('create')
  }

  const openEdit = (p: any) => {
    setForm({ name: p.name, sku: p.sku, price: p.price, compare_price: p.compare_price || '', quantity: p.quantity, status: p.status, featured: p.featured, category_id: p.category_id || '', description: p.description || '', short_description: p.short_description || '' })
    setImages(p.images || [])
    setEditing(p); setModal('edit')
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setUploading(true)
    try {
      const urls: string[] = []
      for (const file of files) {
        const fd = new FormData()
        fd.append('image', file)
        const res = await adminService.uploadImage(fd)
        urls.push(res.data.data.url)
      }
      setImages(prev => [...prev, ...urls])
    } catch { alert('Upload failed') }
    finally { setUploading(false); e.target.value = '' }
  }

  const removeImage = (idx: number) => setImages(prev => prev.filter((_, i) => i !== idx))

  const save = async () => {
    setSaving(true)
    try {
      const data = { ...form, price: parseFloat(form.price), compare_price: form.compare_price ? parseFloat(form.compare_price) : null, quantity: parseInt(form.quantity), category_id: form.category_id || null, images }
      if (modal === 'create') await adminService.createProduct(data)
      else await adminService.updateProduct(editing.id, data)
      setModal(null); load()
    } catch (err: any) { alert(err.response?.data?.error || 'Error saving product') }
    finally { setSaving(false) }
  }

  const archive = async (id: number) => {
    if (!confirm('Archive this product?')) return
    await adminService.deleteProduct(id).catch(console.error)
    load()
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-foreground">Products</h2>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className={`${inputCls} pl-9 w-48`} />
          </div>
          <button onClick={openCreate} className={btnPrimary}><Plus className="w-4 h-4 inline mr-1" />Add Product</button>
        </div>
      </div>
      {loading ? <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div> : (
        <Table headers={['Product', 'SKU', 'Price', 'Stock', 'Category', 'Status', 'Actions']}>
          {products.map(p => (
            <tr key={p.id} className="border-b border-border/50 last:border-0 hover:bg-white/5 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  {p.images?.[0] && <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover border border-border shrink-0" />}
                  <span className="font-medium text-foreground text-sm">{p.name}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-muted-foreground text-xs">{p.sku}</td>
              <td className="px-4 py-3 text-foreground">${parseFloat(p.price).toFixed(2)}</td>
              <td className="px-4 py-3"><span className={p.quantity > 0 ? 'text-green-400' : 'text-red-400'}>{p.quantity}</span></td>
              <td className="px-4 py-3 text-muted-foreground text-xs">{p.category_name || '—'}</td>
              <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  <button onClick={() => openEdit(p)} className={btnEdit}><Edit className="w-3 h-3 inline mr-1" />Edit</button>
                  <button onClick={() => archive(p.id)} className={btnDanger}><Trash2 className="w-3 h-3 inline mr-1" />Archive</button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      {modal && (
        <Modal title={modal === 'create' ? 'Add Product' : 'Edit Product'} onClose={() => setModal(null)}>
          <div className="space-y-4">
            {/* ── Images ── */}
            <Field label="Product Images">
              <div className="space-y-3">
                {/* Preview grid */}
                {images.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {images.map((url, i) => (
                      <div key={i} className="relative group aspect-square">
                        <img src={url} alt="" className="w-full h-full object-cover rounded-lg border border-border" />
                        {i === 0 && (
                          <span className="absolute bottom-0 left-0 right-0 text-center text-xs bg-black/60 text-white rounded-b-lg py-0.5">Main</span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImage(i)}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold"
                        >×</button>
                      </div>
                    ))}
                  </div>
                )}
                {/* Upload button */}
                <label className={`flex items-center justify-center gap-2 w-full py-3 rounded-lg border-2 border-dashed border-border cursor-pointer hover:border-purple-500/50 transition-colors ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploading} />
                  <ImageIcon className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{uploading ? 'Uploading...' : 'Click to upload images (max 5MB each)'}</span>
                </label>
              </div>
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Name *"><input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={inputCls} placeholder="Product name" /></Field>
              <Field label="SKU *"><input value={form.sku} onChange={e => setForm(p => ({ ...p, sku: e.target.value }))} className={inputCls} placeholder="SKU-001" /></Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price *"><input type="number" step="0.01" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} className={inputCls} placeholder="0.00" /></Field>
              <Field label="Compare Price"><input type="number" step="0.01" value={form.compare_price} onChange={e => setForm(p => ({ ...p, compare_price: e.target.value }))} className={inputCls} placeholder="0.00" /></Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Stock Qty"><input type="number" value={form.quantity} onChange={e => setForm(p => ({ ...p, quantity: e.target.value }))} className={inputCls} /></Field>
              <Field label="Category">
                <select value={form.category_id} onChange={e => setForm(p => ({ ...p, category_id: e.target.value }))} className={selectCls}>
                  <option value="">Select a category</option>
                  {categories && categories.length > 0 ? (
                    categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)
                  ) : (
                    <option value="" disabled>Loading categories...</option>
                  )}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Status">
                <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className={selectCls}>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </Field>
              <Field label="Featured">
                <select value={form.featured ? 'true' : 'false'} onChange={e => setForm(p => ({ ...p, featured: e.target.value === 'true' }))} className={selectCls}>
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </Field>
            </div>
            <Field label="Short Description"><input value={form.short_description} onChange={e => setForm(p => ({ ...p, short_description: e.target.value }))} className={inputCls} placeholder="Brief description" /></Field>
            <Field label="Description"><textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className={`${inputCls} resize-none`} rows={3} placeholder="Full description" /></Field>
            <div className="flex gap-3 pt-2">
              <button onClick={save} disabled={saving || uploading} className={`${btnPrimary} flex-1`}>{saving ? 'Saving...' : 'Save Product'}</button>
              <button onClick={() => setModal(null)} className={btnSecondary}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ─── Users ────────────────────────────────────────────────────────────────────
const UsersPanel: React.FC = () => {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    adminService.getUsers({ q: search || undefined })
      .then(r => setUsers(r.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [search])

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t) }, [load])

  const toggleRole = async (u: any) => {
    const newRole = u.role === 'admin' ? 'customer' : 'admin'
    if (!confirm(`Change ${u.first_name}'s role to ${newRole}?`)) return
    await adminService.updateUserRole(u.id, newRole).catch(console.error)
    load()
  }

  const deleteUser = async (u: any) => {
    if (!confirm(`Delete ${u.first_name} ${u.last_name}? This cannot be undone.`)) return
    await adminService.deleteUser(u.id).catch(console.error)
    load()
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-foreground">Users</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className={`${inputCls} pl-9 w-56`} />
        </div>
      </div>
      {loading ? <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div> : (
        <Table headers={['User', 'Email', 'Phone', 'Role', 'Joined', 'Actions']}>
          {users.map(u => (
            <tr key={u.id} className="border-b border-border/50 last:border-0 hover:bg-white/5 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500/30 to-blue-500/30 flex items-center justify-center text-xs font-bold text-purple-300">
                    {u.first_name[0]}{u.last_name[0]}
                  </div>
                  <span className="font-medium text-foreground text-sm">{u.first_name} {u.last_name}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-muted-foreground text-sm">{u.email}</td>
              <td className="px-4 py-3 text-muted-foreground text-sm">{u.phone || '—'}</td>
              <td className="px-4 py-3"><StatusBadge status={u.role} /></td>
              <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  <button onClick={() => toggleRole(u)} className={btnEdit}>{u.role === 'admin' ? 'Make Customer' : 'Make Admin'}</button>
                  <button onClick={() => deleteUser(u)} className={btnDanger}><Trash2 className="w-3 h-3" /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  )
}

// ─── Categories ───────────────────────────────────────────────────────────────
const CategoriesPanel: React.FC = () => {
  const [cats, setCats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ name: '', description: '', is_active: true })
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    adminService.getCategories().then(r => setCats(r.data.data || [])).catch(console.error).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openCreate = () => { setForm({ name: '', description: '', is_active: true }); setEditing(null); setModal('create') }
  const openEdit = (c: any) => { setForm({ name: c.name, description: c.description || '', is_active: c.is_active }); setEditing(c); setModal('edit') }

  const save = async () => {
    setSaving(true)
    try {
      if (modal === 'create') await adminService.createCategory(form)
      else await adminService.updateCategory(editing.id, form)
      setModal(null); load()
    } catch (err: any) { alert(err.response?.data?.error || 'Error') }
    finally { setSaving(false) }
  }

  const del = async (id: number) => {
    if (!confirm('Delete this category?')) return
    await adminService.deleteCategory(id).catch(console.error); load()
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-foreground">Categories</h2>
        <button onClick={openCreate} className={btnPrimary}><Plus className="w-4 h-4 inline mr-1" />Add Category</button>
      </div>
      {loading ? <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div> : (
        <Table headers={['Name', 'Slug', 'Products', 'Active', 'Actions']}>
          {cats.map(c => (
            <tr key={c.id} className="border-b border-border/50 last:border-0 hover:bg-white/5 transition-colors">
              <td className="px-4 py-3 font-medium text-foreground">{c.name}</td>
              <td className="px-4 py-3 text-muted-foreground text-xs font-mono">{c.slug}</td>
              <td className="px-4 py-3 text-foreground">{c.product_count}</td>
              <td className="px-4 py-3"><StatusBadge status={c.is_active ? 'active' : 'archived'} /></td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  <button onClick={() => openEdit(c)} className={btnEdit}><Edit className="w-3 h-3 inline mr-1" />Edit</button>
                  <button onClick={() => del(c.id)} className={btnDanger}><Trash2 className="w-3 h-3" /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
      {modal && (
        <Modal title={modal === 'create' ? 'Add Category' : 'Edit Category'} onClose={() => setModal(null)}>
          <div className="space-y-4">
            <Field label="Name *"><input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={inputCls} placeholder="Category name" /></Field>
            <Field label="Description"><textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className={`${inputCls} resize-none`} rows={3} /></Field>
            <Field label="Active">
              <select value={form.is_active ? 'true' : 'false'} onChange={e => setForm(p => ({ ...p, is_active: e.target.value === 'true' }))} className={selectCls}>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </Field>
            <div className="flex gap-3 pt-2">
              <button onClick={save} disabled={saving} className={`${btnPrimary} flex-1`}>{saving ? 'Saving...' : 'Save'}</button>
              <button onClick={() => setModal(null)} className={btnSecondary}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ─── Coupons ──────────────────────────────────────────────────────────────────
const CouponsPanel: React.FC = () => {
  const [coupons, setCoupons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ code: '', name: '', type: 'percentage', value: '', minimum_amount: '0', usage_limit: '', expires_at: '', is_active: true })
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    adminService.getCoupons().then(r => setCoupons(r.data.data || [])).catch(console.error).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openCreate = () => { setForm({ code: '', name: '', type: 'percentage', value: '', minimum_amount: '0', usage_limit: '', expires_at: '', is_active: true }); setEditing(null); setModal('create') }
  const openEdit = (c: any) => {
    setForm({ code: c.code, name: c.name, type: c.type, value: c.value, minimum_amount: c.minimum_amount, usage_limit: c.usage_limit || '', expires_at: c.expires_at ? c.expires_at.split('T')[0] : '', is_active: c.is_active })
    setEditing(c); setModal('edit')
  }

  const save = async () => {
    setSaving(true)
    try {
      const data = { ...form, value: parseFloat(form.value), minimum_amount: parseFloat(form.minimum_amount || '0'), usage_limit: form.usage_limit ? parseInt(form.usage_limit) : null, expires_at: form.expires_at || null }
      if (modal === 'create') await adminService.createCoupon(data)
      else await adminService.updateCoupon(editing.id, data)
      setModal(null); load()
    } catch (err: any) { alert(err.response?.data?.error || 'Error') }
    finally { setSaving(false) }
  }

  const del = async (id: number) => {
    if (!confirm('Delete this coupon?')) return
    await adminService.deleteCoupon(id).catch(console.error); load()
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-foreground">Coupons</h2>
        <button onClick={openCreate} className={btnPrimary}><Plus className="w-4 h-4 inline mr-1" />Add Coupon</button>
      </div>
      {loading ? <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div> : (
        <Table headers={['Code', 'Name', 'Type', 'Value', 'Min Order', 'Uses', 'Expires', 'Active', 'Actions']}>
          {coupons.map(c => (
            <tr key={c.id} className="border-b border-border/50 last:border-0 hover:bg-white/5 transition-colors">
              <td className="px-4 py-3 font-mono font-bold text-purple-400 text-sm">{c.code}</td>
              <td className="px-4 py-3 text-foreground text-sm">{c.name}</td>
              <td className="px-4 py-3 text-muted-foreground text-xs capitalize">{c.type.replace('_', ' ')}</td>
              <td className="px-4 py-3 text-foreground">{c.type === 'percentage' ? `${c.value}%` : `$${c.value}`}</td>
              <td className="px-4 py-3 text-muted-foreground text-xs">${c.minimum_amount}</td>
              <td className="px-4 py-3 text-muted-foreground text-xs">{c.usage_count}{c.usage_limit ? `/${c.usage_limit}` : ''}</td>
              <td className="px-4 py-3 text-muted-foreground text-xs">{c.expires_at ? new Date(c.expires_at).toLocaleDateString() : '—'}</td>
              <td className="px-4 py-3"><StatusBadge status={c.is_active ? 'active' : 'archived'} /></td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  <button onClick={() => openEdit(c)} className={btnEdit}><Edit className="w-3 h-3" /></button>
                  <button onClick={() => del(c.id)} className={btnDanger}><Trash2 className="w-3 h-3" /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
      {modal && (
        <Modal title={modal === 'create' ? 'Add Coupon' : 'Edit Coupon'} onClose={() => setModal(null)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Code *"><input value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value.toUpperCase() }))} className={inputCls} placeholder="SAVE20" disabled={modal === 'edit'} /></Field>
              <Field label="Name *"><input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={inputCls} placeholder="20% Off" /></Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Type">
                <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className={selectCls}>
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed_amount">Fixed Amount ($)</option>
                </select>
              </Field>
              <Field label="Value *"><input type="number" step="0.01" value={form.value} onChange={e => setForm(p => ({ ...p, value: e.target.value }))} className={inputCls} placeholder="20" /></Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Min Order ($)"><input type="number" step="0.01" value={form.minimum_amount} onChange={e => setForm(p => ({ ...p, minimum_amount: e.target.value }))} className={inputCls} /></Field>
              <Field label="Usage Limit"><input type="number" value={form.usage_limit} onChange={e => setForm(p => ({ ...p, usage_limit: e.target.value }))} className={inputCls} placeholder="Unlimited" /></Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Expires At"><input type="date" value={form.expires_at} onChange={e => setForm(p => ({ ...p, expires_at: e.target.value }))} className={inputCls} /></Field>
              <Field label="Active">
                <select value={form.is_active ? 'true' : 'false'} onChange={e => setForm(p => ({ ...p, is_active: e.target.value === 'true' }))} className={selectCls}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </Field>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={save} disabled={saving} className={`${btnPrimary} flex-1`}>{saving ? 'Saving...' : 'Save Coupon'}</button>
              <button onClick={() => setModal(null)} className={btnSecondary}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ─── Reviews ──────────────────────────────────────────────────────────────────
const ReviewsPanel: React.FC = () => {
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('pending')

  const load = useCallback(() => {
    setLoading(true)
    adminService.getReviews({ status: statusFilter })
      .then(r => setReviews(r.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [statusFilter])

  useEffect(() => { load() }, [load])

  const update = async (id: number, status: string) => {
    await adminService.updateReviewStatus(id, status).catch(console.error)
    setReviews(p => p.filter(r => r.id !== id))
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-foreground">Reviews</h2>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={`${selectCls} w-36`}>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      {loading ? <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
        : reviews.length === 0 ? (
          <div className="glass rounded-xl py-16 text-center text-muted-foreground">No {statusFilter} reviews</div>
        ) : (
          <div className="space-y-4">
            {reviews.map(r => (
              <div key={r.id} className="glass rounded-xl p-5">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <p className="font-medium text-foreground text-sm">
                      {r.first_name} {r.last_name} on <span className="text-purple-400">{r.product_name}</span>
                    </p>
                    <div className="flex gap-0.5 my-1">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
                      ))}
                    </div>
                    {r.title && <p className="font-medium text-sm text-foreground">{r.title}</p>}
                    {r.content && <p className="text-sm text-muted-foreground mt-1">{r.content}</p>}
                    <p className="text-xs text-muted-foreground mt-2">{new Date(r.created_at).toLocaleDateString()}</p>
                  </div>
                  {statusFilter === 'pending' && (
                    <div className="flex gap-2 shrink-0">
                      <button onClick={() => update(r.id, 'approved')} className={`${btnEdit} flex items-center gap-1`}><Check className="w-3 h-3" />Approve</button>
                      <button onClick={() => update(r.id, 'rejected')} className={btnDanger}>Reject</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  )
}

// ─── Main Admin Layout ────────────────────────────────────────────────────────
type NavItem = { label: string; icon: React.ReactNode; path: string }

const navItems: NavItem[] = [
  { label: 'Overview',   icon: <BarChart2 className="w-4 h-4" />,   path: '' },
  { label: 'Orders',     icon: <ShoppingBag className="w-4 h-4" />, path: 'orders' },
  { label: 'Products',   icon: <Package className="w-4 h-4" />,     path: 'products' },
  { label: 'Users',      icon: <Users className="w-4 h-4" />,       path: 'users' },
  { label: 'Categories', icon: <Tag className="w-4 h-4" />,         path: 'categories' },
  { label: 'Coupons',    icon: <Ticket className="w-4 h-4" />,      path: 'coupons' },
  { label: 'Reviews',    icon: <Star className="w-4 h-4" />,        path: 'reviews' },
]

const AdminDashboard: React.FC = () => {
  const { user, isAuthenticated, loading, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (loading) return (
    <div className="admin-theme min-h-screen flex items-center justify-center bg-background">
      <LoadingSpinner size="lg" />
    </div>
  )

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />

  if (user?.role !== 'admin') return <Navigate to="/admin/login" replace />

  // Determine active nav item
  const currentPath = location.pathname.replace('/admin', '').replace(/^\//, '')

  const handleLogout = () => { logout(); navigate('/admin/login') }

  return (
    <div className="admin-theme min-h-screen flex bg-background text-foreground">
      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full z-50 w-64 flex flex-col
        glass border-r border-border transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-foreground">Admin Panel</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(item => {
            const isActive = currentPath === item.path || (item.path === '' && currentPath === '')
            return (
              <Link
                key={item.path}
                to={`/admin${item.path ? `/${item.path}` : ''}`}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-foreground border border-purple-500/30'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* User + Logout */}
        <div className="px-4 py-4 border-t border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500/30 to-blue-500/30 flex items-center justify-center text-xs font-bold text-purple-300">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{user?.first_name} {user?.last_name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all">
            <LogOut className="w-4 h-4" />Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="glass border-b border-border px-4 py-3 flex items-center gap-4 sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-muted-foreground hover:text-foreground">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Admin</span>
            {currentPath && <><ChevronDown className="w-3 h-3 -rotate-90" /><span className="capitalize text-foreground">{currentPath}</span></>}
          </div>
          <div className="ml-auto">
            <Link to="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">← View Store</Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">
          <Routes>
            <Route index element={<Overview />} />
            <Route path="orders" element={<Orders />} />
            <Route path="products" element={<Products />} />
            <Route path="users" element={<UsersPanel />} />
            <Route path="categories" element={<CategoriesPanel />} />
            <Route path="coupons" element={<CouponsPanel />} />
            <Route path="reviews" element={<ReviewsPanel />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard
