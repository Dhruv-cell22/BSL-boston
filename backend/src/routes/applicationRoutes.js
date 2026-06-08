import { Router } from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import path from 'path';
import { validate } from '../middleware/validate.js';
import { authenticate, authorize } from '../middleware/auth.js';
import * as appCtrl from '../controllers/applicationController.js';

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (_, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const allowed = ['.pdf', '.jpg', '.jpeg', '.png'];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  },
});

const router = Router();

router.get('/config', authenticate, appCtrl.getAppConfig);
router.put('/config', authenticate, authorize('admin'), appCtrl.updateAppConfig);

router.get('/applications', authenticate, appCtrl.listApplications);
router.get('/applications/:id', authenticate, appCtrl.getApplication);
router.post(
  '/applications',
  authenticate,
  authorize('employee'),
  upload.single('document'),
  [
    body('festival_name').notEmpty().trim(),
    body('advance_amount').isFloat({ min: 1 }),
    body('reason').notEmpty().trim(),
    body('declaration').equals('true').withMessage('Declaration must be accepted'),
  ],
  validate,
  appCtrl.submitApplication
);

router.post(
  '/applications/:id/review',
  authenticate,
  authorize('hod', 'finance'),
  [body('action').isIn(['approved', 'rejected']), body('comments').optional().trim()],
  validate,
  appCtrl.reviewApplication
);

router.post(
  '/applications/:id/process-payment',
  authenticate,
  authorize('finance'),
  appCtrl.financeProcessPayment
);

router.get('/applications/:id/installments', authenticate, appCtrl.listInstallments);
router.get('/installments/my', authenticate, appCtrl.myInstallments);

router.get('/notifications', authenticate, appCtrl.getNotifications);
router.put('/notifications/:id/read', authenticate, appCtrl.markNotificationRead);
router.put('/notifications/read-all', authenticate, appCtrl.markAllNotificationsRead);

export default router;
