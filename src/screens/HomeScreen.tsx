/**
 * FinTrack Pro — Home / Dashboard Screen
 * Shows balance card, income/expense stats, separate lists, and recent transactions.
 */

import React, { useMemo, useState, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { Card, ScreenHeader, EmptyState, Divider, Badge, CategoryIcon } from '../components';
import { useTransactionStore } from '../store/useTransactionStore';
import { useCategoryStore } from '../store/useCategoryStore';
import { useAccountStore } from '../store/useAccountStore';
import { resolveTransactionAccountId } from '../utils/transactionAccount';
import { useSettingsStore } from '../store/useSettingsStore';
import { formatTransactionTimeLabel } from '../utils/transactionDateDisplay';

type ViewTab = 'all' | 'income' | 'expense';

export const HomeScreen: React.FC = () => {
  const { colors } = useTheme();
  const transactions = useTransactionStore((s) => s.transactions);
  const categories = useCategoryStore((s) => s.categories);
  const accounts = useAccountStore((s) => s.accounts);
  const currencySymbol = useSettingsStore((s) => s.currencySymbol);
  const [activeTab, setActiveTab] = useState<ViewTab>('all');
  const [inactiveSectionOpen, setInactiveSectionOpen] = useState(false);
  const [inactiveAccountOpenId, setInactiveAccountOpenId] = useState<string | null>(null);

  /**
   * Function: isTransactionOnActiveAccount
   * Purpose: Returns whether a transaction should appear in dashboard totals/lists (active account only).
   *
   * Code Flow:
   * 1. Resolve the row’s account id via `resolveTransactionAccountId`.
   * 2. Look up the account in `accounts`; if missing, treat as visible (legacy/orphan).
   * 3. Return true when the account exists and `isActive` is true.
   */
  const isTransactionOnActiveAccount = useCallback(
    (t: (typeof transactions)[number]) => {
      const id = resolveTransactionAccountId(t);
      const acc = accounts.find((a) => a.id === id);
      if (!acc) return true;
      return acc.isActive;
    },
    [accounts],
  );

  const dashboardTransactions = useMemo(
    () => transactions.filter(isTransactionOnActiveAccount),
    [transactions, isTransactionOnActiveAccount],
  );

  const inactiveAccounts = useMemo(
    () => accounts.filter((a) => !a.isActive),
    [accounts],
  );

  // Compute summary for current month (active accounts only on dashboard)
  const now = new Date();
  const thisMonthTxns = useMemo(
    () =>
      dashboardTransactions.filter((t) => {
        const d = new Date(t.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }),
    [dashboardTransactions],
  );

  const totalIncome = useMemo(
    () => thisMonthTxns.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
    [thisMonthTxns],
  );
  const totalExpense = useMemo(
    () => thisMonthTxns.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    [thisMonthTxns],
  );
  const allTimeIncome = dashboardTransactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);
  const allTimeExpense = dashboardTransactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);
  const balance = allTimeIncome - allTimeExpense;

  // Filtered transactions based on active tab
  const displayedTransactions = useMemo(() => {
    let list = [...dashboardTransactions];
    if (activeTab === 'income') list = list.filter((t) => t.type === 'income');
    if (activeTab === 'expense') list = list.filter((t) => t.type === 'expense');
    list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return list.slice(0, 10);
  }, [dashboardTransactions, activeTab]);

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
        return {
          catId,
          total,
          name: cat?.name ?? 'Other',
          icon: cat?.icon ?? '📌',
          iconImageUri: cat?.iconImageUri,
          color: cat?.color ?? '#94A3B8',
        };
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [thisMonthTxns, categories]);

  const getCategoryName = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.name ?? 'Unknown';
  const getCategoryColor = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.color ?? colors.accent;
  const getAccountName = (t: (typeof transactions)[number]) =>
    accounts.find((a) => a.id === resolveTransactionAccountId(t))?.name ?? 'Account';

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
                        <CategoryIcon
                          icon={cat.icon}
                          iconImageUri={cat.iconImageUri}
                          size={18}
                        />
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
              {displayedTransactions.map((t, index) => {
                const catRow = categories.find((c) => c.id === t.categoryId);
                return (
                <View key={t.id}>
                  <View style={styles.txRow}>
                    <View
                      style={[
                        styles.txIcon,
                        { backgroundColor: getCategoryColor(t.categoryId) + '20' },
                      ]}
                    >
                      <CategoryIcon
                        icon={catRow?.icon ?? '📌'}
                        iconImageUri={catRow?.iconImageUri}
                        size={18}
                      />
                    </View>
                    <View style={styles.txInfo}>
                      <Text style={[styles.txCategory, { color: colors.text }]}>
                        {getCategoryName(t.categoryId)}
                      </Text>
                      <Text style={[styles.txAccount, { color: colors.textMuted }]} numberOfLines={1}>
                        {getAccountName(t)}
                      </Text>
                      <View style={styles.txMeta}>
                        <Text style={[styles.txNote, { color: colors.textMuted }]} numberOfLines={1}>
                          {t.note || formatDate(t.date)}
                        </Text>
                        <Text style={[styles.txTimeHome, { color: colors.textMuted }]}>
                          {formatTransactionTimeLabel(t.date)}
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
              );
              })}
            </Card>
          )}
        </View>

        {/* Inactive accounts — excluded from totals above; expand to inspect transactions */}
        {inactiveAccounts.length > 0 ? (
          <View style={styles.section}>
            <TouchableOpacity
              onPress={() => {
                setInactiveSectionOpen((o) => !o);
                setInactiveAccountOpenId(null);
              }}
              activeOpacity={0.7}
              style={[
                styles.inactiveHeader,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View>
                <Text style={[styles.inactiveTitle, { color: colors.text }]}>Inactive accounts</Text>
                <Text style={[styles.inactiveSub, { color: colors.textMuted }]}>
                  Hidden from dashboard totals · {inactiveAccounts.length} account
                  {inactiveAccounts.length !== 1 ? 's' : ''}
                </Text>
              </View>
              <Text style={[styles.inactiveChevron, { color: colors.textMuted }]}>
                {inactiveSectionOpen ? '▼' : '▶'}
              </Text>
            </TouchableOpacity>

            {inactiveSectionOpen ? (
              <Card style={styles.inactiveCard}>
                {inactiveAccounts.map((acc, accIdx) => {
                  const accTx = transactions
                    .filter((t) => resolveTransactionAccountId(t) === acc.id)
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                  const expanded = inactiveAccountOpenId === acc.id;
                  return (
                    <View key={acc.id}>
                      <TouchableOpacity
                        onPress={() =>
                          setInactiveAccountOpenId(expanded ? null : acc.id)
                        }
                        style={styles.inactiveAccRow}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.inactiveAccIcon, { backgroundColor: acc.color + '22' }]}>
                          <Text style={styles.inactiveAccEmoji}>{acc.icon}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.inactiveAccName, { color: colors.text }]}>{acc.name}</Text>
                          <Text style={[styles.inactiveAccMeta, { color: colors.textMuted }]}>
                            {accTx.length} transaction{accTx.length !== 1 ? 's' : ''}
                          </Text>
                        </View>
                        <Text style={[styles.inactiveChevron, { color: colors.textMuted }]}>
                          {expanded ? '▼' : '▶'}
                        </Text>
                      </TouchableOpacity>

                      {expanded && accTx.length > 0 ? (
                        <View style={[styles.inactiveTxBlock, { borderTopColor: colors.border }]}>
                          {accTx.map((t, idx) => {
                            const catRow = categories.find((c) => c.id === t.categoryId);
                            return (
                              <View key={t.id}>
                                <View style={styles.txRow}>
                                  <View
                                    style={[
                                      styles.txIcon,
                                      {
                                        backgroundColor: getCategoryColor(t.categoryId) + '20',
                                      },
                                    ]}
                                  >
                                    <CategoryIcon
                                      icon={catRow?.icon ?? '📌'}
                                      iconImageUri={catRow?.iconImageUri}
                                      size={18}
                                    />
                                  </View>
                                  <View style={styles.txInfo}>
                                    <Text style={[styles.txCategory, { color: colors.text }]}>
                                      {getCategoryName(t.categoryId)}
                                    </Text>
                                    <View style={styles.txMeta}>
                                      <Text
                                        style={[styles.txNote, { color: colors.textMuted }]}
                                        numberOfLines={1}
                                      >
                                        {t.note || formatDate(t.date)}
                                      </Text>
                                      <Text style={[styles.txTimeHome, { color: colors.textMuted }]}>
                                        {formatTransactionTimeLabel(t.date)}
                                      </Text>
                                      <Badge
                                        label={t.type === 'income' ? 'Income' : 'Expense'}
                                        color={
                                          t.type === 'income' ? colors.teal + '15' : colors.red + '15'
                                        }
                                        textColor={t.type === 'income' ? colors.teal : colors.red}
                                        size="sm"
                                      />
                                    </View>
                                  </View>
                                  <Text
                                    style={[
                                      styles.txAmount,
                                      {
                                        color: t.type === 'income' ? colors.teal : colors.red,
                                      },
                                    ]}
                                  >
                                    {t.type === 'income' ? '+' : '-'}
                                    {formatAmount(t.amount)}
                                  </Text>
                                </View>
                                {idx < accTx.length - 1 ? (
                                  <Divider spacing={Spacing.sm} />
                                ) : null}
                              </View>
                            );
                          })}
                        </View>
                      ) : null}
                      {expanded && accTx.length === 0 ? (
                        <Text style={[styles.inactiveEmpty, { color: colors.textMuted }]}>
                          No transactions in this account.
                        </Text>
                      ) : null}

                      {accIdx < inactiveAccounts.length - 1 ? (
                        <Divider spacing={Spacing.sm} />
                      ) : null}
                    </View>
                  );
                })}
              </Card>
            ) : null}
          </View>
        ) : null}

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
  txAccount: {
    fontSize: FontSizes.label,
    fontWeight: '500',
    marginTop: 2,
  },
  txMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  txNote: {
    fontSize: FontSizes.caption,
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  txTimeHome: {
    fontSize: FontSizes.label,
    fontWeight: '600',
    flexShrink: 0,
  },
  txAmount: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
  },
  inactiveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  inactiveTitle: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
  },
  inactiveSub: {
    fontSize: FontSizes.caption,
    marginTop: 2,
  },
  inactiveChevron: {
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 8,
  },
  inactiveCard: {
    paddingTop: 4,
    paddingBottom: 0,
  },
  inactiveAccRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  inactiveAccIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  inactiveAccEmoji: { fontSize: 20 },
  inactiveAccName: { fontSize: FontSizes.bodySmall, fontWeight: '600' },
  inactiveAccMeta: { fontSize: FontSizes.caption, marginTop: 2 },
  inactiveTxBlock: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    paddingLeft: 4,
  },
  inactiveEmpty: {
    fontSize: FontSizes.caption,
    paddingVertical: Spacing.sm,
    paddingLeft: 52,
  },
});
