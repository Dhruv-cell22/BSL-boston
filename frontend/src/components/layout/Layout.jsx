import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, FileText, CheckSquare, Wallet, BarChart3,
  Settings, Users, Bot, Calendar, LogOut, Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from './NotificationBell';

const NAV_ITEMS = {
  employee: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/apply', icon: FileText, label: 'Apply' },
    { to: '/recovery', icon: Calendar, label: 'Recovery' },
    { to: '/ai-assistant', icon: Bot, label: 'AI Assistant' },
  ],
  hod: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/approvals', icon: CheckSquare, label: 'Approvals' },
    { to: '/reports', icon: BarChart3, label: 'Reports' },
  ],
  finance: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/finance', icon: Wallet, label: 'Finance' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/ai-assistant', icon: Bot, label: 'AI Insights' },
  ],
  admin: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin', icon: Settings, label: 'Settings' },
    { to: '/users', icon: Users, label: 'Users' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = NAV_ITEMS[user?.role] || NAV_ITEMS.employee;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="gradient-mesh min-h-screen">
      <aside className="fixed left-0 top-0 z-40 flex h-full w-64 flex-col glass border-r border-white/50">
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent shadow-lg shadow-purple-500/30">
            <Sparkles size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-primary leading-tight">Festival Advance</h1>
            <p className="text-[10px] font-medium text-accent tracking-wider uppercase">Bolton</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-accent text-white shadow-lg shadow-purple-500/25'
                    : 'text-gray-600 hover:bg-white/60'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-accent to-secondary text-sm font-bold text-white">
              {user?.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-[10px] text-gray-500 capitalize">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-2 rounded-xl px-4 py-2 text-sm text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="ml-64">
        <header className="sticky top-0 z-30 flex items-center justify-between glass border-b border-white/50 px-8 py-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="text-sm text-gray-500">Welcome back,</p>
            <h2 className="text-lg font-semibold">{user?.name}</h2>
          </motion.div>
          <NotificationBell />
        </header>
        <main className="p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
