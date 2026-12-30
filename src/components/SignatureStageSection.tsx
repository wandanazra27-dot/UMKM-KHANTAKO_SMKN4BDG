import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Clock,
  Droplets,
  Flame,
  Layers,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import { MENU_ITEMS, formatK, formatRupiah } from '../data/menuData';
import { useCart } from '../context/CartContext';
import { KhantakoLogo } from './KhantakoLogo';
import { HeroOrnaments } from './HeroOrnaments';

interface SignatureStageSectionProps {
  externalDishIndex?: number | null;
}

const FLAVOR_KEYS = [
  { key: 'gurih' as const, label: 'Gurih' },
  { key: 'lumer' as const, label: 'Lumer' },
  { key: 'pedas' as const, label: 'Pedas' },
  { key: 'renyah' as const, label: 'Renyah' },
];

export const SignatureStageSection: React.FC<SignatureStageSectionProps> = ({
  externalDishIndex,
}) => {
  const stageRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const manualModeRef = useRef(false);

  // Desktop (>=1024px): auto-zoom state | Mobile/iPad Portrait (<1024px): manual scroll state
  const [isZoomedDesktop, setIsZoomedDesktop] = useState(false);
  const [isZoomedMobile, setIsZoomedMobile] = useState(false);
  const [isAutoCyclingZoomed, setIsAutoCyclingZoomed] = useState(true);

  const [activeIndex, setActiveIndex] = useState(0);
  const [inspectedDishId, setInspectedDishId] = useState<string | null>(null);
  const [burstTick, setBurstTick] = useState(0);

  const isStageInView = useInView(stageRef, { once: false, amount: 0.35 });
  const isStageOut = !useInView(stageRef, { once: false, amount: 0.05 });

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );
  const [isTablet, setIsTablet] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 640px) and (max-width: 1023px)').matches
      : false
  );
  useEffect(() => {
    // Side-by-side Auto-Zoom at >= 1024px (iPad Landscape & Laptop); Manual Scroll Parallax on HP & iPad Portrait (< 1024px)
    const mqDesktop = window.matchMedia('(min-width: 1024px)');
    const mqTablet = window.matchMedia('(min-width: 640px) and (max-width: 1023px)');
    const update = () => {
      setIsDesktop(mqDesktop.matches);
      setIsTablet(mqTablet.matches);
    };
    update();
    mqDesktop.addEventListener('change', update);
    mqTablet.addEventListener('change', update);
    return () => {
      mqDesktop.removeEventListener('change', update);
      mqTablet.removeEventListener('change', update);
    };
  }, []);

  const isZoomed = isDesktop ? isZoomedDesktop : isZoomedMobile;

  // GPU-only MotionValues for silky 60fps rotation (ZERO React re-renders per frame!)
  const rawRotation = useMotionValue(0);
  const smoothRotation = useSpring(rawRotation, {
    stiffness: 36,
    damping: 19,
    mass: 0.72,
    restDelta: 0.01,
  });
  const counterRotation = useTransform(smoothRotation, (r) => -r);

  // MOBILE & IPAD-PORTRAIT: Manual Scroll Parallax runway (168vh sticky)
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 52,
    damping: 24,
    mass: 0.45,
    restDelta: 0.0005,
  });

  useMotionValueEvent(smoothScroll, 'change', (latest) => {
    if (isDesktop) return;
    const zoomed = latest >= 0.42;
    setIsZoomedMobile((prev) => (prev === zoomed ? prev : zoomed));
  });

  const mobileTableScale = useTransform(
    smoothScroll,
    [0, 0.12, 0.62, 1],
    [1, 1, isTablet ? 1.08 : 1.05, isTablet ? 1.08 : 1.05]
  );
  const mobileTableY = useTransform(
    smoothScroll,
    [0, 0.12, 0.62, 1],
    ['0vh', '0vh', isTablet ? '-19vh' : '-21vh', isTablet ? '-19vh' : '-21vh']
  );
  const mobileHeaderOpacity = useTransform(smoothScroll, [0, 0.22], [1, 0]);
  const mobileCardOpacity = useTransform(smoothScroll, [0, 0.4, 0.64], [0, 0, 1]);
  const mobileCardY = useTransform(smoothScroll, [0.4, 0.64], [28, 0]);
  const mobileLogoOpacity = useTransform(smoothScroll, [0, 0.16, 0.36], [1, 1, 0]);

  // DESKTOP (>=1024px) OPSI 2: Showcase full spinning round table for ~2.4s, then glide cinematically to the side!
  useEffect(() => {
    if (!isDesktop) return;
    if (isStageOut) {
      if (!manualModeRef.current) {
        const resetTimer = window.setTimeout(() => {
          setIsZoomedDesktop(false);
          setInspectedDishId(null);
        }, 350);
        return () => window.clearTimeout(resetTimer);
      }
      return;
    }

    if (!isStageInView || manualModeRef.current || isZoomedDesktop) return;

    const autoZoomTimer = window.setTimeout(() => {
      setIsZoomedDesktop(true);
    }, 2400);

    return () => window.clearTimeout(autoZoomTimer);
  }, [isDesktop, isStageInView, isStageOut, isZoomedDesktop]);

  const stepAngle = 360 / MENU_ITEMS.length;
  // Desktop: dish faces left card (~10 o'clock). Mobile: dish faces bottom card (6 o'clock)!
  const targetSlotOffset = isDesktop ? -65 : 180;

  useAnimationFrame((_, delta) => {
    if (!isZoomed) {
      const clampedDt = Math.min(delta, 50) / 1000;
      rawRotation.set(rawRotation.get() + 12 * clampedDt);
    }
  });

  useEffect(() => {
    if (!isZoomed) return;
    const desired = targetSlotOffset - activeIndex * stepAngle;
    const current = rawRotation.get();
    let diff = (((desired - current) % 360) + 540) % 360 - 180;
    if (Math.abs(diff) < 0.01) diff = 0;
    rawRotation.set(current + diff);
  }, [isZoomed, activeIndex, stepAngle, targetSlotOffset, rawRotation]);

  useEffect(() => {
    if (!isZoomed || !isAutoCyclingZoomed) return;
    const delayMs = inspectedDishId ? 7000 : 4500;
    const timer = window.setTimeout(() => {
      setInspectedDishId(null);
      setActiveIndex((prev) => (prev + 1) % MENU_ITEMS.length);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isZoomed, isAutoCyclingZoomed, activeIndex, inspectedDishId]);

  const scrollMobileToStage = (target: 'table' | 'zoomed') => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollable = Math.max(0, trackRef.current.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: target === 'table' ? trackTop : trackTop + scrollable * 0.78,
      behavior: 'smooth',
    });
  };

  const toggleTableView = (nextZoomed: boolean) => {
    if (!isDesktop) {
      scrollMobileToStage(nextZoomed ? 'zoomed' : 'table');
      return;
    }
    manualModeRef.current = true;
    setIsZoomedDesktop(nextZoomed);
    if (!nextZoomed) {
      setInspectedDishId(null);
    }
  };

  const selectDish = (idx: number, zoomIn = false) => {
    const wrapped = (idx + MENU_ITEMS.length) % MENU_ITEMS.length;
    setActiveIndex(wrapped);
    setInspectedDishId(null);
    if (zoomIn && !isZoomed) {
      toggleTableView(true);
    }
  };

  const handlePlateClick = (idx: number) => {
    const targetItem = MENU_ITEMS[idx];
    if (!isZoomed) {
      selectDish(idx, true);
      setInspectedDishId(targetItem.id);
      setBurstTick((t) => t + 1);
      return;
    }

    if (idx === activeIndex) {
      setInspectedDishId((prev) => {
        const opening = prev !== targetItem.id;
        if (opening) {
          setBurstTick((t) => t + 1);
        }
        return opening ? targetItem.id : null;
      });
    } else {
      selectDish(idx, false);
      setInspectedDishId(targetItem.id);
      setBurstTick((t) => t + 1);
    }
  };

  useEffect(() => {
    if (externalDishIndex !== null && externalDishIndex !== undefined) {
      manualModeRef.current = true;
      const timer = window.setTimeout(() => {
        const wrapped = (externalDishIndex + MENU_ITEMS.length) % MENU_ITEMS.length;
        setActiveIndex(wrapped);
        setInspectedDishId(null);
        if (isDesktop) {
          setIsZoomedDesktop(true);
        } else {
          scrollMobileToStage('zoomed');
        }
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [externalDishIndex, isDesktop]);

  const { openBuilderForMenu } = useCart();

  const dish = MENU_ITEMS[activeIndex];
  const minPrice = dish.variants[0]?.price ?? 10000;
  const maxPrice = dish.variants[dish.variants.length - 1]?.price ?? minPrice;
  const priceLabel =
    minPrice === maxPrice
      ? formatRupiah(minPrice)
      : `${formatRupiah(minPrice)} – ${formatRupiah(maxPrice)}`;

  const scrollToTrayBuilder = () => {
    openBuilderForMenu(dish.id);
  };

  const zoomedTableScale = 1.58;
  const zoomedTableX = '28vw';
  const zoomedTableY = '18vh';

  return (
    <section
      ref={stageRef}
      id="signature"
      className="relative bg-[#1B0C0B] text-[#FFFDF9]"
    >
      {/* ===================================================================== */}
      {/* HP/iPad Portrait: Manual Scroll Parallax (168vh) | Desktop: Auto 100vh */}
      {/* ===================================================================== */}
      <div ref={trackRef} className="relative h-[168vh] lg:h-auto">
        <div className="sticky top-0 flex h-[100svh] flex-col justify-between overflow-hidden pt-16 pb-14 sm:pb-16 lg:relative lg:h-screen lg:min-h-[660px] lg:pt-20 lg:pb-20">
          {/* Warm KHANTAKO Crimson-Amber Spotlight Backdrop */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 52% 50%, rgba(178, 34, 34, 0.56) 0%, rgba(96, 18, 22, 0.88) 46%, #1B0C0B 88%)',
            }}
          />

          {/* Authentic KHANTAKO Japanese-Korean Ornaments */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 'some' }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0"
          >
            <HeroOrnaments dimmed={false} hideSideText={isZoomed} />
          </motion.div>

          {/* Subtle oversized calligraphy watermark when zoomed */}
          <motion.span
            animate={{ opacity: isZoomed ? 1 : 0 }}
            transition={{ duration: 0.6 }}
            aria-hidden="true"
            className="font-brand pointer-events-none absolute top-1/2 left-8 -z-0 -translate-y-1/2 select-none text-[160px] leading-none text-[#F7BE38]/[0.055] xl:text-[210px]"
          >
            {dish.origin === 'KOREA' ? '맛있다' : 'たこ焼'}
          </motion.span>

          {/* MOBILE & IPAD-PORTRAIT HEADER BEFORE MANUAL SCROLL ZOOM */}
          <motion.div
            style={!isDesktop ? { opacity: mobileHeaderOpacity } : undefined}
            className="pointer-events-none absolute inset-x-0 top-22 z-30 flex flex-col items-center px-4 text-center sm:top-24 lg:hidden"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F7BE38]/40 bg-black/45 px-3 py-1 font-mono-receipt text-[9px] font-bold tracking-[0.2em] text-[#F7BE38] uppercase backdrop-blur-sm sm:text-[10px]">
              MEJA MENU KHANTAKO • 7 MENU
            </span>
            <h2 className="font-display mt-2 text-[24px] leading-[1.02] text-[#FFFDF9] uppercase drop-shadow-[0_4px_14px_rgba(0,0,0,0.65)] sm:text-[32px]">
              PUTAR &amp; INTIP <span className="text-[#F7BE38]">MENU KAMI</span>
            </h2>
            <p className="mt-1 max-w-[260px] text-[10.5px] font-medium text-[#E9DEC9]/80 sm:max-w-[360px] sm:text-xs">
              Scroll ke bawah atau tap piring untuk lihat bahan &amp; saus aslinya.
            </p>
          </motion.div>

          {/* MAIN INTERACTIVE STAGE VIEWPORT */}
          <div className="relative z-10 mx-auto flex h-full w-full max-w-[1440px] flex-1 flex-col justify-end px-3 pb-4 sm:px-8 sm:pb-6 lg:justify-center lg:px-10 lg:pb-0 xl:px-16">
            <div className="relative flex h-full w-full flex-col items-center justify-end lg:flex-row lg:items-center lg:justify-center">
              {/* ========================================================= */}
              {/* PRINTED MENU CARD (BOTTOM HP/IPAD-PORTRAIT | LEFT >=1024) */}
              {/* ========================================================= */}
              <motion.div
                key={isDesktop ? 'desktop-card' : 'mobile-card'}
                initial={false}
                style={
                  !isDesktop
                    ? { opacity: mobileCardOpacity, x: 0, y: mobileCardY }
                    : undefined
                }
                animate={
                  isDesktop
                    ? {
                        opacity: isZoomed ? 1 : 0,
                        x: isZoomed ? 0 : -44,
                        y: 0,
                      }
                    : undefined
                }
                transition={{
                  duration: isZoomed ? 1.05 : 0.55,
                  delay: isZoomed ? 0.45 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`relative z-30 mx-auto w-full max-w-[356px] sm:max-w-[520px] lg:mr-auto lg:ml-0 lg:max-w-[430px] xl:max-w-[495px] ${
                  isZoomed ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                {/* MOBILE/TABLET DOWNWARD GOLD POINTER ARROW RIGHT ABOVE CARD */}
                <div className="pointer-events-none mb-1.5 flex justify-center lg:hidden">
                  <motion.div
                    animate={{ y: [0, 3, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C92A2A] text-white shadow-[0_0_14px_rgba(247,190,56,0.7)] ring-2 ring-[#F7BE38]"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </motion.div>
                </div>

                <div className="relative overflow-hidden rounded-[18px] border-2 border-[#161412] bg-[#FFF9F0] p-2.5 text-[#161412] shadow-[0_18px_42px_rgba(0,0,0,0.58),4px_4px_0px_#EAA221] sm:rounded-[24px] sm:p-4 xl:rounded-[28px] xl:p-6 xl:shadow-[0_28px_70px_rgba(0,0,0,0.55),8px_8px_0px_#EAA221]">
                  {/* Top warm accent bar */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#C92A2A] via-[#EAA221] to-[#C92A2A] xl:h-1.5"
                  />

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={dish.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                    >
                      {/* 1. Meta Strip */}
                      <div className="flex flex-wrap items-center justify-between gap-1 xl:gap-2">
                        <div className="flex items-center gap-1 xl:gap-2">
                          <span className="rounded bg-[#161412] px-1.5 py-0.5 font-mono-receipt text-[8px] font-extrabold text-[#F7BE38] xl:rounded-md xl:px-2.5 xl:text-[10px]">
                            {dish.code}
                          </span>
                          <span className="font-mono-receipt text-[8.5px] font-extrabold tracking-[0.14em] text-[#9A2121] uppercase xl:text-[11px] xl:tracking-[0.18em]">
                            {dish.origin}
                          </span>
                          {dish.isBestSeller && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#C92A2A] px-1.5 py-0.5 font-mono-receipt text-[7.5px] font-extrabold text-white xl:gap-1 xl:px-2.5 xl:text-[9px]">
                              <Flame className="h-2 w-2 fill-current xl:h-2.5 xl:w-2.5" />
                              FAVORIT
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-0.5 rounded-full border border-[#161412]/15 bg-[#F6EFE2] px-1.5 py-0.5 font-mono-receipt text-[8px] font-bold text-[#161412]/75 xl:gap-1 xl:px-2.5 xl:text-[11px]">
                          <Clock className="h-2 w-2 text-[#C92A2A] xl:h-3 xl:w-3" />
                          ~{dish.prepMinutes}m
                        </span>
                      </div>

                      {/* 2. Full-Width Title + Balanced Price Row */}
                      <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 xl:mt-3 xl:block">
                        <h2 className="font-brand text-[17px] leading-tight text-[#161412] uppercase sm:text-[24px] xl:text-[31px]">
                          {dish.name}
                        </h2>
                        <div className="flex flex-wrap items-center gap-1 xl:mt-1.5 xl:gap-2">
                          <span className="inline-flex items-center rounded bg-[#C92A2A]/10 px-1.5 py-0.5 font-mono-receipt text-[10.5px] font-black text-[#C92A2A] xl:rounded-lg xl:px-2.5 xl:text-base">
                            {priceLabel}
                          </span>
                          <span className="hidden font-mono-receipt text-[10px] font-bold tracking-wider text-[#161412]/55 uppercase xl:inline">
                            • Harga asli lapak
                          </span>
                        </div>
                      </div>

                      {/* Short 1-line Flavor Summary (hidden on short mobile so the big round table shines!) */}
                      <p className="mt-1 hidden text-[11px] leading-snug font-medium text-[#4A372B] sm:block xl:mt-2 xl:text-[13px]">
                        {dish.tastingNote}
                      </p>

                      {/* 3. Spacious 2x2 Taste Profile (Super slim dot row on HP!) */}
                      <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1 rounded-lg border border-[#161412]/12 bg-[#F6EFE2] px-2.5 py-1.5 xl:mt-3.5 xl:gap-x-6 xl:gap-y-2 xl:rounded-2xl xl:px-4 xl:py-2.5">
                        {FLAVOR_KEYS.map((f) => {
                          const score = dish.flavorProfile[f.key];
                          return (
                            <div key={f.key} className="flex items-center justify-between gap-1 xl:gap-2">
                              <span className="text-[9px] font-extrabold text-[#161412]/80 xl:text-xs">
                                {f.label}
                              </span>
                              <div
                                className="flex items-center gap-[3px] xl:gap-1"
                                aria-label={`${f.label} ${score} dari 5`}
                              >
                                {[1, 2, 3, 4, 5].map((dot) => (
                                  <span
                                    key={dot}
                                    className={`h-1.5 w-1.5 rounded-full transition-colors xl:h-2 xl:w-2 ${
                                      dot <= score ? 'bg-[#C92A2A]' : 'bg-[#161412]/15'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* 4. Ultra-Slim Ingredients & Sauce Spec on HP, Full on Desktop */}
                      <div className="mt-1.5 space-y-1 rounded-lg border border-[#161412]/12 bg-white px-2.5 py-1.5 xl:mt-3 xl:space-y-2.5 xl:rounded-2xl xl:px-4 xl:py-3">
                        <div className="flex items-start gap-1.5 xl:gap-3">
                          <span className="mt-0.5 inline-flex w-[44px] shrink-0 items-center justify-center gap-1 rounded bg-[#EAA221]/25 py-0.5 text-[7.5px] font-extrabold text-[#161412] uppercase xl:w-[74px] xl:rounded-md xl:text-[10px]">
                            <Layers className="hidden h-3 w-3 text-[#C92A2A] xl:inline" />
                            Bahan
                          </span>
                          <p className="line-clamp-1 flex-1 text-[9.5px] leading-snug text-[#2C211B] xl:line-clamp-none xl:text-xs xl:leading-relaxed">
                            {dish.filling}
                          </p>
                        </div>

                        <div className="flex items-start gap-1.5 border-t border-dashed border-[#161412]/12 pt-1 xl:gap-3 xl:pt-2.5">
                          <span className="mt-0.5 inline-flex w-[44px] shrink-0 items-center justify-center gap-1 rounded bg-[#C92A2A]/12 py-0.5 text-[7.5px] font-extrabold text-[#9A2121] uppercase xl:w-[74px] xl:rounded-md xl:text-[10px]">
                            <Droplets className="hidden h-3 w-3 text-[#C92A2A] xl:inline" />
                            Saus
                          </span>
                          <p className="line-clamp-1 flex-1 text-[9.5px] leading-snug text-[#2C211B] xl:line-clamp-none xl:text-xs xl:leading-relaxed">
                            {dish.sauce}
                          </p>
                        </div>
                      </div>

                      {/* 5. Compact Variants (desktop/tablet) + Rakit Button */}
                      <div className="mt-1.5 hidden flex-wrap items-center justify-between gap-2 xl:mt-3.5 xl:flex xl:gap-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {dish.variants.slice(0, 3).map((v) => (
                            <span
                              key={v.id}
                              className="rounded-lg border border-[#161412]/15 bg-[#F6EFE2] px-2.5 py-1 font-mono-receipt text-[11px] font-bold text-[#161412]"
                            >
                              {v.label} · {formatK(v.price)}
                            </span>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={scrollToTrayBuilder}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#161412] bg-[#EAA221] px-4 py-2 text-[11px] font-extrabold tracking-wider text-[#161412] uppercase shadow-[3px_3px_0px_#161412] transition hover:bg-[#F7BE38] active:translate-y-[1px]"
                        >
                          Rakit di Bawah
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* 7. Bottom Compact Controls + Mobile Rakit Pill on ONE Sleek Row! */}
                  <div className="mt-2 flex items-center gap-1.5 border-t border-[#161412]/12 pt-2 xl:mt-4 xl:gap-2 xl:pt-3">
                    <button
                      type="button"
                      onClick={() => selectDish(activeIndex - 1)}
                      aria-label="Menu sebelumnya"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#161412]/25 bg-white text-[#161412] transition hover:border-[#161412] hover:bg-[#161412] hover:text-[#F7BE38] xl:h-8 xl:w-8"
                    >
                      <ArrowLeft className="h-3 w-3 xl:h-3.5 xl:w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectDish(activeIndex + 1)}
                      aria-label="Menu berikutnya"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#161412]/25 bg-white text-[#161412] transition hover:border-[#161412] hover:bg-[#161412] hover:text-[#F7BE38] xl:h-8 xl:w-8"
                    >
                      <ArrowRight className="h-3 w-3 xl:h-3.5 xl:w-3.5" />
                    </button>

                    <div className="ml-0.5 flex items-center gap-1 xl:ml-1 xl:gap-1.5">
                      {MENU_ITEMS.map((m, idx) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => selectDish(idx)}
                          aria-label={`Pilih ${m.name}`}
                          className={`h-1.5 rounded-full transition-all xl:h-2 ${
                            idx === activeIndex
                              ? 'w-4 bg-[#C92A2A] xl:w-6'
                              : 'w-1.5 bg-[#161412]/20 hover:bg-[#161412]/45 xl:w-2'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleTableView(false)}
                      title="Lihat Meja Bundar Penuh"
                      className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#161412]/20 bg-white px-2 py-0.5 font-mono-receipt text-[8.5px] font-extrabold tracking-wider text-[#161412]/75 uppercase transition hover:border-[#161412] hover:bg-[#161412] hover:text-[#F7BE38] xl:px-2.5 xl:text-[9.5px]"
                    >
                      <Maximize2 className="h-2.5 w-2.5" />
                      <span className="hidden sm:inline">Meja Penuh</span>
                    </button>

                    <button
                      type="button"
                      onClick={scrollToTrayBuilder}
                      className="inline-flex items-center gap-1 rounded-full border border-[#161412] bg-[#EAA221] px-2.5 py-1 text-[9px] font-extrabold tracking-wider text-[#161412] uppercase shadow-[2px_2px_0px_#161412] xl:hidden"
                    >
                      Rakit
                      <ArrowDown className="h-2.5 w-2.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsAutoCyclingZoomed((v) => !v)}
                      className={`hidden cursor-pointer rounded-full border px-2.5 py-0.5 font-mono-receipt text-[10px] font-extrabold tracking-wider uppercase transition xl:inline-block ${
                        isAutoCyclingZoomed
                          ? 'border-[#161412]/15 bg-[#F6EFE2] text-[#161412]/75 hover:border-[#161412] hover:text-[#161412]'
                          : 'border-[#161412] bg-[#EAA221] text-[#161412] hover:bg-[#F7BE38]'
                      }`}
                    >
                      {isAutoCyclingZoomed ? '● AUTO' : '▶ PUTAR'}
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* ========================================================= */}
              {/* PRECISION POINTER ARROW LOCKING ONTO ACTIVE DISH          */}
              {/* ========================================================= */}
              <motion.div
                initial={false}
                animate={{ opacity: isZoomed ? 1 : 0, x: isZoomed ? 0 : -12 }}
                transition={{
                  duration: isZoomed ? 0.7 : 0.35,
                  delay: isZoomed ? 0.8 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="pointer-events-none absolute top-[50%] left-[44%] z-30 hidden -translate-y-1/2 items-center lg:flex xl:left-[41%]"
              >
                <div className="h-[2px] w-10 bg-gradient-to-r from-transparent via-[#EAA221] to-[#F7BE38]" />
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C92A2A] text-white shadow-[0_0_20px_rgba(247,190,56,0.65)] ring-2 ring-[#F7BE38]"
                >
                  <ArrowRight className="h-4 w-4" />
                </motion.div>
              </motion.div>

              {/* ========================================================= */}
              {/* KHANTAKO BAMBOO-RIMMED ROUND TABLE                        */}
              {/* Outer static div locks true center (never overwritten by  */}
              {/* Framer Motion transforms!)                                */}
              {/* ========================================================= */}
              <div className="pointer-events-auto absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
                <motion.div
                  key={isDesktop ? 'desktop-table' : 'mobile-table'}
                  initial={false}
                  style={
                    !isDesktop
                      ? {
                          scale: mobileTableScale,
                          x: 0,
                          y: mobileTableY,
                        }
                      : undefined
                  }
                  animate={
                    isDesktop
                      ? {
                          scale: isZoomed ? zoomedTableScale : 1,
                          x: isZoomed ? zoomedTableX : '0vw',
                          y: isZoomed ? zoomedTableY : '0vh',
                        }
                      : undefined
                  }
                  transition={{
                    duration: 1.65,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex items-center justify-center will-change-transform"
                >
                <motion.div
                  initial={{ opacity: 0, scale: 0.86, y: 58 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: false, amount: 'some' }}
                  transition={{ duration: 0.88, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="relative flex items-center justify-center"
                >
                <div className="pointer-events-none absolute h-[320px] w-[320px] rounded-full bg-[#EAA221]/14 blur-3xl sm:h-[520px] sm:w-[520px]" />

                <motion.div
                  style={{ rotate: smoothRotation }}
                  className="parchment-texture relative h-[252px] w-[252px] rounded-full border-[6px] border-[#8B5A2B] shadow-[0_24px_65px_rgba(0,0,0,0.68),inset_0_4px_18px_rgba(22,20,18,0.18)] ring-4 ring-[#C92A2A]/70 will-change-transform sm:h-[360px] sm:w-[360px] sm:border-[7px] lg:h-[430px] lg:w-[430px] xl:h-[510px] xl:w-[510px] xl:border-[8px]"
                >
                  <div className="pointer-events-none absolute inset-2.5 rounded-full border-2 border-[#C92A2A]/40" />
                  <div className="pointer-events-none absolute inset-4 rounded-full border border-dashed border-[#EAA221]/65" />

                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.12] mix-blend-multiply">
                    <KhantakoLogo className="h-44 w-auto grayscale contrast-125 sm:h-56" />
                  </div>

                  <svg
                    viewBox="0 0 400 400"
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
                  >
                    <defs>
                      <path
                        id="khantakoRoundSeal"
                        d="M 200, 200 m -104, 0 a 104,104 0 1,1 208,0 a 104,104 0 1,1 -208,0"
                      />
                    </defs>
                    <text
                      fill="#7A241A"
                      fontSize="9.5"
                      fontWeight="800"
                      letterSpacing="3.4"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      <textPath href="#khantakoRoundSeal">
                        KHANTAKO BANDUNG • TAKOYAKI • OKONOMIYAKI • TOPOKKI • DIMSUM •
                      </textPath>
                    </text>
                  </svg>

                  {/* ALL 8 AUTHENTIC DISHES ORBITING AROUND THE TABLE */}
                  {MENU_ITEMS.map((item, idx) => {
                    const rad = ((-90 + idx * stepAngle) * Math.PI) / 180;
                    const radiusPct = 38;
                    const xPct = 50 + radiusPct * Math.cos(rad);
                    const yPct = 50 + radiusPct * Math.sin(rad);
                    const isFocused = isZoomed && idx === activeIndex;
                    const isExploded = isFocused && inspectedDishId === item.id;

                    const calloutAngles =
                      item.ingredients.length >= 5
                        ? isDesktop
                          ? [-90, -142, -38, 148, 32]
                          : [-168, -12, -138, -42, 152]
                        : isDesktop
                          ? [-132, -48, 148, 32]
                          : [-160, -20, 152, 28];
                    const calloutRx = isDesktop ? 76 : 82;
                    const calloutRy = isDesktop ? 66 : 44;
                    const targetScale = isDesktop
                      ? isExploded
                        ? 1.2
                        : isFocused
                          ? 1.16
                          : 0.92
                      : isZoomed
                        ? isExploded
                          ? 1.62
                          : isFocused
                            ? 1.56
                            : 0.66
                        : 0.94;
                    const targetOpacity = !isDesktop && isZoomed && !isFocused ? 0.42 : 1;

                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        onClick={() => handlePlateClick(idx)}
                        aria-label={`Klik ${item.name} untuk intip bahan`}
                        style={{ left: `${xPct}%`, top: `${yPct}%`, rotate: counterRotation }}
                        animate={{ opacity: targetOpacity }}
                        whileHover={{ opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                        className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform focus:outline-none ${
                          isFocused ? 'z-40' : 'z-10 hover:z-20'
                        }`}
                      >
                        {/* ONLY the food dish circle scales up — text pill & stickers stay crisp normal size! */}
                        <motion.div
                          animate={{ scale: targetScale }}
                          whileHover={{ scale: isFocused ? targetScale + 0.06 : 1.04 }}
                          whileTap={{ scale: isFocused ? targetScale - 0.04 : 0.96 }}
                          transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                          className="relative rounded-full will-change-transform"
                        >
                          {/* Warm Golden Spotlight Halo behind the Pointed Dish */}
                          {isFocused && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -inset-2 rounded-full bg-[#F7BE38]/35 blur-md xl:hidden"
                            />
                          )}

                          {/* Tactile Sizzle Ripple Burst on Click */}
                          {isExploded && (
                            <motion.span
                              key={`burst-${item.id}-${burstTick}`}
                              aria-hidden="true"
                              initial={{ scale: 0.92, opacity: 0.9 }}
                              animate={{ scale: 1.52, opacity: 0 }}
                              transition={{ duration: 0.65, ease: 'easeOut' }}
                              className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#F7BE38]"
                            />
                          )}

                          <div
                            className={`relative h-[56px] w-[56px] overflow-hidden rounded-full border-[2.5px] bg-[#241F1B] transition-all duration-300 sm:h-[78px] sm:w-[78px] lg:h-[98px] lg:w-[98px] xl:h-[116px] xl:w-[116px] xl:border-[3px] ${
                              isExploded
                                ? 'border-[#FFFDF9] shadow-[0_20px_48px_rgba(0,0,0,0.72),0_0_0_4px_#C92A2A,0_0_0_7px_#F7BE38]'
                                : isFocused
                                  ? 'border-[#FFFDF9] shadow-[0_20px_48px_rgba(0,0,0,0.72),0_0_0_3.5px_#F7BE38,0_0_0_6px_rgba(201,42,42,0.5)] xl:shadow-[0_18px_40px_rgba(0,0,0,0.6),0_0_0_4px_#EAA221]'
                                  : isZoomed
                                    ? 'border-[#FFFDF9]/65 grayscale-[35%] shadow-[0_6px_14px_rgba(22,20,18,0.28)] xl:border-[#FFFDF9]/90 xl:grayscale-0 xl:shadow-[0_10px_24px_rgba(22,20,18,0.38)]'
                                    : 'border-[#FFFDF9]/90 shadow-[0_10px_24px_rgba(22,20,18,0.38)]'
                            }`}
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full scale-108 object-cover"
                            />
                          </div>
                        </motion.div>

                        {/* RADIAL POP-OUT INGREDIENT & FLAVOR STICKERS ON CLICK (NO POPUP MODAL!) */}
                        <AnimatePresence>
                          {isExploded && (
                            <>
                              {item.ingredients.map((ing, ingIdx) => {
                                const deg = calloutAngles[ingIdx % calloutAngles.length];
                                const a = (deg * Math.PI) / 180;
                                const tx = Math.cos(a) * calloutRx;
                                const ty = Math.sin(a) * calloutRy;

                                return (
                                  <motion.span
                                    key={ing.label}
                                    initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                                    animate={{
                                      x: tx,
                                      y: [ty, ty - 2.5, ty],
                                      scale: 1,
                                      opacity: 1,
                                    }}
                                    exit={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                                    transition={{
                                      x: {
                                        type: 'spring',
                                        stiffness: 320,
                                        damping: 20,
                                        delay: ingIdx * 0.045,
                                      },
                                      scale: {
                                        type: 'spring',
                                        stiffness: 340,
                                        damping: 20,
                                        delay: ingIdx * 0.045,
                                      },
                                      opacity: { duration: 0.2, delay: ingIdx * 0.045 },
                                      y: {
                                        repeat: Infinity,
                                        duration: 2.6 + ingIdx * 0.25,
                                        ease: 'easeInOut',
                                        delay: 0.25 + ingIdx * 0.1,
                                      },
                                    }}
                                    className="pointer-events-none absolute top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#161412] bg-[#FFF9F0] px-1.5 py-0.5 font-mono-receipt text-[6.5px] font-black text-[#161412] shadow-[1.5px_1.5px_0px_#C92A2A] sm:text-[7px]"
                                  >
                                    <span className="mr-0.5 inline-block h-1 w-1 rounded-full bg-[#C92A2A] align-middle" />
                                    {ing.label}
                                  </motion.span>
                                );
                              })}

                              {/* Compact Price & Prep Crown Chip when 4 ingredients leave top crown open */}
                              {item.ingredients.length < 5 && (
                                <motion.span
                                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                                  animate={{ x: 0, y: -calloutRy, scale: 1, opacity: 1 }}
                                  exit={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                                  transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                                  className="pointer-events-none absolute top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#F7BE38] bg-[#161412] px-2 py-0.5 font-mono-receipt text-[6.5px] font-black text-[#F7BE38] shadow-md sm:text-[7px]"
                                >
                                  MULAI {formatRupiah(item.variants[0].price)} · ~{item.prepMinutes} MNT
                                </motion.span>
                              )}
                            </>
                          )}
                        </AnimatePresence>

                        {isFocused && (
                          <span
                            className={`pointer-events-none absolute -bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border border-[#161412] px-2 py-0.5 font-mono-receipt text-[7px] font-black shadow transition-colors xl:-bottom-7 xl:px-2.5 xl:text-[8px] ${
                              isExploded
                                ? 'bg-[#C92A2A] text-[#FFFDF9]'
                                : 'bg-[#F7BE38] text-[#161412]'
                            }`}
                          >
                            {item.name}
                            <span className="opacity-70">
                              {isExploded ? '• TUTUP' : '• KLIK'}
                            </span>
                          </span>
                        )}
                      </motion.button>
                    );
                  })}

                  <motion.div
                    initial={false}
                    style={
                      !isDesktop
                        ? { opacity: mobileLogoOpacity, rotate: counterRotation }
                        : { rotate: counterRotation }
                    }
                    animate={
                      isDesktop
                        ? { opacity: isZoomed ? 0 : 1, scale: isZoomed ? 0.78 : 1 }
                        : undefined
                    }
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute top-1/2 left-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                  >
                    <div className="rounded-full border-2 border-[#C92A2A]/40 bg-[#FFFDF9] p-2 shadow-xl xl:p-3">
                      <KhantakoLogo className="h-9 w-auto sm:h-12 xl:h-16" />
                    </div>
                  </motion.div>
                </motion.div>
                </motion.div>
                </motion.div>
              </div>

              <motion.div
                initial={false}
                style={!isDesktop ? { opacity: mobileHeaderOpacity } : undefined}
                animate={
                  isDesktop
                    ? { opacity: isZoomed ? 0 : 1, y: isZoomed ? 12 : 0 }
                    : undefined
                }
                transition={{ duration: 0.4 }}
                className={`absolute bottom-14 left-1/2 z-30 -translate-x-1/2 lg:bottom-8 ${
                  isZoomed ? 'pointer-events-none' : 'pointer-events-auto'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTableView(true)}
                  className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#F7BE38]/50 bg-black/60 px-4 py-1.5 font-mono-receipt text-[9.5px] font-bold tracking-[0.16em] text-[#F7BE38] uppercase backdrop-blur-md transition hover:bg-[#EAA221] hover:text-[#161412] lg:gap-2 lg:px-5 lg:py-2 lg:text-[10.5px] lg:tracking-[0.2em]"
                >
                  {isDesktop ? (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>INTIP DETAIL 7 MENU</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      <span>SCROLL UNTUK ZOOM 7 MENU</span>
                      <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
                    </>
                  )}
                </button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
