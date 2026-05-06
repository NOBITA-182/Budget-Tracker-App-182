import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, MessageSquare, Moon, Sun, Trash2, HelpCircle, Shield, FileText, LogOut, ChevronRight, Download, Globe } from 'lucide-react';
import { logout } from '../lib/firebase';
import { cn, downloadTransactionsAsCSV, downloadTransactionsAsPDF } from '../lib/utils';
import { Transaction } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { useTheme } from '../context/ThemeContext';
import { useCategories } from '../context/CategoryContext';
import { useLanguage } from '../context/LanguageContext';
import { transactionService } from '../services/budgetService';

interface SettingsScreenProps {
  onBack: () => void;
  transactions: Transaction[];
}

export function SettingsScreen({ onBack, transactions }: SettingsScreenProps) {
  const { isDark, toggleTheme } = useTheme();
  const { currency } = useCurrency();
  const { language, setLanguage, t } = useLanguage();
  const { resetToDefaults } = useCategories();
  const [showLanguagePicker, setShowLanguagePicker] = React.useState(false);

  const handleResetAll = async () => {
    if (confirm(t('reset_confirm_msg') || 'Are you sure you want to delete all transactions and reset categories? This cannot be undone.')) {
      await transactionService.clearAllTransactions();
      await resetToDefaults();
      alert('Data reset successful!');
      onBack();
    }
  };

  const sections = [
    {
      title: t('settings'),
      items: [
        { 
          id: 'language', 
          label: t('language'), 
          sublabel: language === 'en' ? 'English' : 'தமிழ்', 
          icon: Globe, 
          action: () => setShowLanguagePicker(true) 
        },
        { 
          id: 'theme', 
          label: t('theme'), 
          sublabel: isDark ? t('dark_mode') : t('light_mode'), 
          icon: isDark ? Moon : Sun,
          action: toggleTheme
        }
      ]
    },
    {
      title: 'General',
      items: [
        { id: 'help', label: t('help_support'), sublabel: 'Get help with using the app', icon: HelpCircle, hasArrow: true },
        { id: 'feedback', label: 'Leave feedback', sublabel: 'Let us know how you like the app!', icon: MessageSquare, color: 'text-gray-900 dark:text-white' },
        { id: 'export-csv', label: 'Export CSV', sublabel: 'Download transactions as CSV', icon: Download, action: () => downloadTransactionsAsCSV(transactions) },
        { id: 'export-pdf', label: 'Export PDF', sublabel: 'Download transactions as PDF', icon: FileText, action: () => downloadTransactionsAsPDF(transactions, currency) },
      ]
    },
    {
      title: 'System',
      items: [
        { id: 'cache', label: 'Clear cache', icon: Trash2 },
        { 
          id: 'reset', 
          label: t('reset_data'), 
          sublabel: 'Permanently delete all transactions and categories', 
          icon: Trash2,
          color: 'text-brand-red',
          action: handleResetAll
        },
        { id: 'faq', label: 'FAQ', icon: HelpCircle, hasArrow: true },
      ]
    },
    {
      title: 'Legal',
      items: [
        { id: 'privacy', label: 'Data privacy terms', icon: Shield, hasArrow: true },
        { id: 'terms', label: 'Terms and conditions', icon: FileText, hasArrow: true },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black transition-colors duration-500">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-white/5 transition-colors duration-500">
        <div className="max-w-2xl mx-auto p-6 flex items-center gap-4">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">{t('settings')}</h2>
        </div>
      </header>

      <div className="max-w-2xl mx-auto p-6 space-y-8">
        {sections.map((section, sIdx) => (
          <div key={`settings-section-${sIdx}`} className="space-y-3">
            <h3 className="px-4 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">{section.title}</h3>
            <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-white/5 overflow-hidden shadow-sm transition-colors duration-500">
              {section.items.map((item, index) => (
                <div 
                  key={`settings-item-${item.id}`} 
                  onClick={() => item.action ? item.action() : null}
                  className={cn(
                  "p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer",
                  index !== section.items.length - 1 && "border-b border-gray-50 dark:border-white/5"
                )}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-gray-500 dark:text-gray-400">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={`${item.id}-${isDark ? 'moon' : 'sun'}`}
                          initial={{ scale: 0.5, opacity: 0, rotate: -90 }}
                          animate={{ scale: 1, opacity: 1, rotate: 0 }}
                          exit={{ scale: 0.5, opacity: 0, rotate: 90 }}
                          transition={{ duration: 0.2 }}
                        >
                          <item.icon className="w-5 h-5" />
                        </motion.div>
                      </AnimatePresence>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white">{item.label}</h4>
                      {item.sublabel && <p className="text-[10px] font-medium text-gray-400 dark:text-gray-500">{item.sublabel}</p>}
                    </div>
                  </div>

                  {item.isToggle ? (
                    <button 
                      onClick={toggleTheme}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        isDark ? "bg-brand-gold" : "bg-gray-200"
                      )}
                    >
                      <motion.div 
                        animate={{ x: isDark ? 26 : 2 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      />
                    </button>
                  ) : item.hasArrow ? (
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ))}

        <button
          onClick={logout}
          className="w-full flex items-center gap-4 p-4 text-gray-900 dark:text-white font-bold hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-colors rounded-[2rem]"
        >
          <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
            <LogOut className="w-5 h-5" />
          </div>
          {t('logout')}
        </button>
      </div>

      <AnimatePresence>
        {showLanguagePicker && (
          <div className="fixed inset-0 z-50 flex items-end justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLanguagePicker(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-t-[3rem] p-8 space-y-6 shadow-2xl"
            >
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-gray-900 dark:text-white">{t('language')}</h3>
                <p className="text-gray-500 dark:text-gray-400 font-medium">Choose your preferred language</p>
              </div>

              <div className="grid gap-4">
                {[
                  { id: 'en', label: 'English', sub: 'Default' },
                  { id: 'ta', label: 'தமிழ்', sub: 'Tamil' }
                ].map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => {
                      setLanguage(lang.id as 'en' | 'ta');
                      setShowLanguagePicker(false);
                    }}
                    className={cn(
                      "w-full p-6 rounded-[2rem] flex items-center justify-between transition-all border-2",
                      language === lang.id 
                        ? "bg-brand-gold/10 border-brand-gold text-brand-gold" 
                        : "bg-gray-50 dark:bg-gray-800 border-transparent text-gray-900 dark:text-white"
                    )}
                  >
                    <div className="text-left">
                      <p className="font-black text-lg">{lang.label}</p>
                      <p className="text-xs font-bold uppercase tracking-widest opacity-60">{lang.sub}</p>
                    </div>
                    {language === lang.id && <div className="w-6 h-6 rounded-full bg-brand-gold flex items-center justify-center">
                      <div className="w-2 h-2 bg-deep-navy rounded-full" />
                    </div>}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
