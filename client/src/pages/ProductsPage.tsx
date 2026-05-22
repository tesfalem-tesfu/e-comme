import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Grid, List, GitCompare, Clock, X, ChevronDown } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import ProductComparison from '../components/ProductComparison'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { productsService, categoriesService } from '../services/products'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'
import { Link } from 'react-router-dom'

const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })
  const [selectedRating, setSelectedRating] = useState('')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortOrder, setSortOrder] = useState('desc')
  const [compareProducts, setCompareProducts] = useState<any[]>([])
  const [recentlyViewedProducts, setRecentlyViewedProducts] = useState<any[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [showCompare, setShowCompare] = useState(false)
  const { items: recentlyViewed } = useRecentlyViewed()

  // Read search query from URL (set by LiveSearch in Header)
  const urlSearchTerm = searchParams.get('q') || ''

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params: any = {
        q: urlSearchTerm || undefined,
        category: selectedCategory || undefined,
        sort: sortBy, 
        order: sortOrder,
        page, 
        limit: 12
      }
      
      // Add price range filter
      if (priceRange.min) params.min_price = parseFloat(priceRange.min)
      if (priceRange.max) params.max_price = parseFloat(priceRange.max)
      
      // Add rating filter
      if (selectedRating) params.min_rating = parseInt(selectedRating)
      
      const res = await productsService.getAll(params)
      setProducts(res.data.data.data)
      setTotalPages(res.data.data.pagination.pages)
      setTotal(res.data.data.pagination.total)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }, [urlSearchTerm, selectedCategory, sortBy, sortOrder, page, priceRange, selectedRating])

  useEffect(() => { categoriesService.getAll().then(r => setCategories(r.data.data)).catch(console.error) }, [])
  useEffect(() => { const t = setTimeout(fetchProducts, 200); return () => clearTimeout(t) }, [fetchProducts])

  const toggleCompare = (product: any) => {
    setCompareProducts(prev => {
      if (prev.find(p => p.id === product.id)) return prev.filter(p => p.id !== product.id)
      if (prev.length >= 3) return prev
      return [...prev, product]
    })
  }

  const inputCls = "px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
  const btnCls = (active: boolean) => `px-3 py-2 rounded-lg text-sm transition-colors ${active ? 'bg-purple-500 text-white' : 'bg-white border border-gray-300 text-gray-700 hover:text-gray-900 hover:border-gray-400'}`

  return (
    
      <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-2">
            {urlSearchTerm ? `Results for "${urlSearchTerm}"` : 'All Products'}
          </h1>
          <p className="text-gray-700 font-medium">{total} products found</p>
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 shadow-sm">
          {/* Filter Toggle Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-full flex items-center justify-between mb-4 text-left"
          >
            <span className="font-medium text-gray-900">Advanced Filters</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>

          {/* Expandable Filter Content */}
          {showFilters && (
            <div className="space-y-4 border-t border-gray-200 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                {/* Rating Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Rating</label>
                  <select
                    value={selectedRating}
                    onChange={(e) => setSelectedRating(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">All Ratings</option>
                    <option value="4">4+ Stars</option>
                    <option value="3">3+ Stars</option>
                    <option value="2">2+ Stars</option>
                    <option value="1">1+ Stars</option>
                  </select>
                </div>

                {/* Clear Filters */}
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setSelectedCategory('')
                      setPriceRange({ min: '', max: '' })
                      setSelectedRating('')
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Quick Filters (always visible) */}
          <div className="flex flex-wrap gap-3 items-center">
            {searchTerm && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 border border-purple-200 rounded-lg text-sm text-purple-700">
                Searching: "{searchTerm}"
                <button onClick={() => { const p = new URLSearchParams(searchParams); p.delete('q'); setSearchParams(p) }}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <select value={selectedCategory} onChange={e => { setSelectedCategory(e.target.value); setPage(1) }} className={inputCls}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
            <select value={`${sortBy}-${sortOrder}`} onChange={e => { const [s,o] = e.target.value.split('-'); setSortBy(s); setSortOrder(o); setPage(1) }} className={inputCls}>
            <option value="created_at-desc">Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name A-Z</option>
            <option value="rating-desc">Top Rated</option>
          </select>
          <div className="flex gap-1 ml-auto">
            <button onClick={() => setViewMode('grid')} className={btnCls(viewMode === 'grid')}><Grid className="w-4 h-4" /></button>
            <button onClick={() => setViewMode('list')} className={btnCls(viewMode === 'list')}><List className="w-4 h-4" /></button>
          </div>
        </div>

        {/* Compare bar */}
        {compareProducts.length > 0 && (
          <div className="bg-white border border-purple-200 rounded-xl p-4 mb-6 flex items-center gap-4 shadow-sm">
            <GitCompare className="w-5 h-5 text-purple-600 shrink-0" />
            <div className="flex gap-3 flex-1 flex-wrap">
              {compareProducts.map(p => (
                <div key={p.id} className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-lg text-sm">
                  <span className="text-gray-900 truncate max-w-32">{p.name}</span>
                  <button onClick={() => toggleCompare(p)} className="text-gray-500 hover:text-red-500"><X className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
            <button onClick={() => setShowCompare(true)}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg text-sm font-medium shrink-0">
              Compare ({compareProducts.length})
            </button>
          </div>
        )}

        {/* Products */}
        {loading ? (
          <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-gray-700 font-medium">No products found.</div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'space-y-4'}>
            {products.map(p => (
              <div key={p.id} className="relative group/card">
                <ProductCard product={{
                  id: p.id, name: p.name, slug: p.slug, price: p.price,
                  compare_price: p.compare_price, image: p.images?.[0] || '',
                  rating: p.avg_rating, reviews: p.review_count,
                  category: p.category_name, in_stock: p.quantity > 0
                }} />
                {/* Compare toggle */}
                <button
                  onClick={() => toggleCompare(p)}
                  disabled={!compareProducts.find(c => c.id === p.id) && compareProducts.length >= 3}
                  className={`absolute top-2 left-2 z-10 flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-all
                    opacity-0 group-hover/card:opacity-100
                    ${compareProducts.find(c => c.id === p.id)
                      ? 'bg-purple-500 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:text-gray-900 disabled:opacity-30'}`}>
                  <GitCompare className="w-3 h-3" />
                  {compareProducts.find(c => c.id === p.id) ? 'Added' : 'Compare'}
                </button>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-3 mt-10">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className={btnCls(false)}>Previous</button>
            <span className="flex items-center px-4 text-sm text-gray-600">Page {page} of {totalPages}</span>
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className={btnCls(false)}>Next</button>
          </div>
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center gap-2 mb-6">
              <Clock className="w-5 h-5 text-gray-600" />
              <h2 className="text-xl font-bold text-gray-900">Recently Viewed</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {recentlyViewed.map(p => (
                <Link key={p.id} to={`/products/${p.slug}`}
                  className="bg-white border border-gray-200 rounded-xl p-2 hover:shadow-md transition-shadow group">
                  <img src={p.image || ''} alt={p.name}
                    className="w-full aspect-square object-cover rounded-lg mb-2 group-hover:scale-105 transition-transform" />
                  <p className="text-xs text-gray-900 font-medium truncate">{p.name}</p>
                  <p className="text-xs text-purple-600 font-semibold">${Number(p.price).toFixed(2)}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Comparison modal */}
      {showCompare && (
        <ProductComparison
          products={compareProducts}
          onRemove={id => setCompareProducts(prev => prev.filter(p => p.id !== id))}
          onClose={() => setShowCompare(false)}
        />
      )}
    </div>
    </div>
    
  )
}

export default ProductsPage
