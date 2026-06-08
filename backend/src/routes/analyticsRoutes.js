import { Router } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authenticate, authorize } from '../middleware/auth.js';
import * as analyticsCtrl from '../controllers/analyticsController.js';

const router = Router();

router.get('/analytics', authenticate, authorize('admin', 'finance', 'hod'), analyticsCtrl.analytics);
router.get('/insights', authenticate, authorize('admin', 'finance'), analyticsCtrl.insights);
router.get('/department-report', authenticate, authorize('hod'), analyticsCtrl.departmentReport);

router.post('/ai/chat', authenticate, [body('query').notEmpty().trim()], validate, analyticsCtrl.aiChat);
router.post('/ai/validate-document', authenticate, analyticsCtrl.aiValidateDocument);
router.get('/ai/history', authenticate, analyticsCtrl.aiHistory);

export default router;
