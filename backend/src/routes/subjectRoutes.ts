import express from 'express';
import {
  getSubjects,
  getSubjectsByYear,
  createSubject,
  updateSubject,
  deleteSubject,
} from '../controllers/subjectController';
import { protect, adminOnly } from '../middleware/authMiddleware';

import topicRoutes from './topicRoutes';

const router = express.Router();

// Mount topic routes
router.use('/:subjectId/topics', topicRoutes);

router.route('/')
  .get(protect, getSubjects)
  .post(protect, adminOnly, createSubject);

router.get('/year/:year', protect, getSubjectsByYear);

router.route('/:id')
  .put(protect, adminOnly, updateSubject)
  .delete(protect, adminOnly, deleteSubject);

export default router;
