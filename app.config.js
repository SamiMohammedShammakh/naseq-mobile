// إعداد تطبيق نَسَق (Expo). عنوان الخادم من متغير البيئة EXPO_PUBLIC_API_URL.
//   EXPO_PUBLIC_API_URL=https://naseq-api.onrender.com npx expo start
//   EXPO_PUBLIC_USE_MOCK=1 npx expo start        ← بيانات تجريبية محلية بلا خادم (لأخذ اللقطات)
// بلا عنوان: يعمل التطبيق تلقائيًا بالبيانات التجريبية.
const apiUrl = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/+$/, '');

module.exports = {
  expo: {
    name: 'NASEQ نَسَق',
    slug: 'naseq-mobile',
    scheme: 'naseq',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    backgroundColor: '#F4EFE7',
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'app.naseq.store',
      infoPlist: { CFBundleDevelopmentRegion: 'ar', CFBundleAllowMixedLocalizations: true },
    },
    android: {
      package: 'app.naseq.store',
      adaptiveIcon: {
        backgroundColor: '#F4EFE7',
        foregroundImage: './assets/android-icon-foreground.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
    },
    web: { favicon: './assets/favicon.png' },
    plugins: [
      // ثلاث لغات: الاتجاه يُضبط داخل التطبيق حسب اللغة المختارة (لا يُفرض على مستوى النظام)
      ['expo-localization', { supportsRTL: false, forcesRTL: false }],
      ['expo-splash-screen', { image: './assets/splash-icon.png', backgroundColor: '#F4EFE7', imageWidth: 160 }],
      'expo-font',
    ],
    extra: { apiUrl, useMock: process.env.EXPO_PUBLIC_USE_MOCK === '1' || !apiUrl },
  },
};
