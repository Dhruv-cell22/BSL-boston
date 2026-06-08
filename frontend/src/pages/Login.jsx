import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotMsg, setForgotMsg] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password, rememberMe);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setForgotMsg('');
    try {
      const { authAPI } = await import('../services/api');
      const res = await authAPI.forgotPassword(email);
      setForgotMsg(res.data.message);
    } catch {
      setForgotMsg('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="gradient-mesh flex min-h-screen">
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        className="hidden lg:flex lg:w-1/2 flex-col justify-center px-16"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent shadow-xl shadow-purple-500/30">
            <Sparkles size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Festival Advance Bolton</h1>
            <p className="text-sm text-gray-500">AI-Enabled Enterprise Platform</p>
          </div>
        </div>
        <h2 className="text-4xl font-bold leading-tight text-primary">
          Modernize your<br />
          <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
            Festival Advance
          </span><br />
          workflow
        </h2>
        <p className="mt-4 max-w-md text-gray-500 leading-relaxed">
          Streamlined approvals, intelligent document validation, and real-time recovery tracking — all in one premium experience.
        </p>
        <div className="mt-8 flex gap-4">
          {['₹5,000 Advance', '10 Installments', 'AI Assistant'].map((tag) => (
            <span key={tag} className="glass rounded-full px-4 py-1.5 text-xs font-medium text-accent">
              {tag}
            </span>
          ))}
        </div>
      </motion.div>

      <div className="flex flex-1 items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-md"
        >
          <div className="glass rounded-3xl p-8 shadow-2xl shadow-purple-500/10">
            <h3 className="text-xl font-bold">{forgotMode ? 'Reset Password' : 'Sign in'}</h3>
            <p className="mt-1 text-sm text-gray-500">
              {forgotMode ? 'Enter your email to receive a reset link' : 'Access your Festival Advance portal'}
            </p>

            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </motion.div>
            )}
            {forgotMsg && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-600">
                {forgotMsg}
              </motion.div>
            )}

            <form onSubmit={forgotMode ? handleForgot : handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-500">Email</label>
                <div className="relative mt-1">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white/80 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
                    placeholder="you@bolton.com"
                    required
                  />
                </div>
              </div>

              {!forgotMode && (
                <div>
                  <label className="text-xs font-medium text-gray-500">Password</label>
                  <div className="relative mt-1">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-white/80 py-3 pl-10 pr-10 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              )}

              {!forgotMode && (
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-gray-500">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-gray-300 text-accent focus:ring-accent"
                    />
                    Remember me
                  </label>
                  <button type="button" onClick={() => setForgotMode(true)} className="text-sm text-accent hover:underline">
                    Forgot password?
                  </button>
                </div>
              )}

              <Button type="submit" loading={loading} className="w-full" size="lg">
                {forgotMode ? 'Send Reset Link' : 'Sign In'}
              </Button>

              {forgotMode && (
                <button type="button" onClick={() => setForgotMode(false)} className="w-full text-sm text-gray-500 hover:text-accent">
                  Back to sign in
                </button>
              )}
            </form>

            <div className="mt-6 rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-medium text-gray-500 mb-2">Demo Accounts</p>
              <div className="space-y-1 text-xs text-gray-400">
                <p>employee@bolton.com · hod@bolton.com · finance@bolton.com · admin@bolton.com</p>
                <p>Password: password123</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
