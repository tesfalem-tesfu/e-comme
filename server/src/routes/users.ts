import express from 'express';
import bcrypt from 'bcryptjs';
import { executeQuery, executeQuerySingle } from '../utils/database';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { ApiResponse, User } from '../types';

const router = express.Router();

// GET /api/users/profile - get own profile
router.get('/profile', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse<User>>) => {
  try {
    const user = await executeQuerySingle(
      'SELECT id, first_name, last_name, email, phone, role, email_verified, created_at, updated_at FROM users WHERE id = ?',
      [req.user!.userId]
    ) as User;

    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    res.json({ success: true, data: user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch profile' });
  }
});

// PUT /api/users/profile - update own profile
router.put('/profile', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse<User>>) => {
  try {
    const { first_name, last_name, phone } = req.body;

    await executeQuery(
      'UPDATE users SET first_name=?, last_name=?, phone=? WHERE id=?',
      [first_name, last_name, phone, req.user!.userId]
    );

    const user = await executeQuerySingle(
      'SELECT id, first_name, last_name, email, phone, role, email_verified, created_at, updated_at FROM users WHERE id = ?',
      [req.user!.userId]
    ) as User;

    res.json({ success: true, data: user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to update profile' });
  }
});

// PUT /api/users/password - change password
router.put('/password', authenticate, async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({ success: false, error: 'current_password and new_password are required' });
    }
    if (new_password.length < 6) {
      return res.status(400).json({ success: false, error: 'New password must be at least 6 characters' });
    }

    const user = await executeQuerySingle('SELECT password_hash FROM users WHERE id = ?', [req.user!.userId]) as any;
    const valid = await bcrypt.compare(current_password, user.password_hash);

    if (!valid) return res.status(400).json({ success: false, error: 'Current password is incorrect' });

    const hash = await bcrypt.hash(new_password, 12);
    await executeQuery('UPDATE users SET password_hash = ? WHERE id = ?', [hash, req.user!.userId]);

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to update password' });
  }
});

// GET /api/users - admin only
router.get('/', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse<User[]>>) => {
  try {
    const { page = 1, limit = 20 } = req.query as any;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const users = await executeQuery(
      'SELECT id, first_name, last_name, email, phone, role, email_verified, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [parseInt(limit), offset]
    ) as User[];

    res.json({ success: true, data: users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch users' });
  }
});

// PUT /api/users/:id/role - admin only
router.put('/:id/role', authenticate, authorize('admin'), async (req: AuthRequest, res: express.Response<ApiResponse>) => {
  try {
    const { role } = req.body;
    if (!['customer', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Invalid role' });
    }

    await executeQuery('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
    res.json({ success: true, message: 'User role updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to update role' });
  }
});

export default router;
