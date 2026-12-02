import React, { useState } from 'react';
import { Wrench, Bell, LogOut, User, Shield, HardHat, UserCheck, Menu, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import NotificationModal from './NotificationModal';

export default function Navbar({ onNavigate, onToggleSidebar }) {
  const { user, role, logout, switchDemoRole, demoMode, toggleDemoMode } = useAuth();
  const { unreadCount } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);

  const handleRoleSwitch = async (targetRole) => {
    try {
      setSwitchingRole(true);
      await switchDemoRole(targetRole);
      if (onNavigate) {
        if (targetRole === 'admin') onNavigate('/admin');
        else if (targetRole === 'technician') onNavigate('/technician');
        else onNavigate('/requester');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSwitchingRole(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="flex items-center justify-between px-4 sm:px-6 h-16">
        
        {/* Left: Mobile Menu toggle + Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div 
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition transform">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 text-lg tracking-tight">Maint<span className="text-blue-600">AI</span></span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-mono">v2.4</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden sm:block">Intelligent Maintenance & Scheduling System</p>
            </div>
          </div>
        </div>

        {/* Center: Demo Mode Role Switcher vs Production RBAC Indicator */}
        {demoMode ? (
          <div className="hidden lg:flex items-center gap-1.5 bg-amber-50/90 p-1.5 rounded-xl border border-amber-200 shadow-sm animate-fade-in">
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              Faculty Demo
            </div>
            
            <button
              onClick={() => handleRoleSwitch('admin')}
              disabled={switchingRole}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                role === 'admin' 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Admin (Elena)
            </button>

            <button
              onClick={() => handleRoleSwitch('technician')}
              disabled={switchingRole}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                role === 'technician' 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <HardHat className="w-3.5 h-3.5" />
              Tech (Alex)
            </button>

            <button
              onClick={() => handleRoleSwitch('requester')}
              disabled={switchingRole}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                role === 'requester' 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Requester (David)
            </button>
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-medium text-slate-500">Security Mode:</span>
            <span className="text-xs font-bold text-slate-800">Production RBAC</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
              role === 'admin' ? 'bg-purple-100 text-purple-700 border border-purple-200' :
              role === 'technician' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
              'bg-slate-200 text-slate-700 border border-slate-300'
            }`}>
              {role}
            </span>
          </div>
        )}

        {/* Right: Demo Toggle, Notifications, User Profile & Logout */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          
          {/* Faculty Demo Mode Quick Toggle */}
          <button
            onClick={toggleDemoMode}
            title={demoMode ? "Disable Demo Mode (Return to strict production RBAC)" : "Enable Faculty Demo Mode for quick evaluation"}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition border ${
              demoMode
                ? 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200 shadow-sm'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${demoMode ? 'text-amber-600' : 'text-slate-400'}`} />
            <span className="hidden xl:inline">{demoMode ? 'Demo Mode: ON' : 'Faculty Demo'}</span>
          </button>

          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(prev => !prev)}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 relative transition"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            <NotificationModal
              isOpen={showNotifications}
              onClose={() => setShowNotifications(false)}
              onNavigate={onNavigate}
            />
          </div>

          <div className="h-6 w-px bg-slate-200 hidden sm:block" />

          {/* User info */}
          <div className="flex items-center gap-2.5">
            <div className="hidden md:block text-right">
              <div className="text-xs font-bold text-slate-900 leading-tight">{user?.name}</div>
              <div className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider">{user?.role}</div>
            </div>

            <div className="w-9 h-9 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-sm overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                user?.name?.charAt(0) || 'U'
              )}
            </div>

            {/* Prominent, explicit Logout Button */}
            <button
              onClick={logout}
              title="Sign Out of Session"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>

        </div>

      </div>
    </header>
  );
}
