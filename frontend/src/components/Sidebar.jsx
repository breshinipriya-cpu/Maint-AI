import React from 'react';
import { 
  LayoutDashboard, 
  FilePlus2, 
  ListFilter, 
  Calendar, 
  Users, 
  Box, 
  BarChart3, 
  Bell, 
  Settings, 
  ShieldAlert, 
  CheckSquare, 
  Wrench,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

export default function Sidebar({ currentPath, onNavigate, isOpen, onClose }) {
  const { user, role } = useAuth();
  const { unreadCount } = useNotifications();

  const navItems = [
    // Dashboards based on role
    {
      group: 'Dashboards',
      items: [
        {
          id: '/admin',
          label: 'Admin Command',
          icon: LayoutDashboard,
          roles: ['admin'],
          badge: 'Executive'
        },
        {
          id: '/technician',
          label: 'Technician Hub',
          icon: Wrench,
          roles: ['technician'],
          badge: 'My Tasks'
        },
        {
          id: '/requester',
          label: 'Requester Portal',
          icon: CheckSquare,
          roles: ['requester'],
          badge: null
        }
      ]
    },
    // Core Modules
    {
      group: 'Request & Scheduling',
      items: [
        {
          id: '/submit-request',
          label: 'Submit Request',
          icon: FilePlus2,
          roles: ['admin', 'technician', 'requester'],
          highlight: true
        },
        {
          id: '/requests',
          label: 'Request Management',
          icon: ListFilter,
          roles: ['admin', 'technician', 'requester']
        },
        {
          id: '/calendar',
          label: 'Scheduling Calendar',
          icon: Calendar,
          roles: ['admin', 'technician']
        },
        {
          id: '/technicians',
          label: 'Technician Roster',
          icon: Users,
          roles: ['admin']
        },
        {
          id: '/assets',
          label: 'Assets & QR Codes',
          icon: Box,
          roles: ['admin', 'technician', 'requester']
        }
      ]
    },
    // Analytics & System
    {
      group: 'Intelligence & Control',
      items: [
        {
          id: '/analytics',
          label: 'Analytics & Reports',
          icon: BarChart3,
          roles: ['admin']
        },
        {
          id: '/notifications',
          label: 'Notification Center',
          icon: Bell,
          roles: ['admin', 'technician', 'requester'],
          badgeCount: unreadCount
        },
        {
          id: '/settings',
          label: 'System & Users',
          icon: Settings,
          roles: ['admin']
        }
      ]
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 z-40 md:hidden backdrop-blur-sm"
        />
      )}

      {/* Sidebar Container */}
      <aside className={`fixed md:sticky top-0 md:top-16 z-50 md:z-30 h-screen md:h-[calc(100vh-4rem)] w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out border-r border-slate-800 ${
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        
        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {navItems.map((group, gIdx) => {
            // Filter items by user role
            const visibleItems = group.items.filter(item => !item.roles || item.roles.includes(role));
            if (visibleItems.length === 0) return null;

            return (
              <div key={gIdx} className="space-y-1.5">
                <p className="px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  {group.group}
                </p>

                {visibleItems.map(item => {
                  const Icon = item.icon;
                  const isActive = currentPath === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onNavigate(item.id);
                        if (onClose) onClose();
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-bold'
                          : item.highlight
                            ? 'bg-slate-800/80 text-blue-400 hover:bg-slate-800 hover:text-white border border-blue-500/20'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 transition ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                        <span>{item.label}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {item.badge && (
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                            isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {item.badge}
                          </span>
                        )}

                        {item.badgeCount > 0 && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-rose-600 text-white font-bold animate-pulse">
                            {item.badgeCount}
                          </span>
                        )}

                        {item.highlight && !isActive && (
                          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Bottom AI engine indicator */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="text-[11px] font-bold text-white tracking-wide">MaintAI Smart Engine</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Real-time multi-factor priority & intelligent dispatch active.
            </p>
          </div>
        </div>

      </aside>
    </>
  );
}
