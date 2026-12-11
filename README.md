# نَسَق | NASEQ — تطبيق الجوال (Android / iOS)

تطبيق متجر نَسَق للملابس والأحذية والإكسسوارات. كود واحد يعمل على Android وiOS، بواجهة عربية من اليمين لليسار بالكامل، وبهوية المتجر نفسها (الألوان وخطا Tajawal وIBM Plex Sans Arabic). يتصل بخادم [naseq-backend](https://github.com/YOUR_GITHUB_USERNAME/naseq-backend)، أو يعمل بلا خادم بالبيانات التجريبية المضمّنة.

| الرئيسية | قائمة المنتجات | تفاصيل المنتج |
|---|---|---|
| ![](docs/preview-01-home.png) | ![](docs/preview-02-products.png) | ![](docs/preview-03-product.png) |

> هذه معاينة من بناء ويب مؤقت (عرض 390). لقطات المحاكي في `deliverables/mobile-screenshots/` بعد التقاطها ([الطريقة](docs/MOBILE_SCREENSHOTS.md)).


## اللغات
التطبيق بثلاث لغات: العربية وTürkçe وEnglish. تُختار من شاشة «حسابي ‹ اللغة» وتُحفظ على الجهاز (الافتراضي لغة الجهاز). الاتجاه يتبدّل فورًا بلا إعادة تشغيل، والمحتوى يصل من الخادم بلغة التطبيق (ترويسة `Accept-Language`)، وفي الوضع التجريبي يُترجم محليًا. الترجمات في `src/i18n/`.
## التقنيات

| الجزء | الاختيار |
|---|---|
| الإطار | React Native 0.88 + **Expo SDK 58** + **TypeScript** (strict) |
| التنقل | React Navigation 7 (Native Stack) مع روابط عميقة `naseq://` |
| البيانات | **TanStack Query 5**: كاش، وإعادة محاولة لأخطاء الشبكة فقط، وتمرير لا نهائي |
| الصور | `expo-image` بكاش في الذاكرة وعلى القرص، ونسبة 4:5 محجوزة لمنع قفز التخطيط |
| السلة | محلية على الجهاز (AsyncStorage)، وتُسعَّر دائمًا على الخادم |
| الاتجاه | `expo-localization` (`forcesRTL`) + `I18nManager` |
| الاختبارات | Jest (`jest-expo`): 26 اختبارًا لطبقة API والتنسيق والسلة ومنطق المنتج |

## الشاشات
1. **الرئيسية:** الشعار، والأقسام الثلاثة بعدد منتجاتها، والبحث، والمنتجات المميزة.
2. **قائمة المنتجات:** شبكة بطاقات (صورة، اسم، سعر، ألوان)، وفلترة بالقسم، وترتيب (الأحدث / السعر)، وبحث، وتمرير لا نهائي (8 في كل صفحة)، وسحب للتحديث، وحالات التحميل (هيكل بنفس الأبعاد) والخطأ (مع إعادة المحاولة) والفراغ.
3. **تفاصيل المنتج:** معرض صور قابل للسحب يتبع اللون المختار، واختيار اللون (النافد مشطوب)، والمقاس (غير المتاح للون معطّل ومشطوب)، والسعر مع الخصم، والتوفر، ودليل المقاسات، والوصف، وإضافة للسلة.
4. **السلة** (إضافية): تعديل الكميات، وتسعير وشحن من الخادم، وتنبيه بالقطع غير المتوفرة.
5. **الحساب** (إضافية): مصدر البيانات والعملة، والدخول عبر المتجر.

## هيكل المجلدات
```
App.tsx                 الخطوط، الاتجاه، مزوّدو الكاش والسلة
app.config.js           إعداد Expo + EXPO_PUBLIC_API_URL
src/
  api/                  client.ts (HTTP + CSRF)، mock/ (بيانات تجريبية)، types.ts، index.ts (الاختيار)
  screens/              Home، ProductList، ProductDetail، Cart، Account
  components/           ProductCard، ProductImage، Price، ColorSwatches، SizePicker، Chip، SearchBar، ScreenState…
  hooks/                queries.ts (TanStack Query)، useDebounced
  navigation/           RootNavigator + الأنواع
  state/cart.tsx        السلة المحلية
  theme/                الألوان والخطوط والمسافات (من public/css/base.css)
  utils/                money.ts (تنسيق الأسعار)، product.ts
__tests__/              اختبارات Jest
scripts/export-mock.mjs توليد البيانات التجريبية من خادم يعمل
```

## التشغيل

المتطلبات: Node 22.13 أو أحدث (شرط Expo SDK 58 وReact Native 0.88)، وتطبيق **Expo Go** على الهاتف، أو Android Studio (محاكي Android)، أو Xcode على macOS (محاكي iOS).

```bash
npm install
cp .env.example .env            # اختياري
npx expo start                  # بلا عنوان خادم = بيانات تجريبية تلقائيًا
```
ثم اضغط `a` (Android) أو `i` (iOS)، أو امسح رمز QR بتطبيق Expo Go.

### الربط بالخادم

| أين يعمل الخادم | القيمة |
|---|---|
| منشور (Render) | `EXPO_PUBLIC_API_URL=https://naseq-api.onrender.com` |
| محليًا + محاكي Android | `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000` |
| محليًا + محاكي iOS | `EXPO_PUBLIC_API_URL=http://localhost:3000` |
| محليًا + هاتف حقيقي على نفس الشبكة | `EXPO_PUBLIC_API_URL=http://192.168.x.x:3000` (عنوان حاسوبك) |

```bash
EXPO_PUBLIC_API_URL=https://naseq-api.onrender.com npx expo start --clear
```
- التطبيق لا يرسل ترويسة `Origin`، فلا يلزم إضافته إلى `ALLOWED_ORIGINS` في الخادم. يحصل على رمز CSRF من `/api/session` تلقائيًا.
- الإصدارات النهائية (build) تحتاج عنوان **https** (Android وiOS يمنعان http غير المشفر افتراضيًا).
- البيانات التجريبية حتى مع وجود عنوان: `EXPO_PUBLIC_USE_MOCK=1`.

### الأوامر

| الأمر | الوظيفة |
|---|---|
| `npm start` | خادم التطوير |
| `npm test` | اختبارات Jest |
| `npm run typecheck` | فحص TypeScript |
| `npm run mock:export` | تحديث البيانات التجريبية من خادم يعمل (`API=http://127.0.0.1:3000`) |
| `npx expo export --platform android --platform ios` | تجميع الحزم للتحقق (يعمل بلا جهاز) |

## الحسابات التجريبية
التطبيق لا يتطلب تسجيل دخول للتصفح والسلة. الدخول وإتمام الطلب في المتجر على الويب بنفس الخادم: العميل `sara@example.com` (رمز في «صندوق بريد العرض»). حسابات الإدارة في README الخادم.

## الأمان
- لا مفاتيح ولا أسرار في التطبيق: المتغيرات `EXPO_PUBLIC_*` تُضمَّن في الحزمة، لذلك لا يوضع فيها سوى عنوان الخادم.
- روابط الصور تُقبل فقط بمسارات `/media/` و`/brand/` من الخادم نفسه (يُرفض أي رابط خارجي أو `..`).
- الأسعار لا تُخزَّن على الجهاز؛ تُحسب دائمًا على الخادم.

## التحقق (2026-12-03)
- `npm test`: 26/26 ✅ — `npx tsc --noEmit`: بلا أخطاء ✅
- `npx expo export --platform android --platform ios`: تجميع ناجح (حزمة Hermes ≈ 2.6MB لكل منصة) ✅
- معاينة react-native-web للشاشات الثلاث عند عرض 390: بلا أخطاء console ✅
- تشغيل فعلي على محاكي أو جهاز: ⏳ على جهازك ([MOBILE_SCREENSHOTS.md](docs/MOBILE_SCREENSHOTS.md))

## الترخيص
ملكية خاصة لمشروع نَسَق — راجع `LICENSE`. الخطوط: SIL Open Font License 1.1. صور البيانات التجريبية رسوم أصلية من المشروع.
