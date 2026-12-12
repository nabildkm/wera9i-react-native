import React from 'react';
import { useLanguage } from './uiLanguage';
import { useColors } from './uiTheme';
export default function ExpiryPicker({value,onChange}) {
  const {t,date,rtl}=useLanguage();
  const c = useColors();
  return <label style={{position:'relative',display:'flex',gap:12,alignItems:'center',justifyContent:'space-between',minHeight:56,padding:'12px 16px',boxSizing:'border-box',borderRadius:22,border:'1px solid '+(c.dark?c.line:'transparent'),background:c.card,color:c.dateField,fontFamily:'system-ui, sans-serif',fontSize:16,fontWeight:700,boxShadow:c.dark?'none':'0 4px 10px #23352b14'}} dir={rtl?'rtl':'ltr'}>
    <span>{value ? date(value) : t('chooseDate')}</span><span aria-hidden="true">▾</span>
    <input type="date" aria-label={t('expiry')} value={value} onChange={e=>onChange(e.target.value)} onClick={e=>e.currentTarget.showPicker?.()}
      style={{position:'absolute',inset:0,width:'100%',height:'100%',boxSizing:'border-box',opacity:0,cursor:'pointer',accentColor:c.brand}}/>
  </label>;
}
