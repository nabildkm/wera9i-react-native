import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from './theme';
import { languages } from './strings';
import { useLanguage } from './uiLanguage';

export const surface = { backgroundColor:'#fff', borderRadius:22, elevation:2, shadowColor:'#23352b', shadowOpacity:0.08, shadowRadius:10, shadowOffset:{width:0,height:4} };
export const screenGutter = 20;
export function Icon({ name = 'document', color = COLORS.brand, size = 23 }) {
  const source = name === 'shield' ? require('../assets/ui-shield.png') : require('../assets/ui-document.png');
  return <Image accessible={false} source={source} style={{ width:size, height:size, resizeMode:'contain', tintColor:color }} />;
}
export function useFooterSpacing() {
  const [height, setHeight] = useState(90);
  return { paddingBottom: height + 10, onFooterLayout: e => setHeight(e.nativeEvent.layout.height) };
}
export function ListDock({ label, onPress, onBackup, onLayout, disabled = false }) {
  const { lang, t, changeLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const [changing, setChanging] = useState(false);
  const pick = async key => { if (changing) return; setChanging(true); try { await changeLanguage(key); setOpen(false); } finally { setChanging(false); } };
  return <View style={d.dock} onLayout={onLayout}>
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} accessibilityState={{ disabled }}
      style={({ pressed }) => [d.primary, (pressed || disabled) && { opacity: 0.7 }]}>
      <Text style={d.primaryLabel}>{label}</Text>
    </Pressable>
    <View style={d.rule} />
    {open ? <View style={d.picker}>
      <View style={d.pickerPills}>{languages.map(([key, name]) => <Pill key={key} label={name} active={key === lang} radio onPress={() => pick(key)} />)}</View>
    </View> : <View style={d.bar}>
      <View style={d.badge}><View style={d.dot} /><Text numberOfLines={1} style={d.badgeText}>{t('offline')}</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel={t('language')} accessibilityState={{ expanded: open }} onPress={() => setOpen(true)} style={d.langToggle}>
        <Text style={d.langText}>{lang.toUpperCase()} ▾</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onBackup} style={d.backup}>
        <Text numberOfLines={1} style={d.backupText}>{t('backup')}</Text>
      </Pressable>
    </View>}
  </View>;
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
const d=StyleSheet.create({
  dock:{backgroundColor:COLORS.bg,paddingHorizontal:screenGutter,paddingTop:8,paddingBottom:12},
  primary:{backgroundColor:COLORS.brand,minHeight:56,paddingHorizontal:16,paddingVertical:13,alignItems:'center',justifyContent:'center',borderRadius:18},
  primaryLabel:{color:'#fff',fontWeight:'800',fontSize:16,textAlign:'center'},
  rule:{height:StyleSheet.hairlineWidth,backgroundColor:'#d7e0db',marginTop:10,marginBottom:4},
  bar:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,minHeight:48},
  badge:{flexDirection:'row',alignItems:'center',gap:6,flexShrink:1,borderRadius:999,backgroundColor:COLORS.soft,paddingHorizontal:11,paddingVertical:7},
  dot:{width:8,aspectRatio:1,borderRadius:4,backgroundColor:'#e5a537'},
  badgeText:{color:COLORS.brand,fontSize:13,fontWeight:'700',flexShrink:1},
  langToggle:{minHeight:48,minWidth:48,justifyContent:'center',alignItems:'center',paddingHorizontal:6},
  langText:{color:COLORS.brand,fontSize:13,fontWeight:'800'},
  backup:{minHeight:48,justifyContent:'center',alignItems:'center',paddingHorizontal:12,borderWidth:1,borderColor:COLORS.brand,borderRadius:999,flexShrink:1},
  backupText:{color:COLORS.brand,fontSize:13,fontWeight:'700',textAlign:'center'},
  picker:{minHeight:48,justifyContent:'center'},
  pickerPills:{flexDirection:'row',flexWrap:'wrap',gap:6,alignItems:'center'},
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
