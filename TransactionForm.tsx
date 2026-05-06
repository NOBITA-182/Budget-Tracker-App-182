import React, { useState, useEffect } from 'react';
import { transactionService } from '../services/budgetService';
import { aiService } from '../services/aiService';
import { TransactionType } from '../types';
import { PlusCircle, MinusCircle, Wallet, Mic, MicOff, RefreshCw, QrCode } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCurrency, CURRENCIES } from '../context/CurrencyContext';
import { useCategories } from '../context/CategoryContext';
import { QRScanner } from './QRScanner';

import { useLanguage } from '../context/LanguageContext';

interface TransactionFormProps {
  onComplete?: () => void;
  initialType?: TransactionType;
}

export function TransactionForm({ onComplete, initialType }: TransactionFormProps) {
  const { currency } = useCurrency();
  const { t } = useLanguage();
  const { categories } = useCategories();
  const currencySymbol = CURRENCIES.find(c => c.code === currency)?.symbol || '₹';
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>(initialType || 'expense');
  const [category, setCategory] = useState('');

  useEffect(() => {
    if (initialType) {
      setType(initialType);
    }
  }, [initialType]);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [voiceText, setVoiceText] = useState('');

  useEffect(() => {
    if (categories.length > 0 && !category) {
      if (type === 'income') {
        setCategory('Income');
      } else {
        setCategory(categories[0].name);
      }
    }
  }, [categories, category, type]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(parseFloat(amount))) return;

    setLoading(true);
    try {
      await transactionService.addTransaction({
        amount: parseFloat(amount),
        type,
        category,
        description,
        date,
      });
      setAmount('');
      setDescription('');
      if (onComplete) onComplete();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setVoiceText(transcript);
      setLoading(true);
      
      const parsed = await aiService.parseVoiceCommand(transcript);
      if (parsed) {
        if (parsed.amount) setAmount(parsed.amount.toString());
        if (parsed.type) setType(parsed.type as TransactionType);
        if (parsed.category && categories.some(c => c.name === parsed.category)) setCategory(parsed.category);
        if (parsed.description) setDescription(parsed.description);
      }
      setLoading(false);
    };

    recognition.start();
  };

  const handleScan = (data: string) => {
    setIsScanning(false);
    
    // Simple UPI deep link parsing: upi://pay?pa=...&pn=...&am=...&tn=...
    if (data.startsWith('upi://pay')) {
      const url = new URL(data.replace('upi://pay', 'http://pay')); // Use URL parser by swapping scheme
      const params = url.searchParams;
      
      const upiAmount = params.get('am');
      const upiName = params.get('pn');
      const upiRemark = params.get('tn');
      
      if (upiAmount) setAmount(upiAmount);
      if (upiName || upiRemark) setDescription(`${upiName || ''} ${upiRemark ? `(${upiRemark})` : ''}`.trim());
      setType('expense');
    } else {
      // Fallback for plain text amounts or simple strings
      const numericAmount = data.match(/\d+(\.\d{1,2})?/);
      if (numericAmount) {
        setAmount(numericAmount[0]);
      } else {
        setDescription(data);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">{t('amount')}</span>
        <div className="flex items-center gap-2">
            <button
            type="button"
            onClick={() => setIsScanning(!isScanning)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              isScanning ? 'bg-brand-gold text-deep-navy shadow-lg shadow-brand-gold/20' : 'bg-gray-50 dark:bg-gray-900 text-gray-400 hover:text-brand-gold border border-transparent hover:border-brand-gold/10'
            }`}
          >
            <QrCode className="w-4 h-4" />
            {isScanning ? 'Cancel' : 'Scan QR'}
          </button>
          <button
            type="button"
            onClick={startListening}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-gray-50 dark:bg-gray-900 text-gray-400 hover:text-indigo-600 border border-transparent hover:border-indigo-100'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isListening ? 'Listening...' : 'Voice Input'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isScanning && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-white/5 space-y-4">
              <QRScanner onScanSuccess={handleScan} />
              <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">Align QR code within the frame</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {voiceText && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl text-xs font-medium text-indigo-700 dark:text-indigo-400 italic border border-indigo-100 dark:border-indigo-800 flex items-center justify-between"
          >
            <span>"{voiceText}"</span>
            <button onClick={() => setVoiceText('')}><RefreshCw className="w-3 h-3" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-4">
        {!initialType && (
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setType('income')}
              className={`flex flex-col items-center gap-2 p-4 rounded-[1.5rem] border-2 transition-all ${
                type === 'income' ? 'border-emerald bg-emerald/10 text-emerald' : 'border-gray-50 dark:border-gray-700 bg-gray-50/30 dark:bg-gray-900/30 text-gray-400 opacity-60'
              }`}
            >
              <PlusCircle className="w-6 h-6" />
              <span className="text-xs font-bold uppercase tracking-widest">{t('income')}</span>
            </button>
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`flex flex-col items-center gap-2 p-4 rounded-[1.5rem] border-2 transition-all ${
                type === 'expense' ? 'border-brand-red bg-brand-red/10 text-brand-red' : 'border-gray-50 dark:border-gray-700 bg-gray-50/30 dark:bg-gray-900/30 text-gray-400 opacity-60'
              }`}
            >
              <MinusCircle className="w-6 h-6" />
              <span className="text-xs font-bold uppercase tracking-widest">{t('expense')}</span>
            </button>
          </div>
        )}

        <div className="relative">
          <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest absolute top-3 left-4">{t('amount')} ({currencySymbol})</label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full pt-8 pb-4 px-4 bg-gray-50 dark:bg-gray-900 border border-transparent rounded-[1.5rem] focus:bg-white dark:focus:bg-gray-800 focus:border-brand-gold/20 outline-none transition-all text-2xl font-black dark:text-white"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest absolute top-3 left-4">{t('category')}</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full pt-8 pb-4 px-4 bg-gray-50 dark:bg-gray-900 border border-transparent rounded-[1.5rem] focus:bg-white dark:focus:bg-gray-800 focus:border-brand-gold/20 outline-none transition-all font-bold appearance-none dark:text-white"
            >
              {type === 'income' ? (
                <option key="income-static" value="Income">💰 Income</option>
              ) : (
                <>
                  {categories.map((c, idx) => (
                    <option key={`form-cat-${c.id}-${idx}`} value={c.name}>{c.icon} {c.name}</option>
                  ))}
                  <option key="other-static" value="Other">📦 Other</option>
                </>
              )}
            </select>
          </div>
          <div className="relative">
             <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest absolute top-3 left-4">{t('date')}</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full pt-8 pb-4 px-4 bg-gray-50 dark:bg-gray-900 border border-transparent rounded-[1.5rem] focus:bg-white dark:focus:bg-gray-800 focus:border-brand-gold/20 outline-none transition-all font-bold dark:text-white"
              required
            />
          </div>
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest absolute top-3 left-4">{t('note')}</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What was this for?"
            className="w-full pt-8 pb-4 px-4 bg-gray-50 dark:bg-gray-900 border border-transparent rounded-[1.5rem] focus:bg-white dark:focus:bg-gray-800 focus:border-brand-gold/20 outline-none transition-all font-medium dark:text-white"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-5 bg-brand-gold text-deep-navy rounded-[1.5rem] font-black text-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-brand-gold/20 flex items-center justify-center gap-2"
        >
          {loading ? 'Processing...' : t('add_transaction')}
        </button>
      </form>
    </div>
  );
}
