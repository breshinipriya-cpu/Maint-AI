import React, { useState } from 'react';
import { 
  Bell, 
  CheckCheck, 
  ShieldAlert, 
  AlertTriangle, 
  Wrench, 
  Clock, 
  Info, 
  ExternalLink 
} from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

export default function NotificationCenter({ onNavigate }) {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [filter, setFilter] = useState('all');

  const getIcon = (type) => {
    switch (type) {
      case 'emergency':
        return <ShieldAlert className="w-5 h-5 text-rose-600" />;
      case 'sla_alert':
        return <AlertTriangle className="w-5 h-5 text-amber-600" />;
      case 'assignment':
        return <Wrench className="w-5 h-5 text-blue-600" />;
      case 'status_change':
        return <Clock className="w-5 h-5 text-indigo-600" />;
      default:
        return <Info className="w-5 h-5 text-slate-500" />;
    }
  };

  const filtered = notifications.filter(n => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    return n.type === filter;
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
              MODULE 3: ALERTS & NOTIFICATIONS
            </span>
            <span className="text-xs text-slate-400">• Real-Time Broadcasts</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Notification Center</h1>
          <p className="text-xs text-slate-500">
            Audit alerts, emergency escalations, assignment updates, and SLA deadline warnings.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All as Read ({unreadCount})
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto text-xs">
        {[
          { id: 'all', label: 'All Alerts' },
          { id: 'unread', label: `Unread (${unreadCount})` },
          { id: 'emergency', label: 'Emergencies' },
          { id: 'sla_alert', label: 'SLA Warnings' },
          { id: 'assignment', label: 'Assignments' },
          { id: 'status_change', label: 'Status Updates' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
              filter === tab.id
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            No notifications match the selected filter.
          </div>
        ) : (
          filtered.map(item => (
            <div
              key={item._id}
              onClick={() => {
                if (!item.read) markAsRead(item._id);
                if (item.link) onNavigate(item.link);
              }}
              className={`p-5 flex items-start gap-4 hover:bg-slate-50 cursor-pointer transition ${
                !item.read ? 'bg-blue-50/30' : ''
              }`}
            >
              <div className="p-2.5 rounded-xl bg-slate-100 shrink-0">
                {getIcon(item.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h4 className={`text-sm ${!item.read ? 'font-extrabold text-slate-900' : 'font-semibold text-slate-700'}`}>
                    {item.title}
                  </h4>
                  <span className="text-xs text-slate-400 font-mono shrink-0">
                    {new Date(item.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.message}
                </p>

                {item.link && (
                  <div className="mt-2 text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1">
                    Open Ticket Record <ExternalLink className="w-3 h-3" />
                  </div>
                )}
              </div>

              {!item.read && (
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 mt-2 shrink-0 animate-ping" />
              )}
            </div>
          ))
        )}
      </div>

    </div>
  );
}
