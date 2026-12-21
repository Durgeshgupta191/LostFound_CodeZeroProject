import { Router } from 'express';
import {
  createReport,
  dashboardStats,
  deleteReport,
  getReport,
  listMyReports,
  listReports,
  resolveReport,
  updateReport,
} from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { reportSchema } from '../utils/validators.js';

const router = Router();

router.get('/', asyncHandler(listReports));
router.get('/mine', protect, asyncHandler(listMyReports));
router.get('/stats', protect, asyncHandler(dashboardStats));
router.post('/', protect, validate(reportSchema), asyncHandler(createReport));
router.get('/:id', asyncHandler(getReport));
router.put('/:id', protect, validate(reportSchema), asyncHandler(updateReport));
router.delete('/:id', protect, asyncHandler(deleteReport));
router.patch('/:id/resolve', protect, asyncHandler(resolveReport));

export default router;
