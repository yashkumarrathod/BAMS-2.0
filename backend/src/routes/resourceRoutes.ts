import express from 'express';
import {
  getResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
} from '../controllers/resourceController';
import { protect, adminOnly } from '../middleware/authMiddleware';

const router = express.Router({ mergeParams: true });

// Need to define a generic route at the app level if we just query by ID without subtopicId context.
// But we can also just expose /api/resources/:id directly in server.ts
// Wait, I'll just add it here for now. It works if we mount it under `/api/resources` in server.ts.
router.route('/')
  .get(protect, getResources)
  .post(protect, adminOnly, createResource);

router.route('/:id')
  .get(protect, getResourceById)
  .put(protect, adminOnly, updateResource)
  .delete(protect, adminOnly, deleteResource);

export default router;
