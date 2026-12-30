import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

export type SectionTransitionVariant =
  | 'wave-seigaiha'
  | 'noren-arch'
  | 'ticket-crest'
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
        className="pointer-events-none relative w-full overflow-hidden py-6 select-none sm:py-8"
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

  if (variant === 'wave-seigaiha') {
    return (
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className="pointer-events-none relative h-16 w-full overflow-hidden select-none sm:h-24 lg:h-24"
        style={{ backgroundColor: fromColor }}
      >
        {/* Subtle Seigaiha texture filling flush from top edge (no dark empty strip) */}
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.09]"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            maskImage: 'linear-gradient(180deg, black 0%, black 60%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(180deg, black 0%, black 60%, transparent 100%)',
          }}
        >
          <defs>
            <pattern
              id="transSeigaiha"
              width="52"
              height="26"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 26 A26 26 0 0 1 52 26 M9 26 A17 17 0 0 1 43 26 M18 26 A8 8 0 0 1 34 26"
                fill="none"
                stroke={accentColor}
                strokeWidth="1.2"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#transSeigaiha)" />
        </svg>

        {/* Wave 1 (back): deep cocoa/brown undulating wave */}
        <motion.svg
          style={{ x: waveBackX }}
          viewBox="0 0 1600 140"
          preserveAspectRatio="none"
          className="absolute -bottom-[1px] -left-[6%] block h-full w-[112%] will-change-transform"
        >
          <path
            d="M0,44 C180,10 340,86 540,48 C740,10 900,88 1100,46 C1300,6 1460,82 1600,42 L1600,142 L0,142 Z"
            fill="#321410"
            fillOpacity="0.88"
          />
          <path
            d="M0,44 C180,10 340,86 540,48 C740,10 900,88 1100,46 C1300,6 1460,82 1600,42"
            fill="none"
            stroke="#C92A2A"
            strokeOpacity="0.32"
            strokeWidth="1.5"
          />
        </motion.svg>

        {/* Wave 2 (mid): warm golden-brown ribbon wave */}
        <motion.svg
          style={{ x: waveFrontX }}
          viewBox="0 0 1600 140"
          preserveAspectRatio="none"
          className="absolute -bottom-[1px] -left-[6%] block h-[88%] w-[112%] will-change-transform"
        >
          <path
            d="M0,78 C200,18 380,108 600,56 C820,4 1020,104 1240,54 C1420,14 1520,84 1600,58 L1600,142 L0,142 Z"
            fill={accentColor}
            fillOpacity="0.46"
          />
        </motion.svg>

        {/* Wave 3 (front): crisp cream wave matching Buku Panduan 3D */}
        <motion.svg
          style={{ x: waveBackX }}
          viewBox="0 0 1600 140"
          preserveAspectRatio="none"
          className="absolute -bottom-[2px] -left-[6%] block h-[78%] w-[112%] will-change-transform"
        >
          <path
            d="M0,88 C220,30 400,114 640,68 C860,24 1060,110 1300,62 C1460,30 1540,88 1600,72 L1600,144 L0,144 Z"
            fill={toColor}
          />
          <path
            d="M0,88 C220,30 400,114 640,68 C860,24 1060,110 1300,62 C1460,30 1540,88 1600,72"
            fill="none"
            stroke={accentColor}
            strokeOpacity="0.72"
            strokeWidth="2.2"
          />
        </motion.svg>

        {/* Center Animated Hanko-Style Accent Emblem */}
        <motion.div
          style={{ rotate: medallionRotate, scale: medallionScale }}
          className="absolute top-[52%] left-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border shadow-md will-change-transform sm:h-9 sm:w-9"
          data-variant={variant}
        >
          <div className="flex h-full w-full items-center justify-center rounded-full border border-[#EAA221]/65 bg-[#C92A2A]">
            <span className="text-[10px] leading-none font-black text-[#F7BE38] sm:text-xs">
              焼
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none relative h-16 w-full overflow-hidden select-none sm:h-22 lg:h-26"
      style={{ backgroundColor: fromColor }}
    >
      {/* Localized warm center glow (no flat muddy horizontal band) */}
      <div
        className="absolute inset-x-0 top-0 h-full"
        style={{
          background:
            variant === 'noren-arch'
              ? 'radial-gradient(ellipse 48% 90% at 50% 65%, rgba(201,42,42,0.12), transparent 72%)'
              : 'radial-gradient(ellipse 48% 85% at 50% 65%, rgba(234,162,33,0.18), transparent 72%)',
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
            <path
              d="M0,74 Q200,28 400,74 T800,74 T1200,74 T1600,74"
              fill="none"
              stroke={accentColor}
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeDasharray="10 8"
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

      {/* Center Animated Hanko-Style Accent Emblem (1:1 aspect ratio, crisp & scroll-reactive) */}
      <motion.div
        style={{ rotate: medallionRotate, scale: medallionScale }}
        className="absolute top-1/2 left-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border shadow-md will-change-transform sm:h-9 sm:w-9"
        data-variant={variant}
      >
        <div
          className="flex h-full w-full items-center justify-center rounded-full border border-[#EAA221]/65"
          style={{
            backgroundColor: variant === 'noren-arch' ? '#161412' : '#C92A2A',
          }}
        >
          <span className="text-[10px] leading-none font-black text-[#F7BE38] sm:text-xs">
            {variant === 'noren-arch' ? '味' : '祭'}
          </span>
        </div>
      </motion.div>
    </div>
  );
};
