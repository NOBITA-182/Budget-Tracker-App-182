import React from 'react';
import { ArrowUpRight, ArrowDownRight, TrendingUp, Wallet } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { motion } from 'motion/react';
import { useCurrency } from '../context/CurrencyContext';

import { useLanguage } from '../context/LanguageContext';

interface SummaryCardsProps {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
}

export function SummaryCards({ totalBalance, totalIncome, totalExpenses }: SummaryCardsProps) {
  const { currency } = useCurrency();
  const { t } = useLanguage();
  return (
    <div className="space-y-4">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-mid-navy p-8 rounded-[3rem] text-white shadow-xl shadow-mid-navy/20 text-center"
      >
        <h3 className="text-[10px] font-black text-brand-gold uppercase tracking-[0.2em] mb-2">{t('total_balance')}</h3>
        <p className="text-4xl font-black tracking-tight">
          {formatCurrency(totalBalance, currency)}
        </p>
      </motion.div>

      <div className="grid grid-cols-2 gap-4">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-emerald/10 dark:bg-emerald/20 p-6 rounded-[2.5rem] border border-emerald/10 text-center"
        >
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-black text-emerald uppercase tracking-widest">{t('income')}</span>
            <p className="text-xl font-black text-emerald">{formatCurrency(totalIncome, currency)}</p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-brand-red/10 dark:bg-brand-red/20 p-6 rounded-[2.5rem] border border-brand-red/10 text-center"
        >
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-black text-brand-red uppercase tracking-widest">{t('expense')}</span>
            <p className="text-xl font-black text-brand-red">{formatCurrency(totalExpenses, currency)}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
