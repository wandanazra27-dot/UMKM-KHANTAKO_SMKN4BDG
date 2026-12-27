import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MAC_N_CHEESE_V1_ASSETS,
  normalizeVariantKey,
} from '../../data/realisticMenuAssets';

interface MacNCheeseStageProps {
  variantId: string;
  toppingIds: string[];
}

/**
 * Dedicated Baked Ceramic Street-Food Counter stage for Mac n Cheese.
 *
 * Strict Layer Hierarchy (bottom -> top):
 *   1. Base Food    (z-10) — mac-original.png | mac-mozarella.png (black ceramic bowl)
 *   2. Parsley      (z-20) — parsley.png (scattered inside food opening)
 *   3. Chili Flakes (z-30) — chili-powder.png (scattered above parsley)
 *
 * Positioning transforms live on static wrapper <div> elements so Framer Motion
 * animations never overwrite translate(-50%, -50%).
 */
export const MacNCheeseStage: React.FC<MacNCheeseStageProps> = ({
  variantId,
  toppingIds,
}) => {
  const variantKey = normalizeVariantKey('mac-n-cheese', variantId) as
    | 'plain'
    | 'mozzarella';
  const baseSrc =
    MAC_N_CHEESE_V1_ASSETS.base[variantKey] ?? MAC_N_CHEESE_V1_ASSETS.base.plain;
  const isMozzarella = variantKey === 'mozzarella';

  const hasParsley = toppingIds.includes('parsley');
  const hasChili = toppingIds.includes('chili-flakes');

  return (
    <div
      style={{
        background:
          'radial-gradient(circle at 50% 38%, rgba(247, 190, 56, 0.22) 0%, rgba(56, 35, 20, 0.96) 54%, #17100B 100%)',
      }}
      className="relative flex h-full w-full items-center justify-center overflow-hidden p-3 sm:p-4"
    >
      {/* Subtle warm baked-counter wood grain texture */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 16px), linear-gradient(90deg, rgba(0,0,0,0.26) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.26) 100%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Ambient warm overhead glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-1/2 h-40 w-4/5 -translate-x-1/2 rounded-full bg-[#F7BE38]/12 blur-3xl"
      />

      {/* Soft contact shadow beneath ceramic bowl */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[10%] left-1/2 h-14 w-[70%] -translate-x-1/2 rounded-full bg-black/65 blur-xl"
      />

      {/* Bowl Stage Container — matches native 920x880 aspect ratio of V1 bowls */}
      <div
        data-macncheese-bowl="true"
        className="relative w-full max-w-[400px] select-none"
        style={{ aspectRatio: '920 / 880' }}
      >
        {/* LAYER 1: BASE FOOD (Black ceramic bowl, Original / Mozzarella) */}
        <AnimatePresence mode="wait">
          <motion.img
            key={baseSrc}
            src={baseSrc}
            alt={isMozzarella ? 'Mac n Cheese Mozarella' : 'Mac n Cheese Original'}
            data-layer="base"
            initial={{ opacity: 0.4, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.4, scale: 0.985 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            draggable={false}
            className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.58)]"
          />
        </AnimatePresence>

        {/* LAYER 2: PARSLEY (always BELOW Chili Flakes) */}
        <AnimatePresence>
          {hasParsley && (
            <div
              key="mac-parsley-wrap"
              style={{
                left: '50%',
                top: '42%',
                width: '70%',
                aspectRatio: '1200 / 700',
                transform: 'translate(-50%, -50%)',
                zIndex: 20,
              }}
              className="pointer-events-none absolute"
            >
              <motion.img
                src={MAC_N_CHEESE_V1_ASSETS.toppings.parsley}
                alt=""
                data-layer="parsley"
                initial={{ opacity: 0, scale: 0.94, y: -5 }}
                animate={{ opacity: 0.97, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                draggable={false}
                className="h-full w-full object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]"
              />
            </div>
          )}
        </AnimatePresence>

        {/* LAYER 3: CHILI FLAKES (always ABOVE Parsley) */}
        <AnimatePresence>
          {hasChili && (
            <div
              key="mac-chili-wrap"
              style={{
                left: '50%',
                top: '42%',
                width: '68%',
                aspectRatio: '1200 / 700',
                transform: 'translate(-50%, -50%)',
                zIndex: 30,
              }}
              className="pointer-events-none absolute"
            >
              <motion.img
                src={MAC_N_CHEESE_V1_ASSETS.toppings['chili-flakes']}
                alt=""
                data-layer="chili-flakes"
                initial={{ opacity: 0, scale: 0.94, y: -7 }}
                animate={{ opacity: 0.94, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                draggable={false}
                className="h-full w-full object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.32)]"
              />
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Subtle Corner Base Badge */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-40 flex items-center gap-1.5 rounded-full bg-[#161412]/82 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#F7BE38] uppercase ring-1 ring-[#F7BE38]/30 backdrop-blur-sm">
        <span
          className={`h-2 w-2 rounded-full ${
            isMozzarella ? 'bg-[#FACC15]' : 'bg-[#EAA221]'
          }`}
        />
        {isMozzarella ? 'Mozarella Lumer' : 'Original Creamy'}
      </div>

      {/* Subtle Layer Stack Badge */}
      {(hasParsley || hasChili) && (
        <div className="pointer-events-none absolute right-3 bottom-3 z-40 hidden items-center gap-1 rounded-full bg-[#161412]/75 px-2.5 py-1 font-mono-receipt text-[9px] text-[#E9DEC9]/85 ring-1 ring-white/10 backdrop-blur-sm sm:flex">
          <span>Base</span>
          {hasParsley && <span>→ Parsley</span>}
          {hasChili && <span>→ Chili</span>}
        </div>
      )}
    </div>
  );
};
