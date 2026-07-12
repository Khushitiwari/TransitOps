import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell, ShieldAlert, Route, Wrench, Info, CheckCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../ui/Button.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
} from '../../api/notifications.js';
import { getErrorMessage } from '../../api/client.js';
import { ROUTES } from '../../utils/constants.js';
import { formatRelativeTime } from '../../utils/format.js';
import { text, bg, border } from '../../utils/theme.js';

const TYPE_ICONS = {
  LICENSE_EXPIRY: ShieldAlert,
  TRIP_STATUS: Route,
  MAINTENANCE: Wrench,
  SYSTEM: Info,
};

const TYPE_COLORS = {
  LICENSE_EXPIRY: 'text-amber-600 dark:text-amber-400',
  TRIP_STATUS: 'text-blue-600 dark:text-blue-400',
  MAINTENANCE: 'text-orange-600 dark:text-orange-400',
  SYSTEM: 'text-slate-500 dark:text-slate-400',
};

function getNotificationRoute(notification) {
  switch (notification.type) {
    case 'LICENSE_EXPIRY':
      return notification.relatedEntityId
        ? `${ROUTES.DRIVERS}?highlight=${notification.relatedEntityId}`
        : ROUTES.DRIVERS;
    case 'TRIP_STATUS':
      return ROUTES.TRIPS;
    case 'MAINTENANCE':
      return ROUTES.MAINTENANCE;
    default:
      return null;
  }
}

export default function NotificationBell() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const count = await getUnreadCount();
      setUnreadCount(count);
    } catch {
      /* polling — ignore transient errors */
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getNotifications({ page: 1, limit: 20 });
      setNotifications(data.notifications ?? []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  useEffect(() => {
    if (open) fetchNotifications();
  }, [open, fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleClickNotification = async (notification) => {
    if (!notification.isRead) {
      try {
        await markNotificationRead(notification.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notification.id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    }
    const route = getNotificationRoute(notification);
    if (route) {
      setOpen(false);
      navigate(route);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`relative rounded-lg p-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 ${text.primary}`}
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.15 }}
            className={`absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border shadow-lg sm:w-96 ${border.default} ${bg.surface}`}
          >
            <div className={`flex items-center justify-between border-b px-4 py-3 ${border.default}`}>
              <h3 className={`font-semibold ${text.primary}`}>Notifications</h3>
              {unreadCount > 0 && (
                <Button variant="ghost" size="sm" onClick={handleMarkAllRead} className="gap-1 text-xs">
                  <CheckCheck size={14} />
                  Mark all as read
                </Button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {loading ? (
                <div className={`py-8 text-center text-sm ${text.muted}`}>Loading…</div>
              ) : notifications.length === 0 ? (
                <div className="p-4">
                  <EmptyState
                    icon={Bell}
                    title="You're all caught up"
                    message="No notifications to show right now."
                  />
                </div>
              ) : (
                <ul>
                  {notifications.map((n) => {
                    const Icon = TYPE_ICONS[n.type] || Info;
                    return (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => handleClickNotification(n)}
                          className={`flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                            !n.isRead ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : ''
                          }`}
                        >
                          <Icon size={18} className={`mt-0.5 shrink-0 ${TYPE_COLORS[n.type] || TYPE_COLORS.SYSTEM}`} />
                          <div className="min-w-0 flex-1">
                            <p className={`text-sm ${!n.isRead ? 'font-semibold' : 'font-medium'} ${text.primary}`}>
                              {n.title}
                            </p>
                            <p className={`mt-0.5 truncate text-xs ${text.muted}`}>{n.message}</p>
                            <p className={`mt-1 text-[10px] ${text.muted}`}>{formatRelativeTime(n.createdAt)}</p>
                          </div>
                          {!n.isRead && (
                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
