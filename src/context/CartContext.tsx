import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { MENU_ITEMS, type ComboPackage } from '../data/menuData';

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
  total: number;
  items: CartItem[];
}

export interface BuilderLaunchRequest {
  menuId: string;
  nonce: number;
}

export interface CartFlightEvent {
  id: number;
  image: string;
  label: string;
  startX: number;
  startY: number;
}

export type OrderMode = 'pickup' | 'delivery';

const BUILDER_MENU_ALIASES: Record<string, string> = {
  takoyaki: 'takoyaki',
  okonomiyaki: 'okonomiyaki',
  topokki: 'topokki',
  toppoki: 'topokki',
  corndog: 'corndog',
  'mac-n-cheese': 'mac-n-cheese',
  macncheese: 'mac-n-cheese',
  bungeoppang: 'bungeoppang',
  dimsum: 'dimsum',
};

function resolveBuilderMenuId(menuId?: string | null): string {
  if (!menuId) return 'takoyaki';
  const normalized = menuId.trim().toLowerCase();
  const aliased = BUILDER_MENU_ALIASES[normalized];
  if (aliased) return aliased;
  if (MENU_ITEMS.some((m) => m.id === normalized)) return normalized;
  return 'takoyaki';
}

export const KHANTAKO_BRANCHES = [
  {
    id: 'gading',
    name: 'Gading Tutuka (Soreang)',
    hours: '11.00 – 21.30 WIB',
    whatsappNumber: '6287821053997',
    whatsappDisplay: '0878-2105-3997',
    deliveryZones: [
      'Gading Tutuka & Cingcin',
      'Soreang & Sekitar Pemkab',
      'Katapang & Kopo Soreang',
      'Cangkuang / Banjaran',
    ],
  },
  {
    id: 'junti',
    name: 'Gading Junti Asri (Katapang)',
    hours: '10.00 – 21.00 WIB',
    whatsappNumber: '6287821053997',
    whatsappDisplay: '0878-2105-3997',
    deliveryZones: [
      'Gading Junti Asri & Sangkanhurip',
      'Katapang & Kopo Soreang',
      'Margahayu & Sayati',
      'Soreang Sekitar',
    ],
  },
  {
    id: 'miko',
    name: 'Miko Mall (Jl. Kopo Raya)',
    hours: '10.15 – 20.30 WIB',
    whatsappNumber: '6287821053997',
    whatsappDisplay: '0878-2105-3997',
    deliveryZones: [
      'Miko Mall & Kopo Permai',
      'Cirangrang & Babakan Ciparay',
      'Cibaduyut & Taman Kopo Indah',
      'Margahayu & Holis',
    ],
  },
  {
    id: 'podomoro',
    name: 'Cabang Podomoro (Bandung)',
    hours: '11.00 – 21.00 WIB',
    whatsappNumber: '6287821053997',
    whatsappDisplay: '0878-2105-3997',
    deliveryZones: [
      'Podomoro Park & Buahbatu',
      'Bojongsoang & Telkom Univ.',
      'Dayeuhkolot & Baleendah',
      'Margahayu & Ciwastra',
    ],
  },
  {
    id: 'citymall',
    name: 'Citymall Garut (Lantai 1)',
    hours: '10.00 – 22.00 WIB',
    whatsappNumber: '6287821053997',
    whatsappDisplay: '0878-2105-3997',
    deliveryZones: [
      'Citymall Garut & Jl. Sudirman',
      'Sucikaler & Karangpawitan',
      'Garut Kota & Tarogong',
      'Wanaraja & sekitarnya',
    ],
  },
] as const;

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  total: number;
  estimatedPrepMinutes: number;
  orderMode: OrderMode;
  setOrderMode: (mode: OrderMode) => void;
  selectedBranchId: string;
  setSelectedBranchId: (id: string) => void;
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
  isFaqChatOpen: boolean;
  setIsFaqChatOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  activeCategoryFilter: string;
  setActiveCategoryFilter: (cat: string) => void;
  builderRequest: BuilderLaunchRequest | null;
  openBuilderForMenu: (menuId?: string, options?: { scroll?: boolean }) => void;
  cartFlights: CartFlightEvent[];
  clearCartFlight: (id: number) => void;
  cartPulseTick: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const HISTORY_STORAGE_KEY = 'khantako_history_v1';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Always start fresh at 0 items every time someone opens the website
  const [items, setItems] = useState<CartItem[]>([]);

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
  const [splitCount, setSplitCount] = useState<number>(1);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSmartPickOpen, setIsSmartPickOpen] = useState(false);
  const [isFaqChatOpen, setIsFaqChatOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('semua');
  const [builderRequest, setBuilderRequest] = useState<BuilderLaunchRequest | null>(null);
  const [cartFlights, setCartFlights] = useState<CartFlightEvent[]>([]);
  const [cartPulseTick, setCartPulseTick] = useState<number>(0);

  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const flightIdRef = useRef<number>(1);

  // Track exact pointer position so every "add to Nampan" launches from the clicked button!
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('pointerdown', onPointerDown, { passive: true, capture: true });
    return () =>
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
  }, []);

  const triggerCartFlight = useCallback((image: string, label: string) => {
    const { x, y } = lastPointerRef.current;
    const startX = x > 0 ? x : window.innerWidth / 2;
    const startY = y > 0 ? y : window.innerHeight * 0.65;
    const id = flightIdRef.current++;

    setCartFlights((prev) => [...prev.slice(-4), { id, image, label, startX, startY }]);
    window.setTimeout(() => {
      setCartPulseTick((t) => t + 1);
    }, 520);
  }, []);

  const clearCartFlight = useCallback((id: number) => {
    setCartFlights((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const openBuilderForMenu = (menuId?: string, options?: { scroll?: boolean }) => {
    const resolvedId = resolveBuilderMenuId(menuId);
    setBuilderRequest((prev) => ({
      menuId: resolvedId,
      nonce: (prev?.nonce ?? 0) + 1,
    }));

    if (options?.scroll !== false) {
      const el = document.getElementById('rakit-jajan');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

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

  const total = subtotal;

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
    triggerCartFlight(menu.image, menu.name);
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
    triggerCartFlight(menu.image, menu.name);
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
    triggerCartFlight(combo.image, combo.name);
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
      total,
      items: [...items],
    };
    setOrderHistory((prev) => [entry, ...prev.filter((e) => e.orderCode !== orderCode)].slice(0, 4));
  };

  const reorderFromHistory = (entry: OrderHistoryEntry) => {
    setItems(entry.items);
    setOrderMode(entry.orderMode);
    showToast(`Pesanan ${entry.orderCode} dimuat kembali ke Nampan!`);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        total,
        estimatedPrepMinutes,
        orderMode,
        setOrderMode,
        selectedBranchId,
        setSelectedBranchId,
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
        isFaqChatOpen,
        setIsFaqChatOpen,
        toastMessage,
        showToast,
        activeCategoryFilter,
        setActiveCategoryFilter,
        builderRequest,
        openBuilderForMenu,
        cartFlights,
        clearCartFlight,
        cartPulseTick,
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
