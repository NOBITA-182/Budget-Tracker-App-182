import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, X, Trash2, CheckCircle, AlertCircle, Info, Clock } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { useLanguage } from '../context/LanguageContext';
import { cn } from '../lib/utils';

interface NotificationTrayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationTray({ isOpen, onClose }: NotificationTrayProps) {
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearNotifications } = useNotifications();
  const { t } = useLanguage();

  const getIcon = (type: string) => {
    switch (type) {
      case 'alert': return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'warning': return <Clock className="w-5 h-5 text-orange-500" />;
      default: return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-[var(--bg-main)] shadow-2xl z-[70] overflow-hidden flex flex-col"
          >
            <div className="p-6 border-b border-gray-100 dark:border-white/5 flex items-center justify-between bg-white dark:bg-gray-900">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-gold/10 rounded-xl flex items-center justify-center">
                  <Bell className="w-5 h-5 text-brand-gold" />
                </div>
                <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Notifications</h2>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="p-2 text-brand-gold hover:bg-brand-gold/10 rounded-lg transition-colors flex items-center gap-2"
                    title="Mark all as read"
                  >
                    <CheckCircle className="w-5 h-5" />
                  </button>
                )}
                {notifications.length > 0 && (
                  <button 
                    onClick={clearNotifications}
                    className="p-2 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
                <button 
                  onClick={onClose}
                  className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {notifications.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                  <Bell className="w-16 h-16 mb-4" />
                  <p className="font-bold">No notifications yet</p>
                  <p className="text-sm">We'll let you know when something important happens.</p>
                </div>
              ) : (
                notifications.map((notif, idx) => (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => markAsRead(notif.id)}
                    className={cn(
                      "p-5 rounded-[2rem] border transition-all cursor-pointer relative group",
                      notif.read 
                        ? "bg-white dark:bg-gray-900 border-gray-100 dark:border-white/5 opacity-60" 
                        : "bg-white dark:bg-gray-900 border-brand-gold/20 shadow-lg shadow-brand-gold/5"
                    )}
                  >
                    <div className="flex gap-4">
                      <div className="mt-1">
                        {getIcon(notif.type)}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-black text-gray-900 dark:text-white leading-tight">
                            {notif.title}
                          </h3>
                          <span className="text-[10px] font-bold text-gray-400 uppercase">
                            {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                          {notif.message}
                        </p>
                      </div>
                    </div>
                    {!notif.read && (
                      <div className="absolute top-4 right-4 w-2 h-2 bg-brand-gold rounded-full" />
                    )}
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
