import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, X, Star, TrendingUp } from 'lucide-react'
import api from '../services/api'

const LiveSearch: React.FC = () => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (query.length < 2) { setResults([]); setOpen(false); return }
    const t = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await api.get('/recommendations/search', { params: { q: query } })
        setResults(res.data.data || [])
        setOpen(true)
      } catch { setResults([]) }
      finally { setLoading(false) }
    }, 250)
    return () => clearTimeout(t)
  }, [query])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) { navigate(`/products?q=${encodeURIComponent(query)}`); setOpen(false); setQuery('') }
  }

  return (
    <div ref={ref} className="relative w-full">
      <form onSubmit={handleSubmit}>
        <div className="flex rounded-lg overflow-hidden border border-gray-200 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-200 transition-all bg-white">
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            placeholder="Search products, brands and more..."
            className="flex-1 px-4 py-2.5 bg-transparent text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none text-sm"
          />
          {query && (
            <button type="button" onClick={() => { setQuery(''); setResults([]); setOpen(false) }}
              className="px-2 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]">
              <X className="w-4 h-4" />
            </button>
          )}
          <button type="submit"
            className="px-5 py-2.5 text-white font-medium text-sm flex items-center gap-2 shrink-0 transition-opacity hover:opacity-90"
            style={{ background: 'hsl(var(--primary))' }}>
            <Search className="w-4 h-4" />
            <span className="hidden sm:block">Search</span>
          </button>
        </div>
      </form>

      {open && (
        <div className="absolute top-full mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-2xl z-50 overflow-hidden">
          {loading ? (
            <div className="px-4 py-6 text-center text-sm text-[hsl(var(--muted-foreground))]">Searching...</div>
          ) : results.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-[hsl(var(--muted-foreground))]">No results for "{query}"</div>
          ) : (
            <>
              <div className="px-3 py-2 border-b border-[hsl(var(--border))] flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]">
                <TrendingUp className="w-3 h-3" /> {results.length} results
              </div>
              {results.map(p => (
                <Link key={p.id} to={`/products/${p.slug}`}
                  onClick={() => { setOpen(false); setQuery('') }}
                  className="flex items-center gap-3 px-3 py-2.5 hover:bg-[hsl(var(--muted))] transition-colors">
                  <img src={p.images?.[0] || ''} alt={p.name}
                    className="w-10 h-10 rounded-lg object-cover border border-[hsl(var(--border))] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[hsl(var(--foreground))] truncate">{p.name}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[hsl(var(--primary))]">${Number(p.price).toFixed(2)}</span>
                      {p.category_name && <span className="text-xs text-[hsl(var(--muted-foreground))]">{p.category_name}</span>}
                    </div>
                  </div>
                  {p.avg_rating > 0 && (
                    <div className="flex items-center gap-0.5 shrink-0">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span className="text-xs text-[hsl(var(--muted-foreground))]">{Number(p.avg_rating).toFixed(1)}</span>
                    </div>
                  )}
                </Link>
              ))}
              <Link to={`/products?q=${encodeURIComponent(query)}`}
                onClick={() => { setOpen(false); setQuery('') }}
                className="block px-4 py-3 text-center text-sm text-[hsl(var(--primary))] hover:bg-[hsl(var(--muted))] border-t border-[hsl(var(--border))] transition-colors font-medium">
                See all results for "{query}" →
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default LiveSearch
