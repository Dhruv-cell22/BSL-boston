import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../config/database.js';

export async function login(req, res) {
  try {
    const { email, password, rememberMe } = req.body;

    const user = db.prepare(`
      SELECT u.*, d.code as department_code, d.name as department_name
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      WHERE u.email = ? AND u.is_active = 1
    `).get(email);

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const expiresIn = rememberMe
      ? process.env.JWT_REMEMBER_EXPIRES_IN || '30d'
      : process.env.JWT_EXPIRES_IN || '7d';

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name, employeeId: user.employee_id, departmentId: user.department_id },
      process.env.JWT_SECRET,
      { expiresIn }
    );

    const { password_hash, ...safeUser } = user;

    res.json({
      success: true,
      data: { token, user: safeUser, expiresIn },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export function getProfile(req, res) {
  const user = db.prepare(`
    SELECT u.id, u.employee_id, u.email, u.name, u.role, u.department_id,
           d.code as department_code, d.name as department_name
    FROM users u
    LEFT JOIN departments d ON u.department_id = d.id
    WHERE u.id = ?
  `).get(req.user.id);

  res.json({ success: true, data: user });
}

export function forgotPassword(req, res) {
  const { email } = req.body;
  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.json({ success: true, message: 'If the email exists, a reset link has been sent.' });
  }
  res.json({ success: true, message: 'If the email exists, a reset link has been sent.' });
}

export function getUsers(req, res) {
  const users = db.prepare(`
    SELECT u.id, u.employee_id, u.email, u.name, u.role, u.is_active, u.created_at,
           d.code as department_code, d.name as department_name
    FROM users u
    LEFT JOIN departments d ON u.department_id = d.id
    ORDER BY u.name
  `).all();
  res.json({ success: true, data: users });
}

export async function createUser(req, res) {
  try {
    const { employee_id, email, password, name, role, department_id } = req.body;
    const hash = await bcrypt.hash(password, 12);
    const result = db.prepare(`
      INSERT INTO users (employee_id, email, password_hash, name, role, department_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(employee_id, email, hash, name, role, department_id || null);
    res.status(201).json({ success: true, data: { id: result.lastInsertRowid } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

export async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { name, role, department_id, is_active, password } = req.body;
    if (password) {
      const hash = await bcrypt.hash(password, 12);
      db.prepare(`UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`).run(hash, id);
    }
    db.prepare(`
      UPDATE users SET name = COALESCE(?, name), role = COALESCE(?, role),
      department_id = COALESCE(?, department_id), is_active = COALESCE(?, is_active),
      updated_at = datetime('now') WHERE id = ?
    `).run(name, role, department_id, is_active, id);
    res.json({ success: true, message: 'User updated' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

export function getDepartments(req, res) {
  const departments = db.prepare('SELECT * FROM departments ORDER BY name').all();
  res.json({ success: true, data: departments });
}

export function getAuditLogs(req, res) {
  const logs = db.prepare(`
    SELECT al.*, u.name as user_name
    FROM audit_logs al
    LEFT JOIN users u ON al.user_id = u.id
    ORDER BY al.created_at DESC
    LIMIT 100
  `).all();
  res.json({ success: true, data: logs });
}
