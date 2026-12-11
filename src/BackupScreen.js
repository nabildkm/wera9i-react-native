import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { exportAll, replaceAll, listDocs, countDocs } from './db';
import { rescheduleAll, sendTest, scheduledCount } from './notify';
import { COLORS, parseDay } from './theme';
import { LanguageSwitcher } from './design';
import { useLanguage } from './uiLanguage';

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

export default function BackupScreen({ onBack, onChanged }) {
  const {lang,t,align,rtl}=useLanguage();
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [sched, setSched] = useState(null);

  const doExport = async () => {
    setBusy('export');
    setMsg('');
    try {
      const data = await exportAll();
      const name = `wra9i-backup-${stamp()}.json`;
      const file = new File(Paths.cache, name);
      if (file.exists) file.delete();
      await file.write(JSON.stringify(data, null, 2));
      const path = file.uri;
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(path, { mimeType: 'application/json', dialogTitle: t('backup'), UTI: 'public.json' });
        setMsg(t('exportReady',{n:data.documents.length}));
      } else {
        setMsg(t('shareUnavailable'));
      }
    } catch (e) {
      setMsg(t('exportError'));
    } finally {
      setBusy('');
    }
  };

  const doImport = async () => {
    setBusy('import');
    setMsg('');
    try {
      const res = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
      if (res.canceled || !res.assets || !res.assets[0]) {
        setBusy('');
        return;
      }
      let clean;
      try {
        const raw = await new File(res.assets[0].uri).text();
        const parsed = JSON.parse(raw);
        clean = Array.isArray(parsed) ? parsed : parsed?.documents;
        if (!Array.isArray(clean) || (!clean.length && (parsed?.app !== 'Wra9i' || parsed?.format !== 1)) || !clean.every(d => d && parseDay(d.expires_on)
          && ['type','title','holder_name','number','notes','created_at'].every(k=>d[k]==null || typeof d[k]==='string')
          && (d.remind_days_before==null || [7,15,30,60,90].includes(d.remind_days_before)))) throw new Error();
      } catch { setMsg(t('invalidBackup')); setBusy(''); return; }
      const before = await countDocs();
      Alert.alert(
        t('restore'),
        t('restorePrompt',{n:clean.length,before}),
        [
          { text: t('cancel'), style: 'cancel', onPress: () => setBusy('') },
          {
            text: t('replace'),
            style: 'destructive',
            onPress: async () => {
              try {
                const n = await replaceAll(clean);
                const docs2 = await listDocs();
                const r = await rescheduleAll(docs2,lang);
                setSched(r.scheduled);
                setMsg(t('restored',{n,count:r.scheduled}));
                onChanged && onChanged();
              } catch (e) {
                setMsg(t('restoreError'));
              } finally {
                setBusy('');
              }
            },
          },
        ]
      );
      return;
    } catch (e) {
      setMsg(t('restoreError'));
      setBusy('');
    }
  };

  const doTest = async () => {
    setBusy('test');
    setMsg('');
    try {
      const ok = await sendTest(lang);
      setMsg(t(ok?'testQueued':'allowNotifications'));
    } catch (e) {
      setMsg(t('testError'));
    } finally {
      setBusy('');
    }
  };

  const showSched = async () => {
    setSched(await scheduledCount());
  };

  return <ScrollView contentContainerStyle={s.wrap}>
    <TouchableOpacity accessibilityRole="button" style={s.backButton} onPress={onBack}><Text style={[s.back,align]}>{rtl?'›':'‹'} {t('back')}</Text></TouchableOpacity>
    <Text accessibilityRole="header" style={[s.h,align]}>{t('backup')}</Text>
    <Text style={[s.p,align]}>{t('backupIntro')}</Text>
    <TouchableOpacity accessibilityRole="button" style={s.btn} onPress={doExport} disabled={!!busy}>
      {busy === 'export' ? <ActivityIndicator color="#fff" /> : <Text style={s.t}>{t('export')}</Text>}
    </TouchableOpacity>
    <TouchableOpacity accessibilityRole="button" style={[s.btn, s.alt]} onPress={doImport} disabled={!!busy}>
      {busy === 'import' ? <ActivityIndicator color={COLORS.brand} /> : <Text style={[s.t, { color: COLORS.brand }]}>{t('restore')}</Text>}
    </TouchableOpacity>
    <Text accessibilityRole="header" style={[s.h2,align]}>{t('reminders')}</Text>
    <TouchableOpacity accessibilityRole="button" style={[s.btn, s.alt]} onPress={doTest} disabled={!!busy}>
      {busy === 'test' ? <ActivityIndicator color={COLORS.brand} /> : <Text style={[s.t, { color: COLORS.brand }]}>{t('test')}</Text>}
    </TouchableOpacity>
    <TouchableOpacity accessibilityRole="button" style={[s.btn, s.ghost]} onPress={showSched}>
      <Text style={[s.t, { color: COLORS.mute }]}>{t(sched===null?'viewScheduled':'scheduled',{n:sched})}</Text>
    </TouchableOpacity>
    {!!msg && <View style={s.note}><Text accessibilityRole="alert" style={[s.noteT,align]}>{msg}</Text></View>}
    <View style={s.language}><LanguageSwitcher /></View>
  </ScrollView>;
}

const s = StyleSheet.create({
  wrap: { paddingHorizontal:20, paddingTop:12,paddingBottom:24 },
  h: { fontSize: 24, fontWeight: '800', color: COLORS.ink, marginBottom: 8 },
  h2: { fontSize: 16, fontWeight: '800', color: COLORS.ink, marginTop: 28, marginBottom: 10 },
  p: { color: COLORS.mute, lineHeight: 20, marginBottom: 18 },
  btn: { minHeight: 48, justifyContent: 'center', backgroundColor: COLORS.brand, padding: 14, borderRadius: 18, alignItems: 'center', marginBottom: 10 },
  alt: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db' },
  ghost: { backgroundColor: 'transparent', borderWidth: 0 },
  t: { color: '#fff', fontWeight: '700', textAlign:'center' },
  note: { backgroundColor: '#ecfdf5', borderRadius: 10, padding: 12, marginTop: 14 },
  noteT: { color: '#065f46', lineHeight: 19 },
  backButton:{minHeight:48,alignSelf:'flex-start',justifyContent:'center'}, back:{fontWeight:'700',color:COLORS.brand}, language:{marginTop:16},
});
