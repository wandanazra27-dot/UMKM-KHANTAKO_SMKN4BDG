import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { DIMSUM_V1_ASSETS } from '../../data/realisticMenuAssets';
import type { BuilderToken } from './builderConfig';
import { parseDragPayload, type DragPayload } from './BoxCanvas';

const DIMSUM_SLOTS = [
  { leftPct: 39, topPct: 26, widthPct: 27, scale: 0.9, zIndex: 20 },
  { leftPct: 60, topPct: 28, widthPct: 27, scale: 0.9, zIndex: 21 },
  { leftPct: 37, topPct: 45, widthPct: 27, scale: 0.9, zIndex: 22 },
  { leftPct: 60, topPct: 47, widthPct: 27, scale: 0.9, zIndex: 23 },
] as const;

const SAUCE_ORDER = [
  'saus-dimsum',
  'saus-tomat',
  'chilli-oil',
  'mayonnaise',
] as const;

const SAUCE_SHORT_LABELS: Record<string, string> = {
  'saus-dimsum': 'Saus Dimsum',
  'saus-tomat': 'Saus Tomat',
  'chilli-oil': 'Chili Oil',
  mayonnaise: 'Mayonaise',
};

const SAUCE_MOBILE_LABELS: Record<string, string> = {
  'saus-dimsum': 'Dimsum',
  'saus-tomat': 'Tomat',
  'chilli-oil': 'Chili Oil',
  mayonnaise: 'Mayo',
};

interface DimsumStageProps {
  slots: (BuilderToken | null)[];
  sauceIds: string[];
  selectedSlotIndex?: number | null;
  hoveredSlot: number | null;
  onSetHoveredSlot: (idx: number | null) => void;
  onSetBoxDragOver: (over: boolean) => void;
  onSelectSlot?: (idx: number) => void;
  onClearSlot: (idx: number) => void;
  onToggleSauce: (sauceId: string, forceAdd?: boolean) => void;
  onDropPayloadOnSlot: (idx: number, payload: DragPayload) => void;
}

/**
 * Dedicated Bamboo Steamer counter stage for Dimsum (4 Pcs + Dipping Cups).
 *
 * Strict Layer Hierarchy:
 *   - z-10: bamboo-steamer-empty.png
 *   - z-20: 4 dimsum item slots inside the bamboo steamer cavity
 *   - z-30: Separate dipping sauce bowls neatly lined BELOW the steamer (never poured)
 *
 * Uses static wrapper <div> elements for translate(-50%, -50%) so Framer Motion
 * animations never overwrite slot positions.
 */
export const DimsumStage: React.FC<DimsumStageProps> = ({
  slots,
  sauceIds,
  selectedSlotIndex = null,
  hoveredSlot,
  onSetHoveredSlot,
  onSetBoxDragOver,
  onSelectSlot,
  onClearSlot,
  onToggleSauce,
  onDropPayloadOnSlot,
}) => {
  const activeSauces = SAUCE_ORDER.filter((id) => sauceIds.includes(id));

  return (
    <div
      style={{
        background:
          'radial-gradient(circle at 50% 34%, rgba(247, 190, 56, 0.20) 0%, rgba(56, 35, 20, 0.96) 54%, #17100B 100%)',
      }}
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-2 pt-7 pb-2 sm:justify-center sm:gap-2 sm:px-4 sm:pt-7 sm:pb-12"
    >
      {/* Subtle warm wood counter lines */}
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

      {/* Bamboo Steamer Container — native 620x580 aspect ratio */}
      <div
        data-dimsum-steamer="true"
        className="relative w-[68%] max-w-[156px] shrink-0 select-none sm:w-full sm:max-w-[300px] lg:max-w-[345px]"
        style={{ aspectRatio: '620 / 580' }}
      >
        {/* LAYER 1 (z-10): Bamboo Steamer Base */}
        <img
          src={DIMSUM_V1_ASSETS.steamer}
          alt="Klakat Bambu Dimsum"
          data-layer="steamer"
          draggable={false}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.58)]"
        />

        {/* LAYER 2 (z-20): 4 Dimsum Slots inside steamer cavity */}
        <div className="absolute inset-0 z-20">
          {DIMSUM_SLOTS.map((coord, idx) => {
            const token = slots[idx] ?? null;
            const imgSrc = token
              ? DIMSUM_V1_ASSETS.items[token.id] ?? token.imageSrc
              : undefined;
            const isHovered = hoveredSlot === idx;
            const isSelected = selectedSlotIndex === idx;

            return (
              <div
                key={`dimsum-slot-${idx}`}
                style={{
                  left: `${coord.leftPct}%`,
                  top: `${coord.topPct}%`,
                  width: `${coord.widthPct}%`,
                  aspectRatio: '1 / 1',
                  transform: 'translate(-50%, -50%)',
                  zIndex: coord.zIndex,
                }}
                className="absolute"
              >
                <button
                  type="button"
                  data-slot-index={idx}
                  onClick={() => onSelectSlot?.(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onSetHoveredSlot(idx);
                    onSetBoxDragOver(true);
                  }}
                  onDragLeave={(e) => {
                    e.stopPropagation();
                    onSetHoveredSlot(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onSetHoveredSlot(null);
                    onSetBoxDragOver(false);
                    const payload = parseDragPayload(e);
                    if (payload) onDropPayloadOnSlot(idx, payload);
                  }}
                  title={
                    token
                      ? `Slot #${idx + 1}: ${token.label} (klik untuk pilih/ganti)`
                      : `Slot #${idx + 1} kosong — drag atau klik varian`
                  }
                  className={`group relative flex h-full w-full items-center justify-center rounded-full transition focus:outline-none ${
                    isHovered
                      ? 'bg-[#F7BE38]/25'
                      : !token
                        ? 'border-2 border-dashed border-[#FFF8E8]/45 bg-black/25 hover:border-[#F7BE38]'
                        : ''
                  }`}
                >
                  {(isSelected || isHovered) && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-[6%] z-30 rounded-full border-2 border-[#F7BE38] ${
                        isSelected
                          ? 'shadow-[0_0_14px_rgba(247,190,56,0.55)]'
                          : ''
                      }`}
                    />
                  )}
                  <AnimatePresence mode="wait">
                    {token && imgSrc ? (
                      <motion.img
                      key={`${idx}-${token.id}`}
                      src={imgSrc}
                      alt={token.label}
                      initial={{ opacity: 0, scale: 0.88, y: -5 }}
                      animate={{ opacity: 1, scale: coord.scale, y: 0 }}
                      exit={{ opacity: 0, scale: 0.88 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      draggable={false}
                      className="h-full w-full object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.48)]"
                    />
                    ) : (
                      <span className="font-mono-receipt text-[9px] font-bold text-[#FFF8E8]/85">
                        +{idx + 1}
                      </span>
                    )}
                  </AnimatePresence>
                </button>

                {/* Individual Clear Button */}
                {token && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onClearSlot(idx);
                    }}
                    title={`Hapus Slot #${idx + 1} (${token.label})`}
                    aria-label={`Hapus Slot ${idx + 1}`}
                    className={`absolute top-0 right-0 z-30 flex h-4 w-4 items-center justify-center rounded-full bg-[#C92A2A] text-white shadow ring-1 ring-white transition hover:bg-[#9E1B1F] ${
                      isSelected ? 'opacity-100' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* LAYER 3 (z-30): Dipping Sauce Bowls neatly lined BELOW the bamboo steamer */}
      <div
        data-layer="dimsum-dipping-sauces"
        className="relative z-30 mt-0 flex min-h-[54px] w-full max-w-full items-end justify-center gap-1 px-0.5 sm:-mt-3 sm:min-h-[76px] sm:gap-3 sm:px-1"
      >
        <AnimatePresence>
          {activeSauces.map((sauceId) => {
            const sauceSrc = DIMSUM_V1_ASSETS.sauces[sauceId];
            if (!sauceSrc) return null;
            return (
              <motion.div
                key={sauceId}
                initial={{ opacity: 0, scale: 0.85, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.82, y: 6 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="group relative flex min-w-0 flex-1 max-w-[50px] flex-col items-center sm:max-w-[76px]"
              >
                <div className="relative w-full" style={{ aspectRatio: '460 / 390' }}>
                  <img
                    src={sauceSrc}
                    alt={SAUCE_SHORT_LABELS[sauceId] ?? sauceId}
                    draggable={false}
                    className="h-full w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.55)]"
                  />
                  <button
                    type="button"
                    onClick={() => onToggleSauce(sauceId)}
                    title={`Hapus ${SAUCE_SHORT_LABELS[sauceId] ?? sauceId}`}
                    aria-label={`Hapus ${SAUCE_SHORT_LABELS[sauceId] ?? sauceId}`}
                    className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#C92A2A] text-white opacity-0 shadow ring-1 ring-white transition group-hover:opacity-100 hover:bg-[#9E1B1F]"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
                <span className="mt-0.5 max-w-full truncate text-center font-mono-receipt text-[7.5px] leading-tight font-bold text-[#E9DEC9]/90 sm:text-[8.5px]">
                  <span className="sm:hidden">{SAUCE_MOBILE_LABELS[sauceId] ?? sauceId}</span>
                  <span className="hidden sm:inline">
                    {SAUCE_SHORT_LABELS[sauceId] ?? sauceId}
                  </span>
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Subtle Corner Summary Badge — top-left on mobile so dipping bowls at bottom stay 100% unobstructed */}
      <div className="pointer-events-none absolute top-1.5 left-2 z-30 flex items-center gap-1 rounded-full bg-[#161412]/82 px-2 py-0.5 text-[8.5px] font-bold tracking-wider text-[#F7BE38] uppercase ring-1 ring-[#F7BE38]/30 backdrop-blur-sm sm:top-auto sm:bottom-2.5 sm:left-3 sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[10px]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#EAA221] sm:h-2 sm:w-2" />
        {slots.filter(Boolean).length}/4 Pcs •{' '}
        {activeSauces.length === 0 ? 'Tanpa Saus' : `${activeSauces.length} Saus Cocol`}
      </div>
    </div>
  );
};