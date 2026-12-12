export const languages = [['en','English'],['fr','Français'],['ar','العربية']];
const en = {
  offline:'Offline', docsTab:'Documents', settings:'Settings', theme:'Theme', themeAuto:'Automatic', themeLight:'Light', themeDark:'Dark', themeError:'Could not save the theme. Try again.', list:'My documents', next:'Next expiry', today:'Today', noUpcoming:'No upcoming expiry', allExpired:'All your documents have expired.', all:'All', soon:'Renew soon', expired:'Expired', add:'+ Add a document', emptyTitle:'Never miss an expiry date', emptyBody:'Add your ID, passport or insurance. Docly reminds you before it expires.', noResults:'No documents in this filter.', readError:'Could not load documents. Pull down to try again.', retry:'Try again', expiresOn:'Expires {date}', expiredOn:'Expired {date}', left:'{n} days', oneLeft:'{n} day', dayChip:'{n} d',
  language:'Language', back:'Back', addTitle:'Add a document', editTitle:'Edit document', addIntro:'Choose the type and the expiry date.', typeStep:'1. Document type', dateStep:'2. Expiry date', remindStep:'3. Remind me before', chooseDate:'Choose a date', expiry:'Expiry date', needDate:'Choose an expiry date.', saveError:'Could not save. Try again.', save:'Save', saving:'Saving…', details:'+ Optional details', hideDetails:'− Hide details', customTitle:'Custom title', holder:'Holder’s name', number:'Number', notes:'Notes', delete:'Delete document', deleteTitle:'Delete this document?', deleteError:'Could not delete the document. Try again.', cancel:'Cancel', prevMonth:'Previous month', nextMonth:'Next month', moreTypes:'More document types', fewerTypes:'Fewer document types',
  cin:'National ID', passport:'Passport', vignette:'Vehicle tax', visite_technique:'Vehicle inspection', insurance:'Insurance', permis:'Driving licence', carte_grise:'Vehicle registration', other:'Other',
  languageError:'Could not save the language setting. Try again.',
  channel:'Document reminders', notificationTitle:'Renew {title}', notificationBody:'Expires {date}. Remember to renew it.',
  notificationLead:'Expires in {n} days, on {date}.', notificationLeadOne:'Expires tomorrow, on {date}.',
  testSection:'Temporary test', testRun:'Test a notification now (arrives in 10 s)', testBusy:'Scheduling…', testTitle:'Docly notification test', testBody:'This is a test of your document reminders.', testQueued:'Scheduled. Leave the app or lock the phone: it should arrive in about 10 seconds.', testError:'Could not schedule the test notification.',
  notificationsOffTitle:'Reminders are off', notificationsOff:'Allow notifications for Docly in your phone settings, then save the document again, so the reminders can arrive.', scheduleErrorTitle:'Reminders could not be scheduled', };
const fr = {
  offline:'Hors ligne', docsTab:'Papiers', settings:'Paramètres', theme:'Thème', themeAuto:'Automatique', themeLight:'Clair', themeDark:'Sombre', themeError:'Impossible d’enregistrer le thème. Réessayez.', list:'Mes papiers', next:'Prochaine échéance', today:'Aujourd’hui', noUpcoming:'Aucune à venir', allExpired:'Vos documents sont expirés.', all:'Tous', soon:'À renouveler', expired:'Expirés', add:'+ Ajouter un document', emptyTitle:'Ne ratez plus une échéance', emptyBody:'Ajoutez votre CIN, passeport ou assurance. Docly vous rappelle avant l’expiration.', noResults:'Aucun document dans ce filtre.', readError:'Impossible de lire les documents. Tirez vers le bas pour réessayer.', retry:'Réessayer', expiresOn:'Expire le {date}', expiredOn:'Expiré le {date}', left:'{n} jours', oneLeft:'{n} jour', dayChip:'{n} j',
  language:'Langue', back:'Retour', addTitle:'Ajouter un document', editTitle:'Modifier le document', addIntro:'Choisissez le type et la date d’expiration.', typeStep:'1. Type de document', dateStep:'2. Date d’expiration', remindStep:'3. Rappel avant', chooseDate:'Choisir une date', expiry:'Date d’expiration', needDate:'Choisissez une date d’expiration.', saveError:'Impossible d’enregistrer. Réessayez.', save:'Enregistrer', saving:'Enregistrement…', details:'+ Détails (facultatif)', hideDetails:'− Masquer les détails', customTitle:'Titre personnalisé', holder:'Nom du titulaire', number:'Numéro', notes:'Notes', delete:'Supprimer le document', deleteTitle:'Supprimer ce document ?', deleteError:'Impossible de supprimer le document. Réessayez.', cancel:'Annuler', prevMonth:'Mois précédent', nextMonth:'Mois suivant', moreTypes:'Autres types de documents', fewerTypes:'Moins de types de documents',
  cin:'CIN', passport:'Passeport', vignette:'Vignette', visite_technique:'Visite technique', insurance:'Assurance', permis:'Permis', carte_grise:'Carte grise', other:'Autre',
  languageError:'Impossible d’enregistrer la langue. Réessayez.',
  channel:'Rappels de documents', notificationTitle:'Renouveler : {title}', notificationBody:'Expire le {date}. Pensez à renouveler ce document.',
  notificationLead:'Expire dans {n} jours, le {date}.', notificationLeadOne:'Expire demain, le {date}.',
  testSection:'Test temporaire', testRun:'Tester une notification maintenant (dans 10 s)', testBusy:'Programmation…', testTitle:'Test de notification Docly', testBody:'Ceci est un test de vos rappels de documents.', testQueued:'Programmée. Quittez l’app ou verrouillez le téléphone : elle doit arriver dans une dizaine de secondes.', testError:'Impossible de programmer la notification de test.',
  notificationsOffTitle:'Rappels désactivés', notificationsOff:'Autorisez les notifications pour Docly dans les réglages du téléphone, puis enregistrez à nouveau le document, pour que les rappels arrivent.', scheduleErrorTitle:'Rappels non programmés', };
const ar = {
  offline:'بدون إنترنت', docsTab:'وثائقي', settings:'الإعدادات', theme:'المظهر', themeAuto:'تلقائي', themeLight:'فاتح', themeDark:'غامق', themeError:'تعذّر حفظ المظهر. أعد المحاولة.', list:'وثائقي', next:'أقرب موعد انتهاء', today:'اليوم', noUpcoming:'لا مواعيد قادمة', allExpired:'انتهت صلاحية جميع وثائقك.', all:'الكل', soon:'قريب التجديد', expired:'منتهية', add:'+ أضف وثيقة', emptyTitle:'لا تفوّت موعد انتهاء وثائقك', emptyBody:'أضف بطاقتك الوطنية أو جواز سفرك أو تأمينك. يذكّرك Docly قبل انتهاء الصلاحية.', noResults:'لا توجد وثائق ضمن هذا الفلتر.', readError:'تعذّر تحميل الوثائق. اسحب للأسفل لإعادة المحاولة.', retry:'أعد المحاولة', expiresOn:'تنتهي في {date}', expiredOn:'انتهت في {date}', left:'{n} يومًا', oneLeft:'يوم واحد', twoLeft:'يومان', fewLeft:'{n} أيام', dayChip:'{n} يوم',
  language:'اللغة', back:'رجوع', addTitle:'أضف وثيقة', editTitle:'تعديل الوثيقة', addIntro:'اختر نوع الوثيقة وتاريخ انتهاء صلاحيتها.', typeStep:'١. نوع الوثيقة', dateStep:'٢. تاريخ الانتهاء', remindStep:'٣. ذكّرني قبل', chooseDate:'اختر تاريخًا', expiry:'تاريخ الانتهاء', needDate:'اختر تاريخ انتهاء الصلاحية.', saveError:'تعذّر الحفظ. أعد المحاولة.', save:'حفظ', saving:'جارٍ الحفظ…', details:'+ تفاصيل اختيارية', hideDetails:'− إخفاء التفاصيل', customTitle:'عنوان مخصّص', holder:'اسم صاحب الوثيقة', number:'الرقم', notes:'ملاحظات', delete:'حذف الوثيقة', deleteTitle:'هل تريد حذف هذه الوثيقة؟', deleteError:'تعذّر حذف الوثيقة. أعد المحاولة.', cancel:'إلغاء', prevMonth:'الشهر السابق', nextMonth:'الشهر التالي', moreTypes:'أنواع وثائق أخرى', fewerTypes:'عرض أنواع أقل',
  cin:'البطاقة الوطنية', passport:'جواز السفر', vignette:'ضريبة السيارة', visite_technique:'الفحص التقني', insurance:'التأمين', permis:'رخصة السياقة', carte_grise:'بطاقة تسجيل السيارة', other:'أخرى',
  languageError:'تعذّر حفظ اللغة. أعد المحاولة.',
  channel:'تذكيرات الوثائق', notificationTitle:'جدّد وثيقتك: {title}', notificationBody:'تنتهي في {date}. تذكّر تجديدها.',
  notificationLead:'تنتهي بعد {n} أيام، في {date}.', notificationLeadOne:'تنتهي غدًا، في {date}.',
  testSection:'تجربة مؤقتة', testRun:'جرّب إشعار دابا (كيوصل فـ 10 ثواني)', testBusy:'كنبرمجو…', testTitle:'تجربة إشعار Docly', testBody:'هاد تجربة ديال التذكيرات ديال الوثائق.', testQueued:'تبرمجت. خرج من التطبيق ولا سد التليفون: خاصها توصل فـ شي 10 ثواني.', testError:'ما قدرناش نبرمجو إشعار التجربة.',
  notificationsOffTitle:'التذكيرات مسدودة', notificationsOff:'سمح بالإشعارات لـ Docly فإعدادات التليفون، ومن بعد عاود سجّل الوثيقة، باش توصلك التذكيرات.', scheduleErrorTitle:'ما قدرناش نبرمجو التذكيرات', };
const strings={en,fr,ar};
const locales={en:'en-GB',fr:'fr-FR',ar:'ar-MA-u-ca-gregory-nu-arab'};
export const locale = l => locales[l] || locales.en;
export const normalizeLanguage = l => languages.some(([key]) => key === l) ? l : 'en';
export const num = (l,n) => new Intl.NumberFormat(locale(l),{useGrouping:false}).format(n);
export function text(l,key,values={}) {
  const value = strings[l]?.[key] ?? en[key] ?? key;
  return value.replace(/\{(\w+)\}/g, (match,k) => typeof values[k] === 'number' ? num(l,values[k]) : String(values[k] ?? match));
}
export function daysPhrase(l,n) {
  const key = n === 1 ? 'oneLeft' : l === 'ar' && n === 2 ? 'twoLeft' : l === 'ar' && n % 100 >= 3 && n % 100 <= 10 ? 'fewLeft' : 'left';
  return text(l,key,{n});
}
export function dateLabel(l,iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return '';
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? '' : new Intl.DateTimeFormat(locale(l),{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).format(d);
}
export const docTitle = (lang,doc) => doc.title?.trim() || text(lang,Object.hasOwn(en,doc.type) ? doc.type : 'other');
