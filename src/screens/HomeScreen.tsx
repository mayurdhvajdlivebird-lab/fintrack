/**
 * FinTrack Pro — Home / Dashboard Screen
 * Shows balance card, income/expense stats, separate lists, and recent transactions.
 */

import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { Card, ScreenHeader, EmptyState, Divider, Badge } from '../components';
import { useTransactionStore } from '../store/useTransactionStore';
import { useCategoryStore } from '../store/useCategoryStore';
import { useSettingsStore } from '../store/useSettingsStore';

type ViewTab = 'all' | 'income' | 'expense';

export const HomeScreen: React.FC = () => {
  const { colors } = useTheme();
  const transactions = useTransactionStore((s) => s.transactions);
  const categories = useCategoryStore((s) => s.categories);
  const currencySymbol = useSettingsStore((s) => s.currencySymbol);
  const [activeTab, setActiveTab] = useState<ViewTab>('all');

  // Compute summary for current month
  const now = new Date();
  const thisMonthTxns = useMemo(
    () =>
      transactions.filter((t) => {
        const d = new Date(t.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }),
    [transactions],
  );

  const totalIncome = useMemo(
    () => thisMonthTxns.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
    [thisMonthTxns],
  );
  const totalExpense = useMemo(
    () => thisMonthTxns.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    [thisMonthTxns],
  );
  const allTimeIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const allTimeExpense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = allTimeIncome - allTimeExpense;

  // Filtered transactions based on active tab
  const displayedTransactions = useMemo(() => {
    let list = [...transactions];
    if (activeTab === 'income') list = list.filter((t) => t.type === 'income');
    if (activeTab === 'expense') list = list.filter((t) => t.type === 'expense');
    list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return list.slice(0, 10);
  }, [transactions, activeTab]);

  // Top expense categories this month
  const topCategories = useMemo(() => {
    const map = new Map<string, number>();
    thisMonthTxns
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amount);
      });
    return Array.from(map.entries())
      .map(([catId, total]) => {
        const cat = categories.find((c) => c.id === catId);
        return { catId, total, name: cat?.name ?? 'Other', icon: cat?.icon ?? '📌', color: cat?.color ?? '#94A3B8' };
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [thisMonthTxns, categories]);

  const getCategoryName = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.name ?? 'Unknown';
  const getCategoryIcon = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.icon ?? '📌';
  const getCategoryColor = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.color ?? colors.accent;

  const formatAmount = (amount: number) =>
    `${currencySymbol}${amount.toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}`;
  };

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const tabs: { key: ViewTab; label: string; color: string }[] = [
    { key: 'all', label: 'All', color: colors.accent },
    { key: 'income', label: 'Income', color: colors.teal },
    { key: 'expense', label: 'Expense', color: colors.red },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="FinTrack" subtitle="Smart Money Manager" />

        {/* Balance Card */}
        <View style={styles.section}>
          <Card
            variant="elevated"
            style={[styles.balanceCard, { backgroundColor: colors.accent }]}
          >
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <Text style={styles.balanceAmount}>
              {balance < 0 ? '-' : ''}{formatAmount(Math.abs(balance))}
            </Text>
            <View style={styles.balanceRow}>
              <View style={styles.balanceStat}>
                <View style={[styles.dotIndicator, { backgroundColor: '#4ECDC4' }]} />
                <View>
                  <Text style={styles.balanceStatLabel}>Income</Text>
                  <Text style={styles.balanceStatValue}>{formatAmount(allTimeIncome)}</Text>
                </View>
              </View>
              <View style={styles.balanceDivider} />
              <View style={styles.balanceStat}>
                <View style={[styles.dotIndicator, { backgroundColor: '#FF5C7A' }]} />
                <View>
                  <Text style={styles.balanceStatLabel}>Expense</Text>
                  <Text style={styles.balanceStatValue}>{formatAmount(allTimeExpense)}</Text>
                </View>
              </View>
            </View>
          </Card>
        </View>

        {/* Monthly Summary */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {monthNames[now.getMonth()]} {now.getFullYear()}
          </Text>
          <View style={styles.monthRow}>
            <Card style={[styles.monthCard, { borderLeftColor: colors.teal, borderLeftWidth: 3 }]}>
              <Text style={styles.monthEmoji}>📈</Text>
              <Text style={[styles.monthLabel, { color: colors.textMuted }]}>Income</Text>
              <Text style={[styles.monthValue, { color: colors.teal }]}>
                +{formatAmount(totalIncome)}
              </Text>
              <Text style={[styles.monthCount, { color: colors.textMuted }]}>
                {thisMonthTxns.filter(t => t.type === 'income').length} transactions
              </Text>
            </Card>
            <Card style={[styles.monthCard, { borderLeftColor: colors.red, borderLeftWidth: 3 }]}>
              <Text style={styles.monthEmoji}>📉</Text>
              <Text style={[styles.monthLabel, { color: colors.textMuted }]}>Expense</Text>
              <Text style={[styles.monthValue, { color: colors.red }]}>
                -{formatAmount(totalExpense)}
              </Text>
              <Text style={[styles.monthCount, { color: colors.textMuted }]}>
                {thisMonthTxns.filter(t => t.type === 'expense').length} transactions
              </Text>
            </Card>
          </View>
          {/* Net savings */}
          <Card style={styles.savingsCard}>
            <View style={styles.savingsRow}>
              <View>
                <Text style={[styles.savingsLabel, { color: colors.textMuted }]}>Net Savings</Text>
                <Text
                  style={[
                    styles.savingsValue,
                    { color: totalIncome - totalExpense >= 0 ? colors.green : colors.red },
                  ]}
                >
                  {totalIncome - totalExpense >= 0 ? '+' : '-'}
                  {formatAmount(Math.abs(totalIncome - totalExpense))}
                </Text>
              </View>
              <View
                style={[
                  styles.savingsBadge,
                  {
                    backgroundColor:
                      totalIncome - totalExpense >= 0 ? colors.green + '15' : colors.red + '15',
                  },
                ]}
              >
                <Text style={{ fontSize: 20 }}>
                  {totalIncome - totalExpense >= 0 ? '🟢' : '🔴'}
                </Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Top Expense Categories */}
        {topCategories.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Top Spending
            </Text>
            <Card>
              {topCategories.map((cat, idx) => {
                const pct = totalExpense > 0 ? (cat.total / totalExpense) * 100 : 0;
                return (
                  <View key={cat.catId}>
                    <View style={styles.topCatRow}>
                      <View style={[styles.topCatIcon, { backgroundColor: cat.color + '20' }]}>
                        <Text style={{ fontSize: 18 }}>{cat.icon}</Text>
                      </View>
                      <View style={styles.topCatInfo}>
                        <Text style={[styles.topCatName, { color: colors.text }]}>{cat.name}</Text>
                        <View style={[styles.topCatBarBg, { backgroundColor: colors.surface2 }]}>
                          <View
                            style={[
                              styles.topCatBarFill,
                              { backgroundColor: cat.color, width: `${Math.min(pct, 100)}%` },
                            ]}
                          />
                        </View>
                      </View>
                      <View style={styles.topCatRight}>
                        <Text style={[styles.topCatAmount, { color: colors.text }]}>
                          {formatAmount(cat.total)}
                        </Text>
                        <Text style={[styles.topCatPct, { color: colors.textMuted }]}>
                          {pct.toFixed(1)}%
                        </Text>
                      </View>
                    </View>
                    {idx < topCategories.length - 1 && <Divider spacing={4} />}
                  </View>
                );
              })}
            </Card>
          </View>
        )}

        {/* Transaction Tabs & List */}
        <View style={styles.section}>
          <View style={styles.tabHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>
              Transactions
            </Text>
            <View style={styles.tabRow}>
              {tabs.map((tab) => (
                <TouchableOpacity
                  key={tab.key}
                  onPress={() => setActiveTab(tab.key)}
                  style={[
                    styles.tab,
                    {
                      backgroundColor:
                        activeTab === tab.key ? tab.color + '18' : 'transparent',
                      borderColor: activeTab === tab.key ? tab.color : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      {
                        color: activeTab === tab.key ? tab.color : colors.textMuted,
                        fontWeight: activeTab === tab.key ? '700' : '500',
                      },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {displayedTransactions.length === 0 ? (
            <EmptyState
              emoji={activeTab === 'income' ? '💰' : activeTab === 'expense' ? '💸' : '📝'}
              title={
                activeTab === 'income'
                  ? 'No income yet'
                  : activeTab === 'expense'
                  ? 'No expenses yet'
                  : 'No transactions yet'
              }
              description="Tap the + button to add your first transaction."
            />
          ) : (
            <Card>
              {displayedTransactions.map((t, index) => (
                <View key={t.id}>
                  <View style={styles.txRow}>
                    <View
                      style={[
                        styles.txIcon,
                        { backgroundColor: getCategoryColor(t.categoryId) + '20' },
                      ]}
                    >
                      <Text style={styles.txIconEmoji}>
                        {getCategoryIcon(t.categoryId)}
                      </Text>
                    </View>
                    <View style={styles.txInfo}>
                      <Text style={[styles.txCategory, { color: colors.text }]}>
                        {getCategoryName(t.categoryId)}
                      </Text>
                      <View style={styles.txMeta}>
                        <Text style={[styles.txNote, { color: colors.textMuted }]} numberOfLines={1}>
                          {t.note || formatDate(t.date)}
                        </Text>
                        <Badge
                          label={t.type === 'income' ? 'Income' : 'Expense'}
                          color={t.type === 'income' ? colors.teal + '15' : colors.red + '15'}
                          textColor={t.type === 'income' ? colors.teal : colors.red}
                          size="sm"
                        />
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.txAmount,
                        { color: t.type === 'income' ? colors.teal : colors.red },
                      ]}
                    >
                      {t.type === 'income' ? '+' : '-'}{formatAmount(t.amount)}
                    </Text>
                  </View>
                  {index < displayedTransactions.length - 1 && (
                    <Divider spacing={Spacing.sm} />
                  )}
                </View>
              ))}
            </Card>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 20 },
  section: {
    paddingHorizontal: Spacing.screenPadding,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.body,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  // Balance Card
  balanceCard: {
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
  balanceLabel: {
    fontSize: FontSizes.bodySmall,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: FontSizes.hero,
    color: '#FFFFFF',
    fontWeight: '700',
    marginBottom: Spacing.lg,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceStat: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dotIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  balanceStatLabel: {
    fontSize: FontSizes.label,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '500',
  },
  balanceStatValue: {
    fontSize: FontSizes.bodySmall,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  balanceDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginHorizontal: Spacing.md,
  },
  // Monthly stats
  monthRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  monthCard: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderLeftWidth: 3,
  },
  monthEmoji: { fontSize: 22, marginBottom: 4 },
  monthLabel: { fontSize: FontSizes.label, fontWeight: '500', marginBottom: 2 },
  monthValue: { fontSize: FontSizes.h3, fontWeight: '700' },
  monthCount: { fontSize: FontSizes.label, marginTop: 2 },
  savingsCard: { marginBottom: 0 },
  savingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  savingsLabel: { fontSize: FontSizes.caption, fontWeight: '500' },
  savingsValue: { fontSize: FontSizes.h3, fontWeight: '700', marginTop: 2 },
  savingsBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Top categories
  topCatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  topCatIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  topCatInfo: { flex: 1, marginRight: Spacing.md },
  topCatName: { fontSize: FontSizes.bodySmall, fontWeight: '600', marginBottom: 4 },
  topCatBarBg: { height: 4, borderRadius: 2, overflow: 'hidden' },
  topCatBarFill: { height: '100%', borderRadius: 2 },
  topCatRight: { alignItems: 'flex-end' },
  topCatAmount: { fontSize: FontSizes.bodySmall, fontWeight: '700' },
  topCatPct: { fontSize: FontSizes.label, marginTop: 2 },
  // Tabs
  tabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 6,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.chip,
    borderWidth: 1,
  },
  tabText: {
    fontSize: FontSizes.label,
  },
  // Transactions
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  txIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  txIconEmoji: { fontSize: 20 },
  txInfo: { flex: 1 },
  txCategory: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
  },
  txMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  txNote: {
    fontSize: FontSizes.caption,
  },
  txAmount: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
  },
});
