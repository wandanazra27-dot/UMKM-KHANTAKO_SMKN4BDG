import React, { useRef, useState } from 'react';
import { Check, GripHorizontal, Hand, Info, Plus } from 'lucide-react';
import type { BuilderToken, MenuBoxConfig } from './builderConfig';
import { BuilderTokenBadge } from './BuilderAssets';
import type { DragPayload } from './BoxCanvas';
import {
  MAC_N_CHEESE_V1_ASSETS,
  OKONOMIYAKI_V1_ASSETS,
  getToppokiBowlAsset,
  normalizeVariantKey,
} from '../../data/realisticMenuAssets';
import { formatK } from '../../data/menuData';

interface DraggablePaletteProps {
  config: MenuBoxConfig;
  variantId?: string;
  variantLabel: string;
  sauceIds: string[];
  toppingIds: string[];
  selectedSlotIndex?: number | null;
  slotCount?: number;
  selectedBrush: DragPayload | null;
  onSelectBrush: (brush: DragPayload | null) => void;
  onSelectVariant?: (variantId: string) => void;
  onQuickPlaceFilling: (tokenId: string) => void;
  onToggleSauce: (sauceId: string, forceAdd?: boolean) => void;
  onToggleTopping: (toppingId: string, forceAdd?: boolean) => void;
  onDropFillingOnSlot?: (slotIndex: number, tokenId: string) => void;
  onAddPlacedTopping?: (toppingId: string, x?: number, y?: number) => void;
}

function setDragData(e: React.DragEvent, payload: DragPayload) {
  const serialized = JSON.stringify(payload);
  e.dataTransfer.setData('application/x-khantako-token', serialized);
  e.dataTransfer.setData('text/plain', serialized);
  e.dataTransfer.effectAllowed = 'copy';
}

interface TokenCardProps {
  token: BuilderToken;
  active?: boolean;
  brushSelected?: boolean;
  helperText: string;
  onClick: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onPointerDown?: (e: React.PointerEvent) => void;
}

const DraggableTokenCard: React.FC<TokenCardProps> = ({
  token,
  active = false,
  brushSelected = false,
  helperText,
  onClick,
  onDragStart,
  onPointerDown,
}) => (
  <div
    draggable
    onDragStart={onDragStart}
    onPointerDown={onPointerDown}
    onClick={onClick}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick();
      }
    }}
    style={{ touchAction: 'none' }}
    className={`group relative flex min-w-[92px] shrink-0 cursor-grab flex-col items-center rounded-2xl border-2 p-2.5 text-center transition select-none active:cursor-grabbing active:scale-95 sm:min-w-0 sm:shrink ${
      brushSelected
        ? 'border-[#C92A2A] bg-[#FFF2F2] shadow-md ring-2 ring-[#C92A2A]/25'
        : active
          ? 'border-[#EAA221] bg-[#FFF8E6] shadow-sm'
          : 'border-[#161412]/10 bg-[#FFFDF9] hover:border-[#EAA221] hover:shadow-md'
    }`}
  >
    <span className="absolute top-1.5 right-1.5 text-[#161412]/30 group-hover:text-[#C92A2A]">
      {active ? (
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white">
          <Check className="h-2.5 w-2.5" />
        </span>
      ) : (
        <GripHorizontal className="h-3.5 w-3.5" />
      )}
    </span>

    <BuilderTokenBadge
      token={token}
      size={56}
      className="transition-transform duration-200 group-hover:scale-110"
    />

    <span className="mt-1.5 text-[11px] leading-tight font-extrabold text-[#161412]">
      {token.label}
    </span>
    <span className="mt-0.5 text-[9px] font-medium text-[#161412]/55">{helperText}</span>
  </div>
);

export const DraggablePalette: React.FC<DraggablePaletteProps> = ({
  config,
  variantId,
  variantLabel,
  sauceIds,
  toppingIds,
  selectedSlotIndex = null,
  slotCount = 0,
  selectedBrush,
  onSelectBrush,
  onSelectVariant,
  onQuickPlaceFilling,
  onToggleSauce,
  onToggleTopping,
  onDropFillingOnSlot,
  onAddPlacedTopping,
}) => {
  const showFillings = config.supportsSlotFillings && config.fillings.length > 0;
  const isOkonomiyaki = config.menu.id === 'okonomiyaki';
  const isToppoki = config.menu.id === 'topokki';
  const isMacNCheese = config.menu.id === 'mac-n-cheese';
  let stepNum = 1;

  const [pointerDrag, setPointerDrag] = useState<{
    payload: DragPayload;
    token: BuilderToken;
    x: number;
    y: number;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const handleTokenPointerDown = (
    e: React.PointerEvent,
    payload: DragPayload,
    token: BuilderToken
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const startX = e.clientX;
    const startY = e.clientY;
    let isDragging = false;

    const handleMove = (moveEv: PointerEvent) => {
      const dx = moveEv.clientX - startX;
      const dy = moveEv.clientY - startY;
      if (!isDragging && Math.hypot(dx, dy) > 6) {
        isDragging = true;
        suppressClickRef.current = true;
      }
      if (isDragging) {
        setPointerDrag({
          payload,
          token,
          x: moveEv.clientX,
          y: moveEv.clientY,
        });
      }
    };

    const handleUp = (upEv: PointerEvent) => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);

      if (isDragging) {
        setPointerDrag(null);
        const target = document.elementFromPoint(upEv.clientX, upEv.clientY);
        const slotEl = target?.closest('[data-slot-index]') as HTMLElement | null;
        const stageEl = target?.closest('[data-builder-stage="true"]') as HTMLElement | null;

        if (payload.kind === 'filling' && slotEl && onDropFillingOnSlot) {
          const idx = Number(slotEl.dataset.slotIndex);
          if (!Number.isNaN(idx)) {
            onDropFillingOnSlot(idx, payload.tokenId);
          }
        } else if (stageEl) {
          const rect = stageEl.getBoundingClientRect();
          const xPct = ((upEv.clientX - rect.left) / rect.width) * 100;
          const yPct = ((upEv.clientY - rect.top) / rect.height) * 100;

          if (payload.kind === 'sauce') {
            onToggleSauce(payload.tokenId, true);
          } else if (payload.kind === 'topping') {
            if (config.menu.id === 'takoyaki' && onAddPlacedTopping) {
              onAddPlacedTopping(payload.tokenId, xPct, yPct);
            } else {
              onToggleTopping(payload.tokenId, true);
            }
          } else if (payload.kind === 'filling' && onQuickPlaceFilling) {
            onQuickPlaceFilling(payload.tokenId);
          }
        }

        setTimeout(() => {
          suppressClickRef.current = false;
        }, 50);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  return (
    <div className="flex h-full min-h-0 flex-col rounded-3xl bg-[#FFFDF9]/85 p-4 shadow-sm ring-1 ring-[#161412]/10">
      {/* Header */}
      <div className="border-b border-[#161412]/10 pb-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-receipt text-[11px] font-bold tracking-widest text-[#161412]/75 uppercase">
            RACIK {config.menu.name}
          </span>
          {selectedBrush && (
            <button
              type="button"
              onClick={() => onSelectBrush(null)}
              className="rounded-full bg-[#C92A2A]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#C92A2A] hover:bg-[#C92A2A] hover:text-white"
            >
              Reset Tap
            </button>
          )}
        </div>
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#161412]/65">
          <Hand className="h-3.5 w-3.5 shrink-0 text-[#C92A2A]" />
          <span>
            Makanan mulai <strong>polos</strong>. Drag atau klik item untuk menambahkan ke{' '}
            <strong>{config.packagingLabel}</strong>!
          </span>
        </p>
      </div>

      {/* Scrollable Palette Body */}
      <div className="menu-scroll mt-3 flex-1 space-y-5 overflow-y-auto pr-1">
        {/* Single source of truth notice for single-portion priced-variant menus */}
        {!showFillings && !isOkonomiyaki && !isToppoki && !isMacNCheese && (
          <div className="flex items-start gap-2 rounded-2xl border border-[#161412]/10 bg-[#F6EFE2] p-3 text-[11px] text-[#161412]/80">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C92A2A]" />
            <p>
              Varian aktif: <strong>{variantLabel}</strong>. Harga &amp; varian utama diatur
              eksklusif dari bar <strong>Ukuran Box / Porsi</strong> di atas agar tidak bentrok.
            </p>
          </div>
        )}

        {/* 0C. MAC N CHEESE BASE SELECTOR (2 black ceramic bowls synced with activeVariant) */}
        {isMacNCheese && (
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#161412] uppercase">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C92A2A] text-[10px] text-white">
                  {stepNum++}
                </span>
                Pilih Base Mac n Cheese
              </h4>
              <span className="text-[10px] font-semibold text-[#161412]/50">
                Ganti base kapan saja
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0">
              {config.menu.variants.map((variant) => {
                const isSelected = variant.id === variantId;
                const vKey = normalizeVariantKey('mac-n-cheese', variant.id) as
                  | 'plain'
                  | 'mozzarella';
                const imgSrc =
                  MAC_N_CHEESE_V1_ASSETS.base[vKey] ?? MAC_N_CHEESE_V1_ASSETS.base.plain;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => onSelectVariant?.(variant.id)}
                    className={`group relative flex min-w-[132px] shrink-0 flex-col items-center rounded-2xl border-2 p-2.5 text-center transition sm:min-w-0 sm:shrink ${
                      isSelected
                        ? 'border-[#C92A2A] bg-[#FFF2F2] shadow-md ring-2 ring-[#C92A2A]/20'
                        : 'border-[#161412]/10 bg-[#FFFDF9] hover:border-[#EAA221] hover:shadow-sm'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#C92A2A] text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                    <img
                      src={imgSrc}
                      alt={variant.label}
                      draggable={false}
                      className="h-14 w-auto object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.28)] transition-transform duration-200 group-hover:scale-105"
                    />
                    <span className="mt-1.5 text-[11px] leading-tight font-extrabold text-[#161412]">
                      {vKey === 'mozzarella' ? 'Mozarella' : 'Original'}
                    </span>
                    <span className="mt-0.5 font-mono-receipt text-[9.5px] font-bold text-[#C92A2A]">
                      {formatK(variant.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 0B. TOPPOKI BASE SELECTOR (3 full ceramic bowls synced with activeVariant & active sauce) */}
        {isToppoki && (
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#161412] uppercase">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C92A2A] text-[10px] text-white">
                  {stepNum++}
                </span>
                Pilih Base Toppoki
              </h4>
              <span className="text-[10px] font-semibold text-[#161412]/50">
                3 pilihan mangkuk
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 lg:grid-cols-1 xl:grid-cols-3">
              {config.menu.variants.map((variant) => {
                const isSelected = variant.id === variantId;
                const imgSrc = getToppokiBowlAsset(variant.id, sauceIds);
                const shortName =
                  variant.id === 'topo-moza'
                    ? 'Odeng + Moza'
                    : variant.id === 'topo-odeng'
                      ? 'Extra Odeng'
                      : 'Original';
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => onSelectVariant?.(variant.id)}
                    className={`group relative flex min-w-[116px] shrink-0 flex-col items-center rounded-2xl border-2 p-2 text-center transition sm:min-w-0 sm:shrink ${
                      isSelected
                        ? 'border-[#C92A2A] bg-[#FFF2F2] shadow-md ring-2 ring-[#C92A2A]/20'
                        : 'border-[#161412]/10 bg-[#FFFDF9] hover:border-[#EAA221] hover:shadow-sm'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#C92A2A] text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                    <img
                      src={imgSrc}
                      alt={variant.label}
                      draggable={false}
                      className="h-12 w-auto object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.28)] transition-transform duration-200 group-hover:scale-105"
                    />
                    <span className="mt-1 text-[10.5px] leading-tight font-extrabold text-[#161412]">
                      {shortName}
                    </span>
                    <span className="mt-0.5 font-mono-receipt text-[9px] font-bold text-[#C92A2A]">
                      {formatK(variant.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 0. OKONOMIYAKI BASE SELECTOR (Synced directly with activeVariant state) */}
        {isOkonomiyaki && (
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#161412] uppercase">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C92A2A] text-[10px] text-white">
                  {stepNum++}
                </span>
                Pilih Base Food
              </h4>
              <span className="text-[10px] font-semibold text-[#161412]/50">
                Ganti base kapan saja
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0">
              {config.menu.variants.map((variant) => {
                const isSelected = variant.id === variantId;
                const vKey = normalizeVariantKey('okonomiyaki', variant.id) as
                  | 'original'
                  | 'mozzarella';
                const imgSrc =
                  OKONOMIYAKI_V1_ASSETS.base[vKey] ?? OKONOMIYAKI_V1_ASSETS.base.original;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => onSelectVariant?.(variant.id)}
                    className={`group relative flex min-w-[132px] shrink-0 flex-col items-center rounded-2xl border-2 p-2.5 text-center transition sm:min-w-0 sm:shrink ${
                      isSelected
                        ? 'border-[#C92A2A] bg-[#FFF2F2] shadow-md ring-2 ring-[#C92A2A]/20'
                        : 'border-[#161412]/10 bg-[#FFFDF9] hover:border-[#EAA221] hover:shadow-sm'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#C92A2A] text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                    <img
                      src={imgSrc}
                      alt={variant.label}
                      draggable={false}
                      className="h-14 w-auto object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.28)] transition-transform duration-200 group-hover:scale-105"
                    />
                    <span className="mt-1.5 text-[11px] leading-tight font-extrabold text-[#161412]">
                      {vKey === 'mozzarella' ? 'Mozzarella' : 'Original'}
                    </span>
                    <span className="mt-0.5 font-mono-receipt text-[9.5px] font-bold text-[#C92A2A]">
                      {formatK(variant.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 1. FILLINGS / SLOT FLAVORS (ONLY for multi-slot customizable menus!) */}
        {showFillings && (
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#161412] uppercase">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C92A2A] text-[10px] text-white">
                  {stepNum++}
                </span>
                Isian {config.menu.id === 'takoyaki' ? 'Takoyaki' : 'Slot'}
              </h4>
              {(config.menu.id === 'takoyaki' ||
                config.menu.id === 'bungeoppang' ||
                config.menu.id === 'dimsum') &&
              selectedSlotIndex !== null ? (
                <span className="rounded-full bg-[#161412] px-2.5 py-0.5 font-mono-receipt text-[10px] font-bold text-[#F7BE38]">
                  {config.menu.id === 'takoyaki' ? 'Bola' : 'Slot'} #{selectedSlotIndex + 1}/
                  {slotCount || (config.menu.id === 'bungeoppang' ? 2 : config.menu.id === 'dimsum' ? 4 : 6)} dipilih
                </span>
              ) : (
                <span className="text-[10px] font-semibold text-[#161412]/50">
                  Pilih bola / drag
                </span>
              )}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 lg:grid-cols-2">
              {config.fillings.map((token) => {
                const isSelected =
                  selectedBrush?.kind === 'filling' && selectedBrush.tokenId === token.id;
                const payload: DragPayload = { kind: 'filling', tokenId: token.id };
                return (
                  <DraggableTokenCard
                    key={token.id}
                    token={token}
                    brushSelected={isSelected}
                    helperText="Drag / Tap isi"
                    onDragStart={(e) => {
                      setDragData(e, payload);
                      onSelectBrush(payload);
                    }}
                    onPointerDown={(e) => handleTokenPointerDown(e, payload, token)}
                    onClick={() => {
                      if (suppressClickRef.current) return;
                      onSelectBrush(payload);
                      onQuickPlaceFilling(token.id);
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* 2. SAUCES (Zero pre-applied — Toppoki uses strict single-select 3-state mode) */}
        {config.sauces.length > 0 && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#161412] uppercase">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#161412] text-[10px] text-[#F7BE38]">
                  {stepNum++}
                </span>
                {isToppoki
                  ? 'Pilih 1 Saus'
                  : config.menu.id === 'dimsum'
                    ? 'Saus Cocol (Terpisah)'
                    : 'Siram Saus'}
              </h4>
              <span className="text-[10px] font-semibold text-[#161412]/50">
                {isToppoki
                  ? 'Wajib pilih 1'
                  : config.menu.id === 'dimsum'
                    ? 'Bisa pilih >1'
                    : 'Opsional • Gratis'}
              </span>
            </div>
            {isToppoki ? (
              <div className="space-y-1.5">
                {config.sauces
                  .map((token) => ({
                    id: token.id,
                    label: token.label,
                    desc:
                      token.id === 'gochujang'
                        ? 'Pedas-manis pekat khas Seoul'
                        : 'Keju gurih lembut & creamy',
                    swatch: token.accentColor,
                    ring: token.ringColor,
                    active: sauceIds.includes(token.id),
                    onClick: () => onToggleSauce(token.id, true),
                  }))
                  .map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={opt.onClick}
                    className={`flex w-full items-center gap-2.5 rounded-2xl border-2 px-3 py-2 text-left transition ${
                      opt.active
                        ? 'border-[#C92A2A] bg-[#FFF2F2] shadow-sm ring-1 ring-[#C92A2A]/20'
                        : 'border-[#161412]/10 bg-[#FFFDF9] hover:border-[#EAA221]'
                    }`}
                  >
                    <span
                      style={{
                        backgroundColor: opt.swatch,
                        borderColor: opt.ring,
                      }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 shadow-inner"
                    >
                      {opt.active && <Check className="h-3.5 w-3.5 text-white drop-shadow" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-extrabold text-[#161412]">
                        {opt.label}
                      </p>
                      <p className="truncate text-[9.5px] text-[#161412]/55">{opt.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex gap-2 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0">
                {config.sauces.map((token) => {
                  const isActive = sauceIds.includes(token.id);
                  const payload: DragPayload = { kind: 'sauce', tokenId: token.id };
                  return (
                    <DraggableTokenCard
                      key={token.id}
                      token={token}
                      active={isActive}
                      helperText={isActive ? 'Terpasang ✓' : 'Drag / Tap saus'}
                      onDragStart={(e) => setDragData(e, payload)}
                      onPointerDown={(e) => handleTokenPointerDown(e, payload, token)}
                      onClick={() => {
                        if (suppressClickRef.current) return;
                        onToggleSauce(token.id);
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 3. TOPPINGS */}
        {config.toppings.length > 0 && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#161412] uppercase">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#EAA221] text-[10px] text-[#161412]">
                  {stepNum++}
                </span>
                Tabur Topping
              </h4>
              <span className="text-[10px] font-semibold text-[#161412]/50">
                {isOkonomiyaki
                  ? 'Katsu → Nori'
                  : isToppoki
                    ? 'Opsional • Di dalam mangkuk'
                    : isMacNCheese
                      ? 'Parsley → Chili'
                      : 'Opsional • Gratis'}
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0">
              {config.toppings.map((token) => {
                const isActive = toppingIds.includes(token.id);
                const payload: DragPayload = { kind: 'topping', tokenId: token.id };
                return (
                  <DraggableTokenCard
                    key={token.id}
                    token={token}
                    active={isActive}
                    helperText={isActive ? 'Terpasang ✓' : 'Drag / Tap tabur'}
                    onDragStart={(e) => setDragData(e, payload)}
                    onPointerDown={(e) => handleTokenPointerDown(e, payload, token)}
                    onClick={() => {
                      if (suppressClickRef.current) return;
                      onToggleTopping(token.id);
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {config.sauces.length === 0 && config.toppings.length === 0 && (
          <div className="rounded-2xl bg-[#F6EFE2] p-3 text-center text-xs text-[#161412]/70">
            Menu <strong>{config.menu.name}</strong> disajikan hangat tanpa saus — drag atau klik
            isian <strong>Coklat</strong>, <strong>Keju</strong>, atau <strong>Redbean</strong> ke
            2 slot di atas <strong>plate keramik hitam matte</strong>!
          </div>
        )}

        <div className="flex items-start gap-2 rounded-2xl border border-dashed border-[#EAA221]/60 bg-[#FFF9EB] p-3 text-[11px] text-[#161412]/75">
          <Plus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C92A2A]" />
          <p>
            Setelah selesai dirakit, klik <strong>Selesai / Simpan</strong> untuk masuk ke Struk
            Jajan Live, lalu klik <strong>Tambah Pesanan Baru</strong> untuk box berikutnya.
          </p>
        </div>
      </div>

      {/* Floating Pointer Drag Preview */}
      {pointerDrag && (
        <div
          style={{
            left: pointerDrag.x,
            top: pointerDrag.y,
            transform: 'translate(-50%, -50%) scale(1.08)',
          }}
          className="pointer-events-none fixed z-50 flex flex-col items-center rounded-2xl border-2 border-[#C92A2A] bg-[#FFFDF9]/95 p-2 shadow-2xl"
        >
          <BuilderTokenBadge token={pointerDrag.token} size={50} />
          <span className="mt-1 text-[10px] font-extrabold text-[#161412]">
            {pointerDrag.token.shortLabel}
          </span>
        </div>
      )}
    </div>
  );
};
