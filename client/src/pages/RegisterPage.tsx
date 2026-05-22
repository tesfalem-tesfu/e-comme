import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({ first_name: '', last_name: '', email: '', password: '', confirmPassword: '', phone: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const newErrors: Record<string, string> = {}
    if (!formData.first_name) newErrors.first_name = 'Required'
    if (!formData.last_name) newErrors.last_name = 'Required'
    if (!formData.email) newErrors.email = 'Required'
    if (!formData.password || formData.password.length < 6) newErrors.password = 'Min 6 characters'
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match'
    if (Object.keys(newErrors).length) { setErrors(newErrors); return }
    setIsLoading(true)
    try {
      await register({ first_name: formData.first_name, last_name: formData.last_name, email: formData.email, password: formData.password, phone: formData.phone || undefined })
      navigate('/')
    } catch (error: any) {
      setErrors({ general: error.message })
    } finally {
      setIsLoading(false)
    }
  }

  const field = (name: keyof typeof formData, label: string, type = 'text', placeholder = '') => (
    <div>
      <label className="block text-sm font-medium text-foreground mb-1">{label}</label>
      <input type={type} value={formData[name]}
        onChange={e => setFormData(p => ({ ...p, [name]: e.target.value }))}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 glass rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-purple-500 border border-border" />
      {errors[name] && <p className="text-red-400 text-xs mt-1">{errors[name]}</p>}
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="glass rounded-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">Create Account</h1>
          <p className="text-muted-foreground mt-2">
            Already have one? <Link to="/login" className="text-purple-400 hover:text-purple-300">Sign in</Link>
          </p>
        </div>

        {errors.general && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 text-sm">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {field('first_name', 'First Name', 'text', 'First name')}
            {field('last_name', 'Last Name', 'text', 'Last name')}
          </div>
          {field('email', 'Email', 'email', 'your@email.com')}
          {field('phone', 'Phone (optional)', 'tel', '+1 555 000 0000')}
          {field('password', 'Password', 'password', 'Min 6 characters')}
          {field('confirmPassword', 'Confirm Password', 'password', 'Repeat password')}

          <button type="submit" disabled={isLoading}
            className="w-full py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-semibold hover:from-purple-600 hover:to-blue-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {isLoading ? <><LoadingSpinner size="sm" />Creating account...</> : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-muted-foreground text-xs mt-4">
          By registering you agree to our <Link to="/terms" className="text-purple-400">Terms</Link> and <Link to="/privacy" className="text-purple-400">Privacy Policy</Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterPage
