import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../lib/firebase';
import { userService } from '../services/userService';

type CurrencyContextType = {
  currency: string;
  setCurrency: (currency: string) => void;
  loading: boolean;
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', locale: 'en-IN' },
  { code: 'USD', symbol: '$', locale: 'en-US' },
  { code: 'EUR', symbol: '€', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', locale: 'en-GB' },
  { code: 'AUD', symbol: 'A$', locale: 'en-AU' },
  { code: 'JPY', symbol: '¥', locale: 'ja-JP' },
];

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState('INR');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrency = async () => {
      if (auth.currentUser) {
        const profile = await userService.getProfile(auth.currentUser.uid);
        if (profile?.currency) {
          setCurrencyState(profile.currency);
        }
      }
      setLoading(false);
    };
    fetchCurrency();
  }, []);

  const setCurrency = async (newCurrency: string) => {
    setCurrencyState(newCurrency);
    if (auth.currentUser) {
      await userService.updateProfile(auth.currentUser.uid, { currency: newCurrency });
    }
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, loading }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}
