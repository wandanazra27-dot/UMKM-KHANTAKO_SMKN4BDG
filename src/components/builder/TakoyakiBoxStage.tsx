import React, { useMemo, useRef, useState } from 'react';
import {
  TAKOYAKI_LAYER_ASSETS,
  TAKOYAKI_V3_ASSETS,
  getTakoyakiBoxAsset,
} from '../../data/realisticMenuAssets';
import { TOPPING_CATALOG, type BuilderToken } from './builderConfig';
import type { PlacedTopping } from '../TableBuilderSection';
import type { DragPayload } from './BoxCanvas';
import { parseDragPayload } from './BoxCanvas';

export interface SlotCoord {
  left: number; // % inside baseOffset container
  top: number; // % inside baseOffset container
  size: number; // % width of baseOffset container
  scaleY?: number; // perspective squash for 3/4 angled holes
}

export interface BoxOffset {
  left: number; // %
  top: number; // %
  width: number; // %
  height: number; // %
}

export interface TakoyakiBoxPreset {
  boxScale: number;
  boxStretchY?: number;
  boxOrigin: string;
  baseOffset: BoxOffset;
  ballFillPct: number;
  rowSkewY: number;
  slots: SlotCoord[];
}

export const TAKOYAKI_BOX_PRESETS: Record<6 | 10 | 15, TakoyakiBoxPreset> = {
  6: {
    boxScale: 1.02,
    boxStretchY: 1.0,
    boxOrigin: '50% 52%',
    baseOffset: { left: 0, top: 0, width: 100, height: 100 },
    ballFillPct: 100,
    rowSkewY: 0,
    slots: [
      // Row 1 (back 3 real die-cut holes on cropped box-6.png — plump roundness like Box 10)
      { left: 30.6, top: 63.8, size: 15.92, scaleY: 0.86 },
      { left: 48.13, top: 61.0, size: 15.92, scaleY: 0.86 },
      { left: 65.37, top: 58.0, size: 15.62, scaleY: 0.86 },
      // Row 2 (front 3 real die-cut holes on cropped box-6.png — plump roundness like Box 10)
      { left: 33.64, top: 75.4, size: 17.26, scaleY: 0.88 },
      { left: 52.58, top: 72.3, size: 16.66, scaleY: 0.88 },
      { left: 70.6, top: 69.1, size: 16.51, scaleY: 0.88 },
    ],
  },
  10: {
    boxScale: 1.14,
    boxStretchY: 1.14,
    boxOrigin: '50% 52%',
    baseOffset: { left: 0, top: 0, width: 100, height: 100 },
    ballFillPct: 100,
    rowSkewY: 0,
    slots: [
      // Row 1 (back 5 real die-cut holes on new box-10.png)
      { left: 27.2, top: 58.6, size: 11.4, scaleY: 0.86 },
      { left: 39.4, top: 57.3, size: 11.4, scaleY: 0.86 },
      { left: 51.7, top: 55.9, size: 11.4, scaleY: 0.86 },
      { left: 63.8, top: 54.8, size: 11.4, scaleY: 0.86 },
      { left: 75.8, top: 53.5, size: 11.4, scaleY: 0.86 },
      // Row 2 (front 5 real die-cut holes on new box-10.png)
      { left: 29, top: 65.95, size: 11.79, scaleY: 0.88 },
      { left: 41.8, top: 64.5, size: 11.8, scaleY: 0.88 },
      { left: 54.2, top: 62.9, size: 11.8, scaleY: 0.88 },
      { left: 66.86, top: 61.7, size: 11.8, scaleY: 0.88 },
      { left: 79.8, top: 60.3, size: 11.8, scaleY: 0.88 },
    ],
  },
  15: {
    boxScale: 1.02,
    boxStretchY: 1.0,
    boxOrigin: '50% 52%',
    baseOffset: { left: 0, top: 0, width: 100, height: 100 },
    ballFillPct: 100,
    rowSkewY: 0,
    slots: [
      // Row 1 (back 5 real die-cut holes on cropped box-15.png — plump roundness like Box 10)
      { left: 21.85, top: 58.0, size: 12.86, scaleY: 0.86 },
      { left: 35.25, top: 55.7, size: 11.93, scaleY: 0.86 },
      { left: 47.46, top: 53.55, size: 11.31, scaleY: 0.86 },
      { left: 59.01, top: 51.65, size: 11.15, scaleY: 0.86 },
      { left: 70.27, top: 49.65, size: 11.0, scaleY: 0.86 },
      // Row 2 (middle 5 real die-cut holes on cropped box-15.png — plump roundness like Box 10)
      { left: 24.36, top: 64.95, size: 13.17, scaleY: 0.87 },
      { left: 38.19, top: 62.7, size: 12.24, scaleY: 0.87 },
      { left: 51.07, top: 60.45, size: 11.77, scaleY: 0.87 },
      { left: 63.36, top: 58.35, size: 11.62, scaleY: 0.87 },
      { left: 75.06, top: 56.4, size: 11.46, scaleY: 0.87 },
      // Row 3 (front 5 real die-cut holes on cropped box-15.png — plump roundness like Box 10)
      { left: 27.3, top: 72.85, size: 14.1, scaleY: 0.88 },
      { left: 41.72, top: 70.4, size: 12.86, scaleY: 0.88 },
      { left: 55.19, top: 68.1, size: 12.7, scaleY: 0.88 },
      { left: 68.06, top: 66.0, size: 12.24, scaleY: 0.88 },
      { left: 80.35, top: 63.95, size: 12.08, scaleY: 0.88 },
    ],
  },
};

const SAUCE_RENDER_ORDER = [
  'saus-takoyaki',
  'saus-tomat',
  'saus-pedas',
  'mayonnaise',
] as const;

interface TakoyakiBoxStageProps {
  slots: (BuilderToken | null)[];
  sauceIds: string[];
  toppingIds: string[];
  placedToppings?: PlacedTopping[];
  selectedSlotIndex?: number | null;
  hoveredSlot: number | null;
  onSetHoveredSlot: (idx: number | null) => void;
  onSetBoxDragOver: (over: boolean) => void;
  onSlotClick: (idx: number) => void;
  onSelectSlot?: (idx: number) => void;
  onDropPayloadOnSlot: (idx: number, payload: DragPayload) => void;
  onMovePlacedTopping?: (instanceId: string, x: number, y: number) => void;
  onRemovePlacedTopping?: (instanceId: string) => void;
}

export const TakoyakiBoxStage: React.FC<TakoyakiBoxStageProps> = ({
  slots,
  sauceIds,
  toppingIds,
  placedToppings = [],
  selectedSlotIndex = null,
  hoveredSlot,
  onSetHoveredSlot,
  onSetBoxDragOver,
  onSlotClick,
  onSelectSlot,
  onDropPayloadOnSlot,
  onMovePlacedTopping,
  onRemovePlacedTopping,
}) => {
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const draggingToppingIdRef = useRef<string | null>(null);
  const offsetBoxRef = useRef<HTMLDivElement | null>(null);
  const draggingSlotRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const [ballFallback, setBallFallback] = useState(false);
  const [hiddenOverlays, setHiddenOverlays] = useState<Record<string, boolean>>({});

  const slotCount = slots.length;
  const presetKey: 6 | 10 | 15 = slotCount <= 6 ? 6 : slotCount <= 10 ? 10 : 15;
  const preset = TAKOYAKI_BOX_PRESETS[presetKey];

  const isDebugUrl =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('debugSlots') === '1';

  const [selectedDebugSlot, setSelectedDebugSlot] = useState<number>(0);

  const [debugOffsets, setDebugOffsets] = useState<Record<6 | 10 | 15, BoxOffset>>({
    6: { ...TAKOYAKI_BOX_PRESETS[6].baseOffset },
    10: { ...TAKOYAKI_BOX_PRESETS[10].baseOffset },
    15: { ...TAKOYAKI_BOX_PRESETS[15].baseOffset },
  });
  const [debugFillPct, setDebugFillPct] = useState<Record<6 | 10 | 15, number>>({
    6: TAKOYAKI_BOX_PRESETS[6].ballFillPct,
    10: TAKOYAKI_BOX_PRESETS[10].ballFillPct,
    15: TAKOYAKI_BOX_PRESETS[15].ballFillPct,
  });
  const [debugBoxScale, setDebugBoxScale] = useState<Record<6 | 10 | 15, number>>({
    6: TAKOYAKI_BOX_PRESETS[6].boxScale,
    10: TAKOYAKI_BOX_PRESETS[10].boxScale,
    15: TAKOYAKI_BOX_PRESETS[15].boxScale,
  });
  const [debugSlotsByPreset, setDebugSlotsByPreset] = useState<
    Record<6 | 10 | 15, SlotCoord[]>
  >({
    6: TAKOYAKI_BOX_PRESETS[6].slots.map((s) => ({ ...s })),
    10: TAKOYAKI_BOX_PRESETS[10].slots.map((s) => ({ ...s })),
    15: TAKOYAKI_BOX_PRESETS[15].slots.map((s) => ({ ...s })),
  });

  const activeOffset = isDebugUrl ? debugOffsets[presetKey] : preset.baseOffset;
  const activeFillPct = isDebugUrl ? debugFillPct[presetKey] : preset.ballFillPct;
  const activeBoxScale = isDebugUrl ? debugBoxScale[presetKey] : preset.boxScale;
  const activeSlots = isDebugUrl ? debugSlotsByPreset[presetKey] : preset.slots;

  const boxSrc = getTakoyakiBoxAsset(slotCount);

  const orderedActiveSauces = useMemo(
    () => SAUCE_RENDER_ORDER.filter((id) => sauceIds.includes(id)),
    [sauceIds]
  );

  const markOverlayError = (key: string) => {
    setHiddenOverlays((prev) => ({ ...prev, [key]: true }));
  };

  const sauceScaleClass = orderedActiveSauces.length >= 3 ? 'scale-[0.94]' : '';

  const nudgeOffset = (patch: Partial<BoxOffset>) => {
    setDebugOffsets((prev) => ({
      ...prev,
      [presetKey]: { ...prev[presetKey], ...patch },
    }));
  };

  const nudgeFill = (delta: number) => {
    setDebugFillPct((prev) => ({
      ...prev,
      [presetKey]: Math.max(70, Math.min(135, prev[presetKey] + delta)),
    }));
  };

  const nudgeBoxScale = (delta: number) => {
    setDebugBoxScale((prev) => ({
      ...prev,
      [presetKey]: Number(
        Math.max(1.0, Math.min(1.5, prev[presetKey] + delta)).toFixed(2)
      ),
    }));
  };

  const nudgeSlot = (idx: number, patch: Partial<SlotCoord>) => {
    setDebugSlotsByPreset((prev) => ({
      ...prev,
      [presetKey]: prev[presetKey].map((slot, i) =>
        i === idx ? { ...slot, ...patch } : slot
      ),
    }));
  };

  const handleOffsetBoxPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDebugUrl || draggingSlotRef.current === null || !offsetBoxRef.current) return;
    didDragRef.current = true;
    const idx = draggingSlotRef.current;
    const rect = offsetBoxRef.current.getBoundingClientRect();
    const left = Number(
      Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)).toFixed(1)
    );
    const top = Number(
      Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)).toFixed(1)
    );
    nudgeSlot(idx, { left, top });
  };

  const handleOffsetBoxPointerUp = () => {
    draggingSlotRef.current = null;
  };

  const safeSlotIdx = Math.min(selectedDebugSlot, Math.max(0, activeSlots.length - 1));
  const currentSlotCoord = activeSlots[safeSlotIdx];

  const badgeSizePx = presetKey === 6 ? 30 : presetKey === 10 ? 24 : 20;
  const skewerHeightPx = presetKey === 6 ? 20 : presetKey === 10 ? 15 : 12;

  return (
    <div
      style={{
        background:
          'radial-gradient(circle at 50% 35%, rgba(247, 190, 56, 0.22) 0%, rgba(58, 37, 24, 0.96) 52%, #1C120C 100%)',
        containerType: 'size',
      }}
      className="relative flex h-full min-h-[320px] w-full items-center justify-center overflow-hidden p-2 lg:min-h-0"
    >
      {/* Subtle warm wooden counter grain lines */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 14px), linear-gradient(90deg, rgba(0,0,0,0.22) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.22) 100%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Ambient warm spotlight beneath box */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-1/2 h-16 w-4/5 -translate-x-1/2 rounded-full bg-[#161412]/70 blur-xl"
      />

      <div
        ref={stageContainerRef}
        style={{
          width: 'min(calc(100cqw - 16px), calc(100cqh - 16px))',
          height: 'min(calc(100cqw - 16px), calc(100cqh - 16px))',
        }}
        className="relative overflow-visible rounded-xl drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
      >
        {/* Interactive Free-Position Toppings Overlay */}
        {placedToppings.length > 0 && (
          <div className="pointer-events-none absolute inset-0 z-30">
            {placedToppings.map((item) => {
              const token = TOPPING_CATALOG[item.toppingId];
              if (!token) return null;
              return (
                <div
                  key={item.instanceId}
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    transform: 'translate(-50%, -50%)',
                    touchAction: 'none',
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    draggingToppingIdRef.current = item.instanceId;
                    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    if (
                      draggingToppingIdRef.current !== item.instanceId ||
                      !stageContainerRef.current ||
                      !onMovePlacedTopping
                    ) {
                      return;
                    }
                    const rect = stageContainerRef.current.getBoundingClientRect();
                    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
                    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
                    onMovePlacedTopping(item.instanceId, xPct, yPct);
                  }}
                  onPointerUp={(e) => {
                    if (draggingToppingIdRef.current === item.instanceId) {
                      draggingToppingIdRef.current = null;
                      try {
                        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
                      } catch {
                        // ignore
                      }
                    }
                  }}
                  className="pointer-events-auto group absolute flex cursor-grab items-center gap-1 rounded-full border-2 border-[#161412] bg-[#FFFDF9]/95 px-2 py-0.5 shadow-lg transition-transform hover:scale-105 active:cursor-grabbing active:scale-110"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: token.accentColor }}
                  />
                  <span className="text-[10px] font-extrabold text-[#161412] select-none">
                    {token.shortLabel}
                  </span>
                  {onRemovePlacedTopping && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemovePlacedTopping(item.instanceId);
                      }}
                      title={`Hapus ${token.label}`}
                      className="ml-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#C92A2A] text-[9px] font-bold text-white hover:bg-[#9E1B1F]"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <div
          style={{
            transform: `scale(${activeBoxScale})`,
            transformOrigin: preset.boxOrigin,
          }}
          className="relative h-full w-full"
        >
          {/* LAYER 1: Real Kraft Box Container */}
          <img
            src={boxSrc}
            alt={`Takoyaki Box ${slotCount} Slot`}
            draggable={false}
            style={{
              transform: `scaleY(${preset.boxStretchY ?? 1.12})`,
              transformOrigin: '50% 55%',
            }}
            className="pointer-events-none absolute inset-0 z-0 h-full w-full object-contain select-none"
          />

          {/* LAYER 2-3: Calibrated Per-Box Slot Container */}
          <div
            ref={offsetBoxRef}
            onPointerMove={handleOffsetBoxPointerMove}
            onPointerUp={handleOffsetBoxPointerUp}
            onPointerLeave={handleOffsetBoxPointerUp}
            style={{
              left: `${activeOffset.left}%`,
              top: `${activeOffset.top}%`,
              width: `${activeOffset.width}%`,
              height: `${activeOffset.height}%`,
            }}
            className={`absolute z-10 ${
              isDebugUrl ? 'outline-2 outline-dashed outline-cyan-400' : ''
            }`}
          >
            {slots.map((fillingToken, idx) => {
              const coord = activeSlots[idx];
              if (!coord) return null;
              const isHovered = hoveredSlot === idx;
              const isSelectedInDebug = isDebugUrl && safeSlotIdx === idx;
              const scaleYVal = coord.scaleY ?? 0.8;
              // Exact oval hugging the visible takoyaki ball contour (takoyaki-plain-*.png: 93.8% W x 85.8% H inside 1:1)
              const slotWidthPct = Number((coord.size * 0.95).toFixed(3));
              const slotHeightPct = Number((coord.size * scaleYVal * 0.865).toFixed(3));

              return (
                <button
                  key={`tako-slot-${presetKey}-${idx}`}
                  data-slot-index={idx}
                  type="button"
                  onPointerDown={(e) => {
                    if (!isDebugUrl) return;
                    e.stopPropagation();
                    didDragRef.current = false;
                    setSelectedDebugSlot(idx);
                    draggingSlotRef.current = idx;
                  }}
                  onClick={(e) => {
                    if (isDebugUrl) {
                      e.preventDefault();
                      e.stopPropagation();
                      if (!didDragRef.current) {
                        setSelectedDebugSlot(idx);
                      }
                      didDragRef.current = false;
                      return;
                    }
                    if (onSelectSlot) {
                      onSelectSlot(idx);
                    } else {
                      onSlotClick(idx);
                    }
                  }}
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
                  style={{
                    left: `${coord.left}%`,
                    top: `${coord.top}%`,
                    width: `${slotWidthPct}%`,
                    height: `${slotHeightPct}%`,
                    transform: `translate(-50%, -50%)${preset.rowSkewY ? ` skewY(${preset.rowSkewY}deg)` : ''}`,
                    cursor: isDebugUrl ? 'grab' : 'pointer',
                  }}
                  title={
                    isDebugUrl
                      ? `Debug Slot #${idx + 1}: drag atau pilih lalu geser`
                      : fillingToken
                        ? `${fillingToken.label} (klik untuk pilih/ganti)`
                        : `Slot #${idx + 1} kosong — drag/klik isian`
                  }
                  className={`absolute flex items-center justify-center rounded-full transition-all active:opacity-90 focus:outline-none ${
                    selectedSlotIndex === idx
                      ? 'z-20'
                      : isHovered
                        ? 'z-20 bg-[#F7BE38]/30 ring-2 ring-[#C92A2A]'
                        : !fillingToken
                          ? 'border border-dashed border-[#FFF8E8]/80 bg-[#3B210B]/22 hover:bg-[#FFF8DB]/30'
                          : ''
                  } ${
                    isSelectedInDebug
                      ? 'ring-2 ring-amber-300'
                      : isDebugUrl
                        ? 'ring-1 ring-cyan-400'
                        : ''
                  }`}
                >
                  {fillingToken ? (
                    <div
                      style={{
                        width: `${(activeFillPct / 0.95).toFixed(2)}%`,
                        aspectRatio: '1 / 1',
                        transform: `translate(-50%, -50%) scaleY(${scaleYVal})`,
                      }}
                      className="pointer-events-none absolute top-1/2 left-1/2 flex items-center justify-center overflow-hidden rounded-full"
                    >
                      {/* LAYER 2: Plain Takoyaki Ball (varied per slot for natural look) */}
                      <img
                        src={
                          ballFallback
                            ? TAKOYAKI_LAYER_ASSETS.layer_2.fallbackBall
                            : TAKOYAKI_V3_ASSETS.baseBalls[
                                idx % TAKOYAKI_V3_ASSETS.baseBalls.length
                              ]
                        }
                        alt={`Takoyaki ${fillingToken.label}`}
                        draggable={false}
                        onError={() => setBallFallback(true)}
                        className="h-full w-full rounded-full object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)] select-none"
                      />

                      {/* LAYER 3: Global Stacked Sauces on Every Filled Ball */}
                      {orderedActiveSauces.map((sauceId, sIdx) => {
                        const sauceSrc = TAKOYAKI_V3_ASSETS.sauces[sauceId];
                        if (!sauceSrc || hiddenOverlays[`${idx}-${sauceId}`]) return null;
                        const isMayo = sauceId === 'mayonnaise';
                        const rotDeg = isMayo ? 18 : sIdx * 12 - 6;
                        return (
                          <img
                            key={sauceId}
                            src={sauceSrc}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            onError={() => markOverlayError(`${idx}-${sauceId}`)}
                            style={{ transform: `translate(-50%, -50%) rotate(${rotDeg}deg)` }}
                            className={`pointer-events-none absolute top-1/2 left-1/2 z-20 h-[86%] w-[86%] object-contain select-none ${sauceScaleClass} ${
                              isMayo ? 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]' : 'opacity-95'
                            }`}
                          />
                        );
                      })}

                      {/* LAYER 4: Global Toppings on Every Filled Ball */}
                      {toppingIds
                        .filter((id) => id !== 'nori')
                        .map((toppingId, tIdx) => {
                          const topSrc = TAKOYAKI_V3_ASSETS.toppings[toppingId];
                          if (!topSrc || hiddenOverlays[`${idx}-top-${toppingId}`]) return null;
                          const offsetTop = 44 + (tIdx % 2) * 3;
                          return (
                            <img
                              key={toppingId}
                              src={topSrc}
                              alt=""
                              aria-hidden="true"
                              draggable={false}
                              onError={() => markOverlayError(`${idx}-top-${toppingId}`)}
                              style={{ top: `${offsetTop}%` }}
                              className="pointer-events-none absolute left-1/2 z-25 h-[86%] w-[102%] -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] select-none"
                            />
                          );
                        })}
                    </div>
                  ) : (
                    <span className="font-mono-receipt text-[9px] font-bold text-[#FFF8E8]/90 drop-shadow-xs">
                      {idx + 1}
                    </span>
                  )}
                  {/* Precision Uniform-Stroke Selection Ring hugging the exact ball silhouette */}
                  {selectedSlotIndex === idx && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-[1px] z-30 rounded-full border-[2.5px] border-[#F7BE38] shadow-[0_0_14px_rgba(247,190,56,0.75),inset_0_0_4px_rgba(247,190,56,0.28)]"
                    />
                  )}
                  {isDebugUrl && (
                    <span className="pointer-events-none relative z-30 rounded bg-black/75 px-1 text-[8px] font-bold text-cyan-300">
                      #{idx + 1}
                    </span>
                  )}
                </button>
              );
            })}

            {/* LAYER 5: Individual Wooden Skewer + Circular Illustration Badge Markers (ALWAYS ABOVE SAUCES/TOPPINGS) */}
            {!isDebugUrl && (
              <div className="pointer-events-none absolute inset-0 z-40">
                {slots.map((fillingToken, idx) => {
                  const coord = activeSlots[idx];
                  if (!coord) return null;
                  const isSelected = selectedSlotIndex === idx;
                  return (
                    <div
                      key={`tako-pin-${presetKey}-${idx}`}
                      style={{
                        left: `${coord.left}%`,
                        top: `${coord.top}%`,
                        transform: 'translate(-50%, -94%)',
                      }}
                      className={`pointer-events-auto group absolute flex flex-col items-center transition-transform duration-150 ${
                        isSelected ? 'z-50 scale-115' : 'z-10 hover:scale-110'
                      }`}
                    >
                      {/* Individual Delete Button on Selected Filled Ball */}
                      {isSelected && fillingToken && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSlotClick(idx);
                          }}
                          title={`Hapus bola #${idx + 1} (${fillingToken.label})`}
                          className="absolute -top-2 -right-2 z-50 flex h-4 w-4 items-center justify-center rounded-full bg-[#C92A2A] text-[10px] font-bold text-white shadow-md ring-1 ring-white hover:bg-[#9E1B1F]"
                        >
                          ×
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSlot?.(idx);
                        }}
                        title={
                          fillingToken
                            ? `Bola #${idx + 1}: ${fillingToken.label} (klik untuk pilih & ganti isian)`
                            : `Bola #${idx + 1}: Kosong (klik untuk pilih isian)`
                        }
                        className="relative flex flex-col items-center focus:outline-none"
                      >
                        {/* v3 Glow Ring Behind Selected Badge */}
                        {isSelected && (
                          <img
                            src={TAKOYAKI_V3_ASSETS.badges.ringGlow}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            style={{ width: badgeSizePx + 12, height: badgeSizePx + 12 }}
                            className="pointer-events-none absolute -top-1.5 left-1/2 -translate-x-1/2 object-contain select-none"
                          />
                        )}

                        {/* Circular Badge Illustration (v3 PNG RGBA) */}
                        {fillingToken?.imageSrc ? (
                          <span
                            style={{ width: badgeSizePx, height: badgeSizePx }}
                            className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]"
                          >
                            <img
                              src={fillingToken.imageSrc}
                              alt={fillingToken.label}
                              draggable={false}
                              className="h-full w-full object-contain select-none"
                            />
                          </span>
                        ) : (
                          <span
                            style={{
                              width: badgeSizePx,
                              height: badgeSizePx,
                              borderColor: isSelected ? '#F7BE38' : 'rgba(255,253,249,0.75)',
                              backgroundColor: 'rgba(22,20,18,0.72)',
                            }}
                            className="relative flex shrink-0 items-center justify-center rounded-full border-2 shadow-md"
                          >
                            <span className="font-mono-receipt text-[11px] font-extrabold leading-none text-[#F7BE38]">
                              {fillingToken ? fillingToken.shortLabel.slice(0, 2) : '+'}
                            </span>
                          </span>
                        )}

                        {/* Real v3 Bamboo Wooden Skewer Stick */}
                        <img
                          src={TAKOYAKI_V3_ASSETS.badges.skewerWood}
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                          style={{ height: skewerHeightPx, width: presetKey === 15 ? 5 : 6 }}
                          className="-mt-[2px] block object-contain drop-shadow-[1px_2px_2px_rgba(0,0,0,0.45)] select-none"
                        />

                        {/* Tiny puncture shadow dot where skewer enters the ball */}
                        <span className="-mt-[2px] h-[3px] w-[6px] rounded-full bg-black/55 blur-[0.5px]" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Dev-only ?debugSlots=1 per-slot + box calibration panel */}
        {isDebugUrl && currentSlotCoord && (
          <div className="absolute right-2 bottom-2 z-40 max-w-[260px] rounded-lg bg-black/88 p-2 font-mono-receipt text-[9px] text-white">
            <div className="mb-1 flex items-center justify-between gap-1">
              <span>
                Box {presetKey} • Z:{activeBoxScale} • L:{activeOffset.left} T:{activeOffset.top} W:{activeOffset.width} H:{activeOffset.height}
              </span>
            </div>

            <div className="mb-1.5 flex flex-wrap gap-1">
              <button type="button" onClick={() => nudgeBoxScale(-0.04)} className="rounded bg-emerald-500/40 px-1.5 py-0.5">Z-</button>
              <button type="button" onClick={() => nudgeBoxScale(0.04)} className="rounded bg-emerald-500/40 px-1.5 py-0.5">Z+</button>
              <button type="button" onClick={() => nudgeOffset({ left: activeOffset.left - 1 })} className="rounded bg-white/20 px-1.5 py-0.5">L-</button>
              <button type="button" onClick={() => nudgeOffset({ left: activeOffset.left + 1 })} className="rounded bg-white/20 px-1.5 py-0.5">L+</button>
              <button type="button" onClick={() => nudgeOffset({ top: activeOffset.top - 1 })} className="rounded bg-white/20 px-1.5 py-0.5">T-</button>
              <button type="button" onClick={() => nudgeOffset({ top: activeOffset.top + 1 })} className="rounded bg-white/20 px-1.5 py-0.5">T+</button>
              <button type="button" onClick={() => nudgeOffset({ width: activeOffset.width - 1 })} className="rounded bg-white/20 px-1.5 py-0.5">W-</button>
              <button type="button" onClick={() => nudgeOffset({ width: activeOffset.width + 1 })} className="rounded bg-white/20 px-1.5 py-0.5">W+</button>
              <button type="button" onClick={() => nudgeOffset({ height: activeOffset.height - 1 })} className="rounded bg-white/20 px-1.5 py-0.5">H-</button>
              <button type="button" onClick={() => nudgeOffset({ height: activeOffset.height + 1 })} className="rounded bg-white/20 px-1.5 py-0.5">H+</button>
              <button type="button" onClick={() => nudgeFill(-4)} className="rounded bg-amber-500/40 px-1.5 py-0.5">F-</button>
              <button type="button" onClick={() => nudgeFill(4)} className="rounded bg-amber-500/40 px-1.5 py-0.5">F+</button>
            </div>

            <div className="mb-1 flex items-center justify-between border-t border-white/15 pt-1">
              <span>
                Slot #{safeSlotIdx + 1} ({currentSlotCoord.left}%, {currentSlotCoord.top}%)
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedDebugSlot((p) => (p - 1 + activeSlots.length) % activeSlots.length)
                  }
                  className="rounded bg-white/20 px-1"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDebugSlot((p) => (p + 1) % activeSlots.length)}
                  className="rounded bg-white/20 px-1"
                >
                  Next
                </button>
              </div>
            </div>

            <div className="mb-1.5 flex flex-wrap gap-1">
              <button type="button" onClick={() => nudgeSlot(safeSlotIdx, { left: Number((currentSlotCoord.left - 1).toFixed(1)) })} className="rounded bg-cyan-500/40 px-1.5 py-0.5">←</button>
              <button type="button" onClick={() => nudgeSlot(safeSlotIdx, { left: Number((currentSlotCoord.left + 1).toFixed(1)) })} className="rounded bg-cyan-500/40 px-1.5 py-0.5">→</button>
              <button type="button" onClick={() => nudgeSlot(safeSlotIdx, { top: Number((currentSlotCoord.top - 1).toFixed(1)) })} className="rounded bg-cyan-500/40 px-1.5 py-0.5">↑</button>
              <button type="button" onClick={() => nudgeSlot(safeSlotIdx, { top: Number((currentSlotCoord.top + 1).toFixed(1)) })} className="rounded bg-cyan-500/40 px-1.5 py-0.5">↓</button>
              <button type="button" onClick={() => nudgeSlot(safeSlotIdx, { size: Number(Math.max(5, currentSlotCoord.size - 1).toFixed(1)) })} className="rounded bg-white/20 px-1.5 py-0.5">S-</button>
              <button type="button" onClick={() => nudgeSlot(safeSlotIdx, { size: Number(Math.min(45, currentSlotCoord.size + 1).toFixed(1)) })} className="rounded bg-white/20 px-1.5 py-0.5">S+</button>
              <button
                type="button"
                onClick={() =>
                  nudgeSlot(safeSlotIdx, {
                    scaleY: Number(Math.max(0.45, (currentSlotCoord.scaleY ?? 0.8) - 0.04).toFixed(2)),
                  })
                }
                className="rounded bg-purple-500/40 px-1.5 py-0.5"
              >
                Y-
              </button>
              <button
                type="button"
                onClick={() =>
                  nudgeSlot(safeSlotIdx, {
                    scaleY: Number(Math.min(1.15, (currentSlotCoord.scaleY ?? 0.8) + 0.04).toFixed(2)),
                  })
                }
                className="rounded bg-purple-500/40 px-1.5 py-0.5"
              >
                Y+
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                navigator.clipboard?.writeText(
                  JSON.stringify({
                    presetKey,
                    boxScale: activeBoxScale,
                    baseOffset: activeOffset,
                    ballFillPct: activeFillPct,
                    slots: activeSlots,
                  })
                )
              }
              className="w-full rounded bg-cyan-600 px-1.5 py-0.5 text-[8px] font-bold"
            >
              Copy Slots JSON
            </button>
          </div>
        )}
      </div>
    </div>
  );
};