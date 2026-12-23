import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Store,
  Tag,
  Trash2,
  Truck,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { MENU_ITEMS, PROMO_CODES, formatRupiah } from '../data/menuData';
import { useCart } from '../context/CartContext';
import { KhantakoLogo } from './KhantakoLogo';

const FILTER_TABS = [
  { id: 'semua', label: 'Semua Menu' },
  { id: 'jepang', label: 'Jepang' },
  { id: 'korea', label: 'Korea' },
  { id: 'dimsum', label: 'Dimsum' },
  { id: 'moza', label: 'Serba Moza' },
  { id: 'manis', label: 'Manis' },
];

// Coordinates around the circular wooden tray for up to 7 visual bowls
const TRAY_SLOTS = [
  { x: '50%', y: '50%', size: 'h-24 w-24 sm:h-28 sm:w-28' },
  { x: '24%', y: '28%', size: 'h-20 w-20 sm:h-24 sm:w-24' },
  { x: '76%', y: '28%', size: 'h-20 w-20 sm:h-24 sm:w-24' },
  { x: '22%', y: '70%', size: 'h-20 w-20 sm:h-24 sm:w-24' },
  { x: '78%', y: '70%', size: 'h-20 w-20 sm:h-24 sm:w-24' },
  { x: '50%', y: '18%', size: 'h-18 w-18 sm:h-22 sm:w-22' },
  { x: '50%', y: '82%', size: 'h-18 w-18 sm:h-22 sm:w-22' },
];

export const TableBuilderSection: React.FC = () => {
  const {
    items,
    totalItems,
    subtotal,
    discount,
    total,
    estimatedPrepMinutes,
    orderMode,
    setOrderMode,
    appliedPromo,
    promoError,
    applyPromoCode,
    removePromoCode,
    splitCount,
    setSplitCount,
    addItem,
    updateQty,
    removeItem,
    clearCart,
    setIsCheckoutOpen,
    activeCategoryFilter,
    setActiveCategoryFilter,
  } = useCart();

  // Track selected variant, filling, sauce note & search query
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [selectedFillings, setSelectedFillings] = useState<Record<string, string>>({});
  const [selectedNotes, setSelectedNotes] = useState<Record<string, string>>({});
  const [promoInput, setPromoInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((m) => {
      const matchCat =
        activeCategoryFilter === 'semua' ||
        m.categories.includes(
          activeCategoryFilter as 'jepang' | 'korea' | 'moza' | 'manis' | 'sharing' | 'dimsum'
        );
      if (!matchCat) return false;
      if (!q) return true;
      const haystack = [
        m.name,
        m.description,
        m.filling,
        m.sauce,
        ...(m.fillingOptions ?? []),
        ...m.variants.map((v) => `${v.label} ${v.price}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [activeCategoryFilter, searchQuery]);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    if (applyPromoCode(promoInput)) {
      setPromoInput('');
    }
  };

  const perPerson = splitCount > 1 ? Math.ceil(total / splitCount) : total;

  return (
    <section
      id="rakit-jajan"
      className="relative overflow-hidden bg-gradient-to-b from-[#F6EFE2] via-[#F6EFE2] to-[#FFFDF9] pt-16 pb-14 sm:pt-22 sm:pb-18"
    >
      {/* Subtle Feathered Japanese Wave Pattern (Seigaiha) so wide flanks are never plain */}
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

      {/* Warm Ambient Flank Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -left-24 h-80 w-80 rounded-full bg-[#EAA221]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-20 h-80 w-80 rounded-full bg-[#C92A2A]/12 blur-3xl"
      />

      {/* Editorial Vertical Japanese/Korean Street-Food Watermark Stamps on Outer Flanks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 hidden -translate-y-1/2 flex-col items-center gap-4 opacity-[0.14] 2xl:flex"
      >
        <span className="h-16 w-[1px] bg-[#C92A2A]" />
        <span className="font-mono-receipt text-xs font-extrabold tracking-[0.4em] text-[#5A3921] [writing-mode:vertical-rl]">
          いらっしゃいませ • RAKIT JAJAN
        </span>
        <span className="h-2.5 w-2.5 rotate-45 border border-[#C92A2A]" />
        <span className="h-16 w-[1px] bg-[#EAA221]" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 flex-col items-center gap-4 opacity-[0.14] 2xl:flex"
      >
        <span className="h-16 w-[1px] bg-[#EAA221]" />
        <span className="h-2.5 w-2.5 rotate-45 bg-[#C92A2A]" />
        <span className="font-mono-receipt text-xs font-extrabold tracking-[0.4em] text-[#5A3921] [writing-mode:vertical-rl]">
          たこ焼 • 떡볶이 • KHANTAKO
        </span>
        <span className="h-16 w-[1px] bg-[#C92A2A]" />
      </div>

      {/* Subtle Decorative Chopsticks & Stamp Accent Top-Right */}
      <svg
        aria-hidden="true"
        viewBox="0 0 180 120"
        className="pointer-events-none absolute top-8 right-10 hidden h-24 w-36 text-[#5A3921]/[0.08] lg:block"
      >
        <line x1="20" y1="95" x2="165" y2="20" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <line x1="30" y1="108" x2="170" y2="42" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <circle cx="52" cy="42" r="24" fill="none" stroke="#C92A2A" strokeWidth="2.5" strokeDasharray="5 4" />
      </svg>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#161412] px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] text-[#F7BE38] uppercase">
              <UtensilsCrossed className="h-3.5 w-3.5" />
              FITUR INTERAKTIF • ANTI ANTRE
            </span>
            <h2 className="font-display mt-3 text-4xl leading-none text-[#161412] uppercase sm:text-6xl">
              RAKIT <span className="text-[#C92A2A]">NAMPAN</span> JAJANMU
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#161412]/70 sm:text-base">
              Pilih menu &amp; varian di tengah, lihat visual nampan terisi otomatis, lalu kirim
              struk pesanan rapi langsung ke WhatsApp Khantako — tanpa salah catat, tanpa antre lama.
            </p>
          </div>

          {/* Quick Category Pills */}
          <div className="no-scrollbar flex max-w-full gap-1.5 overflow-x-auto pb-1">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveCategoryFilter(tab.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                  activeCategoryFilter === tab.id
                    ? 'bg-[#161412] text-[#F7BE38] shadow-md'
                    : 'bg-[#FFFDF9] text-[#161412]/75 ring-1 ring-[#161412]/10 hover:ring-[#EAA221]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3-Column Interactive Studio: Tray (Left) | Menu (Center) | Receipt (Right) — Balanced Height */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* COLUMN 1: OVERHEAD INTERACTIVE WOODEN TRAY */}
          <div className="flex flex-col justify-between rounded-3xl bg-[#161412] p-6 text-[#FFFDF9] shadow-2xl lg:sticky lg:top-24 lg:col-span-4 lg:h-[650px]">
            <div className="flex w-full items-center justify-between">
              <div>
                <p className="font-mono-receipt text-[10px] tracking-[0.22em] text-[#EAA221] uppercase">
                  LIVE VISUAL NAMPAN
                </p>
                <h3 className="font-display text-2xl tracking-wide">MEJA KHANTAKO</h3>
              </div>
              {items.length > 0 && (
                <button
                  onClick={clearCart}
                  className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-[#E9DEC9] transition hover:bg-[#C92A2A] hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>

            {/* Circular Overhead Wooden Platter */}
            <div className="relative mx-auto my-5 flex aspect-square w-full max-w-[300px] items-center justify-center">
              {/* Outer wooden rim */}
              <div
                className="relative h-full w-full rounded-full border-[10px] border-[#5C3D24] shadow-[inset_0_12px_30px_rgba(0,0,0,0.55),0_20px_40px_rgba(0,0,0,0.45)]"
                style={{
                  background:
                    'radial-gradient(circle at 35% 30%, #A97B4F 0%, #7C5532 58%, #4F341D 100%)',
                }}
              >
                {/* Decorative inner wood groove */}
                <div className="pointer-events-none absolute inset-4 rounded-full border border-[#F7BE38]/20" />
                <div className="pointer-events-none absolute inset-12 rounded-full border border-dashed border-[#FFFDF9]/15" />

                {/* Empty state */}
                {items.length === 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
                    <span className="font-display text-xl tracking-wider text-[#F6EFE2]/80">
                      NAMPAN MASIH KOSONG
                    </span>
                    <p className="mt-1 text-xs text-[#F6EFE2]/60">
                      Klik tombol <strong>+ Tambah</strong> di daftar menu untuk mulai merakit
                      jajanmu!
                    </p>
                  </div>
                )}

                {/* Dynamic food plates on the wooden tray */}
                <AnimatePresence>
                  {items.slice(0, TRAY_SLOTS.length).map((item, idx) => {
                    const slot = TRAY_SLOTS[idx];
                    return (
                      <motion.button
                        key={item.key}
                        type="button"
                        onClick={() => updateQty(item.key, -1)}
                        title={`Klik untuk kurangi ${item.name}`}
                        initial={{ scale: 0, rotate: -30, opacity: 0 }}
                        animate={{ scale: 1, rotate: 0, opacity: 1 }}
                        exit={{ scale: 0, rotate: 20, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                        style={{
                          left: slot.x,
                          top: slot.y,
                          transform: 'translate(-50%, -50%)',
                        }}
                        className={`group absolute -translate-x-1/2 -translate-y-1/2 ${slot.size}`}
                      >
                        <div className="relative h-full w-full overflow-hidden rounded-full border-4 border-[#FFFDF9] bg-[#E9DEC9] shadow-xl transition-transform group-hover:scale-105">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                          {/* Hover remove overlay */}
                          <div className="absolute inset-0 flex items-center justify-center bg-[#C92A2A]/80 opacity-0 transition-opacity group-hover:opacity-100">
                            <Minus className="h-6 w-6 text-white" />
                          </div>
                        </div>

                        {/* Qty Badge */}
                        <span className="font-mono-receipt absolute -top-1 -right-1 flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#EAA221] px-1.5 text-[11px] font-extrabold text-[#161412] shadow-md ring-2 ring-[#161412]">
                          ×{item.qty}
                        </span>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom tray status metrics */}
            <div className="grid w-full grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <div className="rounded-2xl bg-white/5 p-3">
                <span className="text-[10px] font-bold tracking-wider text-[#E9DEC9]/60 uppercase">
                  Total Porsi
                </span>
                <p className="font-display mt-0.5 text-2xl text-[#F7BE38]">{totalItems} ITEM</p>
              </div>
              <div className="rounded-2xl bg-white/5 p-3">
                <span className="flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#E9DEC9]/60 uppercase">
                  <Clock className="h-3 w-3 text-[#EAA221]" />
                  Estimasi Siap
                </span>
                <p className="font-display mt-0.5 text-2xl text-[#FFFDF9]">
                  {estimatedPrepMinutes > 0 ? `~${estimatedPrepMinutes} MNT` : '—'}
                </p>
              </div>
            </div>
          </div>

          {/* COLUMN 2: INTERACTIVE MENU PICKER (Bounded height so it aligns neatly with Tray & Receipt!) */}
          <div className="flex flex-col rounded-3xl bg-[#FFFDF9]/75 p-4 shadow-sm ring-1 ring-[#161412]/10 lg:col-span-4 lg:h-[650px]">
            <div className="mb-3 space-y-2 border-b border-[#161412]/10 px-1 pb-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-receipt text-[11px] font-bold tracking-widest text-[#161412]/70 uppercase">
                  DAFTAR MENU ({filteredMenu.length})
                </span>
                <span className="text-[11px] font-semibold text-[#C92A2A]">
                  Scroll untuk lihat semua ↓
                </span>
              </div>

              {/* Instant Menu Search Bar */}
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#161412]/45" />
                <input
                  id="menu-search-input"
                  name="menuSearch"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari menu / isian (mis. moza, gurita, dimsum)..."
                  className="w-full rounded-xl border border-[#161412]/12 bg-[#F6EFE2]/70 py-1.5 pr-8 pl-8 text-xs text-[#161412] placeholder:text-[#161412]/45 focus:border-[#EAA221] focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#161412]/45 hover:text-[#C92A2A]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="menu-scroll flex-1 space-y-3 overflow-y-auto pr-1.5">
            {filteredMenu.length === 0 && (
              <div className="py-10 text-center text-xs text-[#161412]/60">
                Menu &ldquo;{searchQuery}&rdquo; tidak ditemukan. Coba kata kunci lain!
              </div>
            )}
            {filteredMenu.map((menu) => {
              const activeVarId = selectedVariants[menu.id] ?? menu.variants[0].id;
              const activeVariant =
                menu.variants.find((v) => v.id === activeVarId) ?? menu.variants[0];
              const activeFilling =
                selectedFillings[menu.id] ?? menu.fillingOptions?.[0] ?? '';
              const activeNote = selectedNotes[menu.id] ?? '';
              const combinedNote = [
                activeFilling ? `Rasa: ${activeFilling}` : '',
                activeNote,
              ]
                .filter(Boolean)
                .join(' • ');

              return (
                <motion.div
                  layout
                  key={menu.id}
                  className="group rounded-2xl bg-[#FFFDF9] p-4 shadow-sm ring-1 ring-[#161412]/10 transition hover:shadow-md hover:ring-[#EAA221]"
                >
                  <div className="flex items-start gap-3.5">
                    {/* Circular Dish Thumbnail */}
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#E9DEC9] bg-[#E9DEC9] shadow-sm">
                      <img
                        src={menu.image}
                        alt={menu.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-display text-xl tracking-wide text-[#161412]">
                              {menu.name}
                            </h4>
                            {menu.isBestSeller && (
                              <span className="rounded-full bg-[#EAA221]/20 px-2 py-0.5 text-[9px] font-extrabold tracking-wider text-[#9A6300] uppercase">
                                FAVORIT
                              </span>
                            )}
                          </div>
                          <p className="line-clamp-1 text-xs text-[#161412]/60">
                            {menu.tastingNote}
                          </p>
                        </div>

                        <span className="font-mono-receipt shrink-0 text-sm font-extrabold text-[#C92A2A]">
                          {formatRupiah(activeVariant.price)}
                        </span>
                      </div>

                      {/* Variant Chips */}
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {menu.variants.map((v) => {
                          const isSelected = v.id === activeVariant.id;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() =>
                                setSelectedVariants((prev) => ({ ...prev, [menu.id]: v.id }))
                              }
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                                isSelected
                                  ? 'bg-[#161412] text-[#F7BE38]'
                                  : 'bg-[#F6EFE2] text-[#161412]/75 hover:bg-[#E9DEC9]'
                              }`}
                            >
                              {v.label} • {v.price / 1000}K
                            </button>
                          );
                        })}
                      </div>

                      {/* Filling / Flavor Pills (Takoyaki & Bungeoppang) */}
                      {menu.fillingOptions && menu.fillingOptions.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-1">
                          <span className="text-[10px] font-bold text-[#161412]/55 uppercase">
                            Rasa:
                          </span>
                          {menu.fillingOptions.map((fl) => {
                            const isPicked = fl === activeFilling;
                            return (
                              <button
                                key={fl}
                                type="button"
                                onClick={() =>
                                  setSelectedFillings((prev) => ({ ...prev, [menu.id]: fl }))
                                }
                                className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                                  isPicked
                                    ? 'bg-[#C92A2A] text-white'
                                    : 'bg-[#F6EFE2]/80 text-[#161412]/70 hover:bg-[#EAA221]/30'
                                }`}
                              >
                                {fl}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Optional Quick Note & Add Button Row */}
                      <div className="mt-3 flex items-center justify-between gap-2">
                        {menu.defaultNoteOptions ? (
                          <select
                            id={`note-${menu.id}`}
                            name={`note-${menu.id}`}
                            aria-label={`Catatan saus untuk ${menu.name}`}
                            value={activeNote}
                            onChange={(e) =>
                              setSelectedNotes((prev) => ({ ...prev, [menu.id]: e.target.value }))
                            }
                            className="max-w-[185px] truncate rounded-lg border border-[#161412]/15 bg-[#F6EFE2]/60 px-2 py-1.5 text-[11px] font-medium text-[#161412] focus:border-[#EAA221] focus:outline-none"
                          >
                            <option value="">Saus: Tomat + Mayo + Pedas</option>
                            {menu.defaultNoteOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span />
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            addItem(menu.id, activeVariant.id, 1, combinedNote || undefined)
                          }
                          className="flex shrink-0 items-center gap-1 rounded-full bg-[#EAA221] px-3.5 py-1.5 text-xs font-extrabold text-[#161412] shadow-sm transition hover:bg-[#161412] hover:text-[#F7BE38] active:scale-95"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Tambah
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
            </div>
          </div>

          {/* COLUMN 3: TACTILE LIVE PAPER RECEIPT (STRUK JAJAN) */}
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <div className="relative drop-shadow-[0_18px_35px_rgba(22,20,18,0.14)]">
              {/* Top zigzag paper edge */}
              <div className="receipt-edge-top h-3.5 w-full" />

              <div className="bg-[#FFFDF9] px-5 py-5 text-[#161412] sm:px-6">
                {/* Receipt Header */}
                <div className="border-b-2 border-dashed border-[#161412]/20 pb-4 text-center">
                  <div className="mx-auto mb-1 flex justify-center">
                    <KhantakoLogo className="h-14 w-auto" />
                  </div>
                  <p className="font-mono-receipt text-[10px] font-bold tracking-[0.26em] text-[#C92A2A] uppercase">
                    STRUK JAJAN LIVE
                  </p>
                  <p className="font-mono-receipt text-[11px] text-[#161412]/60">
                    @khantako_takoyaki • 0878-2105-3997
                  </p>

                  {/* Order Mode Toggle: Pick-up vs Delivery */}
                  <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#F6EFE2] p-1">
                    <button
                      type="button"
                      onClick={() => setOrderMode('pickup')}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition ${
                        orderMode === 'pickup'
                          ? 'bg-[#161412] text-[#F7BE38] shadow-sm'
                          : 'text-[#161412]/70 hover:text-[#161412]'
                      }`}
                    >
                      <Store className="h-3.5 w-3.5" />
                      Ambil di Lapak
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderMode('delivery')}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition ${
                        orderMode === 'delivery'
                          ? 'bg-[#161412] text-[#F7BE38] shadow-sm'
                          : 'text-[#161412]/70 hover:text-[#161412]'
                      }`}
                    >
                      <Truck className="h-3.5 w-3.5" />
                      Antar / Delivery
                    </button>
                  </div>
                </div>

                {/* Itemized List */}
                <div className="my-4 max-h-[240px] space-y-3 overflow-y-auto pr-1">
                  {items.length === 0 ? (
                    <p className="font-mono-receipt py-6 text-center text-xs text-[#161412]/50">
                      — Belum ada item di struk —
                    </p>
                  ) : (
                    items.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-start justify-between gap-2 border-b border-dotted border-[#161412]/15 pb-2.5 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-[#161412]">
                            {item.name}{' '}
                            <span className="font-normal text-[#161412]/65">
                              ({item.variantLabel})
                            </span>
                          </p>
                          {item.note && (
                            <p className="font-mono-receipt mt-0.5 text-[10px] text-[#C92A2A]">
                              * {item.note}
                            </p>
                          )}
                          <div className="mt-1.5 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateQty(item.key, -1)}
                              aria-label="Kurangi"
                              className="flex h-5 w-5 items-center justify-center rounded bg-[#F6EFE2] text-[#161412] hover:bg-[#EAA221]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="font-mono-receipt w-5 text-center font-bold">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.key, 1)}
                              aria-label="Tambah"
                              className="flex h-5 w-5 items-center justify-center rounded bg-[#F6EFE2] text-[#161412] hover:bg-[#EAA221]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              aria-label="Hapus item"
                              className="ml-1 text-[#161412]/40 hover:text-[#C92A2A]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <span className="font-mono-receipt shrink-0 font-bold">
                          {formatRupiah(item.price * item.qty)}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                {/* Promo Code Box */}
                <div className="border-t border-dashed border-[#161412]/20 pt-3">
                  {appliedPromo ? (
                    <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800 ring-1 ring-emerald-200">
                      <span className="flex items-center gap-1.5 font-bold">
                        <Tag className="h-3.5 w-3.5" />
                        {appliedPromo.code} (-{formatRupiah(discount)})
                      </span>
                      <button
                        type="button"
                        onClick={removePromoCode}
                        aria-label="Hapus promo"
                        className="rounded-full p-0.5 hover:bg-emerald-200"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <form onSubmit={handlePromoSubmit} className="flex gap-1.5">
                        <input
                          id="promo-code-input"
                          name="promoCode"
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="Kode promo (mis. KHAN10)"
                          className="font-mono-receipt w-full rounded-lg border border-[#161412]/15 bg-[#F6EFE2]/50 px-3 py-1.5 text-xs uppercase placeholder:normal-case focus:border-[#EAA221] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="shrink-0 rounded-lg bg-[#161412] px-3 py-1.5 text-[11px] font-bold text-[#F7BE38] hover:bg-[#C92A2A] hover:text-white"
                        >
                          Pakai
                        </button>
                      </form>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {PROMO_CODES.map((p) => (
                          <button
                            key={p.code}
                            type="button"
                            onClick={() => applyPromoCode(p.code)}
                            className="font-mono-receipt rounded bg-[#F6EFE2] px-1.5 py-0.5 text-[10px] font-semibold text-[#161412]/70 hover:bg-[#EAA221] hover:text-[#161412]"
                          >
                            {p.code}
                          </button>
                        ))}
                      </div>
                      {promoError && (
                        <p className="mt-1 text-[11px] font-medium text-[#C92A2A]">{promoError}</p>
                      )}
                    </>
                  )}
                </div>

                {/* Split Bill / Patungan Calculator (Inovasi UMKM!) */}
                {total > 0 && (
                  <div className="mt-3 rounded-xl bg-[#F6EFE2]/80 p-3">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#161412]">
                      <span className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-[#C92A2A]" />
                        Patungan / Split Bill
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setSplitCount(n)}
                            className={`font-mono-receipt h-6 w-6 rounded-md text-[11px] font-bold transition ${
                              splitCount === n
                                ? 'bg-[#161412] text-[#F7BE38]'
                                : 'bg-white text-[#161412]/70 hover:bg-[#EAA221]/40'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                    {splitCount > 1 && (
                      <p className="font-mono-receipt mt-1.5 text-right text-xs font-bold text-[#C92A2A]">
                        {formatRupiah(perPerson)} / orang
                      </p>
                    )}
                  </div>
                )}

                {/* Totals */}
                <div className="mt-4 space-y-1.5 border-t-2 border-dashed border-[#161412]/25 pt-3 text-xs">
                  <div className="flex justify-between text-[#161412]/70">
                    <span>Subtotal</span>
                    <span className="font-mono-receipt">{formatRupiah(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between font-semibold text-emerald-700">
                      <span>Diskon Promo</span>
                      <span className="font-mono-receipt">-{formatRupiah(discount)}</span>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between pt-1">
                    <span className="font-display text-xl tracking-wide">TOTAL BAYAR</span>
                    <span className="font-mono-receipt text-xl font-extrabold text-[#C92A2A]">
                      {formatRupiah(total)}
                    </span>
                  </div>
                </div>

                {/* Primary Checkout CTA */}
                <button
                  type="button"
                  disabled={items.length === 0}
                  onClick={() => setIsCheckoutOpen(true)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#EAA221] py-3.5 text-xs font-extrabold tracking-wider text-[#161412] uppercase shadow-lg transition hover:bg-[#161412] hover:text-[#F7BE38] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  LANJUT PESAN VIA WHATSAPP
                  <ArrowRight className="h-4 w-4" />
                </button>

                {/* Decorative Barcode Strip */}
                <div className="mt-5 flex flex-col items-center opacity-70">
                  <div className="flex h-8 w-full max-w-[220px] items-stretch justify-between gap-[2px]">
                    {[3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2, 4, 1, 2, 3].map(
                      (w, idx) => (
                        <span
                          key={idx}
                          className="bg-[#161412]"
                          style={{ width: `${w * 2}px` }}
                        />
                      )
                    )}
                  </div>
                  <span className="font-mono-receipt mt-1 text-[9px] tracking-[0.35em] text-[#161412]/60">
                    KHANTAKO-2026-ORDER
                  </span>
                </div>
              </div>

              {/* Bottom zigzag paper edge */}
              <div className="receipt-edge-bottom h-3.5 w-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
