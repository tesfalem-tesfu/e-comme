import React from 'react'
import { Link } from 'react-router-dom'
import { X, Star, ShoppingCart, Check, Minus } from 'lucide-react'
import { cartService } from '../services/products'
import { useAuth } from '../contexts/AuthContext'

interface CompareProduct {
  id: number
  name: string
  slug: string
  price: number
  compare_price?: number
  images: string[]
  avg_rating?: number
  review_count?: number
  category_name?: string
  quantity?: number
  short_description?: string
  sku?: string
  weight?: string
  dimensions?: string
}

interface Props {
  products: CompareProduct[]
  onRemove: (id: number) => void
  onClose: () => void
}

const Row = ({ label, values }: { label: string; values: React.ReactNode[] }) => (
  <tr className="border-b border-border/50">
    <td className="px-4 py-3 text-sm font-medium text-muted-foreground whitespace-nowrap w-32">{label}</td>
    {values.map((v, i) => (
      <td key={i} className="px-4 py-3 text-sm text-foreground text-center">{v ?? <Minus className="w-4 h-4 mx-auto text-muted-foreground/40" />}</td>
    ))}
  </tr>
)

const ProductComparison: React.FC<Props> = ({ products, onRemove, onClose }) => {
  const { isAuthenticated } = useAuth()

  const addToCart = async (id: number) => {
    if (!isAuthenticated) { window.location.href = '/login'; return }
    await cartService.add(id).catch(console.error)
  }

  if (products.length === 0) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 glass z-10">
          <h2 className="text-lg font-bold text-foreground">Compare Products ({products.length}/3)</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-4 w-32" />
                {products.map(p => (
                  <th key={p.id} className="px-4 py-4 min-w-48">
                    <div className="relative">
                      <button onClick={() => onRemove(p.id)}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500/40 transition-colors">
                        <X className="w-3 h-3" />
                      </button>
                      <Link to={`/products/${p.slug}`} onClick={onClose}>
                        <img src={p.images?.[0] || ''} alt={p.name}
                          className="w-24 h-24 object-cover rounded-xl mx-auto mb-2 border border-border" />
                        <p className="text-sm font-semibold text-foreground hover:text-purple-400 transition-colors line-clamp-2">{p.name}</p>
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="Price" values={products.map(p => (
                <div>
                  <span className="font-bold text-foreground">${Number(p.price).toFixed(2)}</span>
                  {p.compare_price && <span className="text-xs text-muted-foreground line-through ml-1">${Number(p.compare_price).toFixed(2)}</span>}
                </div>
              ))} />
              <Row label="Rating" values={products.map(p => p.avg_rating ? (
                <div className="flex items-center justify-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                  <span>{Number(p.avg_rating).toFixed(1)}</span>
                  <span className="text-muted-foreground text-xs">({p.review_count})</span>
                </div>
              ) : null)} />
              <Row label="Category" values={products.map(p => p.category_name)} />
              <Row label="Stock" values={products.map(p => (
                p.quantity !== undefined
                  ? p.quantity > 0
                    ? <span className="text-green-400 flex items-center justify-center gap-1"><Check className="w-3 h-3" />In Stock</span>
                    : <span className="text-red-400">Out of Stock</span>
                  : null
              ))} />
              <Row label="SKU" values={products.map(p => <span className="font-mono text-xs">{p.sku}</span>)} />
              <Row label="Weight" values={products.map(p => p.weight ? `${p.weight}kg` : null)} />
              <Row label="Dimensions" values={products.map(p => p.dimensions)} />
              <Row label="Description" values={products.map(p => (
                <span className="text-xs text-muted-foreground line-clamp-3">{p.short_description}</span>
              ))} />
              <tr>
                <td className="px-4 py-4" />
                {products.map(p => (
                  <td key={p.id} className="px-4 py-4 text-center">
                    <button onClick={() => addToCart(p.id)}
                      disabled={p.quantity === 0}
                      className="w-full py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg text-sm font-medium hover:from-purple-600 hover:to-blue-600 transition-all disabled:opacity-40 flex items-center justify-center gap-2 mx-auto">
                      <ShoppingCart className="w-4 h-4" />Add to Cart
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default ProductComparison
