import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SOSIS_BAKAR_V1_ASSETS } from '../../data/realisticMenuAssets';

const SAUCE_RENDER_ORDER = ['saus-tomat', 'saus-pedas', 'mayonnaise'] as const;

interface SaucePose {
  dxPct: number;
  dyPct: number;
  rotateDeg: number;
  opacity: number;
}

const SINGLE_SAUCE_POSE: SaucePose = {
  dxPct: 0,
  dyPct: 0,
  rotateDeg: -8,
  opacity: 0.96,
};

const MULTI_SAUCE_POSES: Record<string, SaucePose> = {
  'saus-tomat': { dxPct: -0.7, dyPct: -0.7, rotateDeg: -9, opacity: 0.95 },
  'saus-pedas': { dxPct: 0.7, dyPct: 0.7, rotateDeg: -6, opacity: 0.93 },
  mayonnaise: { dxPct: 0, dyPct: 0, rotateDeg: -8, opacity: 0.97 },
};

interface SosisBakarStageProps {
  sauceIds: string[];
  toppingIds: string[];
}

/**
 * Dedicated Grill Counter stage for Sosis Bakar Jumbo (V1).
 *
 * Strict Layer Hierarchy (bottom -> top):
 *   1. z-10: sosis-bakar-jumbo.png (grilled sausage in matte black bowl)
 *   2. z-20: Diagonal zigzag sauce overlays (uniform 1:1 scale, fitted inside sausage width)
 *   3. z-30: Elongated chili-powder.png dusting over the sauce area
 *
 * Static wrapper <div> elements hold translate(-50%, -50%) rotate(...) so
 * Framer Motion animations never overwrite overlay positioning.
 */
export const SosisBakarStage: React.FC<SosisBakarStageProps> = ({
  sauceIds,
  toppingIds,
}) => {
  const orderedActiveSauces = useMemo(
    () => SAUCE_RENDER_ORDER.filter((id) => sauceIds.includes(id)),
    [sauceIds]
  );
  const hasChili = toppingIds.includes('chili-flakes');

  return (
    <div
      style={{
        background:
          'radial-gradient(circle at 50% 38%, rgba(247, 190, 56, 0.20) 0%, rgba(56, 35, 20, 0.96) 54%, #17100B 100%)',
      }}
      className="relative flex h-full w-full items-center justify-center overflow-hidden p-3 sm:p-4"
    >
      {/* Subtle warm grill-counter wood grain lines */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 16px), linear-gradient(90deg, rgba(0,0,0,0.26) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.26) 100%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Ambient warm spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-1/2 h-40 w-4/5 -translate-x-1/2 rounded-full bg-[#F7BE38]/12 blur-3xl"
      />

      {/* Soft contact shadow beneath ceramic bowl */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[10%] left-1/2 h-14 w-[70%] -translate-x-1/2 rounded-full bg-black/65 blur-xl"
      />

      {/* Bowl Stage Container — matches native 960x820 aspect ratio */}
      <div
        data-sosis-bakar-bowl="true"
        className="relative w-full max-w-[400px] select-none"
        style={{ aspectRatio: '960 / 820' }}
      >
        {/* LAYER 1 (z-10): Base Sosis Bakar Jumbo */}
        <img
          src={SOSIS_BAKAR_V1_ASSETS.base}
          alt="Sosis Bakar Jumbo"
          data-layer="base"
          draggable={false}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.58)]"
        />

        {/* LAYER 2 (z-20): Compact Diagonal Zigzag Sauce Overlays */}
        <AnimatePresence>
          {orderedActiveSauces.map((sauceId, idx) => {
            const src = SOSIS_BAKAR_V1_ASSETS.sauces[sauceId];
            if (!src) return null;
            const isMulti = orderedActiveSauces.length > 1;
            const pose = isMulti
              ? MULTI_SAUCE_POSES[sauceId] ?? SINGLE_SAUCE_POSE
              : SINGLE_SAUCE_POSE;
            return (
              <div
                key={sauceId}
                style={{
                  left: `${45.1 + pose.dxPct}%`,
                  top: `${49.0 + pose.dyPct}%`,
                  width: '37%',
                  aspectRatio: '860 / 640',
                  transform: `translate(-50%, -50%) rotate(${pose.rotateDeg}deg)`,
                  zIndex: 20 + idx,
                }}
                className="pointer-events-none absolute"
              >
                <motion.img
                  src={src}
                  alt=""
                  data-layer-sauce={sauceId}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: pose.opacity }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  draggable={false}
                  className="h-full w-full object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.34)]"
                />
              </div>
            );
          })}
        </AnimatePresence>

        {/* LAYER 3 (z-30): Elongated Chili Powder Dusting */}
        <AnimatePresence>
          {hasChili && (
            <div
              key="sosis-chili-wrap"
              style={{
                left: '45.1%',
                top: '49.0%',
                width: '58%',
                aspectRatio: '920 / 660',
                transform: 'translate(-50%, -50%)',
                zIndex: 30,
              }}
              className="pointer-events-none absolute"
            >
              <motion.img
                src={SOSIS_BAKAR_V1_ASSETS.toppings['chili-flakes']}
                alt=""
                data-layer="chili-powder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.92 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                draggable={false}
                className="h-full w-full object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
              />
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Subtle Corner Badge */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-40 flex items-center gap-1.5 rounded-full bg-[#161412]/82 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#F7BE38] uppercase ring-1 ring-[#F7BE38]/30 backdrop-blur-sm">
        <span className="h-2 w-2 rounded-full bg-[#EAA221]" />
        Sosis Bakar Jumbo
      </div>

      {/* Subtle Stack Indicator */}
      {(orderedActiveSauces.length > 0 || hasChili) && (
        <div className="pointer-events-none absolute right-3 bottom-3 z-40 hidden items-center gap-1 rounded-full bg-[#161412]/75 px-2.5 py-1 font-mono-receipt text-[9px] text-[#E9DEC9]/85 ring-1 ring-white/10 backdrop-blur-sm sm:flex">
          <span>Base</span>
          {orderedActiveSauces.length > 0 && <span>→ Saus ({orderedActiveSauces.length})</span>}
          {hasChili && <span>→ Bubuk Cabai</span>}
        </div>
      )}
    </div>
  );
};
