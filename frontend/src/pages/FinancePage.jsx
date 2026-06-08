import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wallet, CheckCircle } from 'lucide-react';
import { appAPI } from '../services/api';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { formatCurrency, formatDate } from '../utils/constants';

export default function FinancePage() {
  const [applications, setApplications] = useState([]);
  const [processing, setProcessing] = useState(null);

  const fetchApps = () => {
    appAPI.getApplications({ status: 'finance_review' }).then(r => setApplications(r.data.data)).catch(() => {});
  };

  useEffect(() => { fetchApps(); }, []);

  const processPayment = async (id) => {
    setProcessing(id);
    try {
      await appAPI.processPayment(id);
      fetchApps();
    } catch (err) {
      alert(err.response?.data?.message || 'Payment processing failed');
    } finally {
      setProcessing(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Finance Processing</h1>
        <p className="text-gray-500 mt-1">Review HOD-approved applications and process payments</p>
      </div>

      {applications.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <CheckCircle size={48} className="mx-auto text-success mb-4 opacity-50" />
          <p className="text-gray-400">All caught up! No applications pending finance review.</p>
        </GlassCard>
      ) : (
        <div className="grid gap-4">
          {applications.map((app, i) => (
            <motion.div key={app.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <GlassCard className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
                      <Wallet size={22} className="text-accent" />
                    </div>
                    <div>
                      <p className="font-semibold">{app.employee_name}</p>
                      <p className="text-sm text-gray-500">{app.department_name} · {app.festival_name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Submitted {formatDate(app.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-xl font-bold">{formatCurrency(app.advance_amount)}</p>
                    <Button
                      loading={processing === app.id}
                      onClick={() => processPayment(app.id)}
                    >
                      Process Payment
                    </Button>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
