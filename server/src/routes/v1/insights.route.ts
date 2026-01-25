import { Router } from 'express';
import { validateUser } from '../../middlewares/auth.middleware';
import { getInsightsByLabReportIdController, reGenerateFailedInsightsController } from '../../controllers/insights.controller';

const router = Router();

// GET /api/v1/insights/:id  -> fetch insights for a given labreport id
router.get('/:id', [validateUser], getInsightsByLabReportIdController);

// POST /api/v1/insights/:id  -> re-generate failed insights for a given labreport id
router.post('/:id', [validateUser], reGenerateFailedInsightsController);

export default router;
