import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ta';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Nav
    home: 'Home',
    analytics: 'Analytics',
    history: 'History',
    profile: 'Profile',
    // Dashboard
    total_balance: 'Total Balance',
    income: 'Income',
    expense: 'Expense',
    recent_transactions: 'Recent Transactions',
    view_all: 'View All',
    daily_spend_limit: 'Daily spend limit',
    // Settings/Profile
    settings: 'Settings',
    edit_profile: 'Edit Profile',
    name: 'Name',
    email: 'Email',
    currency: 'Currency',
    language: 'Language',
    theme: 'Theme',
    dark_mode: 'Dark Mode',
    light_mode: 'Light Mode',
    help_support: 'Help & Support',
    reset_data: 'Reset all data',
    reset_confirm_msg: 'Are you sure you want to delete all transactions and reset categories? This cannot be undone.',
    logout: 'Logout',
    save: 'Save',
    cancel: 'Cancel',
    // Analytics
    overview: 'Overview',
    spending_breakdown: 'Spending Breakdown',
    insights: 'AI Insights',
    // History
    all_transactions: 'All Transactions',
    search: 'Search transactions...',
    all_categories: 'All Categories',
    // Forms
    add_transaction: 'Add Transaction',
    amount: 'Amount',
    category: 'Category',
    note: 'Note',
    date: 'Date',
    // Notifications
    notif_daily_reminder_title: 'Daily Reminder',
    notif_daily_reminder_msg: "Inniku spend add pannalaya?",
    notif_budget_alert_title: 'Budget Alert',
    notif_budget_alert_msg: 'You have reached your monthly budget limit!',
    notif_bill_due_title: 'Bill Due Reminder',
    notif_bill_due_msg: 'A bill is due soon. Please check your recurring expenses.',
  },
  ta: {
    // Nav
    home: 'முகப்பு',
    analytics: 'பகுப்பாய்வு',
    history: 'வரலாறு',
    profile: 'சுயவிவரம்',
    // Dashboard
    total_balance: 'மொத்த இருப்பு',
    income: 'வருமானம்',
    expense: 'செலவு',
    recent_transactions: 'சமீபத்திய பரிவர்த்தனைகள்',
    view_all: 'அனைத்தையும் பார்',
    daily_spend_limit: 'தினசரி வரம்பு',
    // Settings/Profile
    settings: 'அமைப்புகள்',
    edit_profile: 'சுயவிவரத்தை திருத்து',
    name: 'பெயர்',
    email: 'மின்னஞ்சல்',
    currency: 'நாணயம்',
    language: 'மொழி',
    theme: 'தீம்',
    dark_mode: 'இருண்ட பயன்முறை',
    light_mode: 'ஒளி பயன்முறை',
    help_support: 'உதவி மற்றும் ஆதரவு',
    reset_data: 'அனைத்து தரவையும் மீட்டமை',
    reset_confirm_msg: 'அனைத்து பரிவர்த்தனைகளையும் ரத்து செய்யவும் வகைகளை மீட்டமைக்கவும் நிச்சயமாக விரும்புகிறீர்களா? இதை மாற்ற முடியாது.',
    logout: 'வெளியேறு',
    save: 'சேமி',
    cancel: 'ரத்துசெய்',
    // Analytics
    overview: 'மேலோட்டம்',
    spending_breakdown: 'செலவு விவரம்',
    insights: 'AI ஆலோசனைகள்',
    // History
    all_transactions: 'அனைத்து பரிவர்த்தனைகள்',
    search: 'தேடு...',
    all_categories: 'அனைத்து வகைகளும்',
    // Forms
    add_transaction: 'பரிவர்த்தனையைச் சேர்',
    amount: 'தொகை',
    category: 'வகை',
    note: 'குறிப்பு',
    date: 'தேதி',
    // Notifications
    notif_daily_reminder_title: 'தினசரி நினைவூட்டல்',
    notif_daily_reminder_msg: "இன்னைக்கு செலவு சேர்த்தீர்களா?",
    notif_budget_alert_title: 'பட்ஜெட் எச்சரிக்கை',
    notif_budget_alert_msg: 'உங்கள் மாதாந்திர பட்ஜெட் வரம்பை எட்டிவிட்டீர்கள்!',
    notif_bill_due_title: 'பில் நினைவூட்டல்',
    notif_bill_due_msg: 'ஒரு பில் நிலுவையில் உள்ளது. தயவுசெய்து சரிபார்க்கவும்.',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('app-language') as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('app-language', language);
  }, [language]);

  const t = (key: string) => {
    const keys = key.split('.');
    let value: any = translations[language];
    for (const k of keys) {
      if (value && value[k]) {
        value = value[k];
      } else {
        return key;
      }
    }
    return value as string;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
