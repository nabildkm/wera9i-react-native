import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { parseDay, today, toISO } from './theme';
import { surf, screenGutter } from './design';
import { locale } from './strings';
import { useLanguage } from './uiLanguage';
import { useColors, useStyles } from './uiTheme';

// In-app calendar, plain React Native, no native module. The Android DatePickerDialog drew its
// colours from the platform theme, which is why it stayed blue in Expo Go and needed a native
// rebuild to change at all. This one is drawn from the app palette (useColors / useStyles), so it
// is the brand green in light mode and the dark green in dark mode with nothing from the system,
// and it works in Expo Go with no rebuild.

// Monday first: the app ships en-GB, fr-FR and ar-MA, all of which start the week on Monday.
const WEEK = [0, 1, 2, 3, 4, 5, 6];

const startOfMonth = d => new Date(d.getFullYear(), d.getMonth(), 1);
const shiftMonth = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, 1);

// day numbers for one month, padded with nulls so every row holds 7 cells
function monthRows(view) {
  const year = view.getFullYear(), month = view.getMonth();
  const lead = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0
  const days = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < lead; i += 1) cells.push(null);
  for (let day = 1; day <= days; day += 1) cells.push(day);
  while (cells.length % 7) cells.push(null);
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return { year, month, rows };
}

const monthTitle = (lang, d) => new Intl.DateTimeFormat(locale(lang), { month: 'long', year: 'numeric' }).format(d);
// 1 January 2024 was a Monday, so index 0..6 maps to Monday..Sunday. Arabic short weekday names are
// the full names and do not fit a 7-column grid, so Arabic gets the single-letter form.
const weekdayLabel = (lang, index) => new Intl.DateTimeFormat(locale(lang), { weekday: lang === 'ar' ? 'narrow' : 'short' }).format(new Date(2024, 0, 1 + index));

export default function ExpiryPicker({ value, onChange, compact = false }) {
  const { t, date: formatDate, n, lang, rtl, align } = useLanguage();
  const s = useStyles(makeStyles);
  const c = useColors();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => parseDay(value) || today());
  const [view, setView] = useState(() => startOfMonth(parseDay(value) || today()));

  const show = () => {
    const seed = parseDay(value) || today();
    setDraft(seed);
    setView(startOfMonth(seed));
    setOpen(true);
  };
  const close = () => setOpen(false);
  const commit = () => {
    onChange(toISO(draft));
    setOpen(false);
  };

  const { year, month, rows } = monthRows(view);
  const now = today();
  const draftIso = toISO(draft);

  return <View>
    <Pressable accessibilityRole="button" accessibilityLabel={`${t('expiry')}: ${value ? formatDate(value) : t('chooseDate')}`} style={[s.button,compact && s.compactButton]} onPress={show}>
      <Text style={[s.text,align]}>{value ? formatDate(value) : t('chooseDate')}</Text>
      <Text accessible={false} style={s.chevron}>▾</Text>
    </Pressable>

    <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={s.backdrop} onPress={close} accessible={false}>
        <Pressable style={[s.sheet, { direction: rtl ? 'rtl' : 'ltr' }]} onPress={() => {}} accessibilityViewIsModal testID="calendar-sheet">
          <View style={s.header} testID="calendar-header">
            <Pressable accessibilityRole="button" accessibilityLabel={t('prevMonth')} testID="calendar-prev" onPress={() => setView(shiftMonth(view, -1))} style={s.arrow}>
              <Text accessible={false} style={s.arrowText}>{rtl ? '›' : '‹'}</Text>
            </Pressable>
            <Text accessibilityRole="header" numberOfLines={1} style={s.title}>{monthTitle(lang, view)}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={t('nextMonth')} testID="calendar-next" onPress={() => setView(shiftMonth(view, 1))} style={s.arrow}>
              <Text accessible={false} style={s.arrowText}>{rtl ? '‹' : '›'}</Text>
            </Pressable>
          </View>

          <View style={s.weekRow} testID="cal-weekrow">
            {WEEK.map(index => <Text key={index} accessible={false} numberOfLines={1} style={s.weekLabel}>{weekdayLabel(lang, index)}</Text>)}
          </View>

          {rows.map((row, rowIndex) => <View key={rowIndex} style={s.week}>
            {row.map((day, cellIndex) => {
              if (!day) return <View key={cellIndex} style={s.cell} accessible={false} />;
              const iso = toISO(new Date(year, month, day));
              const selected = iso === draftIso;
              const isToday = iso === toISO(now);
              return <Pressable key={cellIndex} testID={selected ? 'cal-day-selected' : 'cal-day'}
                accessibilityRole="button" accessibilityLabel={formatDate(iso)} accessibilityState={{ selected }}
                onPress={() => setDraft(new Date(year, month, day))} style={s.cell}>
                <View style={[s.day, isToday && !selected && s.dayToday, selected && s.daySelected]}>
                  <Text style={[s.dayText, isToday && !selected && s.dayTextToday, selected && s.dayTextSelected]}>{n(day)}</Text>
                </View>
              </Pressable>;
            })}
          </View>)}

          <View style={s.actions}>
            <Pressable accessibilityRole="button" testID="calendar-cancel" onPress={close} style={s.cancel}>
              <Text style={s.cancelText}>{t('cancel')}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" testID="calendar-save" onPress={commit} style={s.save}>
              <Text style={s.saveText}>{t('save')}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  </View>;
}

const makeStyles = c => StyleSheet.create({
  compactButton: { minHeight: 48, padding: 12 },
  button: { ...surf(c), minHeight: 56, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  text: { color: c.dateField, fontSize: 16, fontWeight: '700', flexShrink: 1 },
  chevron: { color: c.mute, fontSize: 16 },

  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: c.card, borderTopLeftRadius: 22, borderTopRightRadius: 22, overflow: 'hidden' },
  header: { backgroundColor: c.hero, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, paddingVertical: 6, gap: 4 },
  arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  arrowText: { color: c.heroText, fontSize: 26, fontWeight: '700' },
  title: { color: c.heroText, fontSize: 16, fontWeight: '800', flexShrink: 1, textAlign: 'center' },
  weekRow: { flexDirection: 'row', paddingHorizontal: 8, paddingTop: 8 },
  weekLabel: { flex: 1, color: c.mute, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  week: { flexDirection: 'row', paddingHorizontal: 8 },
  cell: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center' },
  day: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dayToday: { borderWidth: 1.5, borderColor: c.brand },
  daySelected: { backgroundColor: c.primary },
  dayText: { color: c.ink, fontSize: 14, fontWeight: '600' },
  dayTextToday: { color: c.brand, fontWeight: '800' },
  dayTextSelected: { color: c.onPrimary, fontWeight: '800' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: screenGutter, paddingTop: 6, paddingBottom: 16 },
  cancel: { minHeight: 48, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', borderRadius: 18, borderWidth: 1, borderColor: c.line },
  cancelText: { color: c.brand, fontSize: 16, fontWeight: '800' },
  save: { flex: 1, minHeight: 48, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: c.primary },
  saveText: { color: c.onPrimary, fontSize: 16, fontWeight: '800' },
});
