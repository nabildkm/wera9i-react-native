import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import NotificationTest from './NotificationTest'; // TEMPORARY - remove with the test control
import { Icon, screenGutter, surf } from './design';
import { useLanguage } from './uiLanguage';
import { useColors, useStyles, useTheme } from './uiTheme';

const FLAGS = { en: require('../assets/flag-en.png'), fr: require('../assets/flag-fr.png'), ar: require('../assets/flag-ar.png') };
const THEME_ROWS = [['auto', 'auto', 'themeAuto'], ['light', 'sun', 'themeLight'], ['dark', 'moon', 'themeDark']];
const LANGUAGE_ROWS = [['en', 'English'], ['fr', 'Français'], ['ar', 'العربية']];

export default function SettingsScreen() {
  const { t, lang, changeLanguage, align } = useLanguage();
  const { theme, changeTheme } = useTheme();
  const c = useColors();
  const { height } = useWindowDimensions();
  const tiny = height <= 470;
  const compact = height <= 720;
  const s = useStyles(makeStyles);
  const radio = on => <View style={[s.radio, on && { borderColor: c.brand }]}>{on ? <View style={s.radioDot} /> : null}</View>;
  const card = rows => <View style={[s.card, compact && s.compactCard]}>{rows.map((row, i) => <View key={row.key}>{i > 0 && <View style={s.sep} />}{row.node}</View>)}</View>;

  return <ScrollView style={s.fill} contentContainerStyle={s.wrap}>
    {!tiny && <Text accessibilityRole="header" style={[s.title, compact && s.compactTitle, align]}>{t('settings')}</Text>}

    <Text accessibilityRole="header" style={[s.section, compact && s.compactSection, align]}>{t('theme')}</Text>
    {card(THEME_ROWS.map(([key, icon, label]) => ({
      key,
      node: <Pressable accessibilityRole="radio" accessibilityState={{ checked: theme === key }} onPress={() => changeTheme(key)} style={[s.row, compact && s.compactRow]}>
        <View style={s.rowIcon}><Icon name={icon} size={20} color={theme === key ? c.brand : c.mute} /></View>
        <Text style={[s.rowLabel, align]} numberOfLines={1}>{t(label)}</Text>
        {radio(theme === key)}
      </Pressable>,
    })))}

    <Text accessibilityRole="header" style={[s.section, compact && s.compactSection, align]}>{t('language')}</Text>
    {card(LANGUAGE_ROWS.map(([key, name]) => ({
      key,
      node: <Pressable accessibilityRole="radio" accessibilityState={{ checked: lang === key }} onPress={() => changeLanguage(key)} style={[s.row, compact && s.compactRow]}>
        <View style={s.rowIcon}><Image accessible={false} source={FLAGS[key]} style={[s.flag, compact && s.compactFlag]} /></View>
        <Text style={[s.rowLabel, align]} numberOfLines={1}>{name}</Text>
        {radio(lang === key)}
      </Pressable>,
    })))}

    {/* TEMPORARY test control: delete this line and the import above once a notification has arrived. */}
    <NotificationTest />
  </ScrollView>;
}

const makeStyles = c => StyleSheet.create({
  fill: { flex: 1 },
  wrap: { paddingHorizontal: screenGutter, paddingTop: 16, paddingBottom: 24 },
  title: { color: c.ink, fontSize: 34, fontWeight: '800', marginBottom: 4 },
  compactTitle: { fontSize: 28 },
  section: { color: c.mute, fontSize: 12, fontWeight: '800', letterSpacing: 0.4, marginTop: 22, marginBottom: 8 },
  compactSection: { marginTop: 10, marginBottom: 6 },
  card: { ...surf(c), paddingHorizontal: 4, paddingVertical: 2 },
  compactCard: { paddingVertical: 0 },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 6 },
  compactRow: { minHeight: 48, paddingVertical: 3 },
  rowIcon: { width: 26, alignItems: 'center', justifyContent: 'center' },
  flag: { width: 24, height: 18, borderRadius: 3 },
  compactFlag: { width: 22, height: 17 },
  rowLabel: { flex: 1, minWidth: 0, color: c.ink, fontSize: 16, fontWeight: '600' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: c.line, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: c.brand },
  sep: { height: 1, marginStart: 50, backgroundColor: c.line },
});
