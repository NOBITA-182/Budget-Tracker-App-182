import React, { useState, useEffect } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { motion } from 'motion/react';
import { ChevronLeft, Camera, User as UserIcon, Mail, BookOpen, Calendar, Settings, LogOut, Globe, Target, TrendingUp } from 'lucide-react';
import { userService } from '../services/userService';
import { UserProfile } from '../types';
import { logout } from '../lib/firebase';
import { formatCurrency, cn } from '../lib/utils';
import { useCurrency, CURRENCIES } from '../context/CurrencyContext';
import { useCategories } from '../context/CategoryContext';

import { useLanguage } from '../context/LanguageContext';

interface ProfileScreenProps {
  user: FirebaseUser;
  onBack: () => void;
}

export function ProfileScreen({ user, onBack }: ProfileScreenProps) {
  const { currency, setCurrency } = useCurrency();
  const { t } = useLanguage();
  const { categories, addCategory, updateCategory, deleteCategory } = useCategories();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatBudget, setNewCatBudget] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('💰');
  const [bio, setBio] = useState('');
  const [financialGoals, setFinancialGoals] = useState('');
  const [savingsTargets, setSavingsTargets] = useState('');
  const [name, setName] = useState(user.displayName || '');
  const [selectedCurrency, setSelectedCurrency] = useState(currency);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const data = await userService.getProfile(user.uid);
      if (data) {
        setProfile(data);
        setBio(data.bio || '');
        setFinancialGoals(data.financialGoals || '');
        setSavingsTargets(data.savingsTargets || '');
        setName(data.name || user.displayName || '');
        setSelectedCurrency(data.currency || currency);
      } else {
        // Initial setup
        const initialData = {
          email: user.email || '',
          name: user.displayName || '',
          currency: currency,
          joinedAt: new Date().toISOString()
        };
        await userService.updateProfile(user.uid, initialData);
        setProfile({ id: user.uid, ...initialData });
      }
    };
    fetchProfile();
  }, [user.uid]);

  const handleUpdate = async () => {
    setLoading(true);
    await userService.updateProfile(user.uid, { 
      bio, 
      name, 
      currency: selectedCurrency,
      financialGoals,
      savingsTargets
    });
    setCurrency(selectedCurrency);
    setProfile(prev => prev ? { 
      ...prev, 
      bio, 
      name, 
      currency: selectedCurrency,
      financialGoals,
      savingsTargets
    } : null);
    setIsEditing(false);
    setLoading(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="fixed inset-0 bg-[var(--bg-main)] z-[60] overflow-y-auto pb-12"
    >
      <header className="max-w-md mx-auto p-6 flex items-center justify-between sticky top-0 bg-[var(--bg-main)]/80 backdrop-blur-md z-10">
        <button onClick={onBack} className="p-3 bg-white dark:bg-gray-800 rounded-2xl text-gray-400 dark:text-gray-500 shadow-sm border border-white dark:border-white/5">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('profile')}</h2>
        <button className="p-3 bg-white dark:bg-gray-800 rounded-2xl text-gray-400 dark:text-gray-500 shadow-sm border border-white dark:border-white/5">
          <Settings className="w-6 h-6" />
        </button>
      </header>

      <main className="max-w-md mx-auto px-6 space-y-8">
        {/* Avatar Section */}
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-6">
            <div className="w-32 h-32 rounded-[3.5rem] shadow-2xl border-4 border-white dark:border-gray-800 overflow-hidden bg-brand-gold/10 flex items-center justify-center">
              {user.photoURL ? (
                <img 
                  src={user.photoURL} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <UserIcon className="w-16 h-16 text-brand-gold" />
              )}
            </div>
            <button className="absolute bottom-0 right-0 p-3 bg-brand-gold text-deep-navy rounded-2xl shadow-xl shadow-brand-gold/30 border-4 border-[var(--bg-main)]">
              <Camera className="w-5 h-5" />
            </button>
          </div>
          <h3 className="text-3xl font-black text-gray-900 dark:text-white leading-tight mb-1">
            {name || 'User'}
          </h3>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">
            {user.email || user.phoneNumber || 'Anonymous User'}
          </p>
        </div>

        {/* Form / Info */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-[2.5rem] border border-white/50 dark:border-white/5 shadow-sm space-y-6">
            <div className="space-y-4">
              <div className="relative">
                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest absolute top-3 left-4 flex items-center gap-2">
                  <UserIcon className="w-3 h-3" /> {t('name')}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!isEditing}
                  className="w-full pt-8 pb-4 px-4 bg-gray-50 dark:bg-gray-900 border border-transparent rounded-[1.5rem] focus:bg-white dark:focus:bg-gray-800 focus:border-brand-gold/20 outline-none transition-all font-bold dark:text-white disabled:opacity-50"
                />
              </div>

              <div className="relative">
                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest absolute top-3 left-4 flex items-center gap-2">
                  <BookOpen className="w-3 h-3" /> Bio
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  disabled={!isEditing}
                  placeholder="Tell us about your finance goals..."
                  className="w-full pt-8 pb-4 px-4 bg-gray-50 dark:bg-gray-900 border border-transparent rounded-[1.5rem] focus:bg-white dark:focus:bg-gray-800 focus:border-brand-gold/20 outline-none transition-all font-medium dark:text-white disabled:opacity-50 min-h-[100px] resize-none"
                />
              </div>

              <div className="relative">
                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest absolute top-3 left-4 flex items-center gap-2">
                  <Target className="w-3 h-3" /> Financial Goals
                </label>
                <textarea
                  value={financialGoals}
                  onChange={(e) => setFinancialGoals(e.target.value)}
                  disabled={!isEditing}
                  placeholder="e.g., Save for a new house, Retirement planning..."
                  className="w-full pt-8 pb-4 px-4 bg-gray-50 dark:bg-gray-900 border border-transparent rounded-[1.5rem] focus:bg-white dark:focus:bg-gray-800 focus:border-brand-gold/20 outline-none transition-all font-medium dark:text-white disabled:opacity-50 min-h-[80px] resize-none"
                />
              </div>

              <div className="relative">
                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest absolute top-3 left-4 flex items-center gap-2">
                  <TrendingUp className="w-3 h-3" /> Savings Targets
                </label>
                <textarea
                  value={savingsTargets}
                  onChange={(e) => setSavingsTargets(e.target.value)}
                  disabled={!isEditing}
                  placeholder="e.g., Save $10,000 this year..."
                  className="w-full pt-8 pb-4 px-4 bg-gray-50 dark:bg-gray-900 border border-transparent rounded-[1.5rem] focus:bg-white dark:focus:bg-gray-800 focus:border-brand-gold/20 outline-none transition-all font-medium dark:text-white disabled:opacity-50 min-h-[80px] resize-none"
                />
              </div>

              <div className="relative">
                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest absolute top-3 left-4 flex items-center gap-2">
                  <Globe className="w-3 h-3" /> {t('currency')}
                </label>
                <select
                  value={selectedCurrency}
                  onChange={(e) => setSelectedCurrency(e.target.value)}
                  disabled={!isEditing}
                  className="w-full pt-8 pb-4 px-4 bg-gray-50 dark:bg-gray-900 border border-transparent rounded-[1.5rem] focus:bg-white dark:focus:bg-gray-800 focus:border-brand-gold/20 outline-none transition-all font-bold dark:text-white disabled:opacity-50 appearance-none"
                >
                  {CURRENCIES.map(c => (
                    <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest absolute top-3 left-4 flex items-center gap-2">
                  <Calendar className="w-3 h-3" /> Joined
                </label>
                <div className="w-full pt-8 pb-4 px-4 bg-gray-50 dark:bg-gray-900 border border-transparent rounded-[1.5rem] font-bold text-gray-400 dark:text-gray-600">
                  {profile?.joinedAt ? new Date(profile.joinedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Processing...'}
                </div>
              </div>
            </div>

            {isEditing ? (
              <button
                onClick={handleUpdate}
                disabled={loading}
                className="w-full py-5 bg-brand-gold text-deep-navy rounded-[1.5rem] font-bold text-lg hover:opacity-90 transition-all shadow-xl shadow-brand-gold/20"
              >
                {loading ? 'Saving...' : t('save')}
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="w-full py-5 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white rounded-[1.5rem] font-bold text-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
              >
                {t('edit_profile')}
              </button>
            )}
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-[2.5rem] border border-white/50 dark:border-white/5 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest">My Categories</h4>
              <button 
                onClick={() => setShowCategoryManager(!showCategoryManager)}
                className="text-xs font-bold text-brand-gold"
              >
                {showCategoryManager ? 'Close' : 'Manage'}
              </button>
            </div>

            {showCategoryManager && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex gap-2">
                    <input 
                      placeholder="Icon" 
                      value={newCatIcon} 
                      onChange={e => setNewCatIcon(e.target.value)}
                      className="w-12 h-12 bg-gray-50 dark:bg-gray-900 rounded-2xl flex items-center justify-center text-center outline-none border border-transparent focus:border-brand-gold/20"
                    />
                    <input 
                      placeholder="Category Name" 
                      value={newCatName} 
                      onChange={e => setNewCatName(e.target.value)}
                      className="flex-1 px-4 bg-gray-50 dark:bg-gray-900 rounded-2xl outline-none border border-transparent focus:border-brand-gold/20 font-bold dark:text-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input 
                      placeholder="Monthly Budget" 
                      type="number"
                      value={newCatBudget} 
                      onChange={e => setNewCatBudget(e.target.value)}
                      className="flex-1 px-4 h-12 bg-gray-50 dark:bg-gray-900 rounded-2xl outline-none border border-transparent focus:border-brand-gold/20 font-bold dark:text-white"
                    />
                    <button 
                      onClick={async () => {
                        if (newCatName && newCatBudget) {
                          await addCategory({ name: newCatName, budget: Number(newCatBudget), icon: newCatIcon });
                          setNewCatName('');
                          setNewCatBudget('');
                        }
                      }}
                      className="px-6 h-12 bg-brand-gold text-deep-navy rounded-2xl font-bold shadow-lg shadow-brand-gold/20"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {categories.map((cat, idx) => (
                    <div key={`manage-cat-${cat.id}-${idx}`} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-2xl group">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{cat.icon}</span>
                        <div>
                          <p className="text-sm font-bold dark:text-white">{cat.name}</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{formatCurrency(cat.budget, currency)} / mo</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => deleteCategory(cat.id)}
                        className="p-2 text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <LogOut className="w-4 h-4 rotate-180" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!showCategoryManager && (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat, idx) => (
                  <span key={`pill-cat-${cat.id}-${idx}`} className="px-3 py-1 bg-gray-50 dark:bg-gray-900 rounded-full text-[10px] font-bold text-gray-500 uppercase tracking-widest border border-white/50 dark:border-white/5">
                    {cat.icon} {cat.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-3 py-5 bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 rounded-[2.5rem] font-bold text-lg hover:bg-rose-100 transition-all"
          >
            <LogOut className="w-6 h-6" />
            {t('logout')}
          </button>
        </div>
      </main>
    </motion.div>
  );
}
