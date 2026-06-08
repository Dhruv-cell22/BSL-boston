import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import { analyticsAPI } from '../services/api';
import GlassCard from '../components/ui/GlassCard';
import KPICard from '../components/ui/KPICard';
import { formatCurrency, formatDate, STATUS_CONFIG } from '../utils/constants';

export default function ReportsPage() {
  const [report, setReport] = useState(null);

  useEffect(() => {
    analyticsAPI.getDepartmentReport().then(r => setReport(r.data.data)).catch(() => {});
  }, []);

  if (!report) return <div className="text-center py-20 text-gray-400">Loading report...</div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Department Report</h1>
        <p className="text-gray-500 mt-1">{report.department.name} — Festival Advance Overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KPICard title="Total Applications" value={report.total} icon={BarChart3} color="#7C3AED" />
        <KPICard
          title="Approved"
          value={report.applications.filter(a => !['hod_rejected', 'submitted', 'hod_review'].includes(a.status)).length}
          color="#22C55E"
        />
        <KPICard
          title="Pending"
          value={report.applications.filter(a => ['submitted', 'hod_review'].includes(a.status)).length}
          color="#F59E0B"
        />
      </div>

      <GlassCard className="p-6">
        <h3 className="font-semibold mb-4">Applications</h3>
        {report.applications.length === 0 ? (
          <p className="text-center text-gray-400 py-8 text-sm">No applications in this department</p>
        ) : (
          <div className="space-y-3">
            {report.applications.map((app) => (
              <div key={app.id} className="flex items-center justify-between rounded-xl bg-white/50 px-4 py-3">
                <div>
                  <p className="font-medium text-sm">{app.employee_name}</p>
                  <p className="text-xs text-gray-500">{app.festival_name} · {formatDate(app.created_at)}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm">{formatCurrency(app.advance_amount)}</p>
                  <p className="text-xs" style={{ color: STATUS_CONFIG[app.status]?.color }}>
                    {STATUS_CONFIG[app.status]?.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </motion.div>
  );
}
