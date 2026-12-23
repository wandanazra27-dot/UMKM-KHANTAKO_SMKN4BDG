import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Minus,
  Plus,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { MENU_ITEMS, formatRupiah } from '../data/menuData';
import { useCart } from '../context/CartContext';
import { KhantakoLogo } from './KhantakoLogo';
import { HeroOrnaments } from './HeroOrnaments';

interface TurntableHeroExperienceProps {
  externalDishIndex?: number | null;
}

const FLAVOR_KEYS = [
  { key: 'gurih' as const, label: 'GURIH' },
  { key: 'lumer' as const, label: 'LUMER' },
  { key: 'pedas' as const, label: 'PEDAS' },
  { key: 'renyah' as const, label: 'RENYAH' },
  { key: 'manis' as const, label: 'MANIS' },
];

const HERO_MARQUEE = [
  'KHANTAKO STREET FOOD',
  'TAKOYAKI • OKONOMIYAKI • TOPOKKI • DIMSUM',
  'CORNDOG MOZZARELLA • MAC N CHEESE • BUNGEOPPANG • SOSIS BAKAR',
  'SAUS TOMAT • MAYONNAISE • PEDAS • CHILLI OIL',
  'PODOMORO & GADING TUTUKA BANDUNG',
];

export const TurntableHeroExperience: React.FC<TurntableHeroExperienceProps> = ({
  externalDishIndex,
}) => {
  const { addItem } = useCart();
  const trackRef = useRef<HTMLDivElement>(null);

  const [isZoomedByScroll, setIsZoomedByScroll] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAutoCyclingZoomed, setIsAutoCyclingZoomed] = useState(true);

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedFilling, setSelectedFilling] = useState<string>(
    MENU_ITEMS[0].fillingOptions?.[0] ?? ''
  );
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  // Detect desktop vs mobile for precision viewport-unit positioning
  const [isDesktop, setIsDesktop] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Sync if user clicked a floating dish in the opening WelcomeHeroHeader
  useEffect(() => {
    if (externalDishIndex !== null && externalDishIndex !== undefined) {
      setActiveIndex(externalDishIndex);
      setSelectedVariantIdx(0);
      setSelectedFilling(MENU_ITEMS[externalDishIndex]?.fillingOptions?.[0] ?? '');
      setQty(1);
    }
  }, [externalDishIndex]);

  // Continuous gentle rotation when in Stage 1 (pure centered circle)
  const [autoAngle, setAutoAngle] = useState(0);
  const lastFrameRef = useRef<number | null>(null);

  // Sticky scroll progress across the 225vh track
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setIsZoomedByScroll(latest >= 0.42);
    if (latest < 0.22 && isDetailOpen) {
      setIsDetailOpen(false);
    }
  });

  // Precision viewport-unit parallax morph:
  // 0.0 -> 0.16: Pure centered circle with ZERO menu text
  // 0.16 -> 0.68: Circle zooms to 1.72x and shifts cleanly to right-bottom (30vw, 22vh) like 956.png!
  const tableScale = useTransform(
    smoothScroll,
    [0, 0.16, 0.68, 1],
    [1, 1, isDesktop ? 1.72 : 1.38, isDesktop ? 1.72 : 1.38]
  );
  const tableX = useTransform(
    smoothScroll,
    [0, 0.16, 0.68, 1],
    ['0vw', '0vw', isDesktop ? '30vw' : '0vw', isDesktop ? '30vw' : '0vw']
  );
  const tableY = useTransform(
    smoothScroll,
    [0, 0.16, 0.68, 1],
    ['0vh', '0vh', isDesktop ? '22vh' : '30vh', isDesktop ? '22vh' : '30vh']
  );

  // Center logo fades cleanly to 0 as table zooms
  const centerLogoOpacity = useTransform(smoothScroll, [0, 0.16, 0.34], [1, 1, 0]);
  const scrollCueOpacity = useTransform(smoothScroll, [0, 0.18], [1, 0]);

  // Clean left menu panel glides in AFTER the circle has shifted to the right
  const leftPanelOpacity = useTransform(smoothScroll, [0, 0.44, 0.72], [0, 0, 1]);
  const leftPanelX = useTransform(smoothScroll, [0.44, 0.72], [-40, 0]);

  // Stage 1: continuous rotation
  useEffect(() => {
    let rafId: number;
    const speedDegPerSec = 10;

    const tick = (now: number) => {
      if (lastFrameRef.current !== null && !isZoomedByScroll && !isDetailOpen) {
        const dt = (now - lastFrameRef.current) / 1000;
        setAutoAngle((prev) => (prev + speedDegPerSec * dt) % 360);
      }
      lastFrameRef.current = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isZoomedByScroll, isDetailOpen]);

  // Stage 2: auto-rotate step-by-step to the pointer arrow every 4.5s
  useEffect(() => {
    if (!isZoomedByScroll || isDetailOpen || !isAutoCyclingZoomed) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % MENU_ITEMS.length;
        setSelectedVariantIdx(0);
        setSelectedFilling(MENU_ITEMS[next].fillingOptions?.[0] ?? '');
        setQty(1);
        return next;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [isZoomedByScroll, isDetailOpen, isAutoCyclingZoomed]);

  const dish = MENU_ITEMS[activeIndex];
  const variant = dish.variants[selectedVariantIdx] ?? dish.variants[0];
  const activeFilling =
    selectedFilling && dish.fillingOptions?.includes(selectedFilling)
      ? selectedFilling
      : (dish.fillingOptions?.[0] ?? '');

  const stepAngle = 360 / MENU_ITEMS.length; // 60 deg

  // Desktop: place active dish at -155 deg (upper-left arc of the right-shifted giant table, just like 956.png!)
  // Mobile: place active dish at -90 deg (top center of the bottom-shifted giant table!)
  const targetSlotOffset = isDesktop ? -65 : 0;
  const zoomedTableAngle = targetSlotOffset - activeIndex * stepAngle;
  const currentRotation = isZoomedByScroll ? zoomedTableAngle : autoAngle;

  const scrollToStage = (target: 'table' | 'zoomed') => {
    setIsDetailOpen(false);
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollable = trackRef.current.offsetHeight - window.innerHeight;
    if (target === 'table') {
      window.scrollTo({ top: trackTop, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: trackTop + scrollable * 0.78, behavior: 'smooth' });
    }
  };

  const selectDish = (idx: number, zoomIn = false) => {
    const wrapped = (idx + MENU_ITEMS.length) % MENU_ITEMS.length;
    setActiveIndex(wrapped);
    setSelectedVariantIdx(0);
    setSelectedFilling(MENU_ITEMS[wrapped].fillingOptions?.[0] ?? '');
    setQty(1);
    setJustAdded(false);
    if (zoomIn && !isZoomedByScroll) {
      scrollToStage('zoomed');
    }
  };

  const handleAdd = () => {
    const note = activeFilling ? `Rasa: ${activeFilling}` : undefined;
    addItem(dish.id, variant.id, qty, note);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section id="meja-mutar" className="relative bg-[#160B0A] text-[#FFFDF9]">
      {/* Seamless top seam melter from WelcomeHeroHeader */}
      <div
        className="pointer-events-none absolute top-0 right-0 left-0 z-20 h-44"
        style={{
          background:
            'linear-gradient(180deg, #160B0A 0%, rgba(22,11,10,0.72) 42%, rgba(22,11,10,0) 100%)',
        }}
      />

      {/* STICKY SCROLL TRACK (185vh): Snappy Pure Circle -> Smooth Parallax Zoom */}
      <div ref={trackRef} className="relative h-[185vh]">
        <div className="sticky top-0 flex h-screen flex-col justify-between overflow-hidden pt-20">
          {/* Deep Crimson-Espresso Atmospheric Background */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 52% 50%, rgba(162, 28, 34, 0.54) 0%, rgba(88, 16, 20, 0.88) 44%, #160B0A 88%)',
            }}
          />

          {/* Street-Stall Ornaments: Seigaiha waves, corner brackets & sparks stay rich; lanterns/side text fade cleanly when zoomed! */}
          <div className="pointer-events-none absolute inset-0">
            <HeroOrnaments dimmed={isDetailOpen} hideSideText={isZoomedByScroll || isDetailOpen} />
          </div>

          {/* Subtle oversized decorative kanji/hangul atmospheric watermark behind left zoomed panel */}
          <motion.span
            style={{ opacity: leftPanelOpacity }}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-8 -z-0 -translate-y-1/2 select-none font-black text-[180px] leading-none text-[#F7BE38]/[0.05] lg:text-[230px]"
          >
            {dish.origin === 'KOREA' ? '맛있다' : 'たこ焼'}
          </motion.span>

          {/* MAIN INTERACTIVE STAGE VIEWPORT */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 sm:px-10 lg:px-16">
            {!isDetailOpen ? (
              <div className="relative flex h-full w-full items-center justify-center">
                {/* ========================================================= */}
                {/* ULTRA-CLEAN LEFT EDITORIAL MENU PANEL (Stage 2 / 956.png) */}
                {/* ========================================================= */}
                <motion.div
                  style={{
                    opacity: leftPanelOpacity,
                    x: leftPanelX,
                    pointerEvents: isZoomedByScroll ? 'auto' : 'none',
                  }}
                  className="absolute top-3 left-0 z-30 flex w-full max-w-md flex-col justify-center text-left lg:inset-y-0 lg:top-0 lg:w-[37%]"
                >
                  {/* Minimal top controls */}
                  <div className="mb-4 flex items-center gap-2">
                    <span className="font-mono-receipt text-[11px] font-bold tracking-[0.24em] text-[#F7BE38] uppercase">
                      {dish.code}
                    </span>
                    <span className="h-[1px] w-6 bg-[#F7BE38]/50" />
                    <span className="font-mono-receipt text-[10px] font-semibold tracking-[0.2em] text-[#E9DEC9]/75 uppercase">
                      {dish.origin} STREET FOOD
                    </span>
                  </div>

                  {/* Animated Dish Headline, Crisp Description & Price */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={dish.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.25 }}
                    >
                      <h2 className="font-display text-5xl leading-[0.92] text-[#F7BE38] uppercase sm:text-7xl">
                        {dish.name}
                      </h2>

                      <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#E9DEC9]/85 sm:text-sm">
                        {dish.description}
                      </p>

                      {/* Clean minimal Isian & Saus highlight line */}
                      <div className="mt-3.5 border-l-2 border-[#EAA221] pl-3 text-[11px] leading-relaxed text-[#FFFDF9]/85">
                        <p>
                          <span className="font-bold text-[#F7BE38]">Isian:</span> {dish.filling}
                        </p>
                        <p className="mt-0.5">
                          <span className="font-bold text-[#F7BE38]">Saus:</span> {dish.sauce}
                        </p>
                      </div>

                      {/* Price + Crisp White Pill CTA (just like 956.png!) */}
                      <div className="mt-6 flex flex-wrap items-center gap-4">
                        <span className="font-mono-receipt text-2xl font-extrabold text-[#FFFDF9] sm:text-3xl">
                          {formatRupiah(dish.variants[0].price)}
                        </span>

                        <button
                          type="button"
                          onClick={() => setIsDetailOpen(true)}
                          className="inline-flex items-center gap-2 rounded-full bg-[#FFFDF9] px-6 py-3 text-xs font-extrabold tracking-wider text-[#161412] uppercase shadow-xl transition hover:bg-[#EAA221] active:scale-95"
                        >
                          LIHAT DETAIL MENU
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Sleek Bottom Navigation Controls + Progress Bar */}
                  <div className="mt-7 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => selectDish(activeIndex - 1)}
                      aria-label="Putar ke menu sebelumnya"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/5 text-white transition hover:border-[#EAA221] hover:bg-[#EAA221] hover:text-[#161412]"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectDish(activeIndex + 1)}
                      aria-label="Putar ke menu selanjutnya"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/5 text-white transition hover:border-[#EAA221] hover:bg-[#EAA221] hover:text-[#161412]"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    {/* Dish dots indicator */}
                    <div className="ml-1 flex items-center gap-1.5">
                      {MENU_ITEMS.map((m, idx) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => selectDish(idx)}
                          aria-label={`Pilih ${m.name}`}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === activeIndex ? 'w-6 bg-[#F7BE38]' : 'w-1.5 bg-white/30 hover:bg-white/60'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsAutoCyclingZoomed((v) => !v)}
                      className="ml-auto font-mono-receipt text-[10px] font-bold tracking-wider text-[#E9DEC9]/65 uppercase hover:text-[#F7BE38]"
                    >
                      {isAutoCyclingZoomed ? '● AUTO' : '❚❚ JEDA'}
                    </button>
                  </div>
                </motion.div>

                {/* ========================================================= */}
                {/* PRECISION POINTER ARROW (Sits cleanly in the gap at 42%)  */}
                {/* ========================================================= */}
                <motion.div
                  style={{ opacity: leftPanelOpacity }}
                  className="pointer-events-none absolute top-[50%] left-[40%] z-30 hidden -translate-y-1/2 items-center lg:flex"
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
                {/* GIANT SCROLL-MORPHING CIRCULAR LINEN TURNTABLE            */}
                {/* ========================================================= */}
                <motion.div
                  style={{
                    scale: tableScale,
                    x: tableX,
                    y: tableY,
                  }}
                  className="pointer-events-auto absolute z-20 flex items-center justify-center"
                >
                  <div className="pointer-events-none absolute h-[340px] w-[340px] rounded-full bg-[#EAA221]/10 blur-3xl sm:h-[520px] sm:w-[520px]" />

                  <motion.div
                    animate={{ rotate: currentRotation }}
                    transition={
                      !isZoomedByScroll
                        ? { duration: 0, ease: 'linear' }
                        : { type: 'spring', stiffness: 65, damping: 18 }
                    }
                    className="parchment-texture relative h-[300px] w-[300px] rounded-full border-[6px] border-[#D8C5A5] shadow-[0_34px_95px_rgba(0,0,0,0.68),inset_0_4px_24px_rgba(22,20,18,0.16)] sm:h-[460px] sm:w-[460px] lg:h-[520px] lg:w-[520px]"
                  >
                    <div className="pointer-events-none absolute inset-3 rounded-full border border-[#161412]/10" />

                    {/* Subtle woven vintage Khantako seal watermark on the linen surface (visible when zoomed so table isn't plain!) */}
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.11] mix-blend-multiply">
                      <KhantakoLogo className="h-44 w-auto grayscale contrast-125 sm:h-56" />
                    </div>

                    {/* Curved circular typography on the linen table */}
                    <svg
                      viewBox="0 0 400 400"
                      className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
                    >
                      <defs>
                        <path
                          id="khantakoTurntableRing"
                          d="M 200, 200 m -104, 0 a 104,104 0 1,1 208,0 a 104,104 0 1,1 -208,0"
                        />
                      </defs>
                      <text
                        fill="#5A3921"
                        fontSize="9.5"
                        fontWeight="700"
                        letterSpacing="3.8"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        <textPath href="#khantakoTurntableRing">
                          KHANTAKO • TAKOYAKI • OKONOMIYAKI • TOPOKKI • CORNDOG •
                        </textPath>
                      </text>
                    </svg>

                    {/* 8 Dishes Orbiting Cleanly Around the Linen Table */}
                    {MENU_ITEMS.map((item, idx) => {
                      const rad = ((-90 + idx * stepAngle) * Math.PI) / 180;
                      const radiusPct = 38;
                      const xPct = 50 + radiusPct * Math.cos(rad);
                      const yPct = 50 + radiusPct * Math.sin(rad);
                      const isFocused = isZoomedByScroll && idx === activeIndex;

                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (!isZoomedByScroll) {
                              selectDish(idx, true);
                            } else if (idx === activeIndex) {
                              setIsDetailOpen(true);
                            } else {
                              selectDish(idx, false);
                            }
                          }}
                          aria-label={`Pilih ${item.name}`}
                          style={{ left: `${xPct}%`, top: `${yPct}%` }}
                          animate={{
                            rotate: -currentRotation,
                            scale: isFocused ? 1.15 : 0.92,
                          }}
                          whileHover={{ scale: isFocused ? 1.18 : 1.02 }}
                          transition={
                            !isZoomedByScroll
                              ? { duration: 0, ease: 'linear' }
                              : { type: 'spring', stiffness: 90, damping: 18 }
                          }
                          className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full focus:outline-none ${
                            isFocused ? 'z-30' : 'z-10 hover:z-20'
                          }`}
                        >
                          <div
                            className={`relative h-[64px] w-[64px] overflow-hidden rounded-full bg-[#E9DEC9] transition-all sm:h-[96px] sm:w-[96px] lg:h-[108px] lg:w-[108px] ${
                              isFocused
                                ? 'border-4 border-[#FFFDF9] shadow-[0_18px_38px_rgba(22,20,18,0.5)] ring-4 ring-[#EAA221]'
                                : 'border-[3px] border-[#FFFDF9] shadow-[0_10px_22px_rgba(22,20,18,0.28)] group-hover:ring-4 group-hover:ring-[#EAA221]'
                            }`}
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full scale-105 object-cover"
                            />
                          </div>

                          <span
                            className={`pointer-events-none absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[8px] font-extrabold tracking-wider uppercase shadow-md transition sm:text-[9px] ${
                              isFocused
                                ? 'bg-[#C92A2A] text-white'
                                : 'bg-[#161412]/90 text-[#F7BE38] group-hover:bg-[#EAA221] group-hover:text-[#161412]'
                            }`}
                          >
                            {item.name}
                          </span>
                        </motion.button>
                      );
                    })}
                  </motion.div>

                  {/* Center Stationary Khantako Logo (fades smoothly to 0 as table zooms!) */}
                  <motion.div
                    style={{ opacity: centerLogoOpacity }}
                    className="pointer-events-none absolute top-1/2 left-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center text-center"
                  >
                    <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[#FFFDF9]/92 p-2 shadow-inner ring-1 ring-[#161412]/10 sm:h-36 sm:w-36">
                      <KhantakoLogo className="h-14 w-auto sm:h-20" />
                      <span className="font-mono-receipt mt-0.5 text-[8px] font-bold tracking-widest text-[#9E1B1F] uppercase sm:text-[9px]">
                        SCROLL / KLIK
                      </span>
                    </div>
                  </motion.div>
                </motion.div>
              </div>
            ) : (
              /* ============================================================ */
              /* STAGE 3: FULL DISH DETAIL + EXPLODED INGREDIENTS             */
              /* ============================================================ */
              <motion.div
                key={`detail-stage-${dish.id}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="grid max-h-[calc(100vh-145px)] grid-cols-1 items-stretch overflow-y-auto rounded-[32px] bg-[#161412]/92 shadow-2xl ring-1 ring-white/10 lg:grid-cols-12 lg:overflow-hidden"
              >
                {/* LEFT DARK DETAIL PANEL */}
                <div className="relative z-20 flex flex-col justify-between p-5 sm:p-8 lg:col-span-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setIsDetailOpen(false)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-[#E9DEC9] uppercase transition hover:border-[#EAA221] hover:text-[#F7BE38]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke Meja
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => selectDish(activeIndex - 1)}
                          aria-label="Menu sebelumnya"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-[#EAA221] hover:text-[#161412]"
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => selectDish(activeIndex + 1)}
                          aria-label="Menu selanjutnya"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-[#EAA221] hover:text-[#161412]"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-4 flex items-center gap-1.5 font-mono-receipt text-[10px] font-bold tracking-[0.22em] text-[#EAA221] uppercase">
                      <Sparkles className="h-3.5 w-3.5" />
                      {dish.code} — {dish.subtitle}
                    </p>

                    <h2 className="font-display mt-1 text-4xl leading-[0.95] text-[#F7BE38] uppercase sm:text-6xl">
                      {dish.name}
                    </h2>

                    <p className="font-serif-italic mt-1.5 text-sm text-[#E9DEC9] sm:text-base">
                      &ldquo;{dish.tastingNote}&rdquo;
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="rounded-2xl bg-white/[0.05] p-2.5 ring-1 ring-white/10">
                        <p className="flex items-center gap-1 font-mono-receipt text-[10px] font-bold tracking-wider text-[#F7BE38] uppercase">
                          <Utensils className="h-3 w-3" />
                          ISIAN
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#E9DEC9]/90">
                          {dish.filling}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#C92A2A]/15 p-2.5 ring-1 ring-[#C92A2A]/35">
                        <p className="font-mono-receipt text-[10px] font-bold tracking-wider text-[#F7BE38] uppercase">
                          SAUS &amp; TOPPING
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#E9DEC9]/90">
                          {dish.sauce}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                      {FLAVOR_KEYS.map(({ key, label }) => {
                        const score = dish.flavorProfile[key];
                        return (
                          <div
                            key={key}
                            className="rounded-xl bg-white/[0.04] p-2 ring-1 ring-white/10"
                          >
                            <div className="flex items-center justify-between text-[10px] font-bold text-[#E9DEC9]/80">
                              <span>{label}</span>
                              <span className="font-mono-receipt text-[#F7BE38]">{score}/5</span>
                            </div>
                            <div className="mt-1 flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((seg) => (
                                <span
                                  key={seg}
                                  className={`h-1.5 flex-1 rounded-full ${
                                    seg <= score
                                      ? key === 'pedas'
                                        ? 'bg-[#C92A2A]'
                                        : 'bg-[#EAA221]'
                                      : 'bg-white/15'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {dish.variants.map((v, idx) => {
                        const isSelected = idx === selectedVariantIdx;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setSelectedVariantIdx(idx)}
                            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                              isSelected
                                ? 'bg-[#EAA221] text-[#161412]'
                                : 'border border-white/15 bg-white/5 text-[#E9DEC9] hover:border-[#EAA221]'
                            }`}
                          >
                            <span>{v.label}</span>
                            <span className="font-mono-receipt">{formatRupiah(v.price)}</span>
                          </button>
                        );
                      })}
                    </div>

                    {dish.fillingOptions && dish.fillingOptions.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold tracking-wider text-[#E9DEC9]/60 uppercase">
                          Rasa:
                        </span>
                        {dish.fillingOptions.map((fl) => (
                          <button
                            key={fl}
                            type="button"
                            onClick={() => setSelectedFilling(fl)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                              fl === activeFilling
                                ? 'bg-[#C92A2A] text-white'
                                : 'border border-white/15 bg-white/5 text-[#E9DEC9]/80 hover:border-[#EAA221]'
                            }`}
                          >
                            {fl}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
                    <div className="flex items-center rounded-full border border-white/15 bg-white/5 p-1">
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        aria-label="Kurangi"
                        className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="font-mono-receipt w-8 text-center text-sm font-bold">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty((q) => q + 1)}
                        aria-label="Tambah"
                        className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleAdd}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold tracking-wider uppercase shadow-xl transition active:scale-95 ${
                        justAdded
                          ? 'bg-emerald-500 text-white'
                          : 'bg-[#EAA221] text-[#161412] hover:bg-[#F7BE38]'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="h-4 w-4" />
                          MASUK KE NAMPAN!
                        </>
                      ) : (
                        <>TAMBAH KE NAMPAN • {formatRupiah(variant.price * qty)}</>
                      )}
                    </button>
                  </div>
                </div>

                {/* RIGHT CURVED LINEN PARCHMENT STAGE */}
                <div className="parchment-texture relative flex min-h-[320px] items-center justify-center overflow-hidden p-6 lg:col-span-6 lg:rounded-tl-[160px] lg:rounded-bl-[160px]">
                  <div className="pointer-events-none absolute h-[280px] w-[280px] rounded-full border-2 border-dashed border-[#161412]/15 sm:h-[380px] sm:w-[380px]" />

                  <motion.div
                    initial={{ scale: 0.78, rotate: -15, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 190, damping: 20 }}
                    className="relative z-10 h-[220px] w-[220px] overflow-hidden rounded-full border-8 border-[#FFFDF9] bg-[#E9DEC9] shadow-[0_26px_60px_rgba(22,20,18,0.3)] ring-4 ring-[#C92A2A]/70 sm:h-[320px] sm:w-[320px]"
                  >
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="h-full w-full scale-105 object-cover"
                    />
                  </motion.div>

                  <div className="pointer-events-none absolute inset-0 z-20">
                    {dish.ingredients.map((ing) => (
                      <motion.div
                        key={ing.label}
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ opacity: 1, scale: 1, y: [0, -5, 0] }}
                        transition={{
                          opacity: { duration: 0.3, delay: ing.delay * 0.3 },
                          y: { repeat: Infinity, duration: 3 + ing.delay, ease: 'easeInOut' },
                        }}
                        style={{ left: ing.x, top: ing.y }}
                        className="absolute flex items-center gap-1.5 rounded-full bg-[#161412]/90 px-3 py-1.5 text-[11px] font-bold text-[#FFFDF9] shadow-lg ring-1 ring-[#EAA221]/50"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#EAA221]" />
                        {ing.label}
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* BOTTOM CLEAN MARQUEE (Only minimal scroll cue in Stage 1, ZERO overlapping pills in Stage 2!) */}
          <div className="relative z-30">
            {!isDetailOpen && (
              <motion.div
                style={{ opacity: scrollCueOpacity }}
                className="mb-2 flex justify-center"
              >
                <button
                  type="button"
                  onClick={() => scrollToStage('zoomed')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#161412]/75 px-4 py-1.5 font-mono-receipt text-[10px] font-bold tracking-[0.2em] text-[#F7BE38] uppercase ring-1 ring-[#EAA221]/40 backdrop-blur-sm transition hover:bg-[#EAA221] hover:text-[#161412]"
                >
                  SCROLL UNTUK ZOOM MENU
                  <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
                </button>
              </motion.div>
            )}

            <div className="overflow-hidden border-y border-white/10 bg-[#C92A2A] py-2.5 text-[#FFFDF9]">
              <div className="animate-marquee-left flex items-center gap-8">
                {[...HERO_MARQUEE, ...HERO_MARQUEE].map((text, idx) => (
                  <div key={idx} className="flex shrink-0 items-center gap-8">
                    <span className="font-mono-receipt text-[11px] font-bold tracking-[0.22em] uppercase">
                      {text}
                    </span>
                    <span className="text-[#F7BE38]">✦</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
