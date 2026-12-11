import { useState, useCallback } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import type { ScreenProps } from '../navigation/types';
import type { CategorySlug, ProductSummary, SortKey } from '../api';
import { useProductList } from '../hooks/queries';
import { useDebounced } from '../hooks/useDebounced';
import { ProductCard } from '../components/ProductCard';
import { Chip } from '../components/Chip';
import { SearchBar } from '../components/SearchBar';
import { AppText } from '../components/AppText';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/ScreenState';
import { colors, space } from '../theme';
import { useI18n } from '../i18n';

const CATEGORIES: { slug?: CategorySlug; label: string }[] = [
  { label: 'الكل' }, { slug: 'clothing', label: 'الملابس' }, { slug: 'shoes', label: 'الأحذية' }, { slug: 'accessories', label: 'الإكسسوارات' },
];
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'new', label: 'الأحدث' }, { key: 'price_asc', label: 'السعر: من الأقل' }, { key: 'price_desc', label: 'السعر: من الأعلى' },
];

export function ProductListScreen({ navigation, route }: ScreenProps<'Products'>) {
  const { t } = useI18n();
  const [category, setCategory] = useState<CategorySlug | undefined>(route.params?.category);
  const [sort, setSort] = useState<SortKey>('new');
  const [q, setQ] = useState(route.params?.q ?? '');
  const query = useDebounced(q.trim());
  const list = useProductList({ category, sort, q: query || undefined, limit: 8 });
  const items = list.data?.pages.flatMap((p) => p.items) ?? [];
  const total = list.data?.pages[0]?.total ?? 0;

  const pickCategory = (slug?: CategorySlug) => {
    setCategory(slug);
    const label = CATEGORIES.find((c) => c.slug === slug)?.label;
    navigation.setOptions({ title: !label || label === 'الكل' ? t('كل المنتجات') : t(label) });
  };
  const renderItem = useCallback(({ item }: { item: ProductSummary }) => (
    <View style={styles.cell}><ProductCard product={item} onPress={() => navigation.navigate('Product', { slug: item.slug, name: item.name })} /></View>
  ), [navigation]);

  const header = (
    <View style={styles.header}>
      <SearchBar value={q} onChangeText={setQ} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {CATEGORIES.map((c) => <Chip key={c.label} label={t(c.label)} active={c.slug === category} onPress={() => pickCategory(c.slug)} />)}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {SORTS.map((s) => <Chip key={s.key} label={t(s.label)} active={s.key === sort} onPress={() => setSort(s.key)} />)}
      </ScrollView>
      {list.isSuccess ? <AppText variant="small">{t('{n} منتج', { n: total })}</AppText> : null}
    </View>
  );

  if (list.isError && !items.length) return <View style={styles.flex}>{header}<ErrorState message={(list.error as Error).message} onRetry={() => list.refetch()} /></View>;
  return (
    <FlatList
      style={styles.flex}
      data={items}
      numColumns={2}
      keyExtractor={(p) => String(p.id)}
      renderItem={renderItem}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListEmptyComponent={list.isPending ? <SkeletonGrid count={4} /> : (
        <EmptyState title={t('لا توجد نتائج')} hint={query ? t('لم نجد قطعًا تطابق «{q}».', { q: query }) : t('لا منتجات في هذا القسم حاليًا.')} action={query || category ? { title: t('عرض كل المنتجات'), onPress: () => { setQ(''); pickCategory(undefined); } } : undefined} />
      )}
      ListFooterComponent={list.isFetchingNextPage ? <ActivityIndicator style={{ margin: space.lg }} color={colors.charcoal} /> : list.isError ? <ErrorState message={(list.error as Error).message} onRetry={() => { list.fetchNextPage(); }} /> : undefined}
      onEndReached={() => list.hasNextPage && !list.isFetchingNextPage && list.fetchNextPage()}
      onEndReachedThreshold={0.6}
      refreshControl={<RefreshControl refreshing={list.isRefetching && !list.isFetchingNextPage} onRefresh={() => { list.refetch(); }} tintColor={colors.charcoal} />}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={6}
      windowSize={7}
    />
  );
}
const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.ivory },
  content: { padding: space.lg, gap: space.md },
  header: { gap: space.md, marginBottom: space.sm },
  chips: { gap: space.sm },
  row: { gap: space.md },
  cell: { flex: 1 / 2 },
});
