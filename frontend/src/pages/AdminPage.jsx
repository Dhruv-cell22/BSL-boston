import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, Save } from 'lucide-react';
import { appAPI, authAPI } from '../services/api';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { formatCurrency } from '../utils/constants';

export default function AdminPage() {
  const [config, setConfig] = useState({});
  const [auditLogs, setAuditLogs] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    appAPI.getConfig().then(r => setConfig(r.data.data)).catch(() => {});
    authAPI.getAuditLogs().then(r => setAuditLogs(r.data.data)).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await appAPI.updateConfig(config);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      alert('Failed to save configuration');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Settings</h1>
        <p className="text-gray-500 mt-1">Configure festival advance policies and view audit logs</p>
      </div>

      <GlassCard className="p-6">
        <h3 className="font-semibold flex items-center gap-2 mb-6">
          <Settings size={18} /> Policy Configuration
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="text-xs font-medium text-gray-500">Advance Amount (₹)</label>
            <input
              type="number"
              value={config.advance_amount || ''}
              onChange={(e) => setConfig(c => ({ ...c, advance_amount: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500">Installment Count</label>
            <input
              type="number"
              value={config.installment_count || ''}
              onChange={(e) => setConfig(c => ({ ...c, installment_count: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500">Installment Amount (₹)</label>
            <input
              type="number"
              value={config.installment_amount || ''}
              onChange={(e) => setConfig(c => ({ ...c, installment_amount: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>
        </div>
        <div className="mt-4 rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
          Current policy: {formatCurrency(config.advance_amount || 5000)} advance recovered over {config.installment_count || 10} months at {formatCurrency(config.installment_amount || 500)}/month
        </div>
        <Button onClick={handleSave} loading={saving} className="mt-4">
          <Save size={16} /> {saved ? 'Saved!' : 'Save Configuration'}
        </Button>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="font-semibold mb-4">Audit Logs</h3>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {auditLogs.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No audit logs yet</p>
          ) : (
            auditLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-2 text-sm">
                <div>
                  <span className="font-medium">{log.action}</span>
                  {log.user_name && <span className="text-gray-500 ml-2">by {log.user_name}</span>}
                </div>
                <span className="text-xs text-gray-400">{new Date(log.created_at).toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      </GlassCard>
    </motion.div>
  );
}
