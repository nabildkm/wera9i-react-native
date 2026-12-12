import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, FlatList, ScrollView, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaProvider, SafeAreaView, initialWindowMetrics } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { deleteDoc, listDocs, getLanguage, setLanguage, getTheme, setTheme } from './src/db';
import { rescheduleAll } from './src/notify';
import DocumentForm from './src/DocumentForm';
import SettingsScreen from './src/SettingsScreen';
import { TabBar, Icon, Pill, screenGutter, surf, useFooterSpacing } from './src/design';
import { LanguageContext, useLanguage } from './src/uiLanguage';
import { ThemeContext, useColors, useStyles } from './src/uiTheme';
import { docTitle, normalizeLanguage, text } from './src/strings';
import { PALETTES, daysLeft, statusOf, toISO } from './src/theme';

const THEMES = ['auto', 'light', 'dark'];
const normalizeTheme = value => THEMES.includes(value) ? value : 'auto';

export default function App() {
  const system = useColorScheme();
  // on the web preview the stored values are readable synchronously, so a saved dark theme paints dark on the first frame
  const stored = key => (Platform.OS === 'web' && typeof localStorage !== 'undefined') ? localStorage.getItem(key) : null;
  const [lang, setLang] = useState(() => { const saved = stored('wra9i-preview-language'); return saved ? normalizeLanguage(saved) : null; });
  const [theme, setThemeName] = useState(() => { const saved = stored('wra9i-preview-theme'); return saved ? normalizeTheme(saved) : null; });
  useEffect(() => { getLanguage().then(saved => setLang(normalizeLanguage(saved))).catch(() => setLang('en')); }, []);
  useEffect(() => { getTheme().then(saved => setThemeName(normalizeTheme(saved))).catch(() => setThemeName('auto')); }, []);
  const scheme = theme === 'dark' ? 'dark' : theme === 'light' ? 'light' : (system === 'dark' ? 'dark' : 'light');
  const colors = PALETTES[scheme];
  useEffect(() => { if (Platform.OS === 'web' && lang) { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; } }, [lang]);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.style.colorScheme = scheme;
    document.documentElement.style.backgroundColor = colors.bg;
    if (document.body) document.body.style.backgroundColor = colors.bg;
  }, [scheme, colors]);
  const changeLanguage = async next => {
    if (next === lang) return;
    try { await setLanguage(next); setLang(next); }
    catch { Alert.alert(text(lang, 'languageError')); }
  };
  const changeTheme = async next => {
    if (next === theme) return;
    try { await setTheme(next); setThemeName(next); }
    catch { Alert.alert(text(lang, 'themeError')); }
  };
  if (!lang || !theme) return <View style={{ flex: 1, backgroundColor: (system === 'dark' ? PALETTES.dark : PALETTES.light).bg }}>
    <StatusBar style={system === 'dark' ? 'light' : 'dark'} />
  </View>;
  return <ThemeContext.Provider value={{ theme, scheme, colors, changeTheme }}>
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <Shell lang={lang} changeLanguage={changeLanguage} scheme={scheme} />
    </SafeAreaProvider>
  </ThemeContext.Provider>;
}

function Shell({ lang, changeLanguage, scheme }) {
  const s = useStyles(makeStyles);
  return <SafeAreaView style={s.safe}>
    <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    <LanguageContext.Provider value={{ lang, changeLanguage }}>
      <KeyboardAvoidingView style={[s.fill, { direction: lang === 'ar' ? 'rtl' : 'ltr' }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><Screens /></KeyboardAvoidingView>
    </LanguageContext.Provider>
  </SafeAreaView>;
}

function Screens() {
  const { lang, t, date, align, n, days } = useLanguage();
  const c = useColors();
  const s = useStyles(makeStyles);
  const { paddingBottom, onFooterLayout } = useFooterSpacing();
  const [docs, setDocs] = useState([]);
  const [tab, setTab] = useState('list');
  const [screen, setScreen] = useState('list');
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const listRef = useRef(null);
  const notifyWarned = useRef(false);
  const emptyRef = useRef(null);
  const toTop = () => { listRef.current?.scrollToOffset?.({ offset: 0, animated: true }); emptyRef.current?.scrollTo?.({ y: 0, animated: true }); };
  const back = () => setScreen('list');
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen !== 'list') { setScreen('list'); return true; }
      if (tab !== 'list') { setTab('list'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [screen, tab]);
  const refresh = useCallback(async (updateReminders = false, catchUp = false) => {
    try {
      const rows = await listDocs();
      setDocs(rows); setError('');
      if (updateReminders === true || updateReminders === 'startup') {
        // ask=true only after a save: the Android permission dialog belongs to a user action.
        const result = await rescheduleAll(rows, lang, { ask: updateReminders === true, catchUp });
        if (updateReminders === true && result && !notifyWarned.current) {
          // tell him once per session, not on every save
          if (!result.permission) { notifyWarned.current = true; Alert.alert(text(lang, 'notificationsOffTitle'), text(lang, 'notificationsOff')); }
          else if (result.error) { notifyWarned.current = true; Alert.alert(text(lang, 'scheduleErrorTitle'), result.error); }
        }
      }
    } catch { setError('readError'); }
    finally { setBusy(false); }
  }, [lang]);
  useEffect(() => { refresh('startup'); }, [refresh]);
  const add = () => { setEditing(null); setScreen('form'); };
  const edit = d => { setEditing(d); setScreen('form'); };
  const saved = () => { setFilter('all'); back(); refresh(true, true); };
  const confirmDelete = d => {
    const remove = async () => {
      try { await deleteDoc(d.id); back(); await refresh(true); }
      catch { Alert.alert(t('deleteError')); }
    };
    if (Platform.OS === 'web') { if (window.confirm(`${t('deleteTitle')} ${docTitle(lang, d)}`)) remove(); }
    else Alert.alert(t('deleteTitle'), docTitle(lang, d), [{ text: t('cancel'), style: 'cancel' }, { text: t('delete'), style: 'destructive', onPress: remove }]);
  };
  if (screen === 'form') return <DocumentForm doc={editing} onSaved={saved} onCancel={back} onDelete={confirmDelete} />;
  const data = docs.map(d => ({ ...d, status: statusOf(d), remaining: daysLeft(d.expires_on) }));
  const shown = data.filter(d => filter === 'all' || d.status === filter);
  const next = data.filter(d => d.remaining >= 0).reduce((best, d) => !best || d.remaining < best.remaining ? d : best, null);
  const isEmpty = !data.length && !error && !busy;
  const header = <View style={s.head}>
    <View style={s.brandRow}>
      <Text style={[s.brand, align]}>Docly</Text>
      <View accessible accessibilityLabel={t('offline')} style={s.statusDot} />
    </View>
    <Text accessibilityRole="header" style={[s.title, align]}>{t('list')}</Text>
  </View>;
  const tabBar = <TabBar active={tab} onSelect={setTab} count={data.length} />;
  const addButton = <Pressable accessibilityRole="button" onPress={add}
    style={({ pressed }) => [s.primary, pressed && { opacity: 0.85 }]}>
    <Text style={s.primaryLabel}>{t('add')}</Text>
  </Pressable>;
  if (tab === 'settings') return <View style={s.fill}>
    <SettingsScreen />
    <View style={s.dock}>{tabBar}</View>
  </View>;
  if (isEmpty) return <View style={s.fill}>
    <ScrollView ref={emptyRef} style={s.fill} contentContainerStyle={[s.page, { paddingBottom }]}>
      {header}
      <View style={s.emptySlot}><View style={s.empty}>
        <View style={s.shield}><Icon name="shield" size={50} /></View>
        <Text accessibilityRole="header" style={s.emptyTitle}>{t('emptyTitle')}</Text>
        <Text style={s.emptyBody}>{t('emptyBody')}</Text>
      </View></View>
    </ScrollView>
    <View style={s.dock} onLayout={onFooterLayout}>{addButton}{tabBar}</View>
  </View>;
  return <View style={s.fill}>
    <FlatList ref={listRef} style={s.fill} contentContainerStyle={[s.page, { paddingBottom }]} data={shown} keyExtractor={d => String(d.id)}
      refreshing={busy} onRefresh={() => { setBusy(true); refresh(false); }}
      ListHeaderComponent={<View>{header}
        {!!data.length && <>
          <View style={s.hero}>
            <Text style={[s.heroLabel, align]}>{t('next')}</Text>
            <Text style={[s.heroDays, align]}>{!next ? t('noUpcoming') : next.remaining === 0 ? t('today') : days(next.remaining)}</Text>
            <Text style={[s.heroDate, align]}>{next ? `${docTitle(lang, next)} · ${date(next.expires_on)}` : t('allExpired')}</Text>
          </View>
          <View style={s.filters}>{['all', 'soon', 'expired'].map(key =>
            <Pill key={key} label={`${t(key)} ${n(key === 'all' ? data.length : data.filter(d => d.status === key).length)}`} active={filter === key} onPress={() => setFilter(key)} />)}</View>
        </>}
      </View>}
      ListEmptyComponent={busy ? <ActivityIndicator style={s.note} color={c.brand} /> : <View>
        <Text style={s.note}>{t(error || 'noResults')}</Text>
        {!!error && <Pressable accessibilityRole="button" onPress={() => refresh(false)} style={s.link}><Text style={s.linkText}>{t('retry')}</Text></Pressable>}
      </View>}
      renderItem={({ item: d }) => <DocumentRow doc={d} onPress={() => edit(d)} />}
    />
    <View style={s.dock} onLayout={onFooterLayout}>{addButton}{tabBar}</View>
  </View>;
}

function DocumentRow({ doc: d, onPress }) {
  const { lang, t, date, align, opposite } = useLanguage();
  const c = useColors();
  const s = useStyles(makeStyles);
  const dateAdded = new Date(d.created_at);
  const remainingWhenAdded = Number.isNaN(dateAdded.getTime()) ? null : d.remaining - daysLeft(toISO(dateAdded));
  const horizon = remainingWhenAdded == null || remainingWhenAdded <= 0 ? 0 : remainingWhenAdded;
  const percent = horizon ? Math.round(100 * Math.max(0, Math.min(1, d.remaining / horizon))) : 0;
  const badge = d.remaining < 0 ? t('expired') : d.remaining === 0 ? t('today') : t('dayChip', { n: d.remaining });
  return <Pressable accessibilityRole="button" onPress={onPress} style={s.card}>
    <View style={s.cardIcon}><Icon /></View>
    <View style={s.cardBody}>
      <Text style={[s.cardTitle, align]}>{docTitle(lang, d)}</Text>
      <Text style={[s.meta, align]}>{t(d.remaining < 0 ? 'expiredOn' : 'expiresOn', { date: date(d.expires_on) })}</Text>
      <View accessible={false} style={s.track}><View style={[s.bar, { width: `${percent}%`, backgroundColor: c[d.status] }]} /></View>
    </View>
    <Text style={[s.days, opposite, d.status === 'expired' && { color: c.expired }]}>{badge}</Text>
  </Pressable>;
}

const makeStyles = c => StyleSheet.create({
  fill: { flex: 1 }, safe: { flex: 1, backgroundColor: c.bg }, page: { paddingHorizontal: screenGutter, paddingTop: 16, paddingBottom: 8, flexGrow: 1 },
  dock: { backgroundColor: c.bg, paddingTop: 8, paddingBottom: 0 },
  primary: { marginHorizontal: screenGutter, marginBottom: 10, backgroundColor: c.primary, minHeight: 56, paddingHorizontal: 16, paddingVertical: 13, alignItems: 'center', justifyContent: 'center', borderRadius: 18 },
  primaryLabel: { color: c.onPrimary, fontWeight: '800', fontSize: 16, textAlign: 'center' },
  head: { marginBottom: 14 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  brand: { color: c.mute, fontSize: 14 }, statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: c.ok },
  title: { color: c.ink, fontSize: 34, fontWeight: '800' },
  link: { minHeight: 48, justifyContent: 'center', flexShrink: 1, paddingHorizontal: 15, borderWidth: 1, borderColor: c.brand, borderRadius: 999 },
  linkText: { color: c.brand, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  hero: { ...surf(c), backgroundColor: c.hero, borderColor: c.hero, padding: 18, marginTop: 18, marginBottom: 8 },
  heroLabel: { color: c.heroMuted, fontSize: 14, lineHeight: 20 }, heroDate: { color: c.dateOnHero, fontSize: 14, lineHeight: 20 }, heroDays: { color: c.heroText, fontSize: 30, fontWeight: '800', marginVertical: 3 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 8 },
  card: { ...surf(c), minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, marginBottom: 10 },
  cardIcon: { minWidth: 48, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: c.soft },
  cardBody: { flex: 1, minWidth: 0 }, cardTitle: { color: c.ink, fontSize: 17, fontWeight: '800' },
  meta: { color: c.date, fontSize: 14, marginTop: 2 }, days: { color: c.brand, fontSize: 13, fontWeight: '800', maxWidth: '32%', textAlign: 'right', flexShrink: 1 },
  track: { backgroundColor: c.soft, borderRadius: 4, marginTop: 8, height: 6, overflow: 'hidden' }, bar: { height: '100%', borderRadius: 4 },
  emptySlot: { flex: 1, justifyContent: 'center' }, empty: { alignItems: 'center', paddingVertical: 20, gap: 15 },
  shield: { minHeight: 112, minWidth: 112, borderRadius: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: c.soft },
  emptyTitle: { color: c.ink, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  emptyBody: { color: c.mute, fontSize: 15, lineHeight: 23, textAlign: 'center', paddingHorizontal: 20 },
  note: { color: c.mute, fontSize: 15, textAlign: 'center', marginVertical: 16 },
});
