import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { TrendingUp, Eye, EyeOff, ShieldAlert } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../services/api'

const AdminLogin: React.FC = () => {
  const { isAuthenticated, user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Already logged in as admin → go straight to dashboard
  useEffect(() => {
    if (!loading && isAuthenticated && user?.role === 'admin') {
      navigate('/admin', { replace: true })
    }
  }, [loading, isAuthenticated, user, navigate])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await api.post('/auth/login', {
        email: form.email,
        password: form.password,
      })
      const { user: userData, token } = res.data.data

      if (userData.role !== 'admin') {
        setError('This account does not have admin access.')
        setSubmitting(false)
        return
      }

      // Store token + reload so AuthContext picks it up
      localStorage.setItem('token', token)
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      window.location.replace('/admin')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid email or password')
      setSubmitting(false)
    }
  }

  const inputCls =
    'w-full px-4 py-3 rounded-xl border border-border bg-white/5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm'

  // Show loading while AuthContext initialises
  if (loading) return null

  // Logged in but not admin — show message with logout option
  if (isAuthenticated && user?.role !== 'admin') {
    return (
      <div className="admin-theme min-h-screen flex items-center justify-center p-4 bg-background">
        <div className="glass rounded-2xl p-10 max-w-sm w-full text-center">
          <ShieldAlert className="w-14 h-14 mx-auto mb-4 text-red-400" />
          <h2 className="text-xl font-bold text-foreground mb-2">Not an Admin</h2>
          <p className="text-muted-foreground text-sm mb-6">
            You're logged in as <span className="text-foreground">{user?.email}</span> which doesn't have admin access.
          </p>
          <button
            onClick={() => { logout(); window.location.reload() }}
            className="w-full py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl font-semibold"
          >
            Logout &amp; Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-theme min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
          <p className="text-muted-foreground text-sm mt-1">Sign in with your admin account</p>
        </div>

        <form onSubmit={submit} className="glass rounded-2xl p-8 space-y-4">
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              className={inputCls}
              placeholder="admin@example.com"
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                className={`${inputCls} pr-11`}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPw(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-blue-600 transition-all disabled:opacity-50 mt-2"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          <Link to="/" className="hover:text-foreground transition-colors">
            ← Back to Store
          </Link>
        </p>
      </div>
    </div>
  )
}

export default AdminLogin
