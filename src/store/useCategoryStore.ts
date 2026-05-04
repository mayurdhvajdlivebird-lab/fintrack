/**
 * FinTrack Pro — Category Store (Zustand)
 * Manages categories with AsyncStorage persistence.
 */

import { create } from 'zustand';
import { Category } from '../models/types';
import { getStorageItem, setStorageItem, StorageKeys } from '../utils/storage';
import { defaultCategories } from '../constants/defaultCategories';
import { deleteCategoryIconFileIfExists } from '../utils/categoryIconStorage';

interface CategoryStore {
  categories: Category[];
  loaded: boolean;
  loadCategories: () => Promise<void>;
  addCategory: (category: Category) => Promise<void>;
  updateCategory: (id: string, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  getCategoryById: (id: string) => Category | undefined;
  replaceAllCategories: (categories: Category[]) => Promise<void>;
}

export const useCategoryStore = create<CategoryStore>((set, get) => ({
  categories: [],
  loaded: false,

  loadCategories: async () => {
    const saved = await getStorageItem<Category[]>(StorageKeys.CATEGORIES);
    if (saved && saved.length > 0) {
      set({ categories: saved, loaded: true });
    } else {
      // First launch — seed with default categories
      await setStorageItem(StorageKeys.CATEGORIES, defaultCategories);
      set({ categories: defaultCategories, loaded: true });
    }
  },

  addCategory: async (category) => {
    const updated = [...get().categories, category];
    set({ categories: updated });
    await setStorageItem(StorageKeys.CATEGORIES, updated);
  },

  updateCategory: async (id, updates) => {
    const updated = get().categories.map((cat) =>
      cat.id === id ? { ...cat, ...updates } : cat,
    );
    set({ categories: updated });
    await setStorageItem(StorageKeys.CATEGORIES, updated);
  },

  deleteCategory: async (id) => {
    const cat = get().categories.find((c) => c.id === id);
    if (cat?.iconImageUri) {
      await deleteCategoryIconFileIfExists(cat.iconImageUri);
    }
    const updated = get().categories.filter((c) => c.id !== id);
    set({ categories: updated });
    await setStorageItem(StorageKeys.CATEGORIES, updated);
  },

  getCategoryById: (id) => {
    return get().categories.find((cat) => cat.id === id);
  },

  replaceAllCategories: async (categories) => {
    set({ categories, loaded: true });
    await setStorageItem(StorageKeys.CATEGORIES, categories);
  },
}));
