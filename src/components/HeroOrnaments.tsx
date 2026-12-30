import React from 'react';
import { motion } from 'framer-motion';

interface HeroOrnamentsProps {
  dimmed?: boolean;
  hideSideText?: boolean;
}

/**
 * Authentic Japanese-Korean street-stall ornaments inspired by KHANTAKO's real booth:
 * - Always-visible Seigaiha (Japanese wave) background texture, corner gold brackets & floating sparks
 * - Swaying red Chochin paper lanterns & editorial side stamps (which gracefully fade when zoomed so text stays clean)
 */
export const HeroOrnaments: React.FC<HeroOrnamentsProps> = ({
  dimmed = false,
  hideSideText = false,
}) => {
  return (
    <motion.div
      animate={{ opacity: dimmed ? 0.35 : 1 }}
      transition={{ duration: 0.45 }}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* 1. Always-on Subtle Seigaiha (Japanese Wave) Pattern Overlay */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.085]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="seigaiha"
            width="60"
            height="30"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 30 A30 30 0 0 1 60 30 M10 30 A20 20 0 0 1 50 30 M20 30 A10 10 0 0 1 40 30"
              fill="none"
              stroke="#F7BE38"
              strokeWidth="1.2"
            />
            <path
              d="M-30 15 A30 30 0 0 1 30 15 M-20 15 A20 20 0 0 1 20 15 M-10 15 A10 10 0 0 1 10 15"
              fill="none"
              stroke="#F7BE38"
              strokeWidth="1.2"
            />
            <path
              d="M30 15 A30 30 0 0 1 90 15 M40 15 A20 20 0 0 1 80 15 M50 15 A10 10 0 0 1 70 15"
              fill="none"
              stroke="#F7BE38"
              strokeWidth="1.2"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#seigaiha)" />
      </svg>

      {/* 2 & 3 & 4. Swaying Lanterns + Editorial Side Stamps (fade out cleanly in Stage 2 so nothing ghosts behind left buttons) */}
      <motion.div
        animate={{ opacity: hideSideText ? 0 : 1 }}
        transition={{ duration: 0.35 }}
      >
      {/* 2. Left Swaying Japanese Chochin Paper Lantern (たこ焼) */}
      <motion.div
        animate={{ rotate: [-2.8, 2.8, -2.8] }}
        transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top center' }}
        className="absolute top-16 left-6 hidden flex-col items-center md:flex lg:left-14"
      >
        {/* Hanging cord */}
        <div className="h-10 w-[2px] bg-gradient-to-b from-[#F7BE38]/60 to-[#161412]" />
        {/* Warm glow behind lantern */}
        <div className="relative flex flex-col items-center">
          <div className="absolute inset-0 scale-150 rounded-full bg-[#EAA221]/25 blur-2xl" />
          <svg
            viewBox="0 0 90 148"
            className="relative h-32 w-20 drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)] lg:h-40 lg:w-24"
          >
            {/* Top cap */}
            <rect x="27" y="4" width="36" height="9" rx="3" fill="#161412" stroke="#F7BE38" strokeWidth="1.5" />
            {/* Lantern body */}
            <ellipse cx="45" cy="70" rx="34" ry="56" fill="url(#lanternRedL)" stroke="#F7BE38" strokeWidth="1.5" />
            {/* Horizontal bamboo ribs */}
            <path d="M16 44 Q45 50 74 44" stroke="#7A1318" strokeWidth="1.4" fill="none" opacity="0.65" />
            <path d="M12 68 Q45 75 78 68" stroke="#7A1318" strokeWidth="1.4" fill="none" opacity="0.65" />
            <path d="M16 94 Q45 100 74 94" stroke="#7A1318" strokeWidth="1.4" fill="none" opacity="0.65" />
            {/* Center cream calligraphy plaque */}
            <rect x="33" y="28" width="24" height="84" rx="12" fill="#FFFDF9" opacity="0.92" />
            <text
              x="45"
              y="52"
              textAnchor="middle"
              fill="#161412"
              fontSize="15"
              fontWeight="800"
            >
              た
            </text>
            <text
              x="45"
              y="74"
              textAnchor="middle"
              fill="#161412"
              fontSize="15"
              fontWeight="800"
            >
              こ
            </text>
            <text
              x="45"
              y="96"
              textAnchor="middle"
              fill="#C92A2A"
              fontSize="15"
              fontWeight="800"
            >
              焼
            </text>
            {/* Bottom cap & tassel */}
            <rect x="29" y="123" width="32" height="8" rx="3" fill="#161412" stroke="#F7BE38" strokeWidth="1.5" />
            <line x1="45" y1="131" x2="45" y2="146" stroke="#F7BE38" strokeWidth="2.5" strokeLinecap="round" />
            <defs>
              <radialGradient id="lanternRedL" cx="50%" cy="45%" r="60%">
                <stop offset="0%" stopColor="#F55B3B" />
                <stop offset="65%" stopColor="#C92A2A" />
                <stop offset="100%" stopColor="#7C1418" />
              </radialGradient>
            </defs>
          </svg>
        </div>
      </motion.div>

      {/* 3. Right Swaying Japanese Chochin Paper Lantern (屋台 / Street Stall) */}
      <motion.div
        animate={{ rotate: [2.5, -2.5, 2.5] }}
        transition={{ repeat: Infinity, duration: 6.2, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top center' }}
        className="absolute top-16 right-6 hidden flex-col items-center md:flex lg:right-14"
      >
        <div className="h-14 w-[2px] bg-gradient-to-b from-[#F7BE38]/60 to-[#161412]" />
        <div className="relative flex flex-col items-center">
          <div className="absolute inset-0 scale-150 rounded-full bg-[#EAA221]/25 blur-2xl" />
          <svg
            viewBox="0 0 90 148"
            className="relative h-32 w-20 drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)] lg:h-40 lg:w-24"
          >
            <rect x="27" y="4" width="36" height="9" rx="3" fill="#161412" stroke="#F7BE38" strokeWidth="1.5" />
            <ellipse cx="45" cy="70" rx="34" ry="56" fill="url(#lanternRedR)" stroke="#F7BE38" strokeWidth="1.5" />
            <path d="M16 44 Q45 50 74 44" stroke="#7A1318" strokeWidth="1.4" fill="none" opacity="0.65" />
            <path d="M12 68 Q45 75 78 68" stroke="#7A1318" strokeWidth="1.4" fill="none" opacity="0.65" />
            <path d="M16 94 Q45 100 74 94" stroke="#7A1318" strokeWidth="1.4" fill="none" opacity="0.65" />
            <rect x="33" y="28" width="24" height="84" rx="12" fill="#FFFDF9" opacity="0.92" />
            <text
              x="45"
              y="52"
              textAnchor="middle"
              fill="#161412"
              fontSize="15"
              fontWeight="800"
            >
              う
            </text>
            <text
              x="45"
              y="74"
              textAnchor="middle"
              fill="#161412"
              fontSize="15"
              fontWeight="800"
            >
              ま
            </text>
            <text
              x="45"
              y="96"
              textAnchor="middle"
              fill="#C92A2A"
              fontSize="15"
              fontWeight="800"
            >
              い
            </text>
            <rect x="29" y="123" width="32" height="8" rx="3" fill="#161412" stroke="#F7BE38" strokeWidth="1.5" />
            <line x1="45" y1="131" x2="45" y2="146" stroke="#F7BE38" strokeWidth="2.5" strokeLinecap="round" />
            <defs>
              <radialGradient id="lanternRedR" cx="50%" cy="45%" r="60%">
                <stop offset="0%" stopColor="#F55B3B" />
                <stop offset="65%" stopColor="#C92A2A" />
                <stop offset="100%" stopColor="#7C1418" />
              </radialGradient>
            </defs>
          </svg>
        </div>
      </motion.div>

      {/* 4. Decorative Editorial Side Stamps (Desktop) */}
      <div className="absolute bottom-24 left-8 hidden flex-col gap-2 lg:flex xl:left-14">
        <div className="flex items-center gap-2 text-[#F7BE38]/85">
          <span className="h-[1px] w-8 bg-[#F7BE38]/60" />
          <span className="font-mono-receipt text-[10px] font-bold tracking-[0.26em] uppercase">
            STREET FOOD JAWA BARAT
          </span>
        </div>
        <p className="font-display text-2xl tracking-wider text-[#FFFDF9]/80">
          FRESH FROM THE PAN
        </p>
        <p className="font-mono-receipt text-[11px] text-[#E9DEC9]/60">
          Kab. Bandung • Festival Citylink • GoFood
        </p>
      </div>

      <div className="absolute right-8 bottom-24 hidden flex-col items-end gap-2 text-right lg:flex xl:right-14">
        <div className="flex items-center gap-2 text-[#F7BE38]/85">
          <span className="font-mono-receipt text-[10px] font-bold tracking-[0.26em] uppercase">
            JEJAK EVENT RESMI
          </span>
          <span className="h-[1px] w-8 bg-[#F7BE38]/60" />
        </div>
        <p className="font-display text-2xl tracking-wider text-[#F7BE38]">
          20+ EVENT BESAR JABAR
        </p>
        <p className="font-mono-receipt text-[11px] text-[#E9DEC9]/60">
          Kurasi Bank Indonesia • Mall &amp; Kampus
        </p>
      </div>
      </motion.div>

      {/* 5. Subtle Golden Decorative Corner Brackets */}
      <div className="absolute top-24 left-6 hidden h-10 w-10 border-t border-l border-[#F7BE38]/25 sm:block" />
      <div className="absolute top-24 right-6 hidden h-10 w-10 border-t border-r border-[#F7BE38]/25 sm:block" />
      <div className="absolute bottom-16 left-6 hidden h-10 w-10 border-b border-l border-[#F7BE38]/25 sm:block" />
      <div className="absolute right-6 bottom-16 hidden h-10 w-10 border-r border-b border-[#F7BE38]/25 sm:block" />

      {/* 6. Floating Warm Golden Sparks */}
      {[10, 22, 31, 69, 78, 90].map((left, idx) => (
        <span
          key={idx}
          className="animate-spark absolute bottom-20 h-1.5 w-1.5 rounded-full bg-[#F7BE38]/75"
          style={{
            left: `${left}%`,
            animationDelay: `${idx * 0.45}s`,
          }}
        />
      ))}
    </motion.div>
  );
};
