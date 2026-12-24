import React from 'react';
import { Check, GripHorizontal, Hand, Info, Plus } from 'lucide-react';
import type { BuilderToken, MenuBoxConfig } from './builderConfig';
import { BuilderTokenBadge } from './BuilderAssets';
import type { DragPayload } from './BoxCanvas';

interface DraggablePaletteProps {
  config: MenuBoxConfig;
  variantLabel: string;
  sauceIds: string[];
  toppingIds: string[];
  selectedBrush: DragPayload | null;
  onSelectBrush: (brush: DragPayload | null) => void;
  onQuickPlaceFilling: (tokenId: string) => void;
  onToggleSauce: (sauceId: string) => void;
  onToggleTopping: (toppingId: string) => void;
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
}

const DraggableTokenCard: React.FC<TokenCardProps> = ({
  token,
  active = false,
  brushSelected = false,
  helperText,
  onClick,
  onDragStart,
}) => (
  <div
    draggable
    onDragStart={onDragStart}
    onClick={onClick}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick();
      }
    }}
    className={`group relative flex cursor-grab flex-col items-center rounded-2xl border-2 p-2.5 text-center transition select-none active:cursor-grabbing active:scale-95 ${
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
  variantLabel,
  sauceIds,
  toppingIds,
  selectedBrush,
  onSelectBrush,
  onQuickPlaceFilling,
  onToggleSauce,
  onToggleTopping,
}) => {
  const showFillings = config.supportsSlotFillings && config.fillings.length > 0;
  let stepNum = 1;

  return (
    <div className="flex flex-col rounded-3xl bg-[#FFFDF9]/85 p-4 shadow-sm ring-1 ring-[#161412]/10 lg:h-[670px]">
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
        {!showFillings && (
          <div className="flex items-start gap-2 rounded-2xl border border-[#161412]/10 bg-[#F6EFE2] p-3 text-[11px] text-[#161412]/80">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C92A2A]" />
            <p>
              Varian aktif: <strong>{variantLabel}</strong>. Harga &amp; varian utama diatur
              eksklusif dari bar <strong>Ukuran Box / Porsi</strong> di atas agar tidak bentrok.
            </p>
          </div>
        )}

        {/* 1. FILLINGS / SLOT FLAVORS (ONLY for multi-slot customizable menus!) */}
        {showFillings && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#161412] uppercase">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C92A2A] text-[10px] text-white">
                  {stepNum++}
                </span>
                Pilih / Drag Isian Slot
              </h4>
              <span className="text-[10px] font-semibold text-[#161412]/50">Ke slot box</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
              {config.fillings.map((token) => {
                const isSelected =
                  selectedBrush?.kind === 'filling' && selectedBrush.tokenId === token.id;
                return (
                  <DraggableTokenCard
                    key={token.id}
                    token={token}
                    brushSelected={isSelected}
                    helperText="Drag / Tap isi"
                    onDragStart={(e) => {
                      const payload: DragPayload = { kind: 'filling', tokenId: token.id };
                      setDragData(e, payload);
                      onSelectBrush(payload);
                    }}
                    onClick={() => {
                      onSelectBrush({ kind: 'filling', tokenId: token.id });
                      onQuickPlaceFilling(token.id);
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* 2. SAUCES (Zero pre-applied — only rendered when active!) */}
        {config.sauces.length > 0 && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#161412] uppercase">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#161412] text-[10px] text-[#F7BE38]">
                  {stepNum++}
                </span>
                Siram Saus
              </h4>
              <span className="text-[10px] font-semibold text-[#161412]/50">Opsional • Gratis</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {config.sauces.map((token) => {
                const isActive = sauceIds.includes(token.id);
                return (
                  <DraggableTokenCard
                    key={token.id}
                    token={token}
                    active={isActive}
                    helperText={isActive ? 'Terpasang ✓' : 'Drag / Tap saus'}
                    onDragStart={(e) => setDragData(e, { kind: 'sauce', tokenId: token.id })}
                    onClick={() => onToggleSauce(token.id)}
                  />
                );
              })}
            </div>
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
              <span className="text-[10px] font-semibold text-[#161412]/50">Opsional • Gratis</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {config.toppings.map((token) => {
                const isActive = toppingIds.includes(token.id);
                return (
                  <DraggableTokenCard
                    key={token.id}
                    token={token}
                    active={isActive}
                    helperText={isActive ? 'Terpasang ✓' : 'Drag / Tap tabur'}
                    onDragStart={(e) => setDragData(e, { kind: 'topping', tokenId: token.id })}
                    onClick={() => onToggleTopping(token.id)}
                  />
                );
              })}
            </div>
          </div>
        )}

        {config.sauces.length === 0 && config.toppings.length === 0 && (
          <div className="rounded-2xl bg-[#F6EFE2] p-3 text-center text-xs text-[#161412]/70">
            Menu <strong>{config.menu.name}</strong> disajikan hangat tanpa saus — drag isian{' '}
            <strong>Coklat</strong>, <strong>Keju</strong>, atau <strong>Redbean</strong> ke 2
            slot kue ikan!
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
    </div>
  );
};
