import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ApplyPage from './pages/ApplyPage';
import ApprovalsPage from './pages/ApprovalsPage';
import FinancePage from './pages/FinancePage';
import RecoveryPage from './pages/RecoveryPage';
import AIAssistantPage from './pages/AIAssistantPage';
import AnalyticsPage from './pages/AnalyticsPage';
import AdminPage from './pages/AdminPage';
import UsersPage from './pages/UsersPage';
import ReportsPage from './pages/ReportsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/apply" element={<ProtectedRoute roles={['employee']}><ApplyPage /></ProtectedRoute>} />
            <Route path="/recovery" element={<ProtectedRoute roles={['employee']}><RecoveryPage /></ProtectedRoute>} />
            <Route path="/ai-assistant" element={<AIAssistantPage />} />
            <Route path="/approvals" element={<ProtectedRoute roles={['hod']}><ApprovalsPage /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute roles={['hod']}><ReportsPage /></ProtectedRoute>} />
            <Route path="/finance" element={<ProtectedRoute roles={['finance']}><FinancePage /></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute roles={['admin', 'finance']}><AnalyticsPage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminPage /></ProtectedRoute>} />
            <Route path="/users" element={<ProtectedRoute roles={['admin']}><UsersPage /></ProtectedRoute>} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
