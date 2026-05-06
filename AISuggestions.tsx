import React, { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, Zap } from 'lucide-react';
import { aiService } from '../services/aiService';
import { Transaction } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

interface AISuggestionsProps {
  transactions: Transaction[];
}

export function AISuggestions({ transactions }: AISuggestionsProps) {
  const [insight, setInsight] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const fetchInsight = async () => {
    setLoading(true);
    const result = await aiService.getFinancialInsights(transactions);
    setInsight(result || '');
    setLoading(false);
  };

  useEffect(() => {
    if (transactions.length > 0) {
      fetchInsight();
    }
  }, [transactions.length]);

  if (transactions.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          AI Insights
        </h3>
        <button 
          onClick={fetchInsight}
          disabled={loading}
          className="p-2 text-gray-400 hover:text-brand-gold disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative overflow-hidden bg-white dark:bg-gray-800 p-6 rounded-[2.5rem] border border-white/50 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.03)]"
      >
        <div className="absolute top-0 right-0 p-4 opacity-5">
           <Zap className="w-24 h-24 text-brand-gold" />
        </div>
        
        <div className="relative">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-3"
              >
                <div className="h-4 bg-gray-100 dark:bg-gray-700 rounded-full w-3/4 animate-pulse" />
                <div className="h-4 bg-gray-100 dark:bg-gray-700 rounded-full w-full animate-pulse" />
                <div className="h-4 bg-gray-100 dark:bg-gray-700 rounded-full w-1/2 animate-pulse" />
              </motion.div>
            ) : (
              <motion.div 
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed font-semibold markdown-body"
              >
                <Markdown>{insight}</Markdown>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
