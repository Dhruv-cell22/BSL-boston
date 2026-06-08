export const STATUS_CONFIG = {
  submitted: { label: 'Submitted', color: '#06B6D4', step: 0 },
  hod_review: { label: 'HOD Review', color: '#F59E0B', step: 1 },
  hod_approved: { label: 'HOD Approved', color: '#22C55E', step: 2 },
  hod_rejected: { label: 'Rejected', color: '#EF4444', step: -1 },
  finance_review: { label: 'Finance Review', color: '#7C3AED', step: 3 },
  payment_processed: { label: 'Payment Processed', color: '#22C55E', step: 4 },
  recovery_started: { label: 'Recovery Started', color: '#06B6D4', step: 5 },
  closed: { label: 'Closed', color: '#6B7280', step: 6 },
};

export const WORKFLOW_STEPS = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'hod_review', label: 'HOD Review' },
  { key: 'finance_review', label: 'Finance Review' },
  { key: 'payment_processed', label: 'Payment Processed' },
  { key: 'recovery_started', label: 'Recovery Started' },
  { key: 'closed', label: 'Closed' },
];

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
