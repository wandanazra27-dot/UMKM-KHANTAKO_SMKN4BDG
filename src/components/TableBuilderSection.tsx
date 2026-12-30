import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  Receipt,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { formatK, formatRupiah } from '../data/menuData';
import { ScrollReveal } from './ScrollReveal';
import { useCart, type CartItem } from '../context/CartContext';
import {
  ALL_MENU_BOX_CONFIGS,
  SAUCE_CATALOG,
  TOPPING_CATALOG,
  getMenuBoxConfig,
  getSlotCountForVariant,
  summarizeSlots,
  type BuilderToken,
} from './builder/builderConfig';
import { BoxCanvas, type DragPayload } from './builder/BoxCanvas';
import { BuilderAmbientLayer } from './builder/BuilderAmbientLayer';
import { DraggablePalette } from './builder/DraggablePalette';
import { MenuSelectorCarousel } from './builder/MenuSelectorCarousel';
import { MobileSideRail } from './builder/MobileSideRail';
import { OrderReceiptPanel } from './builder/OrderReceiptPanel';

export interface PlacedTopping {
  instanceId: string;
  toppingId: string;
  x: number; // % (0-100) relative to stage
  y: number; // % (0-100) relative to stage
}

interface BoxOrderDraft {
  id: string;
  orderNumber: number;
  menuId: string;
  variantId: string;
  slots: (BuilderToken | null)[];
  sauceIds: string[];
  toppingIds: string[];
  placedToppings: PlacedTopping[];
  isSaved: boolean;
}

function createEmptyDraft(orderNumber: number, menuId = 'takoyaki'): BoxOrderDraft {
  const config = getMenuBoxConfig(menuId);
  const defaultVariant = config.menu.variants[0];
  const slotCount = getSlotCountForVariant(menuId, defaultVariant);
  return {
    id: `box_order_${orderNumber}_${Date.now()}`,
    orderNumber,
    menuId: config.menu.id,
    variantId: defaultVariant.id,
    slots: Array<BuilderToken | null>(slotCount).fill(null),
    sauceIds: [],
    toppingIds: [],
    placedToppings: [],
    isSaved: false,
  };
}

function buildInitialSlotsForMenu(
  _menuId: string,
  _cfg: ReturnType<typeof getMenuBoxConfig>,
  slotCount: number
): (BuilderToken | null)[] {
  // Always start completely empty (0 pre-filled slots) for every menu
  return Array<BuilderToken | null>(slotCount).fill(null);
}

export const TableBuilderSection: React.FC = () => {
  const { items, totalItems, estimatedPrepMinutes, upsertBoxOrder, showToast, builderRequest } =
    useCart();

  // Multi-order draft state inside the mini-game builder
  const [drafts, setDrafts] = useState<BoxOrderDraft[]>(() => [createEmptyDraft(1, 'takoyaki')]);
  const [activeDraftId, setActiveDraftId] = useState<string>(() => drafts[0].id);
  const [nextOrderNumber, setNextOrderNumber] = useState<number>(2);
  const [selectedBrush, setSelectedBrush] = useState<DragPayload | null>(null);
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(0);
  const [resetVersion, setResetVersion] = useState<number>(0);
  const [mobileReceiptOpen, setMobileReceiptOpen] = useState<boolean>(false);

  const activeDraftIdRef = useRef<string>(activeDraftId);
  useEffect(() => {
    activeDraftIdRef.current = activeDraftId;
  }, [activeDraftId]);
  const lastHandledNonceRef = useRef<number>(0);

  const activeDraft = useMemo(
    () => drafts.find((d) => d.id === activeDraftId) ?? drafts[0],
    [drafts, activeDraftId]
  );

  const config = useMemo(() => getMenuBoxConfig(activeDraft.menuId), [activeDraft.menuId]);
  const activeVariant = useMemo(
    () =>
      config.menu.variants.find((v) => v.id === activeDraft.variantId) ?? config.menu.variants[0],
    [config, activeDraft.variantId]
  );

  const updateActiveDraft = (updater: (draft: BoxOrderDraft) => BoxOrderDraft) => {
    setDrafts((prev) =>
      prev.map((d) => (d.id === activeDraft.id ? { ...updater(d), isSaved: false } : d))
    );
  };

  // Switch Menu Tab (all menus start strictly plain: ZERO pre-applied sauce/topping!)
  const handleSelectMenuTab = (menuId: string) => {
    if (menuId === activeDraft.menuId) return;
    const nextCfg = getMenuBoxConfig(menuId);
    const nextVariant = nextCfg.menu.variants[0];
    const nextSlotCount = getSlotCountForVariant(nextCfg.menu.id, nextVariant);
    const nextSlots = buildInitialSlotsForMenu(nextCfg.menu.id, nextCfg, nextSlotCount);

    setSelectedBrush(null);
    setSelectedSlotIndex(
      nextCfg.menu.id === 'takoyaki' ||
        nextCfg.menu.id === 'bungeoppang' ||
        nextCfg.menu.id === 'dimsum'
        ? 0
        : null
    );
    updateActiveDraft((d) => ({
      ...d,
      menuId: nextCfg.menu.id,
      variantId: nextVariant.id,
      slots: nextSlots,
      sauceIds: [],
      toppingIds: [],
      placedToppings: [],
    }));
  };

  // Sync external "Rakit" clicks (Menu list, Search modal, Signature, Gallery, Reviews, SmartPick)
  useEffect(() => {
    if (!builderRequest) return;
    if (builderRequest.nonce === lastHandledNonceRef.current) return;
    lastHandledNonceRef.current = builderRequest.nonce;

    const nextCfg = getMenuBoxConfig(builderRequest.menuId);
    const nextVariant = nextCfg.menu.variants[0];
    const nextSlotCount = getSlotCountForVariant(nextCfg.menu.id, nextVariant);
    const nextSlots = buildInitialSlotsForMenu(nextCfg.menu.id, nextCfg, nextSlotCount);

    setSelectedBrush(null);
    setSelectedSlotIndex(
      nextCfg.menu.id === 'takoyaki' ||
        nextCfg.menu.id === 'bungeoppang' ||
        nextCfg.menu.id === 'dimsum'
        ? 0
        : null
    );

    const targetId = activeDraftIdRef.current;
    setDrafts((prev) =>
      prev.map((d) => {
        if (d.id !== targetId) return d;
        if (d.menuId === nextCfg.menu.id) return d;
        return {
          ...d,
          menuId: nextCfg.menu.id,
          variantId: nextVariant.id,
          slots: nextSlots,
          sauceIds: [],
          toppingIds: [],
          placedToppings: [],
          isSaved: false,
        };
      })
    );
  }, [builderRequest]);

  // Switch Box Size / Variant — SINGLE SOURCE OF TRUTH for main variant & price!
  const handleSelectVariant = (variantId: string) => {
    const variant = config.menu.variants.find((v) => v.id === variantId);
    if (!variant) return;
    const nextSlotCount = getSlotCountForVariant(config.menu.id, variant);
    if (selectedSlotIndex !== null && selectedSlotIndex >= nextSlotCount) {
      setSelectedSlotIndex(0);
    }
    updateActiveDraft((d) => {
      const resized = Array<BuilderToken | null>(nextSlotCount).fill(null);

      if (config.menu.id === 'dimsum') {
        const singleMap: Record<string, string> = {
          'dim-hisikatsu': 'hisitkau',
          'dim-kulit-tahu': 'kulit-tahu',
          'dim-ayam': 'siomay-ayam',
          'dim-nori': 'siomay-nori',
          'dim-seafood': 'siomay-seafood',
        };
        const targetFillingId = singleMap[variant.id];
        if (targetFillingId) {
          const match =
            config.fillings.find((f) => f.id === targetFillingId) ?? config.fillings[0];
          resized.fill(match);
        } else {
          const mixIds = ['siomay-ayam', 'kulit-tahu', 'siomay-seafood', 'siomay-nori'];
          for (let i = 0; i < nextSlotCount; i++) {
            const match = config.fillings.find((f) => f.id === mixIds[i % mixIds.length]);
            resized[i] = match ?? config.fillings[i % config.fillings.length] ?? null;
          }
        }
      } else {
        for (let i = 0; i < Math.min(d.slots.length, nextSlotCount); i++) {
          resized[i] = d.slots[i];
        }
      }

      return {
        ...d,
        variantId: variant.id,
        slots: resized,
      };
    });
  };

  // Drag-and-drop filling onto specific slot
  const handleDropFillingOnSlot = (slotIndex: number, tokenId: string) => {
    const token = config.fillings.find((f) => f.id === tokenId);
    if (!token) return;
    updateActiveDraft((d) => {
      const nextSlots = [...d.slots];
      nextSlots[slotIndex] = token;
      return { ...d, slots: nextSlots };
    });
  };

  // Tap/click fallback: for Takoyaki assign/replace the currently selected ball directly!
  const handleQuickPlaceFilling = (tokenId: string) => {
    const token = config.fillings.find((f) => f.id === tokenId);
    if (!token) return;

    if (
      (activeDraft.menuId === 'takoyaki' ||
        activeDraft.menuId === 'bungeoppang' ||
        activeDraft.menuId === 'dimsum') &&
      selectedSlotIndex !== null &&
      selectedSlotIndex < activeDraft.slots.length
    ) {
      const wasEmpty = activeDraft.slots[selectedSlotIndex] === null;
      const nextSlotsPreview = [...activeDraft.slots];
      nextSlotsPreview[selectedSlotIndex] = token;

      updateActiveDraft((d) => {
        const nextSlots = [...d.slots];
        nextSlots[selectedSlotIndex] = token;
        return { ...d, slots: nextSlots };
      });

      if (wasEmpty) {
        const nextEmpty = nextSlotsPreview.findIndex((s) => s === null);
        if (nextEmpty >= 0) {
          setSelectedSlotIndex(nextEmpty);
        }
      }
      return;
    }

    updateActiveDraft((d) => {
      const nextSlots = [...d.slots];
      const emptyIdx = nextSlots.findIndex((s) => s === null);
      if (emptyIdx >= 0) {
        nextSlots[emptyIdx] = token;
      } else {
        showToast('Semua slot penuh! Klik bola di box untuk mengganti isian.');
      }
      return { ...d, slots: nextSlots };
    });
  };

  const handleClearSlot = (slotIndex: number) => {
    updateActiveDraft((d) => {
      const nextSlots = [...d.slots];
      nextSlots[slotIndex] = null;
      return { ...d, slots: nextSlots };
    });
  };

  const handleToggleSauce = (sauceId: string, forceAdd = false) => {
    if (!config.sauces.some((s) => s.id === sauceId)) return;
    updateActiveDraft((d) => {
      // Toppoki uses strict single-select sauce mode (no stacking!)
      if (d.menuId === 'topokki') {
        const exists = d.sauceIds.includes(sauceId);
        if (forceAdd && exists) return d;
        return { ...d, sauceIds: exists ? [] : [sauceId] };
      }
      const exists = d.sauceIds.includes(sauceId);
      if (forceAdd && exists) return d;
      const sauceIds = exists
        ? d.sauceIds.filter((id) => id !== sauceId)
        : [...d.sauceIds, sauceId];
      return { ...d, sauceIds };
    });
  };

  const handleToggleTopping = (toppingId: string, forceAdd = false) => {
    if (!config.toppings.some((t) => t.id === toppingId)) return;
    updateActiveDraft((d) => {
      const exists = d.toppingIds.includes(toppingId);
      if (forceAdd && exists) return d;
      const toppingIds = exists
        ? d.toppingIds.filter((id) => id !== toppingId)
        : [...d.toppingIds, toppingId];
      const placedToppings = exists
        ? d.placedToppings.filter((p) => p.toppingId !== toppingId)
        : d.placedToppings;
      return { ...d, toppingIds, placedToppings };
    });
  };

  const handleAddPlacedTopping = (toppingId: string, x = 50, y = 48) => {
    if (!config.toppings.some((t) => t.id === toppingId)) return;
    const clampedX = Math.max(12, Math.min(88, x));
    const clampedY = Math.max(15, Math.min(85, y));
    const instanceId = `top_${toppingId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    updateActiveDraft((d) => {
      const nextPlaced = [...d.placedToppings, { instanceId, toppingId, x: clampedX, y: clampedY }];
      const nextToppingIds = Array.from(new Set(nextPlaced.map((p) => p.toppingId)));
      return {
        ...d,
        placedToppings: nextPlaced,
        toppingIds: nextToppingIds,
      };
    });
  };

  const handleMovePlacedTopping = (instanceId: string, x: number, y: number) => {
    const clampedX = Math.max(10, Math.min(90, x));
    const clampedY = Math.max(12, Math.min(88, y));
    updateActiveDraft((d) => ({
      ...d,
      placedToppings: d.placedToppings.map((p) =>
        p.instanceId === instanceId ? { ...p, x: clampedX, y: clampedY } : p
      ),
    }));
  };

  const handleRemovePlacedTopping = (instanceId: string) => {
    updateActiveDraft((d) => {
      const nextPlaced = d.placedToppings.filter((p) => p.instanceId !== instanceId);
      const nextToppingIds = Array.from(new Set(nextPlaced.map((p) => p.toppingId)));
      return {
        ...d,
        placedToppings: nextPlaced,
        toppingIds: nextToppingIds,
      };
    });
  };

  const handleAutoFillMix = () => {
    if (!config.supportsSlotFillings || config.fillings.length === 0) return;
    updateActiveDraft((d) => ({
      ...d,
      slots: d.slots.map((_, i) => config.fillings[i % config.fillings.length]),
      // Zero pre-applied sauce/topping even on Auto-Fill Mix — user drags sauces/toppings deliberately!
    }));
    showToast(`${config.menu.name} terisi mix polos! Tambahkan saus/topping sesuai selera.`);
  };

  const handleClearBox = () => {
    setSelectedSlotIndex(
      activeDraft.menuId === 'takoyaki' ||
        activeDraft.menuId === 'bungeoppang' ||
        activeDraft.menuId === 'dimsum'
        ? 0
        : null
    );
    setSelectedBrush(null);
    setResetVersion((v) => v + 1);
    updateActiveDraft((d) => ({
      ...d,
      slots: Array<BuilderToken | null>(d.slots.length).fill(null),
      sauceIds: [],
      toppingIds: [],
      placedToppings: [],
    }));
    showToast('Box di-reset! Semua isian, saus & topping dibersihkan.');
  };

  // Save current box draft snapshot into CartContext (Struk Jajan Live)
  const handleSaveOrder = () => {
    if (activeDraft.menuId === 'topokki' && activeDraft.sauceIds.length === 0) {
      showToast('Wajib pilih 1 saus Toppoki terlebih dahulu: Gochujang atau Creamy Cheese!');
      return;
    }
    const filledSlots = activeDraft.slots.filter((s): s is BuilderToken => s !== null);
    if (config.supportsSlotFillings && filledSlots.length === 0) {
      showToast('Isi minimal 1 slot dulu (drag badge atau klik "Isi Mix")!');
      return;
    }

    const slotLabels = config.supportsSlotFillings
      ? filledSlots.map((s) => s.label)
      : [activeVariant.label];
    const sauceLabels = activeDraft.sauceIds
      .map((id) => config.sauces.find((s) => s.id === id)?.label ?? SAUCE_CATALOG[id]?.label ?? id)
      .filter(Boolean);
    const toppingLabels = activeDraft.toppingIds
      .map((id) => config.toppings.find((t) => t.id === id)?.label ?? TOPPING_CATALOG[id]?.label ?? id)
      .filter(Boolean);
    const orderLabel = `Pesanan #${activeDraft.orderNumber}`;

    const summaryNoteParts = [`Isian: ${summarizeSlots(slotLabels)}`];
    if (sauceLabels.length > 0) summaryNoteParts.push(`Saus: ${sauceLabels.join(', ')}`);
    if (toppingLabels.length > 0) summaryNoteParts.push(`Topping: ${toppingLabels.join(', ')}`);

    upsertBoxOrder({
      key: activeDraft.id,
      menuId: config.menu.id,
      variantId: activeVariant.id,
      boxDetails: {
        orderLabel,
        boxSizeLabel: activeVariant.label,
        slots: slotLabels,
        sauces: sauceLabels,
        toppings: toppingLabels,
      },
      note: summaryNoteParts.join(' | '),
    });

    setDrafts((prev) =>
      prev.map((d) => (d.id === activeDraft.id ? { ...d, isSaved: true } : d))
    );
  };

  // Create a brand new order draft (Pesanan #2, #3, ...)
  const handleAddNewOrder = () => {
    const fresh = createEmptyDraft(nextOrderNumber, activeDraft.menuId);
    setDrafts((prev) => [...prev, fresh]);
    setActiveDraftId(fresh.id);
    setNextOrderNumber((n) => n + 1);
    setSelectedBrush(null);
    showToast(`Membuka Pesanan #${fresh.orderNumber} baru!`);
  };

  // Reload a saved box order from Struk Jajan Live back into the builder for editing
  const handleEditBoxOrder = (item: CartItem) => {
    if (!item.boxDetails) return;
    const existingDraft = drafts.find((d) => d.id === item.key);
    if (existingDraft) {
      setActiveDraftId(existingDraft.id);
      showToast(`Mengedit ${item.boxDetails.orderLabel}`);
      return;
    }

    // Reconstruct draft from persisted CartItem snapshot (e.g. after page reload)
    const cfg = getMenuBoxConfig(item.menuId);
    const variant = cfg.menu.variants.find((v) => v.id === item.variantId) ?? cfg.menu.variants[0];
    const slotCount = getSlotCountForVariant(cfg.menu.id, variant);
    const slots = Array<BuilderToken | null>(slotCount).fill(null);
    item.boxDetails.slots.forEach((label, idx) => {
      if (idx < slotCount) {
        slots[idx] = cfg.fillings.find((f) => f.label === label) ?? cfg.fillings[0] ?? null;
      }
    });
    const sauceIds = cfg.sauces
      .filter((s) => item.boxDetails?.sauces.includes(s.label))
      .map((s) => s.id);
    const toppingIds = cfg.toppings
      .filter((t) => item.boxDetails?.toppings.includes(t.label))
      .map((t) => t.id);
    const numMatch = item.boxDetails.orderLabel.match(/#(\d+)/);
    const orderNumber = numMatch ? parseInt(numMatch[1], 10) : nextOrderNumber;

    const restored: BoxOrderDraft = {
      id: item.key,
      orderNumber,
      menuId: cfg.menu.id,
      variantId: variant.id,
      slots,
      sauceIds,
      toppingIds,
      placedToppings:
        cfg.menu.id === 'takoyaki'
          ? toppingIds.map((toppingId, idx) => ({
              instanceId: `top_${toppingId}_restored_${idx}`,
              toppingId,
              x: 38 + (idx % 3) * 12,
              y: 42 + Math.floor(idx / 3) * 14,
            }))
          : [],
      isSaved: true,
    };
    setDrafts((prev) => [...prev, restored]);
    setActiveDraftId(restored.id);
    setNextOrderNumber((n) => Math.max(n, orderNumber + 1));
    showToast(`Mengedit ${item.boxDetails.orderLabel}`);
  };

  const filledCount = activeDraft.slots.filter(Boolean).length;
  const savedOrderCount = items.filter((i) => Boolean(i.boxDetails)).length;

  return (
    <section
      id="rakit-jajan"
      className="relative overflow-hidden bg-[#F6EFE2] pt-6 pb-8 sm:pt-12 sm:pb-12"
    >
      {/* Dynamic Per-Menu Ambient Background + Sakura & Maple Particles */}
      <BuilderAmbientLayer activeMenuId={config.menu.id} />

      {/* Subtle Feathered Japanese Wave Pattern (Seigaiha) */}
      <svg
        aria-hidden="true"
        style={{
          maskImage:
            'linear-gradient(180deg, transparent 0%, black 12%, black 85%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, black 12%, black 85%, transparent 100%)',
        }}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.055]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="traySeigaiha" width="64" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M0 32 A32 32 0 0 1 64 32 M10 32 A22 22 0 0 1 54 32 M20 32 A12 12 0 0 1 44 32"
              fill="none"
              stroke="#5A3921"
              strokeWidth="1.2"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#traySeigaiha)" />
      </svg>

      {/* Warm Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -left-24 h-80 w-80 rounded-full bg-[#EAA221]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-20 h-80 w-80 rounded-full bg-[#C92A2A]/12 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-4 flex flex-col items-start justify-between gap-2.5 sm:mb-6 sm:gap-4 md:flex-row md:items-end">
          <ScrollReveal direction="up" distance={44}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#161412] px-2.5 py-0.5 text-[9px] font-bold tracking-[0.14em] text-[#F7BE38] uppercase sm:gap-2 sm:px-3.5 sm:py-1 sm:text-[11px] sm:tracking-[0.2em]">
              <UtensilsCrossed className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              {config.menu.id === 'takoyaki'
                ? 'たこ焼きカウンター • JAPANESE STREET FOOD'
                : config.menu.id === 'okonomiyaki'
                  ? 'お好み焼きカウンター • JAPANESE STREET FOOD'
                  : config.menu.id === 'topokki'
                    ? '떡볶이 포차 • KOREAN STREET FOOD'
                    : config.menu.id === 'corndog'
                      ? '핫도그 카운터 • KOREAN STREET FOOD'
                      : config.menu.id === 'mac-n-cheese'
                        ? 'BAKED CERAMIC COUNTER • COMFORT BOWL'
                        : config.menu.id === 'bungeoppang'
                          ? '붕어빵 플레이트 • CERAMIC COUNTER'
                          : config.menu.id === 'dimsum'
                            ? 'BAMBOO STEAMER • ASIAN STREET FOOD'
                            : 'MINI-GAME BOX • DRAG & DROP'}
            </span>
            <h2 className="font-display mt-2 text-[22px] leading-[1.05] text-[#161412] uppercase sm:mt-2.5 sm:text-[2.15rem] md:text-[2.6rem] xl:mt-3 xl:text-6xl">
              {config.menu.id === 'takoyaki' ? (
                <>
                  RAKIT <span className="text-[#C92A2A]">TAKOYAKI</span> FAVORITMU
                </>
              ) : config.menu.id === 'okonomiyaki' ? (
                <>
                  RAKIT <span className="text-[#C92A2A]">OKONOMIYAKI</span> FAVORITMU
                </>
              ) : config.menu.id === 'topokki' ? (
                <>
                  RAKIT <span className="text-[#C92A2A]">TOPOKKI</span> FAVORITMU
                </>
              ) : config.menu.id === 'corndog' ? (
                <>
                  RAKIT <span className="text-[#C92A2A]">CORNDOG</span> FAVORITMU
                </>
              ) : config.menu.id === 'mac-n-cheese' ? (
                <>
                  RAKIT <span className="text-[#C92A2A]">MAC N CHEESE</span> FAVORITMU
                </>
              ) : config.menu.id === 'bungeoppang' ? (
                <>
                  RAKIT <span className="text-[#C92A2A]">BUNGEOPPANG</span> FAVORITMU
                </>
              ) : config.menu.id === 'dimsum' ? (
                <>
                  RAKIT <span className="text-[#C92A2A]">DIMSUM</span> FAVORITMU
                </>
              ) : (
                <>
                  RAKIT <span className="text-[#C92A2A]">NAMPAN</span> JAJANMU
                </>
              )}
            </h2>
            <p className="mt-1.5 hidden max-w-2xl text-sm text-[#161412]/70 sm:mt-2 sm:block sm:text-base">
              {config.menu.id === 'takoyaki'
                ? 'Ketuk tiap bola takoyaki lalu pilih isiannya (setiap bola punya tusukan badge sendiri!), siram saus favorit, dan tabur topping sesukamu.'
                : config.menu.id === 'okonomiyaki'
                  ? 'Pilih base Original atau Mozzarella Lumer, siram saus favorit di atas permukaan pancake, lalu lengkapi dengan Katsuobushi dan Nori.'
                  : config.menu.id === 'topokki'
                    ? 'Pilih base Original, Extra Odeng, atau Extra Odeng + Mozzarella, tentukan 1 jenis kuah/saus, lalu tabur wijen sangrai & daun bawang.'
                    : config.menu.id === 'corndog'
                      ? 'Pilih Corndog Full Moza atau Sosis Moza yang renyah di luar dan lumer di dalam, lalu siram saus & tabur topping sesuai seleramu.'
                      : config.menu.id === 'mac-n-cheese'
                        ? 'Pilih base Original atau Mozarella dalam mangkuk keramik hitam, lalu taburkan Parsley dan Chili Flakes sesuai seleramu.'
                        : config.menu.id === 'bungeoppang'
                          ? 'Pilih atau drag rasa Coklat, Keju, atau Redbean ke Slot #1 dan Slot #2 di atas plate keramik hitam matte. Bisa mix rasa!'
                          : config.menu.id === 'dimsum'
                            ? 'Pilih atau drag 4 varian dimsum favoritmu (Mix, Ayam, Kulit Tahu, Nori, Seafood, atau Hisikatsu) ke dalam kukusan bambu + saus & chilli oil!'
                            : 'Pilih tab menu, atur ukuran box, lalu drag badge isian, saus, & topping ke dalam box. Simpan beberapa box sekaligus dan kirim struk rapi langsung ke WhatsApp!'}
            </p>

            {/* Unified Step Progress Indicator (All 5 steps 100% visible & wrapped cleanly on HP!) */}
            <div className="mt-2 flex flex-wrap items-center gap-1 text-[9.5px] font-extrabold sm:mt-4 sm:gap-2 sm:text-xs">
              {[
                { label: '1. Pilih Menu', shortLabel: '1. Menu', done: true },
                { label: '2. Pilih Saus', shortLabel: '2. Saus', done: activeDraft.sauceIds.length > 0 },
                { label: '3. Tabur Topping', shortLabel: '3. Topping', done: activeDraft.toppingIds.length > 0 },
                { label: '4. Simpan Pesanan', shortLabel: '4. Simpan', done: activeDraft.isSaved },
                { label: '5. Tambah Pesanan / Cek Struk', shortLabel: '5. Struk', done: totalItems > 0 },
              ].map((step, idx, arr) => (
                <React.Fragment key={step.label}>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 tracking-wide whitespace-nowrap transition sm:gap-1.5 sm:px-3.5 sm:py-1.5 ${
                      step.done
                        ? 'bg-[#161412] text-[#F7BE38] shadow-md ring-1 ring-[#F7BE38]/35'
                        : 'bg-[#FFFDF9] text-[#161412]/75 shadow-sm ring-1 ring-[#5A3921]/20'
                    }`}
                  >
                    {step.done && <CheckCircle2 className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />}
                    <span className="sm:hidden">{step.shortLabel}</span>
                    <span className="hidden sm:inline">{step.label}</span>
                  </span>
                  {idx < arr.length - 1 && (
                    <span aria-hidden="true" className="text-[10px] font-bold text-[#C92A2A]/70 sm:text-xs">
                      →
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right" delay={0.1}>
            <div className="flex items-center gap-1.5 rounded-xl bg-[#FFFDF9] px-3 py-1.5 text-[10.5px] shadow-sm ring-1 ring-[#161412]/10 sm:gap-2 sm:rounded-2xl sm:px-4 sm:py-2 sm:text-xs">
              <Clock className="h-3.5 w-3.5 text-[#C92A2A] sm:h-4 sm:w-4" />
              <span className="font-semibold text-[#161412]/75">
                {totalItems} item di struk
                {estimatedPrepMinutes > 0 ? ` • ~${estimatedPrepMinutes} mnt` : ''}
              </span>
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* FULL-BLEED MENU CAROUSEL (Separate container outside builder card) */}
      <ScrollReveal direction="left" delay={0.1}>
        <MenuSelectorCarousel
          configs={ALL_MENU_BOX_CONFIGS}
          activeMenuId={config.menu.id}
          onSelectMenu={handleSelectMenuTab}
        />
      </ScrollReveal>

      <div className="relative z-10 mx-auto max-w-[1400px] px-2.5 sm:px-6 lg:px-8">
        {/* Box Size / Portion Selector + Multi-Order Draft Tabs (Clean 2-row layout on HP — zero clipping!) */}
        <ScrollReveal direction="up" delay={0.14} distance={34}>
        <div className="mb-3 rounded-2xl bg-[#FFFDF9]/90 px-3 py-2.5 shadow-sm ring-1 ring-[#161412]/10 sm:mb-4 sm:p-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
            {/* Row 1 (HP) / Left (Desktop): Variant / Box Size */}
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5 sm:flex-wrap sm:overflow-visible">
              <span className="font-mono-receipt mr-0.5 hidden text-[10px] font-bold tracking-wider text-[#161412]/60 uppercase sm:inline">
                Ukuran Box / Porsi:
              </span>
              {config.menu.variants.map((v) => {
                const isSel = v.id === activeVariant.id;
                const slotsCount = getSlotCountForVariant(config.menu.id, v);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleSelectVariant(v.id)}
                    className={`shrink-0 rounded-xl px-2.5 py-1 text-[10px] font-bold whitespace-nowrap transition sm:px-3 sm:py-1.5 sm:text-[11px] ${
                      isSel
                        ? 'bg-[#C92A2A] text-white shadow-sm'
                        : 'bg-[#F6EFE2] text-[#161412]/80 hover:bg-[#EAA221]/40'
                    }`}
                  >
                    {v.label}
                    {config.menu.id === 'takoyaki' ? (
                      <span className="hidden sm:inline"> ({slotsCount})</span>
                    ) : null}{' '}
                    • {formatK(v.price)}
                  </button>
                );
              })}
            </div>

            {/* Row 2 (HP) / Right (Desktop): Active Draft Switcher (Pesanan #1, #2, ...) */}
            <div className="flex items-center justify-between gap-2 border-t border-dashed border-[#161412]/12 pt-2 sm:shrink-0 sm:justify-start sm:border-t-0 sm:pt-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="flex shrink-0 items-center gap-1 font-mono-receipt text-[10px] font-bold text-[#161412]/65 uppercase">
                  <Layers className="h-3 w-3 text-[#C92A2A]" />
                  Box:
                </span>
                {drafts.map((d) => {
                  const isCur = d.id === activeDraft.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setActiveDraftId(d.id);
                        setSelectedBrush(null);
                      }}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 font-mono-receipt text-[10px] font-bold transition ${
                        isCur
                          ? 'bg-[#EAA221] text-[#161412] ring-2 ring-[#161412]'
                          : 'bg-[#F6EFE2] text-[#161412]/70 hover:bg-[#E9DEC9]'
                      }`}
                    >
                      <span>#{d.orderNumber}</span>
                      {d.isSaved && <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-700" />}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleAddNewOrder}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#161412]/20 bg-[#F6EFE2] px-2.5 py-1 font-mono-receipt text-[9.5px] font-extrabold text-[#161412] uppercase transition active:scale-95 sm:hidden"
              >
                <Plus className="h-2.5 w-2.5" />
                Box Baru
              </button>
            </div>
          </div>
        </div>
        </ScrollReveal>

        {/* 3-Column Interactive Counter (Side-by-Side Stage + Vertical Side-Rail Navbar on Mobile!) */}
        <ScrollReveal direction="rise" delay={0.12}>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-stretch lg:gap-5">
          {/* STAGE (+ Side Rail Navbar directly beside it on Mobile!) */}
          <div className="order-1 flex flex-col gap-2.5 lg:order-2 lg:col-span-5 lg:h-[760px] lg:gap-3">
            <div className="flex items-stretch gap-2 lg:min-h-0 lg:flex-1 lg:gap-0">
              <BoxCanvas
                key={`${activeDraft.id}_r${resetVersion}`}
                config={config}
                variantId={activeVariant.id}
                orderLabel={`Pesanan #${activeDraft.orderNumber}`}
                variantLabel={activeVariant.label}
                slots={activeDraft.slots}
                sauceIds={activeDraft.sauceIds}
                toppingIds={activeDraft.toppingIds}
                placedToppings={activeDraft.placedToppings}
                selectedSlotIndex={
                  config.menu.id === 'takoyaki' ||
                  config.menu.id === 'bungeoppang' ||
                  config.menu.id === 'dimsum'
                    ? selectedSlotIndex
                    : null
                }
                selectedBrush={selectedBrush}
                onClearBrush={() => setSelectedBrush(null)}
                onSelectSlot={(idx) => setSelectedSlotIndex(idx)}
                onDropFillingOnSlot={handleDropFillingOnSlot}
                onClearSlot={handleClearSlot}
                onToggleSauce={handleToggleSauce}
                onToggleTopping={handleToggleTopping}
                onAddPlacedTopping={handleAddPlacedTopping}
                onMovePlacedTopping={handleMovePlacedTopping}
                onRemovePlacedTopping={handleRemovePlacedTopping}
                onAutoFillMix={handleAutoFillMix}
                onClearBox={handleClearBox}
              />

              {/* VERTICAL SIDE-RAIL NAVBAR (Mobile < lg ONLY — sits right beside the box!) */}
              <MobileSideRail
                config={config}
                variantId={activeVariant.id}
                sauceIds={activeDraft.sauceIds}
                toppingIds={activeDraft.toppingIds}
                selectedSlotIndex={
                  config.menu.id === 'takoyaki' ||
                  config.menu.id === 'bungeoppang' ||
                  config.menu.id === 'dimsum'
                    ? selectedSlotIndex
                    : null
                }
                slotCount={activeDraft.slots.length}
                selectedBrush={selectedBrush}
                onSelectBrush={setSelectedBrush}
                onSelectVariant={handleSelectVariant}
                onQuickPlaceFilling={handleQuickPlaceFilling}
                onToggleSauce={handleToggleSauce}
                onToggleTopping={handleToggleTopping}
              />
            </div>

            {/* Multi-Order Action Bar (Single sleek horizontal row on Mobile + opens Receipt drawer!) */}
            <div className="shrink-0 rounded-2xl bg-[#FFFDF9] p-2.5 shadow-sm ring-1 ring-[#161412]/10 sm:p-3">
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 sm:gap-2">
                <button
                  type="button"
                  onClick={handleSaveOrder}
                  className="flex items-center justify-center gap-1 rounded-full bg-[#161412] px-2.5 py-2.5 text-[10.5px] font-extrabold text-[#F7BE38] shadow-md transition hover:bg-[#C92A2A] hover:text-white active:scale-95 sm:gap-1.5 sm:px-4 sm:text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="truncate">
                    {activeDraft.isSaved ? 'Update' : 'Simpan'} #{activeDraft.orderNumber}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleAddNewOrder}
                  className="flex items-center justify-center gap-1 rounded-full bg-[#EAA221] px-2.5 py-2.5 text-[10.5px] font-extrabold text-[#161412] shadow-sm transition hover:bg-[#161412] hover:text-[#F7BE38] active:scale-95 sm:gap-1.5 sm:px-4 sm:text-xs"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="sm:hidden">Box Baru</span>
                  <span className="hidden sm:inline">Tambah Pesanan Baru</span>
                </button>

                {/* Mobile-only Receipt Drawer Trigger */}
                <button
                  type="button"
                  onClick={() => setMobileReceiptOpen(true)}
                  className="flex items-center justify-center gap-1 rounded-full border-2 border-[#161412] bg-[#FFFDF9] px-2.5 py-2 text-[10.5px] font-extrabold text-[#161412] shadow-sm transition active:scale-95 lg:hidden"
                >
                  <Receipt className="h-3.5 w-3.5 shrink-0 text-[#C92A2A]" />
                  <span>Struk</span>
                  {totalItems > 0 && (
                    <span className="rounded-full bg-[#C92A2A] px-1.5 py-0.5 font-mono-receipt text-[9px] font-black leading-none text-white">
                      {totalItems}
                    </span>
                  )}
                </button>
              </div>

              <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] font-semibold text-[#161412]/65">
                <span>
                  Harga {config.supportsSlotFillings ? 'box' : 'porsi'}:{' '}
                  <strong className="text-[#C92A2A]">{formatRupiah(activeVariant.price)}</strong>{' '}
                  {config.supportsSlotFillings
                    ? `(${filledCount}/${activeDraft.slots.length})`
                    : `(${activeVariant.label})`}
                </span>
                <span>
                  {savedOrderCount > 0 ? `${savedOrderCount} rakitan disimpan` : `${totalItems} item di struk`}
                </span>
              </div>
            </div>
          </div>

          {/* DESKTOP PALETTE (lg+ ONLY — replaced by sleek MobileSideRail on mobile!) */}
          <div className="order-2 hidden flex-col lg:order-1 lg:col-span-4 lg:flex lg:h-[760px]">
            <DraggablePalette
              config={config}
              variantId={activeVariant.id}
              variantLabel={activeVariant.label}
              sauceIds={activeDraft.sauceIds}
              toppingIds={activeDraft.toppingIds}
              selectedSlotIndex={
                config.menu.id === 'takoyaki' ||
                config.menu.id === 'bungeoppang' ||
                config.menu.id === 'dimsum'
                  ? selectedSlotIndex
                  : null
              }
              slotCount={activeDraft.slots.length}
              selectedBrush={selectedBrush}
              onSelectBrush={setSelectedBrush}
              onSelectVariant={handleSelectVariant}
              onQuickPlaceFilling={handleQuickPlaceFilling}
              onToggleSauce={handleToggleSauce}
              onToggleTopping={handleToggleTopping}
              onDropFillingOnSlot={handleDropFillingOnSlot}
              onAddPlacedTopping={handleAddPlacedTopping}
            />
          </div>

          {/* DESKTOP RECEIPT (lg+ ONLY — opened via sleek drawer sheet on mobile!) */}
          <div className="order-3 hidden flex-col lg:order-3 lg:col-span-3 lg:flex lg:h-[760px]">
            <OrderReceiptPanel onEditBoxOrder={handleEditBoxOrder} />
          </div>
        </div>
        </ScrollReveal>
      </div>

      {/* MOBILE RECEIPT SLIDE-UP DRAWER (Zero extra vertical scroll on mobile!) */}
      <AnimatePresence>
        {mobileReceiptOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 backdrop-blur-xs lg:hidden"
            onClick={() => setMobileReceiptOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[86svh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-[#F6EFE2] p-3 pt-2 shadow-2xl"
            >
              <div className="mb-2 flex items-center justify-between px-2 pt-1">
                <span className="font-mono-receipt text-[11px] font-extrabold tracking-widest text-[#161412] uppercase">
                  Struk Nampan ({totalItems})
                </span>
                <button
                  type="button"
                  onClick={() => setMobileReceiptOpen(false)}
                  aria-label="Tutup struk"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#161412] text-[#F7BE38]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto pb-2">
                <OrderReceiptPanel
                  onEditBoxOrder={(item) => {
                    handleEditBoxOrder(item);
                    setMobileReceiptOpen(false);
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
