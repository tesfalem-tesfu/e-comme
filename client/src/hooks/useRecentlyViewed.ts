import { useState, useEffect } from 'react'

const KEY = 'recently_viewed'
const MAX = 8

export interface RecentProduct {
  id: number
  name: string
  slug: string
  price: number
  image: string
}

export function useRecentlyViewed() {
  const [items, setItems] = useState<RecentProduct[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
  })

  const add = (product: RecentProduct) => {
    setItems(prev => {
      const filtered = prev.filter(p => p.id !== product.id)
      const next = [product, ...filtered].slice(0, MAX)
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }

  const clear = () => { localStorage.removeItem(KEY); setItems([]) }

  return { items, add, clear }
}
