import React from 'react';
import { Transaction } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { motion } from 'motion/react';
import { useCurrency } from '../context/CurrencyContext';
import { useCategories } from '../context/CategoryContext';

interface SpendingBreakdownProps {
  transactions: Transaction[];
}

export function SpendingBreakdown({ transactions }: SpendingBreakdownProps) {
  const { currency } = useCurrency();
  const { categories } = useCategories();
  // Aggregate expenses by category
  const expenseMap = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Spending</h3>
        <button className="text-brand-gold text-sm font-black uppercase tracking-widest">Set Limits</button>
      </div>
      
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((catObj, idx) => {
          const cat = catObj.name;
          const spent = expenseMap[cat] || 0;
          const budget = catObj.budget;
          const percentage = (spent / budget) * 100;
          const isOver = percentage > 100;
          const isCritical = percentage > 85;
          
          return (
            <motion.div 
              key={`spending-${catObj.id}-${idx}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                "bg-white dark:bg-gray-800 p-5 rounded-[2rem] border transition-all shadow-[0_8px_30px_rgb(0,0,0,0.02)]",
                isOver ? "border-rose-200 dark:border-rose-900 background-rose-50/30 dark:bg-rose-900/10" : "border-white/50 dark:border-white/5"
              )}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={cn(
                  "p-3 rounded-2xl text-xl",
                  isOver ? "bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400" : "bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-400"
                )}>
                  {catObj.icon}
                </div>
                {isOver && (
                   <div className="bg-rose-500 w-2 h-2 rounded-full animate-pulse mt-1" />
                )}
              </div>
              
              <h4 className="font-bold text-gray-800 dark:text-white text-lg mb-0.5">{cat}</h4>
              <p className={cn(
                "text-[10px] font-black uppercase tracking-widest mb-3",
                isOver ? "text-rose-500" : isCritical ? "text-amber-500" : "text-gray-400 dark:text-gray-500"
              )}>
                {isOver ? 'Limit Exceeded' : `${Math.round(percentage)}% of Budget`}
              </p>
              
              <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden mb-2">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(percentage, 100)}%` }}
                  className={cn(
                    "h-full transition-all duration-1000",
                    isOver ? "bg-brand-red" : isCritical ? "bg-brand-gold" : "bg-mid-navy"
                  )}
                />
              </div>
              
              <p className="text-xs font-bold text-gray-400 dark:text-gray-500">
                <span className="text-gray-900 dark:text-white">{formatCurrency(spent, currency)}</span>
                <span className="opacity-50"> / {formatCurrency(budget, currency)}</span>
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
