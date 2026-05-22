import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Heart, Star, Eye } from 'lucide-react'
import { cartService, wishlistService } from '../services/products'
import { useAuth } from '../contexts/AuthContext'

interface ProductCardProps {
  product: {
    id: number
    name: string
    slug: string
    price: number
    compare_price?: number
    image: string
    rating?: number
    reviews?: number
    category?: string
    in_stock?: boolean
  }
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { isAuthenticated } = useAuth()
  const [adding, setAdding] = useState(false)
  const [wishlisted, setWishlisted] = useState(false)
  const [msg, setMsg] = useState('')

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isAuthenticated) { window.location.href = '/login'; return }
    setAdding(true)
    try {
      await cartService.add(product.id)
      setMsg('Added!'); setTimeout(() => setMsg(''), 2000)
    } catch { setMsg('Error') }
    finally { setAdding(false) }
  }

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isAuthenticated) { window.location.href = '/login'; return }
    try {
      if (wishlisted) await wishlistService.remove(product.id)
      else await wishlistService.add(product.id)
      setWishlisted(w => !w)
    } catch { }
  }

  const discount = product.compare_price
    ? Math.round((1 - product.price / product.compare_price) * 100)
    : 0

  return (
    <Link to={`/products/${product.slug}`}
      className="group flex flex-col bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300">

      {/* Image */}
      <div className="relative overflow-hidden bg-white aspect-square">
        <img
          src={product.image || '/images/products/placeholder.jpg'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={e => { (e.target as HTMLImageElement).src = '/images/products/placeholder.jpg' }}
        />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              -{discount}%
            </span>
          )}
          {!product.in_stock && (
            <span className="bg-gray-700 text-white text-xs font-bold px-2 py-1 rounded">
              Sold Out
            </span>
          )}
        </div>

        {/* Hover actions */}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={handleWishlist}
            className={`w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center hover:scale-110 transition-transform ${wishlisted ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}>
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-red-500' : ''}`} />
          </button>
          <Link to={`/products/${product.slug}`}
            className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-gray-400 hover:text-blue-500 hover:scale-110 transition-all">
            <Eye className="w-4 h-4" />
          </Link>
        </div>

        {/* Add to cart slide-up */}
        {product.in_stock !== false && (
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-200">
            <button onClick={handleAddToCart} disabled={adding}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-70 transition-colors">
              <ShoppingCart className="w-4 h-4" />
              {msg || (adding ? 'Adding...' : 'Add to Cart')}
            </button>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        {product.category && (
          <span className="text-xs text-blue-600 font-medium mb-1 uppercase tracking-wide">{product.category}</span>
        )}
        <h3 className="text-sm text-gray-900 line-clamp-2 mb-2 flex-1 leading-snug font-medium">
          {product.name}
        </h3>

        {/* Rating */}
        {product.rating !== undefined && product.rating > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <div className="flex">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.rating!) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
              ))}
            </div>
            <span className="text-xs text-gray-500">({product.reviews || 0})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-gray-900">${Number(product.price).toFixed(2)}</span>
          {product.compare_price && (
            <span className="text-sm text-gray-500 line-through">${Number(product.compare_price).toFixed(2)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}

export default ProductCard
