/**
 * FinTrack Pro — Accounts Screen
 * Grid of accounts (like categories) with active/inactive badges and add/edit via modal.
 */

import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { Card, ScreenHeader, EmptyState, AddAccountModal } from '../components';
import { useAccountStore } from '../store/useAccountStore';
import { useTransactionStore } from '../store/useTransactionStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { Account } from '../models/types';
import { resolveTransactionAccountId } from '../utils/transactionAccount';

export const AccountsScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const accounts = useAccountStore((s) => s.accounts);
  const transactions = useTransactionStore((s) => s.transactions);
  const currencySymbol = useSettingsStore((s) => s.currencySymbol);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);

  const formatAmount = (amount: number) =>
    `${currencySymbol}${amount.toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;

  const now = new Date();
  const thisMonthTxns = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  /**
   * Function: openAdd
   * Purpose: Opens the modal in “create account” mode.
   *
   * Code Flow:
   * 1. Clear `editing`.
   * 2. Set `showModal` true.
   */
  const openAdd = () => {
    setEditing(null);
    setShowModal(true);
  };

  /**
   * Function: openEdit
   * Purpose: Opens the modal for an existing account.
   *
   * Code Flow:
   * 1. Set `editing` to the tapped account.
   * 2. Show the modal.
   */
  const openEdit = (acc: Account) => {
    setEditing(acc);
    setShowModal(true);
  };

  /**
   * Function: closeModal
   * Purpose: Hides the modal and clears edit selection.
   *
   * Code Flow:
   * 1. Set modal visibility false.
   * 2. Reset `editing` to null.
   */
  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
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
          title="Accounts"
          subtitle={`${accounts.length} accounts`}
          rightAction={
            <TouchableOpacity
              onPress={openAdd}
              style={[styles.addBtn, { backgroundColor: colors.accent }]}
            >
              <Text style={styles.addBtnText}>+ New</Text>
            </TouchableOpacity>
          }
        />

        {accounts.length === 0 ? (
          <EmptyState
            emoji="🏦"
            title="No accounts"
            description="Create accounts to split spending across wallets or banks."
            actionLabel="Create account"
            onAction={openAdd}
          />
        ) : (
          <View style={styles.grid}>
            {accounts.map((acc) => {
              const accTx = thisMonthTxns.filter((t) => resolveTransactionAccountId(t) === acc.id);
              const spent = accTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
              const income = accTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
              const count = accTx.length;

              return (
                <Card key={acc.id} style={styles.card} onPress={() => openEdit(acc)}>
                  <View style={styles.cardTop}>
                    <View style={[styles.iconBubble, { backgroundColor: acc.color + '22' }]}>
                      <Text style={styles.iconEmoji}>{acc.icon}</Text>
                    </View>
                    <View style={styles.badgeRow}>
                      {acc.isDefault ? (
                        <View style={[styles.badge, { backgroundColor: colors.accent + '18' }]}>
                          <Text style={[styles.badgeText, { color: colors.accent }]}>Default</Text>
                        </View>
                      ) : null}
                      <View
                        style={[
                          styles.statusPill,
                          { backgroundColor: acc.isActive ? colors.green + '18' : colors.textMuted + '18' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            { color: acc.isActive ? colors.green : colors.textMuted },
                          ]}
                        >
                          {acc.isActive ? 'Active' : 'Inactive'}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Text style={[styles.accName, { color: colors.text }]} numberOfLines={1}>
                    {acc.name}
                  </Text>
                  {spent > 0 ? (
                    <Text style={[styles.line, { color: colors.red }]}>↓ {formatAmount(spent)}</Text>
                  ) : null}
                  {income > 0 ? (
                    <Text style={[styles.line, { color: colors.teal }]}>↑ {formatAmount(income)}</Text>
                  ) : null}
                  <Text style={[styles.count, { color: colors.textMuted }]}>
                    {count} txn{count !== 1 ? 's' : ''} this month
                  </Text>
                </Card>
              );
            })}

            <TouchableOpacity
              onPress={openAdd}
              style={[
                styles.card,
                styles.addCard,
                { borderColor: colors.border, backgroundColor: colors.surface2 },
              ]}
            >
              <Text style={styles.addPlus}>+</Text>
              <Text style={[styles.addLabel, { color: colors.textMuted }]}>Add account</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <AddAccountModal visible={showModal} onClose={closeModal} editAccount={editing} />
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
  card: {
    width: '46%',
    marginHorizontal: '2%',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.md,
  },
  cardTop: {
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
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'flex-end', maxWidth: '55%' },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: { fontSize: 8, fontWeight: '700', textTransform: 'uppercase' },
  statusPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: { fontSize: 9, fontWeight: '700' },
  accName: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
    marginBottom: 4,
  },
  line: { fontSize: FontSizes.caption, fontWeight: '600' },
  count: { fontSize: FontSizes.label, marginTop: 2 },
  addCard: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: Radii.card,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
  },
  addPlus: {
    fontSize: 32,
    color: '#8B90A8',
    fontWeight: '300',
    marginBottom: 4,
  },
  addLabel: { fontSize: FontSizes.caption, fontWeight: '500' },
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
});
