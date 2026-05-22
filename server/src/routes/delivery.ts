import express from 'express';
import { executeQuery, executeQuerySingle, executeInsert } from '../utils/database';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { ApiResponse } from '../types';

const router = express.Router();

// GET /api/delivery/methods - get available delivery methods
router.get('/methods', async (req, res) => {
  try {
    const rows = await executeQuery(
      'SELECT * FROM delivery_methods WHERE is_active = TRUE ORDER BY sort_order, cost'
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch delivery methods' });
  }
});

// GET /api/delivery/zones - get delivery zones
router.get('/zones', async (req, res) => {
  try {
    const { postal_code } = req.query;
    
    let query = 'SELECT * FROM delivery_zones WHERE is_active = TRUE';
    let params: any[] = [];
    
    if (postal_code) {
      query += ' AND JSON_CONTAINS(postal_codes, ?)';
      params.push(JSON.stringify(postal_code));
    }
    
    const rows = await executeQuery(query, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch delivery zones' });
  }
});

// GET /api/delivery/calculate-cost - calculate delivery cost
router.post('/calculate-cost', async (req, res) => {
  try {
    const { postal_code, delivery_method_id, cart_total = 0 } = req.body;
    
    // Find delivery zone
    const zone = await executeQuerySingle(
      'SELECT * FROM delivery_zones WHERE JSON_CONTAINS(postal_codes, ?) AND is_active = TRUE',
      [JSON.stringify(postal_code)]
    );
    
    if (!zone) {
      return res.status(400).json({ success: false, error: 'Delivery not available for this postal code' });
    }
    
    // Get delivery method
    const method = await executeQuerySingle(
      'SELECT * FROM delivery_methods WHERE id = ? AND is_active = TRUE',
      [delivery_method_id]
    );
    
    if (!method) {
      return res.status(400).json({ success: false, error: 'Invalid delivery method' });
    }
    
    // Calculate cost
    let deliveryCost = (method as any).cost;
    if (cart_total >= (zone as any).free_delivery_threshold) {
      deliveryCost = 0;
    }
    
    res.json({
      success: true,
      data: {
        delivery_cost: deliveryCost,
        estimated_days: {
          min: (method as any).estimated_days_min,
          max: (method as any).estimated_days_max
        },
        zone: zone,
        method: method
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to calculate delivery cost' });
  }
});

// GET /api/delivery/shipments - admin: get all shipments
router.get('/shipments', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const { status, courier_id, page = 1, limit = 50 } = req.query as any;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions: string[] = [];
    const params: any[] = [];
    
    if (status) {
      conditions.push('s.status = ?');
      params.push(status);
    }
    if (courier_id) {
      conditions.push('s.courier_id = ?');
      params.push(parseInt(courier_id));
    }
    
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    
    const countRows = await executeQuery(
      `SELECT COUNT(*) as total FROM shipments s ${where}`,
      params
    ) as any[];
    const total = countRows[0].total;
    
    const rows = await executeQuery(
      `SELECT s.*, o.order_number, dm.name as delivery_method_name, 
        c.name as courier_name, dp.first_name, dp.last_name
       FROM shipments s
       LEFT JOIN orders o ON s.order_id = o.id
       LEFT JOIN delivery_methods dm ON s.delivery_method_id = dm.id
       LEFT JOIN couriers c ON s.courier_id = c.id
       LEFT JOIN delivery_personnel dp ON s.delivery_personnel_id = dp.id
       ${where}
       ORDER BY s.created_at DESC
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
    res.status(500).json({ success: false, error: 'Failed to fetch shipments' });
  }
});

// GET /api/delivery/shipments/:tracking_number - track shipment
router.get('/shipments/:tracking_number', async (req, res) => {
  try {
    const tracking_number = req.params.tracking_number;
    
    const shipment = await executeQuerySingle(
      `SELECT s.*, o.order_number, o.user_id, dm.name as delivery_method_name,
        c.name as courier_name, dp.first_name, dp.last_name, dp.phone as driver_phone
       FROM shipments s
       LEFT JOIN orders o ON s.order_id = o.id
       LEFT JOIN delivery_methods dm ON s.delivery_method_id = dm.id
       LEFT JOIN couriers c ON s.courier_id = c.id
       LEFT JOIN delivery_personnel dp ON s.delivery_personnel_id = dp.id
       WHERE s.tracking_number = ?`,
      [tracking_number]
    );
    
    if (!shipment) {
      return res.status(404).json({ success: false, error: 'Shipment not found' });
    }
    
    // Get tracking events
    const events = await executeQuery(
      `SELECT * FROM delivery_tracking_events 
       WHERE shipment_id = ? 
       ORDER BY timestamp DESC`,
      [(shipment as any).id]
    );
    
    res.json({
      success: true,
      data: {
        ...shipment,
        tracking_events: events
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to track shipment' });
  }
});

// POST /api/delivery/shipments - create shipment from order
router.post('/shipments', authenticate, async (req: AuthRequest, res) => {
  try {
    const { order_id, delivery_method_id, pickup_address, delivery_address, special_instructions } = req.body;
    
    // Verify order belongs to user or user is admin
    const order = await executeQuerySingle(
      'SELECT * FROM orders WHERE id = ?',
      [order_id]
    );
    
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    
    const user_id = req.user?.userId;
    if (req.user?.role !== 'admin' && (order as any).user_id !== user_id) {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }
    
    // Generate tracking number
    const tracking_number = 'TRK' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
    
    // Create shipment
    const result = await executeInsert(
      `INSERT INTO shipments (order_id, tracking_number, delivery_method_id, 
        pickup_address, delivery_address, special_instructions, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [order_id, tracking_number, delivery_method_id, 
       JSON.stringify(pickup_address), JSON.stringify(delivery_address), special_instructions]
    );
    
    // Create initial tracking event
    await executeInsert(
      'INSERT INTO delivery_tracking_events (shipment_id, event_type, description, created_by) VALUES (?, ?, ?, ?)',
      [result.insertId, 'created', 'Shipment created', 'system']
    );
    
    // Update order with delivery method
    await executeQuery(
      'UPDATE orders SET delivery_method_id = ? WHERE id = ?',
      [delivery_method_id, order_id]
    );
    
    const shipment = await executeQuerySingle('SELECT * FROM shipments WHERE id = ?', [result.insertId]);
    
    res.status(201).json({
      success: true,
      data: shipment,
      message: 'Shipment created successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to create shipment' });
  }
});

// PUT /api/delivery/shipments/:id/status - update shipment status
router.put('/shipments/:id/status', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const { status, location, description, lat, lng } = req.body;
    const shipment_id = req.params.id;
    
    const shipment = await executeQuerySingle('SELECT * FROM shipments WHERE id = ?', [shipment_id]);
    if (!shipment) {
      return res.status(404).json({ success: false, error: 'Shipment not found' });
    }
    
    // Update shipment status
    await executeQuery(
      'UPDATE shipments SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, shipment_id]
    );
    
    // Add tracking event
    await executeInsert(
      'INSERT INTO delivery_tracking_events (shipment_id, event_type, location, description, lat, lng, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [shipment_id, status, location, description || `Status updated to ${status}`, lat, lng, req.user?.userId]
    );
    
    // Update actual delivery date if delivered
    if (status === 'delivered') {
      await executeQuery(
        'UPDATE shipments SET actual_delivery_date = CURRENT_TIMESTAMP WHERE id = ?',
        [shipment_id]
      );
      
      // Update order status
      await executeQuery(
        'UPDATE orders SET status = ?, actual_delivery_date = CURRENT_TIMESTAMP WHERE id = ?',
        ['delivered', (shipment as any).order_id]
      );
    }
    
    res.json({
      success: true,
      message: `Shipment status updated to ${status}`
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to update shipment status' });
  }
});

// GET /api/delivery/personnel - get delivery personnel
router.get('/personnel', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const { courier_id, is_active, page = 1, limit = 50 } = req.query as any;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions: string[] = [];
    const params: any[] = [];
    
    if (courier_id) {
      conditions.push('dp.courier_id = ?');
      params.push(parseInt(courier_id));
    }
    if (is_active !== undefined) {
      conditions.push('dp.is_active = ?');
      params.push(is_active === 'true');
    }
    
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    
    const countRows = await executeQuery(
      `SELECT COUNT(*) as total FROM delivery_personnel dp ${where}`,
      params
    ) as any[];
    const total = countRows[0].total;
    
    const rows = await executeQuery(
      `SELECT dp.*, c.name as courier_name, u.email
       FROM delivery_personnel dp
       LEFT JOIN couriers c ON dp.courier_id = c.id
       LEFT JOIN users u ON dp.user_id = u.id
       ${where}
       ORDER BY dp.created_at DESC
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
    res.status(500).json({ success: false, error: 'Failed to fetch delivery personnel' });
  }
});

export default router;
