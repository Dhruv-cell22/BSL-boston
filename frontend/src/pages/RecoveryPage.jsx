import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle, Clock } from 'lucide-react';
import { appAPI } from '../services/api';
import GlassCard from '../components/ui/GlassCard';
import { formatCurrency, formatDate } from '../utils/constants';

export default function RecoveryPage() {
  const [installments, setInstallments] = useState([]);

  useEffect(() => {
    appAPI.myInstallments().then(r => setInstallments(r.data.data)).catch(() => {});
  }, []);

  const paid = installments.filter(i => i.status === 'paid').length;
  const total = installments.length;
  const progress = total > 0 ? (paid / total) * 100 : 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Recovery Schedule</h1>
        <p className="text-gray-500 mt-1">Track your monthly installment payments</p>
      </div>

      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-gray-500">Recovery Progress</p>
            <p className="text-2xl font-bold">{paid} of {total} paid</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-accent">{Math.round(progress)}%</p>
          </div>
        </div>
        <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-accent to-secondary"
          />
        </div>
      </GlassCard>

      {installments.length === 0 ? (
        <GlassCard className="p-12 text-center text-gray-400 text-sm">
          No recovery schedule available yet
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {installments.map((inst, i) => (
            <motion.div
              key={inst.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <GlassCard className={`p-4 text-center ${inst.status === 'paid' ? 'ring-2 ring-success/30' : ''}`}>
                <div className={`mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full ${
                  inst.status === 'paid' ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                  {inst.status === 'paid'
                    ? <CheckCircle size={18} className="text-success" />
                    : <Clock size={18} className="text-gray-400" />
                  }
                </div>
                <p className="text-xs font-medium text-gray-500">Month {inst.installment_number}</p>
                <p className="text-lg font-bold mt-1">{formatCurrency(inst.amount)}</p>
                <p className="text-[10px] text-gray-400 mt-1 flex items-center justify-center gap-1">
                  <Calendar size={10} /> {formatDate(inst.due_date)}
                </p>
                <span className={`inline-block mt-2 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  inst.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>
                  {inst.status}
                </span>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
