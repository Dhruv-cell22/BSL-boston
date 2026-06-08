import { motion } from 'framer-motion';
import { WORKFLOW_STEPS, STATUS_CONFIG } from '../../utils/constants';
import { Check, X } from 'lucide-react';

export default function WorkflowTimeline({ status, approvals = [] }) {
  const isRejected = status === 'hod_rejected';
  const currentStep = STATUS_CONFIG[status]?.step ?? 0;

  const getStepStatus = (index) => {
    if (isRejected && index === 1) return 'rejected';
    if (index < currentStep) return 'completed';
    if (index === currentStep) return 'active';
    return 'pending';
  };

  return (
    <div className="relative py-4">
      <div className="flex items-center justify-between">
        {WORKFLOW_STEPS.map((step, index) => {
          const stepStatus = getStepStatus(index);
          const isLast = index === WORKFLOW_STEPS.length - 1;

          return (
            <div key={step.key} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                    stepStatus === 'completed' ? 'border-success bg-success text-white' :
                    stepStatus === 'active' ? 'border-accent bg-accent text-white shadow-lg shadow-purple-500/30' :
                    stepStatus === 'rejected' ? 'border-red-500 bg-red-500 text-white' :
                    'border-gray-200 bg-white text-gray-400'
                  }`}
                >
                  {stepStatus === 'completed' && <Check size={16} />}
                  {stepStatus === 'rejected' && <X size={16} />}
                  {stepStatus === 'active' && (
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="h-3 w-3 rounded-full bg-white"
                    />
                  )}
                  {stepStatus === 'pending' && <span className="text-xs font-medium">{index + 1}</span>}
                </motion.div>
                <p className={`mt-2 text-xs font-medium text-center max-w-[80px] ${
                  stepStatus === 'active' ? 'text-accent' :
                  stepStatus === 'completed' ? 'text-success' :
                  stepStatus === 'rejected' ? 'text-red-500' :
                  'text-gray-400'
                }`}>
                  {step.label}
                </p>
              </div>
              {!isLast && (
                <div className="mx-2 h-0.5 flex-1">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: index * 0.15, duration: 0.5 }}
                    className={`h-full origin-left rounded ${
                      index < currentStep ? 'bg-success' : 'bg-gray-200'
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {approvals.length > 0 && (
        <div className="mt-6 space-y-2">
          {approvals.map((a) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-2 text-sm"
            >
              <span className={`font-medium ${a.action === 'rejected' ? 'text-red-500' : 'text-success'}`}>
                {a.action}
              </span>
              <span className="text-gray-500">by {a.reviewer_name}</span>
              {a.comments && <span className="text-gray-400">— {a.comments}</span>}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
