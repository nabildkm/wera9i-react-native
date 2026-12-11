import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from './theme';
import { languages } from './strings';
import { useLanguage } from './uiLanguage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const surface = { backgroundColor:'#fff', borderRadius:22, elevation:2, shadowColor:'#23352b', shadowOpacity:0.08, shadowRadius:10, shadowOffset:{width:0,height:4} };
export const screenGutter = 20;
export function Icon({ name = 'document', color = COLORS.brand, size = 23 }) {
  const source = name === 'shield' ? require('../assets/ui-shield.png') : require('../assets/ui-document.png');
  return <Image accessible={false} source={source} style={{ width:size, height:size, resizeMode:'contain', tintColor:color }} />;
}
export function useFooterSpacing() {
  const insets = useSafeAreaInsets();
  const [height, setHeight] = useState(82);
  return { paddingBottom: height + insets.bottom, onFooterLayout: e => setHeight(e.nativeEvent.layout.height) };
}
export function Footer({ label, onPress, onLayout, disabled = false }) {
  return <View style={s.footer} onLayout={onLayout}>
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} accessibilityState={{ disabled }}
      style={({ pressed }) => [s.button, (pressed || disabled) && {opacity:0.7}]}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  </View>;
}
export function Pill({ label, active, onPress, radio = false, compact = false }) {
  return <Pressable accessibilityRole={radio ? 'radio' : 'button'} accessibilityState={radio ? {checked:active} : {selected:active}}
    style={s.pillTouch} onPress={onPress}>
    <View style={[s.pill, compact && s.compactPill, active && s.active]}><Text style={[s.pillText, active && s.white]}>{label}</Text></View>
  </Pressable>;
}
export function LanguageSwitcher({compact=false}) {
  const {lang,t,changeLanguage,align}=useLanguage();
  const [open,setOpen]=useState(false);
  const [changing,setChanging]=useState(false);
  const select=async key=>{ if(changing) return; setChanging(true); try { await changeLanguage(key); setOpen(false); } finally { setChanging(false); } };
  return <View style={[switchStyles.box,compact && open && switchStyles.expanded]}>
    {compact ? <Pressable accessibilityRole="button" accessibilityLabel={t('language')} accessibilityState={{expanded:open}} onPress={()=>setOpen(v=>!v)} style={switchStyles.toggle}><Text style={switchStyles.caption}>{lang.toUpperCase()} ▾</Text></Pressable> : <Text style={[switchStyles.label,align]}>{t('language')}</Text>}
    {(!compact || open) && <View style={switchStyles.row}>{languages.map(([key,label])=><Pill key={key} label={label} active={key===lang} radio onPress={()=>select(key)}/>)}</View>}
  </View>;
}
const switchStyles=StyleSheet.create({
  box:{maxWidth:'100%'},expanded:{flexBasis:'100%'},toggle:{alignSelf:'flex-start',minHeight:48,minWidth:48,justifyContent:'center',alignItems:'center'},
  caption:{color:COLORS.brand,fontSize:13,fontWeight:'800'},label:{color:COLORS.ink,fontSize:16,fontWeight:'800'},row:{flexDirection:'row',gap:6,flexWrap:'wrap'},
});
const s=StyleSheet.create({
  footer:{paddingHorizontal:screenGutter,paddingTop:8,paddingBottom:18,backgroundColor:COLORS.bg},
  button:{backgroundColor:COLORS.brand,minHeight:56,paddingHorizontal:16,paddingVertical:13,alignItems:'center',justifyContent:'center',borderRadius:18},
  label:{color:'#fff',fontWeight:'800',fontSize:16,textAlign:'center'},
  pillTouch:{minHeight:48,minWidth:48,justifyContent:'center',flexShrink:1},
  pill:{borderRadius:999,paddingVertical:8,paddingHorizontal:12,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},
  compactPill:{paddingHorizontal:7},
  active:{backgroundColor:COLORS.brand}, pillText:{color:COLORS.ink,fontSize:13,fontWeight:'700',textAlign:'center'},white:{color:'#fff'},
});
