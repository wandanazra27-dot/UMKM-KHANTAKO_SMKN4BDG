import React, { useRef } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, Sparkles, Star } from 'lucide-react';
import { MENU_ITEMS } from '../data/menuData';

interface WelcomeHeroHeaderProps {
  onQuickSelectDish?: (index: number) => void;
}

const TITLE_LETTERS = 'KHANTAKO'.split('');

// All 6 Khantako menu items floating gracefully around the edges (3 left, 3 right — zero overlap with title)
const ORBIT_ACCENTS = [
  {
    idx: 0,
    label: 'Takoyaki',
    price: 'Mulai 15K',
    image: MENU_ITEMS[0].image,
    pos: 'top-[18%] left-[5%] lg:left-[7%]',
    size: 'h-14 w-14 lg:h-18 lg:w-18',
    duration: 5.2,
    delay: 0,
  },
  {
    idx: 1,
    label: 'Okonomiyaki',
    price: 'Mulai 20K',
    image: MENU_ITEMS[1].image,
    pos: 'top-[47%] left-[2.5%] lg:left-[3.5%]',
    size: 'h-14 w-14 lg:h-17 lg:w-17',
    duration: 5.8,
    delay: 0.35,
  },
  {
    idx: 3,
    label: 'Corndog Moza',
    price: 'Mulai 10K',
    image: MENU_ITEMS[3].image,
    pos: 'bottom-[15%] left-[7%] lg:left-[10%]',
    size: 'h-14 w-14 lg:h-18 lg:w-18',
    duration: 6,
    delay: 0.65,
  },
  {
    idx: 5,
    label: 'Bungeoppang',
    price: '2 Pcs 15K',
    image: MENU_ITEMS[5].image,
    pos: 'top-[17%] right-[5%] lg:right-[7%]',
    size: 'h-14 w-14 lg:h-18 lg:w-18',
    duration: 5.4,
    delay: 0.2,
  },
  {
    idx: 4,
    label: 'Mac n Cheese',
    price: 'Mulai 10K',
    image: MENU_ITEMS[4].image,
    pos: 'top-[46%] right-[2.5%] lg:right-[3.5%]',
    size: 'h-14 w-14 lg:h-17 lg:w-17',
    duration: 6.2,
    delay: 0.5,
  },
  {
    idx: 2,
    label: 'Topokki',
    price: 'Mulai 10K',
    image: MENU_ITEMS[2].image,
    pos: 'bottom-[15%] right-[6%] lg:right-[9%]',
    size: 'h-14 w-14 lg:h-18 lg:w-18',
    duration: 5.6,
    delay: 0.8,
  },
];

const SAKURA_PETALS = [
  { left: '14%', top: '16%', size: 15, duration: 8, delay: 0 },
  { left: '32%', top: '24%', size: 11, duration: 9.5, delay: 1.4 },
  { left: '52%', top: '14%', size: 14, duration: 8.6, delay: 0.7 },
  { left: '70%', top: '20%', size: 12, duration: 7.8, delay: 2 },
  { left: '86%', top: '34%', size: 16, duration: 9, delay: 1 },
  { left: '44%', top: '66%', size: 13, duration: 8.2, delay: 2.3 },
];

const EMBER_FIREFLIES = [
  { left: '18%', bottom: '28%', size: 5, duration: 4.5, delay: 0 },
  { left: '25%', bottom: '38%', size: 4, duration: 5.2, delay: 0.8 },
  { left: '33%', bottom: '24%', size: 6, duration: 4.8, delay: 1.5 },
  { left: '58%', bottom: '20%', size: 4, duration: 5.6, delay: 0.4 },
  { left: '74%', bottom: '32%', size: 5, duration: 4.2, delay: 1.1 },
  { left: '82%', bottom: '24%', size: 4, duration: 5, delay: 1.9 },
];

export const WelcomeHeroHeader: React.FC<WelcomeHeroHeaderProps> = ({
  onQuickSelectDish,
}) => {
  const heroRef = useRef<HTMLElement>(null);

  // Mouse-driven 3D parallax depth
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 75, damping: 20 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 75, damping: 20 });

  const bgMouseX = useTransform(smoothMouseX, [-0.5, 0.5], [14, -14]);
  const bgMouseY = useTransform(smoothMouseY, [-0.5, 0.5], [10, -10]);
  const titleMouseX = useTransform(smoothMouseX, [-0.5, 0.5], [-16, 16]);
  const titleMouseY = useTransform(smoothMouseY, [-0.5, 0.5], [-10, 10]);
  const kanjiMouseX = useTransform(smoothMouseX, [-0.5, 0.5], [22, -22]);
  const accentMouseX = useTransform(smoothMouseX, [-0.5, 0.5], [-24, 24]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Scroll-driven parallax depth
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.15]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -85]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);
  const accentY = useTransform(scrollYProgress, [0, 1], [0, -125]);

  const scrollToTurntable = () => {
    const el = document.getElementById('meja-mutar');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={heroRef}
      id="beranda"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#1D0F0C] text-[#FFFDF9]"
    >
      {/* 1. FULL-BLEED SCENIC ILLUSTRATION WITH MOUSE + SCROLL PARALLAX */}
      <motion.div
        style={{ y: bgY, scale: bgScale, x: bgMouseX }}
        className="pointer-events-none absolute -inset-4"
      >
        <motion.div style={{ y: bgMouseY }} className="h-full w-full">
          <img
            src="/images/khantako-hero-scene.jpg"
            alt="Ilustrasi Kedai Street Food Khantako"
            className="h-full w-full object-cover object-center"
          />
        </motion.div>

        {/* Warm volumetric diagonal sunset light beam */}
        <div
          className="absolute inset-0 opacity-45"
          style={{
            background:
              'linear-gradient(125deg, rgba(255,210,130,0) 28%, rgba(247,190,56,0.22) 52%, rgba(201,42,42,0.12) 70%, rgba(29,15,12,0) 88%)',
          }}
        />

        {/* Atmospheric twilight vignette blending seamlessly into #160B0A seam */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(22,12,10,0.34) 0%, rgba(22,12,10,0.12) 45%, rgba(22,11,10,0.78) 82%, #160B0A 100%)',
          }}
        />
      </motion.div>

      {/* Extra dedicated bottom seam melter so transition to Meja Mutar is 100% invisible */}
      <div
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-44"
        style={{
          background:
            'linear-gradient(180deg, rgba(22,11,10,0) 0%, rgba(22,11,10,0.65) 55%, #160B0A 100%)',
        }}
      />

      {/* 2. DRIFTING SAKURA PETALS & WARM GLOWING LANTERN FIREFLIES */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {SAKURA_PETALS.map((petal, idx) => (
          <motion.div
            key={`petal-${idx}`}
            initial={{ x: -16, y: -16, rotate: 0, opacity: 0 }}
            animate={{
              x: [0, 50, 100],
              y: [0, 55, 115],
              rotate: [0, 150, 300],
              opacity: [0, 0.88, 0],
            }}
            transition={{
              repeat: Infinity,
              duration: petal.duration,
              delay: petal.delay,
              ease: 'easeInOut',
            }}
            style={{ left: petal.left, top: petal.top }}
            className="absolute"
          >
            <svg width={petal.size} height={petal.size} viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2C15 6 20 9 19 15C18 19 14 21 12 22C10 21 6 19 5 15C4 9 9 6 12 2Z"
                fill="#FFD8E4"
                opacity="0.88"
              />
            </svg>
          </motion.div>
        ))}

        {EMBER_FIREFLIES.map((spark, idx) => (
          <motion.span
            key={`firefly-${idx}`}
            animate={{
              y: [0, -70, -130],
              x: [0, idx % 2 === 0 ? 18 : -18, 0],
              opacity: [0, 0.95, 0],
              scale: [0.6, 1.15, 0.4],
            }}
            transition={{
              repeat: Infinity,
              duration: spark.duration,
              delay: spark.delay,
              ease: 'easeInOut',
            }}
            style={{
              left: spark.left,
              bottom: spark.bottom,
              width: spark.size,
              height: spark.size,
            }}
            className="absolute rounded-full bg-[#F7BE38] shadow-[0_0_12px_4px_rgba(247,190,56,0.75)]"
          />
        ))}
      </div>

      {/* 3. FRAMELESS FLOATING FOOD MEDALLIONS (Clean + Hover Tooltip) */}
      <motion.div
        style={{ y: accentY, x: accentMouseX }}
        className="pointer-events-none absolute inset-0 z-20 hidden md:block"
      >
        {ORBIT_ACCENTS.map((item) => (
          <motion.button
            key={item.label}
            type="button"
            onClick={() => {
              onQuickSelectDish?.(item.idx);
              scrollToTurntable();
            }}
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{
              opacity: 0.96,
              scale: 1,
              y: [0, -14, 0],
              rotate: [-3, 3, -3],
            }}
            transition={{
              opacity: { duration: 0.7, delay: item.delay + 0.2 },
              scale: { duration: 0.7, delay: item.delay + 0.2 },
              y: { repeat: Infinity, duration: item.duration, ease: 'easeInOut' },
              rotate: { repeat: Infinity, duration: item.duration + 1.2, ease: 'easeInOut' },
            }}
            whileHover={{ scale: 1.16 }}
            className={`pointer-events-auto group absolute ${item.pos}`}
          >
            <div
              className={`overflow-hidden rounded-full border-2 border-[#FFFDF9]/85 bg-[#E9DEC9] shadow-[0_18px_40px_rgba(0,0,0,0.55)] ring-4 ring-[#EAA221]/25 transition group-hover:ring-[#F7BE38] ${item.size}`}
            >
              <img
                src={item.image}
                alt={item.label}
                className="h-full w-full scale-105 object-cover"
              />
            </div>

            {/* Sleek hover-only label */}
            <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#161412]/90 px-2.5 py-0.5 font-mono-receipt text-[10px] font-bold text-[#F7BE38] opacity-0 shadow-lg ring-1 ring-[#EAA221]/50 transition-all duration-200 group-hover:-bottom-8 group-hover:opacity-100">
              {item.label} • {item.price}
            </span>
          </motion.button>
        ))}
      </motion.div>

      {/* 4. CINEMATIC RIGHT-BALANCED TITLE STAGE (SUPER MENARIK!) */}
      <motion.div
        style={{ y: titleY, opacity: titleOpacity }}
        className="relative z-30 mx-auto flex w-full max-w-7xl flex-col items-center justify-center px-6 pt-12 text-center lg:items-end lg:pr-16 xl:pr-20"
      >
        <motion.div
          style={{ x: titleMouseX, y: titleMouseY }}
          className="relative flex flex-col items-center"
        >
          {/* Ambient golden-crimson radial aura behind the title */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -z-20 h-64 w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#C92A2A]/35 via-[#EAA221]/25 to-[#C92A2A]/35 blur-3xl sm:h-72 sm:w-[560px]"
          />

          {/* Dramatic Angled Japanese Brushstroke Watermark behind Title */}
          <motion.span
            style={{ x: kanjiMouseX }}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -z-10 -translate-x-1/2 -translate-y-[52%] -rotate-6 select-none whitespace-nowrap text-[128px] leading-none font-black tracking-widest text-[#C92A2A]/60 drop-shadow-[0_0_32px_rgba(201,42,42,0.55)] sm:text-[185px] lg:text-[220px]"
          >
            たこ焼
          </motion.span>

          {/* Subtle Glassmorphic Rating & Location Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#F7BE38]/35 bg-[#161412]/55 px-4 py-1 text-[10px] font-bold tracking-[0.22em] text-[#F7BE38] uppercase shadow-lg backdrop-blur-md sm:text-[11px]"
          >
            <Star className="h-3 w-3 fill-current text-[#F7BE38]" />
            <span>BANDUNG, JAWA BARAT • STREET FOOD</span>
          </motion.div>

          {/* STAGGERED 3D SHIMMERING LETTER-BY-LETTER "KHANTAKO" WORDMARK */}
          <h1
            aria-label="KHANTAKO"
            className="relative flex items-center justify-center gap-1 sm:gap-2.5 lg:gap-3"
          >
            {TITLE_LETTERS.map((char, idx) => {
              const isLast = idx === TITLE_LETTERS.length - 1;
              return (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0, y: 34, scale: 0.75, rotate: -6 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 220,
                    damping: 16,
                    delay: 0.12 + idx * 0.055,
                  }}
                  whileHover={{
                    y: -10,
                    scale: 1.1,
                    transition: { type: 'spring', stiffness: 420, damping: 14 },
                  }}
                  className="khantako-hero-title font-display relative inline-block cursor-default text-6xl leading-none select-none sm:text-8xl lg:text-[112px]"
                >
                  {char}

                  {/* Animated warm flame accent dancing above the final "O" */}
                  {isLast && (
                    <motion.svg
                      viewBox="0 0 36 36"
                      className="pointer-events-none absolute -top-6 left-1/2 h-7 w-7 -translate-x-1/2 drop-shadow-[0_0_12px_rgba(247,190,56,0.9)] sm:-top-8 sm:h-9 sm:w-9"
                      animate={{ y: [0, -5, 0], scale: [1, 1.12, 1], rotate: [-4, 4, -4] }}
                      transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
                    >
                      <path
                        fill="#F7BE38"
                        d="M18 3C18 3 26 11 26 19C26 24.5 22.4 29 18 29C13.6 29 10 24.5 10 19C10 15.5 12 12 13.5 10.5C13.5 13 15 15 16.5 15C15.5 11 18 3 18 3Z"
                      />
                      <path
                        fill="#C92A2A"
                        d="M18 14C18 14 22 18 22 22C22 24.8 20.2 27 18 27C15.8 27 14 24.8 14 22C14 19.5 16.5 16 18 14Z"
                      />
                    </motion.svg>
                  )}
                </motion.span>
              );
            })}
          </h1>

          {/* Ornate Gold Divider + Editorial Subtitle */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="mt-3 flex items-center gap-3"
          >
            <span className="h-[1px] w-8 bg-gradient-to-r from-transparent to-[#F7BE38] sm:w-12" />
            <p className="text-xs font-bold tracking-[0.28em] text-[#FFFDF9]/95 uppercase drop-shadow sm:text-sm">
              Japanese &amp; Korean Street Food
            </p>
            <span className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#F7BE38] sm:w-12" />
          </motion.div>

          {/* Premium Shimmering CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.68 }}
            className="mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <motion.button
              type="button"
              onClick={scrollToTurntable}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl bg-[#FFFDF9] px-8 py-3.5 text-xs font-extrabold tracking-[0.22em] text-[#161412] uppercase shadow-[0_18px_42px_rgba(0,0,0,0.5)] ring-2 ring-[#F7BE38]/50 transition hover:bg-[#EAA221]"
            >
              <Sparkles className="h-4 w-4 text-[#C92A2A] transition-transform group-hover:rotate-12" />
              <span>LIHAT MENU</span>
              <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
            </motion.button>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* 5. MINIMAL BOTTOM SCROLL CUE */}
      <motion.button
        type="button"
        onClick={scrollToTurntable}
        animate={{ y: [0, 6, 0] }}
        transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
        className="absolute bottom-7 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-1 text-[#FFFDF9]/75 transition hover:text-[#F7BE38]"
      >
        <span className="font-mono-receipt text-[10px] font-bold tracking-[0.28em] uppercase">
          SCROLL
        </span>
        <ArrowDown className="h-4 w-4 text-[#EAA221]" />
      </motion.button>
    </section>
  );
};
