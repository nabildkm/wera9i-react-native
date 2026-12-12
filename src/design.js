import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors, useStyles } from './uiTheme';
import { useLanguage } from './uiLanguage';

export const screenGutter = 20;

// raised card surface: white in light, a lifted panel with a hairline in dark
export const surf = c => ({
  backgroundColor: c.card,
  borderRadius: 22,
  borderWidth: 1,
  borderColor: c.dark ? c.line : 'transparent',
  elevation: c.dark ? 0 : 2,
  shadowColor: c.shadow,
  shadowOpacity: c.dark ? 0 : 0.08,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
});

const ICONS = {
  document: require('../assets/ui-document.png'),
  shield: require('../assets/ui-shield.png'),
  gear: require('../assets/ui-gear.png'),
  sun: require('../assets/ui-sun.png'),
  moon: require('../assets/ui-moon.png'),
  auto: require('../assets/ui-auto.png'),
};

export function Icon({ name = 'document', color, size = 23 }) {
  const c = useColors();
  return <Image accessible={false} source={ICONS[name] || ICONS.document} style={{ width: size, height: size, resizeMode: 'contain', tintColor: color || c.brand }} />;
}

export function useFooterSpacing() {
  const [height, setHeight] = useState(90);
  return { paddingBottom: height + 10, onFooterLayout: e => setHeight(e.nativeEvent.layout.height) };
}

export function TabBar({ active = 'list', onSelect = () => {}, count = 0 }) {
  const { t, rtl } = useLanguage();
  const c = useColors();
  const s = useStyles(makeTabStyles);
  const tab = (key, icon, label, badge) => {
    const on = active === key;
    return <Pressable key={key} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label}
      onPress={() => onSelect(key)} style={({ pressed }) => [s.tab, pressed && { opacity: 0.7 }]}>
      <View style={[s.highlight, on && { backgroundColor: c.tabActive }]}>
        <View style={s.iconWrap}>
          <Image accessible={false} source={ICONS[icon]} style={[s.icon, { tintColor: on ? c.brand : c.tabIdle }]} />
          {badge > 0 && <View style={[s.count, rtl ? { left: -8 } : { right: -8 }]}><Text style={s.countText}>{badge}</Text></View>}
        </View>
      </View>
      <Text numberOfLines={1} style={[s.label, { color: on ? c.brand : c.tabIdle }]}>{label}</Text>
    </Pressable>;
  };
  return <View style={s.bar}>
    {tab('list', 'document', t('docsTab'), count)}
    {tab('settings', 'gear', t('settings'))}
  </View>;
}

export function Footer({ label, onPress, onLayout, disabled = false }) {
  const s = useStyles(makeStyles);
  return <View style={s.footer} onLayout={onLayout}>
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} accessibilityState={{ disabled }}
      style={({ pressed }) => [s.button, (pressed || disabled) && { opacity: 0.7 }]}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  </View>;
}

export function Pill({ label, active, onPress, radio = false, compact = false, testID }) {
  const s = useStyles(makeStyles);
  return <Pressable accessibilityRole={radio ? 'radio' : 'button'} accessibilityState={radio ? { checked: active } : { selected: active }}
    style={s.pillTouch} onPress={onPress} testID={testID}>
    <View style={[s.pill, compact && s.compactPill, active && s.active]}><Text style={[s.pillText, active && s.white]}>{label}</Text></View>
  </Pressable>;
}

const makeTabStyles = c => StyleSheet.create({
  bar: { borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.tabBar, flexDirection: 'row', alignItems: 'stretch', paddingTop: 6, paddingBottom: 8 },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 3, paddingHorizontal: 4 },
  highlight: { minWidth: 54, minHeight: 30, paddingHorizontal: 15, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  iconWrap: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 22, height: 22, resizeMode: 'contain' },
  count: { position: 'absolute', top: -7, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: c.badge, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  countText: { color: c.badgeText, fontSize: 10, fontWeight: '800' },
  label: { fontSize: 11, fontWeight: '700', textAlign: 'center', maxWidth: '100%' },
});

const makeStyles = c => StyleSheet.create({
  footer: { paddingHorizontal: screenGutter, paddingTop: 8, paddingBottom: 18, backgroundColor: c.bg },
  button: { backgroundColor: c.primary, minHeight: 56, paddingHorizontal: 16, paddingVertical: 13, alignItems: 'center', justifyContent: 'center', borderRadius: 18 },
  label: { color: c.onPrimary, fontWeight: '800', fontSize: 16, textAlign: 'center' },
  pillTouch: { minHeight: 48, minWidth: 48, justifyContent: 'center', flexShrink: 1 },
  pill: { borderRadius: 999, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' },
  compactPill: { paddingHorizontal: 7 },
  active: { backgroundColor: c.primary, borderColor: c.primary },
  pillText: { color: c.ink, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  white: { color: c.onPrimary },
});
