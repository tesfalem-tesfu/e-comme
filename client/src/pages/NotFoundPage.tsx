import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Home, ArrowLeft, Search, ShoppingBag } from 'lucide-react'

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-[hsl(var(--background))]">
      <div className="text-center max-w-lg">
        {/* Big 404 */}
        <div className="relative mb-8">
          <p className="text-[180px] font-black leading-none text-[hsl(var(--muted))] select-none">404</p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-2xl shadow-purple-500/30">
              <Search className="w-10 h-10 text-white" />
            </div>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-[hsl(var(--foreground))] mb-3">Page not found</h1>
        <p className="text-[hsl(var(--muted-foreground))] mb-8 text-lg">
          Looks like this page went out of stock. Let's get you back on track.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] transition-colors font-medium">
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
          <Link to="/"
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 text-white font-medium hover:from-purple-600 hover:to-blue-600 transition-all">
            <Home className="w-4 h-4" /> Home
          </Link>
          <Link to="/products"
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] font-medium hover:bg-[hsl(var(--border))] transition-colors">
            <ShoppingBag className="w-4 h-4" /> Shop
          </Link>
        </div>
      </div>
    </div>
  )
}

export default NotFoundPage
