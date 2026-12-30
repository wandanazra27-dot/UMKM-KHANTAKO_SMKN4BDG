import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Clock,
  MessageCircle,
  ExternalLink,
  Copy,
  Check,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  branches as defaultBranches,
  buildWhatsAppUrl,
  BRANCH_SELECT_EVENT,
  type Branch,
} from '../data/branches';
import { WHATSAPP_DISPLAY } from '../data/siteConfig';
import { useCart } from '../context/CartContext';
import { ScrollReveal } from './ScrollReveal';

const CART_TO_LOCATION_BRANCH: Record<string, string> = {
  gading: 'gading-tutuka',
  junti: 'gading-junti-asri',
  miko: 'miko-mall',
  podomoro: 'podomoro',
  citylink: 'festival-citylink',
};

const LOCATION_TO_CART_BRANCH: Record<string, string> = {
  'gading-tutuka': 'gading',
  'gading-junti-asri': 'junti',
  'miko-mall': 'miko',
  podomoro: 'podomoro',
  'festival-citylink': 'citylink',
};

export interface LocationsSectionProps {
  id?: string;
  branches?: Branch[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}

const EASE_CURVE = [0.22, 1, 0.36, 1] as const;
const EVENT_TAB_ID = 'event';

export default function LocationsSection({
  id = 'lokasi',
  branches = defaultBranches,
  eyebrow = 'Bandung, Jawa Barat • Outlet Resmi',
  title = 'LOKASI & CABANG KAMI',
  subtitle = 'Pilih cabang terdekat untuk melihat alamat lengkap, jam buka, chat WhatsApp pusat, atau arahkan rute di Google Maps.',
}: LocationsSectionProps) {
  const { selectedBranchId, setSelectedBranchId } = useCart();
  const permanentBranches = branches.filter((item) => item.type !== 'event');
  const activeEvents = branches.filter(
    (item) => item.type === 'event' && item.isActive === true
  );
  const hasActiveEvents = activeEvents.length > 0;

  const [activeId, setActiveId] = useState<string>(
    CART_TO_LOCATION_BRANCH[selectedBranchId] ??
      permanentBranches[0]?.id ??
      activeEvents[0]?.id ??
      ''
  );
  const [selectedEventId, setSelectedEventId] = useState<string>(
    activeEvents[0]?.id ?? ''
  );
  const [isMapLoaded, setIsMapLoaded] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileLocTab, setMobileLocTab] = useState<'info' | 'peta'>('info');
  const [canScrollTabsLeft, setCanScrollTabsLeft] = useState(false);
  const [canScrollTabsRight, setCanScrollTabsRight] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabScrollRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const isEventTabActive = hasActiveEvents && activeId === EVENT_TAB_ID;
  const activeEvent =
    activeEvents.find((item) => item.id === selectedEventId) ?? activeEvents[0];
  const activePermanentIndex = Math.max(
    0,
    permanentBranches.findIndex((item) => item.id === activeId)
  );
  const activeBranch = isEventTabActive
    ? activeEvent
    : (permanentBranches[activePermanentIndex] ?? permanentBranches[0] ?? activeEvent);

  const tabItems = [
    ...permanentBranches.map((branch) => ({
      id: branch.id,
      label: branch.shortName || branch.name,
    })),
    ...(hasActiveEvents ? [{ id: EVENT_TAB_ID, label: 'EVENT' }] : []),
  ];

  useEffect(() => {
    const selectIfKnown = (branchId: string | null) => {
      if (!branchId) return;
      if (branchId === EVENT_TAB_ID && hasActiveEvents) {
        setIsMapLoaded(false);
        setActiveId(EVENT_TAB_ID);
        return;
      }
      const matchedEvent = activeEvents.find((item) => item.id === branchId);
      if (matchedEvent) {
        setIsMapLoaded(false);
        setSelectedEventId(matchedEvent.id);
        setActiveId(EVENT_TAB_ID);
        return;
      }
      if (!permanentBranches.some((item) => item.id === branchId)) return;
      setIsMapLoaded(false);
      setActiveId(branchId);
    };

    const fromQuery = () => {
      const params = new URLSearchParams(window.location.search);
      selectIfKnown(params.get('cabang'));
    };

    const onCustom = (event: Event) => {
      selectIfKnown((event as CustomEvent<string>).detail);
    };

    fromQuery();
    window.addEventListener('popstate', fromQuery);
    window.addEventListener(BRANCH_SELECT_EVENT, onCustom);
    return () => {
      window.removeEventListener('popstate', fromQuery);
      window.removeEventListener(BRANCH_SELECT_EVENT, onCustom);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [branches]);

  // Sync when global branch changes from Navbar / Receipt / Event planner
  const [prevGlobalBranch, setPrevGlobalBranch] = useState(selectedBranchId);
  if (prevGlobalBranch !== selectedBranchId) {
    setPrevGlobalBranch(selectedBranchId);
    const mapped = CART_TO_LOCATION_BRANCH[selectedBranchId];
    if (mapped && mapped !== activeId && permanentBranches.some((item) => item.id === mapped)) {
      setActiveId(mapped);
      setIsMapLoaded(false);
    }
  }

  const activeTabIndex = activeBranch
    ? Math.max(
        0,
        tabItems.findIndex(
          (item) => item.id === (isEventTabActive ? EVENT_TAB_ID : activeBranch.id)
        )
      )
    : 0;

  useEffect(() => {
    const scroller = tabScrollRef.current;
    if (!scroller) return;
    const sync = () => {
      setCanScrollTabsLeft(scroller.scrollLeft > 4);
      setCanScrollTabsRight(
        scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 4
      );
    };
    sync();
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
    ro?.observe(scroller);
    window.addEventListener('resize', sync);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', sync);
    };
  }, [tabItems.length]);

  useEffect(() => {
    const scroller = tabScrollRef.current;
    const activeEl = tabRefs.current[activeTabIndex];
    if (!scroller || !activeEl) return;
    if (scroller.scrollWidth <= scroller.clientWidth + 2) return;
    const scrollerRect = scroller.getBoundingClientRect();
    const elRect = activeEl.getBoundingClientRect();
    const delta =
      elRect.left - scrollerRect.left - scrollerRect.width / 2 + elRect.width / 2;
    scroller.scrollBy({ left: delta, behavior: 'smooth' });
  }, [activeTabIndex]);

  if (!activeBranch) {
    return null;
  }

  const handleSelectBranch = (branchId: string) => {
    if (branchId === activeBranch.id) return;
    setIsMapLoaded(false);
    setActiveId(branchId);
    const cartBranchId = LOCATION_TO_CART_BRANCH[branchId];
    if (cartBranchId) {
      setSelectedBranchId(cartBranchId);
    }
  };

  const updateTabScrollHints = () => {
    const scroller = tabScrollRef.current;
    if (!scroller) return;
    setCanScrollTabsLeft(scroller.scrollLeft > 4);
    setCanScrollTabsRight(
      scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 4
    );
  };

  const scrollTabsBy = (delta: number) => {
    tabScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) {
      return;
    }

    event.preventDefault();
    let nextIndex = index;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabItems.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabItems.length) % tabItems.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabItems.length - 1;
    }

    const nextTab = tabItems[nextIndex];
    if (nextTab) {
      handleSelectBranch(nextTab.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const copyWithFallback = (value: string) => {
    const helper = document.createElement('textarea');
    helper.value = value;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.left = '-9999px';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(helper);
    if (!ok) {
      throw new Error('copy-failed');
    }
  };

  const handleCopyAddress = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(activeBranch.address);
        } catch {
          copyWithFallback(activeBranch.address);
        }
      } else {
        copyWithFallback(activeBranch.address);
      }
      setCopiedId(activeBranch.id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
      }, 2200);
    } catch {
      // Abaikan jika browser membatasi akses clipboard.
    }
  };

  const deliveryWaStatus = activeBranch.waDeliveryEnabled
    ? 'Aktif'
    : 'Menunggu Konfirmasi Cabang';

  const deliveryWaTemplate = [
    `Halo KHANTAKO! Saya mau pesan (DELIVERY WA):`,
    ``,
    `Cabang: ${activeBranch.name}`,
    `Status Delivery WA: ${deliveryWaStatus}`,
    `Metode: Delivery via WA (Bayar Offline)`,
    ``,
    `Rencana Pesanan:`,
    `- [Isi menu & jumlah, misal: 2x Takoyaki Mix]`,
    `Catatan: [Level pedas / saus / tanpa topping]`,
    ``,
    `Alamat / Patokan Antar:`,
    `[Isi alamat lengkap & patokan]`,
    `Pin Maps (opsional): [Link Google Maps]`,
    ``,
    `Mohon info stok, total ongkir, dan estimasi sampai ya. Terima kasih!`,
  ].join('\n');

  const whatsappUrl = buildWhatsAppUrl(
    isEventTabActive
      ? activeBranch.whatsappPrefill ||
          `Halo KHANTAKO! Saya ingin bertanya mengenai booth/event ${activeBranch.name}.`
      : deliveryWaTemplate
  );
  const isCopied = copiedId === activeBranch.id;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="relative overflow-hidden bg-gradient-to-b from-[#22100E] via-[#17120E] to-[#120E0B] py-7 text-soft-cream sm:py-11 md:py-13 xl:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 h-[420px] bg-[radial-gradient(ellipse_60%_46%_at_50%_50%,rgb(185_28_28/0.22),transparent_70%)]"
      />
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-10 lg:px-14">
        <p aria-hidden="true" className="kh-kanji-watermark">
          たこ焼
        </p>

        <motion.header
          initial={{ opacity: 0, y: 42, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 'some' }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto mb-4 max-w-[680px] text-center sm:mb-8 lg:mb-11"
        >
          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-espresso-leather bg-soft-charcoal px-3 py-1 text-[9.5px] font-bold tracking-[0.14em] text-linen-parchment uppercase shadow-[0_8px_24px_rgb(22_20_18/0.65)] sm:mb-4 sm:gap-2 sm:px-4 sm:py-1.5 sm:text-xs">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-gochujang-red"
            />
            <span>{eyebrow}</span>
          </div>

          <h2
            id={`${id}-heading`}
            className="font-display text-[22px] leading-[1.02] font-extrabold tracking-[0.03em] text-soft-cream uppercase drop-shadow-[0_4px_20px_rgb(22_20_18/0.65)] sm:text-[2.3rem] md:text-[2.9rem] xl:text-[4.1rem]"
          >
            {title}
          </h2>

          {subtitle && (
            <p className="mx-auto mt-1.5 max-w-[520px] text-[11px] leading-relaxed text-linen-parchment sm:mt-3.5 sm:text-sm lg:text-base">
              {subtitle}
            </p>
          )}
        </motion.header>

        <ScrollReveal direction="up" distance={38} delay={0.1} className="mb-3.5 flex flex-col items-center gap-1.5 sm:mb-7 lg:mb-10">
          <div className="relative flex max-w-full items-center overflow-hidden rounded-full border border-white/18 bg-[#181412]/60 shadow-[0_12px_30px_rgb(22_20_18/0.55),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl">
            {canScrollTabsLeft && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 rounded-l-full bg-gradient-to-r from-[#181412] via-[#181412]/90 via-45% to-transparent"
                />
                <button
                  type="button"
                  aria-label="Geser cabang ke kiri"
                  onClick={() => scrollTabsBy(-170)}
                  className="absolute left-1 z-20 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#1E1714]/95 text-[#F7BE38] shadow-md backdrop-blur-md transition hover:bg-[#2E2420] active:scale-95"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            <div
              ref={tabScrollRef}
              onScroll={updateTabScrollHints}
              role="tablist"
              aria-label="Pilih cabang KHANTAKO"
              className="flex max-w-full gap-1.5 overflow-x-auto scroll-smooth p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {tabItems.map((tab, index) => {
                const isActive =
                  tab.id === (isEventTabActive ? EVENT_TAB_ID : activeBranch.id);
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    type="button"
                    id={`tab-branch-${tab.id}`}
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`panel-branch-${activeBranch.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => handleSelectBranch(tab.id)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className={`relative shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-[10px] font-bold tracking-[0.05em] whitespace-nowrap uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber sm:px-5 sm:py-2.5 sm:text-[0.8125rem] ${
                      isActive
                        ? 'bg-mustard-gold text-charcoal-ink shadow-[0_6px_18px_rgb(234_162_33/0.24)] hover:bg-bright-amber'
                        : 'bg-transparent text-linen-parchment hover:bg-charcoal-ink hover:text-soft-cream'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {canScrollTabsRight && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 rounded-r-full bg-gradient-to-l from-[#181412] via-[#181412]/90 via-45% to-transparent"
                />
                <button
                  type="button"
                  aria-label="Geser cabang ke kanan"
                  onClick={() => scrollTabsBy(170)}
                  className="absolute right-1 z-20 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#1E1714]/95 text-[#F7BE38] shadow-md backdrop-blur-md transition hover:bg-[#2E2420] active:scale-95"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>

          {(canScrollTabsLeft || canScrollTabsRight) && (
            <div className="flex items-center gap-2 text-[9.5px] font-semibold tracking-[0.08em] text-linen-parchment/75 uppercase lg:hidden">
              <span className="inline-flex items-center gap-0.5 text-[#F7BE38]/90">
                <ChevronLeft className="h-3 w-3 animate-pulse" />
                <span>Geser cabang</span>
                <ChevronRight className="h-3 w-3 animate-pulse" />
              </span>
              <span aria-hidden="true" className="h-2.5 w-px bg-white/20" />
              <div className="flex items-center gap-1" aria-label="Posisi cabang aktif">
                {tabItems.map((tab, idx) => {
                  const isActive = idx === activeTabIndex;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-label={`Pilih ${tab.label}`}
                      onClick={() => handleSelectBranch(tab.id)}
                      className={`h-1.5 cursor-pointer rounded-full transition-all duration-200 ${
                        isActive
                          ? 'w-4 bg-[#F7BE38]'
                          : 'w-1.5 bg-white/30 hover:bg-white/55'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </ScrollReveal>

        {/* Mobile Info / Peta Glass Switcher (< lg) */}
        <div className="relative mx-auto mb-4 grid max-w-xs grid-cols-2 gap-1 overflow-hidden rounded-full border border-white/25 bg-[#181412]/45 p-1 shadow-[0_10px_28px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl backdrop-saturate-150 lg:hidden">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/[0.16] via-white/[0.04] to-transparent"
          />
          {(
            [
              { id: 'info', label: 'Info Cabang' },
              { id: 'peta', label: 'Peta Maps' },
            ] as const
          ).map((item) => {
            const isActive = mobileLocTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setMobileLocTab(item.id)}
                className={`relative z-10 cursor-pointer rounded-full py-1.5 text-[10.5px] font-extrabold tracking-wider uppercase transition-colors sm:py-2 sm:text-xs ${
                  isActive
                    ? 'text-[#F7BE38]'
                    : 'text-linen-parchment/80 hover:text-soft-cream'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="locMobileTabGlass"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="pointer-events-none absolute inset-0 -z-10 rounded-full border border-white/30 bg-white/18 shadow-[0_4px_14px_rgba(0,0,0,0.26),inset_0_1px_0_rgba(255,255,255,0.42)] backdrop-blur-md"
                  />
                )}
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          id={`panel-branch-${activeBranch.id}`}
          role="tabpanel"
          aria-labelledby={`tab-branch-${activeBranch.id}`}
          className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8"
        >
          <motion.article
            initial={{ opacity: 0, x: -28, y: 34, scale: 0.96 }}
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 'some' }}
            transition={{ duration: 0.75, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className={`h-full flex-col overflow-hidden rounded-2xl border border-[#EF4444]/25 bg-gradient-to-br from-[#3A1412]/75 via-[#1E1412]/90 to-[#140F0D] p-4 shadow-[0_18px_44px_rgb(22_20_18/0.65)] sm:p-5 lg:flex ${
              mobileLocTab === 'info' ? 'flex' : 'hidden'
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeBranch.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE_CURVE }}
                className="flex h-full flex-col"
              >
                <div className="border-b border-espresso-leather pb-3.5">
                  {(activeBranch.badge || activeBranch.waDeliveryEnabled) && (
                    <div className="mb-2.5 flex flex-wrap items-center gap-2">
                      {activeBranch.badge && (
                        <span className="inline-flex items-center rounded-full border border-espresso-leather bg-charcoal-ink px-3 py-0.5 text-[11px] font-bold tracking-[0.1em] text-mustard-gold uppercase">
                          {activeBranch.badge}
                        </span>
                      )}
                      {activeBranch.waDeliveryEnabled && (
                        <span className="inline-flex items-center rounded-full border border-mustard-gold/40 bg-mustard-gold/15 px-3 py-0.5 text-[11px] font-bold tracking-[0.06em] text-bright-amber uppercase">
                          WA DELIVERY
                        </span>
                      )}
                    </div>
                  )}

                  <h3 className="font-display text-lg leading-tight font-extrabold tracking-[0.02em] text-soft-cream uppercase sm:text-xl">
                    {activeBranch.name}
                  </h3>
                  {activeBranch.landmark && (
                    <p className="mt-1 text-xs leading-snug text-linen-parchment sm:text-sm">
                      {activeBranch.landmark}
                    </p>
                  )}
                  {isEventTabActive && activeEvents.length > 1 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {activeEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => {
                            setIsMapLoaded(false);
                            setSelectedEventId(ev.id);
                          }}
                          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold tracking-[0.06em] uppercase transition-colors duration-200 ${
                            ev.id === activeBranch.id
                              ? 'border-mustard-gold bg-mustard-gold text-charcoal-ink'
                              : 'border-espresso-leather bg-charcoal-ink text-linen-parchment hover:border-mustard-gold hover:text-soft-cream'
                          }`}
                        >
                          {ev.shortName || ev.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3.5 py-3.5">
                  {isEventTabActive && activeBranch.eventPeriod && (
                    <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-start gap-3.5">
                      <span
                        aria-hidden="true"
                        className="grid h-10 w-10 place-items-center rounded-xl border border-espresso-leather bg-charcoal-ink text-mustard-gold"
                      >
                        <Calendar className="h-[18px] w-[18px]" strokeWidth={2} />
                      </span>
                      <div className="min-w-0">
                        <span className="mb-1 block text-[10px] font-bold tracking-[0.14em] text-linen-parchment uppercase sm:text-[11px]">
                          Periode Event
                        </span>
                        <p className="text-xs leading-snug font-medium text-soft-cream sm:text-sm">
                          {activeBranch.eventPeriod}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className="grid h-10 w-10 place-items-center rounded-xl border border-espresso-leather bg-charcoal-ink text-mustard-gold"
                    >
                      <MapPin className="h-[18px] w-[18px]" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <span className="mb-1 block text-[10px] font-bold tracking-[0.14em] text-linen-parchment uppercase sm:text-[11px]">
                        {isEventTabActive ? 'Lokasi Venue' : 'Alamat Lengkap'}
                      </span>
                      <p className="text-xs leading-snug font-medium text-soft-cream sm:text-sm">
                        {activeBranch.address}
                      </p>
                      <button
                        type="button"
                        id={`copy-address-${activeBranch.id}`}
                        onClick={handleCopyAddress}
                        aria-label={`Salin alamat ${activeBranch.name}`}
                        className={`mt-2.5 inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-extrabold tracking-[0.08em] uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber ${
                          isCopied
                            ? 'border-fresh-emerald bg-fresh-emerald text-charcoal-ink'
                            : 'border-espresso-leather bg-charcoal-ink text-paper-white hover:border-mustard-gold hover:text-bright-amber'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" strokeWidth={2} />
                            <span>Salin Alamat</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className="grid h-10 w-10 place-items-center rounded-xl border border-espresso-leather bg-charcoal-ink text-mustard-gold"
                    >
                      <Clock className="h-[18px] w-[18px]" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <span className="mb-1 block text-[10px] font-bold tracking-[0.14em] text-linen-parchment uppercase sm:text-[11px]">
                        Jam Operasional
                      </span>
                      <p className="text-xs leading-snug font-medium text-soft-cream sm:text-sm">
                        {activeBranch.hours}
                      </p>
                      {activeBranch.hoursNote && (
                        <p className="mt-1 text-xs leading-snug font-semibold text-bright-amber">
                          {activeBranch.hoursNote}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className="grid h-10 w-10 place-items-center rounded-xl border border-espresso-leather bg-charcoal-ink text-mustard-gold"
                    >
                      <MessageCircle className="h-[18px] w-[18px]" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <span className="mb-1 block text-[10px] font-bold tracking-[0.14em] text-linen-parchment uppercase sm:text-[11px]">
                        WhatsApp Pusat
                      </span>
                      <p className="text-xs leading-snug font-bold tracking-[0.03em] text-paper-white sm:text-sm">
                        {WHATSAPP_DISPLAY}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-auto grid grid-cols-2 gap-2 border-t border-espresso-leather pt-3 sm:gap-2.5 sm:pt-4">
                  <a
                    id={`cta-wa-${activeBranch.id}`}
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-mustard-gold px-3 py-2 text-[10.5px] font-extrabold tracking-[0.04em] whitespace-nowrap text-charcoal-ink uppercase shadow-[0_8px_22px_rgb(234_162_33/0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-bright-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber sm:min-h-11 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-[13px]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" strokeWidth={2.3} />
                    <span>Chat WA</span>
                  </a>

                  <a
                    id={`cta-maps-${activeBranch.id}`}
                    href={activeBranch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-paper-white px-3 py-2 text-[10.5px] font-extrabold tracking-[0.04em] whitespace-nowrap text-charcoal-ink uppercase shadow-[0_8px_22px_rgb(22_20_18/0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-soft-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber sm:min-h-11 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-[13px]"
                  >
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" strokeWidth={2.2} />
                    <span>Google Maps</span>
                  </a>

                  {activeBranch.type !== 'event' && activeBranch.gofoodUrl && (
                    <a
                      id={`cta-gofood-${activeBranch.id}`}
                      href={activeBranch.gofoodUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="col-span-2 inline-flex min-h-9 items-center justify-center gap-2 rounded-full border border-espresso-leather bg-charcoal-ink px-4 py-2 text-[10.5px] font-extrabold tracking-[0.06em] whitespace-nowrap text-soft-cream uppercase transition-colors duration-200 hover:border-mustard-gold hover:text-bright-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber sm:min-h-11 sm:text-xs"
                    >
                      <img
                        src="/gofood.jfif"
                        alt=""
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0 rounded-full object-cover"
                      />
                      <span>GoFood</span>
                    </a>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.article>

          <motion.div
            initial={{ opacity: 0, x: 28, y: 42, scale: 0.96 }}
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 'some' }}
            transition={{ duration: 0.82, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className={`h-full min-h-[320px] flex-col overflow-hidden rounded-2xl border border-[#DC2626]/30 bg-soft-charcoal shadow-[0_18px_44px_rgb(22_20_18/0.65)] lg:flex ${
              mobileLocTab === 'peta' ? 'flex' : 'hidden'
            }`}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#DC2626]/30 bg-[#1E1210] px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full bg-gochujang-red"
                />
                <span className="truncate text-xs font-bold text-soft-cream sm:text-[0.82rem]">
                  Peta · {activeBranch.shortName}
                </span>
              </div>
              <span className="shrink-0 text-[0.68rem] font-bold tracking-[0.08em] text-linen-parchment uppercase">
                Google Maps
              </span>
            </div>

            <div className="relative min-h-[320px] flex-1 overflow-hidden bg-charcoal-ink">
              {!isMapLoaded && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-soft-charcoal p-6 text-linen-parchment"
                >
                  <span className="h-7 w-7 animate-spin rounded-full border-2 border-espresso-leather border-t-mustard-gold" />
                  <span className="text-xs font-medium sm:text-sm">
                    Memuat peta {activeBranch.shortName}...
                  </span>
                </div>
              )}

              <iframe
                key={activeBranch.embedUrl}
                title={`Peta lokasi ${activeBranch.name}`}
                src={activeBranch.embedUrl}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                onLoad={() => setIsMapLoaded(true)}
                className={`kh-map-frame ${isMapLoaded ? 'opacity-100' : 'opacity-0'}`}
              />
              <div aria-hidden="true" className="kh-map-veil" />
            </div>
          </motion.div>
        </div>
      </div>
      {/* Seamless bottom color bridge matching #120E0B start of Bridge 4 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-24 bg-gradient-to-b from-transparent to-[#120E0B]"
      />
    </section>
  );
}
