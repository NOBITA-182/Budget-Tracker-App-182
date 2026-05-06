import React, { useEffect, useState } from 'react';
import { auth } from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { SummaryCards } from './components/SummaryCards';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { QuickActions } from './components/QuickActions';
import { SpendingBreakdown } from './components/SpendingBreakdown';
import { AISuggestions } from './components/AISuggestions';
import { ProfileScreen } from './components/ProfileScreen';
import { BottomNav, TabType } from './components/BottomNav';
import { AnalyticsScreen } from './components/AnalyticsScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { QRScanner } from './components/QRScanner';
import { NotificationTray } from './components/NotificationTray';
import { AuthScreen } from './components/AuthScreen';
import { transactionService } from './services/budgetService';
import { Transaction, TransactionType } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LogIn, 
  Sparkles, 
  User as UserIcon, 
  Bell, 
  ChevronLeft, 
  Moon, 
  Sun, 
  Settings 
} from 'lucide-react';

type Screen = TabType | 'scan' | 'settings';

import { CurrencyProvider, useCurrency } from './context/CurrencyContext';
import { CategoryProvider } from './context/CategoryContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';

import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { NotificationProvider, useNotifications } from './context/NotificationContext';

function BudgetApp() {
  const { currency } = useCurrency();
  const { isDark } = useTheme();
  const { t } = useLanguage();
  const { unreadCount } = useNotifications();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<Screen>('home');
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [initialTransactionType, setInitialTransactionType] = useState<TransactionType | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const unsubscribe = transactionService.subscribeToTransactions((data) => {
        setTransactions(data);
      });
      return () => unsubscribe();
    } else {
      setTransactions([]);
    }
  }, [user]);

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalBalance = totalIncome - totalExpenses;

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-gold border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] pb-32 transition-colors duration-300">
      {/* Header */}
      {activeTab !== 'scan' && activeTab !== 'settings' && (
        <header className="max-w-2xl mx-auto p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <button 
                onClick={() => setActiveTab('profile')}
                className="focus:outline-none transition-transform active:scale-95"
              >
                <div className="w-10 h-10 rounded-2xl shadow-sm border-2 border-white dark:border-gray-800 hover:border-brand-gold transition-colors overflow-hidden bg-brand-gold/10 flex items-center justify-center">
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserIcon className="w-5 h-5 text-brand-gold" />
                  )}
                </div>
              </button>
              <div>
                <p className="text-[8px] font-black text-brand-gold uppercase tracking-[0.2em] mb-0.5">
                  FINOVA
                </p>
                <h2 className="text-lg font-black text-gray-900 dark:text-white">
                  {user.displayName?.split(' ')[0] || 'User'}
                </h2>
              </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setActiveTab('settings')}
              className="w-10 h-10 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center text-gray-400 dark:text-gray-500 shadow-sm border border-white dark:border-white/5"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setShowNotifications(true)}
              className="w-10 h-10 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center text-gray-400 dark:text-gray-500 shadow-sm border border-white dark:border-white/5 relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800 translate-x-1 -translate-y-1">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>
      )}

      <main className="max-w-2xl mx-auto space-y-8">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="space-y-8 px-6"
            >
              <SummaryCards 
                totalBalance={totalBalance}
                totalIncome={totalIncome}
                totalExpenses={totalExpenses}
              />
              
              <QuickActions onAction={(action) => {
                if (action === 'scan') setActiveTab('scan');
                if (action === 'expense') {
                  setInitialTransactionType('expense');
                  setShowTransactionForm(true);
                }
                if (action === 'income') {
                  setInitialTransactionType('income');
                  setShowTransactionForm(true);
                }
              }} />

              <AISuggestions transactions={transactions} />

              <SpendingBreakdown transactions={transactions} />

              <TransactionList transactions={transactions.slice(0, 5)} />
            </motion.div>
          )}

          {/* Transaction Form Overlay */}
          <AnimatePresence>
            {showTransactionForm && (
              <motion.div 
                key="form-overlay-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-end"
                onClick={() => {
                  setShowTransactionForm(false);
                  setInitialTransactionType(undefined);
                }}
              >
                <motion.div 
                  key="form-overlay-sheet"
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-900 rounded-t-[3rem] p-6 max-h-[90vh] overflow-y-auto"
                  onClick={e => e.stopPropagation()}
                >
                  <div className="w-12 h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full mx-auto mb-8" />
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white">
                      {initialTransactionType === 'income' ? 'Add Income' : initialTransactionType === 'expense' ? 'Add Expense' : 'Add Transaction'}
                    </h3>
                    <button 
                      onClick={() => {
                        setShowTransactionForm(false);
                        setInitialTransactionType(undefined);
                      }}
                      className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-500"
                    >
                      <ChevronLeft className="w-6 h-6 rotate-[-90deg]" />
                    </button>
                  </div>
                  <TransactionForm 
                    initialType={initialTransactionType}
                    onComplete={() => {
                      setShowTransactionForm(false);
                      setInitialTransactionType(undefined);
                    }} 
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {activeTab === 'analytics' && (
            <motion.div key="analytics" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <AnalyticsScreen transactions={transactions} />
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div key="history" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <HistoryScreen transactions={transactions} />
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <ProfileScreen 
              user={user} 
              onBack={() => setActiveTab('home')} 
            />
          )}

          {activeTab === 'settings' && (
            <motion.div key="settings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <SettingsScreen transactions={transactions} onBack={() => setActiveTab('home')} />
            </motion.div>
          )}

          {activeTab === 'scan' && (
            <motion.div 
              key="scan"
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              className="fixed inset-0 bg-black z-[100] flex flex-col p-8 overflow-y-auto"
            >
              <div className="flex items-center justify-between text-white mb-8">
                <button onClick={() => setActiveTab('home')} className="p-3 bg-white/10 rounded-2xl">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h3 className="text-xl font-bold">Scan QR Code</h3>
                <div className="w-12" />
              </div>
              
              <div className="flex-1 flex flex-col items-center justify-center gap-8">
                <QRScanner 
                  onScanSuccess={(text) => {
                    console.log("Scanned:", text);
                    // For now, let's just show the transaction form
                    setActiveTab('home');
                    setShowTransactionForm(true);
                    // In a real app, we'd parse the UPI URI and pre-fill the form
                  }}
                  onScanError={(err) => console.log("Scan error:", err)}
                />
                
                <div className="text-center text-white space-y-4">
                  <p className="text-lg font-bold">Scanning...</p>
                  <p className="text-white/50 text-sm max-w-[250px]">Point camera at any QR code to make a payment or log a transaction</p>
                </div>
              </div>
              
              <div className="pt-8 pb-12 flex justify-center">
                <button 
                  onClick={() => setActiveTab('home')}
                  className="px-12 py-4 bg-white/10 text-white rounded-2xl text-sm font-bold uppercase tracking-widest hover:bg-white/20 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {activeTab !== 'scan' && activeTab !== 'settings' && activeTab !== 'profile' && (
        <div className="fixed bottom-0 left-0 right-0 p-6 pointer-events-none z-50">
          <div className="max-w-2xl mx-auto pointer-events-auto">
            <BottomNav 
              activeTab={activeTab as any} 
              onTabChange={(tab) => setActiveTab(tab)} 
              onPlusClick={() => setShowTransactionForm(!showTransactionForm)}
            />
          </div>
        </div>
      )}

      <NotificationTray 
        isOpen={showNotifications} 
        onClose={() => setShowNotifications(false)} 
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <CurrencyProvider>
          <CategoryProvider>
            <NotificationProvider>
              <BudgetApp />
            </NotificationProvider>
          </CategoryProvider>
        </CurrencyProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
