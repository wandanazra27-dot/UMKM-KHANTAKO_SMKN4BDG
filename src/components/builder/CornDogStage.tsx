import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CORNDOG_V1_ASSETS,
  normalizeVariantKey,
} from '../../data/realisticMenuAssets';

/**
 * Measured geometry of the crispy golden corn dog body inside the 540x390 V1 plates.
 * Computed via PCA so sauce overlays hug the exact longitudinal axis & curvature.
 */
const CORNDOG_BODY_GEOM: Record<
  'full-moza' | 'sosis-moza',
  { cxPct: number; cyPct: number; angleDeg: number; widthPct: number; heightPct: number }
> = {
  'full-moza': {
    cxPct: 42.5,
    cyPct: 46.8,
    angleDeg: 22.0,
    widthPct: 48.0,
    heightPct: 26.0,
  },
  'sosis-moza': {
    cxPct: 44.8,
    cyPct: 45.0,
    angleDeg: 23.0,
    widthPct: 47.0,
    heightPct: 27.0,
  },
};

const SAUCE_RENDER_ORDER = ['saus-tomat', 'saus-pedas', 'mayonnaise'] as const;

interface SaucePose {
  offsetXPct: number;
  offsetYPct: number;
  rotateExtraDeg: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
}

const SINGLE_SAUCE_POSE: SaucePose = {
  offsetXPct: 0,
  offsetYPct: 1,
  rotateExtraDeg: -25,
  scaleX: 1.15,
  scaleY: 1.42,
  opacity: 0.98,
};

const MULTI_SAUCE_POSES: Record<string, SaucePose> = {
  'saus-tomat': {
    offsetXPct: 0,
    offsetYPct: 1,
    rotateExtraDeg: -25,
    scaleX: 1.20,
    scaleY: 1.42,
    opacity: 0.98,
  },
  'saus-pedas': {
    offsetXPct: 0,
  offsetYPct: 1,
  rotateExtraDeg: -30,
  scaleX: 1.1,
  scaleY: 1.32,
  opacity: 0.98,
  },
  mayonnaise: {
    offsetXPct: 0,
  offsetYPct: 1,
  rotateExtraDeg: -25,
  scaleX: 1,
  scaleY: 1.22,
  opacity: 0.78,
  },
};

interface CornDogStageProps {
  variantId: string;
  sauceIds: string[];
  toppingIds: string[];
}

/**
 * Dedicated Corn Dog counter stage with perspective-aligned, flattened,
 * silhouette-clipped zigzag sauce overlays & delicate chili powder dusting.
 *
 * Positioning/rotation transforms sit on static wrapper <div> elements so
 * Framer Motion animations never overwrite translate(-50%, -50%) or rotate().
 */
export const CornDogStage: React.FC<CornDogStageProps> = ({
  variantId,
  sauceIds,
  toppingIds,
}) => {
  const variantKey = normalizeVariantKey('corndog', variantId) as
    | 'full-moza'
    | 'sosis-moza';
  const baseSrc =
    CORNDOG_V1_ASSETS.base[variantKey] ?? CORNDOG_V1_ASSETS.base['full-moza'];
  const geom = CORNDOG_BODY_GEOM[variantKey] ?? CORNDOG_BODY_GEOM['full-moza'];
  const isSosis = variantKey === 'sosis-moza';

  const orderedActiveSauces = useMemo(
    () => SAUCE_RENDER_ORDER.filter((id) => sauceIds.includes(id)),
    [sauceIds]
  );
  const hasChili = toppingIds.includes('chili-flakes');

  return (
    <div
      style={{
        background:
          'radial-gradient(circle at 50% 38%, rgba(247, 190, 56, 0.20) 0%, rgba(58, 36, 22, 0.96) 54%, #1A110B 100%)',
      }}
      className="relative flex h-full w-full items-center justify-center overflow-hidden p-3 sm:p-4"
    >
      {/* Subtle warm street-food wooden counter lines */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 15px), linear-gradient(90deg, rgba(0,0,0,0.26) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.26) 100%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Ambient warm spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 left-1/2 h-40 w-4/5 -translate-x-1/2 rounded-full bg-[#F7BE38]/12 blur-3xl"
      />

      {/* Soft contact shadow beneath ceramic plate */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[12%] left-1/2 h-14 w-[74%] -translate-x-1/2 rounded-full bg-black/60 blur-xl"
      />

      {/* Plate Stage Container — matches native 540x390 aspect ratio */}
      <div
        data-corndog-plate="true"
        className="relative w-full max-w-[460px] select-none"
        style={{ aspectRatio: '540 / 390' }}
      >
        {/* LAYER 1: BASE FOOD (Full Moza / Moza + Sosis on original ceramic plate + wooden stick) */}
        <AnimatePresence mode="wait">
          <motion.img
            key={baseSrc}
            src={baseSrc}
            alt={isSosis ? 'Corn Dog Sosis + Moza' : 'Corn Dog Full Moza'}
            data-layer="base"
            initial={{ opacity: 0.45, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.45, scale: 0.985 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            draggable={false}
            className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
          />
        </AnimatePresence>

        {/* LAYERS 2 & 3: PERSPECTIVE-ALIGNED, PILL-CLIPPED CORN DOG BODY OVERLAY */}
        <div
          data-layer="corndog-overlay-clip"
          aria-hidden="true"
          style={{
            left: `${geom.cxPct}%`,
            top: `${geom.cyPct}%`,
            width: `${geom.widthPct}%`,
            height: `${geom.heightPct}%`,
            transform: `translate(-50%, -50%) rotate(${geom.angleDeg}deg)`,
            borderRadius: '9999px',
          }}
          className="pointer-events-none absolute z-20 overflow-hidden"
        >
          {/* LAYER 2: REALISTIC SQUEEZE-BOTTLE ZIGZAG SAUCES */}
          <AnimatePresence>
            {orderedActiveSauces.map((sauceId, idx) => {
              const src = CORNDOG_V1_ASSETS.sauces[sauceId];
              if (!src) return null;
              const isMulti = orderedActiveSauces.length > 1;
              const pose = isMulti
                ? MULTI_SAUCE_POSES[sauceId] ?? SINGLE_SAUCE_POSE
                : SINGLE_SAUCE_POSE;
              return (
                <div
                  key={sauceId}
                  style={{
                    transform: `translate(${pose.offsetXPct}%, ${pose.offsetYPct}%) rotate(${pose.rotateExtraDeg}deg) scale(${pose.scaleX}, ${pose.scaleY})`,
                    zIndex: 20 + idx,
                  }}
                  className="pointer-events-none absolute inset-0"
                >
                  <motion.img
                    src={src}
                    alt=""
                    data-layer-sauce={sauceId}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: pose.opacity }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    draggable={false}
                    className="h-full w-full object-fill drop-shadow-[0_1px_2px_rgba(0,0,0,0.32)]"
                  />
                </div>
              );
            })}
          </AnimatePresence>

          {/* LAYER 3: SCATTERED CHILI POWDER DUSTING */}
          <AnimatePresence>
            {hasChili && (
              <div
                key="chili-powder-wrap"
                style={{
                  transform: 'scale(1.7, 2)',
                  zIndex: 30,
                  opacity: 1.8,
                }}
                className="pointer-events-none absolute inset-0"
              >
                <motion.img
                  src={CORNDOG_V1_ASSETS.toppings['chili-flakes']}
                  alt=""
                  data-layer="chili-powder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.78 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  draggable={false}
                  className="h-full w-full object-fill drop-shadow-[0_1px_1px_rgba(0,0,0,0.22)]"
                />
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Subtle Corner Base Badge */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-30 flex items-center gap-1.5 rounded-full bg-[#161412]/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#F7BE38] uppercase ring-1 ring-[#F7BE38]/30 backdrop-blur-sm">
        <span
          className={`h-2 w-2 rounded-full ${
            isSosis ? 'bg-[#E86B6B]' : 'bg-[#FACC15]'
          }`}
        />
        {isSosis ? 'Moza + Sosis' : 'Full Moza'}
      </div>

      {/* Subtle Stack Indicator */}
      {(orderedActiveSauces.length > 0 || hasChili) && (
        <div className="pointer-events-none absolute right-3 bottom-3 z-30 hidden items-center gap-1 rounded-full bg-[#161412]/75 px-2.5 py-1 font-mono-receipt text-[9px] text-[#E9DEC9]/85 ring-1 ring-white/10 backdrop-blur-sm sm:flex">
          <span>Base</span>
          {orderedActiveSauces.length > 0 && <span>→ Saus ({orderedActiveSauces.length})</span>}
          {hasChili && <span>→ Bubuk Cabai</span>}
        </div>
      )}
    </div>
  );
};
