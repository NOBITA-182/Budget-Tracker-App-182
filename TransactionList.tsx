import React from 'react';
import { Transaction } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { Trash2, ShoppingBag, Coffee, Car, Film, Zap, Heart, Briefcase, TrendingUp, Plus } from 'lucide-react';
import { transactionService } from '../services/budgetService';
import { motion, AnimatePresence } from 'motion/react';
import { useCurrency } from '../context/CurrencyContext';

import { useLanguage } from '../context/LanguageContext';

interface TransactionListProps {
  transactions: Transaction[];
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Food & Dining': return <Coffee className="w-5 h-5" />;
    case 'Shopping': return <ShoppingBag className="w-5 h-5" />;
    case 'Transportation': return <Car className="w-5 h-5" />;
    case 'Entertainment': return <Film className="w-5 h-5" />;
    case 'Utilities': return <Zap className="w-5 h-5" />;
    case 'Health & Fitness': return <Heart className="w-5 h-5" />;
    case 'Salary': return <Briefcase className="w-5 h-5" />;
    case 'Investment': return <TrendingUp className="w-5 h-5" />;
    default: return <Plus className="w-5 h-5" />;
  }
};

export function TransactionList({ transactions }: TransactionListProps) {
  const { currency } = useCurrency();
  const { t } = useLanguage();
  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this transaction?')) {
      await transactionService.deleteTransaction(id);
    }
  };

  if (transactions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">{t('recent_transactions')}</h3>
        <button className="text-brand-gold text-sm font-black uppercase tracking-widest">{t('view_all')} →</button>
      </div>
      
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {transactions.map((t, idx) => (
            <motion.div 
              key={`recent-tx-${t.id}-${idx}`}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-md p-5 rounded-[2.5rem] border border-white dark:border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.02)] flex items-center justify-between group"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gray-50 dark:bg-gray-900 rounded-2xl flex items-center justify-center text-gray-500 dark:text-gray-400 shadow-sm border border-white dark:border-white/5">
                  {getCategoryIcon(t.category)}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white leading-tight mb-0.5">
                    {t.description || t.category}
                  </h4>
                  <p className="items-center gap-2 text-xs text-gray-400 font-bold uppercase tracking-wider flex">
                    <span className="text-gray-500 dark:text-gray-400">{t.category}</span>
                    <span className="w-1 h-1 bg-gray-200 dark:bg-gray-700 rounded-full" />
                    <span>{new Date(t.date).toLocaleDateString()}</span>
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className={cn(
                  "text-lg font-black tracking-tight",
                  t.type === 'income' ? "text-emerald" : "text-brand-red"
                )}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount, currency)}
                </div>
                <button 
                  onClick={() => handleDelete(t.id)}
                  className="p-2 text-gray-200 hover:text-rose-500 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
