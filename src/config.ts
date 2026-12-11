// مصدر واحد لإعداد التطبيق: عنوان الخادم ووضع البيانات التجريبية (من app.config.js / EXPO_PUBLIC_*).
import Constants from 'expo-constants';

const extra = (Constants.expoConfig?.extra ?? {}) as { apiUrl?: string; useMock?: boolean };
export const API_URL: string = (process.env.EXPO_PUBLIC_API_URL ?? extra.apiUrl ?? '').replace(/\/+$/, '');
export const USE_MOCK: boolean = process.env.EXPO_PUBLIC_USE_MOCK === '1' || extra.useMock === true || !API_URL;
