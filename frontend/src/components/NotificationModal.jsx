import React from 'react';
import { Bell, CheckCheck, AlertTriangle, ShieldAlert, Wrench, Clock, Info, ExternalLink } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

export default function NotificationModal({ isOpen, onClose, onNavigate }) {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  if (!isOpen) return null;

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

  return (
    <div className="absolute right-0 top-14 w-96 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-blue-400" />
          <h4 className="font-bold text-sm">Notifications</h4>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 text-xs font-bold bg-rose-600 text-white rounded-full">
              {unreadCount} new
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="text-xs text-blue-300 hover:text-white flex items-center gap-1 transition"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
        )}
      </div>

      {/* Notifications list */}
      <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            No notifications right now.
          </div>
        ) : (
          notifications.map(item => (
            <div
              key={item._id}
              onClick={() => {
                if (!item.read) markAsRead(item._id);
                if (item.link && onNavigate) {
                  onNavigate(item.link);
                  onClose();
                }
              }}
              className={`p-3.5 flex gap-3 hover:bg-slate-50 cursor-pointer transition ${
                !item.read ? 'bg-blue-50/40' : ''
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {getIcon(item.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <h5 className={`text-xs truncate ${!item.read ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                    {item.title}
                  </h5>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {item.createdAt ? new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {item.message}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
        <button
          onClick={() => {
            if (onNavigate) onNavigate('/notifications');
            onClose();
          }}
          className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition"
        >
          View All Notifications →
        </button>
      </div>
    </div>
  );
}
