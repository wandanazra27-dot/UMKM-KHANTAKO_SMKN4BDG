import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { BUNGEOPPANG_V1_ASSETS } from '../../data/realisticMenuAssets';
import type { BuilderToken } from './builderConfig';
import { parseDragPayload, type DragPayload } from './BoxCanvas';

const BUNGEOPPANG_SLOTS = [
  { leftPct: 37, topPct: 38, widthPct: 55, rotateDeg: -12 },
  { leftPct: 67, topPct: 49, widthPct: 55, rotateDeg: -12 },
] as const;

interface BungeoppangStageProps {
  slots: (BuilderToken | null)[];
  selectedSlotIndex?: number | null;
  hoveredSlot: number | null;
  onSetHoveredSlot: (idx: number | null) => void;
  onSetBoxDragOver: (over: boolean) => void;
  onSelectSlot?: (idx: number) => void;
  onClearSlot: (idx: number) => void;
  onDropPayloadOnSlot: (idx: number, payload: DragPayload) => void;
}

/**
 * Dedicated Ceramic Street-Food Counter stage for Bungeoppang (2 Pcs / Plate).
 *
 * Strict Layer Hierarchy:
 *   - z-10: plate-empty.png (matte black oval ceramic plate)
 *   - z-20: Slot 1 & Slot 2 Bungeoppang pieces inside the plate cavity
 *
 * Static wrapper <div> elements hold translate(-50%, -50%) rotate(...) so
 * Framer Motion animations never overwrite slot positioning.
 */
export const BungeoppangStage: React.FC<BungeoppangStageProps> = ({
  slots,
  selectedSlotIndex = null,
  hoveredSlot,
  onSetHoveredSlot,
  onSetBoxDragOver,
  onSelectSlot,
  onClearSlot,
  onDropPayloadOnSlot,
}) => {
  return (
    <div
      style={{
        background:
          'radial-gradient(circle at 50% 38%, rgba(247, 190, 56, 0.20) 0%, rgba(56, 35, 20, 0.96) 54%, #17100B 100%)',
      }}
      className="relative flex h-full w-full items-center justify-center overflow-hidden p-3 sm:p-4"
    >
      {/* Subtle warm ceramic-counter wood grain texture */}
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

      {/* Soft contact shadow beneath oval plate */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[14%] left-1/2 h-14 w-[78%] -translate-x-1/2 rounded-full bg-black/65 blur-xl"
      />

      {/* Plate Stage Container — matches native 1180x720 aspect ratio */}
      <div
        data-bungeoppang-plate="true"
        className="relative w-full max-w-[460px] select-none"
        style={{ aspectRatio: '1180 / 720' }}
      >
        {/* LAYER 1 (z-10): Matte Black Oval Ceramic Plate */}
        <img
          src={BUNGEOPPANG_V1_ASSETS.plate}
          alt="Plate Keramik Bungeoppang"
          data-layer="plate"
          draggable={false}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.58)]"
        />

        {/* LAYER 2 (z-20): 2 Side-by-Side Bungeoppang Slots */}
        <div className="absolute inset-0 z-20">
          {BUNGEOPPANG_SLOTS.map((coord, idx) => {
            const token = slots[idx] ?? null;
            const imgSrc = token
              ? BUNGEOPPANG_V1_ASSETS.fillings[token.id] ?? token.imageSrc
              : undefined;
            const isHovered = hoveredSlot === idx;
            const isSelected = selectedSlotIndex === idx;

            return (
              <div
                key={`bungeoppang-slot-${idx}`}
                style={{
                  left: `${coord.leftPct}%`,
                  top: `${coord.topPct}%`,
                  width: `${coord.widthPct}%`,
                  aspectRatio: '960 / 560',
                  transform: `translate(-50%, -50%) rotate(${coord.rotateDeg}deg)`,
                  zIndex: 20 + idx,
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
                      : `Slot #${idx + 1} kosong — drag atau klik rasa`
                  }
                  className={`group relative flex h-full w-full items-center justify-center rounded-2xl transition focus:outline-none ${
                    isHovered
                      ? 'bg-[#F7BE38]/20 ring-2 ring-[#F7BE38]'
                      : isSelected
                        ? 'ring-2 ring-[#F7BE38]/85 shadow-[0_0_18px_rgba(247,190,56,0.35)]'
                        : !token
                          ? 'border-2 border-dashed border-[#FFF8E8]/40 bg-black/20 hover:border-[#F7BE38]/80 hover:bg-[#F7BE38]/10'
                          : ''
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {token && imgSrc ? (
                      <motion.img
                        key={`${idx}-${token.id}`}
                        src={imgSrc}
                        alt={`Bungeoppang ${token.label}`}
                        initial={{ opacity: 0, scale: 0.9, y: -6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        draggable={false}
                        className="h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.55)]"
                      />
                    ) : (
                      <span className="flex flex-col items-center justify-center font-mono-receipt text-[10px] font-bold text-[#FFF8E8]/80">
                        <span>+ Slot #{idx + 1}</span>
                        <span className="text-[8px] font-normal opacity-70">Pilih rasa</span>
                      </span>
                    )}
                  </AnimatePresence>
                </button>

                {/* Individual Clear Button when slot is filled */}
                {token && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onClearSlot(idx);
                    }}
                    title={`Hapus Slot #${idx + 1} (${token.label})`}
                    aria-label={`Hapus Slot ${idx + 1}`}
                    className={`absolute -top-2 -right-2 z-30 flex h-5 w-5 items-center justify-center rounded-full bg-[#C92A2A] text-white shadow-md ring-1 ring-white transition hover:bg-[#9E1B1F] ${
                      isSelected ? 'opacity-100' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle Corner Plate Summary Badge */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-30 flex items-center gap-1.5 rounded-full bg-[#161412]/82 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#F7BE38] uppercase ring-1 ring-[#F7BE38]/30 backdrop-blur-sm">
        <span className="h-2 w-2 rounded-full bg-[#EAA221]" />
        {slots.filter(Boolean).length === 0
          ? 'Plate Kosong'
          : slots
              .map((s, i) => (s ? `#${i + 1} ${s.shortLabel}` : `#${i + 1} Kosong`))
              .join(' • ')}
      </div>
    </div>
  );
};
