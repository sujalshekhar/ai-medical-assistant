import { Router } from 'express';
import { upload } from '../../config/multer.config';
import { validateUser } from '../../middlewares/auth.middleware';
import { getAllLabReportsController, getLabReportDetailsController, getLabReportStatusController, getRecentLabReportController, updateLabReportStatusToReviewed, uploadLabReportController } from '../../controllers/labreport.controller';

const router = Router();

router.get('/recent', [validateUser], getRecentLabReportController); // Endpoint to get recent lab reports
router.post('/upload', [validateUser, upload.single('lab-report')], uploadLabReportController);
router.patch('/:id/review', [validateUser], updateLabReportStatusToReviewed);
router.get('/:id', [validateUser], getLabReportDetailsController);
router.get('/', [validateUser], getAllLabReportsController);
router.get('/:id/status', [validateUser], getLabReportStatusController);

export default router;