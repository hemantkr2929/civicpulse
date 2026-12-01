import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { Bell, CheckCheck, Clock, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export const NotificationDrawer = ({ isOpen, onClose }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      setLoading(true);
      const res = await api.getNotifications();
      if (res.success && res.data) {
        setNotifications(res.data);
      }
    } catch {
      // Ignored
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNotifs();
    }
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkOneRead = async (id) => {
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (e) {
      console.error(e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-14 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden text-slate-100">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-cyan-400" />
          <h4 className="font-bold text-sm">Notifications</h4>
          <span className="bg-cyan-500/20 text-cyan-400 text-xs px-2 py-0.5 rounded-full font-mono">
            {notifications.filter((n) => !n.isRead).length} new
          </span>
        </div>
        {notifications.some((n) => !n.isRead) && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-medium"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-800/60">
        {loading ? (
          <div className="p-6 text-center text-slate-500 text-xs">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">No notifications yet.</div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && handleMarkOneRead(n.id)}
              className={`p-3.5 hover:bg-slate-800/40 transition-colors cursor-pointer ${
                !n.isRead ? 'bg-cyan-950/20 border-l-2 border-cyan-400' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <span className="font-semibold text-xs text-slate-200 line-clamp-1">
                  {n.title}
                </span>
                <span className="text-[10px] text-slate-500 flex items-center gap-1 shrink-0">
                  <Clock className="w-2.5 h-2.5" />
                  {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2 mb-2 leading-relaxed">
                {n.message}
              </p>
              {n.complaintId && (
                <Link
                  to={`/complaints/${n.complaintId}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-400 hover:underline"
                >
                  <span>Track resolution progress</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </Link>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
