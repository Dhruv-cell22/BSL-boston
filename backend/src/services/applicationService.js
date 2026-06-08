import db from '../config/database.js';
import { getActiveApplication, createNotification, generateInstallments, getConfig } from './configService.js';

export function getApplications(filters = {}) {
  let query = `
    SELECT a.*, u.name as applicant_name, u.email as applicant_email
    FROM applications a
    JOIN users u ON a.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (filters.userId) {
    query += ' AND a.user_id = ?';
    params.push(filters.userId);
  }
  if (filters.status) {
    query += ' AND a.status = ?';
    params.push(filters.status);
  }
  if (filters.departmentCode) {
    query += ' AND a.department_code = ?';
    params.push(filters.departmentCode);
  }
  if (filters.role === 'hod' && filters.departmentId) {
    query += ' AND u.department_id = ?';
    params.push(filters.departmentId);
  }

  query += ' ORDER BY a.created_at DESC';
  return db.prepare(query).all(...params);
}

export function getApplicationById(id) {
  return db.prepare(`
    SELECT a.*, u.name as applicant_name, u.email as applicant_email
    FROM applications a
    JOIN users u ON a.user_id = u.id
    WHERE a.id = ?
  `).get(id);
}

export function createApplication(user, data) {
  const config = getConfig();
  const active = getActiveApplication(user.id);
  if (active && !['hod_rejected', 'closed'].includes(active.status)) {
    throw new Error('You already have an active festival advance application');
  }

  const maxAmount = parseFloat(config.advance_amount);
  if (data.advance_amount > maxAmount) {
    throw new Error(`Advance amount cannot exceed ₹${maxAmount}`);
  }

  const result = db.prepare(`
    INSERT INTO applications (
      user_id, employee_id, employee_name, department_code, department_name,
      festival_name, advance_amount, reason, declaration, status, document_path, document_validation
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?)
  `).run(
    user.id,
    data.employee_id,
    data.employee_name,
    data.department_code,
    data.department_name,
    data.festival_name,
    data.advance_amount,
    data.reason,
    data.declaration ? 1 : 0,
    data.document_path || null,
    data.document_validation ? JSON.stringify(data.document_validation) : null
  );

  const applicationId = result.lastInsertRowid;

  db.prepare(`UPDATE applications SET status = 'hod_review', updated_at = datetime('now') WHERE id = ?`).run(applicationId);

  createNotification(
    user.id,
    'Application Submitted',
    `Your festival advance application for ${data.festival_name} has been submitted.`,
    'application_submitted',
    { applicationId }
  );

  const hods = db.prepare(`
    SELECT id FROM users WHERE role = 'hod' AND department_id = ? AND is_active = 1
  `).all(user.department_id);

  for (const hod of hods) {
    createNotification(
      hod.id,
      'New Application',
      `${data.employee_name} submitted a festival advance request.`,
      'new_application',
      { applicationId }
    );
  }

  return getApplicationById(applicationId);
}

export function getApprovals(applicationId) {
  return db.prepare(`
    SELECT ap.*, u.name as reviewer_name, u.role as reviewer_role
    FROM approvals ap
    JOIN users u ON ap.reviewer_id = u.id
    WHERE ap.application_id = ?
    ORDER BY ap.created_at ASC
  `).all(applicationId);
}

export function processApproval(applicationId, reviewer, action, comments) {
  const app = getApplicationById(applicationId);
  if (!app) throw new Error('Application not found');

  const stageMap = {
    hod: { review: 'hod_review', approve: 'finance_review', reject: 'hod_rejected' },
    finance: { review: 'finance_review', approve: 'payment_processed', reject: 'hod_rejected' },
  };

  const roleConfig = stageMap[reviewer.role];
  if (!roleConfig) throw new Error('Invalid reviewer role');

  if (action === 'approved') {
    if (reviewer.role === 'hod' && app.status !== 'hod_review') {
      throw new Error('Application is not pending HOD review');
    }
    if (reviewer.role === 'finance' && app.status !== 'finance_review') {
      throw new Error('Application is not pending finance review');
    }
  }

  db.prepare(`
    INSERT INTO approvals (application_id, reviewer_id, stage, action, comments)
    VALUES (?, ?, ?, ?, ?)
  `).run(applicationId, reviewer.id, app.status, action, comments || null);

  let newStatus = app.status;
  if (action === 'rejected') {
    newStatus = 'hod_rejected';
    createNotification(
      app.user_id,
      'Application Rejected',
      `Your festival advance application was rejected. ${comments || ''}`,
      'rejected',
      { applicationId }
    );
  } else if (reviewer.role === 'hod') {
    newStatus = 'finance_review';
    createNotification(
      app.user_id,
      'HOD Approved',
      'Your application has been approved by HOD and sent to Finance.',
      'approved',
      { applicationId }
    );
    const financeUsers = db.prepare(`SELECT id FROM users WHERE role = 'finance' AND is_active = 1`).all();
    for (const fu of financeUsers) {
      createNotification(fu.id, 'Finance Review Required', `${app.employee_name}'s application needs finance review.`, 'finance_review', { applicationId });
    }
  } else if (reviewer.role === 'finance') {
    newStatus = 'payment_processed';
    const config = getConfig();
    generateInstallments(applicationId, app.advance_amount, parseInt(config.installment_count));
    db.prepare(`UPDATE applications SET status = 'recovery_started', updated_at = datetime('now') WHERE id = ?`).run(applicationId);
    newStatus = 'recovery_started';
    createNotification(
      app.user_id,
      'Payment Released',
      `Your festival advance of ₹${app.advance_amount} has been processed. Recovery schedule generated.`,
      'payment_released',
      { applicationId }
    );
    createNotification(
      app.user_id,
      'Recovery Started',
      'Your monthly recovery installments have been scheduled.',
      'recovery_started',
      { applicationId }
    );
  }

  if (newStatus !== 'recovery_started' || reviewer.role !== 'finance') {
    db.prepare(`UPDATE applications SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(newStatus, applicationId);
  }

  return getApplicationById(applicationId);
}

export function processPayment(applicationId, financeUser) {
  const app = getApplicationById(applicationId);
  if (!app) throw new Error('Application not found');
  if (app.status !== 'finance_review') throw new Error('Application must be in finance review');

  return processApproval(applicationId, financeUser, 'approved', 'Payment processed');
}

export function getInstallments(applicationId) {
  return db.prepare(`
    SELECT * FROM installments WHERE application_id = ? ORDER BY installment_number ASC
  `).all(applicationId);
}

export function getUserInstallments(userId) {
  return db.prepare(`
    SELECT i.*, a.festival_name, a.employee_name
    FROM installments i
    JOIN applications a ON i.application_id = a.id
    WHERE a.user_id = ?
    ORDER BY i.due_date ASC
  `).all(userId);
}
