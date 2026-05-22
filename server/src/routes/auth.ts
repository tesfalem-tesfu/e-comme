import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import rateLimit from 'express-rate-limit'
import { executeQuerySingle, executeInsert, executeQuery } from '../utils/database'
import { validate, schemas } from '../utils/validation'
import { ApiResponse, AuthUser, User } from '../types'
import { sendPasswordReset } from '../services/email'

const router = express.Router()

// ── Rate limiter for login (20. Rate Limiting on Auth) ────────────────────────
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                   // 10 attempts per window
  message: { success: false, error: 'Too many login attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip + ':' + (req.body?.email || ''),
})

const generateToken = (user: User): string =>
  jwt.sign({ userId: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET!, { expiresIn: '7d' })

// ── Register ──────────────────────────────────────────────────────────────────
router.post('/register', validate(schemas.register), async (req, res: express.Response<ApiResponse<AuthUser>>) => {
  try {
    const { first_name, last_name, email, password, phone } = req.body
    const existing = await executeQuerySingle('SELECT id FROM users WHERE email = ?', [email])
    if (existing) return res.status(400).json({ success: false, error: 'User with this email already exists' })

    const password_hash = await bcrypt.hash(password, 12)
    const result = await executeInsert(
      'INSERT INTO users (first_name, last_name, email, password_hash, phone) VALUES (?, ?, ?, ?, ?)',
      [first_name, last_name, email, password_hash, phone || null]
    )
    const user = await executeQuerySingle(
      'SELECT id, first_name, last_name, email, phone, role, email_verified, created_at, updated_at FROM users WHERE id = ?',
      [result.insertId]
    ) as User

    res.status(201).json({ success: true, data: { user, token: generateToken(user) } })
  } catch (error) {
    console.error('Registration error:', error)
    res.status(500).json({ success: false, error: 'Registration failed' })
  }
})

// ── Login (with rate limiting) ────────────────────────────────────────────────
router.post('/login', loginLimiter, validate(schemas.login), async (req, res: express.Response<ApiResponse<AuthUser>>) => {
  try {
    const { email, password } = req.body
    const user = await executeQuerySingle(
      'SELECT id, first_name, last_name, email, password_hash, phone, role, email_verified, created_at, updated_at FROM users WHERE email = ?',
      [email]
    ) as any

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' })
    }

    const { password_hash: _, ...userWithoutPassword } = user
    res.json({ success: true, data: { user: userWithoutPassword, token: generateToken(userWithoutPassword) } })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ success: false, error: 'Login failed' })
  }
})

// ── Get current user ──────────────────────────────────────────────────────────
router.get('/me', async (req, res: express.Response<ApiResponse<User>>) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '')
    if (!token) return res.status(401).json({ success: false, error: 'No token provided' })

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
    const user = await executeQuerySingle(
      'SELECT id, first_name, last_name, email, phone, role, email_verified, created_at, updated_at FROM users WHERE id = ?',
      [decoded.userId]
    ) as User

    if (!user) return res.status(401).json({ success: false, error: 'User not found' })
    res.json({ success: true, data: user })
  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid token' })
  }
})

// ── Forgot Password ───────────────────────────────────────────────────────────
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body
    if (!email) return res.status(400).json({ success: false, error: 'Email is required' })

    const user = await executeQuerySingle(
      'SELECT id, first_name, email FROM users WHERE email = ?', [email]
    ) as any

    // Always return success to prevent email enumeration
    if (!user) return res.json({ success: true, message: 'If that email exists, a reset link has been sent.' })

    const token = crypto.randomBytes(32).toString('hex')
    const expires = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    await executeQuery(
      'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?',
      [token, expires, user.id]
    )

    await sendPasswordReset(user.email, token, user.first_name)
    res.json({ success: true, message: 'If that email exists, a reset link has been sent.' })
  } catch (error) {
    console.error('Forgot password error:', error)
    res.status(500).json({ success: false, error: 'Failed to process request' })
  }
})

// ── Reset Password ────────────────────────────────────────────────────────────
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body
    if (!token || !password) return res.status(400).json({ success: false, error: 'Token and password are required' })
    if (password.length < 6) return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' })

    const user = await executeQuerySingle(
      'SELECT id FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
      [token]
    ) as any

    if (!user) return res.status(400).json({ success: false, error: 'Invalid or expired reset token' })

    const password_hash = await bcrypt.hash(password, 12)
    await executeQuery(
      'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?',
      [password_hash, user.id]
    )

    res.json({ success: true, message: 'Password reset successfully. You can now log in.' })
  } catch (error) {
    console.error('Reset password error:', error)
    res.status(500).json({ success: false, error: 'Failed to reset password' })
  }
})

export default router
