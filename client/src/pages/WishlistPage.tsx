import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Heart, ShoppingCart, Trash2, Search } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Button, Card, CardContent, Input, Select } from '../components/ui'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { wishlistService, cartService } from '../services/products'

interface WishlistItem {
  id: number
  product_id: number
  name: string
  price: number
  images: string[]
  category_name?: string
  quantity: number
}

const WishlistPage: React.FC = () => {
  const { user } = useAuth()
  const [items, setItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const [addingToCart, setAddingToCart] = useState<number | null>(null)

  useEffect(() => {
    if (!user) { setLoading(false); return }
    wishlistService.get()
      .then(r => setItems(r.data.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [user])

  const handleRemove = async (productId: number) => {
    try {
      await wishlistService.remove(productId)
      setItems(p => p.filter(i => i.product_id !== productId))
    } catch (err) {
      console.error(err)
    }
  }

  const handleAddToCart = async (item: WishlistItem) => {
    setAddingToCart(item.product_id)
    try {
      await cartService.add(item.product_id, 1)
    } catch (err) {
      console.error(err)
    } finally {
      setAddingToCart(null)
    }
  }

  const filtered = items
    .filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'price-low') return parseFloat(a.price as any) - parseFloat(b.price as any)
      if (sortBy === 'price-high') return parseFloat(b.price as any) - parseFloat(a.price as any)
      return a.name.localeCompare(b.name)
    })

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-xl font-semibold text-foreground mb-2">Sign in to view your wishlist</h2>
        <Link to="/login"><Button>Sign In</Button></Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link to="/profile" className="flex items-center text-muted-foreground hover:text-foreground mb-4 transition-colors text-sm">
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Profile
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Wishlist</h1>
              <p className="text-muted-foreground mt-1">{items.length} {items.length === 1 ? 'item' : 'items'} saved</p>
            </div>
          </div>
        </div>

        {items.length > 0 && (
          <div className="glass rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search wishlist..." value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)} className="pl-10" />
            </div>
            <Select value={sortBy} onChange={e => setSortBy(e.target.value)} className="w-full sm:w-48">
              <option value="name">Sort by Name</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </Select>
          </div>
        )}

        {items.length === 0 ? (
          <Card className="glass">
            <CardContent className="py-16 text-center">
              <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold text-foreground mb-2">Your wishlist is empty</h3>
              <p className="text-muted-foreground mb-6">Save items you love by clicking the heart icon on any product</p>
              <Link to="/products"><Button>Browse Products</Button></Link>
            </CardContent>
          </Card>
        ) : filtered.length === 0 ? (
          <Card className="glass">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">No items match your search</p>
              <Button variant="outline-secondary" onClick={() => setSearchTerm('')}>Clear Search</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map(item => (
              <Card key={item.id} className="glass glass-hover group">
                <CardContent className="p-0">
                  <div className="relative">
                    <Link to={`/products/${item.product_id}`}>
                      <img
                        src={item.images?.[0] || '/api/placeholder/300/300'}
                        alt={item.name}
                        className="w-full h-48 object-cover rounded-t-xl"
                      />
                    </Link>
                    <button
                      onClick={() => handleRemove(item.product_id)}
                      className="absolute top-2 right-2 p-2 rounded-full bg-black/50 text-red-400 hover:bg-red-500/20 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">{item.category_name || 'Uncategorized'}</p>
                    <Link to={`/products/${item.product_id}`}>
                      <h3 className="font-semibold text-foreground hover:text-purple-300 transition-colors line-clamp-2 mb-2">{item.name}</h3>
                    </Link>
                    <p className="text-lg font-bold text-foreground mb-4">${parseFloat(item.price as any).toFixed(2)}</p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => handleAddToCart(item)}
                        disabled={addingToCart === item.product_id || item.quantity === 0}
                      >
                        {addingToCart === item.product_id ? (
                          <LoadingSpinner size="sm" className="mr-2" />
                        ) : (
                          <ShoppingCart className="w-4 h-4 mr-2" />
                        )}
                        {item.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                      </Button>
                      <button
                        onClick={() => handleRemove(item.product_id)}
                        className="p-2 rounded-lg border border-border text-muted-foreground hover:text-red-400 hover:border-red-500/30 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default WishlistPage
