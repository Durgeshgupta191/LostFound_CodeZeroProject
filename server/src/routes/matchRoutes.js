import { Router } from 'express';
import { myMatches, reportMatches } from '../controllers/matchController.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(protect);
router.get('/', asyncHandler(myMatches));
router.get('/:reportId', asyncHandler(reportMatches));
export default router;
