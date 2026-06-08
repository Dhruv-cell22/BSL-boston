import db from '../config/database.js';
import { getActiveApplication } from './configService.js';
import { getApplicationById, getInstallments } from './applicationService.js';
import { getConfig } from './configService.js';

function buildContext(userId) {
  const user = db.prepare(`
    SELECT u.*, d.code as dept_code, d.name as dept_name
    FROM users u LEFT JOIN departments d ON u.department_id = d.id
    WHERE u.id = ?
  `).get(userId);

  const activeApp = getActiveApplication(userId);
  const allApps = db.prepare(`
    SELECT * FROM applications WHERE user_id = ? ORDER BY created_at DESC LIMIT 5
  `).all(userId);

  let installments = [];
  if (activeApp) {
    installments = getInstallments(activeApp.id);
  }

  const config = getConfig();

  return { user, activeApp, allApps, installments, config };
}

function ruleBasedResponse(query, context) {
  const q = query.toLowerCase();
  const { user, activeApp, installments, config } = context;

  if (q.includes('eligible') || q.includes('can i apply')) {
    if (activeApp && !['hod_rejected', 'closed'].includes(activeApp.status)) {
      return `You currently have an active application (${activeApp.festival_name}) with status "${activeApp.status.replace(/_/g, ' ')}". You can apply again once it's closed or rejected.`;
    }
    return `Yes, you are eligible to apply for a Festival Advance of up to ₹${config.advance_amount}, recoverable in ${config.installment_count} monthly installments of ₹${config.installment_amount} each.`;
  }

  if (q.includes('installment') && (q.includes('remain') || q.includes('left') || q.includes('how many'))) {
    if (!activeApp || installments.length === 0) {
      return 'You have no active recovery schedule. Installments are generated after finance processes your payment.';
    }
    const pending = installments.filter(i => i.status === 'pending').length;
    const paid = installments.filter(i => i.status === 'paid').length;
    return `You have ${pending} installment(s) remaining out of ${installments.length}. ${paid} have been paid so far. Each installment is ₹${installments[0]?.amount || config.installment_amount}.`;
  }

  if (q.includes('status') || q.includes('application')) {
    if (!activeApp) {
      return 'You have no active festival advance application. You can submit a new application from the Apply page.';
    }
    return `Your current application for ${activeApp.festival_name} (₹${activeApp.advance_amount}) is at stage: **${activeApp.status.replace(/_/g, ' ').toUpperCase()}**, submitted on ${new Date(activeApp.created_at).toLocaleDateString()}.`;
  }

  if (q.includes('recovery') && q.includes('start')) {
    if (!activeApp) return 'No active application found.';
    if (['payment_processed', 'recovery_started', 'closed'].includes(activeApp.status)) {
      const first = installments[0];
      return first
        ? `Recovery started. Your first installment of ₹${first.amount} is due on ${new Date(first.due_date).toLocaleDateString()}.`
        : 'Recovery has been initiated. Check your installment schedule for details.';
    }
    return `Recovery will start after Finance processes your payment. Current status: ${activeApp.status.replace(/_/g, ' ')}.`;
  }

  if (q.includes('amount') || q.includes('how much')) {
    return `The configured festival advance amount is ₹${config.advance_amount}, recovered over ${config.installment_count} months at ₹${config.installment_amount}/month.`;
  }

  return `I can help with eligibility, application status, installment tracking, and recovery schedules. Try asking "Am I eligible?", "What is my application status?", or "How many installments remain?"`;
}

export async function processAIQuery(userId, query, type = 'assistant') {
  const context = buildContext(userId);
  let response = ruleBasedResponse(query, context);

  if (process.env.OPENAI_API_KEY && process.env.AI_MOCK_MODE !== 'true') {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are an AI assistant for Festival Advance Bolton. Answer based on this employee data: ${JSON.stringify(context)}. Be concise and helpful. Use ₹ for currency.`,
            },
            { role: 'user', content: query },
          ],
          max_tokens: 300,
        }),
      });
      const data = await res.json();
      if (data.choices?.[0]?.message?.content) {
        response = data.choices[0].message.content;
      }
    } catch (err) {
      console.error('OpenAI error, using rule-based fallback:', err.message);
    }
  }

  db.prepare(`
    INSERT INTO ai_interactions (user_id, query, response, context, interaction_type)
    VALUES (?, ?, ?, ?, ?)
  `).run(userId, query, response, JSON.stringify({ hasActiveApp: !!context.activeApp }), type);

  return { response, contextUsed: !!context.activeApp };
}

export function validateDocument(userId, applicationData) {
  const issues = [];
  const warnings = [];

  const required = ['employee_id', 'employee_name', 'department_code', 'festival_name', 'reason'];
  for (const field of required) {
    if (!applicationData[field]?.trim?.()) {
      issues.push(`Missing required field: ${field.replace(/_/g, ' ')}`);
    }
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (applicationData.employee_id && applicationData.employee_id !== user.employee_id) {
    warnings.push('Employee ID on document does not match your profile.');
  }

  const active = getActiveApplication(userId);
  if (active) {
    issues.push('Duplicate request risk: You already have an active application.');
  }

  const config = getConfig();
  if (applicationData.advance_amount && parseFloat(applicationData.advance_amount) > parseFloat(config.advance_amount)) {
    issues.push(`Advance amount exceeds maximum allowed (₹${config.advance_amount}).`);
  }

  const score = issues.length === 0 ? (warnings.length === 0 ? 100 : 75) : Math.max(0, 50 - issues.length * 15);
  const valid = issues.length === 0;

  const result = {
    valid,
    score,
    issues,
    warnings,
    summary: valid
      ? warnings.length > 0
        ? 'Document passed with warnings. Please review before submitting.'
        : 'Document validation passed. All fields verified.'
      : 'Document validation failed. Please fix issues before submitting.',
  };

  db.prepare(`
    INSERT INTO ai_interactions (user_id, query, response, context, interaction_type)
    VALUES (?, ?, ?, ?, 'document_validation')
  `).run(userId, 'Document validation', JSON.stringify(result), JSON.stringify(applicationData));

  return result;
}

export function getAIHistory(userId, limit = 20) {
  return db.prepare(`
    SELECT * FROM ai_interactions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?
  `).all(userId, limit);
}
