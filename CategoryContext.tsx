import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../lib/firebase';
import { userService } from '../services/userService';
import { UserCategory } from '../types';

type CategoryContextType = {
  categories: UserCategory[];
  addCategory: (category: Omit<UserCategory, 'id'>) => Promise<void>;
  updateCategory: (id: string, updates: Partial<UserCategory>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  resetToDefaults: () => Promise<void>;
  loading: boolean;
};

const CategoryContext = createContext<CategoryContextType | undefined>(undefined);

export const DEFAULT_CATEGORIES: UserCategory[] = [
  { id: '1', name: 'Food & Dining', icon: '🍔', budget: 5000 },
  { id: '2', name: 'Shopping', icon: '🛍️', budget: 3000 },
  { id: '3', name: 'Transportation', icon: '🚗', budget: 2000 },
  { id: '4', name: 'Entertainment', icon: '🎬', budget: 2000 },
  { id: '5', name: 'Health', icon: '💊', budget: 1000 },
  { id: '6', name: 'Utilities', icon: '💡', budget: 4000 },
];

export function CategoryProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<UserCategory[]>(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      if (auth.currentUser) {
        const profile = await userService.getProfile(auth.currentUser.uid);
        if (profile?.categories && profile.categories.length > 0) {
          setCategories(profile.categories);
        } else if (profile) {
          // Initialize defaults in profile if none exist
          await userService.updateProfile(auth.currentUser.uid, { categories: DEFAULT_CATEGORIES });
        }
      }
      setLoading(false);
    };
    fetchCategories();
  }, []);

  const addCategory = async (newCat: Omit<UserCategory, 'id'>) => {
    const category: UserCategory = {
      ...newCat,
      id: Math.random().toString(36).substr(2, 9)
    };
    const updated = [...categories, category];
    setCategories(updated);
    if (auth.currentUser) {
      await userService.updateProfile(auth.currentUser.uid, { categories: updated });
    }
  };

  const updateCategory = async (id: string, updates: Partial<UserCategory>) => {
    const updated = categories.map(cat => cat.id === id ? { ...cat, ...updates } : cat);
    setCategories(updated);
    if (auth.currentUser) {
      await userService.updateProfile(auth.currentUser.uid, { categories: updated });
    }
  };

  const deleteCategory = async (id: string) => {
    const updated = categories.filter(cat => cat.id !== id);
    setCategories(updated);
    if (auth.currentUser) {
      await userService.updateProfile(auth.currentUser.uid, { categories: updated });
    }
  };

  const resetToDefaults = async () => {
    setCategories(DEFAULT_CATEGORIES);
    if (auth.currentUser) {
      await userService.updateProfile(auth.currentUser.uid, { categories: DEFAULT_CATEGORIES });
    }
  };

  return (
    <CategoryContext.Provider value={{ categories, addCategory, updateCategory, deleteCategory, resetToDefaults, loading }}>
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategories() {
  const context = useContext(CategoryContext);
  if (context === undefined) {
    throw new Error('useCategories must be used within a CategoryProvider');
  }
  return context;
}
