import express from 'express';
import { registerUser, loginUser, getMe } from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';
import { rateLimiter } from '../middleware/rateLimiter';

const router = express.Router();

router.post('/register', rateLimiter(15, 15 * 60 * 1000), registerUser); // Max 15 registrations per 15m
router.post('/login', rateLimiter(30, 15 * 60 * 1000), loginUser);       // Max 30 logins per 15m
router.get('/me', protect, getMe);

export default router;
