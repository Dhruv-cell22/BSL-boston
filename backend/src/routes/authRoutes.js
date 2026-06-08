import { Router } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authenticate, authorize } from '../middleware/auth.js';
import * as authCtrl from '../controllers/authController.js';

const router = Router();

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  validate,
  authCtrl.login
);

router.post('/forgot-password', [body('email').isEmail()], validate, authCtrl.forgotPassword);
router.get('/profile', authenticate, authCtrl.getProfile);
router.get('/departments', authenticate, authCtrl.getDepartments);

router.get('/users', authenticate, authorize('admin'), authCtrl.getUsers);
router.post(
  '/users',
  authenticate,
  authorize('admin'),
  [
    body('employee_id').notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    body('name').notEmpty(),
    body('role').isIn(['employee', 'hod', 'finance', 'admin']),
  ],
  validate,
  authCtrl.createUser
);
router.put('/users/:id', authenticate, authorize('admin'), authCtrl.updateUser);
router.get('/audit-logs', authenticate, authorize('admin'), authCtrl.getAuditLogs);

export default router;
