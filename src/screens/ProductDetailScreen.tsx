import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ScreenProps } from '../navigation/types';
import type { Media } from '../api';
import { useProduct } from '../hooks/queries';
import { useCart } from '../state/cart';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Price } from '../components/Price';
import { ColorSwatches } from '../components/ColorSwatches';
import { SizePicker } from '../components/SizePicker';
import { ProductImage } from '../components/ProductImage';
import { ErrorState, Loading } from '../components/ScreenState';
import { sizeOptions, galleryFor, plainText } from '../utils/product';
import { colors, fonts, radius, space } from '../theme';
import { useI18n } from '../i18n';

export function ProductDetailScreen({ route, navigation }: ScreenProps<'Product'>) {
  const { t } = useI18n();
  const { slug } = route.params;
  const { data: p, isPending, isError, error, refetch } = useProduct(slug);
  const { add } = useCart();
  const { width } = useWindowDimensions();
  const [colorId, setColorId] = useState<number>();
  const [size, setSize] = useState<string>();
  const [index, setIndex] = useState(0);
  const [guide, setGuide] = useState(false);
  const gallery = useRef<FlatList<Media>>(null);

  useEffect(() => {
    if (!p) return;
    navigation.setOptions({ title: p.name });
    setColorId((cur) => cur ?? (p.colors.find((c) => c.in_stock) ?? p.colors[0])?.id);
  }, [p, navigation]);

  const images = useMemo(() => (p ? galleryFor(p, colorId) : []), [p, colorId]);
  const options = useMemo(() => (p ? sizeOptions(p, colorId) : []), [p, colorId]);
  useEffect(() => { setIndex(0); gallery.current?.scrollToOffset({ offset: 0, animated: false }); if (size && !options.find((o) => o.size === size)?.available) setSize(undefined); }, [colorId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isPending) return <Loading />;
  if (isError || !p) return <ErrorState message={(error as Error)?.message ?? t('المنتج غير موجود.')} onRetry={() => refetch()} />;

  const color = p.colors.find((c) => c.id === colorId);
  const variant = p.variants.find((v) => v.color_id === colorId && v.size === size);
  const price = color?.price ?? p.price;
  const anyAvailable = options.some((o) => o.available);
  const onAdd = () => {
    if (!variant) return Alert.alert(t('اختر المقاس'), t('اختر مقاسًا متاحًا أولًا.'));
    add({ variant_id: variant.id, slug: p.slug, name: p.name });
    Alert.alert(t('أُضيف إلى السلة'), `${p.name} — ${color?.name ?? ''} / ${p.size_labels?.[variant.size] ?? variant.size}`, [{ text: t('متابعة التسوق') }, { text: t('عرض السلة'), onPress: () => navigation.navigate('Cart') }]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxl }}>
        <FlatList
          ref={gallery}
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(m) => String(m.id)}
          onMomentumScrollEnd={(e) => setIndex(Math.round(Math.abs(e.nativeEvent.contentOffset.x) / width))}
          renderItem={({ item, index: i }) => <ProductImage media={item} style={{ width }} priority={i === 0 ? 'high' : 'normal'} />}
          ListEmptyComponent={<ProductImage media={null} style={{ width }} />}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        />
        {images.length > 1 ? (
          <View style={styles.dots} accessibilityLabel={t('صورة {i} من {n}', { i: index + 1, n: images.length })}>
            {images.map((m, i) => <View key={m.id} style={[styles.dot, i === index && styles.dotOn]} />)}
          </View>
        ) : null}

        <View style={styles.body}>
          {p.subtitle ? <AppText variant="small">{p.subtitle}</AppText> : null}
          <AppText variant="h1">{p.name}</AppText>
          <Price price={price} compare={p.compare_price} size="lg" />

          <AppText variant="label" style={styles.label}>{t('اللون:')} <AppText style={styles.value}>{color?.name}{color && !color.in_stock ? ` (${t('نفد')})` : ''}</AppText></AppText>
          <ColorSwatches items={p.colors} selected={colorId} onSelect={setColorId} />

          <View style={styles.labelRow}>
            <AppText variant="label">{t('المقاس')}</AppText>
            {p.size_guide ? <Pressable onPress={() => setGuide((g) => !g)} hitSlop={8} accessibilityRole="button"><AppText style={styles.link}>{t('دليل المقاسات')}</AppText></Pressable> : null}
          </View>
          <SizePicker options={options} selected={size} onSelect={setSize} />
          {guide && p.size_guide ? <View style={styles.guide}><AppText variant="small" style={{ color: colors.ink }}>{p.size_guide}</AppText></View> : null}
          <AppText variant="small">{!anyAvailable ? t('هذا اللون نفد من كل المقاسات.') : variant ? (variant.stock <= 2 ? t('آخر {n} قطع', { n: variant.stock }) : t('متوفر')) : t('اختر المقاس لمعرفة التوفر.')}</AppText>

          <Button title={anyAvailable ? t('أضف إلى السلة') : t('غير متوفر')} onPress={onAdd} disabled={!anyAvailable} style={{ marginTop: space.sm }} />

          <AppText variant="h2" style={styles.label}>{t('الوصف')}</AppText>
          {plainText(p.description).map((para, i) => <AppText key={i} variant="body" style={{ marginBottom: 6 }}>{para}</AppText>)}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ivory },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: space.sm },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.charcoal, width: 18 },
  body: { padding: space.lg, gap: space.sm },
  label: { marginTop: space.md },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.md },
  value: { fontFamily: fonts.body },
  link: { textDecorationLine: 'underline', fontSize: 13 },
  guide: { backgroundColor: colors.paper, borderRadius: radius.md, padding: space.md, borderWidth: 1, borderColor: colors.line },
});
