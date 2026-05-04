/**
 * FinTrack Pro — Default Categories
 * Pre-loaded categories for first launch.
 */

import { Category } from '../models/types';

const now = Date.now();

export const defaultCategories: Category[] = [
  // Expense categories
  { id: 'cat_food',        name: 'Food & Dining',   icon: '🍕', color: '#FF6B6B', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'expense' },
  { id: 'cat_transport',   name: 'Transport',       icon: '🚗', color: '#4ECDC4', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'expense' },
  { id: 'cat_shopping',    name: 'Shopping',         icon: '🛍️', color: '#A78BFA', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'expense' },
  { id: 'cat_bills',       name: 'Bills & Utilities',icon: '📄', color: '#F59E0B', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'expense' },
  { id: 'cat_health',      name: 'Health',           icon: '💊', color: '#34D399', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'expense' },
  { id: 'cat_entertain',   name: 'Entertainment',    icon: '🎬', color: '#F472B6', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'expense' },
  { id: 'cat_education',   name: 'Education',        icon: '📚', color: '#60A5FA', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'expense' },
  { id: 'cat_groceries',   name: 'Groceries',        icon: '🛒', color: '#10B981', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'expense' },
  { id: 'cat_rent',        name: 'Rent',             icon: '🏠', color: '#8B5CF6', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'expense' },
  // Income categories
  { id: 'cat_salary',      name: 'Salary',           icon: '💰', color: '#6C63FF', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'income' },
  { id: 'cat_freelance',   name: 'Freelance',        icon: '💻', color: '#00D4B8', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'income' },
  { id: 'cat_investments', name: 'Investments',      icon: '📈', color: '#FFB347', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'income' },
  // Generic
  { id: 'cat_other',       name: 'Other',            icon: '📌', color: '#94A3B8', budgetCap: null, isDefault: true, createdAt: now, appliesTo: 'all' },
];
