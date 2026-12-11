import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { COLORS, parseDay, today, toISO } from './theme';
import { surface } from './design';
import { useLanguage } from './uiLanguage';

export default function ExpiryPicker({ value, onChange, compact = false }) {
  const {t,date:formatDate,align}=useLanguage();
  const [open, setOpen] = useState(false);
  const date = parseDay(value) || today();
  const show = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value: date, mode: 'date', onValueChange: (_, next) => {
        if (next) onChange(toISO(next));
      } });
    } else setOpen(!open);
  };
  return <View>
    <Pressable accessibilityRole="button" accessibilityLabel={`${t('expiry')}: ${value ? formatDate(value) : t('chooseDate')}`} style={[s.button,compact && s.compactButton]} onPress={show}>
      <Text style={[s.text,align]}>{value ? formatDate(value) : t('chooseDate')}</Text>
      <Text accessible={false} style={s.text}>▾</Text>
    </Pressable>
    {open && Platform.OS === 'ios' && <DateTimePicker display="inline" mode="date" value={date}
      onChange={(_, next) => { if (next) onChange(toISO(next)); }} />}
  </View>;
}
const s = StyleSheet.create({
  compactButton: { minHeight: 48, padding: 12 },
  button: { ...surface, minHeight: 56, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  text: { color: COLORS.brand, fontSize: 16, fontWeight: '700', flexShrink: 1 },
});
