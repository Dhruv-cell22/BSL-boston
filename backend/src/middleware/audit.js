import db from '../config/database.js';

export function auditLog(action, entityType = null, entityId = null, details = null) {
  return (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode < 400) {
        try {
          db.prepare(`
            INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details, ip_address)
            VALUES (?, ?, ?, ?, ?, ?)
          `).run(
            req.user?.id || null,
            action,
            entityType,
            entityId,
            details ? JSON.stringify(details) : null,
            req.ip
          );
        } catch (err) {
          console.error('Audit log error:', err.message);
        }
      }
      return originalJson(body);
    };
    next();
  };
}
