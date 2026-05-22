import express from 'express';
import { executeQuery, executeQuerySingle, executeInsert } from '../utils/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { ApiResponse, Wishlist } from '../types';

const router = express.Router();

// GET /api/wishlist
router.get('/', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse<Wishlist[]>>) => {
  try {
    const items = await executeQuery(
      `SELECT w.*, p.name, p.slug, p.price, p.images, p.status as product_status
       FROM wishlist w
       JOIN products p ON w.product_id = p.id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [req.user!.userId]
    ) as any[];

    const result = items.map(i => ({ ...i, images: i.images ? JSON.parse(i.images) : [] }));
    res.json({ success: true, data: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch wishlist' });
  }
});

// POST /api/wishlist
router.post('/', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { product_id } = req.body;
    if (!product_id) return res.status(400).json({ success: false, error: 'product_id is required' });

    const existing = await executeQuerySingle(
      'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?',
      [req.user!.userId, product_id]
    );
    if (existing) return res.status(400).json({ success: false, error: 'Product already in wishlist' });

    await executeInsert('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)', [req.user!.userId, product_id]);
    res.json({ success: true, message: 'Added to wishlist' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to add to wishlist' });
  }
});

// DELETE /api/wishlist/:productId
router.delete('/:productId', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    await executeQuery('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?', [req.user!.userId, req.params.productId]);
    res.json({ success: true, message: 'Removed from wishlist' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to remove from wishlist' });
  }
});

export default router;
