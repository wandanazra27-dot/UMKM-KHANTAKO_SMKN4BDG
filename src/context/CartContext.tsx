import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MENU_ITEMS, PROMO_CODES, type ComboPackage, type PromoCode } from '../data/menuData';

export interface BoxOrderDetails {
  orderLabel: string;
  boxSizeLabel: string;
  slots: string[];
  sauces: string[];
  toppings: string[];
}

export interface CartItem {
  key: string;
  menuId: string;
  name: string;
  variantId: string;
  variantLabel: string;
  price: number;
  qty: number;
  image: string;
  prepMinutes: number;
  note?: string;
  isCombo?: boolean;
  boxDetails?: BoxOrderDetails;
}

export interface OrderHistoryEntry {
  orderCode: string;
  createdAt: string;
  branchName: string;
  orderMode: OrderMode;
  paymentMethod: PaymentMethod;
  total: number;
  items: CartItem[];
}

export type OrderMode = 'pickup' | 'delivery';
export type PaymentMethod = 'qris' | 'cash' | 'transfer';

export const KHANTAKO_BRANCHES = [
  { id: 'gading', name: 'Kab. Bandung (Gading Tutuka)', hours: '15.00 – 22.00 WIB' },
  { id: 'citylink', name: 'Festival Citylink (Jl. Peta 241)', hours: '10.00 – 22.00 WIB' },
  { id: 'podomoro', name: 'Cabang Podomoro, Kab. Bandung', hours: '15.00 – 22.00 WIB' },
] as const;

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  discount: number;
  total: number;
  estimatedPrepMinutes: number;
  orderMode: OrderMode;
  setOrderMode: (mode: OrderMode) => void;
  selectedBranchId: string;
  setSelectedBranchId: (id: string) => void;
  paymentMethod: PaymentMethod;
  setPaymentMethod: (pm: PaymentMethod) => void;
  appliedPromo: PromoCode | null;
  promoError: string | null;
  applyPromoCode: (rawCode: string) => boolean;
  removePromoCode: () => void;
  splitCount: number;
  setSplitCount: (n: number) => void;
  orderHistory: OrderHistoryEntry[];
  saveOrderToHistory: (orderCode: string) => void;
  reorderFromHistory: (entry: OrderHistoryEntry) => void;
  addItem: (menuId: string, variantId: string, qty?: number, note?: string) => void;
  upsertBoxOrder: (payload: {
    key: string;
    menuId: string;
    variantId: string;
    boxDetails: BoxOrderDetails;
    note?: string;
  }) => void;
  addCombo: (combo: ComboPackage) => void;
  updateQty: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isSmartPickOpen: boolean;
  setIsSmartPickOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  activeCategoryFilter: string;
  setActiveCategoryFilter: (cat: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = 'khantako_tray_v1';
const HISTORY_STORAGE_KEY = 'khantako_history_v1';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    const takoyaki = MENU_ITEMS[0];
    const variant = takoyaki.variants[1];
    return [
      {
        key: `${takoyaki.id}__${variant.id}`,
        menuId: takoyaki.id,
        name: takoyaki.name,
        variantId: variant.id,
        variantLabel: variant.label,
        price: variant.price,
        qty: 1,
        image: takoyaki.image,
        prepMinutes: takoyaki.prepMinutes,
      },
    ];
  });

  const [orderHistory, setOrderHistory] = useState<OrderHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [orderMode, setOrderMode] = useState<OrderMode>('pickup');
  const [selectedBranchId, setSelectedBranchId] = useState<string>(KHANTAKO_BRANCHES[0].id);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [splitCount, setSplitCount] = useState<number>(1);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSmartPickOpen, setIsSmartPickOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('semua');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(orderHistory));
    } catch {
      // ignore
    }
  }, [orderHistory]);

  const showToast = (msg: string) => setToastMessage(msg);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items]
  );

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const discount = useMemo(() => {
    if (!appliedPromo) return 0;
    if (subtotal < appliedPromo.minOrder) return 0;
    if (appliedPromo.type === 'percent') {
      return Math.round((subtotal * appliedPromo.value) / 100);
    }
    return Math.min(appliedPromo.value, subtotal);
  }, [appliedPromo, subtotal]);

  const total = Math.max(0, subtotal - discount);

  const estimatedPrepMinutes = useMemo(() => {
    if (items.length === 0) return 0;
    const base = Math.max(...items.map((i) => i.prepMinutes));
    const extra = Math.min(12, Math.floor(totalItems * 1.5));
    return base + extra;
  }, [items, totalItems]);

  const addItem = (menuId: string, variantId: string, qty = 1, note?: string) => {
    const menu = MENU_ITEMS.find((m) => m.id === menuId);
    if (!menu) return;
    const variant = menu.variants.find((v) => v.id === variantId) ?? menu.variants[0];
    const cleanNote = note?.trim() || undefined;
    const key = cleanNote ? `${menu.id}__${variant.id}__${cleanNote}` : `${menu.id}__${variant.id}`;

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + qty };
        return updated;
      }
      return [
        ...prev,
        {
          key,
          menuId: menu.id,
          name: menu.name,
          variantId: variant.id,
          variantLabel: variant.label,
          price: variant.price,
          qty,
          image: menu.image,
          prepMinutes: menu.prepMinutes,
          note: cleanNote,
        },
      ];
    });
    showToast(`${menu.name} (${variant.label}) masuk ke Nampan!`);
  };

  const upsertBoxOrder = (payload: {
    key: string;
    menuId: string;
    variantId: string;
    boxDetails: BoxOrderDetails;
    note?: string;
  }) => {
    const menu = MENU_ITEMS.find((m) => m.id === payload.menuId);
    if (!menu) return;
    const variant = menu.variants.find((v) => v.id === payload.variantId) ?? menu.variants[0];
    const cleanNote = payload.note?.trim() || undefined;

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.key === payload.key);
      const nextItem: CartItem = {
        key: payload.key,
        menuId: menu.id,
        name: menu.name,
        variantId: variant.id,
        variantLabel: variant.label,
        price: variant.price,
        qty: 1,
        image: menu.image,
        prepMinutes: menu.prepMinutes,
        note: cleanNote,
        boxDetails: payload.boxDetails,
      };
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...nextItem, qty: updated[idx].qty };
        return updated;
      }
      return [...prev, nextItem];
    });
    showToast(`${payload.boxDetails.orderLabel}: ${menu.name} (${variant.label}) tersimpan!`);
  };

  const addCombo = (combo: ComboPackage) => {
    const key = `combo__${combo.id}`;
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + 1 };
        return updated;
      }
      return [
        ...prev,
        {
          key,
          menuId: combo.id,
          name: combo.name,
          variantId: 'paket',
          variantLabel: 'Paket Hemat',
          price: combo.price,
          qty: 1,
          image: combo.image,
          prepMinutes: combo.prepMinutes,
          note: combo.tagline,
          isCombo: true,
        },
      ];
    });
    showToast(`Paket ${combo.name} berhasil ditambahkan!`);
  };

  const updateQty = (key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => {
    setItems([]);
    setAppliedPromo(null);
    setPromoError(null);
  };

  const applyPromoCode = (rawCode: string): boolean => {
    const code = rawCode.trim().toUpperCase();
    const found = PROMO_CODES.find((p) => p.code === code);
    if (!found) {
      setPromoError('Kode promo tidak ditemukan. Coba KHAN10 atau JAJANHEMAT.');
      return false;
    }
    if (subtotal < found.minOrder) {
      setPromoError(`Minimal belanja Rp ${found.minOrder.toLocaleString('id-ID')} untuk kode ini.`);
      return false;
    }
    setAppliedPromo(found);
    setPromoError(null);
    showToast(`Promo ${found.code} aktif!`);
    return true;
  };

  const removePromoCode = () => {
    setAppliedPromo(null);
    setPromoError(null);
  };

  const saveOrderToHistory = (orderCode: string) => {
    if (items.length === 0) return;
    const branch =
      KHANTAKO_BRANCHES.find((b) => b.id === selectedBranchId) ?? KHANTAKO_BRANCHES[0];
    const now = new Date();
    const entry: OrderHistoryEntry = {
      orderCode,
      createdAt: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
      branchName: branch.name,
      orderMode,
      paymentMethod,
      total,
      items: [...items],
    };
    setOrderHistory((prev) => [entry, ...prev.filter((e) => e.orderCode !== orderCode)].slice(0, 4));
  };

  const reorderFromHistory = (entry: OrderHistoryEntry) => {
    setItems(entry.items);
    setOrderMode(entry.orderMode);
    setPaymentMethod(entry.paymentMethod);
    showToast(`Pesanan ${entry.orderCode} dimuat kembali ke Nampan!`);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        discount,
        total,
        estimatedPrepMinutes,
        orderMode,
        setOrderMode,
        selectedBranchId,
        setSelectedBranchId,
        paymentMethod,
        setPaymentMethod,
        appliedPromo,
        promoError,
        applyPromoCode,
        removePromoCode,
        splitCount,
        setSplitCount,
        orderHistory,
        saveOrderToHistory,
        reorderFromHistory,
        addItem,
        upsertBoxOrder,
        addCombo,
        updateQty,
        removeItem,
        clearCart,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isSmartPickOpen,
        setIsSmartPickOpen,
        toastMessage,
        showToast,
        activeCategoryFilter,
        setActiveCategoryFilter,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
