import express from 'express';
import { executeQuery, executeQuerySingle, executeInsert } from '../utils/database';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { ApiResponse, Product, PaginationResponse } from '../types';

const router = express.Router();

// GET /api/products - list with filters, search, pagination
router.get('/', async (req, res: express.Response<ApiResponse<PaginationResponse<Product>>>) => {
  try {
    const {
      q, category, min_price, max_price, featured,
      sort = 'created_at', order = 'desc',
      page = 1, limit = 12,
    } = req.query as any;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions: string[] = ["p.status = 'active'"];
    const params: any[] = [];

    if (q) {
      // Use FULLTEXT search if available, fallback to LIKE
      conditions.push('MATCH(p.name, p.description, p.short_description) AGAINST(? IN BOOLEAN MODE)');
      params.push(`${q}*`);
    }
    if (category) {
      conditions.push('c.slug = ?');
      params.push(category);
    }
    if (min_price) {
      conditions.push('p.price >= ?');
      params.push(parseFloat(min_price));
    }
    if (max_price) {
      conditions.push('p.price <= ?');
      params.push(parseFloat(max_price));
    }
    if (featured === 'true') {
      conditions.push('p.featured = TRUE');
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const allowedSorts: Record<string, string> = {
      name: 'p.name', price: 'p.price', created_at: 'p.created_at', rating: 'avg_rating',
    };
    const sortCol = allowedSorts[sort] || 'p.created_at';
    const sortDir = order === 'asc' ? 'ASC' : 'DESC';

    const countRows = await executeQuery(
      `SELECT COUNT(*) as total FROM products p LEFT JOIN categories c ON p.category_id = c.id ${where}`,
      params
    ) as any[];
    const total = countRows[0].total;

    const rows = await executeQuery(
      `SELECT p.*, c.name as category_name, c.slug as category_slug,
        COALESCE(AVG(r.rating), 0) as avg_rating, COUNT(r.id) as review_count
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN reviews r ON r.product_id = p.id AND r.status = 'approved'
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
      category: r.category_name ? { id: r.category_id, name: r.category_name, slug: r.category_slug } : null,
    }));

    res.json({
      success: true,
      data: {
        data: products,
        pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch products' });
  }
});

// GET /api/products/:slug
router.get('/:slug', async (req, res: express.Response<ApiResponse<Product>>) => {
  try {
    const row = await executeQuerySingle(
      `SELECT p.*, c.name as category_name, c.slug as category_slug,
        COALESCE(AVG(r.rating), 0) as avg_rating, COUNT(r.id) as review_count
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN reviews r ON r.product_id = p.id AND r.status = 'approved'
       WHERE p.slug = ? AND p.status = 'active'
       GROUP BY p.id`,
      [req.params.slug]
    ) as any;

    if (!row) return res.status(404).json({ success: false, error: 'Product not found' });

    const variants = await executeQuery('SELECT * FROM product_variants WHERE product_id = ?', [row.id]);

    const parseImages = (raw: any) => {
      try {
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [parsed];
      } catch { return raw ? [raw] : []; }
    };

    res.json({
      success: true,
      data: {
        ...row,
        images: parseImages(row.images),
        category: row.category_name ? { id: row.category_id, name: row.category_name, slug: row.category_slug } : null,
        variants,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch product' });
  }
});

// POST /api/products - admin only
router.post('/', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse<Product>>) => {
  try {
    const { name, slug, description, short_description, sku, price, compare_price, cost_price,
      track_inventory = true, quantity = 0, weight, dimensions, images, status = 'draft',
      featured = false, category_id } = req.body;

    if (!name || !slug || !sku || !price) {
      return res.status(400).json({ success: false, error: 'name, slug, sku, and price are required' });
    }

    const result = await executeInsert(
      `INSERT INTO products (name, slug, description, short_description, sku, price, compare_price,
        cost_price, track_inventory, quantity, weight, dimensions, images, status, featured, category_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, slug, description, short_description, sku, price, compare_price, cost_price,
        track_inventory, quantity, weight, dimensions, JSON.stringify(images || []),
        status, featured, category_id]
    );

    const product = await executeQuerySingle('SELECT * FROM products WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: product as Product });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, error: 'Product with this slug or SKU already exists' });
    }
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to create product' });
  }
});

// PUT /api/products/:id - admin only
router.put('/:id', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse<Product>>) => {
  try {
    const { name, slug, description, short_description, sku, price, compare_price, cost_price,
      track_inventory, quantity, weight, dimensions, images, status, featured, category_id } = req.body;

    await executeQuery(
      `UPDATE products SET name=?, slug=?, description=?, short_description=?, sku=?, price=?,
        compare_price=?, cost_price=?, track_inventory=?, quantity=?, weight=?, dimensions=?,
        images=?, status=?, featured=?, category_id=? WHERE id=?`,
      [name, slug, description, short_description, sku, price, compare_price, cost_price,
        track_inventory, quantity, weight, dimensions, JSON.stringify(images || []),
        status, featured, category_id, req.params.id]
    );

    const product = await executeQuerySingle('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) return res.status(404).json({ success: false, error: 'Product not found' });

    res.json({ success: true, data: product as Product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to update product' });
  }
});

// DELETE /api/products/:id - admin only
router.delete('/:id', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    await executeQuery("UPDATE products SET status = 'archived' WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: 'Product archived successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to delete product' });
  }
});

export default router;
