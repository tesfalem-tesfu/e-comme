import express from 'express'
import { executeQuery, executeQuerySingle, executeInsert } from '../utils/database'
import { authenticate, AuthRequest } from '../middleware/auth'

const router = express.Router()

// GET /api/addresses
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const addresses = await executeQuery(
      'SELECT * FROM user_addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
      [req.user!.userId]
    )
    res.json({ success: true, data: addresses })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch addresses' })
  }
})

// POST /api/addresses
router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { label, first_name, last_name, address, apartment, city, state, zip_code, country, phone, is_default } = req.body
    if (!first_name || !last_name || !address || !city || !state || !zip_code) {
      return res.status(400).json({ success: false, error: 'Required fields missing' })
    }
    if (is_default) {
      await executeQuery('UPDATE user_addresses SET is_default = FALSE WHERE user_id = ?', [req.user!.userId])
    }
    const result = await executeInsert(
      'INSERT INTO user_addresses (user_id, label, first_name, last_name, address, apartment, city, state, zip_code, country, phone, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user!.userId, label || 'Home', first_name, last_name, address, apartment || null, city, state, zip_code, country || 'United States', phone || null, is_default ? 1 : 0]
    )
    const newAddr = await executeQuerySingle('SELECT * FROM user_addresses WHERE id = ?', [result.insertId])
    res.status(201).json({ success: true, data: newAddr })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create address' })
  }
})

// PUT /api/addresses/:id
router.put('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const { label, first_name, last_name, address, apartment, city, state, zip_code, country, phone, is_default } = req.body
    const existing = await executeQuerySingle('SELECT id FROM user_addresses WHERE id = ? AND user_id = ?', [req.params.id, req.user!.userId])
    if (!existing) return res.status(404).json({ success: false, error: 'Address not found' })
    if (is_default) {
      await executeQuery('UPDATE user_addresses SET is_default = FALSE WHERE user_id = ?', [req.user!.userId])
    }
    await executeQuery(
      'UPDATE user_addresses SET label=?, first_name=?, last_name=?, address=?, apartment=?, city=?, state=?, zip_code=?, country=?, phone=?, is_default=? WHERE id=?',
      [label, first_name, last_name, address, apartment || null, city, state, zip_code, country, phone || null, is_default ? 1 : 0, req.params.id]
    )
    const updated = await executeQuerySingle('SELECT * FROM user_addresses WHERE id = ?', [req.params.id])
    res.json({ success: true, data: updated })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update address' })
  }
})

// DELETE /api/addresses/:id
router.delete('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    await executeQuery('DELETE FROM user_addresses WHERE id = ? AND user_id = ?', [req.params.id, req.user!.userId])
    res.json({ success: true, message: 'Address deleted' })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete address' })
  }
})

export default router
