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
  MapPin,
  Sparkles,
  Star,
} from 'lucide-react';
import { MENU_ITEMS } from '../data/menuData';

interface WelcomeHeroHeaderProps {
  onQuickSelectDish?: (index: number) => void;
}

const TITLE_LETTERS = 'KHANTAKO'.split('');

const BRAND_TICKER = [
  'JAPANESE & KOREAN STREET FOOD',
  'DIMASAK DADAKAN DARI PAN PANAS',
  '100% BAHAN HALAL',
  '5 CABANG BANDUNG & GARUT: GADING TUTUKA • JUNTI ASRI • MIKO MALL • PODOMORO • CITYMALL GARUT LT. 1',
  'RACIK ISIAN & SAUS SESUKA HATI',
  '20+ EVENT BESAR BANDUNG & JABAR',
];

const SHORT_NAMES: Record<string, string> = {
  takoyaki: 'Takoyaki',
  okonomiyaki: 'Okonomiyaki',
  topokki: 'Topokki',
  corndog: 'Corndog',
  'mac-n-cheese': 'Mac n Cheese',
  bungeoppang: 'Bungeoppang',
  dimsum: 'Dimsum',
};

const SAKURA_PETALS = [
  { left: '46%', top: '14%', size: 14, dur: 8.5, delay: 0.2, dx: 26 },
  { left: '54%', top: '26%', size: 11, dur: 9.8, delay: 1.4, dx: -22 },
  { left: '66%', top: '12%', size: 13, dur: 7.9, delay: 0.8, dx: 28 },
  { left: '78%', top: '22%', size: 12, dur: 9.1, delay: 2.1, dx: -18 },
  { left: '90%', top: '18%', size: 15, dur: 10.2, delay: 0.5, dx: -26 },
  { left: '12%', top: '18%', size: 12, dur: 9.4, delay: 1.7, dx: 20 },
  { left: '58%', top: '58%', size: 10, dur: 8.2, delay: 2.8, dx: 18 },
  { left: '84%', top: '62%', size: 13, dur: 9.6, delay: 1.0, dx: -20 },
];

const STEAM_PUFFS = [
  { left: '34.4%', top: '55.5%', delay: 0, dur: 3.4, dx: -6 },
  { left: '35.6%', top: '55.2%', delay: 1.1, dur: 3.8, dx: 7 },
  { left: '33.3%', top: '56.0%', delay: 2.2, dur: 3.2, dx: -4 },
];

const LANTERN_GLOWS = [
  { left: '7.5%', top: '50.2%', size: '9%', delay: 0 },
  { left: '21.1%', top: '46.8%', size: '11%', delay: 0.8 },
  { left: '44.6%', top: '51.6%', size: '9%', delay: 1.5 },
];

const ORIGIN_LABEL: Record<string, string> = {
  JEPANG: 'Jepang',
  KOREA: 'Korea',
  COMFORT: 'Favorit',
  DIMSUM: 'Kukus',
};

// 6 balanced spacious hexagonal slots surrounding the featured center plate (7 menus total, zero overlap!)
const SATELLITE_SLOTS = [
  { x: 18, y: 14, size: 58, blur: false, delay: 0.0, dur: 4.4 },
  { x: 82, y: 14, size: 58, blur: false, delay: 0.3, dur: 4.6 },
  { x: 94, y: 46, size: 52, blur: true, delay: 0.6, dur: 5.0 },
  { x: 82, y: 78, size: 58, blur: false, delay: 0.9, dur: 5.1 },
  { x: 18, y: 78, size: 58, blur: false, delay: 0.4, dur: 4.8 },
  { x: 6, y: 46, size: 52, blur: true, delay: 0.2, dur: 4.5 },
];

export const WelcomeHeroHeader: React.FC<WelcomeHeroHeaderProps> = ({
  onQuickSelectDish,
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const titleRowRef = useRef<HTMLHeadingElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [activeDishIdx, setActiveDishIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeLetterIdx, setActiveLetterIdx] = useState(TITLE_LETTERS.length - 1);

  // Single persistent GPU-driven flame gliding smoothly across letters with real velocity lean!
  const flameTargetX = useMotionValue(0);
  const flameX = useSpring(flameTargetX, { stiffness: 165, damping: 20, mass: 0.7 });
  const flameLean = useTransform(
    flameX,
    (latest) => Math.max(-22, Math.min(22, (flameTargetX.get() - latest) * 0.42))
  );
  const flameLeanSmooth = useSpring(flameLean, { stiffness: 220, damping: 18 });
  const [flameReady, setFlameReady] = useState(false);

  const moveFlameToLetter = (idx: number) => {
    setActiveLetterIdx(idx);
    const row = titleRowRef.current;
    const el = letterRefs.current[idx];
    if (!row || !el) return;
    const rowRect = row.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const target = elRect.left - rowRect.left + elRect.width / 2;
    if (!flameReady) {
      flameTargetX.set(target);
      flameX.jump(target);
      setFlameReady(true);
    } else {
      flameTargetX.set(target);
    }
  };

  useEffect(() => {
    const syncToLastO = () => moveFlameToLetter(TITLE_LETTERS.length - 1);
    const id = window.setTimeout(syncToLastO, 180);
    document.fonts?.ready?.then(syncToLastO);
    window.addEventListener('resize', syncToLastO);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('resize', syncToLastO);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gentle auto-dance of the golden flame across KHANTAKO letters on touch/mobile so the wordmark stays lively!
  useEffect(() => {
    if (isPaused) return;
    const sequence = [7, 0, 2, 4, 7];
    let step = 0;
    const timer = window.setInterval(() => {
      step = (step + 1) % sequence.length;
      moveFlameToLetter(sequence[step]);
    }, 2600);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused]);

  // Silky 3D cursor parallax depth between stall backdrop and floating dish constellation
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 65, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 65, damping: 22 });
  const sceneShiftX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const sceneShiftY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);
  const orbitShiftX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const orbitShiftY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const titleShiftX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const titleShiftY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Gentle auto-drift through all 8 dishes like a cinematic reel
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveDishIdx((prev) => (prev + 1) % MENU_ITEMS.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 60, damping: 24 });
  const bgScale = useTransform(smoothScroll, [0, 1], [1.02, 1.1]);
  const contentY = useTransform(smoothScroll, [0, 1], [0, -36]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleJumpToDish = (idx: number) => {
    setActiveDishIdx(idx);
    onQuickSelectDish?.(idx);
    scrollToSection('signature');
  };

  const activeDish = MENU_ITEMS[activeDishIdx];

  // Build ordered list of the other 7 satellite dishes relative to the active hero dish
  const satellites = Array.from({ length: MENU_ITEMS.length - 1 }, (_, offset) => {
    const idx = (activeDishIdx + 1 + offset) % MENU_ITEMS.length;
    return { item: MENU_ITEMS[idx], idx, slot: SATELLITE_SLOTS[offset] };
  });

  return (
    <section
      ref={heroRef}
      id="beranda"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#1D0F0C] pt-[82px] text-[#FFFDF9] sm:pt-[110px] xl:pt-[74px]"
    >
      {/* ================================================================== */}
      {/* 1. 16:9 IMAGE-LOCKED SUNSET JAPANESE YATAI STALL + CHEF + LOGO     */}
      {/* ================================================================== */}
      <div
        aria-hidden="true"
        style={{ containerType: 'size' }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          style={{
            x: sceneShiftX,
            y: sceneShiftY,
            scale: bgScale,
            width: 'max(100cqw, calc(100cqh * 16 / 9))',
            height: 'max(100cqh, calc(100cqw * 9 / 16))',
            left: '50%',
            top: '50%',
            translate: '-50% -50%',
          }}
          className="relative hidden will-change-transform lg:block"
        >
          {/* Base Sunset Japanese Yatai Illustration with Chef + Exact Inset KHANTAKO Signboard */}
          <img
            src="/images/khantako-hero-yatai-chef-signed.jpg"
            alt=""
            draggable={false}
            className="h-full w-full object-cover select-none"
          />

          {/* Subtle Breathing Warm Red Lantern Glow Halos */}
          {LANTERN_GLOWS.map((l, idx) => (
            <div
              key={idx}
              style={{
                left: l.left,
                top: l.top,
                width: l.size,
                aspectRatio: '1 / 1',
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute"
            >
              <motion.span
                animate={{ opacity: [0.26, 0.48, 0.26], scale: [0.95, 1.08, 0.95] }}
                transition={{
                  repeat: Infinity,
                  duration: 2.8 + idx * 0.5,
                  delay: l.delay,
                  ease: 'easeInOut',
                }}
                style={{
                  background:
                    'radial-gradient(circle, rgba(255,115,45,0.65) 0%, rgba(201,42,42,0.26) 45%, transparent 72%)',
                }}
                className="block h-full w-full rounded-full mix-blend-screen blur-md"
              />
            </div>
          ))}

          {/* Live Rising Hot Steam Puffs from the Chef's Sizzling Takoyaki Pan */}
          {STEAM_PUFFS.map((puff, idx) => (
            <div
              key={idx}
              style={{
                left: puff.left,
                top: puff.top,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute"
            >
              <motion.span
                animate={{
                  y: [0, -34, -56],
                  x: [0, puff.dx, puff.dx * 1.4],
                  scale: [0.65, 1.25, 1.7],
                  opacity: [0, 0.42, 0],
                }}
                transition={{
                  repeat: Infinity,
                  duration: puff.dur,
                  delay: puff.delay,
                  ease: 'easeOut',
                }}
                className="block h-7 w-7 rounded-full bg-[#FFF5DF]/80 blur-md"
              />
            </div>
          ))}

          {/* Floating Sakura Petals Drifting Across the Sunset Sky */}
          {SAKURA_PETALS.map((petal, idx) => (
            <motion.svg
              key={idx}
              width={petal.size}
              height={petal.size}
              viewBox="0 0 24 24"
              fill="none"
              animate={{
                y: [0, 48, 96],
                x: [0, petal.dx, petal.dx * 0.4],
                rotate: [0, idx % 2 === 0 ? 110 : -110, idx % 2 === 0 ? 220 : -220],
                opacity: [0.25, 0.85, 0.2],
              }}
              transition={{
                repeat: Infinity,
                duration: petal.dur,
                delay: petal.delay,
                ease: 'easeInOut',
              }}
              style={{ left: petal.left, top: petal.top }}
              className="absolute"
            >
              <path
                d="M12 2C15.2 6.2 20.4 9 19 15C17.8 19.2 14.4 21 12 22C9.6 21 6.2 19.2 5 15C3.6 9 8.8 6.2 12 2Z"
                fill="#F7A8B8"
              />
            </motion.svg>
          ))}
        </motion.div>

        {/* Mobile / Tablet Responsive Scene Backdrop — ONE unified full-bleed yatai poster */}
        <div className="relative h-full w-full lg:hidden">
          <img
            src="/images/khantako-hero-yatai-chef-signed.jpg"
            alt="Kedai Jepang Khantako dengan Koki Memasak"
            className="h-full w-full object-cover object-[27%_38%]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1D0F0C]/68 via-[#1D0F0C]/34 to-[#160B09]/88" />
        </div>

        {/* Soft Airy Twilight Scrim — preserves golden sunset glow while lifting crisp text */}
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-transparent via-transparent via-[48%] to-[#1B0D0B]/48 lg:block" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#1B0D0B]/58 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#160B09]/76 to-transparent" />
      </div>

      {/* ================================================================== */}
      {/* 2. AIRY CINEMATIC FOREGROUND: CLEAR YATAI | FLOATING DISH ORBIT    */}
      {/* ================================================================== */}
      <motion.div
        style={{ y: contentY }}
        className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-4 py-3 sm:px-8 sm:py-6 lg:px-14"
      >
        <div className="grid w-full grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-4">
          {/* LEFT HALF (Desktop only): Clear unobstructed Japanese yatai stall with chef + logo */}
          <div className="hidden flex-col items-center lg:col-span-6 lg:flex" />

          {/* RIGHT HALF: Poetic Editorial Headline + Dreamy Floating Dish Constellation */}
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="flex flex-col items-center text-center lg:col-span-6 lg:items-center"
          >
            {/* Airy Japanese-Korean Seal Subtitle — lifted cleanly above UMAMI & flame (zero overlap!) */}
            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="relative z-20 mb-4 font-mono-receipt text-[10px] font-bold tracking-[0.34em] text-[#FDE6A8] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)] sm:mb-5 sm:text-[10.5px] xl:mb-6"
            >
              大阪 × 서울 • BANDUNG
            </motion.p>

            {/* Bold Metallic-Gold KHANTAKO Wordmark + Giant Shadowy UMAMI Backdrop + Cursor-Tracking Flame */}
            <motion.div
              style={{ x: titleShiftX, y: titleShiftY }}
              className="relative mt-1 will-change-transform"
            >
              {/* Giant Shadowy Translucent "UMAMI" Watermark Behind KHANTAKO */}
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute top-1/2 left-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap select-none text-[#FFE8B3]/[0.20] drop-shadow-[0_10px_28px_rgba(20,8,6,0.65)]"
                style={{
                  fontFamily: '"Anton", "Bricolage Grotesque", sans-serif',
                  fontSize: 'clamp(4.9rem, 20vw, 11.2rem)',
                  letterSpacing: '0.14em',
                  paddingLeft: '0.14em',
                  lineHeight: 0.82,
                  WebkitTextStroke: '1.25px rgba(247, 190, 56, 0.42)',
                }}
              >
                UMAMI
              </motion.span>

              <h1
                ref={titleRowRef}
                aria-label="KHANTAKO UMAMI"
                onMouseLeave={() => moveFlameToLetter(TITLE_LETTERS.length - 1)}
                className="relative z-10 flex flex-nowrap items-center justify-center whitespace-nowrap"
                style={{
                  fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif',
                  fontWeight: 800,
                  letterSpacing: '0.03em',
                  paddingLeft: '0.03em',
                  fontSize: 'clamp(2.65rem, 9.2vw, 6.45rem)',
                  lineHeight: 0.94,
                }}
              >
                {/* SINGLE PERSISTENT GPU-ACCELERATED GRADIENT FLAME (ZERO REMOUNT, 60FPS GLIDE + AIR-TRAIL LEAN!) */}
                <motion.div
                  aria-hidden="true"
                  style={{
                    x: flameX,
                    rotate: flameLeanSmooth,
                    opacity: flameReady ? 1 : 0,
                    transformOrigin: 'bottom center',
                    marginLeft: '-0.28em',
                  }}
                  className="pointer-events-none absolute -top-[0.46em] left-0 z-20 will-change-transform"
                >
                  <div className="relative flex h-[0.56em] w-[0.56em] items-center justify-center">
                    {/* Soft Warm Amber Ember Glow Aura */}
                    <motion.span
                      animate={{ opacity: [0.45, 0.8, 0.45], scale: [0.9, 1.15, 0.9] }}
                      transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                      className="absolute inset-0 rounded-full bg-[#F7BE38]/55 blur-md"
                    />

                    {/* Tiny Rising Golden Spark */}
                    <motion.span
                      animate={{
                        y: [0, -14, -22],
                        x: [0, 3, -2],
                        opacity: [0, 0.95, 0],
                        scale: [0.4, 1, 0.2],
                      }}
                      transition={{ repeat: Infinity, duration: 1.8, ease: 'easeOut' }}
                      className="absolute top-[12%] left-[52%] h-[0.06em] w-[0.06em] rounded-full bg-[#FFF7D6] shadow-[0_0_6px_#F7BE38]"
                    />

                    {/* Sleek Layered Gradient Flame SVG */}
                    <motion.svg
                      viewBox="0 0 40 44"
                      animate={{
                        scaleY: [1, 1.07, 0.97, 1.04, 1],
                        scaleX: [1, 0.96, 1.03, 0.98, 1],
                        rotate: [-2.5, 2.5, -1.5, 2, -2.5],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.85,
                        ease: 'easeInOut',
                      }}
                      style={{ transformOrigin: 'bottom center' }}
                      className="relative h-full w-full drop-shadow-[0_0_12px_rgba(247,190,56,0.85)]"
                    >
                      <defs>
                        <linearGradient id="khantakoFlameOuter" x1="20" y1="3" x2="20" y2="39" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#FFE58F" />
                          <stop offset="48%" stopColor="#F7BE38" />
                          <stop offset="100%" stopColor="#D9480F" />
                        </linearGradient>
                        <linearGradient id="khantakoFlameInner" x1="20" y1="15" x2="20" y2="36" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#FFFDF2" />
                          <stop offset="55%" stopColor="#FFD43B" />
                          <stop offset="100%" stopColor="#C92A2A" />
                        </linearGradient>
                      </defs>
                      {/* Outer graceful teardrop flame */}
                      <path
                        fill="url(#khantakoFlameOuter)"
                        d="M20 3C20 3 31 14 31 24.5C31 32 26.2 38 20 38C13.8 38 9 32 9 24.5C9 19.6 11.8 14.8 14.4 12.6C14.2 15.6 15.8 17.8 17.6 18.2C16.2 13 20 3 20 3Z"
                      />
                      {/* Warm glowing inner core */}
                      <path
                        fill="url(#khantakoFlameInner)"
                        d="M20 16C20 16 25.5 21.6 25.5 27C25.5 31.2 23.1 34.4 20 34.4C16.9 34.4 14.5 31.2 14.5 27C14.5 23.2 17.6 18.8 20 16Z"
                      />
                    </motion.svg>
                  </div>
                </motion.div>

                {TITLE_LETTERS.map((char, idx) => {
                  const isFlameHere = activeLetterIdx === idx;
                  return (
                    <span
                      key={idx}
                      ref={(el) => {
                        letterRefs.current[idx] = el;
                      }}
                      onMouseEnter={() => moveFlameToLetter(idx)}
                      onClick={() => moveFlameToLetter(idx)}
                      className="relative inline-block cursor-pointer"
                    >
                      <motion.span
                        initial={{ opacity: 0, y: 18, scale: 0.9 }}
                        animate={{
                          opacity: 1,
                          y: isFlameHere ? -4 : 0,
                          scale: isFlameHere ? 1.06 : 1,
                        }}
                        transition={{
                          type: 'spring',
                          stiffness: 260,
                          damping: 16,
                        }}
                        whileHover={{
                          y: -6,
                          scale: 1.08,
                          transition: { type: 'spring', stiffness: 400, damping: 14 },
                        }}
                        className="khantako-gold-serif inline-block leading-none select-none"
                      >
                        {char}
                      </motion.span>
                    </span>
                  );
                })}
              </h1>
            </motion.div>

            {/* Editorial Open-Air UMAMI Acronym Ribbon (Delicate gold hairlines + serif monogram initials — zero clunky box!) */}
            <div className="relative mt-2.5 flex flex-col items-center sm:mt-3">
              {/* Top tapered golden hairline with tiny center diamond */}
              <div aria-hidden="true" className="flex w-44 items-center justify-center gap-2 sm:w-72">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#F7BE38]/75" />
                <span className="h-1.5 w-1.5 rotate-45 bg-[#F7BE38] shadow-[0_0_8px_#F7BE38]" />
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#F7BE38]/75" />
              </div>

              {/* Airy Serif-Initial Acronym Text floating cleanly over soft sunset scrim */}
              <div
                className="my-1.5 flex flex-col items-center gap-0.5 px-3 text-[9.5px] leading-snug font-medium tracking-[0.03em] text-[#FFF4DC] sm:flex-row sm:gap-2.5 sm:px-4 sm:text-[11.5px] xl:text-[12.5px]"
                style={{
                  textShadow: '0 2px 12px rgba(18, 8, 6, 0.95), 0 1px 3px rgba(18, 8, 6, 0.95)',
                }}
              >
                <div className="flex items-center gap-2 whitespace-nowrap sm:gap-2.5">
                  <span>
                    <em className="font-serif-italic mr-[0.5px] text-[1.18em] font-bold text-[#F7BE38] not-italic">U</em>MKM Digital
                  </span>
                  <span aria-hidden="true" className="text-[7px] text-[#F7BE38]/75">✦</span>
                  <span>
                    <em className="font-serif-italic mr-[0.5px] text-[1.18em] font-bold text-[#F7BE38] not-italic">M</em>enu Interaktif
                  </span>
                  <span aria-hidden="true" className="text-[7px] text-[#F7BE38]/75">✦</span>
                  <span>
                    <em className="font-serif-italic mr-[0.5px] text-[1.18em] font-bold text-[#F7BE38] not-italic">A</em>tur Nampan
                  </span>
                </div>
                <span aria-hidden="true" className="hidden text-[7px] text-[#F7BE38]/75 sm:inline">✦</span>
                <div className="flex items-center gap-2 whitespace-nowrap sm:gap-2.5">
                  <span>
                    <em className="font-serif-italic mr-[0.5px] text-[1.18em] font-bold text-[#F7BE38] not-italic">M</em>aps 5 Cabang
                  </span>
                  <span aria-hidden="true" className="text-[7px] text-[#F7BE38]/75">✦</span>
                  <span>
                    <em className="font-serif-italic mr-[0.5px] text-[1.18em] font-bold text-[#F7BE38] not-italic">I</em>ntelijen AI
                  </span>
                </div>
              </div>

              {/* Bottom delicate fading golden hairline */}
              <div
                aria-hidden="true"
                className="h-px w-36 bg-gradient-to-r from-transparent via-[#F7BE38]/55 to-transparent sm:w-60"
              />
            </div>

            {/* -------------------------------------------------------------- */}
            {/* AESTHETIC FLOATING SUNSET DISH CONSTELLATION (NO BOXY GRID!)   */}
            {/* -------------------------------------------------------------- */}
            <motion.div
              style={{ x: orbitShiftX, y: orbitShiftY }}
              className="relative mt-1 h-[212px] w-full max-w-[330px] will-change-transform sm:mt-1.5 sm:h-[255px] sm:max-w-[420px] xl:mt-2 xl:h-[315px] xl:max-w-[500px]"
            >
              {/* Delicate Dashed Orbital Halo Rings drifting quietly over sunset sky */}
              <motion.span
                aria-hidden="true"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 58, ease: 'linear' }}
                className="pointer-events-none absolute top-[44%] left-1/2 h-[170px] w-[170px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#F7BE38]/32 sm:h-[268px] sm:w-[268px]"
              />
              <motion.span
                aria-hidden="true"
                animate={{ rotate: -360 }}
                transition={{ repeat: Infinity, duration: 76, ease: 'linear' }}
                className="pointer-events-none absolute top-[44%] left-1/2 h-[206px] w-[278px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FFF5DF]/14 sm:h-[310px] sm:w-[440px]"
              />

              {/* Warm Golden Radial Bloom Behind Center Featured Dish */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[44%] left-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F7BE38]/24 blur-3xl"
              />

              {/* 6 Drifting Floating Porcelain Satellite Plates (Subtle & Poetic) */}
              {satellites.map(({ item, idx, slot }) => (
                <div
                  key={item.id}
                  style={{
                    left: `${slot.x}%`,
                    top: `${slot.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="absolute z-10"
                >
                  <button
                    type="button"
                    onClick={() => setActiveDishIdx(idx)}
                    onDoubleClick={() => handleJumpToDish(idx)}
                    title={item.name}
                    className="group relative flex flex-col items-center focus:outline-none"
                  >
                    <motion.div
                      animate={{ y: [0, slot.blur ? -6 : -8, 0] }}
                      transition={{
                        repeat: Infinity,
                        duration: slot.dur,
                        delay: slot.delay,
                        ease: 'easeInOut',
                      }}
                      style={{ width: slot.size, height: slot.size }}
                      className={`scale-[0.72] overflow-hidden rounded-full border-2 border-[#FFF8E8]/70 bg-[#241F1B] shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition-all duration-300 group-hover:scale-110 group-hover:border-[#F7BE38] group-hover:opacity-100 sm:scale-100 sm:group-hover:scale-118 ${
                        slot.blur ? 'opacity-72' : 'opacity-92'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        draggable={false}
                        className="h-full w-full scale-108 object-cover"
                      />
                    </motion.div>

                    {/* Whisper label appears smoothly only on hover — clean dish name without upfront price! */}
                    <span className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1B0D0B]/80 px-2.5 py-0.5 font-mono-receipt text-[8.5px] font-bold tracking-wider text-[#FDE6A8] opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:-bottom-6 group-hover:opacity-100">
                      {SHORT_NAMES[item.id] ?? item.name}
                    </span>
                  </button>
                </div>
              ))}

              {/* CENTER FEATURED FLOATING PLATE (Crisp, Luminous, Clickable!) */}
              <div
                style={{
                  left: '50%',
                  top: '44%',
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-20 flex flex-col items-center"
              >
                <motion.button
                  type="button"
                  onClick={() => handleJumpToDish(activeDishIdx)}
                  animate={{ y: [0, -7, 0] }}
                  transition={{ repeat: Infinity, duration: 4.2, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.96 }}
                  aria-label={`Lihat ${activeDish.name} di meja menu`}
                  className="group relative h-[92px] w-[92px] overflow-hidden rounded-full border-[2.5px] border-[#FFFDF9] bg-[#241F1B] shadow-[0_20px_44px_rgba(0,0,0,0.58),0_0_0_3.5px_rgba(247,190,56,0.45)] sm:h-[150px] sm:w-[150px] sm:border-[3.5px] sm:shadow-[0_24px_54px_rgba(0,0,0,0.58),0_0_0_5px_rgba(247,190,56,0.45)]"
                >
                  <AnimatePresence initial={false}>
                    <motion.img
                      key={activeDish.id}
                      src={activeDish.image}
                      alt={activeDish.name}
                      initial={{ opacity: 0, scale: 1.16, rotate: -6 }}
                      animate={{ opacity: 1, scale: 1.08, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.9, rotate: 6 }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </AnimatePresence>
                </motion.button>

                {/* Minimalist Floating Poetic Caption Beneath Center Plate (NO Heavy Box!) */}
                <div className="relative mt-3 flex min-h-[42px] w-[220px] flex-col items-center justify-start">
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={activeDish.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.32 }}
                      className="absolute inset-x-0 top-0 flex flex-col items-center"
                    >
                      <span
                        style={{
                          fontFamily: '"Playfair Display", Georgia, serif',
                          letterSpacing: '0.08em',
                        }}
                        className="text-[15px] leading-none font-semibold text-[#FFF8EC] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-xl"
                      >
                        {SHORT_NAMES[activeDish.id] ?? activeDish.name}
                      </span>
                      <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#F7BE38]/35 bg-[#1B0D0B]/68 px-3 py-0.5 font-mono-receipt text-[9px] font-semibold tracking-[0.18em] text-[#FDE6A8] uppercase backdrop-blur-md">
                        <span>{activeDish.code}</span>
                        <span className="text-white/35">•</span>
                        <span>{ORIGIN_LABEL[activeDish.origin] ?? activeDish.origin}</span>
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>

            {/* Delicate 7-dot Reel Indicator */}
            <div className="mt-0.5 flex items-center gap-1.5">
              {MENU_ITEMS.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveDishIdx(idx)}
                  aria-label={`Tampilkan ${m.name}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeDishIdx
                      ? 'w-6 bg-[#F7BE38]'
                      : 'w-1.5 bg-white/35 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>

            {/* 2 Slender Call-to-Action Pills */}
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 sm:mt-4 sm:gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => scrollToSection('signature')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F7BE38]/55 bg-[#C92A2A] px-3.5 py-1.5 text-[10px] font-extrabold tracking-wider text-[#FFFDF9] uppercase shadow-[0_10px_28px_rgba(201,42,42,0.42)] transition hover:bg-[#FFFDF9] hover:text-[#161412] sm:gap-2 sm:px-6 sm:py-2.5 sm:text-xs"
              >
                <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                Jelajahi Meja Menu
                <ArrowDown className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => scrollToSection('rakit-jajan')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F7BE38]/65 bg-[#1B0D0B]/65 px-3.5 py-1.5 text-[10px] font-extrabold tracking-wider text-[#F7BE38] uppercase backdrop-blur-md transition hover:bg-[#EAA221] hover:text-[#161412] sm:gap-2 sm:px-6 sm:py-2.5 sm:text-xs"
              >
                Rakit Nampan
                <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </motion.button>
            </div>

            {/* Trust Badge Strip — Centered Cleanly Under CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="mt-2.5 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#F7BE38]/28 bg-[#1B0D0B]/62 px-3 py-1 text-[8.5px] font-bold tracking-wider text-[#FFF8E8] shadow-lg backdrop-blur-md sm:mt-4 sm:gap-2.5 sm:px-4 sm:py-1.5 sm:text-[10px]"
            >
              <span className="inline-flex items-center gap-1 text-[#F7BE38]">
                <Star className="h-3 w-3 fill-[#F7BE38] text-[#F7BE38]" />
                20+ EVENT BESAR
              </span>
              <span className="text-white/25">•</span>
              <span className="text-emerald-300">100% HALAL</span>
              <span className="text-white/25">•</span>
              <span className="inline-flex items-center gap-1 text-[#E9DEC9]">
                <MapPin className="h-3 w-3 text-[#EAA221]" />
                5 Cabang Bandung &amp; Garut
              </span>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* ================================================================== */}
      {/* 3. WHISPER-THIN TRANSLUCENT BOTTOM MARQUEE RIBBON                  */}
      {/* ================================================================== */}
      <div className="relative z-20 overflow-hidden border-t border-[#F7BE38]/25 bg-[#1B0D0B]/78 py-1.5 text-[#FDE6A8] backdrop-blur-md sm:py-2.5">
        <div className="animate-marquee-slow flex items-center gap-6 whitespace-nowrap sm:gap-8">
          {[...BRAND_TICKER, ...BRAND_TICKER].map((text, idx) => (
            <span
              key={idx}
              className="flex shrink-0 items-center gap-6 font-mono-receipt text-[9px] font-bold tracking-[0.2em] uppercase sm:gap-8 sm:text-[10.5px] sm:tracking-[0.24em]"
            >
              <span>{text}</span>
              <span className="text-[#C92A2A]">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
