import React, { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  TOPPOKI_V1_ASSETS,
  getToppokiBowlAsset,
  getToppokiSauceKey,
  normalizeVariantKey,
} from '../../data/realisticMenuAssets';
import type { PlacedTopping } from '../TableBuilderSection';

interface ToppokiStageProps {
  variantId: string;
  sauceIds: string[];
  toppingIds: string[];
  placedToppings?: PlacedTopping[];
  onMovePlacedTopping?: (instanceId: string, x: number, y: number) => void;
  onRemovePlacedTopping?: (instanceId: string) => void;
}

const DEFAULT_TOPPING_LAYOUT: Record<
  string,
  { x: number; y: number; widthPct: number; rotateDeg: number }
> = {
  wijen: { x: 50, y: 64, widthPct: 48, rotateDeg: 0 },
  'daun-bawang': { x: 50, y: 63, widthPct: 38, rotateDeg: 0 },
};

const BASE_LABELS: Record<'original' | 'odeng' | 'odeng-moza', string> = {
  original: 'Original',
  odeng: 'Extra Odeng',
  'odeng-moza': 'Extra Odeng + Mozzarella',
};

const SAUCE_LABELS: Record<'plain' | 'gochujang' | 'creamy', string> = {
  plain: 'Base (Pilih Saus)',
  gochujang: 'Gochujang',
  creamy: 'Creamy Cheese',
};

/**
 * Dedicated Korean Street-Food (Pojangmacha) counter stage for Toppoki.
 *
 * Uses 9 complete ceramic-bowl RGBA variants (3 bases × 3 single-select sauces).
 * Toppings (sesame & scallion) are strictly masked inside the inner bowl opening
 * so they never cover the ceramic rim.
 */
export const ToppokiStage: React.FC<ToppokiStageProps> = ({
  variantId,
  sauceIds,
  toppingIds,
  placedToppings = [],
  onMovePlacedTopping,
  onRemovePlacedTopping,
}) => {
  const innerBowlRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<string | null>(null);

  const variantKey = normalizeVariantKey('topokki', variantId) as
    | 'original'
    | 'odeng'
    | 'odeng-moza';
  const sauceKey = getToppokiSauceKey(sauceIds);
  const bowlSrc = getToppokiBowlAsset(variantId, sauceIds);

  // Build effective topping items: use placedToppings if present, otherwise natural defaults for active toppingIds
  const customToppingIds = new Set(placedToppings.map((p) => p.toppingId));
  const defaultActiveToppings = toppingIds.filter((id) => !customToppingIds.has(id));

  return (
    <div
      style={{
        background:
          'radial-gradient(circle at 50% 38%, rgba(235, 118, 66, 0.24) 0%, rgba(68, 30, 20, 0.96) 54%, #1A0E0A 100%)',
      }}
      className="relative flex h-full w-full items-center justify-center overflow-hidden p-3 sm:p-4"
    >
      {/* Subtle warm pojangmacha wood counter lines */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 16px), linear-gradient(90deg, rgba(0,0,0,0.28) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.28) 100%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Ambient warm spotlight above the bowl */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-1/2 h-40 w-4/5 -translate-x-1/2 rounded-full bg-[#F7BE38]/12 blur-3xl"
      />

      {/* Soft contact shadow beneath the ceramic bowl */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[12%] left-1/2 h-14 w-[70%] -translate-x-1/2 rounded-full bg-black/65 blur-xl"
      />

      {/* Bowl Stage Container — matches 480x380 native aspect ratio of all 9 V1 bowls */}
      <div
        data-toppoki-bowl="true"
        className="relative w-full max-w-[440px] select-none"
        style={{ aspectRatio: '480 / 380' }}
      >
        {/* LAYER 1: COMPLETE CERAMIC BOWL VARIANT (3 bases × 3 sauces = 9 PNGs) */}
        <AnimatePresence mode="wait">
          <motion.img
            key={bowlSrc}
            src={bowlSrc}
            alt={`Toppoki ${BASE_LABELS[variantKey]} — ${SAUCE_LABELS[sauceKey]}`}
            data-layer="bowl"
            data-variant-key={variantKey}
            data-sauce-key={sauceKey}
            initial={{ opacity: 0.45, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.45, scale: 0.985 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            draggable={false}
            className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.58)]"
          />
        </AnimatePresence>

        {/* LAYER 2: TOPPINGS — centered in the bowl opening without clipping */}
        <div
          ref={innerBowlRef}
          data-layer="toppoki-toppings-inner"
          style={{
            left: '50%',
            top: '39%',
            width: '68%',
            height: '52%',
            transform: 'translate(-50%, -50%)',
          }}
          className="pointer-events-none absolute z-20 overflow-visible"
        >
          {/* Natural default-placed active toppings (sesame / scallion) */}
          <AnimatePresence>
            {defaultActiveToppings.map((toppingId) => {
              const src = TOPPOKI_V1_ASSETS.toppings[toppingId];
              const layout = DEFAULT_TOPPING_LAYOUT[toppingId] ?? {
                x: 50,
                y: 48,
                widthPct: 44,
                rotateDeg: 0,
              };
              if (!src) return null;
              return (
                <div
                  key={`default-${toppingId}`}
                  style={{
                    left: `${layout.x}%`,
                    top: `${layout.y}%`,
                    width: `${layout.widthPct}%`,
                    transform: `translate(-50%, -50%) rotate(${layout.rotateDeg}deg)`,
                    zIndex: toppingId === 'daun-bawang' ? 25 : 22,
                  }}
                  className="pointer-events-none absolute aspect-square"
                >
                  <motion.img
                    src={src}
                    alt=""
                    data-layer-topping={toppingId}
                    initial={{ opacity: 0, scale: 0.88, y: -6 }}
                    animate={{ opacity: 0.96, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.88 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    draggable={false}
                    className="h-full w-full object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.38)]"
                  />
                </div>
              );
            })}
          </AnimatePresence>

          {/* Draggable / repositionable toppings placed by user */}
          <AnimatePresence>
            {placedToppings.map((item) => {
              const src = TOPPOKI_V1_ASSETS.toppings[item.toppingId];
              if (!src) return null;
              const isScallion = item.toppingId === 'daun-bawang';
              return (
                <div
                  key={item.instanceId}
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    width: isScallion ? '38%' : '42%',
                    transform: 'translate(-50%, -50%)',
                    touchAction: 'none',
                    zIndex: isScallion ? 26 : 23,
                  }}
                  className="pointer-events-none absolute aspect-square"
                >
                  <motion.div
                    data-layer-topping={item.toppingId}
                    initial={{ opacity: 0, scale: 0.82 }}
                    animate={{ opacity: 0.96, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.82 }}
                    transition={{ duration: 0.18 }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      draggingRef.current = item.instanceId;
                      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                    }}
                    onPointerMove={(e) => {
                      if (
                        draggingRef.current !== item.instanceId ||
                        !innerBowlRef.current ||
                        !onMovePlacedTopping
                      ) {
                        return;
                      }
                      const rect = innerBowlRef.current.getBoundingClientRect();
                      const xPct = Math.max(
                        18,
                        Math.min(82, ((e.clientX - rect.left) / rect.width) * 100)
                      );
                      const yPct = Math.max(
                        18,
                        Math.min(80, ((e.clientY - rect.top) / rect.height) * 100)
                      );
                      onMovePlacedTopping(item.instanceId, xPct, yPct);
                    }}
                    onPointerUp={(e) => {
                      if (draggingRef.current === item.instanceId) {
                        draggingRef.current = null;
                        try {
                          (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
                        } catch {
                          // ignore
                        }
                      }
                    }}
                    className="pointer-events-auto group relative h-full w-full cursor-grab active:cursor-grabbing"
                  >
                    <img
                      src={src}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)] select-none"
                    />
                    {onRemovePlacedTopping && (
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemovePlacedTopping(item.instanceId);
                        }}
                        title="Hapus taburan ini"
                        className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-[#C92A2A] text-[10px] font-bold text-white opacity-0 shadow transition group-hover:opacity-100 hover:bg-[#9E1B1F]"
                      >
                        ×
                      </button>
                    )}
                  </motion.div>
                </div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Subtle Corner Badge: Base + Sauce State */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-30 flex items-center gap-1.5 rounded-full bg-[#161412]/82 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#F7BE38] uppercase ring-1 ring-[#F7BE38]/30 backdrop-blur-sm">
        <span
          className={`h-2 w-2 rounded-full ${
            sauceKey === 'gochujang'
              ? 'bg-[#DC2626]'
              : sauceKey === 'creamy'
                ? 'bg-[#F59E0B]'
                : 'bg-[#EFE4CC]'
          }`}
        />
        {BASE_LABELS[variantKey]} • {SAUCE_LABELS[sauceKey]}
      </div>

      {/* Subtle Topping Indicator Badge */}
      {toppingIds.length > 0 && (
        <div className="pointer-events-none absolute right-3 bottom-3 z-30 hidden items-center gap-1 rounded-full bg-[#161412]/75 px-2.5 py-1 font-mono-receipt text-[9px] text-[#E9DEC9]/85 ring-1 ring-white/10 backdrop-blur-sm sm:flex">
          <span>Drag topping di dalam mangkuk</span>
        </div>
      )}
    </div>
  );
};
