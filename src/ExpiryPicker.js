import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { parseDay, today, toISO } from './theme';
import { surf } from './design';
import { useLanguage } from './uiLanguage';
import { useColors, useStyles, useTheme } from './uiTheme';

// The native Android dialog takes its colours from its own dialog theme, not from AppTheme:
// styles.xml declares DatePickerDialogTheme and AppTheme points at it with
// android:datePickerDialogTheme. The colours behind it (datePicker_*) are the ones the
// datetimepicker config plugin in app.json generates, brand green #0b5d4f light / #63d6a8 dark,
// so a prebuild and the committed android/ tree agree. colorPrimary has no effect on this dialog.
// The button text colours are passed explicitly so the dialog never falls back to the platform blue.
export default function ExpiryPicker({ value, onChange, compact = false }) {
  const {t,date:formatDate,align}=useLanguage();
  const s = useStyles(makeStyles);
  const c = useColors();
  const { scheme } = useTheme();
  const [open, setOpen] = useState(false);
  const date = parseDay(value) || today();
  const show = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value: date, mode: 'date',
        positiveButton: { label: t('save'), textColor: c.brand },
        negativeButton: { label: t('cancel'), textColor: c.mute },
        onValueChange: (_, next) => {
          if (next) onChange(toISO(next));
        } });
    } else setOpen(!open);
  };
  return <View>
    <Pressable accessibilityRole="button" accessibilityLabel={`${t('expiry')}: ${value ? formatDate(value) : t('chooseDate')}`} style={[s.button,compact && s.compactButton]} onPress={show}>
      <Text style={[s.text,align]}>{value ? formatDate(value) : t('chooseDate')}</Text>
      <Text accessible={false} style={s.chevron}>▾</Text>
    </Pressable>
    {open && Platform.OS === 'ios' && <DateTimePicker display="inline" mode="date" value={date}
      themeVariant={scheme === 'dark' ? 'dark' : 'light'} accentColor={c.brand}
      onChange={(_, next) => { if (next) onChange(toISO(next)); }} />}
  </View>;
}
const makeStyles = c => StyleSheet.create({
  compactButton: { minHeight: 48, padding: 12 },
  button: { ...surf(c), minHeight: 56, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  text: { color: c.dateField, fontSize: 16, fontWeight: '700', flexShrink: 1 },
  chevron: { color: c.mute, fontSize: 16 },
});
