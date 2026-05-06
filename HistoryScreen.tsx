import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Download, FileText, Search, Filter, X } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency, cn, downloadTransactionsAsCSV, downloadTransactionsAsPDF } from '../lib/utils';
import { transactionService } from '../services/budgetService';
import { useCurrency } from '../context/CurrencyContext';
import { useCategories } from '../context/CategoryContext';

interface HistoryScreenProps {
  transactions: Transaction[];
}

export function HistoryScreen({ transactions }: HistoryScreenProps) {
  const { currency } = useCurrency();
  const { categories } = useCategories();
  const [showFilters, setShowFilters] = React.useState(false);
  
  // Search and Filter States
  const [searchQuery, setSearchQuery] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = React.useState('all');
  const [startDate, setStartDate] = React.useState('');
  const [endDate, setEndDate] = React.useState('');

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this transaction?')) {
      await transactionService.deleteTransaction(id);
    }
  };

  const filteredTransactions = transactions.filter(t => {
    // Search query match
    const matchesSearch = 
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.amount.toString().includes(searchQuery);
    
    // Type match
    const matchesType = typeFilter === 'all' || t.type === typeFilter;
    
    // Category match
    const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
    
    // Date match
    const matchesDate = (!startDate || t.date >= startDate) && (!endDate || t.date <= endDate);

    return matchesSearch && matchesType && matchesCategory && matchesDate;
  });

  const groupedTransactions = filteredTransactions.reduce((groups, t) => {
    const date = t.date;
    if (!groups[date]) groups[date] = [];
    groups[date].push(t);
    return groups;
  }, {} as Record<string, Transaction[]>);

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setStartDate('');
    setEndDate('');
  };

  const sortedDates = Object.keys(groupedTransactions).sort((a, b) => b.localeCompare(a));

  return (
    <div className="p-6 space-y-8 pb-32">
      <header className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-gray-900 dark:text-white">History</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => downloadTransactionsAsCSV(transactions)}
            className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-200 dark:hover:bg-gray-700 active:scale-95 transition-all"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button 
            onClick={() => downloadTransactionsAsPDF(transactions, currency)}
            className="flex items-center gap-2 px-3 py-2 bg-brand-gold text-deep-navy rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-brand-gold/20 hover:bg-brand-gold/90 active:scale-95 transition-all"
            title="Export PDF"
          >
            <FileText className="w-3.5 h-3.5" /> PDF
          </button>
        </div>
      </header>

      {/* Search and Filter Bar */}
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text"
              placeholder="Search description, category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-white/5 text-sm focus:ring-2 focus:ring-brand-gold/20 outline-none transition-all dark:text-white shadow-sm"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-gray-300 hover:text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "p-4 rounded-2xl border flex items-center justify-center transition-all shadow-sm",
              showFilters || typeFilter !== 'all' || categoryFilter !== 'all' || startDate || endDate
                ? "bg-brand-gold text-deep-navy border-brand-gold" 
                : "bg-white dark:bg-gray-900 text-gray-500 border-gray-100 dark:border-white/5 hover:border-gray-200"
            )}
          >
            <Filter className={cn("w-5 h-5", showFilters && "scale-110")} />
          </button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="p-6 bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-white/5 space-y-6 shadow-sm mb-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Type</label>
                    <select 
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value as any)}
                      className="w-full p-3 bg-gray-50 dark:bg-black rounded-xl border-none text-xs dark:text-white outline-none focus:ring-2 focus:ring-brand-gold/20"
                    >
                      <option value="all">All Types</option>
                      <option value="income">Income</option>
                      <option value="expense">Expense</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Category</label>
                    <select 
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="w-full p-3 bg-gray-50 dark:bg-black rounded-xl border-none text-xs dark:text-white outline-none focus:ring-2 focus:ring-brand-gold/20"
                    >
                      <option key="all-categories" value="all">All Categories</option>
                      {categories.map((c, idx) => <option key={`filter-cat-${c.id}-${idx}`} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">From</label>
                    <input 
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full p-3 bg-gray-50 dark:bg-black rounded-xl border-none text-xs dark:text-white outline-none focus:ring-2 focus:ring-brand-gold/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">To</label>
                    <input 
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full p-3 bg-gray-50 dark:bg-black rounded-xl border-none text-xs dark:text-white outline-none focus:ring-2 focus:ring-brand-gold/20"
                    />
                  </div>
                </div>

                <div className="flex pt-2">
                  <button 
                    onClick={clearFilters}
                    className="flex-1 py-3 text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="space-y-8">
        {sortedDates.length === 0 ? (
          <div className="text-center py-20 px-6 space-y-4">
            <div className="w-20 h-20 bg-gray-50 dark:bg-gray-900 rounded-full flex items-center justify-center mx-auto border border-gray-100 dark:border-white/5">
              <Search className="w-8 h-8 text-gray-300" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">No results found</p>
              <p className="text-sm text-gray-500">We couldn't find any transactions matching your filters</p>
            </div>
            <button 
              onClick={clearFilters}
              className="px-6 py-3 bg-brand-gold text-deep-navy rounded-xl text-xs font-bold active:scale-95 transition-all shadow-lg shadow-brand-gold/20"
            >
              Clear Search
            </button>
          </div>
        ) : (
          sortedDates.map((date) => {
          const dateTransactions = groupedTransactions[date];
          const dailyTotal = dateTransactions.reduce((sum, t) => 
            t.type === 'income' ? sum + t.amount : sum - t.amount, 0
          );

          return (
            <div key={date} className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-[0.2em]">{new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</h3>
                <span className={cn(
                  "text-sm font-black",
                  dailyTotal >= 0 ? "text-emerald" : "text-brand-red"
                )}>
                  {formatCurrency(Math.abs(dailyTotal), currency)} {dailyTotal < 0 ? '-' : ''}
                </span>
              </div>

              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {dateTransactions.map((t, idx) => {
                    const categoryObj = categories.find(c => c.name === t.category);
                    
                    return (
                      <motion.div
                        key={`tx-${t.id}-${idx}`}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9, x: 20 }}
                        className="group relative bg-white dark:bg-gray-800 p-4 rounded-[2rem] border border-white dark:border-white/5 shadow-sm hover:shadow-md transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-gray-900 flex items-center justify-center text-2xl shadow-inner border border-white dark:border-white/5">
                              {categoryObj?.icon || (t.type === 'income' ? '💰' : '📦')}
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900 dark:text-white text-sm">{t.category}</h4>
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t.description || 'No description'}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "text-base font-black tracking-tight",
                              t.type === 'income' ? "text-emerald" : "text-brand-red"
                            )}>
                              {formatCurrency(t.amount, currency)}
                            </div>
                            <button 
                              onClick={() => handleDelete(t.id)}
                              className="p-2 text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity bg-rose-50 dark:bg-rose-900/20 rounded-xl"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          );
        }))}
      </div>
    </div>
  );
}
