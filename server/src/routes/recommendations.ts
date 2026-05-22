import express from 'express';
import { executeQuery, executeQuerySingle, executeInsert } from '../utils/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { ApiResponse } from '../types';

const router = express.Router();

// GET /api/recommendations/product/:id — "customers also bought"
router.get('/product/:id', async (req, res: express.Response<ApiResponse>) => {
  try {
    // Products bought together in same orders
    const recs = await executeQuery(
      `SELECT p.*, c.name as category_name,
        COALESCE(AVG(r.rating),0) as avg_rating, COUNT(DISTINCT r.id) as review_count
       FROM order_items oi1
       JOIN order_items oi2 ON oi1.order_id = oi2.order_id AND oi2.product_id != ?
       JOIN products p ON p.id = oi2.product_id AND p.status = 'active'
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN reviews r ON r.product_id = p.id AND r.status = 'approved'
       WHERE oi1.product_id = ?
       GROUP BY p.id
       ORDER BY COUNT(*) DESC
       LIMIT 8`,
      [req.params.id, req.params.id]
    ) as any[];

    // Fallback: same category products if no order data
    let results = recs;
    if (results.length < 4) {
      const product = await executeQuerySingle('SELECT category_id FROM products WHERE id = ?', [req.params.id]) as any;
      if (product?.category_id) {
        const fallback = await executeQuery(
          `SELECT p.*, c.name as category_name,
            COALESCE(AVG(r.rating),0) as avg_rating, COUNT(DISTINCT r.id) as review_count
           FROM products p
           LEFT JOIN categories c ON p.category_id = c.id
           LEFT JOIN reviews r ON r.product_id = p.id AND r.status = 'approved'
           WHERE p.category_id = ? AND p.id != ? AND p.status = 'active'
           GROUP BY p.id ORDER BY p.featured DESC, avg_rating DESC LIMIT 8`,
          [product.category_id, req.params.id]
        ) as any[];
        results = [...results, ...fallback].slice(0, 8);
      }
    }

    res.json({ success: true, data: results.map(p => ({
      ...p,
      images: (() => { try { const x = JSON.parse(p.images); return Array.isArray(x) ? x : [x]; } catch { return p.images ? [p.images] : []; } })()
    }))});
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch recommendations' });
  }
});

// GET /api/recommendations/search?q= — live search
router.get('/search', async (req, res: express.Response<ApiResponse>) => {
  try {
    const { q } = req.query as any;
    if (!q || q.length < 2) return res.json({ success: true, data: [] });

    const results = await executeQuery(
      `SELECT p.id, p.name, p.slug, p.price, p.compare_price, p.images,
        c.name as category_name,
        COALESCE(AVG(r.rating),0) as avg_rating
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN reviews r ON r.product_id = p.id AND r.status = 'approved'
       WHERE p.status = 'active' AND (p.name LIKE ? OR p.short_description LIKE ? OR c.name LIKE ?)
       GROUP BY p.id
       ORDER BY p.featured DESC, avg_rating DESC
       LIMIT 6`,
      [`%${q}%`, `%${q}%`, `%${q}%`]
    ) as any[];

    res.json({ success: true, data: results.map(p => ({
      ...p,
      images: (() => { try { const x = JSON.parse(p.images); return Array.isArray(x) ? x : [x]; } catch { return p.images ? [p.images] : []; } })()
    }))});
  } catch (error) {
    res.status(500).json({ success: false, error: 'Search failed' });
  }
});

// GET /api/recommendations/price-alerts — get user's alerts
router.get('/price-alerts', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const alerts = await executeQuery(
      `SELECT pa.*, p.name, p.slug, p.price, p.images FROM price_alerts pa
       JOIN products p ON pa.product_id = p.id
       WHERE pa.user_id = ? AND pa.is_active = TRUE`,
      [req.user!.userId]
    ) as any[];
    res.json({ success: true, data: alerts.map(a => ({
      ...a,
      images: (() => { try { const x = JSON.parse(a.images); return Array.isArray(x) ? x : [x]; } catch { return a.images ? [a.images] : []; } })()
    }))});
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch alerts' });
  }
});

// POST /api/recommendations/price-alerts — create alert
router.post('/price-alerts', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { product_id, target_price } = req.body;
    if (!product_id || !target_price) return res.status(400).json({ success: false, error: 'product_id and target_price required' });

    await executeQuery(
      `INSERT INTO price_alerts (user_id, product_id, target_price) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE target_price = ?, is_active = TRUE`,
      [req.user!.userId, product_id, target_price, target_price]
    );
    res.json({ success: true, message: 'Price alert set!' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to set alert' });
  }
});

// DELETE /api/recommendations/price-alerts/:productId
router.delete('/price-alerts/:productId', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    await executeQuery(
      'UPDATE price_alerts SET is_active = FALSE WHERE user_id = ? AND product_id = ?',
      [req.user!.userId, req.params.productId]
    );
    res.json({ success: true, message: 'Alert removed' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to remove alert' });
  }
});

export default router;
