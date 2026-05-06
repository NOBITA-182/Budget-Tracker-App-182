import React from 'react';
import { QrCode, Plus, CircleDollarSign, BarChart3 } from 'lucide-react';
import { motion } from 'motion/react';

interface QuickActionsProps {
  onAction: (action: string) => void;
}

export function QuickActions({ onAction }: QuickActionsProps) {
  return (
    <div className="flex flex-wrap gap-2 px-6">
      <button 
        onClick={() => onAction('expense')}
        className="flex-1 py-3 px-4 bg-brand-gold text-deep-navy rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-brand-gold/20 flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
      >
        <Plus className="w-3 h-3 stroke-[4]" />
        Expense
      </button>
      <button 
        onClick={() => onAction('income')}
        className="flex-1 py-3 px-4 bg-deep-navy text-brand-gold border border-brand-gold/20 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-black/10 flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
      >
        <Plus className="w-3 h-3 stroke-[4]" />
        Income
      </button>
      <button 
        onClick={() => onAction('scan')}
        className="flex-1 py-3 px-4 bg-deep-navy text-white border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-black/10 flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
      >
        <QrCode className="w-3 h-3 stroke-[3]" />
        Scan QR
      </button>
    </div>
  );
}
