import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Sparkles, TrendingUp, AlertTriangle, Info } from 'lucide-react';
import { analyticsAPI } from '../services/api';
import GlassCard from '../components/ui/GlassCard';
import KPICard from '../components/ui/KPICard';

const COLORS = ['#7C3AED', '#06B6D4', '#22C55E', '#F59E0B', '#EF4444'];

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [insights, setInsights] = useState([]);

  useEffect(() => {
    Promise.all([
      analyticsAPI.getAnalytics(),
      analyticsAPI.getInsights(),
    ]).then(([a, i]) => {
      setAnalytics(a.data.data);
      setInsights(i.data.data);
    }).catch(() => {});
  }, []);

  if (!analytics) return <div className="text-center py-20 text-gray-400">Loading analytics...</div>;

  const severityIcon = {
    info: Info,
    warning: AlertTriangle,
    success: TrendingUp,
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
        <p className="text-gray-500 mt-1">Insights and trends across festival advance operations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPICard title="Total Applications" value={analytics.totalApplications} color="#7C3AED" delay={0} />
        <KPICard title="Approval Rate" value={analytics.approvalRate} suffix="%" color="#22C55E" delay={0.1} />
        <KPICard title="Rejection Rate" value={analytics.rejectionRate} suffix="%" color="#EF4444" delay={0.2} />
        <KPICard title="Pending 3+ Days" value={analytics.pendingOver3Days} color="#F59E0B" delay={0.3} />
      </div>

      {insights.length > 0 && (
        <GlassCard className="p-6">
          <h3 className="font-semibold flex items-center gap-2 mb-4">
            <Sparkles size={18} className="text-accent" /> AI Insights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {insights.map((insight, i) => {
              const Icon = severityIcon[insight.severity] || Info;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-3 rounded-xl bg-purple-50/50 p-4"
                >
                  <Icon size={18} className="text-accent mt-0.5 shrink-0" />
                  <p className="text-sm">{insight.message}</p>
                </motion.div>
              );
            })}
          </div>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <h3 className="font-semibold mb-4">Applications by Department</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={analytics.byDepartment}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="department_name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#7C3AED" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="font-semibold mb-4">Monthly Trend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={analytics.monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#06B6D4" strokeWidth={2} dot={{ fill: '#06B6D4' }} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="font-semibold mb-4">Application Status</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={analytics.statusCounts}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                dataKey="count"
                nameKey="status"
                label={({ status, count }) => `${status}: ${count}`}
              >
                {analytics.statusCounts.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="font-semibold mb-4">Recovery Status</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={analytics.recoveryStats} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="status" type="category" tick={{ fontSize: 11 }} width={70} />
              <Tooltip />
              <Bar dataKey="count" fill="#22C55E" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>
    </motion.div>
  );
}
