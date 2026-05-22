import express from 'express';
import { executeQuery, executeQuerySingle, executeInsert } from '../utils/database';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { ApiResponse, Product, PaginationResponse } from '../types';

const router = express.Router();

// GET /api/products/inventory - inventory management for admins
router.get('/inventory', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const { 
      low_stock = 10, 
      out_of_stock = false, 
      category, 
      sort = 'quantity', 
      order = 'asc',
      page = 1, 
      limit = 50 
    } = req.query as any;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions: string[] = ["p.track_inventory = TRUE"];
    const params: any[] = [];

    if (out_of_stock === 'true') {
      conditions.push('p.quantity <= 0');
    } else if (low_stock) {
      conditions.push('p.quantity <= ? AND p.quantity > 0');
      params.push(parseInt(low_stock));
    }

    if (category) {
      conditions.push('c.slug = ?');
      params.push(category);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const allowedSorts: Record<string, string> = {
      name: 'p.name', quantity: 'p.quantity', sku: 'p.sku', price: 'p.price',
      created_at: 'p.created_at', sold_count: 'sold_count'
    };
    const sortCol = allowedSorts[sort] || 'p.quantity';
    const sortDir = order === 'desc' ? 'DESC' : 'ASC';

    const countRows = await executeQuery(
      `SELECT COUNT(*) as total FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id ${where}`,
      params
    ) as any[];
    const total = countRows[0].total;

    const rows = await executeQuery(
      `SELECT p.*, c.name as category_name, c.slug as category_slug,
        COALESCE(SUM(oi.quantity), 0) as sold_count,
        (p.quantity - COALESCE(SUM(oi.quantity), 0)) as available_quantity
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN order_items oi ON p.id = oi.product_id
       LEFT JOIN orders o ON oi.order_id = o.id AND o.status NOT IN ('cancelled', 'refunded')
       ${where}
       GROUP BY p.id
       ORDER BY ${sortCol} ${sortDir}
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    ) as any[];

    const products = rows.map(r => ({
      ...r,
      images: (() => {
        try {
          const parsed = r.images ? JSON.parse(r.images) : [];
          return Array.isArray(parsed) ? parsed : [parsed];
        } catch {
          return r.images ? [r.images] : [];
        }
      })(),
      stock_status: r.quantity <= 0 ? 'out_of_stock' : r.quantity <= parseInt(low_stock) ? 'low_stock' : 'in_stock',
      reorder_point: Math.max(5, Math.floor(r.sold_count * 0.1)), // 10% of sales or minimum 5
      category: r.category_name ? { id: r.category_id, name: r.category_name, slug: r.category_slug } : null,
    }));

    res.json({
      success: true,
      data: {
        data: products,
        pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
        summary: {
          total_products: total,
          out_of_stock: products.filter(p => p.stock_status === 'out_of_stock').length,
          low_stock: products.filter(p => p.stock_status === 'low_stock').length,
          total_inventory_value: products.reduce((sum, p) => sum + (p.quantity * p.price), 0)
        }
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch inventory' });
  }
});

// PUT /api/products/:id/inventory - update inventory
router.put('/:id/inventory', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const { quantity, track_inventory, reorder_point } = req.body;
    const productId = req.params.id;
    const user_id = req.user?.userId;

    const updates: string[] = [];
    const params: any[] = [];

    if (quantity !== undefined) {
      updates.push('quantity = ?');
      params.push(parseInt(quantity));
    }
    if (track_inventory !== undefined) {
      updates.push('track_inventory = ?');
      params.push(Boolean(track_inventory));
    }
    if (reorder_point !== undefined) {
      updates.push('reorder_point = ?');
      params.push(parseInt(reorder_point));
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, error: 'No valid fields to update' });
    }

    params.push(productId);

    await executeQuery(
      `UPDATE products SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    const product = await executeQuerySingle('SELECT * FROM products WHERE id = ?', [productId]);
    if (!product) return res.status(404).json({ success: false, error: 'Product not found' });

    // Log inventory change
    await executeInsert(
      'INSERT INTO inventory_logs (product_id, old_quantity, new_quantity, change_type, created_by) VALUES (?, ?, ?, ?, ?)',
      [
        productId, 
        (product as any).quantity, 
        quantity || (product as any).quantity,
        'manual_update',
        user_id
      ]
    );

    res.json({ success: true, data: product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to update inventory' });
  }
});

// POST /api/products/:id/adjust-stock - adjust stock with reason
router.post('/:id/adjust-stock', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const { adjustment, reason } = req.body;
    const productId = req.params.id;
    const user_id = req.user?.userId;

    if (!adjustment || !reason) {
      return res.status(400).json({ success: false, error: 'Adjustment amount and reason are required' });
    }

    const product = await executeQuerySingle('SELECT * FROM products WHERE id = ?', [productId]);
    if (!product) return res.status(404).json({ success: false, error: 'Product not found' });

    const oldQuantity = (product as any).quantity;
    const newQuantity = Math.max(0, oldQuantity + parseInt(adjustment));

    await executeQuery(
      'UPDATE products SET quantity = ? WHERE id = ?',
      [newQuantity, productId]
    );

    // Log the adjustment
    await executeInsert(
      'INSERT INTO inventory_logs (product_id, old_quantity, new_quantity, change_type, reason, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [productId, oldQuantity, newQuantity, 'adjustment', reason, req.user?.userId]
    );

    res.json({
      success: true,
      data: {
        ...product,
        quantity: newQuantity
      },
      message: `Stock adjusted by ${adjustment}. New quantity: ${newQuantity}`
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to adjust stock' });
  }
});

// GET /api/products/inventory/logs - get inventory change logs
router.get('/inventory/logs', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const { product_id, change_type, start_date, end_date, page = 1, limit = 50 } = req.query as any;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions: string[] = [];
    const params: any[] = [];

    if (product_id) {
      conditions.push('il.product_id = ?');
      params.push(parseInt(product_id));
    }
    if (change_type) {
      conditions.push('il.change_type = ?');
      params.push(change_type);
    }
    if (start_date) {
      conditions.push('il.created_at >= ?');
      params.push(start_date);
    }
    if (end_date) {
      conditions.push('il.created_at <= ?');
      params.push(end_date);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRows = await executeQuery(
      `SELECT COUNT(*) as total FROM inventory_logs il ${where}`,
      params
    ) as any[];
    const total = countRows[0].total;

    const rows = await executeQuery(
      `SELECT il.*, p.name as product_name, p.sku, u.first_name, u.last_name
       FROM inventory_logs il
       LEFT JOIN products p ON il.product_id = p.id
       LEFT JOIN users u ON il.created_by = u.id
       ${where}
       ORDER BY il.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    ) as any[];

    res.json({
      success: true,
      data: {
        data: rows,
        pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch inventory logs' });
  }
});

export default router;
