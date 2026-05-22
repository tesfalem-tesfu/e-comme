import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { executeQuery, executeQuerySingle } from '../utils/database';
import { validate, schemas } from '../utils/validation';
import { ApiResponse, AuthUser, User } from '../types';

const router = express.Router();

// Generate JWT token
const generateToken = (user: User): string => {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Register
router.post('/register', validate(schemas.register), async (req: express.Request, res: express.Response<ApiResponse<AuthUser>>) => {
  try {
    const { first_name, last_name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await executeQuerySingle(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists',
      });
    }

    // Hash password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Create user
    const result = await executeQuery(
      'INSERT INTO users (first_name, last_name, email, password_hash, phone) VALUES (?, ?, ?, ?, ?)',
      [first_name, last_name, email, password_hash, phone || null]
    );

    // Get created user
    const user = await executeQuerySingle(
      'SELECT id, first_name, last_name, email, phone, role, email_verified, created_at, updated_at FROM users WHERE id = ?',
      [(result as any).insertId]
    ) as User;

    // Generate token
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      data: {
        user,
        token
      }
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Registration failed',
    });
  }
});

// Login
router.post('/login', validate(schemas.login), async (req: express.Request, res: express.Response<ApiResponse<AuthUser>>) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await executeQuerySingle(
      'SELECT id, first_name, last_name, email, password_hash, phone, role, email_verified, created_at, updated_at FROM users WHERE email = ?',
      [email]
    ) as any;

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
    }

    // Remove password hash from user object
    const { password_hash: _, ...userWithoutPassword } = user;

    // Generate token
    const token = generateToken(userWithoutPassword);

    res.json({
      success: true,
      data: {
        user: userWithoutPassword,
        token
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed',
    });
  }
});

// Get current user (protected route)
router.get('/me', async (req: express.Request, res: express.Response<ApiResponse<User>>) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. No token provided.',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    const user = await executeQuerySingle(
      'SELECT id, first_name, last_name, email, phone, role, email_verified, created_at, updated_at FROM users WHERE id = ?',
      [decoded.userId]
    ) as User;

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found.',
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error: any) {
    console.error('Get user error:', error);
    res.status(401).json({
      success: false,
      error: 'Invalid token.',
    });
  }
});

export default router;
