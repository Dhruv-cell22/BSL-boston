import { motion } from 'framer-motion';

export default function GlassCard({ children, className = '', hover = true, ...props }) {
  return (
    <motion.div
      className={`glass rounded-2xl shadow-lg shadow-purple-500/5 ${className}`}
      whileHover={hover ? { y: -2, boxShadow: '0 20px 40px rgba(124, 58, 237, 0.1)' } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
