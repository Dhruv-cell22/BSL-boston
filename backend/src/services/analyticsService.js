import db from '../config/database.js';

export function getAnalytics() {
  const byDepartment = db.prepare(`
    SELECT department_name, COUNT(*) as count,
      SUM(CASE WHEN status NOT IN ('hod_rejected') THEN 1 ELSE 0 END) as approved_count
    FROM applications
    GROUP BY department_name
    ORDER BY count DESC
  `).all();

  const statusCounts = db.prepare(`
    SELECT status, COUNT(*) as count FROM applications GROUP BY status
  `).all();

  const total = db.prepare('SELECT COUNT(*) as count FROM applications').get().count;
  const approved = db.prepare(`
    SELECT COUNT(*) as count FROM applications
    WHERE status NOT IN ('submitted', 'hod_review', 'hod_rejected')
  `).get().count;
  const rejected = db.prepare(`
    SELECT COUNT(*) as count FROM applications WHERE status = 'hod_rejected'
  `).get().count;

  const monthlyTrend = db.prepare(`
    SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as count
    FROM applications
    GROUP BY month
    ORDER BY month ASC
    LIMIT 12
  `).all();

  const recoveryStats = db.prepare(`
    SELECT status, COUNT(*) as count FROM installments GROUP BY status
  `).all();

  const pendingOver3Days = db.prepare(`
    SELECT COUNT(*) as count FROM applications
    WHERE status IN ('submitted', 'hod_review', 'finance_review')
    AND datetime(created_at) < datetime('now', '-3 days')
  `).get().count;

  const nearingCompletion = db.prepare(`
    SELECT COUNT(DISTINCT a.user_id) as count
    FROM applications a
    JOIN installments i ON a.id = i.application_id
    WHERE a.status = 'recovery_started'
    GROUP BY a.id
    HAVING SUM(CASE WHEN i.status = 'pending' THEN 1 ELSE 0 END) <= 2
  `).all().length;

  return {
    byDepartment,
    statusCounts,
    approvalRate: total > 0 ? Math.round((approved / total) * 100) : 0,
    rejectionRate: total > 0 ? Math.round((rejected / total) * 100) : 0,
    monthlyTrend,
    recoveryStats,
    totalApplications: total,
    pendingOver3Days,
    nearingCompletion,
  };
}

export function generateInsights() {
  const analytics = getAnalytics();
  const insights = [];

  if (analytics.byDepartment.length > 0) {
    const top = analytics.byDepartment[0];
    insights.push({
      type: 'department',
      severity: 'info',
      message: `${top.department_name} department has the highest advance requests (${top.count} total).`,
    });
  }

  if (analytics.nearingCompletion > 0) {
    insights.push({
      type: 'recovery',
      severity: 'success',
      message: `${analytics.nearingCompletion} employees nearing recovery completion (≤2 installments left).`,
    });
  }

  if (analytics.pendingOver3Days > 0) {
    insights.push({
      type: 'pending',
      severity: 'warning',
      message: `${analytics.pendingOver3Days} application(s) pending approval for more than 3 days.`,
    });
  }

  const pendingHod = db.prepare(`SELECT COUNT(*) as count FROM applications WHERE status = 'hod_review'`).get().count;
  if (pendingHod > 0) {
    insights.push({
      type: 'workflow',
      severity: 'info',
      message: `${pendingHod} application(s) awaiting HOD review.`,
    });
  }

  return insights;
}

export function getDepartmentReport(departmentId) {
  const dept = db.prepare('SELECT * FROM departments WHERE id = ?').get(departmentId);
  if (!dept) return null;

  const applications = db.prepare(`
    SELECT a.* FROM applications a
    JOIN users u ON a.user_id = u.id
    WHERE u.department_id = ?
    ORDER BY a.created_at DESC
  `).all(departmentId);

  return { department: dept, applications, total: applications.length };
}
