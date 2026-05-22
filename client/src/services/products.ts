import api from './api'

export const productsService = {
  getAll: (params?: Record<string, any>) => api.get('/products', { params }),
  getBySlug: (slug: string) => api.get(`/products/${slug}`),
  create: (data: any) => api.post('/products', data),
  update: (id: number, data: any) => api.put(`/products/${id}`, data),
  delete: (id: number) => api.delete(`/products/${id}`),
}

export const categoriesService = {
  getAll: () => api.get('/categories'),
  getBySlug: (slug: string) => api.get(`/categories/${slug}`),
}

export const cartService = {
  get: () => api.get('/cart'),
  add: (product_id: number, quantity = 1, variant_id?: number) =>
    api.post('/cart', { product_id, quantity, variant_id }),
  update: (id: number, quantity: number) => api.put(`/cart/${id}`, { quantity }),
  remove: (id: number) => api.delete(`/cart/${id}`),
  clear: () => api.delete('/cart'),
}

export const ordersService = {
  getAll: () => api.get('/orders'),
  getById: (id: number) => api.get(`/orders/${id}`),
  create: (data: any) => api.post('/orders', data),
  updateStatus: (id: number, status: string) => api.put(`/orders/${id}/status`, { status }),
}

export const reviewsService = {
  getByProduct: (product_id: number) => api.get('/reviews', { params: { product_id } }),
  getAll: (productId: number) => api.get(`/products/${productId}/reviews`),
  create: (productId: number, data: any) => api.post(`/products/${productId}/reviews`, data),
  createLegacy: (data: any) => api.post('/reviews', data),
  updateHelpful: (reviewId: number, helpful: boolean) => api.put(`/reviews/${reviewId}/helpful`, { helpful }),
  report: (reviewId: number, reason: string) => api.post(`/reviews/${reviewId}/report`, { reason }),
}

export const wishlistService = {
  get: () => api.get('/wishlist'),
  add: (product_id: number) => api.post('/wishlist', { product_id }),
  remove: (product_id: number) => api.delete(`/wishlist/${product_id}`),
}

export const couponsService = {
  validate: (code: string, subtotal: number) => api.post('/coupons/validate', { code, subtotal }),
}

export const recommendationsService = {
  forProduct: (id: number) => api.get(`/recommendations/product/${id}`),
  search: (q: string) => api.get('/recommendations/search', { params: { q } }),
  getPriceAlerts: () => api.get('/recommendations/price-alerts'),
  setPriceAlert: (product_id: number, target_price: number) =>
    api.post('/recommendations/price-alerts', { product_id, target_price }),
  removePriceAlert: (productId: number) =>
    api.delete(`/recommendations/price-alerts/${productId}`),
}

export const adminService = {
  // stats
  getStats: () => api.get('/admin/stats'),
  // orders
  getOrders: (params?: any) => api.get('/admin/orders', { params }),
  updateOrderStatus: (id: number, status: string) => api.put(`/admin/orders/${id}/status`, { status }),
  // products
  getProducts: (params?: any) => api.get('/admin/products', { params }),
  createProduct: (data: any) => api.post('/admin/products', data),
  updateProduct: (id: number, data: any) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id: number) => api.delete(`/admin/products/${id}`),
  uploadImage: (formData: FormData) => api.post('/admin/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  // users
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  updateUserRole: (id: number, role: string) => api.put(`/admin/users/${id}/role`, { role }),
  deleteUser: (id: number) => api.delete(`/admin/users/${id}`),
  // categories
  getCategories: () => api.get('/admin/categories'),
  createCategory: (data: any) => api.post('/admin/categories', data),
  updateCategory: (id: number, data: any) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id: number) => api.delete(`/admin/categories/${id}`),
  // coupons
  getCoupons: () => api.get('/admin/coupons'),
  createCoupon: (data: any) => api.post('/admin/coupons', data),
  updateCoupon: (id: number, data: any) => api.put(`/admin/coupons/${id}`, data),
  deleteCoupon: (id: number) => api.delete(`/admin/coupons/${id}`),
  // reviews
  getReviews: (params?: any) => api.get('/admin/reviews', { params }),
  updateReviewStatus: (id: number, status: string) => api.put(`/admin/reviews/${id}/status`, { status }),
}
