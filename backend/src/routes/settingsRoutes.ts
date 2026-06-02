import express from 'express';
import {
  getSettings,
  updateSettings,
  updateAdminProfile,
  getActivityLogs,
  getSystemHealth,
  backupDatabase,
  restoreDatabase,
} from '../controllers/settingsController';
import { protect, adminOnly } from '../middleware/authMiddleware';

const router = express.Router();

router.use(protect);
router.use(adminOnly);

router.route('/')
  .get(getSettings)
  .put(updateSettings);

router.put('/profile', updateAdminProfile);
router.get('/logs', getActivityLogs);
router.get('/health', getSystemHealth);
router.post('/backup', backupDatabase);
router.post('/restore', restoreDatabase);

export default router;
