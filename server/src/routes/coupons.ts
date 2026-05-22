import express from 'express';
import { executeQuery, executeQuerySingle, executeInsert } from '../utils/database';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { ApiResponse, Coupon } from '../types';

const router = express.Router();

// POST /api/coupons/validate - validate a coupon code
router.post('/validate', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse<Coupon>>) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) return res.status(400).json({ success: false, error: 'Coupon code is required' });

    const coupon = await executeQuerySingle(
      `SELECT * FROM coupons WHERE code = ? AND is_active = TRUE
       AND (starts_at IS NULL OR starts_at <= NOW())
       AND (expires_at IS NULL OR expires_at >= NOW())`,
      [code.toUpperCase()]
    ) as Coupon;

    if (!coupon) return res.status(404).json({ success: false, error: 'Invalid or expired coupon code' });
    if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) {
      return res.status(400).json({ success: false, error: 'Coupon usage limit reached' });
    }
    if (subtotal && coupon.minimum_amount > subtotal) {
      return res.status(400).json({ success: false, error: `Minimum order amount is $${coupon.minimum_amount}` });
    }

    res.json({ success: true, data: coupon });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to validate coupon' });
  }
});

// GET /api/coupons - admin only
router.get('/', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse<Coupon[]>>) => {
  try {
    const coupons = await executeQuery('SELECT * FROM coupons ORDER BY created_at DESC') as Coupon[];
    res.json({ success: true, data: coupons });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch coupons' });
  }
});

// POST /api/coupons - admin only
router.post('/', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse<Coupon>>) => {
  try {
    const { code, name, description, type, value, minimum_amount = 0, usage_limit, starts_at, expires_at } = req.body;

    if (!code || !name || !type || !value) {
      return res.status(400).json({ success: false, error: 'code, name, type, and value are required' });
    }

    const result = await executeInsert(
      `INSERT INTO coupons (code, name, description, type, value, minimum_amount, usage_limit, starts_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [code.toUpperCase(), name, description, type, value, minimum_amount, usage_limit || null, starts_at || null, expires_at || null]
    );

    const coupon = await executeQuerySingle('SELECT * FROM coupons WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: coupon as Coupon });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, error: 'Coupon code already exists' });
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to create coupon' });
  }
});

// PUT /api/coupons/:id - admin only
router.put('/:id', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse<Coupon>>) => {
  try {
    const { name, description, type, value, minimum_amount, usage_limit, starts_at, expires_at, is_active } = req.body;

    await executeQuery(
      `UPDATE coupons SET name=?, description=?, type=?, value=?, minimum_amount=?,
       usage_limit=?, starts_at=?, expires_at=?, is_active=? WHERE id=?`,
      [name, description, type, value, minimum_amount, usage_limit || null, starts_at || null, expires_at || null, is_active, req.params.id]
    );

    const coupon = await executeQuerySingle('SELECT * FROM coupons WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: coupon as Coupon });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to update coupon' });
  }
});

export default router;
