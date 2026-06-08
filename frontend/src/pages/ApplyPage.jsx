import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Sparkles, CheckCircle, AlertTriangle, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { appAPI, analyticsAPI } from '../services/api';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { formatCurrency } from '../utils/constants';

const FESTIVALS = ['Diwali', 'Holi', 'Eid', 'Christmas', 'Pongal', 'Onam', 'Other'];

export default function ApplyPage() {
  const { user } = useAuth();
  const [config, setConfig] = useState({});
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    festival_name: '',
    advance_amount: 5000,
    reason: '',
    declaration: false,
  });
  const [file, setFile] = useState(null);
  const [validation, setValidation] = useState(null);
  const [validating, setValidating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    appAPI.getConfig().then(r => {
      setConfig(r.data.data);
      setForm(f => ({ ...f, advance_amount: parseFloat(r.data.data.advance_amount) }));
    });
  }, []);

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const runValidation = async () => {
    setValidating(true);
    try {
      const res = await analyticsAPI.validateDocument({
        employee_id: user.employee_id,
        employee_name: user.name,
        department_code: user.department_code,
        festival_name: form.festival_name,
        advance_amount: form.advance_amount,
        reason: form.reason,
      });
      setValidation(res.data.data);
      if (res.data.data.valid) setStep(3);
    } catch {
      setError('Validation failed');
    } finally {
      setValidating(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('festival_name', form.festival_name);
      fd.append('advance_amount', form.advance_amount);
      fd.append('reason', form.reason);
      fd.append('declaration', 'true');
      if (file) fd.append('document', file);
      if (validation) fd.append('document_validation', JSON.stringify(validation));
      await appAPI.submitApplication(fd);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center justify-center min-h-[60vh]">
        <GlassCard className="p-12 text-center max-w-md">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}>
            <CheckCircle size={64} className="mx-auto text-success mb-4" />
          </motion.div>
          <h2 className="text-2xl font-bold">Application Submitted!</h2>
          <p className="text-gray-500 mt-2">Your festival advance request is now with your HOD for review.</p>
          <Button className="mt-6" onClick={() => window.location.href = '/dashboard'}>View Dashboard</Button>
        </GlassCard>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Apply for Festival Advance</h1>
        <p className="text-gray-500 mt-1">Complete your application in a few simple steps</p>
      </div>

      <div className="flex gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className={`h-1 flex-1 rounded-full transition-colors ${step >= s ? 'bg-accent' : 'bg-gray-200'}`} />
        ))}
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <GlassCard className="p-6 space-y-5">
              <h3 className="font-semibold flex items-center gap-2"><FileText size={18} /> Application Details</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-500">Employee ID</label>
                  <input value={user?.employee_id || ''} disabled className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Employee Name</label>
                  <input value={user?.name || ''} disabled className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Department</label>
                  <input value={user?.department_name || ''} disabled className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Advance Amount</label>
                  <input
                    type="number"
                    value={form.advance_amount}
                    max={config.advance_amount}
                    onChange={(e) => update('advance_amount', parseFloat(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">Max: {formatCurrency(config.advance_amount || 5000)}</p>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-500">Festival</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FESTIVALS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => update('festival_name', f)}
                      className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                        form.festival_name === f ? 'bg-accent text-white shadow-lg shadow-purple-500/25' : 'bg-white border border-gray-200 text-gray-600 hover:border-accent'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-500">Reason</label>
                <textarea
                  value={form.reason}
                  onChange={(e) => update('reason', e.target.value)}
                  rows={3}
                  className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 resize-none"
                  placeholder="Brief reason for festival advance..."
                />
              </div>

              <Button
                onClick={() => form.festival_name && form.reason ? setStep(2) : setError('Please fill all required fields')}
                className="w-full"
              >
                Continue
              </Button>
            </GlassCard>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <GlassCard className="p-6 space-y-5">
              <h3 className="font-semibold flex items-center gap-2"><Upload size={18} /> Upload Document</h3>

              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white/50 py-12 cursor-pointer hover:border-accent transition-colors">
                <Upload size={32} className="text-gray-400 mb-2" />
                <p className="text-sm font-medium">{file ? file.name : 'Drop file or click to upload'}</p>
                <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG up to 5MB</p>
                <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0])} />
              </label>

              <div className="flex items-start gap-3 rounded-xl bg-purple-50 p-4">
                <Sparkles size={18} className="text-accent mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-accent">AI Document Validator</p>
                  <p className="text-xs text-gray-500 mt-1">Our AI will verify your document for missing fields, invalid data, and duplicate request risks.</p>
                </div>
              </div>

              {validation && (
                <div className={`rounded-xl p-4 ${validation.valid ? 'bg-green-50' : 'bg-red-50'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {validation.valid ? <CheckCircle size={16} className="text-success" /> : <AlertTriangle size={16} className="text-red-500" />}
                    <span className="text-sm font-medium">{validation.summary}</span>
                    <span className="ml-auto text-xs font-bold">{validation.score}%</span>
                  </div>
                  {validation.issues?.map((issue, i) => (
                    <p key={i} className="text-xs text-red-600 ml-6">• {issue}</p>
                  ))}
                  {validation.warnings?.map((w, i) => (
                    <p key={i} className="text-xs text-warning ml-6">• {w}</p>
                  ))}
                </div>
              )}

              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(1)} className="flex-1">Back</Button>
                <Button onClick={runValidation} loading={validating} className="flex-1">
                  <Sparkles size={16} /> Validate with AI
                </Button>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <GlassCard className="p-6 space-y-5">
              <h3 className="font-semibold">Review & Submit</h3>

              <div className="space-y-3 rounded-xl bg-gray-50 p-4 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Festival</span><span className="font-medium">{form.festival_name}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Amount</span><span className="font-medium">{formatCurrency(form.advance_amount)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Recovery</span><span className="font-medium">{config.installment_count} × {formatCurrency(config.installment_amount || 500)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Reason</span><span className="font-medium text-right max-w-[200px]">{form.reason}</span></div>
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.declaration}
                  onChange={(e) => update('declaration', e.target.checked)}
                  className="mt-1 rounded border-gray-300 text-accent focus:ring-accent"
                />
                <span className="text-sm text-gray-600">
                  I declare that the information provided is accurate and I agree to the recovery of {formatCurrency(form.advance_amount)} in {config.installment_count || 10} monthly installments.
                </span>
              </label>

              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(2)} className="flex-1">Back</Button>
                <Button
                  onClick={handleSubmit}
                  loading={submitting}
                  disabled={!form.declaration}
                  className="flex-1"
                >
                  Submit Application
                </Button>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
