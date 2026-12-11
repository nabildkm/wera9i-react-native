import { createContext, useContext } from 'react';
import { text, dateLabel, daysPhrase, num } from './strings';
export const LanguageContext = createContext({lang:'en',changeLanguage:()=>{}});
export function useLanguage() {
  const state=useContext(LanguageContext), {lang}=state, rtl=lang==='ar';
  return {...state,rtl,t:(key,values)=>text(lang,key,values),date:iso=>dateLabel(lang,iso),n:value=>num(lang,value),days:value=>daysPhrase(lang,value),
    align:{textAlign:rtl?'right':'left',writingDirection:rtl?'rtl':'ltr'}, opposite:{textAlign:rtl?'left':'right',writingDirection:rtl?'rtl':'ltr'}};
}
