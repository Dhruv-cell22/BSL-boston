import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Wallet, Clock, TrendingUp, FileText, ArrowRight, CheckSquare, BarChart3, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { appAPI, analyticsAPI } from '../services/api';
import KPICard from '../components/ui/KPICard';
import GlassCard from '../components/ui/GlassCard';
import WorkflowTimeline from '../components/workflow/WorkflowTimeline';
import { formatCurrency, formatDate, STATUS_CONFIG } from '../utils/constants';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

function RoleDashboard({ role }) {
  const [data, setData] = useState({ pending: 0, insights: [] });

  useEffect(() => {
    if (role === 'hod') {
      appAPI.getApplications({ status: 'hod_review' }).then(r => setData(d => ({ ...d, pending: r.data.data.length })));
    } else if (role === 'finance') {
      Promise.all([
        appAPI.getApplications({ status: 'finance_review' }),
        analyticsAPI.getInsights(),
      ]).then(([apps, insights]) => setData({ pending: apps.data.data.length, insights: insights.data.data }));
    } else if (role === 'admin') {
      analyticsAPI.getAnalytics().then(r => setData(d => ({ ...d, analytics: r.data.data })));
    }
  }, [role]);

  if (role === 'hod') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <KPICard title="Pending Approvals" value={data.pending} icon={CheckSquare} color="#F59E0B" />
        <GlassCard className="md:col-span-2 p-6 flex items-center justify-between">
          <div>
            <p className="font-semibold">Review Queue</p>
            <p className="text-sm text-gray-500 mt-1">{data.pending} application(s) awaiting your review</p>
          </div>
          <Link to="/approvals" className="rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-purple-500/25">
            Go to Approvals
          </Link>
        </GlassCard>
      </div>
    );
  }

  if (role === 'finance') {
    return (
      <div className="space-y-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <KPICard title="Pending Payments" value={data.pending} icon={Wallet} color="#7C3AED" />
        </div>
        {data.insights?.length > 0 && (
          <GlassCard className="p-6">
            <h3 className="font-semibold flex items-center gap-2 mb-3"><Sparkles size={18} className="text-accent" /> AI Insights</h3>
            <div className="space-y-2">
              {data.insights.slice(0, 3).map((ins, i) => (
                <p key={i} className="text-sm text-gray-600 rounded-xl bg-purple-50/50 px-4 py-2">{ins.message}</p>
              ))}
            </div>
          </GlassCard>
        )}
      </div>
    );
  }

  if (role === 'admin') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <KPICard title="Total Applications" value={data.analytics?.totalApplications || 0} icon={BarChart3} color="#7C3AED" />
        <KPICard title="Approval Rate" value={data.analytics?.approvalRate || 0} suffix="%" color="#22C55E" />
        <KPICard title="Rejection Rate" value={data.analytics?.rejectionRate || 0} suffix="%" color="#EF4444" />
        <KPICard title="Pending 3+ Days" value={data.analytics?.pendingOver3Days || 0} color="#F59E0B" />
      </div>
    );
  }

  return null;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [installments, setInstallments] = useState([]);
  const [config, setConfig] = useState({});

  useEffect(() => {
    const promises = [appAPI.getApplications(), appAPI.getConfig()];
    if (user?.role === 'employee') promises.push(appAPI.myInstallments());
    Promise.all(promises).then(([apps, cfg, inst]) => {
      setApplications(apps.data.data);
      setConfig(cfg.data.data);
      if (inst) setInstallments(inst.data.data);
    }).catch(() => {});
  }, [user?.role]);

  const activeApp = applications.find(a => !['hod_rejected', 'closed'].includes(a.status));
  const paidCount = installments.filter(i => i.status === 'paid').length;
  const pendingCount = installments.filter(i => i.status === 'pending').length;

  const recoveryData = [
    { name: 'Paid', value: paidCount, color: '#22C55E' },
    { name: 'Pending', value: pendingCount, color: '#E5E7EB' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          {user?.role === 'employee' ? 'Your festival advance overview' :
           user?.role === 'hod' ? 'Department approval overview' :
           user?.role === 'finance' ? 'Finance operations overview' :
           'System administration overview'}
        </p>
      </div>

      <RoleDashboard role={user?.role} />

      {user?.role === 'employee' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard title="Advance Amount" value={parseInt(config.advance_amount || 5000)} icon={Wallet} color="#7C3AED" delay={0} />
            <KPICard title="Installments" value={parseInt(config.installment_count || 10)} icon={Clock} color="#06B6D4" delay={0.1} />
            <KPICard title="Paid" value={paidCount} icon={TrendingUp} color="#22C55E" delay={0.2} />
            <KPICard title="Applications" value={applications.length} icon={FileText} color="#F59E0B" delay={0.3} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassCard className="lg:col-span-2 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Current Application</h3>
                {!activeApp && (
                  <Link to="/apply" className="flex items-center gap-1 text-sm text-accent hover:underline">
                    Apply Now <ArrowRight size={14} />
                  </Link>
                )}
              </div>
              {activeApp ? (
                <>
                  <div className="flex items-center gap-4 mb-6">
                    <div>
                      <p className="text-2xl font-bold">{formatCurrency(activeApp.advance_amount)}</p>
                      <p className="text-sm text-gray-500">{activeApp.festival_name} · {formatDate(activeApp.created_at)}</p>
                    </div>
                    <span
                      className="ml-auto rounded-full px-3 py-1 text-xs font-medium text-white"
                      style={{ backgroundColor: STATUS_CONFIG[activeApp.status]?.color || '#6B7280' }}
                    >
                      {STATUS_CONFIG[activeApp.status]?.label || activeApp.status}
                    </span>
                  </div>
                  <WorkflowTimeline status={activeApp.status} />
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-400 mb-4">No active application</p>
                  <Link to="/apply" className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-medium text-white shadow-lg shadow-purple-500/25">
                    Apply for Festival Advance <ArrowRight size={16} />
                  </Link>
                </div>
              )}
            </GlassCard>

            <GlassCard className="p-6">
              <h3 className="font-semibold mb-4">Recovery Progress</h3>
              {installments.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie data={recoveryData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} dataKey="value" strokeWidth={0}>
                        {recoveryData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="text-center mt-2">
                    <p className="text-2xl font-bold">{paidCount}/{installments.length}</p>
                    <p className="text-xs text-gray-500">installments paid</p>
                  </div>
                </>
              ) : (
                <p className="text-center text-gray-400 py-8 text-sm">No recovery schedule yet</p>
              )}
            </GlassCard>
          </div>

          {applications.length > 0 && (
            <GlassCard className="p-6">
              <h3 className="font-semibold mb-4">Advance History</h3>
              <div className="space-y-3">
                {applications.map((app) => (
                  <motion.div key={app.id} whileHover={{ x: 4 }} className="flex items-center justify-between rounded-xl bg-white/50 px-4 py-3">
                    <div>
                      <p className="font-medium text-sm">{app.festival_name}</p>
                      <p className="text-xs text-gray-500">{formatDate(app.created_at)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sm">{formatCurrency(app.advance_amount)}</p>
                      <p className="text-xs" style={{ color: STATUS_CONFIG[app.status]?.color }}>
                        {STATUS_CONFIG[app.status]?.label}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </GlassCard>
          )}
        </>
      )}
    </motion.div>
  );
}
