import { NavigationContainer, DefaultTheme, type LinkingOptions } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from './types';
import { HomeScreen } from '../screens/HomeScreen';
import { ProductListScreen } from '../screens/ProductListScreen';
import { ProductDetailScreen } from '../screens/ProductDetailScreen';
import { CartScreen } from '../screens/CartScreen';
import { AccountScreen } from '../screens/AccountScreen';
import { CartButton } from '../components/CartButton';
import { colors, fonts } from '../theme';
import { useI18n } from '../i18n';

const Stack = createNativeStackNavigator<RootStackParamList>();
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.ivory, card: colors.ivory, text: colors.ink, primary: colors.charcoal, border: colors.line } };

// روابط عميقة (تفيد في أخذ اللقطات آليًا): naseq://products?category=shoes و naseq://p/<slug>
// في Expo Go: exp://<عنوان-الحاسوب>:8081/--/p/<slug>
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [Linking.createURL('/'), 'naseq://'],
  config: { screens: { Home: '', Products: 'products', Product: 'p/:slug', Cart: 'cart', Account: 'account' } },
};

export function RootNavigator() {
  const { t, rtl } = useI18n();
  return (
    <NavigationContainer theme={theme} direction={rtl ? 'rtl' : 'ltr'} linking={linking}>
      <Stack.Navigator
        screenOptions={({ navigation }) => ({
          headerTitleStyle: rtl ? { fontFamily: fonts.head, fontSize: 18 } : { fontWeight: '800', fontSize: 18 },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.ivory },
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <Pressable onPress={() => navigation.navigate('Account')} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('حسابي')}>
                <Ionicons name="person-outline" size={22} color={colors.ink} />
              </Pressable>
              <CartButton onPress={() => navigation.navigate('Cart')} />
            </View>
          ),
        })}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Products" component={ProductListScreen} options={({ route }) => ({ title: route.params?.title ?? t('كل المنتجات') })} />
        <Stack.Screen name="Product" component={ProductDetailScreen} options={({ route }) => ({ title: route.params.name ?? '' })} />
        <Stack.Screen name="Cart" component={CartScreen} options={{ title: t('السلة'), headerRight: undefined }} />
        <Stack.Screen name="Account" component={AccountScreen} options={{ title: t('حسابي'), headerRight: undefined }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
