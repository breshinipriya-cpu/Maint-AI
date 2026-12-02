import React, { useState, useEffect } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { useNotifications } from './context/NotificationContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import TechnicianDashboard from './pages/TechnicianDashboard';
import RequesterDashboard from './pages/RequesterDashboard';
import SubmitRequest from './pages/SubmitRequest';
import RequestList from './pages/RequestList';
import RequestDetail from './pages/RequestDetail';
import TechnicianManagement from './pages/TechnicianManagement';
import SchedulingCalendar from './pages/SchedulingCalendar';
import AssetManagement from './pages/AssetManagement';
import NotificationCenter from './pages/NotificationCenter';
import AnalyticsReports from './pages/AnalyticsReports';
import Settings from './pages/Settings';

const ROLE_PERMISSIONS = {
  admin: [
    '/admin',
    '/submit-request',
    '/requests',
    '/requests/detail',
    '/technicians',
    '/calendar',
    '/assets',
    '/notifications',
    '/analytics',
    '/settings'
  ],
  technician: [
    '/technician',
    '/submit-request',
    '/requests',
    '/requests/detail',
    '/calendar',
    '/assets',
    '/notifications'
  ],
  requester: [
    '/requester',
    '/submit-request',
    '/requests',
    '/requests/detail',
    '/assets',
    '/notifications'
  ]
};

const ROLE_DEFAULT_DASHBOARDS = {
  admin: '/admin',
  technician: '/technician',
  requester: '/requester'
};

export default function App() {
  const { user, role, isAuthenticated, loading } = useAuth();
  const { toast } = useNotifications();

  // Navigation state (path and optional param)
  const [currentPath, setCurrentPath] = useState('/admin');
  const [detailRequestId, setDetailRequestId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Automatically sync dashboard route when role changes
  useEffect(() => {
    if (isAuthenticated && role) {
      const allowed = ROLE_PERMISSIONS[role] || [];
      if (!allowed.includes(currentPath)) {
        setCurrentPath(ROLE_DEFAULT_DASHBOARDS[role] || '/requester');
      }
    }
  }, [role, isAuthenticated]);

  const navigate = (path) => {
    if (path.startsWith('/requests/')) {
      const id = path.replace('/requests/', '');
      setDetailRequestId(id);
      setCurrentPath('/requests/detail');
    } else {
      setDetailRequestId(null);
      setCurrentPath(path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="font-extrabold tracking-tight text-lg">Maint<span className="text-blue-400">AI</span></p>
          <p className="text-xs text-slate-400">Initializing Intelligent Operations Suite...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={(userRole) => {
      const target = ROLE_DEFAULT_DASHBOARDS[userRole] || '/requester';
      setCurrentPath(target);
    }} />;
  }

  const renderActivePage = () => {
    const allowed = ROLE_PERMISSIONS[role] || [];
    if (!allowed.includes(currentPath)) {
      const homePath = ROLE_DEFAULT_DASHBOARDS[role] || '/requester';
      return (
        <div className="max-w-xl mx-auto my-12 p-8 bg-white rounded-3xl border border-rose-200 shadow-xl text-center space-y-5 animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-inner">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-rose-100 text-rose-800 uppercase tracking-wider">
              Access Restricted • HTTP 403 Forbidden
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-3">Unauthorized Section</h2>
            <p className="text-xs text-slate-500 mt-2 max-w-md mx-auto leading-relaxed">
              Your authenticated enterprise role <strong className="text-slate-800 uppercase font-mono">[{role}]</strong> does not have authorization to view <code className="text-blue-600 font-mono font-bold">{currentPath}</code>.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-left text-slate-600 space-y-1.5">
            <div className="font-bold text-slate-800">Role-Based Access Policy:</div>
            <p className="text-[11px] text-slate-500">
              • <strong>Technicians</strong> are scoped to assigned work orders, scheduling calendar, and field repair evidence.
            </p>
            <p className="text-[11px] text-slate-500">
              • <strong>Requesters</strong> are scoped to their personal tickets, asset passports, and submission portal.
            </p>
            <p className="text-[11px] text-slate-500">
              • <strong>Administrators</strong> have exclusive access to command metrics, technician roster management, and user provisioning.
            </p>
          </div>

          <button
            onClick={() => navigate(homePath)}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/30 transition transform hover:-translate-y-0.5"
          >
            Return to Authorized Dashboard
          </button>
        </div>
      );
    }

    switch (currentPath) {
      case '/admin':
        return <AdminDashboard onNavigate={navigate} />;
      case '/technician':
        return <TechnicianDashboard onNavigate={navigate} />;
      case '/requester':
        return <RequesterDashboard onNavigate={navigate} />;
      case '/submit-request':
        return <SubmitRequest onNavigate={navigate} />;
      case '/requests':
        return <RequestList onNavigate={navigate} />;
      case '/requests/detail':
        return <RequestDetail requestId={detailRequestId} onNavigate={navigate} />;
      case '/technicians':
        return <TechnicianManagement onNavigate={navigate} />;
      case '/calendar':
        return <SchedulingCalendar onNavigate={navigate} />;
      case '/assets':
        return <AssetManagement onNavigate={navigate} />;
      case '/notifications':
        return <NotificationCenter onNavigate={navigate} />;
      case '/analytics':
        return <AnalyticsReports onNavigate={navigate} />;
      case '/settings':
        return <Settings onNavigate={navigate} />;
      default:
        return <AdminDashboard onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Toast Notification Alert Banner */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-fade-in text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar 
        onNavigate={navigate} 
        onToggleSidebar={() => setSidebarOpen(prev => !prev)} 
      />

      {/* Main Layout: Sidebar + Page Content */}
      <div className="flex-1 flex">
        <Sidebar
          currentPath={currentPath === '/requests/detail' ? '/requests' : currentPath}
          onNavigate={navigate}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {renderActivePage()}
        </main>
      </div>

    </div>
  );
}
