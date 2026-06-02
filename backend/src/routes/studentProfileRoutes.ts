import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { protect } from '../middleware/authMiddleware';
import {
  updateStudentProfile,
  updateStudentSettings,
  upgradePlan,
  submitSupportRequest,
} from '../controllers/studentProfileController';

const router = express.Router();

// Ensure uploads folder exists dynamically
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req: any, file: any, cb: any) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only image uploads are permitted!'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB Limit
});

// Protected student routes
router.put('/profile', protect, upload.single('profileImage'), updateStudentProfile);
router.put('/settings', protect, updateStudentSettings);
router.post('/upgrade', protect, upgradePlan);
router.post('/support', protect, submitSupportRequest);

export default router;
