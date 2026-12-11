// سلة محلية محفوظة على الجهاز (AsyncStorage). الأسعار لا تُخزَّن: تُحسب دائمًا من الخادم (/api/cart/quote).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export interface CartItem { variant_id: number; qty: number; slug: string; name: string }
export const CART_KEY = 'naseq_cart_v1';
export const MAX_QTY = 10;

export function addItem(items: CartItem[], item: Omit<CartItem, 'qty'>, qty = 1): CartItem[] {
  const found = items.find((i) => i.variant_id === item.variant_id);
  if (found) return items.map((i) => (i.variant_id === item.variant_id ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i));
  return [...items, { ...item, qty: Math.min(MAX_QTY, qty) }];
}
export function setQty(items: CartItem[], variantId: number, qty: number): CartItem[] {
  return items.map((i) => (i.variant_id === variantId ? { ...i, qty: Math.min(MAX_QTY, qty) } : i)).filter((i) => i.qty > 0);
}
export function parseCart(raw: string | null): CartItem[] {
  try {
    const v = JSON.parse(raw ?? '[]');
    return Array.isArray(v) ? v.filter((i) => Number.isInteger(i?.variant_id) && Number.isInteger(i?.qty) && i.qty > 0).map((i) => ({ variant_id: i.variant_id, qty: Math.min(MAX_QTY, i.qty), slug: String(i.slug ?? ''), name: String(i.name ?? '') })) : [];
  } catch { return []; }
}

interface CartCtx { items: CartItem[]; count: number; add: (item: Omit<CartItem, 'qty'>, qty?: number) => void; update: (variantId: number, qty: number) => void; clear: () => void }
const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { AsyncStorage.getItem(CART_KEY).then((r) => setItems(parseCart(r))).finally(() => setLoaded(true)); }, []);
  useEffect(() => { if (loaded) AsyncStorage.setItem(CART_KEY, JSON.stringify(items)).catch(() => {}); }, [items, loaded]);
  const add = useCallback((item: Omit<CartItem, 'qty'>, qty = 1) => setItems((cur) => addItem(cur, item, qty)), []);
  const update = useCallback((id: number, qty: number) => setItems((cur) => setQty(cur, id, qty)), []);
  const clear = useCallback(() => setItems([]), []);
  const value = useMemo(() => ({ items, count: items.reduce((s, i) => s + i.qty, 0), add, update, clear }), [items, add, update, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart خارج CartProvider');
  return c;
}
