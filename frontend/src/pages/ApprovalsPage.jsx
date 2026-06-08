import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, X, MessageSquare } from 'lucide-react';
import { appAPI } from '../services/api';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import WorkflowTimeline from '../components/workflow/WorkflowTimeline';
import { formatCurrency, formatDate, STATUS_CONFIG } from '../utils/constants';

export default function ApprovalsPage() {
  const [applications, setApplications] = useState([]);
  const [selected, setSelected] = useState(null);
  const [comments, setComments] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchApps = () => {
    appAPI.getApplications({ status: 'hod_review' }).then(r => setApplications(r.data.data)).catch(() => {});
  };

  useEffect(() => { fetchApps(); }, []);

  const handleReview = async (action) => {
    if (!selected) return;
    setLoading(true);
    try {
      await appAPI.reviewApplication(selected.id, { action, comments });
      setSelected(null);
      setComments('');
      fetchApps();
    } catch (err) {
      alert(err.response?.data?.message || 'Review failed');
    } finally {
      setLoading(false);
    }
  };

  const openDetail = async (app) => {
    const res = await appAPI.getApplication(app.id);
    setSelected(res.data.data);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Approval Queue</h1>
        <p className="text-gray-500 mt-1">Review and action pending festival advance requests</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-3">
          {applications.length === 0 ? (
            <GlassCard className="p-8 text-center text-gray-400 text-sm">No pending approvals</GlassCard>
          ) : (
            applications.map((app, i) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <GlassCard
                  hover
                  className={`p-4 cursor-pointer ${selected?.id === app.id ? 'ring-2 ring-accent' : ''}`}
                  onClick={() => openDetail(app)}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-sm">{app.employee_name}</p>
                      <p className="text-xs text-gray-500">{app.department_name}</p>
                    </div>
                    <span className="text-sm font-bold">{formatCurrency(app.advance_amount)}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">{app.festival_name} · {formatDate(app.created_at)}</p>
                </GlassCard>
              </motion.div>
            ))
          )}
        </div>

        <GlassCard className="lg:col-span-2 p-6">
          {selected ? (
            <div className="space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold">{selected.employee_name}</h3>
                  <p className="text-sm text-gray-500">{selected.employee_id} · {selected.department_name}</p>
                </div>
                <span className="text-xl font-bold text-accent">{formatCurrency(selected.advance_amount)}</span>
              </div>

              <div className="rounded-xl bg-gray-50 p-4 text-sm space-y-2">
                <p><span className="text-gray-500">Festival:</span> {selected.festival_name}</p>
                <p><span className="text-gray-500">Reason:</span> {selected.reason}</p>
              </div>

              <WorkflowTimeline status={selected.status} approvals={selected.approvals || []} />

              <div>
                <label className="text-xs font-medium text-gray-500 flex items-center gap-1">
                  <MessageSquare size={12} /> Comments
                </label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-accent resize-none"
                  placeholder="Optional comments..."
                />
              </div>

              <div className="flex gap-3">
                <Button variant="success" loading={loading} onClick={() => handleReview('approved')} className="flex-1">
                  <Check size={16} /> Approve
                </Button>
                <Button variant="danger" loading={loading} onClick={() => handleReview('rejected')} className="flex-1">
                  <X size={16} /> Reject
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
              Select an application to review
            </div>
          )}
        </GlassCard>
      </div>
    </motion.div>
  );
}
