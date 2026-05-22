import express from 'express';
import { executeQuery, executeQuerySingle, executeInsert } from '../utils/database';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { ApiResponse, Category } from '../types';

const router = express.Router();

// GET /api/categories
router.get('/', async (req, res: express.Response<ApiResponse<Category[]>>) => {
  try {
    const rows = await executeQuery(
      `SELECT c.*, COUNT(p.id) as product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.status = 'active'
       WHERE c.is_active = TRUE
       GROUP BY c.id
       ORDER BY c.sort_order ASC, c.name ASC`
    ) as Category[];

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch categories' });
  }
});

// GET /api/categories/:slug
router.get('/:slug', async (req, res: express.Response<ApiResponse<Category>>) => {
  try {
    const category = await executeQuerySingle(
      'SELECT * FROM categories WHERE slug = ? AND is_active = TRUE',
      [req.params.slug]
    ) as Category;

    if (!category) return res.status(404).json({ success: false, error: 'Category not found' });

    res.json({ success: true, data: category });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch category' });
  }
});

// POST /api/categories - admin only
router.post('/', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse<Category>>) => {
  try {
    const { name, slug, description, image_url, parent_id, sort_order = 0 } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ success: false, error: 'name and slug are required' });
    }

    const result = await executeInsert(
      'INSERT INTO categories (name, slug, description, image_url, parent_id, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
      [name, slug, description, image_url, parent_id || null, sort_order]
    );

    const category = await executeQuerySingle('SELECT * FROM categories WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: category as Category });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, error: 'Category with this slug already exists' });
    }
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to create category' });
  }
});

// PUT /api/categories/:id - admin only
router.put('/:id', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse<Category>>) => {
  try {
    const { name, slug, description, image_url, parent_id, sort_order, is_active } = req.body;

    await executeQuery(
      'UPDATE categories SET name=?, slug=?, description=?, image_url=?, parent_id=?, sort_order=?, is_active=? WHERE id=?',
      [name, slug, description, image_url, parent_id || null, sort_order, is_active, req.params.id]
    );

    const category = await executeQuerySingle('SELECT * FROM categories WHERE id = ?', [req.params.id]);
    if (!category) return res.status(404).json({ success: false, error: 'Category not found' });

    res.json({ success: true, data: category as Category });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to update category' });
  }
});

// DELETE /api/categories/:id - admin only
router.delete('/:id', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    await executeQuery('UPDATE categories SET is_active = FALSE WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Category deactivated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to delete category' });
  }
});

export default router;
