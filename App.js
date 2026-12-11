import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, FlatList, ScrollView, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, initialWindowMetrics } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { deleteDoc, listDocs, getLanguage, setLanguage } from './src/db';
import { rescheduleAll } from './src/notify';
import DocumentForm from './src/DocumentForm';
import BackupScreen from './src/BackupScreen';
import { Footer, Icon, Pill, screenGutter, surface, LanguageSwitcher, useFooterSpacing } from './src/design';
import { LanguageContext, useLanguage } from './src/uiLanguage';
import { docTitle, normalizeLanguage, text } from './src/strings';
import { COLORS, daysLeft, statusOf, toISO } from './src/theme';

export default function App() {
  const [lang,setLang]=useState(null);
  useEffect(()=>{ getLanguage().then(saved=>setLang(normalizeLanguage(saved))).catch(()=>setLang('en')); },[]);
  useEffect(()=>{ if (Platform.OS === 'web' && lang) { document.documentElement.lang=lang; document.documentElement.dir=lang==='ar'?'rtl':'ltr'; } },[lang]);
  const changeLanguage=async next=>{
    if(next===lang) return;
    try { await setLanguage(next); setLang(next); }
    catch { Alert.alert(text(lang,'languageError')); }
  };
  return <SafeAreaProvider initialMetrics={initialWindowMetrics}><SafeAreaView style={s.safe}>
    <StatusBar style="dark" />
    {lang && <LanguageContext.Provider value={{lang,changeLanguage}}>
      <KeyboardAvoidingView style={[s.fill,{direction:lang==='ar'?'rtl':'ltr'}]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><Screens /></KeyboardAvoidingView>
    </LanguageContext.Provider>}
  </SafeAreaView></SafeAreaProvider>;
}

function Screens() {
  const {lang,t,date,align,n,days}=useLanguage();
  const {paddingBottom,onFooterLayout}=useFooterSpacing();
  const [docs, setDocs] = useState([]);
  const [screen, setScreen] = useState('list');
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const back = () => setScreen('list');
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'list') return false;
      setScreen('list'); return true;
    });
    return () => sub.remove();
  }, [screen]);
  const refresh = useCallback(async (updateReminders = false) => {
    try {
      const rows = await listDocs();
      setDocs(rows); setError('');
      if (updateReminders === true || (updateReminders === 'startup' && rows.length)) await rescheduleAll(rows,lang);
    } catch { setError('readError'); }
    finally { setBusy(false); }
  }, [lang]);
  useEffect(() => { refresh('startup'); }, [refresh]);
  const add = () => { setEditing(null); setScreen('form'); };
  const edit = d => { setEditing(d); setScreen('form'); };
  const saved = () => { setFilter('all'); back(); refresh(true); };
  const confirmDelete = d => {
    const remove = async () => {
      try { await deleteDoc(d.id); back(); await refresh(true); }
      catch { Alert.alert(t('deleteError')); }
    };
    if (Platform.OS === 'web') { if (window.confirm(`${t('deleteTitle')} ${docTitle(lang,d)}`)) remove(); }
    else Alert.alert(t('deleteTitle'), docTitle(lang,d), [{text:t('cancel'), style:'cancel'}, {text:t('delete'), style:'destructive', onPress:remove}]);
  };
  if (screen === 'form') return <DocumentForm doc={editing} onSaved={saved} onCancel={back} onDelete={confirmDelete} />;
  if (screen === 'backup') return <BackupScreen onBack={back} onChanged={() => refresh(false)} />;
  const data = docs.map(d => ({ ...d, status:statusOf(d), remaining:daysLeft(d.expires_on) }));
  const shown = data.filter(d => filter === 'all' || d.status === filter);
  const next = data.filter(d => d.remaining >= 0).reduce((best,d) => !best || d.remaining < best.remaining ? d : best, null);
  const isEmpty = !data.length && !error && !busy;
  const header = <View>
        <View style={s.top}>
          <View style={s.offline}><View style={s.offlineDot}/><Text style={s.badgeText}>{t('offline')}</Text></View>
          <View style={s.controls}><LanguageSwitcher compact/><Pressable accessibilityRole="button" style={s.link} onPress={() => setScreen('backup')}><Text style={s.linkText}>{t('backup')}</Text></Pressable></View>
        </View>
        {!!data.length && <Text style={[s.brand,align]}>Wra9i</Text>}
        <Text accessibilityRole="header" style={[s.title,align]}>{t('list')}</Text>
  </View>;
  if(isEmpty) return <View style={s.fill}>
    <ScrollView style={s.fill} contentContainerStyle={[s.page,{paddingBottom}]}>
      {header}
      <View style={s.emptySlot}><View style={s.empty}>
        <View style={s.shield}><Icon name="shield" size={50}/></View>
        <Text accessibilityRole="header" style={s.emptyTitle}>{t('emptyTitle')}</Text>
        <Text style={s.emptyBody}>{t('emptyBody')}</Text>
      </View></View>
    </ScrollView>
    <Footer onLayout={onFooterLayout} label={t('add')} onPress={add}/>
  </View>;
  return <View style={s.fill}>
    <FlatList style={s.fill} contentContainerStyle={[s.page,{paddingBottom}]} data={shown} keyExtractor={d => String(d.id)}
      refreshing={busy} onRefresh={() => { setBusy(true); refresh(false); }}
      ListHeaderComponent={<View>{header}
        {!!data.length && <>
          <View style={s.hero}>
            <Text style={[s.heroLabel,align]}>{t('next')}</Text>
            <Text style={[s.heroDays,align]}>{!next ? t('noUpcoming') : next.remaining === 0 ? t('today') : days(next.remaining)}</Text>
            <Text style={[s.heroLabel,align]}>{next ? `${docTitle(lang,next)} · ${date(next.expires_on)}` : t('allExpired')}</Text>
          </View>
          <View style={s.filters}>{['all','soon','expired'].map(key =>
            <Pill key={key} label={`${t(key)} ${n(key === 'all' ? data.length : data.filter(d => d.status === key).length)}`} active={filter === key} onPress={() => setFilter(key)} />)}</View>
        </>}
      </View>}
      ListEmptyComponent={busy ? <ActivityIndicator style={s.note} color={COLORS.brand} /> : <View>
        <Text style={s.note}>{t(error || 'noResults')}</Text>
        {!!error && <Pressable accessibilityRole="button" onPress={()=>refresh(false)} style={s.link}><Text style={s.linkText}>{t('retry')}</Text></Pressable>}
      </View>}
      renderItem={({item:d}) => <DocumentRow doc={d} onPress={() => edit(d)} />}
    />
    <Footer onLayout={onFooterLayout} label={t('add')} onPress={add} />
  </View>;
}

function DocumentRow({doc:d,onPress}) {
  const {lang,t,date,align,opposite}=useLanguage();
  const dateAdded = new Date(d.created_at);
  const remainingWhenAdded = Number.isNaN(dateAdded.getTime()) ? null : d.remaining - daysLeft(toISO(dateAdded));
  const horizon = remainingWhenAdded == null || remainingWhenAdded <= 0 ? 0 : remainingWhenAdded;
  const percent = horizon ? Math.round(100 * Math.max(0,Math.min(1,d.remaining/horizon))) : 0;
  const badge = d.remaining < 0 ? t('expired') : d.remaining === 0 ? t('today') : t('dayChip',{n:d.remaining});
  return <Pressable accessibilityRole="button" onPress={onPress} style={s.card}>
    <View style={s.cardIcon}><Icon /></View>
    <View style={s.cardBody}>
      <Text style={[s.cardTitle,align]}>{docTitle(lang,d)}</Text>
      <Text style={[s.meta,align]}>{t(d.remaining < 0 ? 'expiredOn' : 'expiresOn',{date:date(d.expires_on)})}</Text>
      <View accessible={false} style={s.track}><View style={[s.bar,{width:`${percent}%`,backgroundColor:COLORS[d.status]}]} /></View>
    </View>
    <Text style={[s.days,opposite,d.status === 'expired' && {color:COLORS.expired}]}>{badge}</Text>
  </Pressable>;
}
const s = StyleSheet.create({
  fill:{flex:1}, safe:{flex:1,backgroundColor:COLORS.bg}, page:{paddingHorizontal:screenGutter,paddingTop:16,paddingBottom:8,flexGrow:1},
  top:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:8,marginBottom:16},
  offline:{flexDirection:'row',alignItems:'center',flexShrink:1,gap:6,borderRadius:999,backgroundColor:COLORS.soft,paddingHorizontal:12,paddingVertical:8},
  offlineDot:{width:8,aspectRatio:1,borderRadius:4,backgroundColor:'#e5a537'},badgeText:{color:COLORS.brand,fontSize:13,fontWeight:'700',flexShrink:1},
  brand:{color:COLORS.mute,fontSize:14,marginBottom:3},title:{color:COLORS.ink,fontSize:34,fontWeight:'800'},
  controls:{flexDirection:'row',flexWrap:'wrap',maxWidth:'100%',alignItems:'center',gap:6},
  link:{minHeight:48,justifyContent:'center',flexShrink:1,paddingHorizontal:15,borderWidth:1,borderColor:COLORS.brand,borderRadius:999},
  linkText:{color:COLORS.brand,fontSize:14,fontWeight:'700',textAlign:'center'},
  hero:{...surface,backgroundColor:COLORS.brand,padding:18,marginTop:18,marginBottom:8},
  heroLabel:{color:'#e3f2ed',fontSize:14,lineHeight:20},heroDays:{color:'#fff',fontSize:30,fontWeight:'800',marginVertical:3},
  filters:{flexDirection:'row',flexWrap:'wrap',gap:7,marginBottom:8},
  card:{...surface,minHeight:48,flexDirection:'row',alignItems:'center',gap:12,padding:16,marginBottom:10},
  cardIcon:{minWidth:48,minHeight:48,borderRadius:14,alignItems:'center',justifyContent:'center',backgroundColor:COLORS.soft},
  cardBody:{flex:1,minWidth:0},cardTitle:{color:COLORS.ink,fontSize:17,fontWeight:'800'},
  meta:{color:COLORS.mute,fontSize:14,marginTop:2},days:{color:COLORS.brand,fontSize:13,fontWeight:'800',maxWidth:'32%',textAlign:'right',flexShrink:1},
  track:{backgroundColor:COLORS.soft,borderRadius:4,marginTop:8,height:6,overflow:'hidden'},bar:{height:'100%',borderRadius:4},
  emptySlot:{flex:1,justifyContent:'center'},empty:{alignItems:'center',paddingVertical:20,gap:15},
  shield:{minHeight:112,minWidth:112,borderRadius:36,alignItems:'center',justifyContent:'center',backgroundColor:COLORS.soft},
  emptyTitle:{color:COLORS.ink,fontSize:22,fontWeight:'800',textAlign:'center'},
  emptyBody:{color:COLORS.mute,fontSize:15,lineHeight:23,textAlign:'center',paddingHorizontal:20},
  note:{color:COLORS.mute,fontSize:15,textAlign:'center',marginVertical:16},
});
