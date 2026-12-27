import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Flame,
  MapPin,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { MENU_ITEMS, formatK, formatRupiah } from '../data/menuData';
import { KhantakoLogo } from './KhantakoLogo';

interface WelcomeHeroHeaderProps {
  onQuickSelectDish?: (index: number) => void;
}

const TITLE_LETTERS = 'KHANTAKO'.split('');

const NOREN_PANELS = [
  { jp: 'たこ', sub: 'OSAKA', bg: 'bg-[#B91C1C]', text: 'text-[#FFF9EE]' },
  { jp: '焼', sub: 'FRESH', bg: 'bg-[#1C1715]', text: 'text-[#F7BE38]' },
  { jp: '大阪', sub: 'JAPAN', bg: 'bg-[#B91C1C]', text: 'text-[#FFF9EE]' },
  { jp: '味', sub: 'HALAL', bg: 'bg-[#EAA221]', text: 'text-[#161412]' },
  { jp: '서울', sub: 'KOREA', bg: 'bg-[#B91C1C]', text: 'text-[#FFF9EE]' },
  { jp: '熱々', sub: 'PANAS', bg: 'bg-[#1C1715]', text: 'text-[#F7BE38]' },
  { jp: '旨い', sub: 'LUMER', bg: 'bg-[#B91C1C]', text: 'text-[#FFF9EE]' },
];

interface HeroFeatureDish {
  code: string;
  dishIdx: number;
  name: string;
  origin: string;
  badge: string;
  hook: string;
  price: number;
  image: string;
  thumb: string;
}

const HERO_SPOTLIGHTS: HeroFeatureDish[] = [
  {
    code: '01',
    dishIdx: 3,
    name: 'CORNDOG MOZA',
    origin: 'KOREA',
    badge: 'BEST SELLER',
    hook: 'Krispi renyah, tarikan keju molor panjang.',
    price: MENU_ITEMS[3].variants[0].price,
    image: '/images/cheese-pull.jpg',
    thumb: '/images/corndog.jpg',
  },
  {
    code: '02',
    dishIdx: 0,
    name: 'TAKOYAKI',
    origin: 'JEPANG',
    badge: 'SIGNATURE',
    hook: 'Tako gurita, keju, beef, atau mix sesuka hati.',
    price: MENU_ITEMS[0].variants[0].price,
    image: '/images/takoyaki.jpg',
    thumb: '/images/takoyaki.jpg',
  },
  {
    code: '03',
    dishIdx: 1,
    name: 'OKONOMIYAKI',
    origin: 'JEPANG',
    badge: 'PORSI PADAT',
    hook: 'Martabak Jepang tebal wangi panggang + moza.',
    price: MENU_ITEMS[1].variants[0].price,
    image: '/images/okonomiyaki.jpg',
    thumb: '/images/okonomiyaki.jpg',
  },
  {
    code: '04',
    dishIdx: 2,
    name: 'TOPOKKI',
    origin: 'KOREA',
    badge: 'PEDAS SEOUL',
    hook: 'Tteok kenyal kuah gochujang pekat + odeng.',
    price: MENU_ITEMS[2].variants[0].price,
    image: '/images/topokki.jpg',
    thumb: '/images/topokki.jpg',
  },
  {
    code: '05',
    dishIdx: 6,
    name: 'DIMSUM 4 PCS',
    origin: 'DIMSUM',
    badge: 'CHILLI OIL',
    hook: 'Kukus hangat padat daging + minyak cabai wangi.',
    price: MENU_ITEMS[6].variants[0].price,
    image: '/images/dimsum.jpg',
    thumb: '/images/dimsum.jpg',
  },
];

const HERO_MARQUEE = [
  'TAKOYAKI たこ焼 • 15K',
  'OKONOMIYAKI MOZA • 20K',
  'TOPOKKI GOCHUJANG • 10K',
  'CORNDOG MOZZARELLA • 10K',
  'MAC N CHEESE • 10K',
  'BUNGEOPPANG 2 PCS • 15K',
  'DIMSUM CHILLI OIL • 20K',
  'SOSIS BAKAR JUMBO • 15K',
];

export const WelcomeHeroHeader: React.FC<WelcomeHeroHeaderProps> = ({
  onQuickSelectDish,
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isHoveringBoard, setIsHoveringBoard] = useState(false);

  // Subtle 3D tilt parallax on the center food spotlight
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 20 });
  const cardRotateY = useTransform(smoothX, [-0.5, 0.5], [-7, 7]);
  const cardRotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const stampX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const stampY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Gently cycle featured spotlight dish unless user is inspecting a plaque
  useEffect(() => {
    if (isHoveringBoard) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SPOTLIGHTS.length);
    }, 4400);
    return () => clearInterval(timer);
  }, [isHoveringBoard]);

  // Scroll parallax into Meja Bundar
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 65, damping: 22 });
  const mastheadY = useTransform(smoothScroll, [0, 1], [0, -45]);
  const stageY = useTransform(smoothScroll, [0, 1], [0, -75]);
  const norenY = useTransform(smoothScroll, [0, 1], [0, -28]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleJumpToDish = (dishIdx: number) => {
    onQuickSelectDish?.(dishIdx);
    scrollToSection('signature');
  };

  const currentDish = HERO_SPOTLIGHTS[activeIdx];

  return (
    <section
      ref={heroRef}
      id="beranda"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFF9EE] via-[#FBF1DD] to-[#F3E4C6] pt-[74px] text-[#161412]"
    >
      {/* 1. SUBTLE JAPANESE SEIGAIHA WAVE PAPER TEXTURE */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.06]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="brightHeroWave" width="64" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M0 32 A32 32 0 0 1 64 32 M10 32 A22 22 0 0 1 54 32 M20 32 A12 12 0 0 1 44 32"
              fill="none"
              stroke="#C92A2A"
              strokeWidth="1.2"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#brightHeroWave)" />
      </svg>

      {/* Subtle oversized Risograph Japanese-Korean watermark behind poster */}
      <span
        aria-hidden="true"
        className="font-brand pointer-events-none absolute top-[22%] -left-6 hidden select-none text-[180px] leading-none text-[#C92A2A]/[0.045] xl:block"
      >
        たこ焼
      </span>
      <span
        aria-hidden="true"
        className="font-brand pointer-events-none absolute right-2 bottom-[14%] hidden select-none text-[160px] leading-none text-[#161412]/[0.04] xl:block"
      >
        맛있다
      </span>

      {/* ================================================================== */}
      {/* 2. AUTHENTIC SWAYING JAPANESE NOREN STALL CURTAIN (TOP CANOPY)     */}
      {/* ================================================================== */}
      <motion.div
        aria-hidden="true"
        style={{ y: norenY }}
        className="pointer-events-none relative z-20 mx-auto hidden w-full max-w-[1380px] px-6 sm:block"
      >
        {/* Bamboo Stall Rod */}
        <div className="h-[5px] w-full rounded-full border border-[#161412] bg-gradient-to-r from-[#5A3921] via-[#8B5A2B] to-[#5A3921] shadow-sm" />
        <div className="mx-auto grid max-w-5xl grid-cols-7 gap-2 px-4">
          {NOREN_PANELS.map((panel, idx) => (
            <motion.div
              key={panel.sub}
              animate={{
                rotateX: [0, idx % 2 === 0 ? 7 : -6, 0],
                skewX: [0, idx % 2 === 0 ? 1.5 : -1.5, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: 3.6 + idx * 0.25,
                ease: 'easeInOut',
              }}
              style={{ transformOrigin: 'top center' }}
              className={`flex h-11 flex-col items-center justify-center rounded-b-xl border-x-2 border-b-2 border-[#161412] shadow-[0_6px_12px_rgba(22,20,18,0.14)] ${panel.bg} ${panel.text}`}
            >
              <span className="font-brand text-sm leading-none">{panel.jp}</span>
              <span className="mt-0.5 font-mono-receipt text-[8px] font-black tracking-[0.2em] opacity-80">
                {panel.sub}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ================================================================== */}
      {/* 3. MONUMENTAL STREET-FOOD POSTER MASTHEAD + 3-PART YATAI STAGE     */}
      {/* ================================================================== */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-center px-4 py-4 sm:px-8 lg:px-10">
        {/* TOP POSTER MASTHEAD (FULL-WIDTH — ZERO GENERIC LEFT/RIGHT SPLIT!) */}
        <motion.div
          style={{ y: mastheadY }}
          className="flex flex-col items-center text-center will-change-transform"
        >
          {/* Balanced Top Editorial Meta Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#161412] bg-[#FFFDF9] px-3 py-1 font-mono-receipt text-[10px] font-black tracking-wider text-[#161412] shadow-[2px_2px_0px_#161412]">
              <Star className="h-3 w-3 fill-[#EAA221] text-[#C92A2A]" />
              4.8 GOFOOD
            </span>
            <span className="rounded-full border-2 border-[#161412] bg-[#161412] px-3.5 py-1 font-mono-receipt text-[10px] font-extrabold tracking-[0.2em] text-[#F7BE38] uppercase">
              JAPANESE &amp; KOREAN STREET FOOD
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#161412] bg-[#FFFDF9] px-3 py-1 font-mono-receipt text-[10px] font-black tracking-wider text-[#C92A2A] shadow-[2px_2px_0px_#161412]">
              <MapPin className="h-3 w-3" />
              3 CABANG BANDUNG
            </span>
          </div>

          {/* Sculptural Full-Width KHANTAKO Poster Title + Red Hanko Stamp */}
          <div className="relative mt-2.5 flex items-center justify-center gap-3">
            <h1
              aria-label="KHANTAKO"
              className="flex flex-nowrap items-center justify-center whitespace-nowrap"
            >
              {TITLE_LETTERS.map((char, idx) => {
                const isLast = idx === TITLE_LETTERS.length - 1;
                return (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, y: 28, scale: 0.78 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 240,
                      damping: 16,
                      delay: 0.04 + idx * 0.04,
                    }}
                    whileHover={{
                      y: -8,
                      scale: 1.08,
                      transition: { type: 'spring', stiffness: 420, damping: 14 },
                    }}
                    style={{
                      textShadow: '3px 3px 0px #EAA221, 6px 6px 0px #161412',
                      fontSize: 'clamp(2.65rem, 6.2vw, 5.15rem)',
                    }}
                    className="font-brand relative inline-block cursor-default leading-none text-[#C92A2A] select-none"
                  >
                    {char}
                    {isLast && (
                      <motion.span
                        animate={{ y: [0, -5, 0], rotate: [-6, 6, -6] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                        className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2"
                      >
                        <Flame className="h-5 w-5 fill-[#EAA221] text-[#C92A2A] sm:h-6 sm:w-6" />
                      </motion.span>
                    )}
                  </motion.span>
                );
              })}
            </h1>

            {/* Authentic Tilted Red Hanko Seal Stamp */}
            <motion.div
              initial={{ scale: 1.5, opacity: 0, rotate: -18 }}
              animate={{ scale: 1, opacity: 1, rotate: -6 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.4 }}
              className="hidden shrink-0 flex-col items-center justify-center rounded-xl border-2 border-[#C92A2A] bg-[#FFFDF9]/90 px-2 py-1 text-center shadow-[2px_2px_0px_#C92A2A] md:flex"
            >
              <span className="font-brand text-sm leading-none text-[#C92A2A]">味</span>
              <span className="mt-0.5 font-mono-receipt text-[8px] leading-none font-black text-[#C92A2A]">
                100% HALAL
              </span>
            </motion.div>
          </div>
        </motion.div>

        {/* ================================================================ */}
        {/* MAIN 3-PART ASYMMETRIC YATAI POSTER STAGE (NON-PASARAN!)         */}
        {/* ================================================================ */}
        <motion.div
          style={{ y: stageY }}
          className="mt-5 grid grid-cols-1 items-center gap-5 will-change-transform lg:mt-6 lg:grid-cols-12 lg:gap-6"
        >
          {/* COL 1 (4 Cols): TACTILE STREET-FOOD BOOTH TICKET + CTAs */}
          <div className="order-2 lg:order-1 lg:col-span-4">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.15 }}
              whileHover={{ rotate: 0 }}
              className="relative rounded-[26px] border-2 border-[#161412] bg-[#FFFDF9] p-5 shadow-[7px_7px_0px_#C92A2A] transition-transform lg:-rotate-[1deg]"
            >
              {/* Top ticket stub strip */}
              <div className="flex items-center justify-between border-b-2 border-dashed border-[#161412]/15 pb-3">
                <div className="flex items-center gap-2">
                  <KhantakoLogo variant="icon" className="h-8 w-8" />
                  <span className="font-mono-receipt text-[10px] font-black tracking-[0.18em] text-[#C92A2A] uppercase">
                    BOOTH TICKET • 2026
                  </span>
                </div>
                <span className="rounded-md bg-[#EAA221]/25 px-2 py-0.5 font-mono-receipt text-[10px] font-black text-[#8A5400]">
                  HARGA LAPAK
                </span>
              </div>

              <p className="mt-3.5 text-base leading-snug font-extrabold text-[#161412] sm:text-lg">
                Dimasak dadakan dari pan — mulai{' '}
                <span className="text-[#C92A2A]">Rp 10.000</span>, bebas mix isian &amp; saus.
              </p>

              {/* Compact 3-Metric Ticket Stub */}
              <div className="mt-4 grid grid-cols-3 divide-x divide-[#161412]/15 rounded-2xl border border-[#161412]/15 bg-[#F6EFE2] py-2.5 text-center">
                <div>
                  <p className="font-display text-2xl leading-none text-[#C92A2A]">8</p>
                  <p className="mt-0.5 font-mono-receipt text-[9px] font-bold text-[#161412]/70 uppercase">
                    Menu Utama
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl leading-none text-[#161412]">17</p>
                  <p className="mt-0.5 font-mono-receipt text-[9px] font-bold text-[#161412]/70 uppercase">
                    Varian Porsi
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl leading-none text-[#161412]">3</p>
                  <p className="mt-0.5 font-mono-receipt text-[9px] font-bold text-[#161412]/70 uppercase">
                    Cabang BDG
                  </p>
                </div>
              </div>

              {/* Bold Tactile CTAs */}
              <div className="mt-4 space-y-2.5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => scrollToSection('signature')}
                  className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#161412] bg-[#C92A2A] px-5 py-3 text-xs font-extrabold tracking-wider text-[#FFFDF9] uppercase shadow-[4px_4px_0px_#161412] transition hover:bg-[#161412] hover:text-[#F7BE38]"
                >
                  <UtensilsCrossed className="h-4 w-4" />
                  Putar Meja 8 Menu
                  <ArrowDown className="h-4 w-4" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => scrollToSection('rakit-jajan')}
                  className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#161412] bg-[#EAA221] px-5 py-3 text-xs font-extrabold tracking-wider text-[#161412] uppercase shadow-[4px_4px_0px_#161412] transition hover:bg-[#F7BE38]"
                >
                  Rakit Nampan &amp; Patungan
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </div>
            </motion.div>
          </div>

          {/* COL 2 (4 Cols): INTERACTIVE 3D-TILT HERO FOOD SPOTLIGHT */}
          <div
            className="order-1 flex justify-center lg:order-2 lg:col-span-4"
            style={{ perspective: '1200px' }}
          >
            <motion.div
              style={{ rotateX: cardRotateX, rotateY: cardRotateY }}
              onMouseEnter={() => setIsHoveringBoard(true)}
              onMouseLeave={() => setIsHoveringBoard(false)}
              className="relative w-full max-w-[360px] will-change-transform"
            >
              {/* Floating Live Price Wax Stamp */}
              <motion.div
                style={{ x: stampX, y: stampY }}
                animate={{ rotate: [-6, -2, -6] }}
                transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                className="pointer-events-none absolute -top-4 -right-3 z-30 flex h-18 w-18 flex-col items-center justify-center rounded-full border-2 border-[#161412] bg-[#EAA221] text-center shadow-[4px_4px_0px_#161412]"
              >
                <span className="font-mono-receipt text-[8px] font-black text-[#161412]/75 uppercase">
                  MULAI
                </span>
                <span className="font-display text-xl leading-none text-[#161412]">
                  {formatK(currentDish.price)}
                </span>
              </motion.div>

              {/* Sculpted Arch Spotlight Frame */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => handleJumpToDish(currentDish.dishIdx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleJumpToDish(currentDish.dishIdx);
                }}
                className="group relative h-[320px] w-full cursor-pointer overflow-hidden rounded-t-[140px] rounded-b-[28px] border-[3px] border-[#161412] bg-[#161412] shadow-[10px_10px_0px_#161412] sm:h-[365px]"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentDish.code}
                    src={currentDish.image}
                    alt={currentDish.name}
                    initial={{ opacity: 0, scale: 1.12 }}
                    animate={{ opacity: 1, scale: 1.03 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </AnimatePresence>

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161412]/95 via-[#161412]/20 to-transparent" />

                {/* Bottom Dish Info Overlay */}
                <div className="absolute right-0 bottom-0 left-0 p-5 text-[#FFFDF9]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentDish.code}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full bg-[#C92A2A] px-2.5 py-0.5 font-mono-receipt text-[9px] font-black text-white">
                          {currentDish.badge}
                        </span>
                        <span className="rounded-full bg-white/15 px-2 py-0.5 font-mono-receipt text-[9px] font-bold text-[#F7BE38] backdrop-blur-sm">
                          {currentDish.origin}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-baseline justify-between gap-2">
                        <h2 className="font-display text-3xl leading-none tracking-wide uppercase">
                          {currentDish.name}
                        </h2>
                        <span className="inline-flex shrink-0 items-center gap-0.5 font-mono-receipt text-[10px] font-extrabold text-[#F7BE38] group-hover:underline">
                          Intip
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#E9DEC9]/85">{currentDish.hook}</p>
                    </motion.div>
                  </AnimatePresence>

                  {/* Spotlight Progress Indicators */}
                  <div className="mt-3 flex items-center gap-1.5">
                    {HERO_SPOTLIGHTS.map((d, idx) => (
                      <button
                        key={d.code}
                        type="button"
                        aria-label={`Lihat ${d.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveIdx(idx);
                        }}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === activeIdx
                            ? 'w-7 bg-[#EAA221]'
                            : 'w-2 bg-white/35 hover:bg-white/70'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* COL 3 (4 Cols): INTERACTIVE OSAKA "KIFUDA" HANGING MENU PLAQUES */}
          <div
            onMouseEnter={() => setIsHoveringBoard(true)}
            onMouseLeave={() => setIsHoveringBoard(false)}
            className="order-3 lg:col-span-4"
          >
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.22 }}
              className="rounded-[26px] border-2 border-[#161412] bg-[#1B1614] p-4 text-[#FFFDF9] shadow-[7px_7px_0px_#EAA221]"
            >
              <div className="mb-3 flex items-center justify-between border-b border-white/12 pb-2.5">
                <span className="font-mono-receipt text-[10px] font-extrabold tracking-[0.2em] text-[#F7BE38] uppercase">
                  PAPAN MENU HARI INI
                </span>
                <span className="font-mono-receipt text-[9px] font-bold text-[#E9DEC9]/65">
                  ARAHKAN / KLIK
                </span>
              </div>

              <div className="space-y-2">
                {HERO_SPOTLIGHTS.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <motion.button
                      key={item.code}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onFocus={() => setActiveIdx(idx)}
                      onClick={() => handleJumpToDish(item.dishIdx)}
                      whileHover={{ x: 4 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                      className={`group flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2 text-left transition ${
                        isActive
                          ? 'border-[#EAA221] bg-[#FFF9EE] text-[#161412] shadow-[3px_3px_0px_#C92A2A]'
                          : 'border-white/10 bg-white/[0.05] text-[#FFFDF9] hover:border-white/30'
                      }`}
                    >
                      {/* Hanging Brass Eyelet Dot */}
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          isActive ? 'bg-[#C92A2A]' : 'bg-[#EAA221]/50'
                        }`}
                      />
                      <img
                        src={item.thumb}
                        alt={item.name}
                        className="h-9 w-9 shrink-0 rounded-lg border border-[#161412]/25 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-mono-receipt text-[9px] font-black ${
                              isActive ? 'text-[#C92A2A]' : 'text-[#F7BE38]/75'
                            }`}
                          >
                            {item.code}
                          </span>
                          <p className="truncate text-xs font-extrabold">{item.name}</p>
                        </div>
                        <p
                          className={`truncate text-[10px] ${
                            isActive ? 'text-[#161412]/70' : 'text-[#E9DEC9]/60'
                          }`}
                        >
                          {item.badge}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 font-mono-receipt text-xs font-black ${
                          isActive ? 'text-[#C92A2A]' : 'text-[#F7BE38]'
                        }`}
                      >
                        {formatRupiah(item.price)}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* 4. CRISP BOTTOM STREET-FOOD MARQUEE RIBBON */}
      <div className="relative z-20 mt-4 overflow-hidden border-t-2 border-[#161412] bg-[#C92A2A] py-2.5 text-[#FFFDF9]">
        <div className="animate-marquee-slow flex items-center gap-8 whitespace-nowrap">
          {[...HERO_MARQUEE, ...HERO_MARQUEE].map((text, idx) => (
            <span
              key={idx}
              className="flex shrink-0 items-center gap-8 font-mono-receipt text-[11px] font-extrabold tracking-[0.22em] uppercase"
            >
              <span>{text}</span>
              <span className="text-[#F7BE38]">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
