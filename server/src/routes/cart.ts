import express from 'express';
import { executeQuery, executeQuerySingle, executeInsert } from '../utils/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { ApiResponse, CartItem } from '../types';

const router = express.Router();

// GET /api/cart
router.get('/', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse<CartItem[]>>) => {
  try {
    const items = await executeQuery(
      `SELECT c.*, p.name, p.slug, p.price, p.images, p.quantity as stock, p.track_inventory,
        pv.name as variant_name, pv.price as variant_price
       FROM cart c
       JOIN products p ON c.product_id = p.id
       LEFT JOIN product_variants pv ON c.variant_id = pv.id
       WHERE c.user_id = ?`,
      [req.user!.userId]
    ) as any[];

    const result = items.map(i => ({
      ...i,
      images: i.images ? JSON.parse(i.images) : [],
      price: i.variant_price || i.price,
    }));

    res.json({ success: true, data: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch cart' });
  }
});

// POST /api/cart - add item
router.post('/', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { product_id, variant_id, quantity = 1 } = req.body;

    if (!product_id) return res.status(400).json({ success: false, error: 'product_id is required' });

    const product = await executeQuerySingle(
      "SELECT id, quantity, track_inventory FROM products WHERE id = ? AND status = 'active'",
      [product_id]
    ) as any;

    if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
    if (product.track_inventory && product.quantity < quantity) {
      return res.status(400).json({ success: false, error: 'Insufficient stock' });
    }

    // Upsert cart item
    const existing = await executeQuerySingle(
      'SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ? AND (variant_id = ? OR (variant_id IS NULL AND ? IS NULL))',
      [req.user!.userId, product_id, variant_id || null, variant_id || null]
    ) as any;

    if (existing) {
      await executeQuery('UPDATE cart SET quantity = quantity + ? WHERE id = ?', [quantity, existing.id]);
    } else {
      await executeInsert(
        'INSERT INTO cart (user_id, product_id, variant_id, quantity) VALUES (?, ?, ?, ?)',
        [req.user!.userId, product_id, variant_id || null, quantity]
      );
    }

    res.json({ success: true, message: 'Item added to cart' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to add to cart' });
  }
});

// PUT /api/cart/:id - update quantity
router.put('/:id', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) return res.status(400).json({ success: false, error: 'Invalid quantity' });

    const item = await executeQuerySingle(
      'SELECT id FROM cart WHERE id = ? AND user_id = ?',
      [req.params.id, req.user!.userId]
    );
    if (!item) return res.status(404).json({ success: false, error: 'Cart item not found' });

    await executeQuery('UPDATE cart SET quantity = ? WHERE id = ?', [quantity, req.params.id]);
    res.json({ success: true, message: 'Cart updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to update cart' });
  }
});

// DELETE /api/cart/:id - remove item
router.delete('/:id', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    await executeQuery('DELETE FROM cart WHERE id = ? AND user_id = ?', [req.params.id, req.user!.userId]);
    res.json({ success: true, message: 'Item removed from cart' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to remove item' });
  }
});

// DELETE /api/cart - clear cart
router.delete('/', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    await executeQuery('DELETE FROM cart WHERE user_id = ?', [req.user!.userId]);
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to clear cart' });
  }
});

export default router;
