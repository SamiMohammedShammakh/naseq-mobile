import { memo } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import type { ProductSummary } from '../api';
import { AppText } from './AppText';
import { ProductImage } from './ProductImage';
import { Price } from './Price';
import { ColorSwatches } from './ColorSwatches';
import { colors, elevation, radius, space, surfaces } from '../theme';
import { useI18n } from '../i18n';

export const ProductCard = memo(function ProductCard({ product, onPress, width }: { product: ProductSummary; onPress: () => void; width?: number }) {
  const { t } = useI18n();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, width ? { width } : null, pressed && { opacity: 0.85 }]} accessibilityRole="button" accessibilityLabel={product.name}>
      <ProductImage media={product.image} style={styles.img} />
      {!product.in_stock ? <View style={styles.soldOut}><AppText style={styles.soldTxt}>{t('نفد')}</AppText></View> : null}
      <View style={styles.body}>
        <AppText variant="h3" numberOfLines={1}>{product.name}</AppText>
        <AppText variant="small" numberOfLines={1}>{product.subtitle}</AppText>
        <Price price={product.price} compare={product.compare_price} />
        <ColorSwatches items={product.colors} size={14} />
      </View>
    </Pressable>
  );
});
const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: surfaces.card, borderRadius: radius.lg, overflow: 'hidden', ...elevation[1] },
  img: { width: '100%' },
  body: { paddingHorizontal: space.md, paddingTop: space.md, paddingBottom: space.lg, gap: space.xs },
  soldOut: { position: 'absolute', top: 8, end: 8, backgroundColor: colors.charcoal, borderRadius: 999, paddingHorizontal: 8 },
  soldTxt: { color: colors.ivory, fontSize: 11 },
});
