import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Transaction } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { useCurrency } from '../context/CurrencyContext';
import { useCategories } from '../context/CategoryContext';

import { useLanguage } from '../context/LanguageContext';

interface AnalyticsScreenProps {
  transactions: Transaction[];
}

export function AnalyticsScreen({ transactions }: AnalyticsScreenProps) {
  const { currency } = useCurrency();
  const { categories } = useCategories();
  const { t } = useLanguage();
  const [timeframe, setTimeframe] = React.useState<'day' | 'week' | 'month' | 'year'>('month');

  const COLORS = ['#8B5CF6', '#F59E0B', '#3B82F6', '#10B981', '#EC4899', '#6366F1'];

  const analyticsData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const spentByCategory = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

    const totalSpent = Object.values(spentByCategory).reduce((a, b) => a + b, 0);

    const chartData = Object.entries(spentByCategory).map(([name, value], index) => ({
      name,
      value,
      color: COLORS[index % COLORS.length]
    })).sort((a, b) => b.value - a.value);

    return { chartData, totalSpent };
  }, [transactions]);

  return (
    <div className="p-6 space-y-8">
      <header className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-gray-900 dark:text-white">{t('analytics')}</h2>
        <div className="w-12 h-12 rounded-2xl bg-white dark:bg-gray-800 border border-white dark:border-white/5 shadow-sm" />
      </header>

      {/* Timeframe Filter */}
      <div className="bg-gray-100/50 dark:bg-gray-900/50 p-1.5 rounded-2xl flex items-center gap-1">
        {['day', 'week', 'month', 'year'].map((tf) => (
          <button
            key={tf}
            onClick={() => setTimeframe(tf as any)}
            className={cn(
              "flex-1 py-3 text-xs font-bold uppercase tracking-widest rounded-xl transition-all",
              timeframe === tf 
                ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm" 
                : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            )}
          >
            {tf}
          </button>
        ))}
      </div>

      {/* Donut Chart */}
      <div className="relative h-64 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={analyticsData.chartData}
              innerRadius={70}
              outerRadius={100}
              paddingAngle={5}
              dataKey="value"
              stroke="none"
            >
              {analyticsData.chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">{t('expense')}</span>
          <span className="text-3xl font-black text-gray-900 dark:text-white">
            {formatCurrency(analyticsData.totalSpent, currency)}
          </span>
        </div>
      </div>

      {/* Top Categories */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">{t('spending_breakdown')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          {analyticsData.chartData.map((item, index) => {
            const percentage = (item.value / analyticsData.totalSpent) * 100;
            const categoryObj = categories.find(c => c.name === item.name);
            
            return (
              <motion.div 
                key={`analytics-cat-${item.name}-${index}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-900 flex items-center justify-center text-xl shadow-sm border border-white dark:border-white/5">
                      {categoryObj?.icon || '📦'}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white text-sm">{item.name}</h4>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{Math.round(percentage)}%</p>
                    </div>
                  </div>
                  <span className="font-black text-gray-900 dark:text-white">
                    {formatCurrency(item.value, currency)}
                  </span>
                </div>
                <div className="h-2 w-full bg-gray-100 dark:bg-gray-900 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
