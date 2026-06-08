import db from '../config/database.js';

export function getConfig() {
  const rows = db.prepare('SELECT key, value FROM config').all();
  return Object.fromEntries(rows.map(r => [r.key, r.value]));
}

export function updateConfig(updates) {
  const stmt = db.prepare(`UPDATE config SET value = ?, updated_at = datetime('now') WHERE key = ?`);
  for (const [key, value] of Object.entries(updates)) {
    stmt.run(String(value), key);
  }
  return getConfig();
}

export function createNotification(userId, title, message, type, metadata = null) {
  return db.prepare(`
    INSERT INTO notifications (user_id, title, message, type, metadata)
    VALUES (?, ?, ?, ?, ?)
  `).run(userId, title, message, type, metadata ? JSON.stringify(metadata) : null);
}

export function getActiveApplication(userId) {
  return db.prepare(`
    SELECT * FROM applications
    WHERE user_id = ? AND status NOT IN ('hod_rejected', 'closed')
    ORDER BY created_at DESC LIMIT 1
  `).get(userId);
}

export function generateInstallments(applicationId, amount, count) {
  const installmentAmount = amount / count;
  const insert = db.prepare(`
    INSERT INTO installments (application_id, installment_number, amount, due_date)
    VALUES (?, ?, ?, ?)
  `);

  const now = new Date();
  for (let i = 1; i <= count; i++) {
    const dueDate = new Date(now.getFullYear(), now.getMonth() + i, 1);
    insert.run(applicationId, i, installmentAmount, dueDate.toISOString().split('T')[0]);
  }
}

export const STATUS_FLOW = {
  submitted: 'hod_review',
  hod_review: 'hod_approved',
  hod_approved: 'finance_review',
  finance_review: 'payment_processed',
  payment_processed: 'recovery_started',
  recovery_started: 'closed',
};

export const STATUS_LABELS = {
  submitted: 'Submitted',
  hod_review: 'HOD Review',
  hod_approved: 'HOD Approved',
  hod_rejected: 'Rejected',
  finance_review: 'Finance Review',
  payment_processed: 'Payment Processed',
  recovery_started: 'Recovery Started',
  closed: 'Closed',
};
