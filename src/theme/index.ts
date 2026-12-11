// هوية نَسَق — نفس متغيرات public/css/base.css في المتجر.
export const colors = {
  ivory: '#F4EFE7',
  paper: '#F8F5F0',
  charcoal: '#191918',
  sand: '#CAB39A',
  burgundy: '#69323E',
  olive: '#545B46',
  ink: '#191918',
  muted: '#6F6C67',
  line: '#DCD7D0',
  tint: '#E7DDD0',
  ok: '#3F6B4A',
  warn: '#9A6B1F',
  err: '#A33A3A',
  white: '#FFFFFF',
} as const;

// الخطوط تُحمَّل في App.tsx (Tajawal للعناوين، IBM Plex Sans Arabic للنص)
export const fonts = {
  head: 'Tajawal_800ExtraBold',
  headBold: 'Tajawal_700Bold',
  body: 'IBMPlexSansArabic_400Regular',
  bodyMedium: 'IBMPlexSansArabic_500Medium',
  bodyBold: 'IBMPlexSansArabic_600SemiBold',
} as const;

// أدوات التصميم نفسها في public/css/tokens.css: مقياس 4px، وحواف، وثلاثة مستويات ظل، وأسطح
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { xs: 8, sm: 12, md: 16, lg: 22, xl: 32, pill: 999 } as const;
export const surfaces = {
  base: colors.ivory, // خلفية الشاشة
  card: '#F9F6F1', // بطاقة (عاجي 62% + أبيض)
  raised: '#FCFBF8', // بطاقة مرفوعة
  sunken: '#E9E0D4', // إطار صورة
  inverse: colors.charcoal,
} as const;

export const type = {
  h1: { fontFamily: fonts.head, fontSize: 28, lineHeight: 38, color: colors.ink },
  h2: { fontFamily: fonts.head, fontSize: 21, lineHeight: 30, color: colors.ink },
  h3: { fontFamily: fonts.headBold, fontSize: 16, lineHeight: 24, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 24, color: colors.ink },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 20, color: colors.muted },
  label: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 20, color: colors.ink },
} as const;

// ثلاثة مستويات ظل ناعمة بلون دافئ (مثل --shadow-1/2/3 في الويب)
export const elevation = {
  1: { shadowColor: '#2D1E14', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  2: { shadowColor: '#2D1E14', shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 3 },
  3: { shadowColor: '#2D1E14', shadowOpacity: 0.16, shadowRadius: 32, shadowOffset: { width: 0, height: 16 }, elevation: 8 },
} as const;
export const shadow = elevation[2];
// منحنى ومدد الحركة (مطابقة لـ motion.css في الويب)
export const motion = { fast: 200, base: 350, slow: 600, easing: [0.22, 0.61, 0.36, 1] as const } as const;
