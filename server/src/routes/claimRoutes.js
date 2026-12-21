import { Router } from 'express';
import { myClaims, receivedClaims, reviewClaim, submitClaim } from '../controllers/claimController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { claimSchema } from '../utils/validators.js';
import { z } from 'zod';

const router = Router();
router.use(protect);
router.get('/mine', asyncHandler(myClaims));
router.get('/received', asyncHandler(receivedClaims));
router.post('/reports/:reportId', validate(claimSchema), asyncHandler(submitClaim));
router.patch('/:id/review', validate(z.object({ status: z.enum(['approved', 'rejected']) })), asyncHandler(reviewClaim));
export default router;
