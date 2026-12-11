# Wra9i — النسخة اللي كتخدم بلا إنترنت

تطبيق React Native (Expo) ديال تذكير الوثائق. كلشي كيخدم فالتليفون: بلا سيرفر، بلا حساب، بلا اشتراك.

## شنو كاين فيها

- تزيد، تبدل، تحيد الوثائق: CIN، باسبور، فينييت، visite technique، تأمين، رخصة، carte grise، ولا أي وثيقة أخرى.
- تحط تاريخ الانتهاء، والتطبيق كيذكرك قبل 7 ولا 15 ولا 30 ولا 60 ولا 90 يوم، بإشعار محلي فـ 9:00 ديال الصباح.
- اللائحة بالألوان: خضر مازال بخير، برتقالي قريب ينتهي، حمر فات، مع فلتر (الكل / قريب ينتهي / فات).
- نسخة احتياطية: تصدير ملف JSON (كتشاركيه مع Drive ولا WhatsApp ولا الملفات) واستيرادو من ملف آخر.
- زر "جرب إشعار": كتصيفط إشعار بعد 10 ثواني باش تتأكد بلي الإشعارات خدامة فالتليفون.
- الداتا كلها محلية فـ SQLite داخل التطبيق (ملف wra9i.db فالبلاصة الخاصة ديال التطبيق).

## شنو ما كاينش فهاد النسخة (بشكل متعمد)

- ما كاينش تسجيل دخول ولا Google: التطبيق ما كيحتاجش حساب.
- ما كاينش تزامن بين تليفونين: كل تليفون عندو داتاه، وهادشي علاش كاينة النسخة الاحتياطية.
- ما كاينش Stripe ولا PayPal ولا خطة Pro، وما كاينش حد فعدد الوثائق.
- الباك ديال Laravel ما كاينش فهاد المشروع، وباقي واقف فبلاصتو.

## جرب نسخة 1.0.1 فالأندرويد

نصّب APK الجديد فوق النسخة القديمة بلا ما تحيدها باش تبقى الداتا اللي فالتليفون. فالإضافة، اختار نوع الوثيقة، اختار تاريخ الانتهاء من الكالوندي، وكليكي على Enregistrer. CIN مختارة فالأول، والتذكير 30 يوم قبل. باقي المعلومات فـ Détails (facultatif). معاينة الويب غير للتصميم، ماشي نسخة كاملة من تطبيق Android.

## بناء APK

```bash
npm install
npx expo prebuild --platform android --clean
cd android && ./gradlew assembleRelease
```

الـ APK كيطلع فـ: `android/app/build/outputs/apk/release/app-release.apk`

خاصك JDK 17 و Android SDK (platform 37 و build-tools 37.0.0 و CMake 3.22.1 و NDK 27.1.12297006). الـ APK ديال التجربة كيتسني بالـ debug key اللي كيتخلق وحدو فـ `npx expo prebuild`. باش تنشر فـ Play Store خاصك keystore ديالك، وتربطو فـ `android/app/build.gradle` فـ قسم `signingConfigs`، وكتزيد `versionCode` فـ كل مرة.

## دفع الكود لـ GitHub

الريبو https://github.com/nabildekkan/wera9i-react-native خاوي دابا (بلا commit)، يعني أول commit غادي يمشي مباشرة بلا ما تحتاج merge:

```bash
git init
git add .
git commit -m "Wra9i v1 - offline Expo app"
git branch -M main
git remote add origin https://github.com/nabildekkan/wera9i-react-native.git
git push -u origin main
```

إلا كنتي كتخدم بالـ SSH بدل HTTPS:

```bash
git remote set-url origin git@github.com:nabildekkan/wera9i-react-native.git
```

إلا طلب منك GitHub اسم و email ديال الـ commit:

```bash
git config user.name "your name"
git config user.email "your email"
```

## الملفات

```
App.js                  الشاشة الرئيسية: اللائحة، الفلتر، الإضافة، الحذف
src/db.js               SQLite: الوثائق + التصدير والاستيراد
src/notify.js           الإشعارات المحلية وبرمجة التذكيرات
src/theme.js            الألوان، أنواع الوثائق، حساب الأيام
src/DocumentForm.js     استمارة زيادة/تعديل وثيقة
src/BackupScreen.js     النسخة الاحتياطية + تجربة الإشعار
app.json                إعدادات Expo (الاسم، الأيقونة، صلاحيات أندرويد)
android/                مشروع أندرويد مولّد بـ expo prebuild
```

ملاحظة: فـ `android/` ما كاينش keystore ولا build outputs. إلا بغيتي تعاود تولّدو من الصفر: `npx expo prebuild --platform android --clean`.

## الإصدارات

Expo SDK 58، React Native 0.88، React 19.3. الوحدات: expo-sqlite، expo-notifications، expo-file-system، expo-sharing، expo-document-picker، expo-status-bar.

## الجديد فـ 1.0.2

التصميم الجديد بالكريمي والخضر. فالصفحة الرئيسية كيبان أقرب تاريخ انتهاء، والفلتر، وشحال باقي لكل وثيقة. الإنجليزية هي اللغة الأولى، وتقدر تبدّل للفرنسية ولا العربية من الفوق ولا من Backup. التطبيق كيحفظ اللغة وكيبدّل حتى لغة التذكيرات. العربية من اليمين لليسار. نصّب النسخة الجديدة فوق القديمة بلا ما تحيدها، ودير نسخة احتياطية قبل أي حذف للتطبيق.
