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
const langCode = { en: 'EN', fr: 'FR', ar: 'عربي' };
export function ListDock({ label, onPress, onBackup, onDocs, count = 0, onLayout, disabled = false }) {
  const { lang, t, changeLanguage, rtl } = useLanguage();
  const [open, setOpen] = useState(false);
  const [changing, setChanging] = useState(false);
  const pick = async key => { if (changing) return; setChanging(true); try { await changeLanguage(key); setOpen(false); } finally { setChanging(false); } };
  const pair = lang === 'ar' ? 'عربي · FR' : `${langCode[lang]} · عربي`;
  return <View style={d.dock} onLayout={onLayout}>
    {open && <View style={d.pop}>
      <View style={d.popRow}>{languages.map(([key, name]) => <Pill key={key} label={name} active={key === lang} radio onPress={() => pick(key)} />)}</View>
    </View>}
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} accessibilityState={{ disabled }}
      style={({ pressed }) => [d.primary, (pressed || disabled) && { opacity: 0.7 }]}>
      <Text style={d.primaryLabel}>{label}</Text>
    </Pressable>
    <View style={d.bar}>
      <Pressable accessibilityRole="button" onPress={onDocs} style={d.item}>
        <View style={d.iconWrap}>
          <Image accessible={false} source={require('../assets/ui-document.png')} style={[d.icon, { tintColor: COLORS.brand }]} />
          {count > 0 && <View style={[d.count, rtl ? { left: -7 } : { right: -7 }]}><Text style={d.countText}>{count}</Text></View>}
        </View>
        <Text numberOfLines={1} style={[d.itemLabel, { color: COLORS.brand }]}>{t('docsTab')}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onBackup} style={d.item}>
        <Image accessible={false} source={require('../assets/ui-cloud.png')} style={[d.icon, { tintColor: COLORS.mute }]} />
        <Text numberOfLines={1} style={[d.itemLabel, { color: COLORS.mute }]}>{t('backup')}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t('language')} accessibilityState={{ expanded: open }} onPress={() => setOpen(v => !v)} style={d.item}>
        <Image accessible={false} source={require('../assets/ui-globe.png')} style={[d.icon, { tintColor: COLORS.mute }]} />
        <Text numberOfLines={1} style={[d.itemLabel, { color: COLORS.mute }]}>{pair}</Text>
      </Pressable>
    </View>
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
  dock:{backgroundColor:COLORS.bg,paddingTop:8,paddingBottom:10},
  primary:{marginHorizontal:screenGutter,backgroundColor:COLORS.brand,minHeight:56,paddingHorizontal:16,paddingVertical:13,alignItems:'center',justifyContent:'center',borderRadius:18},
  primaryLabel:{color:'#fff',fontWeight:'800',fontSize:16,textAlign:'center'},
  bar:{marginHorizontal:12,marginTop:12,flexDirection:'row',alignItems:'center',backgroundColor:'#fff',borderRadius:26,paddingVertical:6,paddingHorizontal:6,
    elevation:3,shadowColor:'#23352b',shadowOpacity:0.12,shadowRadius:14,shadowOffset:{width:0,height:6}},
  item:{flex:1,minHeight:56,alignItems:'center',justifyContent:'center',gap:4,paddingHorizontal:2},
  iconWrap:{width:22,height:22,alignItems:'center',justifyContent:'center'},
  icon:{width:22,height:22,resizeMode:'contain'},
  itemLabel:{fontSize:11,fontWeight:'700',textAlign:'center'},
  count:{position:'absolute',top:-7,minWidth:16,height:16,borderRadius:8,backgroundColor:'#ef8b1f',alignItems:'center',justifyContent:'center',paddingHorizontal:4},
  countText:{color:'#fff',fontSize:10,fontWeight:'800'},
  pop:{marginHorizontal:12,marginBottom:10,backgroundColor:'#fff',borderRadius:22,padding:8,
    elevation:6,shadowColor:'#23352b',shadowOpacity:0.16,shadowRadius:16,shadowOffset:{width:0,height:6}},
  popRow:{flexDirection:'row',justifyContent:'center',flexWrap:'wrap',gap:6},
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
