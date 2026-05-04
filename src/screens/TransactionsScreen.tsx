/**
 * FinTrack Pro — Transactions Screen
 * Full list of transactions grouped by date, with search and filter chips.
 */

import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { Card, ScreenHeader, EmptyState, Divider } from '../components';
import { useTransactionStore } from '../store/useTransactionStore';
import { useCategoryStore } from '../store/useCategoryStore';
import { useSettingsStore } from '../store/useSettingsStore';

type FilterType = 'all' | 'income' | 'expense';

export const TransactionsScreen: React.FC = () => {
  const { colors } = useTheme();
  const transactions = useTransactionStore((s) => s.transactions);
  const categories = useCategoryStore((s) => s.categories);
  const currencySymbol = useSettingsStore((s) => s.currencySymbol);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const getCategoryName = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.name ?? 'Unknown';
  const getCategoryIcon = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.icon ?? '📌';
  const getCategoryColor = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.color ?? colors.accent;

  const formatAmount = (amount: number) =>
    `${currencySymbol}${amount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    // Filter by type
    if (activeFilter !== 'all') {
      result = result.filter((t) => t.type === activeFilter);
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.note.toLowerCase().includes(q) ||
          getCategoryName(t.categoryId).toLowerCase().includes(q) ||
          t.amount.toString().includes(q),
      );
    }

    // Sort by date descending
    result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return result;
  }, [transactions, activeFilter, searchQuery, categories]);

  // Group by date
  const groupedTransactions = useMemo(() => {
    const groups: { title: string; data: typeof filteredTransactions }[] = [];
    const map = new Map<string, typeof filteredTransactions>();

    filteredTransactions.forEach((t) => {
      const dateKey = new Date(t.date).toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      if (!map.has(dateKey)) map.set(dateKey, []);
      map.get(dateKey)!.push(t);
    });

    map.forEach((data, title) => groups.push({ title, data }));
    return groups;
  }, [filteredTransactions]);

  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'income', label: 'Income' },
    { key: 'expense', label: 'Expense' },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <ScreenHeader title="Transactions" />

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <View style={[styles.searchBar, { backgroundColor: colors.surface2, borderColor: colors.border }]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search transactions..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={[styles.clearBtn, { color: colors.textMuted }]}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {filters.map((f) => (
          <TouchableOpacity
            key={f.key}
            onPress={() => setActiveFilter(f.key)}
            style={[
              styles.chip,
              {
                backgroundColor:
                  activeFilter === f.key ? colors.accent : colors.surface2,
                borderColor:
                  activeFilter === f.key ? colors.accent : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    activeFilter === f.key ? '#FFF' : colors.textMuted,
                },
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Transactions List */}
      {filteredTransactions.length === 0 ? (
        <EmptyState
          emoji="📋"
          title="No transactions found"
          description={
            searchQuery
              ? 'Try adjusting your search or filters.'
              : 'Start adding transactions to see them here.'
          }
        />
      ) : (
        <FlatList
          data={groupedTransactions}
          keyExtractor={(item) => item.title}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: group }) => (
            <View style={styles.group}>
              <Text style={[styles.groupTitle, { color: colors.textMuted }]}>
                {group.title}
              </Text>
              <Card>
                {group.data.map((t, idx) => (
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
                        <Text
                          style={[styles.txNote, { color: colors.textMuted }]}
                          numberOfLines={1}
                        >
                          {t.note || '—'}
                        </Text>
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
                    {idx < group.data.length - 1 && <Divider spacing={4} />}
                  </View>
                ))}
              </Card>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  searchWrap: {
    paddingHorizontal: Spacing.screenPadding,
    marginBottom: Spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.input,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    height: 44,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: {
    flex: 1,
    fontSize: FontSizes.bodySmall,
    height: '100%',
  },
  clearBtn: { fontSize: 16, padding: 4 },
  filterScroll: {
    maxHeight: 44,
    marginBottom: Spacing.md,
  },
  filterContent: {
    paddingHorizontal: Spacing.screenPadding,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radii.chip,
    borderWidth: 1,
  },
  chipText: {
    fontSize: FontSizes.caption,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: 100,
  },
  group: {
    marginBottom: Spacing.lg,
  },
  groupTitle: {
    fontSize: FontSizes.caption,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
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
  txNote: {
    fontSize: FontSizes.caption,
    marginTop: 2,
  },
  txAmount: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
  },
});
