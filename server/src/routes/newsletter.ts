import express from 'express'
import { executeQuery, executeInsert } from '../utils/database'

const router = express.Router()

// Auto-create table on startup
executeQuery(`
  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`).catch(err => console.error('Newsletter table init error:', err))

// POST /api/newsletter/subscribe
router.post('/subscribe', async (req, res) => {
  try {
    const { email } = req.body
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Valid email is required' })
    }

    const existing = await executeQuery(
      'SELECT id FROM newsletter_subscribers WHERE email = ?',
      [email]
    ) as any[]

    if (existing.length > 0) {
      return res.status(409).json({ success: false, error: 'Already subscribed' })
    }

    await executeInsert(
      'INSERT INTO newsletter_subscribers (email) VALUES (?)',
      [email]
    )

    res.json({ success: true, message: 'Subscribed successfully!' })
  } catch (error) {
    console.error('Newsletter subscribe error:', error)
    res.status(500).json({ success: false, error: 'Failed to subscribe' })
  }
})

export default router
