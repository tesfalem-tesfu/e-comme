import express from 'express';
import { executeQuery, executeQuerySingle, executeInsert } from '../utils/database';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { ApiResponse, Review } from '../types';

const router = express.Router();

// GET /api/reviews?product_id=1
router.get('/', async (req, res: express.Response<ApiResponse<Review[]>>) => {
  try {
    const { product_id, page = 1, limit = 10 } = req.query as any;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    if (!product_id) return res.status(400).json({ success: false, error: 'product_id is required' });

    const reviews = await executeQuery(
      `SELECT r.*, u.first_name, u.last_name FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ? AND r.status = 'approved'
       ORDER BY r.created_at DESC LIMIT ? OFFSET ?`,
      [product_id, parseInt(limit), offset]
    ) as Review[];

    res.json({ success: true, data: reviews });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch reviews' });
  }
});

// POST /api/reviews
router.post('/', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse<Review>>) => {
  try {
    const { product_id, rating, title, content } = req.body;

    if (!product_id || !rating) return res.status(400).json({ success: false, error: 'product_id and rating are required' });
    if (rating < 1 || rating > 5) return res.status(400).json({ success: false, error: 'Rating must be 1-5' });

    const existing = await executeQuerySingle(
      'SELECT id FROM reviews WHERE product_id = ? AND user_id = ?',
      [product_id, req.user!.userId]
    );
    if (existing) return res.status(400).json({ success: false, error: 'You have already reviewed this product' });

    // Check verified purchase
    const purchase = await executeQuerySingle(
      `SELECT oi.id FROM order_items oi
       JOIN orders o ON oi.order_id = o.id
       WHERE o.user_id = ? AND oi.product_id = ? AND o.status = 'delivered'`,
      [req.user!.userId, product_id]
    );

    const result = await executeInsert(
      'INSERT INTO reviews (product_id, user_id, rating, title, content, verified_purchase) VALUES (?, ?, ?, ?, ?, ?)',
      [product_id, req.user!.userId, rating, title, content, !!purchase]
    );

    const review = await executeQuerySingle('SELECT * FROM reviews WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: review as Review });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to create review' });
  }
});

// PUT /api/reviews/:id/status - admin approve/reject
router.put('/:id/status', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ success: false, error: 'Invalid status' });

    await executeQuery('UPDATE reviews SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: `Review ${status}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to update review' });
  }
});

export default router;
