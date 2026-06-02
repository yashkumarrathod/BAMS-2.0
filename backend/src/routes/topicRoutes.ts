import express from 'express';
import {
  getTopics,
  createTopic,
  updateTopic,
  deleteTopic,
} from '../controllers/topicController';
import { protect, adminOnly } from '../middleware/authMiddleware';

import subtopicRoutes from './subtopicRoutes';

const router = express.Router({ mergeParams: true }); // To access subjectId from parent router

router.use('/:topicId/subtopics', subtopicRoutes);

router.route('/')
  .get(protect, getTopics)
  .post(protect, adminOnly, createTopic);

router.route('/:id')
  .put(protect, adminOnly, updateTopic)
  .delete(protect, adminOnly, deleteTopic);

export default router;
