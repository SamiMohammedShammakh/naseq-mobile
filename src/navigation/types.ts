import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { CategorySlug } from '../api';

export type RootStackParamList = {
  Home: undefined;
  Products: { category?: CategorySlug; q?: string; title?: string } | undefined;
  Product: { slug: string; name?: string };
  Cart: undefined;
  Account: undefined;
};
export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;
