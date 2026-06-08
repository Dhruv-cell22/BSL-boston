import { motion } from 'framer-motion';
import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';

export default function KPICard({ title, value, suffix = '', icon: Icon, color = '#7C3AED', delay = 0 }) {
  const animated = useAnimatedCounter(typeof value === 'number' ? value : 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="glass rounded-2xl p-6 shadow-lg shadow-purple-500/5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-primary">
            {typeof value === 'number' ? animated : value}{suffix}
          </p>
        </div>
        {Icon && (
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${color}15` }}
          >
            <Icon size={22} style={{ color }} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
