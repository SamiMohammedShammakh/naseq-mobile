import { Image, type ImageStyle } from 'expo-image';
import { View, StyleSheet, type StyleProp } from 'react-native';
import { api, type Media } from '../api';
import { AppText } from './AppText';
import { colors } from '../theme';
import { useI18n } from '../i18n';

/** صورة منتج بكاش على القرص (expo-image)، ونسبة 4:5 محجوزة مسبقًا، ووسم «صورة توضيحية» للشفافية */
export function ProductImage({ media, style, showBadge = true, priority = 'normal' }: { media: Media | null | undefined; style?: StyleProp<ImageStyle>; showBadge?: boolean; priority?: 'low' | 'normal' | 'high' }) {
  const { t } = useI18n();
  const src = api.imageUrl(media?.url_lg ?? media?.url_sm);
  return (
    <View style={[styles.box, style as object]}>
      {src ? (
        <Image source={src} style={StyleSheet.absoluteFill} contentFit="contain" cachePolicy="memory-disk" transition={180} priority={priority} accessibilityLabel={media?.alt || undefined} />
      ) : (
        <Image source={require('../../assets/brand-mark.png')} style={styles.placeholder} contentFit="contain" />
      )}
      {showBadge && media?.illustrative ? <AppText style={styles.badge}>{t('صورة توضيحية')}</AppText> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  box: { aspectRatio: 4 / 5, backgroundColor: colors.tint, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  placeholder: { width: '35%', height: '35%', opacity: 0.18 },
  badge: { position: 'absolute', top: 8, start: 8, backgroundColor: 'rgba(255,255,255,.88)', color: colors.ink, fontSize: 10, lineHeight: 14, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, overflow: 'hidden' },
});
