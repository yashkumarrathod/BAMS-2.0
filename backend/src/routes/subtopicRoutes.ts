import express from 'express';
import {
  getSubtopics,
  createSubtopic,
  updateSubtopic,
  deleteSubtopic,
} from '../controllers/subtopicController';
import { protect, adminOnly } from '../middleware/authMiddleware';

import resourceRoutes from './resourceRoutes';

const router = express.Router({ mergeParams: true });

router.use('/:subtopicId/resources', resourceRoutes);

router.route('/')
  .get(protect, getSubtopics)
  .post(protect, adminOnly, createSubtopic);

router.route('/:id')
  .put(protect, adminOnly, updateSubtopic)
  .delete(protect, adminOnly, deleteSubtopic);

export default router;
