import React, { useMemo, useRef, useState } from 'react';
import {
  TAKOYAKI_LAYER_ASSETS,
  getTakoyakiBoxAsset,
} from '../../data/realisticMenuAssets';
import type { BuilderToken } from './builderConfig';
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
  boxOrigin: string;
  baseOffset: BoxOffset;
  ballFillPct: number;
  rowSkewY: number;
  slots: SlotCoord[];
}

function buildGridSlots(params: {
  rows: number;
  cols: number;
  startLeft: number;
  endLeft: number;
  rowTops: number[];
  rowTiltDelta: number;
  baseSize: number;
  frontGrowth: number;
}): SlotCoord[] {
  const {
    rows,
    cols,
    startLeft,
    endLeft,
    rowTops,
    rowTiltDelta,
    baseSize,
    frontGrowth,
  } = params;
  const result: SlotCoord[] = [];

  for (let r = 0; r < rows; r++) {
    const rowRatio = rows > 1 ? r / (rows - 1) : 0;
    const topBase = rowTops[r] ?? 50;
    const size = Number((baseSize + rowRatio * frontGrowth).toFixed(2));
    const scaleY = Number((0.78 + rowRatio * 0.06).toFixed(2));

    for (let c = 0; c < cols; c++) {
      const colRatio = cols > 1 ? c / (cols - 1) : 0.5;
      const left = Number((startLeft + colRatio * (endLeft - startLeft)).toFixed(2));
      const tiltOffset = (colRatio - 0.5) * rowTiltDelta;
      const top = Number((topBase + tiltOffset).toFixed(2));

      result.push({ left, top, size, scaleY });
    }
  }
  return result;
}

export const TAKOYAKI_BOX_PRESETS: Record<6 | 10 | 15, TakoyakiBoxPreset> = {
  6: {
    boxScale: 1.26,
    boxOrigin: '50% 56%',
    baseOffset: { left: 24, top: 38, width: 62, height: 46 },
    ballFillPct: 112,
    rowSkewY: -6,
    slots: [
      { left: 22, top: 44.6, size: 26, scaleY: 0.86 },
      { left: 41.7, top: 37, size: 26, scaleY: 0.89 },
      { left: 60.4, top: 30.5, size: 26, scaleY: 0.87 },
      { left: 31.1, top: 60.6, size: 26.9, scaleY: 0.93 },
      { left: 51.3, top: 52.8, size: 26.7, scaleY: 0.93 },
      { left: 70.6, top: 45.5, size: 27, scaleY: 0.89 },
    ],
  },
  10: {
    boxScale: 1.24,
    boxOrigin: '50% 56%',
    baseOffset: { left: 20, top: 51, width: 83, height: 27 },
    ballFillPct: 95,
    rowSkewY: -10,
    slots: [
      { left: 15.9, top: 36.9, size: 20, scaleY: 0.82 },
      { left: 27, top: 27.9, size: 20, scaleY: 0.82 },
      { left: 38.9, top: 18.8, size: 19, scaleY: 0.86 },
      { left: 49.3, top: 10.7, size: 18, scaleY: 0.86 },
      { left: 59.9, top: 1.9, size: 18, scaleY: 0.86 },
      { left: 20.2, top: 57.4, size: 19.5, scaleY: 0.88 },
      { left: 32.2, top: 47.5, size: 19.5, scaleY: 0.88 },
      { left: 43.7, top: 39.1, size: 19.5, scaleY: 0.88 },
      { left: 55, top: 29.6, size: 19.5, scaleY: 0.88 },
      { left: 65.8, top: 20, size: 18.5, scaleY: 0.88 },
    ],
  },
  15: {
    boxScale: 1.18,
    boxOrigin: '50% 55%',
    baseOffset: { left: 20, top: 50, width: 62, height: 32 },
    ballFillPct: 104,
    rowSkewY: -10,
    slots: buildGridSlots({
      rows: 3,
      cols: 5,
      startLeft: 11,
      endLeft: 90,
      rowTops: [21, 51, 81],
      rowTiltDelta: -22,
      baseSize: 16.5,
      frontGrowth: 1.5,
    }),
  },
};

const SAUCE_RENDER_ORDER = [
  'saus-takoyaki',
  'saus-tomat',
  'saus-pedas',
  'mayonnaise',
] as const;

const KATSUOBUSHI_BY_PRESET: Record<6 | 10 | 15, string> = {
  6: '/assets/rakit-box/takoyaki/layer_4/topping-katsuobushi.webp',
  10: '/assets/rakit-box/takoyaki/layer_4/topping-katsuobushi-10.webp',
  15: '/assets/rakit-box/takoyaki/layer_4/topping-katsuobushi-15.webp',
};

interface TakoyakiBoxStageProps {
  slots: (BuilderToken | null)[];
  sauceIds: string[];
  toppingIds: string[];
  hoveredSlot: number | null;
  onSetHoveredSlot: (idx: number | null) => void;
  onSetBoxDragOver: (over: boolean) => void;
  onSlotClick: (idx: number) => void;
  onDropPayloadOnSlot: (idx: number, payload: DragPayload) => void;
}

export const TakoyakiBoxStage: React.FC<TakoyakiBoxStageProps> = ({
  slots,
  sauceIds,
  toppingIds,
  hoveredSlot,
  onSetHoveredSlot,
  onSetBoxDragOver,
  onSlotClick,
  onDropPayloadOnSlot,
}) => {
  const offsetBoxRef = useRef<HTMLDivElement | null>(null);
  const draggingSlotRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const [ballFallback, setBallFallback] = useState(false);
  const [katsuobushiFallback, setKatsuobushiFallback] = useState(false);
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
  const ballSrc = ballFallback
    ? TAKOYAKI_LAYER_ASSETS.layer_2.fallbackBall
    : TAKOYAKI_LAYER_ASSETS.layer_2.plainBall;

  const katsuobushiSrc = katsuobushiFallback
    ? TAKOYAKI_LAYER_ASSETS.layer_4.katsuobushiNori
    : KATSUOBUSHI_BY_PRESET[presetKey];

  const orderedActiveSauces = useMemo(
    () => SAUCE_RENDER_ORDER.filter((id) => sauceIds.includes(id)),
    [sauceIds]
  );

  const hasFilledSlot = useMemo(() => slots.some(Boolean), [slots]);
  const hasKatsuobushi = toppingIds.includes('katsuobushi') && hasFilledSlot;

  const markOverlayError = (key: string) => {
    setHiddenOverlays((prev) => ({ ...prev, [key]: true }));
  };

  const sauceScaleClass = orderedActiveSauces.length >= 3 ? 'scale-[0.92]' : '';
  const katsuobushiOpacityClass =
    orderedActiveSauces.length >= 2 ? 'opacity-82' : 'opacity-92';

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

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#EDE3D2] p-1">
      <div className="relative aspect-square h-full max-h-full w-auto max-w-full overflow-hidden rounded-xl">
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

              return (
                <button
                  key={`tako-slot-${presetKey}-${idx}`}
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
                    onSlotClick(idx);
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
                    width: `${coord.size}%`,
                    aspectRatio: '1 / 1',
                    transform: `translate(-50%, -50%) skewY(${preset.rowSkewY}deg) scaleY(${scaleYVal})`,
                    cursor: isDebugUrl ? 'grab' : 'pointer',
                  }}
                  title={
                    isDebugUrl
                      ? `Debug Slot #${idx + 1}: drag atau pilih lalu geser`
                      : fillingToken
                        ? `${fillingToken.label} (klik untuk hapus)`
                        : `Slot #${idx + 1} kosong — drag/klik isian`
                  }
                  className={`absolute flex items-center justify-center rounded-full active:opacity-90 ${
                    isHovered
                      ? 'bg-[#F7BE38]/35 ring-2 ring-[#C92A2A]'
                      : !fillingToken
                        ? 'bg-[#3B210B]/15 ring-1 ring-dashed ring-[#FFF8E8]/70 hover:bg-[#FFF8DB]/25'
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
                      style={{ width: `${activeFillPct}%`, height: `${activeFillPct}%` }}
                      className="relative flex items-center justify-center overflow-hidden rounded-full"
                    >
                      {/* LAYER 2: Plain Takoyaki Ball */}
                      <img
                        src={ballSrc}
                        alt={`Takoyaki ${fillingToken.label}`}
                        draggable={false}
                        onError={() => setBallFallback(true)}
                        className="h-full w-full rounded-full object-cover shadow-md select-none"
                      />

                      {/* LAYER 3: Ordered Stacked Sauces */}
                      {orderedActiveSauces.map((sauceId) => {
                        const sauceSrc = TAKOYAKI_LAYER_ASSETS.layer_3[sauceId];
                        if (!sauceSrc || hiddenOverlays[`${idx}-${sauceId}`]) return null;
                        const isMayo = sauceId === 'mayonnaise';
                        return (
                          <img
                            key={sauceId}
                            src={sauceSrc}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            onError={() => markOverlayError(`${idx}-${sauceId}`)}
                            className={`pointer-events-none absolute top-1/2 left-1/2 z-20 h-[92%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full object-contain select-none ${sauceScaleClass} ${
                              isMayo ? 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]' : ''
                            }`}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <span className="font-mono-receipt text-[9px] font-bold text-[#FFF8E8]/90 drop-shadow-xs">
                      {idx + 1}
                    </span>
                  )}
                  {isDebugUrl && (
                    <span className="pointer-events-none rounded bg-black/75 px-1 text-[8px] font-bold text-cyan-300">
                      #{idx + 1}
                    </span>
                  )}
                </button>
              );
            })}

            {/* LAYER 4: Katsuobushi Cluster Overlay Across Box & Takoyaki */}
            {hasKatsuobushi && !hiddenOverlays['box-katsuobushi'] && (
              <img
                src={katsuobushiSrc}
                alt=""
                aria-hidden="true"
                draggable={false}
                onError={() => {
                  if (!katsuobushiFallback) {
                    setKatsuobushiFallback(true);
                  } else {
                    markOverlayError('box-katsuobushi');
                  }
                }}
                className={`pointer-events-none absolute -inset-x-[4%] -inset-y-[6%] z-30 h-[112%] w-[108%] object-contain select-none ${katsuobushiOpacityClass}`}
              />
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