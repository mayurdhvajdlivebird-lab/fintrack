/**
 * FinTrack Pro — Backup & restore via local JSON file (export/share and import from Files).
 */

import React, { useCallback, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import dayjs from 'dayjs';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { Card, ScreenHeader } from '../components';
import {
  buildFinTrackBackupPayload,
  parseFinTrackBackupJson,
  applyFinTrackBackupPayload,
  BACKUP_FILE_NAME,
} from '../utils/fintrackBackup';
import { shareBackupJsonFile } from '../utils/shareBackupJson';
import { pickAndReadBackupJsonFile } from '../utils/importBackupFile';
import { useSettingsStore } from '../store/useSettingsStore';

/**
 * Function: BackupRestoreScreen
 * Purpose: Lets the user export all app data as one JSON file (via share sheet) or import a previously exported JSON to replace local data.
 *
 * Code Flow:
 * 1. Render header with back navigation via navigation.goBack.
 * 2. Export: buildFinTrackBackupPayload, stringify, shareBackupJsonFile with dated filename; updateSettings lastBackup on success.
 * 3. Import: pickAndReadBackupJsonFile, parseFinTrackBackupJson; on invalid show alert; else confirm then applyFinTrackBackupPayload.
 * 4. Show loading state on primary actions while async work runs.
 */
export const BackupRestoreScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const [busy, setBusy] = useState(false);

  const handleExport = useCallback(async () => {
    setBusy(true);
    try {
      const payload = buildFinTrackBackupPayload();
      const json = JSON.stringify(payload, null, 2);
      const dated = `fintrack-backup-${dayjs().format('YYYY-MM-DD-HHmm')}.json`;
      const ok = await shareBackupJsonFile(dated, json);
      if (!ok) {
        Alert.alert('Export unavailable', 'Sharing is not available on this device.');
        return;
      }
      await updateSettings({ lastBackup: Date.now() });
      Alert.alert('Backup ready', 'Choose where to save the JSON file (Files, cloud app, email).');
    } catch (e) {
      Alert.alert('Export failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setBusy(false);
    }
  }, [updateSettings]);

  const handleImport = useCallback(async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Not on web', 'Use the iOS or Android app to import a backup file.');
      return;
    }
    setBusy(true);
    try {
      const raw = await pickAndReadBackupJsonFile();
      if (raw === null) {
        setBusy(false);
        return;
      }
      const parsed = parseFinTrackBackupJson(raw);
      if (!parsed) {
        Alert.alert('Invalid file', 'Choose a FinTrack backup JSON exported from this app.');
        setBusy(false);
        return;
      }
      Alert.alert(
        'Restore backup?',
        'This will replace all transactions, categories, accounts, and settings on this device.',
        [
          { text: 'Cancel', style: 'cancel', onPress: () => setBusy(false) },
          {
            text: 'Restore',
            style: 'destructive',
            onPress: async () => {
              try {
                await applyFinTrackBackupPayload(parsed);
                await updateSettings({ lastBackup: Date.now() });
                Alert.alert('Restored', 'Your data was loaded from the backup file.');
              } catch (err) {
                Alert.alert('Restore failed', err instanceof Error ? err.message : 'Unknown error');
              } finally {
                setBusy(false);
              }
            },
          },
        ],
      );
    } catch (e) {
      Alert.alert('Import failed', e instanceof Error ? e.message : 'Unknown error');
      setBusy(false);
    }
  }, [updateSettings]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12}>
            <Text style={[styles.back, { color: colors.accent }]}>‹ Back</Text>
          </TouchableOpacity>
        </View>
        <ScreenHeader
          title="Backup & Restore"
          subtitle={`One JSON file (${BACKUP_FILE_NAME})`}
        />

        <View style={styles.section}>
          <Card>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Export backup</Text>
            <Text style={[styles.cardDesc, { color: colors.textMuted }]}>
              Creates a single JSON file with settings, categories, and transactions. Use Share to save it to Files,
              iCloud, Google Drive, or email.
            </Text>
            <TouchableOpacity
              onPress={handleExport}
              disabled={busy}
              style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
            >
              {busy ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Export backup file</Text>
              )}
            </TouchableOpacity>
          </Card>
        </View>

        <View style={styles.section}>
          <Card>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Import backup</Text>
            <Text style={[styles.cardDesc, { color: colors.textMuted }]}>
              Pick a FinTrack JSON backup you exported earlier. Your current data will be replaced after you confirm.
            </Text>
            <TouchableOpacity
              onPress={handleImport}
              disabled={busy || Platform.OS === 'web'}
              style={[
                styles.secondaryBtn,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface2,
                  opacity: Platform.OS === 'web' ? 0.5 : 1,
                },
              ]}
            >
              <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
                {Platform.OS === 'web' ? 'Import (mobile only)' : 'Import backup file'}
              </Text>
            </TouchableOpacity>
          </Card>
        </View>

        <View style={{ height: 48 }} />
      </ScrollView>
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
  section: {
    paddingHorizontal: Spacing.screenPadding,
    marginBottom: Spacing.lg,
  },
  cardTitle: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  cardDesc: {
    fontSize: FontSizes.caption,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  primaryBtn: {
    paddingVertical: 14,
    borderRadius: Radii.input,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFF',
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
  },
  secondaryBtn: {
    paddingVertical: 14,
    borderRadius: Radii.input,
    alignItems: 'center',
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
  },
});
