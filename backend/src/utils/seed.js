import bcrypt from 'bcryptjs';
import db from '../config/database.js';
import { initializeSchema } from '../config/schema.js';

initializeSchema();

const departments = [
  { code: 'MKT', name: 'Marketing' },
  { code: 'ENG', name: 'Engineering' },
  { code: 'FIN', name: 'Finance' },
  { code: 'HR', name: 'Human Resources' },
  { code: 'OPS', name: 'Operations' },
];

const insertDept = db.prepare('INSERT OR IGNORE INTO departments (code, name) VALUES (?, ?)');
for (const d of departments) insertDept.run(d.code, d.name);

const deptMap = Object.fromEntries(
  db.prepare('SELECT id, code FROM departments').all().map(d => [d.code, d.id])
);

const users = [
  { employee_id: 'EMP001', email: 'employee@bolton.com', password: 'password123', name: 'Arjun Mehta', role: 'employee', department_id: deptMap.ENG },
  { employee_id: 'EMP002', email: 'priya@bolton.com', password: 'password123', name: 'Priya Sharma', role: 'employee', department_id: deptMap.MKT },
  { employee_id: 'HOD001', email: 'hod@bolton.com', password: 'password123', name: 'Rajesh Kumar', role: 'hod', department_id: deptMap.ENG },
  { employee_id: 'HOD002', email: 'hod.mkt@bolton.com', password: 'password123', name: 'Sneha Patel', role: 'hod', department_id: deptMap.MKT },
  { employee_id: 'FIN001', email: 'finance@bolton.com', password: 'password123', name: 'Vikram Singh', role: 'finance', department_id: deptMap.FIN },
  { employee_id: 'ADM001', email: 'admin@bolton.com', password: 'password123', name: 'Admin User', role: 'admin', department_id: deptMap.HR },
];

async function seed() {
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (employee_id, email, password_hash, name, role, department_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 12);
    insertUser.run(u.employee_id, u.email, hash, u.name, u.role, u.department_id);
  }

  const emp = db.prepare(`SELECT id FROM users WHERE email = 'employee@bolton.com'`).get();
  const existing = db.prepare('SELECT COUNT(*) as c FROM applications').get();

  if (existing.c === 0 && emp) {
    db.prepare(`
      INSERT INTO applications (user_id, employee_id, employee_name, department_code, department_name,
        festival_name, advance_amount, reason, declaration, status)
      VALUES (?, 'EMP001', 'Arjun Mehta', 'ENG', 'Engineering', 'Diwali', 5000,
        'Festival expenses for family celebration', 1, 'recovery_started')
    `).run(emp.id);

    const appId = db.prepare('SELECT last_insert_rowid() as id').get().id;
    const now = new Date();
    const insertInst = db.prepare(`
      INSERT INTO installments (application_id, installment_number, amount, due_date, status)
      VALUES (?, ?, 500, ?, ?)
    `);
    for (let i = 1; i <= 10; i++) {
      const due = new Date(now.getFullYear(), now.getMonth() + i, 1);
      insertInst.run(appId, i, due.toISOString().split('T')[0], i <= 3 ? 'paid' : 'pending');
    }
  }

  console.log('✅ Database seeded successfully');
  console.log('\nDemo accounts (password: password123):');
  users.forEach(u => console.log(`  ${u.role.padEnd(10)} ${u.email}`));
}

seed().catch(console.error);
