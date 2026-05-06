import React, { createContext, useContext, useState, useEffect } from 'react';
import { Notification, Transaction } from '../types';
import { useLanguage } from './LanguageContext';
import { transactionService } from '../services/budgetService';
import { useCategories } from './CategoryContext';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const { categories } = useCategories();
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('app-notifications');
    return saved ? JSON.parse(saved) : [];
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    localStorage.setItem('app-notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Subscribe to transactions to monitor triggers
  useEffect(() => {
    const unsubscribe = transactionService.subscribeToTransactions((data) => {
      setTransactions(data);
    });
    return () => unsubscribe();
  }, []);

  const addNotification = (notif: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotif: Notification = {
      ...notif,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => {
        // Prevent duplicate recent notifications of same type/title
        const lastNotif = prev[0];
        if (lastNotif && lastNotif.title === newNotif.title && lastNotif.message === newNotif.message) {
            return prev;
        }
        return [newNotif, ...prev];
    });
  };

  // Monitor Triggers
  useEffect(() => {
    if (transactions.length === 0) return;

    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // 1. Daily Reminder (Check if no transaction added today)
    // For demo purposes, we check if it's past 12 PM and no transaction added today
    const lastCheckDate = localStorage.getItem('last-daily-check');
    if (lastCheckDate !== today) {
      const addedToday = transactions.some(t => t.date === today);
      if (!addedToday) {
        // In a real app, this would be a push notification. 
        // Here we show it if the user opens the app in the evening.
        if (now.getHours() >= 12) {
          addNotification({
            title: t('notif_daily_reminder_title'),
            message: t('notif_daily_reminder_msg'),
            type: 'info'
          });
          localStorage.setItem('last-daily-check', today);
        }
      }
    }

    // 2. Budget Alert
    const monthExpenses = transactions
      .filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear && t.type === 'expense';
      })
      .reduce((sum, t) => sum + t.amount, 0);

    const totalBudget = categories.reduce((sum, c) => sum + c.budget, 0);
    
    if (monthExpenses >= totalBudget && totalBudget > 0) {
       const lastBudgetAlert = localStorage.getItem('last-budget-alert-month');
       const alertKey = `${currentMonth}-${currentYear}`;
       if (lastBudgetAlert !== alertKey) {
         addNotification({
           title: t('notif_budget_alert_title'),
           message: t('notif_budget_alert_msg'),
           type: 'alert'
         });
         localStorage.setItem('last-budget-alert-month', alertKey);
       }
    }

    // 3. Bill Due Reminders (Look for "Bill" in description or recurring category)
    // We can simulate this by checking upcoming "Bill" transactions if we had a planning feature.
    // For now, let's just trigger it if they haven't paid a common bill category this month.
    const billCategories = ['Utilities', 'Rent', 'Insurance'];
    billCategories.forEach(catName => {
        const hasPaidThisMonth = transactions.some(t => {
            const d = new Date(t.date);
            return d.getMonth() === currentMonth && d.getFullYear() === currentYear && t.category === catName;
        });

        if (!hasPaidThisMonth) {
            const lastBillCheck = localStorage.getItem(`last-bill-check-${catName}`);
            const checkKey = `${currentMonth}-${currentYear}`;
            if (lastBillCheck !== checkKey && now.getDate() >= 20) { // Assume bills are due end of month
                addNotification({
                    title: t('notif_bill_due_title'),
                    message: `${catName} ${t('notif_bill_due_msg')}`,
                    type: 'warning'
                });
                localStorage.setItem(`last-bill-check-${catName}`, checkKey);
            }
        }
    });

  }, [transactions, categories, t]);

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, addNotification, markAsRead, markAllAsRead, clearNotifications }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
