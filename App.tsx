import { useEffect, type ReactNode } from 'react';
import { I18nManager, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Tajawal_700Bold, Tajawal_800ExtraBold } from '@expo-google-fonts/tajawal';
import { IBMPlexSansArabic_400Regular, IBMPlexSansArabic_500Medium, IBMPlexSansArabic_600SemiBold } from '@expo-google-fonts/ibm-plex-sans-arabic';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { CartProvider } from './src/state/cart';
import { CurrencyProvider } from './src/state/currency';
import { ApiError } from './src/api';
import { I18nProvider, useI18n } from './src/i18n';

// الاتجاه يتبع لغة التطبيق (العربية من اليمين، التركية والإنجليزية من اليسار) عبر خاصية direction
// على جذر الواجهة، فيتبدّل فورًا بلا إعادة تشغيل. لذلك لا نفرض RTL على مستوى النظام.
I18nManager.allowRTL(false);
I18nManager.forceRTL(false);
SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      // لا نعيد المحاولة على أخطاء 4xx (مدخلات/غير موجود)، بل على الشبكة والخادم فقط
      retry: (n, err) => n < 2 && !(err instanceof ApiError && err.status >= 400 && err.status < 500),
    },
  },
});

export default function App() {
  const [loaded, error] = useFonts({ Tajawal_700Bold, Tajawal_800ExtraBold, IBMPlexSansArabic_400Regular, IBMPlexSansArabic_500Medium, IBMPlexSansArabic_600SemiBold });
  useEffect(() => { if (loaded || error) SplashScreen.hideAsync().catch(() => {}); }, [loaded, error]);
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <I18nProvider>
        <CurrencyProvider>
        <CartProvider>
          <StatusBar style="dark" />
          <Directional><RootNavigator /></Directional>
        </CartProvider>
        </CurrencyProvider>
        </I18nProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

function Directional({ children }: { children: ReactNode }) {
  const { rtl } = useI18n();
  return <View style={{ flex: 1, direction: rtl ? 'rtl' : 'ltr' }}>{children}</View>;
}
