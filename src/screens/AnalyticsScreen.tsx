/**
 * FinTrack Pro — Analytics Screen (Placeholder)
 * Will contain donut chart, bar chart, and category breakdown.
 */

import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { Card, ScreenHeader, EmptyState, CategoryIcon } from '../components';
import { useTransactionStore } from '../store/useTransactionStore';
import { useCategoryStore } from '../store/useCategoryStore';
import { useSettingsStore } from '../store/useSettingsStore';

export const AnalyticsScreen: React.FC = () => {
  const { colors } = useTheme();
  const transactions = useTransactionStore((s) => s.transactions);
  const categories = useCategoryStore((s) => s.categories);
  const currencySymbol = useSettingsStore((s) => s.currencySymbol);

  const expenses = transactions.filter((t) => t.type === 'expense');
  const income = transactions.filter((t) => t.type === 'income');

  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);
  const savings = totalIncome - totalExpense;

  const formatAmount = (amount: number) =>
    `${currencySymbol}${Math.abs(amount).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

  // Category breakdown
  const categoryBreakdown = categories
    .map((cat) => {
      const catExpenses = expenses.filter((t) => t.categoryId === cat.id);
      const total = catExpenses.reduce((sum, t) => sum + t.amount, 0);
      return { ...cat, total, count: catExpenses.length };
    })
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);

  if (transactions.length === 0) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
        <ScreenHeader title="Analytics" />
        <EmptyState
          emoji="📊"
          title="No data yet"
          description="Start adding transactions to see your spending analytics and insights."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Analytics" subtitle="Your spending insights" />

        {/* Summary Cards */}
        <View style={styles.section}>
          <View style={styles.summaryRow}>
            <Card style={[styles.summaryCard, { flex: 1, marginRight: 6 }]}>
              <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Income</Text>
              <Text style={[styles.summaryValue, { color: colors.teal }]}>
                {formatAmount(totalIncome)}
              </Text>
            </Card>
            <Card style={[styles.summaryCard, { flex: 1, marginHorizontal: 6 }]}>
              <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Expense</Text>
              <Text style={[styles.summaryValue, { color: colors.red }]}>
                {formatAmount(totalExpense)}
              </Text>
            </Card>
            <Card style={[styles.summaryCard, { flex: 1, marginLeft: 6 }]}>
              <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Savings</Text>
              <Text
                style={[
                  styles.summaryValue,
                  { color: savings >= 0 ? colors.green : colors.red },
                ]}
              >
                {savings >= 0 ? '+' : '-'}{formatAmount(savings)}
              </Text>
            </Card>
          </View>
        </View>

        {/* Category Breakdown */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Expense by Category
          </Text>
          {categoryBreakdown.map((cat) => {
            const percentage = totalExpense > 0 ? (cat.total / totalExpense) * 100 : 0;
            return (
              <Card key={cat.id} style={styles.catCard}>
                <View style={styles.catRow}>
                  <View
                    style={[
                      styles.catIcon,
                      { backgroundColor: cat.color + '20' },
                    ]}
                  >
                    <CategoryIcon
                      icon={cat.icon}
                      iconImageUri={cat.iconImageUri}
                      size={20}
                    />
                  </View>
                  <View style={styles.catInfo}>
                    <View style={styles.catHeader}>
                      <Text style={[styles.catName, { color: colors.text }]}>
                        {cat.name}
                      </Text>
                      <Text style={[styles.catAmount, { color: colors.text }]}>
                        {formatAmount(cat.total)}
                      </Text>
                    </View>
                    <View style={styles.catBarWrap}>
                      <View
                        style={[
                          styles.catBarBg,
                          { backgroundColor: colors.surface2 },
                        ]}
                      >
                        <View
                          style={[
                            styles.catBarFill,
                            {
                              backgroundColor: cat.color,
                              width: `${Math.min(percentage, 100)}%`,
                            },
                          ]}
                        />
                      </View>
                      <Text style={[styles.catPercent, { color: colors.textMuted }]}>
                        {percentage.toFixed(1)}%
                      </Text>
                    </View>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  section: {
    paddingHorizontal: Spacing.screenPadding,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.body,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
  },
  summaryCard: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: 8,
  },
  summaryLabel: {
    fontSize: FontSizes.label,
    fontWeight: '500',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: FontSizes.body,
    fontWeight: '700',
  },
  catCard: {
    marginBottom: Spacing.sm,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  catIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  catEmoji: { fontSize: 18 },
  catInfo: { flex: 1 },
  catHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  catName: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
  },
  catAmount: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
  },
  catBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  catBarBg: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginRight: 8,
  },
  catBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  catPercent: {
    fontSize: FontSizes.label,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'right',
  },
});
