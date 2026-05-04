/**
 * FinTrack Pro — Categories Screen
 * Grid of all categories with stats. Add, edit, delete categories.
 */

import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { Card, ScreenHeader, EmptyState, AddCategoryModal, CategoryIcon } from '../components';
import { useCategoryStore } from '../store/useCategoryStore';
import { useTransactionStore } from '../store/useTransactionStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { Category } from '../models/types';

export const CategoriesScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const categories = useCategoryStore((s) => s.categories);
  const transactions = useTransactionStore((s) => s.transactions);
  const currencySymbol = useSettingsStore((s) => s.currencySymbol);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const formatAmount = (amount: number) =>
    `${currencySymbol}${amount.toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;

  // Get current month transactions
  const now = new Date();
  const thisMonthTxns = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalExpenseThisMonth = thisMonthTxns
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingCategory(null);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {navigation.canGoBack() && (
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12}>
              <Text style={[styles.back, { color: colors.accent }]}>‹ Back</Text>
            </TouchableOpacity>
          </View>
        )}
        <ScreenHeader
          title="Categories"
          subtitle={`${categories.length} categories`}
          rightAction={
            <TouchableOpacity
              onPress={() => {
                setEditingCategory(null);
                setShowAddModal(true);
              }}
              style={[styles.addBtn, { backgroundColor: colors.accent }]}
            >
              <Text style={styles.addBtnText}>+ New</Text>
            </TouchableOpacity>
          }
        />

        {categories.length === 0 ? (
          <EmptyState
            emoji="🏷️"
            title="No categories"
            description="Create your first category to organize your transactions."
            actionLabel="Create Category"
            onAction={() => setShowAddModal(true)}
          />
        ) : (
          <View style={styles.grid}>
            {categories.map((cat) => {
              const catTxns = thisMonthTxns.filter(
                (t) => t.categoryId === cat.id && t.type === 'expense',
              );
              const spent = catTxns.reduce((sum, t) => sum + t.amount, 0);
              const incomeTotal = thisMonthTxns
                .filter((t) => t.categoryId === cat.id && t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0);
              const count = thisMonthTxns.filter((t) => t.categoryId === cat.id).length;
              const percentage =
                totalExpenseThisMonth > 0
                  ? ((spent / totalExpenseThisMonth) * 100).toFixed(1)
                  : '0.0';
              const budgetProgress =
                cat.budgetCap && cat.budgetCap > 0
                  ? Math.min(spent / cat.budgetCap, 1)
                  : null;

              return (
                <Card
                  key={cat.id}
                  style={styles.catCard}
                  onPress={() => handleEditCategory(cat)}
                >
                  <View style={styles.catTop}>
                    <View
                      style={[
                        styles.iconBubble,
                        { backgroundColor: cat.color + '20' },
                      ]}
                    >
                      <CategoryIcon icon={cat.icon} iconImageUri={cat.iconImageUri} size={22} />
                    </View>
                    <View style={styles.catBadgeRow}>
                      {!cat.isDefault && (
                        <View style={[styles.customBadge, { backgroundColor: colors.accent + '15' }]}>
                          <Text style={[styles.customBadgeText, { color: colors.accent }]}>Custom</Text>
                        </View>
                      )}
                      <View
                        style={[styles.colorDot, { backgroundColor: cat.color }]}
                      />
                    </View>
                  </View>
                  <Text
                    style={[styles.catName, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {cat.name}
                  </Text>

                  {/* Show both income and expense if relevant */}
                  {spent > 0 && (
                    <Text style={[styles.catSpent, { color: colors.red }]}>
                      ↓ {formatAmount(spent)}
                    </Text>
                  )}
                  {incomeTotal > 0 && (
                    <Text style={[styles.catIncome, { color: colors.teal }]}>
                      ↑ {formatAmount(incomeTotal)}
                    </Text>
                  )}
                  <Text style={[styles.catCount, { color: colors.textMuted }]}>
                    {count} txn{count !== 1 ? 's' : ''} this month
                  </Text>

                  {cat.budgetCap && budgetProgress !== null && (
                    <View style={styles.budgetWrap}>
                      <View
                        style={[
                          styles.budgetBg,
                          { backgroundColor: colors.surface2 },
                        ]}
                      >
                        <View
                          style={[
                            styles.budgetFill,
                            {
                              backgroundColor:
                                budgetProgress > 0.8 ? colors.red : cat.color,
                              width: `${budgetProgress * 100}%`,
                            },
                          ]}
                        />
                      </View>
                      <Text style={[styles.budgetText, { color: colors.textMuted }]}>
                        {formatAmount(spent)} / {formatAmount(cat.budgetCap)}
                      </Text>
                    </View>
                  )}
                  {spent > 0 && totalExpenseThisMonth > 0 && (
                    <Text style={[styles.percentBadge, { color: cat.color }]}>
                      {percentage}% of expenses
                    </Text>
                  )}
                </Card>
              );
            })}

            {/* Add New Category Card */}
            <TouchableOpacity
              onPress={() => {
                setEditingCategory(null);
                setShowAddModal(true);
              }}
              style={[
                styles.catCard,
                styles.addCatCard,
                { borderColor: colors.border, backgroundColor: colors.surface2 },
              ]}
            >
              <Text style={styles.addCatPlus}>+</Text>
              <Text style={[styles.addCatLabel, { color: colors.textMuted }]}>
                Add Category
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add/Edit Category Modal */}
      <AddCategoryModal
        visible={showAddModal}
        onClose={handleCloseModal}
        editCategory={editingCategory}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: 4,
  },
  back: {
    fontSize: FontSizes.body,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.screenPadding - 4,
  },
  catCard: {
    width: '46%',
    marginHorizontal: '2%',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.md,
  },
  catTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  iconBubble: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconEmoji: { fontSize: 22 },
  catBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  customBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  customBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  catName: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
    marginBottom: 4,
  },
  catSpent: {
    fontSize: FontSizes.caption,
    fontWeight: '600',
  },
  catIncome: {
    fontSize: FontSizes.caption,
    fontWeight: '600',
  },
  catCount: {
    fontSize: FontSizes.label,
    fontWeight: '500',
    marginTop: 2,
    marginBottom: 4,
  },
  budgetWrap: {
    marginTop: 4,
    marginBottom: 4,
  },
  budgetBg: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 3,
  },
  budgetFill: {
    height: '100%',
    borderRadius: 2,
  },
  budgetText: {
    fontSize: 9,
    fontWeight: '500',
  },
  percentBadge: {
    fontSize: FontSizes.label,
    fontWeight: '600',
    marginTop: 2,
  },
  addBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radii.chip,
  },
  addBtnText: {
    color: '#FFF',
    fontSize: FontSizes.caption,
    fontWeight: '600',
  },
  addCatCard: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: Radii.card,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  addCatPlus: {
    fontSize: 32,
    color: '#8B90A8',
    fontWeight: '300',
    marginBottom: 4,
  },
  addCatLabel: {
    fontSize: FontSizes.caption,
    fontWeight: '500',
  },
});
