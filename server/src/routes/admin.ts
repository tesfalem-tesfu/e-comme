import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { executeQuery, executeQuerySingle, executeInsert } from '../utils/database';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { ApiResponse } from '../types';

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticate, authorize('admin'));

// ─── IMAGE UPLOAD ─────────────────────────────────────────────────────────────
const uploadDir = path.join(__dirname, '../../uploads/products');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `product-${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`)
  },
})
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true)
    else cb(new Error('Only image files allowed'))
  },
})

router.post('/upload', upload.single('image'), (req: AuthRequest, res: express.Response<ApiResponse>) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' })
  const url = `/uploads/products/${req.file.filename}`
  res.json({ success: true, data: { url } })
})

// ─── STATS ────────────────────────────────────────────────────────────────────
router.get('/stats', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const [orders, revenue, products, users, pendingOrders, pendingReviews] = await Promise.all([
      executeQuerySingle('SELECT COUNT(*) as count FROM orders') as any,
      executeQuerySingle("SELECT COALESCE(SUM(total_amount),0) as total FROM orders WHERE payment_status='paid'") as any,
      executeQuerySingle("SELECT COUNT(*) as count FROM products WHERE status='active'") as any,
      executeQuerySingle('SELECT COUNT(*) as count FROM users') as any,
      executeQuerySingle("SELECT COUNT(*) as count FROM orders WHERE status='pending'") as any,
      executeQuerySingle("SELECT COUNT(*) as count FROM reviews WHERE status='pending'") as any,
    ]);
    const recentOrders = await executeQuery(
      `SELECT o.*, u.first_name, u.last_name, u.email FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC LIMIT 5`
    );
    res.json({ success: true, data: {
      total_orders: orders.count, total_revenue: parseFloat(revenue.total),
      active_products: products.count, total_users: users.count,
      pending_orders: pendingOrders.count, pending_reviews: pendingReviews.count,
      recent_orders: recentOrders,
    }});
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch stats' });
  }
});

// ─── ORDERS ───────────────────────────────────────────────────────────────────
router.get('/orders', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { page = 1, limit = 20, status } = req.query as any;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = status ? `WHERE o.status = '${status}'` : '';
    const orders = await executeQuery(
      `SELECT o.*, u.first_name, u.last_name, u.email FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       ${where} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`,
      [parseInt(limit), offset]
    );
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch orders' });
  }
});

router.put('/orders/:id/status', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { status } = req.body;
    const valid = ['pending','confirmed','processing','shipped','delivered','cancelled','refunded'];
    if (!valid.includes(status)) return res.status(400).json({ success: false, error: 'Invalid status' });
    await executeQuery('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Order status updated' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update order' });
  }
});

// ─── PRODUCTS ─────────────────────────────────────────────────────────────────
router.get('/products', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { page = 1, limit = 20, q, status } = req.query as any;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions: string[] = [];
    const params: any[] = [];
    if (q) { conditions.push('(p.name LIKE ? OR p.sku LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }
    if (status) { conditions.push('p.status = ?'); params.push(status); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const products = await executeQuery(
      `SELECT p.*, c.name as category_name FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       ${where} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    ) as any[];
    res.json({ success: true, data: products.map(p => {
      let images: string[] = [];
      try { const parsed = JSON.parse(p.images); images = Array.isArray(parsed) ? parsed : [parsed]; }
      catch { images = p.images ? [p.images] : []; }
      return { ...p, images };
    })});
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch products' });
  }
});

router.post('/products', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { name, slug, description, short_description, sku, price, compare_price,
      track_inventory = true, quantity = 0, images = [], status = 'active', featured = false, category_id } = req.body;
    if (!name || !sku || !price) return res.status(400).json({ success: false, error: 'name, sku, price required' });
    const autoSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const result = await executeInsert(
      `INSERT INTO products (name, slug, description, short_description, sku, price, compare_price,
        track_inventory, quantity, images, status, featured, category_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, autoSlug, description, short_description, sku, price, compare_price,
        track_inventory, quantity, JSON.stringify(images), status, featured, category_id || null]
    );
    const product = await executeQuerySingle('SELECT * FROM products WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: product });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, error: 'SKU or slug already exists' });
    res.status(500).json({ success: false, error: 'Failed to create product' });
  }
});

router.put('/products/:id', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { name, slug, description, short_description, sku, price, compare_price,
      track_inventory, quantity, images, status, featured, category_id } = req.body;
    await executeQuery(
      `UPDATE products SET name=?, slug=?, description=?, short_description=?, sku=?, price=?,
        compare_price=?, track_inventory=?, quantity=?, images=?, status=?, featured=?, category_id=? WHERE id=?`,
      [name, slug, description, short_description, sku, price, compare_price,
        track_inventory, quantity, JSON.stringify(images || []), status, featured, category_id || null, req.params.id]
    );
    const product = await executeQuerySingle('SELECT * FROM products WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update product' });
  }
});

router.delete('/products/:id', async (_req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    await executeQuery("UPDATE products SET status = 'archived' WHERE id = ?", [_req.params.id]);
    res.json({ success: true, message: 'Product archived' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete product' });
  }
});

// ─── USERS ────────────────────────────────────────────────────────────────────
router.get('/users', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { page = 1, limit = 20, q } = req.query as any;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = q ? `WHERE first_name LIKE ? OR last_name LIKE ? OR email LIKE ?` : '';
    const params = q ? [`%${q}%`, `%${q}%`, `%${q}%`] : [];
    const users = await executeQuery(
      `SELECT id, first_name, last_name, email, phone, role, email_verified, created_at FROM users
       ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch users' });
  }
});

router.put('/users/:id/role', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { role } = req.body;
    if (!['customer', 'admin'].includes(role)) return res.status(400).json({ success: false, error: 'Invalid role' });
    await executeQuery('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
    res.json({ success: true, message: 'Role updated' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update role' });
  }
});

router.delete('/users/:id', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    if (parseInt(req.params.id) === req.user!.userId) return res.status(400).json({ success: false, error: 'Cannot delete yourself' });
    await executeQuery('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete user' });
  }
});

// ─── CATEGORIES ───────────────────────────────────────────────────────────────
router.get('/categories', async (_req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const cats = await executeQuery(
      `SELECT c.*, COUNT(p.id) as product_count FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.status != 'archived'
       GROUP BY c.id ORDER BY c.sort_order, c.name`
    );
    res.json({ success: true, data: cats });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch categories' });
  }
});

router.post('/categories', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ success: false, error: 'name required' });
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const result = await executeInsert('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)', [name, slug, description]);
    const cat = await executeQuerySingle('SELECT * FROM categories WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: cat });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, error: 'Category already exists' });
    res.status(500).json({ success: false, error: 'Failed to create category' });
  }
});

router.put('/categories/:id', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { name, description, is_active } = req.body;
    await executeQuery('UPDATE categories SET name=?, description=?, is_active=? WHERE id=?', [name, description, is_active, req.params.id]);
    const cat = await executeQuerySingle('SELECT * FROM categories WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: cat });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update category' });
  }
});

router.delete('/categories/:id', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    await executeQuery('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete category' });
  }
});

// ─── COUPONS ──────────────────────────────────────────────────────────────────
router.get('/coupons', async (_req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const coupons = await executeQuery('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json({ success: true, data: coupons });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch coupons' });
  }
});

router.post('/coupons', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { code, name, description, type, value, minimum_amount = 0, usage_limit, expires_at, is_active = true } = req.body;
    if (!code || !name || !type || !value) return res.status(400).json({ success: false, error: 'code, name, type, value required' });
    const result = await executeInsert(
      `INSERT INTO coupons (code, name, description, type, value, minimum_amount, usage_limit, expires_at, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [code.toUpperCase(), name, description, type, value, minimum_amount, usage_limit || null, expires_at || null, is_active]
    );
    const coupon = await executeQuerySingle('SELECT * FROM coupons WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: coupon });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, error: 'Coupon code already exists' });
    res.status(500).json({ success: false, error: 'Failed to create coupon' });
  }
});

router.put('/coupons/:id', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { name, description, value, minimum_amount, usage_limit, expires_at, is_active } = req.body;
    await executeQuery(
      'UPDATE coupons SET name=?, description=?, value=?, minimum_amount=?, usage_limit=?, expires_at=?, is_active=? WHERE id=?',
      [name, description, value, minimum_amount, usage_limit || null, expires_at || null, is_active, req.params.id]
    );
    const coupon = await executeQuerySingle('SELECT * FROM coupons WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: coupon });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update coupon' });
  }
});

router.delete('/coupons/:id', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    await executeQuery('DELETE FROM coupons WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete coupon' });
  }
});

// ─── REVIEWS ──────────────────────────────────────────────────────────────────
router.get('/reviews', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { status = 'pending' } = req.query as any;
    const reviews = await executeQuery(
      `SELECT r.*, u.first_name, u.last_name, p.name as product_name FROM reviews r
       JOIN users u ON r.user_id = u.id
       JOIN products p ON r.product_id = p.id
       WHERE r.status = ? ORDER BY r.created_at DESC`,
      [status]
    );
    res.json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch reviews' });
  }
});

router.put('/reviews/:id/status', async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) return res.status(400).json({ success: false, error: 'Invalid status' });
    await executeQuery('UPDATE reviews SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Review status updated' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update review' });
  }
});

export default router;
