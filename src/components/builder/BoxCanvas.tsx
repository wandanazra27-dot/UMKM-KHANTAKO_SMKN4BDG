import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Droplets, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  normalizeVariantKey,
  resolveBuilderAsset,
} from '../../data/realisticMenuAssets';
import {
  BUILDER_MEDIA,
  type BuilderAssetKind,
  type BuilderToken,
  type MenuBoxConfig,
} from './builderConfig';
import {
  RealBungeoppangPiece,
  RealDimsumPiece,
  RealDishGarnishLayer,
} from './BuilderAssets';
import { TakoyakiBoxStage } from './TakoyakiBoxStage';
import { OkonomiyakiStage } from './OkonomiyakiStage';
import { ToppokiStage } from './ToppokiStage';
import { CornDogStage } from './CornDogStage';
import { MacNCheeseStage } from './MacNCheeseStage';
import { BungeoppangStage } from './BungeoppangStage';
import { DimsumStage } from './DimsumStage';
import type { PlacedTopping } from '../TableBuilderSection';

export interface DragPayload {
  kind: BuilderAssetKind;
  tokenId: string;
}

interface BoxCanvasProps {
  config: MenuBoxConfig;
  variantId: string;
  orderLabel: string;
  variantLabel: string;
  slots: (BuilderToken | null)[];
  sauceIds: string[];
  toppingIds: string[];
  placedToppings?: PlacedTopping[];
  selectedSlotIndex?: number | null;
  selectedBrush: DragPayload | null;
  onClearBrush?: () => void;
  onSelectSlot?: (slotIndex: number) => void;
  onDropFillingOnSlot: (slotIndex: number, tokenId: string) => void;
  onClearSlot: (slotIndex: number) => void;
  onToggleSauce: (sauceId: string, forceAdd?: boolean) => void;
  onToggleTopping: (toppingId: string, forceAdd?: boolean) => void;
  onAddPlacedTopping?: (toppingId: string, x?: number, y?: number) => void;
  onMovePlacedTopping?: (instanceId: string, x: number, y: number) => void;
  onRemovePlacedTopping?: (instanceId: string) => void;
  onAutoFillMix: () => void;
  onClearBox: () => void;
}

export function parseDragPayload(e: React.DragEvent): DragPayload | null {
  try {
    const raw =
      e.dataTransfer.getData('application/x-khantako-token') ||
      e.dataTransfer.getData('text/plain');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DragPayload;
    if (parsed && parsed.kind && parsed.tokenId) return parsed;
  } catch {
    // ignore malformed drag payload
  }
  return null;
}

export const BoxCanvas: React.FC<BoxCanvasProps> = ({
  config,
  variantId,
  orderLabel,
  variantLabel,
  slots,
  sauceIds,
  toppingIds,
  placedToppings = [],
  selectedSlotIndex = null,
  selectedBrush,
  onClearBrush,
  onSelectSlot,
  onDropFillingOnSlot,
  onClearSlot,
  onToggleSauce,
  onToggleTopping,
  onAddPlacedTopping,
  onMovePlacedTopping,
  onRemovePlacedTopping,
  onAutoFillMix,
  onClearBox,
}) => {
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [isBoxDragOver, setIsBoxDragOver] = useState(false);

  const slotCount = slots.length;
  const filledCount = slots.filter(Boolean).length;
  const isCompactTakoyaki = config.slotShape === 'takoyaki' && slotCount >= 10;
  const hasSauceOrTopping = sauceIds.length > 0 || toppingIds.length > 0;

  const canonicalVariantKey = normalizeVariantKey(config.menu.id, variantId);
  const resolved = resolveBuilderAsset({
    menuId: config.menu.id,
    variantKey: canonicalVariantKey,
    sauces: sauceIds,
  });

  const showTopokkiOdeng =
    config.menu.id === 'topokki' &&
    (variantId === 'topo-odeng' || variantId === 'topo-moza');
  const showTopokkiMoza =
    config.menu.id === 'topokki' && variantId === 'topo-moza';

  const dishSauceIdsForOverlay =
    config.menu.id === 'corndog'
      ? []
      : config.menu.id === 'topokki'
        ? sauceIds.filter((id) => id !== 'gochujang')
        : sauceIds;

  const gridClass = (() => {
    if (config.slotShape === 'takoyaki') {
      if (slotCount <= 6) return 'grid-cols-3 gap-x-1 gap-y-0.5';
      if (slotCount <= 10) return 'grid-cols-5 gap-x-0.5 gap-y-1';
      return 'grid-cols-5 gap-x-0.5 gap-y-0.5';
    }
    if (config.slotShape === 'steamer') return 'grid-cols-2 gap-x-4 gap-y-2.5 max-w-[215px] mx-auto';
    if (config.slotShape === 'fish') return 'grid-cols-2 gap-4 max-w-[215px] mx-auto';
    return 'grid-cols-1';
  })();

  const handleBoxDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setIsBoxDragOver(true);
  };

  const handleBoxDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsBoxDragOver(false);
    setHoveredSlot(null);
    const payload = parseDragPayload(e);
    if (!payload) return;
    if (payload.kind === 'sauce') {
      onToggleSauce(payload.tokenId, true);
    } else if (payload.kind === 'topping') {
      if (config.menu.id === 'takoyaki' && onAddPlacedTopping) {
        const rect = e.currentTarget.getBoundingClientRect();
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        const yPct = ((e.clientY - rect.top) / rect.height) * 100;
        onAddPlacedTopping(payload.tokenId, xPct, yPct);
      } else if (config.menu.id === 'topokki' && onAddPlacedTopping) {
        onAddPlacedTopping(payload.tokenId, 50, 48);
      } else {
        onToggleTopping(payload.tokenId, true);
      }
    } else if (payload.kind === 'filling' && config.supportsSlotFillings) {
      const emptyIdx = slots.findIndex((s) => s === null);
      onDropFillingOnSlot(emptyIdx >= 0 ? emptyIdx : 0, payload.tokenId);
    }
  };

  const handleSlotClick = (idx: number) => {
    if (config.supportsSlotFillings && slots[idx]) {
      onClearSlot(idx);
      return;
    }
    if (selectedBrush?.kind === 'filling' && config.supportsSlotFillings) {
      onDropFillingOnSlot(idx, selectedBrush.tokenId);
      onClearBrush?.();
      return;
    }
    if (selectedBrush?.kind === 'sauce') {
      onToggleSauce(selectedBrush.tokenId, true);
      onClearBrush?.();
      return;
    }
    if (selectedBrush?.kind === 'topping') {
      onToggleTopping(selectedBrush.tokenId, true);
      onClearBrush?.();
    }
  };

  const activeSauces = config.sauces.filter((s) => sauceIds.includes(s.id));
  const activeToppings = config.toppings.filter((t) => toppingIds.includes(t.id));

  return (
    <div className="flex h-[435px] min-w-0 flex-1 flex-col justify-between rounded-2xl bg-[#161412] p-2.5 text-[#FFFDF9] shadow-2xl sm:h-[460px] sm:rounded-3xl sm:p-4 lg:h-auto lg:min-h-0 lg:p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-1.5">
        <div className="min-w-0">
          <p className="truncate font-mono-receipt text-[9px] tracking-[0.14em] text-[#EAA221] uppercase sm:text-[10px] sm:tracking-[0.22em]">
            <span className="sm:hidden">{orderLabel}</span>
            <span className="hidden sm:inline">
              {config.packagingLabel} • {orderLabel}
            </span>
          </p>
          <h3 className="truncate font-display text-lg leading-tight tracking-wide text-[#FFFDF9] sm:text-xl lg:text-2xl">
            {config.menu.name}{' '}
            <span className="text-xs text-[#F7BE38] sm:text-sm lg:text-base">
              ({variantLabel})
            </span>
          </h3>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {config.supportsSlotFillings && (
            <button
              type="button"
              onClick={onAutoFillMix}
              title="Isi otomatis semua slot dengan varian rasa"
              className="flex items-center gap-1 rounded-full bg-[#EAA221]/20 px-2 py-1 text-[9.5px] font-bold text-[#F7BE38] transition hover:bg-[#EAA221] hover:text-[#161412] sm:px-2.5 sm:py-1.5 sm:text-[10px]"
            >
              <Sparkles className="h-3 w-3" />
              <span className="hidden sm:inline">Isi Mix</span>
              <span className="sm:hidden">Mix</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClearBox}
            title="Reset ke kondisi polos"
            className="flex items-center gap-1 rounded-full bg-white/10 p-1.5 text-[10px] font-semibold text-[#E9DEC9] transition hover:bg-[#C92A2A] hover:text-white sm:px-2.5"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Status Line */}
      <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] sm:mt-2 sm:text-[11px]">
        <span className="truncate font-mono-receipt text-[#E9DEC9]/75">
          {config.supportsSlotFillings ? (
            <>
              Slot:{' '}
              <strong className={filledCount === slotCount ? 'text-emerald-400' : 'text-[#F7BE38]'}>
                {filledCount}/{slotCount}
              </strong>
            </>
          ) : (
            <span className="text-[#F7BE38]">
              {!hasSauceOrTopping
                ? 'Polos'
                : `${activeSauces.length} saus • ${activeToppings.length} top`}
            </span>
          )}
        </span>
        <span className="hidden truncate font-mono-receipt text-[9.5px] text-[#E9DEC9]/50 sm:inline">
          {config.menu.id === 'bungeoppang'
            ? 'Klik/drag rasa ke Slot #1 & #2'
            : config.menu.id === 'dimsum'
              ? '4 slot dimsum + saus cocol terpisah'
              : config.supportsSlotFillings
                ? 'Klik/drag ke kertas cup'
                : config.menu.id === 'okonomiyaki'
                  ? 'Base → Saus → Katsuobushi → Nori'
                  : config.menu.id === 'topokki'
                    ? '1 Base + 1 Saus • Drag topping'
                    : config.menu.id === 'mac-n-cheese'
                      ? 'Base → Parsley → Chili Flakes'
                      : variantLabel}
        </span>
      </div>

      {/* REAL-PHOTO STAGE */}
      <div
        data-builder-stage="true"
        onDragOver={handleBoxDragOver}
        onDragLeave={() => setIsBoxDragOver(false)}
        onDrop={handleBoxDrop}
        className={`relative my-2 min-h-0 flex-1 overflow-hidden rounded-2xl border transition-all sm:my-2.5 ${
          isBoxDragOver
            ? 'border-[#F7BE38] ring-4 ring-[#F7BE38]/55'
            : 'border-white/15'
        }`}
      >
        {config.menu.id === 'okonomiyaki' ? (
          <OkonomiyakiStage
            variantId={variantId}
            sauceIds={sauceIds}
            toppingIds={toppingIds}
          />
        ) : config.menu.id === 'topokki' ? (
          <ToppokiStage
            variantId={variantId}
            sauceIds={sauceIds}
            toppingIds={toppingIds}
            placedToppings={placedToppings}
            onMovePlacedTopping={onMovePlacedTopping}
            onRemovePlacedTopping={onRemovePlacedTopping}
          />
        ) : config.menu.id === 'corndog' ? (
          <CornDogStage
            variantId={variantId}
            sauceIds={sauceIds}
            toppingIds={toppingIds}
          />
        ) : config.menu.id === 'mac-n-cheese' ? (
          <MacNCheeseStage variantId={variantId} toppingIds={toppingIds} />
        ) : config.menu.id === 'bungeoppang' ? (
          <BungeoppangStage
            slots={slots}
            selectedSlotIndex={selectedSlotIndex}
            hoveredSlot={hoveredSlot}
            onSetHoveredSlot={setHoveredSlot}
            onSetBoxDragOver={setIsBoxDragOver}
            onSelectSlot={onSelectSlot}
            onClearSlot={onClearSlot}
            onDropPayloadOnSlot={(idx, payload) => {
              if (payload.kind === 'filling') onDropFillingOnSlot(idx, payload.tokenId);
            }}
          />
        ) : config.menu.id === 'dimsum' ? (
          <DimsumStage
            slots={slots}
            sauceIds={sauceIds}
            selectedSlotIndex={selectedSlotIndex}
            hoveredSlot={hoveredSlot}
            onSetHoveredSlot={setHoveredSlot}
            onSetBoxDragOver={setIsBoxDragOver}
            onSelectSlot={onSelectSlot}
            onClearSlot={onClearSlot}
            onToggleSauce={onToggleSauce}
            onDropPayloadOnSlot={(idx, payload) => {
              if (payload.kind === 'filling') onDropFillingOnSlot(idx, payload.tokenId);
              else if (payload.kind === 'sauce') onToggleSauce(payload.tokenId, true);
            }}
          />
        ) : !config.supportsSlotFillings ? (
          <div className="relative flex h-full w-full items-center justify-center bg-[#EDE3D2] p-2">
            <div className="relative aspect-square h-full max-h-full w-auto max-w-full">
              <AnimatePresence mode="wait">
                <motion.img
                  key={resolved.src}
                  src={resolved.src}
                  alt={`${config.menu.name} ${variantLabel}`}
                  initial={{ opacity: 0.55 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.55 }}
                  transition={{ duration: 0.22 }}
                  draggable={false}
                  className="h-full w-full object-contain select-none"
                />
              </AnimatePresence>

              {config.menu.id === 'topokki' && (
                <>
                  {!showTopokkiOdeng && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[28%] left-[28%] h-[44%] w-[44%] rounded-full"
                      style={{
                        background:
                          sauceIds.includes('gochujang') || sauceIds.includes('saus-pedas')
                            ? 'radial-gradient(circle, rgba(168,24,18,0.88) 25%, transparent 72%)'
                            : 'radial-gradient(circle, rgba(226,210,182,0.82) 25%, transparent 72%)',
                      }}
                    />
                  )}
                  {showTopokkiOdeng && !showTopokkiMoza && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[38%] left-[38%] h-[24%] w-[24%] rounded-full"
                      style={{
                        background:
                          sauceIds.includes('gochujang') || sauceIds.includes('saus-pedas')
                            ? 'radial-gradient(circle, rgba(168,24,18,0.92) 30%, transparent 75%)'
                            : 'radial-gradient(circle, rgba(226,210,182,0.9) 30%, transparent 75%)',
                      }}
                    />
                  )}
                  {showTopokkiMoza && (
                    <img
                      src={BUILDER_MEDIA.badgeKeju}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-1/2 h-[28%] w-[28%] -translate-x-1/2 -translate-y-1/2 rounded-full object-cover opacity-90 shadow-sm"
                      style={{
                        maskImage: 'radial-gradient(circle, black 42%, transparent 74%)',
                        WebkitMaskImage: 'radial-gradient(circle, black 42%, transparent 74%)',
                      }}
                    />
                  )}
                </>
              )}

              <div className="pointer-events-none absolute inset-[22%] rounded-full">
                <RealDishGarnishLayer
                  sauceIds={dishSauceIdsForOverlay}
                  toppingIds={toppingIds}
                  variant="plate"
                />
              </div>
            </div>
          </div>
        ) : config.packaging === 'dimsum-steamer' ? (
          <div
            className="relative flex h-full w-full items-center justify-center overflow-hidden"
            style={{ backgroundColor: '#EAE0CE' }}
          >
            <img
              src={BUILDER_MEDIA.dimsumSteamerEmpty}
              alt="Klakat Bambu Dimsum"
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full scale-[1.06] object-cover select-none"
            />
            <div className="relative z-10 w-full p-12 sm:p-14">
              <div className={`grid items-end justify-items-center ${gridClass}`}>
                {slots.map((fillingToken, idx) => (
                  <motion.button
                    key={`dimsum-${slotCount}-${idx}`}
                    type="button"
                    onClick={() => handleSlotClick(idx)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setHoveredSlot(idx);
                      setIsBoxDragOver(true);
                    }}
                    onDragLeave={(e) => {
                      e.stopPropagation();
                      setHoveredSlot(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setHoveredSlot(null);
                      setIsBoxDragOver(false);
                      const payload = parseDragPayload(e);
                      if (!payload) return;
                      if (payload.kind === 'filling') onDropFillingOnSlot(idx, payload.tokenId);
                      else if (payload.kind === 'sauce') onToggleSauce(payload.tokenId, true);
                      else if (payload.kind === 'topping') onToggleTopping(payload.tokenId, true);
                    }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex min-h-[96px] w-full items-center justify-center rounded-xl transition ${
                      hoveredSlot === idx ? 'bg-[#FFF8DB]/65 ring-2 ring-[#C92A2A]' : ''
                    }`}
                  >
                    {fillingToken ? (
                      <RealDimsumPiece
                        filling={fillingToken}
                        sauceIds={sauceIds}
                        toppingIds={toppingIds}
                      />
                    ) : (
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-[#C7B399] bg-[#FFFDF8]/90 font-mono-receipt text-[9px] font-bold text-[#7A562F]">
                        Pilih
                      </span>
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        ) : config.slotShape === 'takoyaki' ? (
          <TakoyakiBoxStage
            slots={slots}
            sauceIds={sauceIds}
            toppingIds={toppingIds}
            placedToppings={placedToppings}
            selectedSlotIndex={selectedSlotIndex}
            hoveredSlot={hoveredSlot}
            onSetHoveredSlot={setHoveredSlot}
            onSelectSlot={onSelectSlot}
            onMovePlacedTopping={onMovePlacedTopping}
            onRemovePlacedTopping={onRemovePlacedTopping}
            onSetBoxDragOver={setIsBoxDragOver}
            onSlotClick={handleSlotClick}
            onDropPayloadOnSlot={(idx, payload) => {
              if (payload.kind === 'filling') onDropFillingOnSlot(idx, payload.tokenId);
              else if (payload.kind === 'sauce') onToggleSauce(payload.tokenId, true);
              else if (payload.kind === 'topping') onToggleTopping(payload.tokenId, true);
            }}
          />
        ) : (
          <div className="relative h-full w-full overflow-hidden bg-[#E5D2B5]">
            <img
              src={BUILDER_MEDIA.kraftBoxOpen}
              alt="Kraft Box Terbuka"
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
              style={{ objectPosition: '50% 50%' }}
            />
            <div className="absolute inset-x-[17%] top-[49%] bottom-[13%] z-10 flex items-center justify-center p-1">
              <div className={`grid w-full items-end justify-items-center ${gridClass}`}>
                {slots.map((fillingToken, idx) => (
                  <motion.button
                    key={`${config.menu.id}-${slotCount}-${idx}`}
                    type="button"
                    onClick={() => handleSlotClick(idx)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setHoveredSlot(idx);
                      setIsBoxDragOver(true);
                    }}
                    onDragLeave={(e) => {
                      e.stopPropagation();
                      setHoveredSlot(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setHoveredSlot(null);
                      setIsBoxDragOver(false);
                      const payload = parseDragPayload(e);
                      if (!payload) return;
                      if (payload.kind === 'filling') onDropFillingOnSlot(idx, payload.tokenId);
                      else if (payload.kind === 'sauce') onToggleSauce(payload.tokenId, true);
                      else if (payload.kind === 'topping') onToggleTopping(payload.tokenId, true);
                    }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex w-full items-center justify-center rounded-xl transition ${
                      isCompactTakoyaki
                        ? 'min-h-[58px] py-0.5'
                        : config.slotShape === 'takoyaki'
                          ? 'min-h-[82px] py-0.5'
                          : 'min-h-[124px] py-1'
                    } ${hoveredSlot === idx ? 'bg-[#FFF8DB]/60 ring-2 ring-[#C92A2A]' : ''}`}
                  >
                    {fillingToken ? (
                      <RealBungeoppangPiece filling={fillingToken} />
                    ) : (
                      <span
                        className={`flex flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D3C3AB] bg-[#FFFDF8]/92 font-mono-receipt font-bold text-[#7A562F] shadow-sm ${
                          isCompactTakoyaki ? 'h-9 w-9 text-[7.5px]' : 'h-12 w-12 text-[8.5px]'
                        }`}
                      >
                        <span>Pilih</span>
                        {!isCompactTakoyaki && <span className="text-[7px] opacity-65">#{idx + 1}</span>}
                      </span>
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        )}

        {isBoxDragOver && (
          <div className="pointer-events-none absolute inset-x-4 bottom-3 z-30 flex items-center justify-center gap-1.5 rounded-full bg-[#161412]/90 px-3 py-1 text-[10px] font-bold text-[#F7BE38] shadow-lg">
            <Droplets className="h-3 w-3" />
            Lepaskan di sini untuk menambahkan!
          </div>
        )}
      </div>

      {/* External Chips */}
      <div className="space-y-1.5 border-t border-white/10 pt-2.5">
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-0.5 text-[10px] font-bold tracking-wider text-[#E9DEC9]/60 uppercase">
            Saus:
          </span>
          {activeSauces.length === 0 ? (
            <span className="text-[10px] text-[#E9DEC9]/45 italic">
              {config.sauces.length === 0 ? 'Tanpa saus' : 'Polos (belum dipilih)'}
            </span>
          ) : (
            activeSauces.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onToggleSauce(s.id)}
                className="inline-flex items-center gap-1 rounded-full bg-[#C92A2A]/90 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-[#C92A2A]"
              >
                {s.shortLabel}
                <X className="h-2.5 w-2.5" />
              </button>
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-0.5 text-[10px] font-bold tracking-wider text-[#E9DEC9]/60 uppercase">
            Topping:
          </span>
          {activeToppings.length === 0 ? (
            <span className="text-[10px] text-[#E9DEC9]/45 italic">
              {config.toppings.length === 0 ? 'Tanpa topping' : 'Polos (belum dipilih)'}
            </span>
          ) : (
            activeToppings.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onToggleTopping(t.id)}
                className="inline-flex items-center gap-1 rounded-full bg-[#EAA221] px-2 py-0.5 text-[10px] font-bold text-[#161412] hover:bg-[#F7BE38]"
              >
                {t.shortLabel}
                <X className="h-2.5 w-2.5" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};