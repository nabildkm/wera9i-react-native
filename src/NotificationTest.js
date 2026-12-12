// TEMPORARY (added in 1.0.8, meant to be deleted).
// Schedules a local notification ~10 seconds out so the user can see one arrive without
// waiting for a real reminder. To remove it: delete this file, the `import NotificationTest`
// line in SettingsScreen.js and the single <NotificationTest /> line there.
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import { ensurePermission } from './notify';
import { screenGutter, surf } from './design';
import { useLanguage } from './uiLanguage';
import { useStyles } from './uiTheme';

const CHANNEL = 'wra9i-reminders';

export default function NotificationTest() {
  const { t, align, lang } = useLanguage();
  const s = useStyles(makeStyles);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const run = async () => {
    if (busy) return;
    setBusy(true); setNote('');
    try {
      const granted = await ensurePermission(lang, true);
      if (!granted) {
        setNote(t('notificationsOff'));
        Alert.alert(t('notificationsOffTitle'), t('notificationsOff'));
        return;
      }
      await Notifications.scheduleNotificationAsync({
        content: { title: t('testTitle'), body: t('testBody'), sound: true },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 10,
          repeats: false,
          channelId: CHANNEL,
        },
      });
      setNote(t('testQueued'));
    } catch (e) {
      const message = String(e && e.message ? e.message : e);
      setNote(`${t('testError')} ${message}`);
      Alert.alert(t('testError'), message);
    } finally { setBusy(false); }
  };
  return <View>
    <Text accessibilityRole="header" style={[s.section, align]}>{t('testSection')}</Text>
    <View style={s.card}>
      <Pressable accessibilityRole="button" onPress={run} style={s.row}>
        <Text style={[s.rowLabel, align]} numberOfLines={2}>{busy ? t('testBusy') : t('testRun')}</Text>
      </Pressable>
    </View>
    {!!note && <Text accessibilityRole="alert" style={[s.note, align]}>{note}</Text>}
  </View>;
}

const makeStyles = c => StyleSheet.create({
  section: { color: c.mute, fontSize: 12, fontWeight: '800', letterSpacing: 0.4, marginTop: 22, marginBottom: 8 },
  card: { ...surf(c), paddingHorizontal: 4, paddingVertical: 2 },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 6 },
  rowLabel: { flex: 1, minWidth: 0, color: c.ink, fontSize: 16, fontWeight: '600' },
  note: { color: c.mute, fontSize: 13, lineHeight: 19, marginTop: 10 },
});
