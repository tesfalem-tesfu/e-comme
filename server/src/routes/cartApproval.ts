import express from 'express';
import { executeQuery, executeQuerySingle, executeInsert } from '../utils/database';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { ApiResponse } from '../types';

const router = express.Router();

// POST /api/cart/request - User adds product to cart (creates request)
router.post('/request', authenticate, async (req: AuthRequest, res) => {
  try {
    const { product_id, variant_id, quantity = 1 } = req.body;
    const user_id = req.user?.userId;

    if (!user_id) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    // Check if product exists and has sufficient stock
    const product = await executeQuerySingle(
      'SELECT * FROM products WHERE id = ? AND status = "active"',
      [product_id]
    );

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    if ((product as any).quantity < quantity) {
      return res.status(400).json({ success: false, error: 'Insufficient stock' });
    }

    // Create cart request
    const result = await executeInsert(
      'INSERT INTO cart_requests (user_id, product_id, variant_id, quantity) VALUES (?, ?, ?, ?)',
      [user_id, product_id, variant_id, quantity]
    );

    // Create admin notification
    await executeInsert(
      'INSERT INTO admin_notifications (type, title, message, related_id) VALUES (?, ?, ?, ?)',
      [
        'cart_request',
        'New Cart Request',
        `User requested ${(product as any).name} (Quantity: ${quantity})`,
        result.insertId
      ]
    );

    // Get product details for response
    const productDetails = await executeQuerySingle(
      'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
      [product_id]
    );

    res.status(201).json({
      success: true,
      data: {
        request_id: result.insertId,
        product: productDetails,
        quantity,
        status: 'pending',
        message: 'Cart request submitted. Waiting for admin approval.'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to create cart request' });
  }
});

// GET /api/cart/requests - Admin gets all cart requests
router.get('/requests', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query as any;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions: string[] = [];
    const params: any[] = [];
    
    if (status) {
      conditions.push('cr.status = ?');
      params.push(status);
    }
    
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    
    const countRows = await executeQuery(
      `SELECT COUNT(*) as total FROM cart_requests cr ${where}`,
      params
    ) as any[];
    const total = countRows[0].total;
    
    const rows = await executeQuery(
      `SELECT cr.*, p.name as product_name, p.price, p.images,
        u.first_name, u.last_name, u.email,
        c.name as category_name
       FROM cart_requests cr
       LEFT JOIN products p ON cr.product_id = p.id
       LEFT JOIN users u ON cr.user_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       ${where}
       ORDER BY cr.created_at DESC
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
    res.status(500).json({ success: false, error: 'Failed to fetch cart requests' });
  }
});

// PUT /api/cart/requests/:id/approve - Admin approves cart request
router.put('/requests/:id/approve', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const request_id = req.params.id;
    const { admin_notes } = req.body;
    
    const request = await executeQuerySingle(
      'SELECT cr.*, p.*, u.email, u.first_name, u.last_name FROM cart_requests cr LEFT JOIN products p ON cr.product_id = p.id LEFT JOIN users u ON cr.user_id = u.id WHERE cr.id = ? AND cr.status = "pending"',
      [request_id]
    );
    
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found or already processed' });
    }
    
    // Update request status
    await executeQuery(
      'UPDATE cart_requests SET status = "approved", admin_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [admin_notes, request_id]
    );
    
    // Create order confirmation
    const confirmation_token = Math.random().toString(36).substr(2, 32) + Date.now();
    
    const orderDetails = {
      product: {
        id: (request as any).product_id,
        name: (request as any).name,
        price: (request as any).price,
        images: JSON.parse((request as any).images || '[]')
      },
      quantity: (request as any).quantity,
      total_amount: (request as any).price * (request as any).quantity,
      approved_by: req.user?.userId
    };
    
    await executeInsert(
      'INSERT INTO order_confirmations (cart_request_id, user_id, confirmation_token, order_details) VALUES (?, ?, ?, ?)',
      [(request as any).user_id, (request as any).user_id, confirmation_token, JSON.stringify(orderDetails)]
    );
    
    // Create user notification
    await executeInsert(
      'INSERT INTO user_notifications (user_id, type, title, message, related_id) VALUES (?, ?, ?, ?, ?)',
      [
        (request as any).user_id,
        'cart_approved',
        'Cart Request Approved',
        `Your request for ${(request as any).name} has been approved. Please confirm your purchase.`,
        request_id
      ]
    );
    
    res.json({
      success: true,
      message: 'Cart request approved successfully. User has been notified.',
      data: {
        confirmation_token,
        user_email: (request as any).email
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to approve cart request' });
  }
});

// PUT /api/cart/requests/:id/reject - Admin rejects cart request
router.put('/requests/:id/reject', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const request_id = req.params.id;
    const { admin_notes } = req.body;
    
    const request = await executeQuerySingle(
      'SELECT cr.*, p.name, u.email FROM cart_requests cr LEFT JOIN products p ON cr.product_id = p.id LEFT JOIN users u ON cr.user_id = u.id WHERE cr.id = ? AND cr.status = "pending"',
      [request_id]
    );
    
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found or already processed' });
    }
    
    // Update request status
    await executeQuery(
      'UPDATE cart_requests SET status = "rejected", admin_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [admin_notes, request_id]
    );
    
    // Create user notification
    await executeInsert(
      'INSERT INTO user_notifications (user_id, type, title, message, related_id) VALUES (?, ?, ?, ?, ?)',
      [
        (request as any).user_id,
        'cart_rejected',
        'Cart Request Rejected',
        `Your request for ${(request as any).name} was rejected. ${admin_notes ? `Reason: ${admin_notes}` : 'Please contact support for more information.'}`,
        request_id
      ]
    );
    
    res.json({
      success: true,
      message: 'Cart request rejected successfully. User has been notified.'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to reject cart request' });
  }
});

// GET /api/cart/confirmations/:token - User gets confirmation details
router.get('/confirmations/:token', async (req, res) => {
  try {
    const token = req.params.token;
    
    const confirmation = await executeQuerySingle(
      `SELECT oc.*, u.first_name, u.last_name, u.email
       FROM order_confirmations oc
       LEFT JOIN users u ON oc.user_id = u.id
       WHERE oc.confirmation_token = ? AND oc.status = "pending" AND oc.expires_at > NOW()`,
      [token]
    );
    
    if (!confirmation) {
      return res.status(404).json({ success: false, error: 'Invalid or expired confirmation token' });
    }
    
    res.json({
      success: true,
      data: {
        ...confirmation,
        order_details: JSON.parse((confirmation as any).order_details)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch confirmation details' });
  }
});

// POST /api/cart/confirmations/:token/confirm - User confirms purchase
router.post('/confirmations/:token/confirm', authenticate, async (req: AuthRequest, res) => {
  try {
    const token = req.params.token;
    const user_id = req.user?.userId;
    
    const confirmation = await executeQuerySingle(
      'SELECT * FROM order_confirmations WHERE confirmation_token = ? AND user_id = ? AND status = "pending" AND expires_at > NOW()',
      [token, user_id]
    );
    
    if (!confirmation) {
      return res.status(404).json({ success: false, error: 'Invalid or expired confirmation token' });
    }
    
    const orderDetails = JSON.parse((confirmation as any).order_details);
    
    // Create the actual order
    const orderNumber = 'ORD' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
    
    const orderResult = await executeInsert(
      `INSERT INTO orders (order_number, user_id, status, subtotal, total_amount, payment_status, billing_address, shipping_address)
       VALUES (?, ?, 'confirmed', ?, ?, 'pending', '{}', '{}')`,
      [orderNumber, user_id, orderDetails.total_amount, orderDetails.total_amount]
    );
    
    // Create order item
    await executeInsert(
      'INSERT INTO order_items (order_id, product_id, quantity, price, total, product_snapshot) VALUES (?, ?, ?, ?, ?, ?)',
      [
        orderResult.insertId,
        orderDetails.product.id,
        orderDetails.quantity,
        orderDetails.product.price,
        orderDetails.total_amount,
        JSON.stringify(orderDetails.product)
      ]
    );
    
    // Update confirmation status
    await executeQuery(
      'UPDATE order_confirmations SET status = "confirmed", confirmed_at = CURRENT_TIMESTAMP WHERE id = ?',
      [(confirmation as any).id]
    );
    
    // Update cart request status
    await executeQuery(
      'UPDATE cart_requests SET status = "confirmed" WHERE id = ?',
      [(confirmation as any).cart_request_id]
    );
    
    // Update product inventory
    await executeQuery(
      'UPDATE products SET quantity = quantity - ? WHERE id = ?',
      [orderDetails.quantity, orderDetails.product.id]
    );
    
    // Create user notification
    await executeInsert(
      'INSERT INTO user_notifications (user_id, type, title, message, related_id) VALUES (?, ?, ?, ?, ?)',
      [
        user_id,
        'order_confirmed',
        'Order Confirmed',
        `Your order ${orderNumber} has been confirmed and is being processed.`,
        orderResult.insertId
      ]
    );
    
    // Create admin notification
    await executeInsert(
      'INSERT INTO admin_notifications (type, title, message, related_id) VALUES (?, ?, ?, ?)',
      [
        'new_order',
        'New Order Confirmed',
        `Order ${orderNumber} has been confirmed by user.`,
        orderResult.insertId
      ]
    );
    
    res.json({
      success: true,
      message: 'Order confirmed successfully!',
      data: {
        order_id: orderResult.insertId,
        order_number: orderNumber,
        total_amount: orderDetails.total_amount
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to confirm order' });
  }
});

// GET /api/notifications/admin - Admin gets notifications
router.get('/notifications/admin', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const { unread_only = false, limit = 50 } = req.query as any;
    
    const conditions = unread_only === 'true' ? 'WHERE is_read = FALSE' : '';
    
    const rows = await executeQuery(
      `SELECT * FROM admin_notifications ${conditions} ORDER BY created_at DESC LIMIT ?`,
      [parseInt(limit)]
    ) as any[];
    
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch notifications' });
  }
});

// GET /api/notifications/user - User gets notifications
router.get('/notifications/user', authenticate, async (req: AuthRequest, res) => {
  try {
    const { unread_only = false, limit = 50 } = req.query as any;
    const user_id = req.user?.userId;
    
    const conditions = unread_only === 'true' ? 'WHERE is_read = FALSE' : '';
    
    const rows = await executeQuery(
      `SELECT * FROM user_notifications WHERE user_id = ? ${conditions} ORDER BY created_at DESC LIMIT ?`,
      [user_id, parseInt(limit)]
    ) as any[];
    
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch notifications' });
  }
});

// PUT /api/notifications/:id/read - Mark notification as read
router.put('/notifications/:id/read', authenticate, async (req: AuthRequest, res) => {
  try {
    await executeQuery(
      'UPDATE admin_notifications SET is_read = TRUE WHERE id = ?',
      [req.params.id]
    );
    
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to update notification' });
  }
});

export default router;
