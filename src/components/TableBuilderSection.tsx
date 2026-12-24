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
import { DraggablePalette } from './builder/DraggablePalette';
import { OrderReceiptPanel } from './builder/OrderReceiptPanel';

interface BoxOrderDraft {
  id: string;
  orderNumber: number;
  menuId: string;
  variantId: string;
  slots: (BuilderToken | null)[];
  sauceIds: string[];
  toppingIds: string[];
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
    updateActiveDraft((d) => ({
      ...d,
      menuId: nextCfg.menu.id,
      variantId: nextVariant.id,
      slots: nextSlots,
      sauceIds: [],
      toppingIds: [],
    }));
  };

  // Switch Box Size / Variant — SINGLE SOURCE OF TRUTH for main variant & price!
  const handleSelectVariant = (variantId: string) => {
    const variant = config.menu.variants.find((v) => v.id === variantId);
    if (!variant) return;
    const nextSlotCount = getSlotCountForVariant(config.menu.id, variant);
    updateActiveDraft((d) => {
      const resized = Array<BuilderToken | null>(nextSlotCount).fill(null);

      if (config.menu.id === 'dimsum') {
        if (variant.id === 'dim-kulit-tahu') {
          const kt = config.fillings.find((f) => f.id === 'kulit-tahu') ?? config.fillings[0];
          resized.fill(kt);
        } else if (variant.id === 'dim-seafood') {
          const sf = config.fillings.find((f) => f.id === 'siomay-seafood') ?? config.fillings[0];
          resized.fill(sf);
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

  // Tap/click fallback: place filling in next empty slot (or cycle from slot 0)
  const handleQuickPlaceFilling = (tokenId: string) => {
    const token = config.fillings.find((f) => f.id === tokenId);
    if (!token) return;
    updateActiveDraft((d) => {
      const nextSlots = [...d.slots];
      const emptyIdx = nextSlots.findIndex((s) => s === null);
      if (emptyIdx >= 0) {
        nextSlots[emptyIdx] = token;
      } else {
        // When all slots are full, keep brush selected and let user tap any slot to swap
        showToast('Semua slot penuh! Klik slot di box untuk mengganti isian.');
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
      return { ...d, toppingIds };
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
    updateActiveDraft((d) => ({
      ...d,
      slots: Array<BuilderToken | null>(d.slots.length).fill(null),
      sauceIds: [],
      toppingIds: [],
    }));
  };

  // Save current box draft snapshot into CartContext (Struk Jajan Live)
  const handleSaveOrder = () => {
    const filledSlots = activeDraft.slots.filter((s): s is BuilderToken => s !== null);
    if (config.supportsSlotFillings && filledSlots.length === 0) {
      showToast('Isi minimal 1 slot dulu (drag badge atau klik "Isi Mix")!');
      return;
    }

    const slotLabels = config.supportsSlotFillings
      ? filledSlots.map((s) => s.label)
      : [activeVariant.label];
    const sauceLabels = activeDraft.sauceIds
      .map((id) => SAUCE_CATALOG[id]?.label ?? id)
      .filter(Boolean);
    const toppingLabels = activeDraft.toppingIds
      .map((id) => TOPPING_CATALOG[id]?.label ?? id)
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
              MINI-GAME BOX • DRAG &amp; DROP
            </span>
            <h2 className="font-display mt-3 text-4xl leading-none text-[#161412] uppercase sm:text-6xl">
              RAKIT <span className="text-[#C92A2A]">NAMPAN</span> JAJANMU
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#161412]/70 sm:text-base">
              Pilih tab menu, atur ukuran box, lalu drag badge isian, saus, &amp; topping ke dalam
              box. Simpan beberapa box sekaligus dan kirim struk rapi langsung ke WhatsApp!
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-[#FFFDF9] px-4 py-2 text-xs shadow-sm ring-1 ring-[#161412]/10">
            <Clock className="h-4 w-4 text-[#C92A2A]" />
            <span className="font-semibold text-[#161412]/75">
              {totalItems} item di struk
              {estimatedPrepMinutes > 0 ? ` • ~${estimatedPrepMinutes} mnt` : ''}
            </span>
          </div>
        </div>

        {/* MENU TABS (All menus from src/data/menuData.ts) */}
        <div className="mb-4 flex flex-col gap-3 rounded-2xl bg-[#FFFDF9]/80 p-3 shadow-sm ring-1 ring-[#161412]/10">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {ALL_MENU_BOX_CONFIGS.map((cfg) => {
              const isActive = cfg.menu.id === config.menu.id;
              return (
                <button
                  key={cfg.menu.id}
                  type="button"
                  onClick={() => handleSelectMenuTab(cfg.menu.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    isActive
                      ? 'bg-[#161412] text-[#F7BE38] shadow-md'
                      : 'bg-[#F6EFE2] text-[#161412]/75 hover:bg-[#EAA221]/30 hover:text-[#161412]'
                  }`}
                >
                  <img
                    src={cfg.menu.image}
                    alt=""
                    className="h-4 w-4 rounded-full object-cover ring-1 ring-white/50"
                  />
                  {cfg.tabLabel}
                </button>
              );
            })}
          </div>

          {/* Box Size / Portion Selector + Multi-Order Draft Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#161412]/10 pt-2.5">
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

        {/* 3-Column Interactive Studio */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* LEFT: Open Kraft Box Drag-and-Drop Canvas + Save/New Order Bar */}
          <div className="space-y-3 lg:col-span-4">
            <BoxCanvas
              config={config}
              variantId={activeVariant.id}
              orderLabel={`Pesanan #${activeDraft.orderNumber}`}
              variantLabel={activeVariant.label}
              slots={activeDraft.slots}
              sauceIds={activeDraft.sauceIds}
              toppingIds={activeDraft.toppingIds}
              selectedBrush={selectedBrush}
              onDropFillingOnSlot={handleDropFillingOnSlot}
              onClearSlot={handleClearSlot}
              onToggleSauce={handleToggleSauce}
              onToggleTopping={handleToggleTopping}
              onAutoFillMix={handleAutoFillMix}
              onClearBox={handleClearBox}
            />

            {/* Multi-Order Action Bar */}
            <div className="grid grid-cols-1 gap-2 rounded-2xl bg-[#FFFDF9] p-3 shadow-sm ring-1 ring-[#161412]/10 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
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
                  Harga box: <strong className="text-[#C92A2A]">{formatRupiah(activeVariant.price)}</strong>{' '}
                  ({filledCount}/{activeDraft.slots.length} slot)
                </span>
                <span>{savedOrderCount} box tersimpan di struk</span>
              </div>
            </div>
          </div>

          {/* CENTER: Draggable Items, Sauces & Toppings Palette */}
          <div className="lg:col-span-4">
            <DraggablePalette
              config={config}
              variantLabel={activeVariant.label}
              sauceIds={activeDraft.sauceIds}
              toppingIds={activeDraft.toppingIds}
              selectedBrush={selectedBrush}
              onSelectBrush={setSelectedBrush}
              onQuickPlaceFilling={handleQuickPlaceFilling}
              onToggleSauce={handleToggleSauce}
              onToggleTopping={handleToggleTopping}
            />
          </div>

          {/* RIGHT: Live Paper Receipt (Struk Jajan Live) */}
          <div className="lg:col-span-4">
            <OrderReceiptPanel onEditBoxOrder={handleEditBoxOrder} />
          </div>
        </div>
      </div>
    </section>
  );
};
