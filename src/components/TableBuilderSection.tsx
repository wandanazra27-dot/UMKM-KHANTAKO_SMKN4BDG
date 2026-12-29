import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  UtensilsCrossed,
} from 'lucide-react';
import { formatK, formatRupiah } from '../data/menuData';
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

export const TableBuilderSection: React.FC = () => {
  const { items, totalItems, estimatedPrepMinutes, upsertBoxOrder, showToast } = useCart();

  // Multi-order draft state inside the mini-game builder
  const [drafts, setDrafts] = useState<BoxOrderDraft[]>(() => [createEmptyDraft(1, 'takoyaki')]);
  const [activeDraftId, setActiveDraftId] = useState<string>(() => drafts[0].id);
  const [nextOrderNumber, setNextOrderNumber] = useState<number>(2);
  const [selectedBrush, setSelectedBrush] = useState<DragPayload | null>(null);
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(0);
  const [resetVersion, setResetVersion] = useState<number>(0);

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
    const nextSlotCount = getSlotCountForVariant(menuId, nextVariant);
    const nextSlots = Array<BuilderToken | null>(nextSlotCount).fill(null);

    if (menuId === 'dimsum') {
      const mixIds = ['siomay-ayam', 'kulit-tahu', 'siomay-seafood', 'siomay-nori'];
      for (let i = 0; i < nextSlotCount; i++) {
        const match = nextCfg.fillings.find((f) => f.id === mixIds[i % mixIds.length]);
        nextSlots[i] = match ?? nextCfg.fillings[i % nextCfg.fillings.length] ?? null;
      }
    } else if (menuId === 'bungeoppang') {
      nextSlots[0] = nextCfg.fillings.find((f) => f.id === 'coklat') ?? nextCfg.fillings[0] ?? null;
      if (nextSlotCount > 1) {
        nextSlots[1] = nextCfg.fillings.find((f) => f.id === 'redbean') ?? nextCfg.fillings[1] ?? null;
      }
    }

    setSelectedBrush(null);
    setSelectedSlotIndex(
      menuId === 'takoyaki' || menuId === 'bungeoppang' || menuId === 'dimsum' ? 0 : null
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
      className="relative overflow-hidden bg-gradient-to-b from-[#F6EFE2] via-[#F6EFE2] to-[#FFFDF9] pt-16 pb-14 sm:pt-22 sm:pb-18"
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
        <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#161412] px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] text-[#F7BE38] uppercase">
              <UtensilsCrossed className="h-3.5 w-3.5" />
              {config.menu.id === 'takoyaki'
                ? 'たこ焼きカウンター • JAPANESE STREET FOOD'
                : config.menu.id === 'okonomiyaki'
                  ? 'お好み焼きカウンター • JAPANESE STREET FOOD'
                  : config.menu.id === 'topokki'
                    ? '떡볶이 포차 • KOREAN STREET FOOD'
                    : config.menu.id === 'mac-n-cheese'
                      ? 'BAKED CERAMIC COUNTER • COMFORT BOWL'
                      : config.menu.id === 'bungeoppang'
                        ? '붕어빵 플레이트 • CERAMIC COUNTER'
                        : 'MINI-GAME BOX • DRAG & DROP'}
            </span>
            <h2 className="font-display mt-3 text-4xl leading-none text-[#161412] uppercase sm:text-6xl">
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
                  RAKIT <span className="text-[#C92A2A]">TOPPOKI</span> FAVORITMU
                </>
              ) : config.menu.id === 'mac-n-cheese' ? (
                <>
                  RAKIT <span className="text-[#C92A2A]">MAC N CHEESE</span> FAVORITMU
                </>
              ) : config.menu.id === 'bungeoppang' ? (
                <>
                  RAKIT <span className="text-[#C92A2A]">BUNGEOPPANG</span> FAVORITMU
                </>
              ) : (
                <>
                  RAKIT <span className="text-[#C92A2A]">NAMPAN</span> JAJANMU
                </>
              )}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#161412]/70 sm:text-base">
              {config.menu.id === 'takoyaki'
                ? 'Ketuk tiap bola takoyaki lalu pilih isiannya (setiap bola punya tusukan badge sendiri!), siram saus favorit, dan tabur topping sesukamu.'
                : config.menu.id === 'okonomiyaki'
                  ? 'Pilih base Original atau Mozzarella Lumer, siram saus favorit di atas permukaan pancake, lalu lengkapi dengan Katsuobushi dan Nori.'
                  : config.menu.id === 'topokki'
                    ? 'Pilih base Original, Extra Odeng, atau Extra Odeng + Mozzarella, tentukan 1 jenis kuah/saus, lalu tabur wijen sangrai & daun bawang.'
                    : config.menu.id === 'mac-n-cheese'
                      ? 'Pilih base Original atau Mozarella dalam mangkuk keramik hitam, lalu taburkan Parsley dan Chili Flakes sesuai seleramu.'
                      : config.menu.id === 'bungeoppang'
                        ? 'Pilih atau drag rasa Coklat, Keju, atau Redbean ke Slot #1 dan Slot #2 di atas plate keramik hitam matte. Bisa mix rasa!'
                        : 'Pilih tab menu, atur ukuran box, lalu drag badge isian, saus, & topping ke dalam box. Simpan beberapa box sekaligus dan kirim struk rapi langsung ke WhatsApp!'}
            </p>

            {/* Step Progress Indicator (Takoyaki Experience) */}
            {config.menu.id === 'takoyaki' && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-extrabold">
                {[
                  { label: '1. Isi Setiap Bola', done: filledCount > 0 },
                  { label: '2. Siram Saus', done: activeDraft.sauceIds.length > 0 },
                  { label: '3. Tabur Topping', done: activeDraft.toppingIds.length > 0 },
                  { label: '4. Simpan Pesanan', done: activeDraft.isSaved },
                ].map((step, idx, arr) => (
                  <React.Fragment key={step.label}>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 tracking-wide transition ${
                        step.done
                          ? 'bg-[#161412] text-[#F7BE38] shadow-md ring-1 ring-[#F7BE38]/35'
                          : 'bg-[#FFFDF9] text-[#161412]/75 shadow-sm ring-1 ring-[#5A3921]/20'
                      }`}
                    >
                      {step.done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                      {step.label}
                    </span>
                    {idx < arr.length - 1 && (
                      <span aria-hidden="true" className="text-xs font-bold text-[#C92A2A]/70">
                        →
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Step Progress Indicator (Okonomiyaki Experience) */}
            {config.menu.id === 'okonomiyaki' && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-extrabold">
                {[
                  { label: '1. Pilih Base', done: true },
                  { label: '2. Siram Saus', done: activeDraft.sauceIds.length > 0 },
                  {
                    label: '3. Katsuobushi',
                    done: activeDraft.toppingIds.includes('katsuobushi'),
                  },
                  {
                    label: '4. Nori',
                    done: activeDraft.toppingIds.includes('nori'),
                  },
                ].map((step, idx, arr) => (
                  <React.Fragment key={step.label}>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 tracking-wide transition ${
                        step.done
                          ? 'bg-[#161412] text-[#F7BE38] shadow-md ring-1 ring-[#F7BE38]/35'
                          : 'bg-[#FFFDF9] text-[#161412]/75 shadow-sm ring-1 ring-[#5A3921]/20'
                      }`}
                    >
                      {step.done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                      {step.label}
                    </span>
                    {idx < arr.length - 1 && (
                      <span aria-hidden="true" className="text-xs font-bold text-[#C92A2A]/70">
                        →
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
            {/* Step Progress Indicator (Toppoki Experience) */}
            {config.menu.id === 'topokki' && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-extrabold">
                {[
                  { label: '1. Pilih Base', done: true },
                  {
                    label:
                      activeDraft.sauceIds.length > 0
                        ? `2. ${config.sauces.find((s) => s.id === activeDraft.sauceIds[0])?.shortLabel ?? 'Saus'}`
                        : '2. Pilih Saus',
                    done: activeDraft.sauceIds.length > 0,
                  },
                  {
                    label: '3. Wijen / D. Bawang',
                    done: activeDraft.toppingIds.length > 0,
                  },
                ].map((step, idx, arr) => (
                  <React.Fragment key={step.label}>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 tracking-wide transition ${
                        step.done
                          ? 'bg-[#161412] text-[#F7BE38] shadow-md ring-1 ring-[#F7BE38]/35'
                          : 'bg-[#FFFDF9] text-[#161412]/75 shadow-sm ring-1 ring-[#5A3921]/20'
                      }`}
                    >
                      {step.done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                      {step.label}
                    </span>
                    {idx < arr.length - 1 && (
                      <span aria-hidden="true" className="text-xs font-bold text-[#C92A2A]/70">
                        →
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Step Progress Indicator (Mac n Cheese Experience) */}
            {config.menu.id === 'mac-n-cheese' && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-extrabold">
                {[
                  { label: '1. Pilih Base', done: true },
                  {
                    label: '2. Parsley',
                    done: activeDraft.toppingIds.includes('parsley'),
                  },
                  {
                    label: '3. Chili Flakes',
                    done: activeDraft.toppingIds.includes('chili-flakes'),
                  },
                ].map((step, idx, arr) => (
                  <React.Fragment key={step.label}>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 tracking-wide transition ${
                        step.done
                          ? 'bg-[#161412] text-[#F7BE38] shadow-md ring-1 ring-[#F7BE38]/35'
                          : 'bg-[#FFFDF9] text-[#161412]/75 shadow-sm ring-1 ring-[#5A3921]/20'
                      }`}
                    >
                      {step.done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                      {step.label}
                    </span>
                    {idx < arr.length - 1 && (
                      <span aria-hidden="true" className="text-xs font-bold text-[#C92A2A]/70">
                        →
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-[#FFFDF9] px-4 py-2 text-xs shadow-sm ring-1 ring-[#161412]/10">
            <Clock className="h-4 w-4 text-[#C92A2A]" />
            <span className="font-semibold text-[#161412]/75">
              {totalItems} item di struk
              {estimatedPrepMinutes > 0 ? ` • ~${estimatedPrepMinutes} mnt` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* FULL-BLEED MENU CAROUSEL (Separate container outside builder card) */}
      <MenuSelectorCarousel
        configs={ALL_MENU_BOX_CONFIGS}
        activeMenuId={config.menu.id}
        onSelectMenu={handleSelectMenuTab}
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Box Size / Portion Selector + Multi-Order Draft Tabs */}
        <div className="mb-4 flex flex-col gap-3 rounded-2xl bg-[#FFFDF9]/80 p-3 shadow-sm ring-1 ring-[#161412]/10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Variant / Box Size */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono-receipt mr-1 text-[10px] font-bold tracking-wider text-[#161412]/60 uppercase">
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
                    className={`rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                      isSel
                        ? 'bg-[#C92A2A] text-white shadow-sm'
                        : 'bg-[#F6EFE2] text-[#161412]/80 hover:bg-[#EAA221]/40'
                    }`}
                  >
                    {v.label}
                    {config.menu.id === 'takoyaki' ? ` (${slotsCount} slot)` : ''} •{' '}
                    {formatK(v.price)}
                  </button>
                );
              })}
            </div>

            {/* Active Draft Switcher (Pesanan #1, #2, ...) */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="flex items-center gap-1 font-mono-receipt text-[10px] font-bold text-[#161412]/60 uppercase">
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
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-receipt text-[10px] font-bold transition ${
                      isCur
                        ? 'bg-[#EAA221] text-[#161412] ring-2 ring-[#161412]'
                        : 'bg-[#F6EFE2] text-[#161412]/70 hover:bg-[#E9DEC9]'
                    }`}
                  >
                    #{d.orderNumber}
                    {d.isSaved && <CheckCircle2 className="h-3 w-3 text-emerald-700" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3-Column Interactive Street-Food Counter (All 3 Columns Locked Equal Height on Desktop!) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
          {/* STAGE (Center on Desktop, First/Top on Mobile) */}
          <div className="order-1 flex flex-col gap-3 lg:order-2 lg:col-span-5 lg:h-[760px]">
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

            {/* Multi-Order Action Bar */}
            <div className="grid shrink-0 grid-cols-1 gap-2 rounded-2xl bg-[#FFFDF9] p-3 shadow-sm ring-1 ring-[#161412]/10 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <button
                type="button"
                onClick={handleSaveOrder}
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#161412] px-4 py-2.5 text-xs font-extrabold text-[#F7BE38] shadow-md transition hover:bg-[#C92A2A] hover:text-white active:scale-95"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {activeDraft.isSaved ? 'Perbarui' : 'Selesai / Simpan'} #{activeDraft.orderNumber}
                </span>
              </button>

              <button
                type="button"
                onClick={handleAddNewOrder}
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#EAA221] px-4 py-2.5 text-xs font-extrabold text-[#161412] shadow-sm transition hover:bg-[#161412] hover:text-[#F7BE38] active:scale-95"
              >
                <Plus className="h-4 w-4 shrink-0" />
                Tambah Pesanan Baru
              </button>

              <div className="flex items-center justify-between px-1 text-[10px] font-semibold text-[#161412]/65 sm:col-span-2 lg:col-span-1 xl:col-span-2">
                <span>
                  Harga {config.supportsSlotFillings ? 'box' : 'porsi'}:{' '}
                  <strong className="text-[#C92A2A]">{formatRupiah(activeVariant.price)}</strong>{' '}
                  {config.supportsSlotFillings
                    ? `(${filledCount}/${activeDraft.slots.length} slot)`
                    : `(${activeVariant.label})`}
                </span>
                <span>{savedOrderCount} pesanan tersimpan di struk</span>
              </div>
            </div>
          </div>

          {/* PALETTE (Left on Desktop, Second on Mobile) */}
          <div className="order-2 flex flex-col lg:order-1 lg:col-span-4 lg:h-[760px]">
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

          {/* RECEIPT (Right on Desktop, Third on Mobile) */}
          <div className="order-3 flex flex-col lg:order-3 lg:col-span-3 lg:h-[760px]">
            <OrderReceiptPanel onEditBoxOrder={handleEditBoxOrder} />
          </div>
        </div>
      </div>
    </section>
  );
};
