import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDown, ArrowRight, Flame, MapPin, Sparkles, Star } from 'lucide-react';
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

interface BrandScene {
  id: string;
  num: string;
  label: string;
  headline: string;
  caption: string;
  image: string;
  leftPolaroid: { image: string; note: string };
  rightPolaroid: { image: string; note: string };
}

const BRAND_SCENES: BrandScene[] = [
  {
    id: 'pan',
    num: '01',
    label: 'Dari Pan Panas',
    headline: 'DIMASAK DADAKAN, SELALU HANGAT',
    caption: 'Bukan stok dingin—setiap porsi baru naik ke pan panas begitu pesananmu masuk.',
    image: '/images/kitchen-banner.jpg',
    leftPolaroid: {
      image: '/images/moment-friends.jpg',
      note: 'Nongkrong Sore • Bandung',
    },
    rightPolaroid: {
      image: '/images/cheese-pull.jpg',
      note: 'Hangat & Lumer • 10K+',
    },
  },
  {
    id: 'craft',
    num: '02',
    label: 'Osaka × Seoul',
    headline: 'DUA STREET FOOD, SATU BOOTH',
    caption: 'Gurih panggang khas Jepang bertemu pedas-lumer street food Korea dengan 100% bahan halal.',
    image: '/images/cheese-pull.jpg',
    leftPolaroid: {
      image: '/images/khantako-hero-scene.jpg',
      note: 'Suasana Booth Merah',
    },
    rightPolaroid: {
      image: '/images/moment-blogger.jpg',
      note: 'Favorit Food Reviewer',
    },
  },
  {
    id: 'vibe',
    num: '03',
    label: '5 Cabang Bandung',
    headline: 'HARGA ASLI LAPAK, BEBAS MIX',
    caption: 'Temukan kami di Gading Tutuka, Gading Junti Asri, Miko Mall, Podomoro & Festival Citylink—tanpa biaya aplikasi ojol.',
    image: '/images/khantako-hero-scene.jpg',
    leftPolaroid: {
      image: '/images/kitchen-banner.jpg',
      note: 'Fresh From The Pan',
    },
    rightPolaroid: {
      image: '/images/moment-friends.jpg',
      note: 'Serunya Jajan Ramean',
    },
  },
];

const BRAND_TICKER = [
  'JAPANESE & KOREAN STREET FOOD',
  'DIMASAK DADAKAN DARI PAN',
  '100% BAHAN HALAL',
  'HARGA ASLI LAPAK MULAI RP 10.000',
  '5 CABANG BANDUNG: GADING TUTUKA • JUNTI ASRI • MIKO MALL • PODOMORO • CITYLINK',
  'RATING 4.8★ GOFOOD',
];

export const WelcomeHeroHeader: React.FC<WelcomeHeroHeaderProps> = ({
  onQuickSelectDish,
}) => {
  void onQuickSelectDish;
  const heroRef = useRef<HTMLElement>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isHoveringStage, setIsHoveringStage] = useState(false);

  // Silky 3D cursor parallax across the cinematic opening collage
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 75, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 75, damping: 20 });

  const centerRotateY = useTransform(smoothX, [-0.5, 0.5], [-4.5, 4.5]);
  const centerRotateX = useTransform(smoothY, [-0.5, 0.5], [3.5, -3.5]);
  const leftPolaroidMouseX = useTransform(smoothX, [-0.5, 0.5], [16, -16]);
  const leftPolaroidMouseY = useTransform(smoothY, [-0.5, 0.5], [12, -12]);
  const rightPolaroidMouseX = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const rightPolaroidMouseY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Smooth auto-story crossfade every 5s unless hovering
  useEffect(() => {
    if (isHoveringStage) return;
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % BRAND_SCENES.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [isHoveringStage]);

  // Dramatic scroll parallax: Polaroids gently fan outward as you descend into Meja Bundar!
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 60, damping: 22 });
  const mastheadY = useTransform(smoothScroll, [0, 1], [0, -40]);
  const norenY = useTransform(smoothScroll, [0, 1], [0, -32]);
  const stageScale = useTransform(smoothScroll, [0, 1], [1, 1.05]);
  const leftFanX = useTransform(smoothScroll, [0, 1], [0, -64]);
  const rightFanX = useTransform(smoothScroll, [0, 1], [0, 64]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scene = BRAND_SCENES[sceneIdx];

  return (
    <section
      ref={heroRef}
      id="beranda"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFF9EE] via-[#FBF1DD] to-[#F3E4C6] pt-[74px] text-[#161412]"
    >
      {/* 1. SUBTLE SEIGAIHA PAPER TEXTURE + WARM GOLDEN AMBIENCE */}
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

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-[440px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EAA221]/22 blur-3xl"
      />

      {/* Giant Quiet Risograph Background Calligraphy */}
      <span
        aria-hidden="true"
        className="font-brand pointer-events-none absolute top-[20%] left-4 hidden select-none text-[170px] leading-none text-[#C92A2A]/[0.045] xl:block"
      >
        たこ焼
      </span>
      <span
        aria-hidden="true"
        className="font-brand pointer-events-none absolute right-4 bottom-[14%] hidden select-none text-[155px] leading-none text-[#161412]/[0.04] xl:block"
      >
        맛있다
      </span>

      {/* Gently Drifting Sakura Petals */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          { left: '9%', top: '28%', delay: 0, dur: 7.2 },
          { left: '89%', top: '26%', delay: 1.1, dur: 8.1 },
          { left: '16%', top: '72%', delay: 0.6, dur: 7.8 },
          { left: '84%', top: '68%', delay: 1.8, dur: 8.4 },
        ].map((p, idx) => (
          <motion.div
            key={idx}
            animate={{
              y: [0, 20, 0],
              x: [0, idx % 2 === 0 ? 12 : -12, 0],
              rotate: [0, 50, 0],
            }}
            transition={{ repeat: Infinity, duration: p.dur, delay: p.delay, ease: 'easeInOut' }}
            style={{ left: p.left, top: p.top }}
            className="absolute hidden opacity-55 lg:block"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2C15 6 20 9 19 15C18 19 14 21 12 22C10 21 6 19 5 15C4 9 9 6 12 2Z"
                fill="#E88B9C"
              />
            </svg>
          </motion.div>
        ))}
      </div>

      {/* ================================================================== */}
      {/* 2. AUTHENTIC SWAYING JAPANESE NOREN STALL CURTAIN                  */}
      {/* ================================================================== */}
      <motion.div
        aria-hidden="true"
        style={{ y: norenY }}
        className="pointer-events-none relative z-20 mx-auto hidden w-full max-w-[1380px] px-6 sm:block"
      >
        <div className="h-[5px] w-full rounded-full border border-[#161412] bg-gradient-to-r from-[#5A3921] via-[#8B5A2B] to-[#5A3921] shadow-sm" />
        <div className="mx-auto grid max-w-5xl grid-cols-7 gap-2 px-4">
          {NOREN_PANELS.map((panel, idx) => (
            <motion.div
              key={panel.sub}
              animate={{
                rotateX: [0, idx % 2 === 0 ? 7 : -6, 0],
                skewX: [0, idx % 2 === 0 ? 1.4 : -1.4, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: 3.6 + idx * 0.25,
                ease: 'easeInOut',
              }}
              style={{ transformOrigin: 'top center' }}
              className={`flex h-10 flex-col items-center justify-center rounded-b-xl border-x-2 border-b-2 border-[#161412] shadow-[0_6px_12px_rgba(22,20,18,0.14)] ${panel.bg} ${panel.text}`}
            >
              <span className="font-brand text-xs leading-none sm:text-sm">{panel.jp}</span>
              <span className="mt-0.5 font-mono-receipt text-[8px] font-black tracking-[0.2em] opacity-80">
                {panel.sub}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ================================================================== */}
      {/* 3. GRAND BRAND MASTHEAD + CINEMATIC STORY COLLAGE (NO MENU DUMP!)  */}
      {/* ================================================================== */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1320px] flex-1 flex-col items-center justify-center px-4 py-4 sm:px-8">
        {/* MASTHEAD */}
        <motion.div
          style={{ y: mastheadY }}
          className="flex flex-col items-center text-center will-change-transform"
        >
          {/* Clean Single Editorial Ribbon (Zero Overlap!) */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border-2 border-[#161412] bg-[#FFFDF9] px-3.5 py-1 text-[10px] font-black tracking-wider text-[#161412] shadow-[3px_3px_0px_#161412] sm:gap-3">
            <span className="inline-flex items-center gap-1 text-[#C92A2A]">
              <Star className="h-3 w-3 fill-[#EAA221] text-[#C92A2A]" />
              4.8 GOFOOD
            </span>
            <span className="text-[#161412]/30">•</span>
            <span>JAPANESE &amp; KOREAN STREET FOOD</span>
            <span className="hidden text-[#161412]/30 sm:inline">•</span>
            <span className="hidden items-center gap-1 text-[#9A2121] sm:inline-flex">
              <MapPin className="h-3 w-3" />
              BANDUNG
            </span>
          </div>

          {/* Monumental KHANTAKO Wordmark + Hanko Stamp */}
          <div className="mt-3 flex items-center justify-center gap-3">
            <h1
              aria-label="KHANTAKO"
              className="flex flex-nowrap items-center justify-center whitespace-nowrap"
            >
              {TITLE_LETTERS.map((char, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0, y: 26, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 230,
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
                    fontSize: 'clamp(2.8rem, 6.4vw, 5.4rem)',
                  }}
                  className="font-brand inline-block cursor-default leading-none text-[#C92A2A] select-none"
                >
                  {char}
                </motion.span>
              ))}
            </h1>

            <motion.div
              initial={{ scale: 1.5, opacity: 0, rotate: -18 }}
              animate={{ scale: 1, opacity: 1, rotate: -6 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.35 }}
              className="hidden shrink-0 flex-col items-center justify-center rounded-xl border-2 border-[#C92A2A] bg-[#FFFDF9] px-2 py-1 text-center shadow-[2px_2px_0px_#C92A2A] md:flex"
            >
              <span className="font-brand text-sm leading-none text-[#C92A2A]">味</span>
              <span className="mt-0.5 font-mono-receipt text-[8px] leading-none font-black text-[#C92A2A]">
                HALAL
              </span>
            </motion.div>
          </div>

          <p className="mt-2.5 max-w-xl text-sm font-semibold text-[#3A2B22] sm:text-base">
            Hangat dari pan, 100% halal, dan{' '}
            <strong className="text-[#C92A2A]">harga asli lapak mulai Rp 10.000</strong> — nikmati
            vibe jajanan Osaka &amp; Seoul di Bandung.
          </p>
        </motion.div>

        {/* ================================================================ */}
        {/* CINEMATIC BRAND COLLAGE STAGE (WIDE STORY WINDOW + 2 POLAROIDS)  */}
        {/* ================================================================ */}
        <div
          onMouseEnter={() => setIsHoveringStage(true)}
          onMouseLeave={() => setIsHoveringStage(false)}
          className="relative mt-5 flex w-full max-w-5xl items-center justify-center py-2"
          style={{ perspective: '1400px' }}
        >
          {/* LEFT FLOATING TACTILE POLAROID (Desktop) */}
          <motion.div
            style={{ x: leftFanX }}
            className="pointer-events-none absolute -left-2 z-20 hidden lg:block xl:-left-8"
          >
            <motion.div
              style={{ x: leftPolaroidMouseX, y: leftPolaroidMouseY }}
              animate={{ rotate: [-6, -4.5, -6] }}
              transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
              className="relative w-[190px] rounded-2xl border-2 border-[#161412] bg-[#FFFDF9] p-2 pb-3.5 shadow-[6px_6px_0px_#161412]"
            >
              {/* Washi Tape Accent */}
              <span
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 h-4 w-12 -translate-x-1/2 rotate-3 rounded-xs bg-[#C92A2A]/85 shadow-xs"
              />
              <div className="h-[140px] w-full overflow-hidden rounded-xl bg-[#161412]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`left-${scene.id}`}
                    src={scene.leftPolaroid.image}
                    alt={scene.leftPolaroid.note}
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
              </div>
              <p className="mt-2 text-center font-mono-receipt text-[10px] font-extrabold text-[#161412]">
                {scene.leftPolaroid.note}
              </p>
            </motion.div>
          </motion.div>

          {/* CENTER CINEMATIC BRAND WINDOW */}
          <motion.div
            style={{
              rotateX: centerRotateX,
              rotateY: centerRotateY,
              scale: stageScale,
            }}
            className="relative z-10 w-full max-w-[660px] will-change-transform"
          >
            {/* Floating Official Logo Badge Top-Left */}
            <div className="pointer-events-none absolute -top-4 -left-3 z-30 hidden items-center gap-2 rounded-full border-2 border-[#161412] bg-[#FFFDF9] py-1 pr-3.5 pl-1.5 shadow-[4px_4px_0px_#EAA221] sm:flex">
              <KhantakoLogo variant="icon" className="h-7 w-7" />
              <span className="font-mono-receipt text-[10px] font-black text-[#161412]">
                FRESH FROM THE PAN
              </span>
            </div>

            {/* Wide Cinema Frame */}
            <div className="relative h-[270px] w-full overflow-hidden rounded-[32px] border-[3px] border-[#161412] bg-[#161412] shadow-[10px_10px_0px_#C92A2A] sm:h-[325px]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={scene.id}
                  src={scene.image}
                  alt={scene.headline}
                  initial={{ opacity: 0, scale: 1.09 }}
                  animate={{ opacity: 1, scale: 1.02 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>

              {/* Warm Editorial Scrim */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161412]/92 via-[#161412]/28 to-transparent" />

              {/* Top-Right Scene Indicator */}
              <div className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#161412]/65 px-3 py-1 font-mono-receipt text-[10px] font-bold text-[#F7BE38] backdrop-blur-md">
                <Flame className="h-3 w-3 fill-current text-[#EAA221]" />
                CERITA {scene.num} / 03
              </div>

              {/* Bottom Editorial Caption + Interactive 3-Scene Tabs */}
              <div className="absolute right-0 bottom-0 left-0 z-20 p-5 text-[#FFFDF9] sm:p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={scene.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28 }}
                  >
                    <h2 className="font-display text-2xl leading-none tracking-wide uppercase sm:text-4xl">
                      {scene.headline}
                    </h2>
                    <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-[#E9DEC9]/90 sm:text-sm">
                      {scene.caption}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {/* Tactile 3-Chapter Story Switcher (Brand Vibe — NOT Menu List!) */}
                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  {BRAND_SCENES.map((s, idx) => {
                    const active = idx === sceneIdx;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSceneIdx(idx)}
                        className={`rounded-full border px-3 py-1 font-mono-receipt text-[10px] font-extrabold tracking-wider uppercase transition ${
                          active
                            ? 'border-[#EAA221] bg-[#EAA221] text-[#161412]'
                            : 'border-white/25 bg-black/40 text-white/80 backdrop-blur-sm hover:border-white/60 hover:text-white'
                        }`}
                      >
                        {s.num} • {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>

          {/* RIGHT FLOATING TACTILE POLAROID (Desktop) */}
          <motion.div
            style={{ x: rightFanX }}
            className="pointer-events-none absolute -right-2 z-20 hidden lg:block xl:-right-8"
          >
            <motion.div
              style={{ x: rightPolaroidMouseX, y: rightPolaroidMouseY }}
              animate={{ rotate: [6, 4.5, 6] }}
              transition={{ repeat: Infinity, duration: 5.9, ease: 'easeInOut' }}
              className="relative w-[190px] rounded-2xl border-2 border-[#161412] bg-[#FFFDF9] p-2 pb-3.5 shadow-[6px_6px_0px_#EAA221]"
            >
              {/* Washi Tape Accent */}
              <span
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 h-4 w-12 -translate-x-1/2 -rotate-3 rounded-xs bg-[#EAA221] shadow-xs"
              />
              <div className="h-[140px] w-full overflow-hidden rounded-xl bg-[#161412]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`right-${scene.id}`}
                    src={scene.rightPolaroid.image}
                    alt={scene.rightPolaroid.note}
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
              </div>
              <p className="mt-2 text-center font-mono-receipt text-[10px] font-extrabold text-[#161412]">
                {scene.rightPolaroid.note}
              </p>
            </motion.div>
          </motion.div>
        </div>

        {/* CLEAN OPENING CALL-TO-ACTION ROW */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => scrollToSection('signature')}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#161412] bg-[#C92A2A] px-7 py-3 text-xs font-extrabold tracking-wider text-[#FFFDF9] uppercase shadow-[4px_4px_0px_#161412] transition hover:bg-[#161412] hover:text-[#F7BE38]"
          >
            <Sparkles className="h-4 w-4" />
            Jelajahi Meja Menu
            <ArrowDown className="h-4 w-4" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => scrollToSection('rakit-jajan')}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#161412] bg-[#EAA221] px-6 py-3 text-xs font-extrabold tracking-wider text-[#161412] uppercase shadow-[4px_4px_0px_#161412] transition hover:bg-[#F7BE38]"
          >
            Langsung Rakit Nampan
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </div>
      </div>

      {/* 4. CRISP BOTTOM BRAND RIBBON (ZERO MENU LIST — PURE IDENTITY!) */}
      <div className="relative z-20 mt-2 overflow-hidden border-t-2 border-[#161412] bg-[#C92A2A] py-2.5 text-[#FFFDF9]">
        <div className="animate-marquee-slow flex items-center gap-8 whitespace-nowrap">
          {[...BRAND_TICKER, ...BRAND_TICKER].map((text, idx) => (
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
