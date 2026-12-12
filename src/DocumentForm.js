import React, { useRef, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { saveDoc } from './db';
import ExpiryPicker from './ExpiryPicker';
import { TYPES, parseDay, today, toISO } from './theme';
import { Footer, Icon, Pill, screenGutter, surf, useFooterSpacing } from './design';
import { useLanguage } from './uiLanguage';
import { useColors, useStyles } from './uiTheme';

const leads = [7,15,30,60,90];
export default function DocumentForm({doc,onSaved,onCancel,onDelete}) {
  const {t,align,rtl} = useLanguage();
  const c = useColors();
  const s = useStyles(makeStyles);
  const {width,height,fontScale}=useWindowDimensions();
  const compact = height < 640;
  const short = height <= 520;
  const tight = height <= 710;
  const {paddingBottom,onFooterLayout}=useFooterSpacing();
  const [viewportHeight,setViewportHeight]=useState(0);
  const [mainBottom,setMainBottom]=useState(0);
  const [belowHeight,setBelowHeight]=useState(0);
  const columns = (width - 40) / Math.max(fontScale,1) < 260 ? 2 : 3;
  const [type,setType]=useState(doc?.type || 'cin');
  const [title,setTitle]=useState(doc?.title || '');
  const [holder,setHolder]=useState(doc?.holder_name || '');
  const [number,setNumber]=useState(doc?.number || '');
  const [expires,setExpires]=useState(doc?.expires_on || '');
  const [lead,setLead]=useState(doc?.remind_days_before ?? 30);
  const [notes,setNotes]=useState(doc?.notes || '');
  const [details,setDetails]=useState(false);
  const [more,setMore]=useState(TYPES.slice(6).some(([key])=>key===type));
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const pending=useRef(false);
  const scroll=useRef(null);
  const dateOffset=useRef(0);
  const save = async () => {
    if(pending.current) return;
    if(!parseDay(expires)) { setError('needDate'); scroll.current?.scrollTo({y:Math.max(0,dateOffset.current-10),animated:true}); return; }
    pending.current=true; setBusy(true); setError(''); Keyboard.dismiss();
    try {
      await saveDoc({id:doc?.id,type,title:title.trim(),holder_name:holder.trim()||null,
        number:number.trim()||null,expires_on:expires,remind_days_before:lead,notes:notes.trim()||null});
    } catch { setError('saveError'); return; }
    finally { pending.current=false; setBusy(false); }
    onSaved();
  };
  const seam=viewportHeight-mainBottom;
  const seamGap=seam>0 && seam<belowHeight ? seam+6 : 0;
  const visible=TYPES.slice(0,more ? TYPES.length : 6);
  const rows=Array.from({length:Math.ceil(visible.length/columns)},(_,i)=>visible.slice(i*columns,(i+1)*columns));
  return <View style={s.fill}>
    <ScrollView ref={scroll} style={s.fill} onLayout={e=>setViewportHeight(e.nativeEvent.layout.height)} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.wrap,compact && s.compactWrap,{paddingBottom}]}>
      <View onLayout={e=>{const {y,height:h}=e.nativeEvent.layout;setMainBottom(y+h);}}>
      <Pressable accessibilityRole="button" onPress={onCancel} style={s.link}><Text style={[s.linkText,align]}>{rtl?'›':'‹'} {t('back')}</Text></Pressable>
      <Text accessibilityRole="header" style={[s.title,compact && s.compactTitle,short && s.shortTitle,align]}>{t(doc?'editTitle':'addTitle')}</Text>
      {!short && <Text style={[s.sub,align]}>{t('addIntro')}</Text>}
      <Text accessibilityRole="header" style={[s.label,compact && s.compactLabel,tight && s.tightLabel,align]}>{t('typeStep')}</Text>
      <View style={[s.grid,tight && s.tightGrid]}>{rows.map((row,i)=><View key={i} style={[s.row,tight && s.tightRow]}>
        {row.map(([key])=><Pressable key={key} accessibilityRole="radio" accessibilityState={{checked:type===key}}
          onPress={()=>setType(key)} style={[s.type,compact && s.compactType,tight && s.tightType,type===key && s.selected]}>
          <Icon color={type===key?c.brand:c.ink}/><Text style={[s.typeLabel,type===key && {color:c.brand}]}>{t(key)}</Text>
        </Pressable>)}
        {Array.from({length:columns-row.length},(_,k)=><View key={`space-${k}`} pointerEvents="none" style={s.space}/>)}
      </View>)}</View>

      <View onLayout={e=>{dateOffset.current=e.nativeEvent.layout.y;}}>
        <Text accessibilityRole="header" style={[s.label,compact && s.compactLabel,tight && s.tightLabel,align]}>{t('dateStep')}</Text>
        <ExpiryPicker compact={tight} value={expires} onChange={v=>{setExpires(v);setError('');}}/>
        <View style={s.quick}>{[0,1,15].map(n=>{const d=today();d.setDate(d.getDate()+n);const iso=toISO(d);
          return <Pill key={n} testID="date-chip" compact active={expires===iso} label={n===0?t('chipNow'):t('chipDays',{n})}
            onPress={()=>{setExpires(iso);setError('');}}/>;})}</View>
        {error==='needDate' && <Text accessibilityRole="alert" style={[s.error,align]}>{t(error)}</Text>}
      </View>
      <Text accessibilityRole="header" style={[s.label,compact && s.compactLabel,tight && s.tightLabel,align]}>{t('remindStep')}</Text>
      <View style={s.choices}>{leads.map(d=><Pill key={d} label={t('dayChip',{n:d})} radio compact active={lead===d} onPress={()=>setLead(d)}/>)}</View>
      </View>
      <View accessible={false} style={{height:seamGap}}/>
      <View onLayout={e=>setBelowHeight(e.nativeEvent.layout.height)}>
      <Pressable accessibilityRole="button" accessibilityState={{expanded:more}} onPress={()=>setMore(v=>!v)} style={s.link}><Text style={[s.linkText,align]}>{t(more?'fewerTypes':'moreTypes')}</Text></Pressable>
      <Pressable accessibilityRole="button" accessibilityState={{expanded:details}} style={s.link} onPress={()=>setDetails(v=>!v)}>
        <Text style={[s.linkText,align]}>{t(details?'hideDetails':'details')}</Text>
      </Pressable>
      {details && <View style={s.extras}>{[['customTitle',title,setTitle],['holder',holder,setHolder],['number',number,setNumber],['notes',notes,setNotes]].map(([key,state,set])=><View key={key}>
        <Text style={[s.label,align]}>{t(key)}</Text><TextInput style={[s.input,align]} accessibilityLabel={t(key)} value={state} onChangeText={set} multiline={key==='notes'} placeholder={key==='customTitle'?t(type):undefined} placeholderTextColor={c.mute}/>
      </View>)}</View>}
      {!!doc && <Pressable accessibilityRole="button" onPress={()=>onDelete(doc)} style={s.link}><Text style={[s.error,align]}>{t('delete')}</Text></Pressable>}
      </View>
    </ScrollView>
    {error==='saveError' && <Text accessibilityRole="alert" style={[s.error,s.footerError,align]}>{t(error)}</Text>}
    <Footer onLayout={onFooterLayout} label={t(busy?'saving':'save')} onPress={save} disabled={busy}/>
  </View>;
}
const makeStyles = c => StyleSheet.create({
  fill:{flex:1},wrap:{paddingHorizontal:screenGutter,paddingTop:12,paddingBottom:8},title:{color:c.ink,fontSize:30,fontWeight:'800',marginTop:8},
  sub:{color:c.mute,fontSize:14,marginTop:5},label:{color:c.ink,fontSize:15,fontWeight:'800',marginTop:17,marginBottom:12},compactWrap:{paddingTop:4},compactTitle:{marginTop:0},shortTitle:{fontSize:26},tightLabel:{marginTop:6,marginBottom:6},tightType:{minHeight:58},tightGrid:{gap:6},tightRow:{gap:6},compactLabel:{marginTop:11,marginBottom:8},compactType:{minHeight:62,padding:4,gap:3},
  grid:{gap:9},row:{flexDirection:'row',gap:9},type:{...surf(c),flex:1,minWidth:0,minHeight:74,borderColor:'transparent',borderWidth:2,padding:7,gap:5,alignItems:'center',justifyContent:'center'},
  selected:{borderColor:c.brand},space:{flex:1},typeLabel:{color:c.ink,fontWeight:'700',fontSize:13,textAlign:'center'},choices:{flexDirection:'row',flexWrap:'wrap',gap:5},quick:{flexDirection:'row',gap:6,marginTop:8,alignItems:'center'},
  error:{color:c.expired,marginTop:6,fontSize:15},footerError:{marginHorizontal:screenGutter},link:{justifyContent:'center',alignSelf:'flex-start',minHeight:48,paddingVertical:7},
  linkText:{color:c.brand,fontSize:14,fontWeight:'700'},extras:{borderTopWidth:1,borderColor:c.line},input:{...surf(c),minHeight:48,padding:12,color:c.ink,fontSize:16},
});
