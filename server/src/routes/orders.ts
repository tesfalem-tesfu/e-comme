import express from 'express';
import { executeQuery, executeQuerySingle, executeInsert, beginTransaction, commitTransaction, rollbackTransaction } from '../utils/database';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { ApiResponse, Order } from '../types';
import { sendOrderConfirmation } from '../services/email';

const router = express.Router();

const generateOrderNumber = () => `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

// GET /api/orders - get own orders (or all for admin)
router.get('/', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse<Order[]>>) => {
  try {
    const { page = 1, limit = 10 } = req.query as any;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const isAdmin = req.user!.role === 'admin';

    const orders = await executeQuery(
      `SELECT o.*, u.first_name, u.last_name, u.email
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       ${isAdmin ? '' : 'WHERE o.user_id = ?'}
       ORDER BY o.created_at DESC LIMIT ? OFFSET ?`,
      isAdmin ? [parseInt(limit), offset] : [req.user!.userId, parseInt(limit), offset]
    ) as any[];

    const result = orders.map(o => ({
      ...o,
      billing_address: typeof o.billing_address === 'string' ? JSON.parse(o.billing_address) : o.billing_address,
      shipping_address: typeof o.shipping_address === 'string' ? JSON.parse(o.shipping_address) : o.shipping_address,
    }));

    res.json({ success: true, data: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch orders' });
  }
});

// GET /api/orders/:id
router.get('/:id', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse<Order>>) => {
  try {
    const isAdmin = req.user!.role === 'admin';
    const order = await executeQuerySingle(
      `SELECT o.*, u.first_name, u.last_name, u.email FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.id = ? ${isAdmin ? '' : 'AND o.user_id = ?'}`,
      isAdmin ? [req.params.id] : [req.params.id, req.user!.userId]
    ) as any;

    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });

    const items = await executeQuery(
      `SELECT oi.*, p.name as product_name, p.slug as product_slug
       FROM order_items oi
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [order.id]
    ) as any[];

    res.json({
      success: true,
      data: {
        ...order,
        billing_address: typeof order.billing_address === 'string' ? JSON.parse(order.billing_address) : order.billing_address,
        shipping_address: typeof order.shipping_address === 'string' ? JSON.parse(order.shipping_address) : order.shipping_address,
        items: items.map(i => ({ ...i, product_snapshot: typeof i.product_snapshot === 'string' ? JSON.parse(i.product_snapshot) : i.product_snapshot })),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch order' });
  }
});

// POST /api/orders - create order
router.post('/', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse<Order>>) => {
  const conn = await beginTransaction();
  try {
    const { items, billing_address, shipping_address, payment_method, notes, coupon_code } = req.body;

    if (!items?.length || !billing_address || !shipping_address) {
      await rollbackTransaction(conn);
      return res.status(400).json({ success: false, error: 'items, billing_address, and shipping_address are required' });
    }

    // Validate and price items from DB
    let subtotal = 0;
    const orderItems: any[] = [];

    for (const item of items) {
      const product = await executeQuerySingle(
        'SELECT id, name, slug, price, quantity, track_inventory FROM products WHERE id = ? AND status = "active"',
        [item.product_id]
      ) as any;

      if (!product) {
        await rollbackTransaction(conn);
        return res.status(400).json({ success: false, error: `Product ${item.product_id} not found` });
      }
      if (product.track_inventory && product.quantity < item.quantity) {
        await rollbackTransaction(conn);
        return res.status(400).json({ success: false, error: `Insufficient stock for ${product.name}` });
      }

      const lineTotal = product.price * item.quantity;
      subtotal += lineTotal;
      orderItems.push({ ...item, price: product.price, total: lineTotal, product });
    }

    const tax_amount = parseFloat((subtotal * 0.1).toFixed(2));
    const shipping_amount = subtotal >= 50 ? 0 : 9.99;
    const discount_amount = 0; // coupon logic can be added here
    const total_amount = parseFloat((subtotal + tax_amount + shipping_amount - discount_amount).toFixed(2));

    const result = await executeInsert(
      `INSERT INTO orders (order_number, user_id, subtotal, tax_amount, shipping_amount, discount_amount,
        total_amount, payment_method, billing_address, shipping_address, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [generateOrderNumber(), req.user!.userId, subtotal, tax_amount, shipping_amount, discount_amount,
        total_amount, payment_method, JSON.stringify(billing_address), JSON.stringify(shipping_address), notes]
    );

    const orderId = result.insertId;

    for (const item of orderItems) {
      await conn.execute(
        'INSERT INTO order_items (order_id, product_id, variant_id, quantity, price, total, product_snapshot) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [orderId, item.product_id, item.variant_id || null, item.quantity, item.price, item.total,
          JSON.stringify({ name: item.product.name, slug: item.product.slug, price: item.price })]
      );
      if (item.product.track_inventory) {
        await conn.execute('UPDATE products SET quantity = quantity - ? WHERE id = ?', [item.quantity, item.product_id]);
      }
    }

    // Clear user cart
    await conn.execute('DELETE FROM cart WHERE user_id = ?', [req.user!.userId]);

    await commitTransaction(conn);

    const order = await executeQuerySingle('SELECT * FROM orders WHERE id = ?', [orderId]) as any;

    // Send confirmation email (non-blocking)
    try {
      const userRow = await executeQuerySingle('SELECT email FROM users WHERE id = ?', [req.user!.userId]) as any;
      if (userRow?.email) {
        const itemsForEmail = orderItems.map(i => ({
          product_name: i.product.name,
          quantity: i.quantity,
          price: i.price,
          total: i.total,
        }));
        sendOrderConfirmation(userRow.email, order, itemsForEmail).catch(console.error);
      }
    } catch (emailErr) {
      console.error('Email send failed (non-critical):', emailErr);
    }

    res.status(201).json({ success: true, data: order as Order });
  } catch (error) {
    await rollbackTransaction(conn);
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to create order' });
  }
});

// PUT /api/orders/:id/status - admin only
router.put('/:id/status', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    await executeQuery('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Order status updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to update order status' });
  }
});

export default router;
