/**
 * FinTrack Pro — Settings Screen
 * Theme toggle, currency, SMS, backup, and app info.
 */

import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, ThemeMode } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { Card, ScreenHeader, Divider } from '../components';
import { useSettingsStore } from '../store/useSettingsStore';
import { clearAllData } from '../utils/storage';

interface SettingRowProps {
  icon: string;
  title: string;
  value?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
}

const SettingRow: React.FC<SettingRowProps> = ({
  icon,
  title,
  value,
  onPress,
  rightElement,
}) => {
  const { colors } = useTheme();

  const content = (
    <View style={rowStyles.row}>
      <Text style={rowStyles.icon}>{icon}</Text>
      <View style={rowStyles.info}>
        <Text style={[rowStyles.title, { color: colors.text }]}>{title}</Text>
        {value && (
          <Text style={[rowStyles.value, { color: colors.textMuted }]}>
            {value}
          </Text>
        )}
      </View>
      {rightElement || (
        <Text style={[rowStyles.arrow, { color: colors.textMuted }]}>›</Text>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  icon: {
    fontSize: 22,
    marginRight: 14,
    width: 28,
    textAlign: 'center',
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '500',
  },
  value: {
    fontSize: FontSizes.caption,
    marginTop: 2,
  },
  arrow: {
    fontSize: 22,
    fontWeight: '300',
  },
});

export const SettingsScreen: React.FC = () => {
  const { colors, mode, setMode, isDark } = useTheme();
  const { currency, currencySymbol, notifyBackup, updateSettings } =
    useSettingsStore();

  const themeOptions: { key: ThemeMode; label: string; icon: string }[] = [
    { key: 'dark', label: 'Dark', icon: '🌙' },
    { key: 'light', label: 'Light', icon: '☀️' },
    { key: 'system', label: 'System', icon: '📱' },
  ];

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your transactions, categories, and settings. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            Alert.alert('Done', 'All data has been cleared. Restart the app.');
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Settings" />

        {/* Theme */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            APPEARANCE
          </Text>
          <Card>
            <Text style={[styles.themeLabel, { color: colors.text }]}>Theme</Text>
            <View style={styles.themeRow}>
              {themeOptions.map((opt) => (
                <TouchableOpacity
                  key={opt.key}
                  onPress={() => setMode(opt.key)}
                  style={[
                    styles.themeBtn,
                    {
                      backgroundColor:
                        mode === opt.key ? colors.accent : colors.surface2,
                      borderColor:
                        mode === opt.key ? colors.accent : colors.border,
                    },
                  ]}
                >
                  <Text style={styles.themeBtnIcon}>{opt.icon}</Text>
                  <Text
                    style={[
                      styles.themeBtnText,
                      { color: mode === opt.key ? '#FFF' : colors.textMuted },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            PREFERENCES
          </Text>
          <Card>
            <SettingRow
              icon="💱"
              title="Currency"
              value={`${currencySymbol} ${currency}`}
              onPress={() => {
                // TODO: Currency picker
              }}
            />
            <Divider spacing={0} />
            <SettingRow
              icon="🔔"
              title="Backup Reminders"
              value={notifyBackup ? 'Monthly reminder enabled' : 'Disabled'}
              rightElement={
                <Switch
                  value={notifyBackup}
                  onValueChange={(val) => updateSettings({ notifyBackup: val })}
                  trackColor={{ true: colors.accent, false: colors.surface2 }}
                  thumbColor="#FFF"
                />
              }
            />
            {Platform.OS === 'android' && (
              <>
                <Divider spacing={0} />
                <SettingRow
                  icon="📩"
                  title="SMS Auto-Reader"
                  value="Read bank SMS to auto-import transactions"
                  onPress={() => {
                    // TODO: SMS permission screen
                  }}
                />
              </>
            )}
          </Card>
        </View>

        {/* Data */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            DATA
          </Text>
          <Card>
            <SettingRow
              icon="💾"
              title="Backup & Restore"
              value="Export or import your data"
              onPress={() => {
                // TODO: Backup screen
              }}
            />
            <Divider spacing={0} />
            <SettingRow
              icon="📄"
              title="Export as CSV"
              value="Download transactions for Excel/Sheets"
              onPress={() => {
                // TODO: CSV export
              }}
            />
            <Divider spacing={0} />
            <SettingRow
              icon="🗑️"
              title="Clear All Data"
              value="Delete everything permanently"
              onPress={handleClearData}
            />
          </Card>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            ABOUT
          </Text>
          <Card>
            <SettingRow icon="ℹ️" title="FinTrack Pro" value="Version 1.0.0" />
            <Divider spacing={0} />
            <SettingRow
              icon="🔒"
              title="Privacy"
              value="All data stays on your device"
            />
          </Card>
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
    marginBottom: Spacing.xl,
  },
  sectionLabel: {
    fontSize: FontSizes.label,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
    marginLeft: 4,
  },
  themeLabel: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: Radii.chip,
    borderWidth: 1,
    gap: 6,
  },
  themeBtnIcon: {
    fontSize: 16,
  },
  themeBtnText: {
    fontSize: FontSizes.caption,
    fontWeight: '600',
  },
});
