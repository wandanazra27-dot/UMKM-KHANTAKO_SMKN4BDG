import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  OKONOMIYAKI_V1_ASSETS,
  normalizeVariantKey,
} from '../../data/realisticMenuAssets';

/**
 * Mandatory sauce render order across the pancake surface.
 * Mayo renders on top of darker sauces so its creamy drizzle remains visible.
 */
const SAUCE_RENDER_ORDER = [
  'saus-takoyaki',
  'saus-tomat',
  'saus-pedas',
  'mayonnaise',
] as const;

interface SauceTransform {
  offsetX: number; // % relative to pancake container
  offsetY: number; // % relative to pancake container
  rotateDeg: number;
  scale: number;
}

const SINGLE_SAUCE_TRANSFORM: SauceTransform = {
  offsetX: 0,
  offsetY: 0,
  rotateDeg: -2,
  scale: 1.0,
};

const MULTI_SAUCE_TRANSFORMS: Record<string, SauceTransform> = {
  'saus-takoyaki': { offsetX: -3, offsetY: -2, rotateDeg: -4, scale: 0.98 },
  'saus-tomat': { offsetX: 3, offsetY: 3, rotateDeg: 6, scale: 0.95 },
  'saus-pedas': { offsetX: -2, offsetY: 5, rotateDeg: -9, scale: 0.93 },
  mayonnaise: { offsetX: 1, offsetY: -4, rotateDeg: 11, scale: 0.94 },
};

interface OkonomiyakiStageProps {
  variantId: string;
  sauceIds: string[];
  toppingIds: string[];
}

/**
 * Dedicated Japanese Street-Food Counter stage for Okonomiyaki.
 *
 * Strict Layer Hierarchy (bottom -> top):
 *   1. Base Food   (z-10) — okonomiyaki-original.png | okonomiyaki-mozzarella.png
 *   2. Sauce       (z-20) — wide translucent smears over the pancake surface
 *   3. Katsuobushi (z-30) — first topping layer (dominant, wide spread)
 *   4. Nori        (z-40) — second topping layer (always above katsuobushi,
 *                           preserving built-in 620x540 canvas proportion)
 */
export const OkonomiyakiStage: React.FC<OkonomiyakiStageProps> = ({
  variantId,
  sauceIds,
  toppingIds,
}) => {
  const variantKey = normalizeVariantKey('okonomiyaki', variantId) as
    | 'original'
    | 'mozzarella';
  const baseSrc =
    OKONOMIYAKI_V1_ASSETS.base[variantKey] ?? OKONOMIYAKI_V1_ASSETS.base.original;
  const isMozzarella = variantKey === 'mozzarella';

  const orderedActiveSauces = useMemo(
    () => SAUCE_RENDER_ORDER.filter((id) => sauceIds.includes(id)),
    [sauceIds]
  );

  const hasKatsuobushi = toppingIds.includes('katsuobushi');
  const hasNori = toppingIds.includes('nori');

  return (
    <div
      style={{
        background:
          'radial-gradient(circle at 50% 38%, rgba(247, 190, 56, 0.24) 0%, rgba(62, 38, 22, 0.96) 54%, #1A110B 100%)',
      }}
      className="relative flex h-full w-full items-center justify-center overflow-hidden p-3 sm:p-4"
    >
      {/* Subtle warm teppan wooden counter grain lines */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 15px), linear-gradient(90deg, rgba(0,0,0,0.26) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.26) 100%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Ambient warm overhead glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 left-1/2 h-40 w-4/5 -translate-x-1/2 rounded-full bg-[#F7BE38]/10 blur-3xl"
      />

      {/* Subtle contact shadow directly beneath the ceramic plate */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[12%] left-1/2 h-14 w-[76%] -translate-x-1/2 rounded-full bg-black/65 blur-xl"
      />

      {/* Plate Stage Container — matches 580x440 native aspect ratio of V1 base plates */}
      <div
        data-okonomiyaki-plate="true"
        className="relative w-full max-w-[460px] select-none"
        style={{ aspectRatio: '580 / 440' }}
      >
        {/* LAYER 1: BASE FOOD (Original / Mozzarella on original plate) */}
        <AnimatePresence mode="wait">
          <motion.img
            key={baseSrc}
            src={baseSrc}
            alt={isMozzarella ? 'Okonomiyaki Mozzarella' : 'Okonomiyaki Original'}
            data-layer="base"
            initial={{ opacity: 0.35, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.35, scale: 0.985 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            draggable={false}
            className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
          />
        </AnimatePresence>

        {/* LAYER 2: SAUCE OVERLAYS (Wide spread aligned to the pancake surface) */}
        <div
          data-layer="sauce-group"
          aria-hidden="true"
          style={{
            left: '50%',
            top: '44%',
            width: '78%',
            height: '66%',
            transform: 'translate(-50%, -50%)',
          }}
          className="pointer-events-none absolute z-20 flex items-center justify-center"
        >
          <AnimatePresence>
            {orderedActiveSauces.map((sauceId, idx) => {
              const sauceSrc = OKONOMIYAKI_V1_ASSETS.sauces[sauceId];
              if (!sauceSrc) return null;
              const isMulti = orderedActiveSauces.length > 1;
              const tf = isMulti
                ? MULTI_SAUCE_TRANSFORMS[sauceId] ?? SINGLE_SAUCE_TRANSFORM
                : SINGLE_SAUCE_TRANSFORM;
              const isMayo = sauceId === 'mayonnaise';
              return (
                <motion.img
                  key={sauceId}
                  src={sauceSrc}
                  alt=""
                  data-layer-sauce={sauceId}
                  initial={{ opacity: 0, scale: tf.scale * 0.92 }}
                  animate={{
                    opacity: isMulti && !isMayo ? 0.92 : 0.97,
                    scale: tf.scale,
                  }}
                  exit={{ opacity: 0, scale: tf.scale * 0.9 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  style={{
                    zIndex: 20 + idx,
                    transform: `translate(${tf.offsetX}%, ${tf.offsetY}%) rotate(${tf.rotateDeg}deg)`,
                  }}
                  draggable={false}
                  className={`pointer-events-none absolute inset-0 h-full w-full object-contain ${
                    isMayo
                      ? 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.32)]'
                      : 'drop-shadow-[0_2px_3px_rgba(0,0,0,0.25)]'
                  }`}
                />
              );
            })}
          </AnimatePresence>
        </div>

        {/* LAYERS 3 & 4: SHARED TOPPING BOX (Exact 620x540 aspect ratio preserves built-in Nori < Katsuobushi scale) */}
        <div
          data-layer="toppings-group"
          aria-hidden="true"
          style={{
            left: '50%',
            top: '44%',
            width: '72%',
            aspectRatio: '620 / 540',
            transform: 'translate(-50%, -50%)',
          }}
          className="pointer-events-none absolute z-30"
        >
          {/* LAYER 3: KATSUOBUSHI (always BELOW Nori) */}
          <AnimatePresence>
            {hasKatsuobushi && (
              <motion.img
                key="topping-katsuobushi"
                src={OKONOMIYAKI_V1_ASSETS.toppings.katsuobushi}
                alt=""
                data-layer="katsuobushi"
                initial={{ opacity: 0, scale: 0.94, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                draggable={false}
                className="pointer-events-none absolute inset-0 z-30 h-full w-full object-contain drop-shadow-[0_3px_5px_rgba(0,0,0,0.32)]"
              />
            )}
          </AnimatePresence>

          {/* LAYER 4: NORI (always ABOVE Katsuobushi — smaller built-in canvas proportion) */}
          <AnimatePresence>
            {hasNori && (
              <motion.img
                key="topping-nori"
                src={OKONOMIYAKI_V1_ASSETS.toppings.nori}
                alt=""
                data-layer="nori"
                initial={{ opacity: 0, scale: 0.92, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                draggable={false}
                className="pointer-events-none absolute inset-0 z-40 h-full w-full object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.3)]"
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Subtle Corner Base Badge (never obscures the plate) */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-50 flex items-center gap-1.5 rounded-full bg-[#161412]/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#F7BE38] uppercase ring-1 ring-[#F7BE38]/30 backdrop-blur-sm">
        <span
          className={`h-2 w-2 rounded-full ${
            isMozzarella ? 'bg-[#FACC15]' : 'bg-[#EAA221]'
          }`}
        />
        {isMozzarella ? 'Mozzarella Lumer' : 'Original'}
      </div>

      {/* Subtle Layer Stack Badge when toppings are active */}
      {(orderedActiveSauces.length > 0 || hasKatsuobushi || hasNori) && (
        <div className="pointer-events-none absolute right-3 bottom-3 z-50 hidden items-center gap-1 rounded-full bg-[#161412]/75 px-2.5 py-1 font-mono-receipt text-[9px] text-[#E9DEC9]/85 ring-1 ring-white/10 backdrop-blur-sm sm:flex">
          <span>Base</span>
          {orderedActiveSauces.length > 0 && <span>→ Saus</span>}
          {hasKatsuobushi && <span>→ Katsu</span>}
          {hasNori && <span>→ Nori</span>}
        </div>
      )}
    </div>
  );
};
