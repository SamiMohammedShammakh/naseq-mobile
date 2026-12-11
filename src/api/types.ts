// أنواع استجابات خادم نَسَق — مطابقة لـ openapi.yaml في المستودع naseq-backend.
export type CategorySlug = 'clothing' | 'shoes' | 'accessories';
export type SortKey = 'new' | 'price_asc' | 'price_desc';

export interface Category { slug: CategorySlug; name: string; sort: number; products: number }

export interface Media {
  id: number;
  color_id: number | null;
  role: 'alone' | 'model' | 'detail';
  url_lg: string;
  url_sm: string;
  url_avif?: string | null;
  width: number | null;
  height: number | null;
  alt: string;
  is_primary: number;
  illustrative: number;
}

export interface Color { id: number; name: string; hex: string; price: number | null; in_stock: boolean }
export interface Variant { id: number; color_id: number; size: string; sku: string; stock: number }

export interface ProductSummary {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  category: CategorySlug;
  type: string;
  price: number;
  compare_price: number | null;
  featured: boolean;
  colors: Color[];
  sizes: string[];
  in_stock: boolean;
  image: Media | null;
  media: Media[];
  has3d: boolean;
  /** أسماء المقاسات بلغة الواجهة (القيمة نفسها تبقى كما هي في الطلب) */
  size_labels?: Record<string, string>;
}

export interface ProductDetail extends ProductSummary {
  description: string;
  size_guide: string;
  model3d_url: string | null;
  variants: Variant[];
}

export interface ProductPage { items: ProductSummary[]; total: number; page: number; pages: number; limit: number }

export interface ListParams { category?: CategorySlug; q?: string; sort?: SortKey; featured?: boolean; page?: number; limit?: number }

export interface StoreSettings { name?: string; name_en?: string; tagline?: string; currency: string; currency_label?: string; minor_units?: number; fx?: import('../utils/currency').FxSettings }

export interface CartLine { variant_id: number; qty: number }
export interface QuoteLine {
  variant_id: number; qty: number; name?: string; color?: string; size?: string; size_label?: string; unit_price?: number; line_total?: number; image?: string; unavailable?: boolean; available?: number;
}
export interface Quote { lines: QuoteLine[]; subtotal: number; shipping: number; total: number; currency: string }

/** واجهة موحّدة يطبّقها الخادم الحقيقي والبيانات التجريبية معًا */
export interface CatalogApi {
  mode: 'live' | 'mock';
  settings(): Promise<StoreSettings>;
  categories(): Promise<Category[]>;
  products(params: ListParams): Promise<ProductPage>;
  product(slug: string): Promise<ProductDetail>;
  quote(items: CartLine[]): Promise<Quote>;
  imageUrl(path: string | null | undefined): string | number | null;
}
