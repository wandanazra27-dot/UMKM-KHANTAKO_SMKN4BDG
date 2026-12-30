import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  Award,
  Camera,
  Flame,
  MapPin,
  Sparkles,
  Store,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';

export type SectionTransitionVariant =
  | 'wave-seigaiha'
  | 'mizuhiki-bridge'
  | 'bundle-coupon'
  | 'noren-arch'
  | 'ticket-crest'
  | 'event-cta-bridge'
  | 'polaroid-filmstrip'
  | 'lokasi-horizon'
  | 'lantern-horizon';

interface SectionTransitionProps {
  variant: SectionTransitionVariant;
  fromColor: string;
  toColor: string;
  accentColor?: string;
}

/**
 * In-flow, zero-overlap animated section divider styled for KHANTAKO.
 * Occupies its own vertical band so cards, plates, shadows, and buttons
 * above or below are never sliced or darkened.
 */
export const SectionTransition: React.FC<SectionTransitionProps> = ({
  variant,
  fromColor,
  toColor,
  accentColor = '#EAA221',
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.3,
  });

  // Gentle opposite horizontal drift for layered waves
  const waveBackX = useTransform(smoothProgress, [0, 1], ['-3%', '3%']);
  const waveFrontX = useTransform(smoothProgress, [0, 1], ['2.5%', '-2.5%']);
  const medallionRotate = useTransform(smoothProgress, [0, 1], [-18, 18]);
  const medallionScale = useTransform(smoothProgress, [0, 0.5, 1], [0.92, 1.05, 0.96]);

  if (variant === 'lantern-horizon') {
    return (
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className="pointer-events-none relative z-10 -mt-[2px] -mb-[2px] w-full overflow-hidden py-6 select-none sm:py-8"
        style={{
          background: `linear-gradient(180deg, ${fromColor} 0%, ${toColor} 100%)`,
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 46% 90% at 50% 50%, rgba(234,162,33,0.09), transparent 72%)',
          }}
        />
        <div className="relative mx-auto flex max-w-4xl items-center justify-center gap-4 px-6 sm:gap-6">
          <motion.span
            initial={{ scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: false, amount: 0.4 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="h-px flex-1 origin-right"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(234,162,33,0.45) 100%)',
            }}
          />
          <motion.div
            style={{ rotate: medallionRotate, scale: medallionScale }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#EAA221]/45 bg-[#1B1510] shadow-[0_0_24px_rgba(234,162,33,0.22)]"
          >
            <span className="h-2 w-2 rotate-45 rounded-[2px] bg-[#F7BE38]" />
          </motion.div>
          <motion.span
            initial={{ scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: false, amount: 0.4 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="h-px flex-1 origin-left"
            style={{
              background:
                'linear-gradient(90deg, rgba(234,162,33,0.45) 0%, transparent 100%)',
            }}
          />
        </div>
      </div>
    );
  }

  if (variant === 'mizuhiki-bridge') {
    const scrollToBuilder = () => {
      document.getElementById('rakit-jajan')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
      <div
        ref={wrapperRef}
        className="relative z-10 -mt-[2px] -mb-[2px] flex h-24 w-full items-center justify-center overflow-hidden select-none sm:h-28 lg:h-32"
        style={{
          background: `linear-gradient(180deg, ${fromColor} 0%, #FBF5E9 50%, ${toColor} 100%)`,
        }}
      >
        {/* Soft warm center glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 44% 75% at 50% 50%, rgba(234,162,33,0.16), transparent 72%)',
          }}
        />

        {/* Intertwined Japanese Mizuhiki Cord Curves — alive + scroll-drifting */}
        <motion.svg
          aria-hidden="true"
          style={{ x: waveBackX }}
          animate={{ y: [-2, 2, -2] }}
          transition={{ repeat: Infinity, duration: 4.2, ease: 'easeInOut' }}
          viewBox="0 0 1600 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 -left-[6%] h-full w-[112%] will-change-transform"
        >
          {/* Warm gold flowing cord */}
          <path
            d="M0,74 C210,22 410,104 640,56 C860,10 1080,104 1320,52 C1460,22 1540,66 1600,56"
            fill="none"
            stroke={accentColor}
            strokeWidth="2.4"
            strokeOpacity="0.68"
          />
          {/* Continuously flowing espresso dotted culinary trail */}
          <motion.path
            d="M0,60 C240,94 460,28 720,62 C960,94 1180,26 1440,62 C1520,72 1560,64 1600,60"
            fill="none"
            stroke="#5A3921"
            strokeWidth="1.4"
            strokeOpacity="0.34"
            strokeDasharray="6 7"
            animate={{ strokeDashoffset: [0, -26] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'linear' }}
          />
        </motion.svg>

        <motion.svg
          aria-hidden="true"
          style={{ x: waveFrontX }}
          animate={{ y: [2, -2, 2] }}
          transition={{ repeat: Infinity, duration: 4.8, ease: 'easeInOut' }}
          viewBox="0 0 1600 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 -left-[6%] h-full w-[112%] will-change-transform"
        >
          {/* Crimson silk Mizuhiki cord */}
          <path
            d="M0,48 C220,98 440,18 680,66 C920,112 1140,20 1380,68 C1490,90 1550,52 1600,62"
            fill="none"
            stroke="#C92A2A"
            strokeWidth="2"
            strokeOpacity="0.52"
          />
          {/* Fine golden flowing echo */}
          <motion.path
            d="M0,54 C220,104 440,24 680,72 C920,118 1140,26 1380,74 C1490,96 1550,58 1600,68"
            fill="none"
            stroke={accentColor}
            strokeWidth="1.2"
            strokeOpacity="0.45"
            strokeDasharray="5 9"
            animate={{ strokeDashoffset: [0, 28] }}
            transition={{ repeat: Infinity, duration: 2.6, ease: 'linear' }}
          />
        </motion.svg>

        {/* Center Interactive Culinary Bridge Pill (Panduan Rasa -> Rakit Nampan) */}
        <div className="relative z-10 flex items-center gap-2.5 px-3 sm:gap-5">
          {/* Left decorative spinning diamond knot (visible on HP too!) */}
          <motion.span
            aria-hidden="true"
            animate={{ rotate: [45, 225, 45], scale: [0.85, 1.15, 0.85] }}
            transition={{ repeat: Infinity, duration: 3.8, ease: 'easeInOut' }}
            className="h-2 w-2 rounded-[2px] border border-[#C92A2A]/70 bg-[#F7BE38] shadow-xs sm:h-2.5 sm:w-2.5"
          />

          <motion.button
            type="button"
            onClick={scrollToBuilder}
            animate={{ y: [0, -3, 0] }}
            transition={{ repeat: Infinity, duration: 3.3, ease: 'easeInOut' }}
            whileHover={{ y: -4, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="group relative inline-flex cursor-pointer items-center gap-2.5 overflow-hidden rounded-full border-2 border-[#161412] bg-[#FFFDF9] px-3.5 py-1.5 shadow-[3px_3px_0px_#161412] transition hover:bg-[#FFF8E8] sm:gap-3.5 sm:px-5 sm:py-2"
          >
            <motion.span
              aria-hidden="true"
              animate={{ x: ['-130%', '260%'] }}
              transition={{ repeat: Infinity, repeatDelay: 2.8, duration: 1.2, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-20 bg-gradient-to-r from-transparent via-[#EAA221]/25 to-transparent"
            />
            <span className="hidden items-center gap-1.5 font-mono-receipt text-[10px] font-bold tracking-[0.14em] text-[#5A3921]/75 uppercase md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#EAA221]" />
              PAHAM RASA
            </span>

            {/* Center Icon Seal (Racik Nampan) with living gentle tilt & pulse */}
            <motion.span
              animate={{ rotate: [-7, 7, -7], scale: [1, 1.07, 1] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#EAA221] bg-[#C92A2A] shadow-sm will-change-transform sm:h-8 sm:w-8"
            >
              <UtensilsCrossed className="h-3.5 w-3.5 text-[#F7BE38] sm:h-4 sm:w-4" />
            </motion.span>

            <span className="inline-flex items-center gap-1.5 font-mono-receipt text-[10px] font-extrabold tracking-[0.14em] text-[#161412] uppercase sm:text-[11px]">
              <span>MULAI RACIK NAMPAN</span>
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, 3, 0] }}
                transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
                className="text-[#C92A2A]"
              >
                ↓
              </motion.span>
            </span>
          </motion.button>

          {/* Right decorative spinning diamond knot (visible on HP too!) */}
          <motion.span
            aria-hidden="true"
            animate={{ rotate: [45, -135, 45], scale: [0.85, 1.15, 0.85] }}
            transition={{ repeat: Infinity, duration: 3.8, ease: 'easeInOut' }}
            className="h-2 w-2 rounded-[2px] border border-[#C92A2A]/70 bg-[#F7BE38] shadow-xs sm:h-2.5 sm:w-2.5"
          />
        </div>
      </div>
    );
  }

  if (variant === 'bundle-coupon') {
    const scrollToBundles = () => {
      document.getElementById('paket')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
      <div
        ref={wrapperRef}
        className="relative z-10 -mt-[2px] -mb-[2px] flex h-24 w-full items-center justify-center overflow-hidden select-none sm:h-28 lg:h-30"
        style={{
          background: `linear-gradient(180deg, ${fromColor} 0%, ${fromColor} 85%, ${toColor} 85%, ${toColor} 100%)`,
        }}
      >
        {/* Bottom sculpted cream-white (#FFFDF9) coupon-arch surface with subtle paper elevation */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1600 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-[2px] left-0 block h-[62%] w-full drop-shadow-[0_-4px_12px_rgba(22,20,18,0.06)]"
        >
          <path
            d="M0,36 Q400,4 800,32 T1600,36 L1600,124 L0,124 Z"
            fill={toColor}
          />
          {/* Subtle golden top lip */}
          <path
            d="M0,36 Q400,4 800,32 T1600,36"
            fill="none"
            stroke={accentColor}
            strokeOpacity="0.45"
            strokeWidth="1.8"
          />
        </svg>

        {/* Scroll-drifting + continuously animated marching perforation tear line */}
        <motion.svg
          aria-hidden="true"
          style={{ x: waveFrontX }}
          viewBox="0 0 1600 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 -left-[6%] h-full w-[112%] will-change-transform"
        >
          <motion.path
            d="M0,62 Q400,30 800,58 T1600,62"
            fill="none"
            stroke="#C92A2A"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray="8 8"
            animate={{ strokeDashoffset: [0, -32] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'linear' }}
          />
          <motion.path
            d="M0,70 Q400,38 800,66 T1600,70"
            fill="none"
            stroke={accentColor}
            strokeOpacity="0.4"
            strokeWidth="1.2"
            strokeDasharray="4 10"
            animate={{ strokeDashoffset: [0, 28] }}
            transition={{ repeat: Infinity, duration: 2.8, ease: 'linear' }}
          />
        </motion.svg>

        {/* Center Interactive Japanese Coupon Ticket Pill ("得" = Hemat / Untung!) */}
        <div className="relative z-10 flex items-center gap-3 px-4 sm:gap-5">
          <motion.span
            aria-hidden="true"
            animate={{ rotate: [45, 225, 45], scale: [0.9, 1.15, 0.9] }}
            transition={{ repeat: Infinity, duration: 4.2, ease: 'easeInOut' }}
            className="hidden h-2 w-2 rounded-[1.5px] bg-[#C92A2A]/75 sm:block"
          />

          <motion.button
            type="button"
            onClick={scrollToBundles}
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: false, amount: 'some' }}
            animate={{ y: [0, -3.5, 0] }}
            transition={{
              opacity: { duration: 0.45 },
              scale: { duration: 0.45 },
              y: { repeat: Infinity, duration: 3.1, ease: 'easeInOut' },
            }}
            whileHover={{ y: -5, scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            className="group relative inline-flex cursor-pointer items-center gap-2.5 overflow-hidden rounded-full border-2 border-[#161412] bg-[#161412] px-3.5 py-1.5 text-[#FFFDF9] shadow-[3px_3px_0px_#EAA221] transition hover:bg-[#221916] sm:gap-3.5 sm:px-5 sm:py-2"
          >
            {/* Shimmer light gliding across the coupon pill */}
            <motion.span
              aria-hidden="true"
              animate={{ x: ['-130%', '260%'] }}
              transition={{ repeat: Infinity, repeatDelay: 2.4, duration: 1.15, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-20 bg-gradient-to-r from-transparent via-[#F7BE38]/30 to-transparent"
            />

            <span
              aria-hidden="true"
              className="relative hidden items-center gap-1.5 font-mono-receipt text-[10px] font-bold tracking-[0.14em] text-[#E9DEC9]/75 uppercase md:inline-flex"
            >
              MAU LEBIH HEMAT?
            </span>

            {/* Center Living Discount Tag Seal */}
            <motion.span
              style={{ rotate: medallionRotate, scale: medallionScale }}
              animate={{ rotate: [-6, 6, -6] }}
              transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
              className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#F7BE38] bg-gradient-to-br from-[#EAA221] to-[#C87D0E] shadow-[0_0_12px_rgba(247,190,56,0.45)] will-change-transform sm:h-8 sm:w-8"
            >
              <Tag className="h-3.5 w-3.5 text-[#161412] sm:h-4 sm:w-4" />
            </motion.span>

            <span className="relative inline-flex items-center gap-1.5 font-mono-receipt text-[10px] font-extrabold tracking-[0.14em] text-[#F7BE38] uppercase sm:text-[11px]">
              <span>PAKET BUNDLING S/D 14%</span>
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, 3, 0] }}
                transition={{ repeat: Infinity, duration: 1.35, ease: 'easeInOut' }}
                className="text-white"
              >
                ↓
              </motion.span>
            </span>
          </motion.button>

          <motion.span
            aria-hidden="true"
            animate={{ rotate: [45, -135, 45], scale: [0.9, 1.15, 0.9] }}
            transition={{ repeat: Infinity, duration: 4.2, ease: 'easeInOut' }}
            className="hidden h-2 w-2 rounded-[1.5px] bg-[#C92A2A]/75 sm:block"
          />
        </div>
      </div>
    );
  }

  if (variant === 'event-cta-bridge') {
    const scrollToEventForm = () => {
      document.getElementById('paket-acara')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
      <div
        ref={wrapperRef}
        className="relative z-10 -mt-[2px] -mb-[2px] flex h-24 w-full items-center justify-center overflow-hidden select-none sm:h-28 lg:h-30"
        style={{
          background: `linear-gradient(180deg, ${fromColor} 0%, #FAF2E3 50%, ${toColor} 100%)`,
        }}
      >
        {/* Draped Matsuri Festival Garland Arcs — continuously flowing + gently swaying */}
        <motion.svg
          aria-hidden="true"
          style={{ x: waveBackX }}
          animate={{ y: [-2, 2.5, -2] }}
          transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          viewBox="0 0 1600 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 -left-[6%] h-full w-[112%] will-change-transform"
        >
          {/* Draped crimson festival cord */}
          <path
            d="M0,26 Q266,92 533,34 T1066,34 T1600,26"
            fill="none"
            stroke="#C92A2A"
            strokeWidth="2.1"
            strokeOpacity="0.54"
          />
          {/* Continuously marching parallel golden thread */}
          <motion.path
            d="M0,34 Q266,98 533,42 T1066,42 T1600,34"
            fill="none"
            stroke={accentColor}
            strokeWidth="1.6"
            strokeOpacity="0.72"
            strokeDasharray="6 6"
            animate={{ strokeDashoffset: [0, -24] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
          />
        </motion.svg>

        {/* Center Interactive Matsuri Event Bridge + Flanking Mini Swaying Paper Lanterns (Visible on HP too!) */}
        <div className="relative z-10 flex items-center gap-2 px-3 sm:gap-5">
          {/* Left Mini Swaying Red Lantern */}
          <motion.div
            aria-hidden="true"
            animate={{ rotate: [-9, 9, -9] }}
            transition={{ repeat: Infinity, duration: 3.1, ease: 'easeInOut' }}
            style={{ transformOrigin: 'top center' }}
            className="shrink-0"
          >
            <svg viewBox="0 0 28 40" className="h-7 w-5 drop-shadow-sm sm:h-9 sm:w-6">
              <line x1="14" y1="0" x2="14" y2="6" stroke="#5A3921" strokeWidth="1.6" />
              <rect x="9" y="5" width="10" height="3" rx="1" fill="#161412" />
              <ellipse cx="14" cy="20" rx="10" ry="13" fill="#C92A2A" stroke="#F7BE38" strokeWidth="1.3" />
              <line x1="6" y1="15" x2="22" y2="15" stroke="#F7BE38" strokeOpacity="0.5" strokeWidth="0.9" />
              <line x1="6" y1="25" x2="22" y2="25" stroke="#F7BE38" strokeOpacity="0.5" strokeWidth="0.9" />
              <rect x="10" y="32" width="8" height="2.5" rx="1" fill="#161412" />
              <line x1="14" y1="34.5" x2="14" y2="39" stroke="#EAA221" strokeWidth="1.6" />
            </svg>
          </motion.div>

          <motion.button
            type="button"
            onClick={scrollToEventForm}
            animate={{ y: [0, -3.5, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
            whileHover={{ y: -4, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="group relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border-2 border-[#161412] bg-[#FFFDF9] px-3 py-1.5 shadow-[3px_3px_0px_#C92A2A] transition hover:bg-[#FFF7E6] sm:gap-3.5 sm:px-5 sm:py-2"
          >
            <motion.span
              aria-hidden="true"
              animate={{ x: ['-130%', '260%'] }}
              transition={{ repeat: Infinity, repeatDelay: 2.3, duration: 1.15, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-20 bg-gradient-to-r from-transparent via-[#C92A2A]/20 to-transparent"
            />
            <span className="hidden items-center gap-1.5 font-mono-receipt text-[10px] font-bold tracking-[0.14em] text-[#5A3921]/80 uppercase md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              TERBUKTI 20+ EVENT
            </span>

            {/* Center Living Event Booth Seal */}
            <motion.span
              animate={{ rotate: [-8, 8, -8], scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#F7BE38] bg-[#C92A2A] shadow-[0_0_10px_rgba(201,42,42,0.35)] will-change-transform sm:h-8 sm:w-8"
            >
              <Store className="h-3.5 w-3.5 text-[#FFF5D6] sm:h-4 sm:w-4" />
            </motion.span>

            <span className="inline-flex items-center gap-1.5 font-mono-receipt text-[10px] font-extrabold tracking-[0.12em] text-[#161412] uppercase whitespace-nowrap sm:text-[11px] sm:tracking-[0.14em]">
              <span>BOOKING BOX &amp; BOOTH</span>
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, 3, 0] }}
                transition={{ repeat: Infinity, duration: 1.35, ease: 'easeInOut' }}
                className="text-[#C92A2A]"
              >
                ↓
              </motion.span>
            </span>
          </motion.button>

          {/* Right Mini Swaying Red Lantern */}
          <motion.div
            aria-hidden="true"
            animate={{ rotate: [9, -9, 9] }}
            transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
            style={{ transformOrigin: 'top center' }}
            className="shrink-0"
          >
            <svg viewBox="0 0 28 40" className="h-7 w-5 drop-shadow-sm sm:h-9 sm:w-6">
              <line x1="14" y1="0" x2="14" y2="6" stroke="#5A3921" strokeWidth="1.6" />
              <rect x="9" y="5" width="10" height="3" rx="1" fill="#161412" />
              <ellipse cx="14" cy="20" rx="10" ry="13" fill="#C92A2A" stroke="#F7BE38" strokeWidth="1.3" />
              <line x1="6" y1="15" x2="22" y2="15" stroke="#F7BE38" strokeOpacity="0.5" strokeWidth="0.9" />
              <line x1="6" y1="25" x2="22" y2="25" stroke="#F7BE38" strokeOpacity="0.5" strokeWidth="0.9" />
              <rect x="10" y="32" width="8" height="2.5" rx="1" fill="#161412" />
              <line x1="14" y1="34.5" x2="14" y2="39" stroke="#EAA221" strokeWidth="1.6" />
            </svg>
          </motion.div>
        </div>
      </div>
    );
  }

  if (variant === 'polaroid-filmstrip') {
    const scrollToGallery = () => {
      document.getElementById('galeri')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
      <div
        ref={wrapperRef}
        className="relative z-10 -mt-[2px] -mb-[2px] flex h-20 w-full items-center justify-center overflow-hidden select-none sm:h-24"
        style={{ backgroundColor: fromColor }}
      >
        {/* Continuously rolling Vintage Camera Filmstrip Sprocket Track */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden opacity-45"
        >
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ repeat: Infinity, duration: 18, ease: 'linear' }}
            className="flex w-[200%] items-center border-y border-[#161412]/18 py-1.5 will-change-transform"
          >
            {Array.from({ length: 48 }).map((_, i) => (
              <div key={i} className="flex flex-1 justify-center px-2">
                <span className="h-2 w-3.5 shrink-0 rounded-[2px] border border-[#161412]/35 bg-[#EAA221]/30" />
              </div>
            ))}
          </motion.div>
        </div>

        {/* Center Minimal Shutter Pill ("写" = Potret / Momen) */}
        <motion.button
          type="button"
          onClick={scrollToGallery}
          animate={{ y: [0, -3.5, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
          whileHover={{ y: -4, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="relative z-10 inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border-2 border-[#161412] bg-[#FFFDF9] px-3 py-1.5 whitespace-nowrap shadow-[3px_3px_0px_#EAA221] transition hover:bg-[#161412] hover:text-[#FFFDF9] sm:gap-3 sm:px-5 sm:py-2"
        >
          <motion.span
            aria-hidden="true"
            animate={{ x: ['-130%', '260%'] }}
            transition={{ repeat: Infinity, repeatDelay: 2.4, duration: 1.15, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-20 bg-gradient-to-r from-transparent via-[#EAA221]/30 to-transparent"
          />
          <motion.span
            animate={{ rotate: [0, 12, -12, 0], scale: [1, 1.08, 1] }}
            transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#EAA221] bg-[#161412] shadow-xs will-change-transform sm:h-7 sm:w-7"
          >
            <Camera className="h-3 w-3 text-[#F7BE38] sm:h-3.5 sm:w-3.5" />
          </motion.span>
          <span className="font-mono-receipt text-[9.5px] font-extrabold tracking-[0.12em] uppercase sm:text-[11px] sm:tracking-[0.15em]">
            INTIP MOMEN SERU DI BOOTH
          </span>
          <motion.span
            aria-hidden="true"
            animate={{ y: [0, 3, 0] }}
            transition={{ repeat: Infinity, duration: 1.35, ease: 'easeInOut' }}
            className="font-bold text-[#C92A2A]"
          >
            ↓
          </motion.span>
        </motion.button>
      </div>
    );
  }

  if (variant === 'lokasi-horizon') {
    return (
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className="pointer-events-none relative z-10 -mt-[2px] -mb-[2px] h-16 w-full overflow-hidden select-none sm:h-22 lg:h-24"
        style={{
          background: `linear-gradient(180deg, ${fromColor} 0%, ${fromColor} 86%, ${toColor} 86%, ${toColor} 100%)`,
        }}
      >
        {/* Back drifting crimson-warm horizon echo */}
        <motion.svg
          style={{ x: waveBackX }}
          viewBox="0 0 1600 120"
          preserveAspectRatio="none"
          className="absolute -bottom-[1px] -left-[6%] block h-[92%] w-[112%] will-change-transform"
        >
          <path
            d="M0,70 C380,10 1220,10 1600,70 L1600,122 L0,122 Z"
            fill="#C92A2A"
            fillOpacity="0.22"
          />
        </motion.svg>

        {/* Front crisp dark night-yatai horizon arch matching LocationsSection (#22100E) */}
        <svg
          viewBox="0 0 1600 120"
          preserveAspectRatio="none"
          className="absolute -bottom-[2px] left-0 block h-[82%] w-full"
        >
          <defs>
            <linearGradient id="lokasiRimGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EAA221" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#F7BE38" stopOpacity="1" />
              <stop offset="100%" stopColor="#EAA221" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path
            d="M0,76 C400,12 1200,12 1600,76 L1600,124 L0,124 Z"
            fill={toColor}
          />
          <path
            d="M0,76 C400,12 1200,12 1600,76"
            fill="none"
            stroke="url(#lokasiRimGold)"
            strokeWidth="2.6"
          />
        </svg>

        {/* Center Living Location Crest */}
        <motion.div
          animate={{ y: [0, -3, 0], rotate: [-7, 7, -7], scale: [1, 1.06, 1] }}
          transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
          className="absolute top-[42%] left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#EAA221]/80 bg-[#22100E] p-0.5 shadow-[0_6px_20px_rgba(234,162,33,0.38)] will-change-transform sm:h-10 sm:w-10"
        >
          <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#EAA221] to-[#C87D0E]">
            <MapPin className="h-3.5 w-3.5 text-[#161412] sm:h-4 sm:w-4" />
          </div>
        </motion.div>
      </div>
    );
  }

  if (variant === 'wave-seigaiha') {
    return (
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className="pointer-events-none relative z-20 -mt-12 -mb-[2px] h-14 w-full overflow-hidden select-none sm:-mt-16 sm:h-20 lg:-mt-20 lg:h-24"
        style={{
          background: `linear-gradient(180deg, transparent 0%, transparent 92%, ${toColor} 92%, ${toColor} 100%)`,
        }}
      >
        {/* Layer 1 (Back): Sculpted opaque warm washi-sand wave (zero muddy dark smear over light plates!) */}
        <motion.svg
          style={{ x: waveBackX }}
          viewBox="0 0 1600 120"
          preserveAspectRatio="none"
          className="absolute -bottom-[1px] -left-[6%] block h-full w-[112%] drop-shadow-[0_-6px_14px_rgba(22,20,18,0.22)] will-change-transform"
        >
          <defs>
            <linearGradient id="washiGoldRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D98B14" stopOpacity="0.65" />
              <stop offset="30%" stopColor="#F7BE38" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#FFF0B8" stopOpacity="1" />
              <stop offset="70%" stopColor="#F7BE38" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#D98B14" stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <path
            d="M0,74 C260,34 520,86 800,44 C1080,86 1340,34 1600,74 L1600,122 L0,122 Z"
            fill="#E9DEC9"
          />
          <path
            d="M0,74 C260,34 520,86 800,44 C1080,86 1340,34 1600,74"
            fill="none"
            stroke="url(#washiGoldRim)"
            strokeWidth="2.4"
          />
        </motion.svg>

        {/* Layer 2 (Mid): Thin crisp crimson lacquer + gold leaf Kintsugi accent contour */}
        <motion.svg
          style={{ x: waveFrontX }}
          viewBox="0 0 1600 120"
          preserveAspectRatio="none"
          className="absolute -bottom-[1px] -left-[6%] block h-[90%] w-[112%] will-change-transform"
        >
          <path
            d="M0,68 C320,96 560,36 800,46 C1040,36 1280,96 1600,68 L1600,122 L0,122 Z"
            fill="#C92A2A"
            fillOpacity="0.92"
          />
        </motion.svg>

        {/* Layer 3 (Front): Pure solid #F6EFE2 cream Washi horizon arch matching Buku Panduan 3D */}
        <svg
          viewBox="0 0 1600 120"
          preserveAspectRatio="none"
          className="absolute -bottom-[2px] left-0 block h-[86%] w-full drop-shadow-[0_-3px_8px_rgba(22,20,18,0.12)]"
        >
          <defs>
            <linearGradient id="kintsugiLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EAA221" stopOpacity="0.55" />
              <stop offset="50%" stopColor="#F7BE38" stopOpacity="1" />
              <stop offset="100%" stopColor="#EAA221" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <path
            d="M0,74 C320,96 560,40 800,48 C1040,40 1280,96 1600,74 L1600,124 L0,124 Z"
            fill={toColor}
          />
          <path
            d="M0,74 C320,96 560,40 800,48 C1040,40 1280,96 1600,74"
            fill="none"
            stroke="url(#kintsugiLine)"
            strokeWidth="2.4"
          />
        </svg>

        {/* Aesthetic Kintsugi-Framed Hanko Crest centered at the symmetrical apex */}
        <div className="absolute top-[48%] left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 sm:gap-3.5">
          <motion.span
            animate={{ rotate: [45, 225, 45], scale: [0.85, 1.2, 0.85] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            className="h-1.5 w-1.5 rounded-[1px] bg-[#F7BE38] shadow-xs"
          />
          <motion.div
            animate={{ y: [0, -2.5, 0], rotate: [-6, 6, -6], scale: [1, 1.06, 1] }}
            transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAA221]/80 bg-[#FFFDF9] p-0.5 shadow-[0_6px_18px_rgba(22,20,18,0.22)] will-change-transform sm:h-10 sm:w-10 sm:p-1"
            data-variant={variant}
          >
            <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#D93025] to-[#9E1B1F] ring-1 ring-[#F7BE38]/75">
              <Flame className="h-3.5 w-3.5 fill-[#F7BE38]/40 text-[#FFF5D6] sm:h-4 sm:w-4" />
            </div>
          </motion.div>
          <motion.span
            animate={{ rotate: [45, -135, 45], scale: [0.85, 1.2, 0.85] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            className="h-1.5 w-1.5 rounded-[1px] bg-[#F7BE38] shadow-xs"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none relative z-10 -mt-[2px] -mb-[2px] h-16 w-full overflow-hidden select-none sm:h-22 lg:h-26"
      style={{
        background: `linear-gradient(180deg, ${fromColor} 0%, ${fromColor} ${variant === 'noren-arch' ? '84%' : '93%'}, ${toColor} ${variant === 'noren-arch' ? '84%' : '93%'}, ${toColor} 100%)`,
      }}
    >
      {/* Localized warm center glow (fully contained vertically — zero top-edge clip!) */}
      <div
        className="absolute inset-x-0 top-0 h-full"
        style={{
          background:
            variant === 'noren-arch'
              ? 'radial-gradient(ellipse 44% 42% at 50% 62%, rgba(201,42,42,0.10), transparent 72%)'
              : 'radial-gradient(ellipse 44% 42% at 50% 62%, rgba(234,162,33,0.14), transparent 72%)',
        }}
      />

      {/* BACK LAYER WAVE (gentle crimson/gold echo drifting with scroll) */}
      <motion.svg
        style={{ x: waveBackX }}
        viewBox="0 0 1600 120"
        preserveAspectRatio="none"
        className="absolute -bottom-[1px] -left-[6%] block h-[88%] w-[112%] will-change-transform"
      >
        {variant === 'noren-arch' && (
          <path
            d="M0,58 Q200,98 400,58 T800,58 T1200,58 T1600,58 L1600,122 L0,122 Z"
            fill="#C92A2A"
            fillOpacity="0.24"
          />
        )}
        {variant === 'ticket-crest' && (
          <path
            d="M0,48 C300,104 540,16 800,62 C1060,108 1300,20 1600,64 L1600,122 L0,122 Z"
            fill={accentColor}
            fillOpacity="0.26"
          />
        )}
      </motion.svg>

      {/* FRONT CRISP SOLID WAVE (exact destination background color!) */}
      <motion.svg
        style={{ x: waveFrontX }}
        viewBox="0 0 1600 120"
        preserveAspectRatio="none"
        className="absolute -bottom-[2px] -left-[6%] block h-[78%] w-[112%] will-change-transform"
      >
        {variant === 'noren-arch' && (
          <>
            <path
              d="M0,74 Q200,28 400,74 T800,74 T1200,74 T1600,74 L1600,124 L0,124 Z"
              fill={toColor}
            />
            <motion.path
              d="M0,74 Q200,28 400,74 T800,74 T1200,74 T1600,74"
              fill="none"
              stroke={accentColor}
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeDasharray="10 8"
              animate={{ strokeDashoffset: [0, -36] }}
              transition={{ repeat: Infinity, duration: 2.6, ease: 'linear' }}
            />
          </>
        )}
        {variant === 'ticket-crest' && (
          <>
            <path
              d="M0,66 C260,106 520,26 800,58 C1080,90 1340,22 1600,70 L1600,124 L0,124 Z"
              fill={toColor}
            />
            <path
              d="M0,66 C260,106 520,26 800,58 C1080,90 1340,22 1600,70"
              fill="none"
              stroke={accentColor}
              strokeOpacity="0.6"
              strokeWidth="2"
            />
          </>
        )}
      </motion.svg>

      {/* Center Animated Hanko-Style Accent Emblem (continuous living pulse & tilt!) */}
      <motion.div
        animate={{ y: [0, -3, 0], rotate: [-7, 7, -7], scale: [1, 1.07, 1] }}
        transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
        className="absolute top-1/2 left-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border shadow-md will-change-transform sm:h-9 sm:w-9"
        data-variant={variant}
      >
        <div
          className="flex h-full w-full items-center justify-center rounded-full border border-[#EAA221]/65"
          style={{
            backgroundColor: variant === 'noren-arch' ? '#161412' : '#C92A2A',
          }}
        >
          {variant === 'noren-arch' ? (
            <Sparkles className="h-3.5 w-3.5 text-[#F7BE38] sm:h-4 sm:w-4" />
          ) : (
            <Award className="h-3.5 w-3.5 text-[#F7BE38] sm:h-4 sm:w-4" />
          )}
        </div>
      </motion.div>
    </div>
  );
};
