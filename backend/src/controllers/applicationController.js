import {
  getApplications,
  getApplicationById,
  createApplication,
  getApprovals,
  processApproval,
  processPayment,
  getInstallments,
  getUserInstallments,
} from '../services/applicationService.js';
import { getConfig, updateConfig } from '../services/configService.js';
import db from '../config/database.js';

export function listApplications(req, res) {
  try {
    const filters = { userId: req.query.userId, status: req.query.status };
    if (req.user.role === 'employee') filters.userId = req.user.id;
    if (req.user.role === 'hod') {
      filters.role = 'hod';
      filters.departmentId = req.user.departmentId;
    }
    const apps = getApplications(filters);
    res.json({ success: true, data: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export function getApplication(req, res) {
  const app = getApplicationById(req.params.id);
  if (!app) return res.status(404).json({ success: false, message: 'Not found' });
  if (req.user.role === 'employee' && app.user_id !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  const approvals = getApprovals(app.id);
  const installments = getInstallments(app.id);
  res.json({ success: true, data: { ...app, approvals, installments } });
}

export function submitApplication(req, res) {
  try {
    const user = db.prepare(`
      SELECT u.*, d.code as dept_code, d.name as dept_name
      FROM users u LEFT JOIN departments d ON u.department_id = d.id WHERE u.id = ?
    `).get(req.user.id);

    const data = {
      ...req.body,
      employee_id: req.body.employee_id || user.employee_id,
      employee_name: req.body.employee_name || user.name,
      department_code: req.body.department_code || user.dept_code,
      department_name: req.body.department_name || user.dept_name,
      document_path: req.file ? `/uploads/${req.file.filename}` : null,
      document_validation: req.body.document_validation ? JSON.parse(req.body.document_validation) : null,
    };

    const app = createApplication(user, data);
    res.status(201).json({ success: true, data: app });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

export function reviewApplication(req, res) {
  try {
    const { action, comments } = req.body;
    const app = processApproval(parseInt(req.params.id), req.user, action, comments);
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

export function financeProcessPayment(req, res) {
  try {
    const app = processPayment(parseInt(req.params.id), req.user);
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

export function listInstallments(req, res) {
  const appId = req.params.id;
  const app = getApplicationById(appId);
  if (!app) return res.status(404).json({ success: false, message: 'Not found' });
  if (req.user.role === 'employee' && app.user_id !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  res.json({ success: true, data: getInstallments(appId) });
}

export function myInstallments(req, res) {
  res.json({ success: true, data: getUserInstallments(req.user.id) });
}

export function getAppConfig(req, res) {
  res.json({ success: true, data: getConfig() });
}

export function updateAppConfig(req, res) {
  try {
    const config = updateConfig(req.body);
    res.json({ success: true, data: config });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

export function getNotifications(req, res) {
  const notifications = db.prepare(`
    SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50
  `).all(req.user.id);
  const unread = db.prepare(`SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0`).get(req.user.id);
  res.json({ success: true, data: { notifications, unreadCount: unread.count } });
}

export function markNotificationRead(req, res) {
  db.prepare(`UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?`).run(req.params.id, req.user.id);
  res.json({ success: true });
}

export function markAllNotificationsRead(req, res) {
  db.prepare(`UPDATE notifications SET is_read = 1 WHERE user_id = ?`).run(req.user.id);
  res.json({ success: true });
}
