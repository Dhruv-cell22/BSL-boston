import { getAnalytics, generateInsights, getDepartmentReport } from '../services/analyticsService.js';
import { processAIQuery, validateDocument, getAIHistory } from '../services/aiService.js';

export function analytics(req, res) {
  res.json({ success: true, data: getAnalytics() });
}

export function insights(req, res) {
  res.json({ success: true, data: generateInsights() });
}

export function departmentReport(req, res) {
  const report = getDepartmentReport(req.user.departmentId);
  if (!report) return res.status(404).json({ success: false, message: 'Department not found' });
  res.json({ success: true, data: report });
}

export async function aiChat(req, res) {
  try {
    const { query } = req.body;
    const result = await processAIQuery(req.user.id, query);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export function aiValidateDocument(req, res) {
  try {
    const result = validateDocument(req.user.id, req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export function aiHistory(req, res) {
  res.json({ success: true, data: getAIHistory(req.user.id) });
}
