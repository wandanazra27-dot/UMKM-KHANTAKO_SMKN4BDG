import React, { useState } from 'react';
import { Check, Droplets, Layers, Sparkles, UtensilsCrossed } from 'lucide-react';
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

type RailTabId = 'base' | 'isi' | 'saus' | 'top';

interface MobileSideRailProps {
  config: MenuBoxConfig;
  variantId: string;
  sauceIds: string[];
  toppingIds: string[];
  selectedSlotIndex: number | null;
  slotCount: number;
  selectedBrush: DragPayload | null;
  onSelectBrush: (brush: DragPayload | null) => void;
  onSelectVariant: (variantId: string) => void;
  onQuickPlaceFilling: (tokenId: string) => void;
  onToggleSauce: (sauceId: string, forceAdd?: boolean) => void;
  onToggleTopping: (toppingId: string, forceAdd?: boolean) => void;
}

export const MobileSideRail: React.FC<MobileSideRailProps> = ({
  config,
  variantId,
  sauceIds,
  toppingIds,
  selectedSlotIndex,
  slotCount,
  selectedBrush,
  onSelectBrush,
  onSelectVariant,
  onQuickPlaceFilling,
  onToggleSauce,
  onToggleTopping,
}) => {
  const isOkonomiyaki = config.menu.id === 'okonomiyaki';
  const isToppoki = config.menu.id === 'topokki';
  const isMacNCheese = config.menu.id === 'mac-n-cheese';
  const showBase = isOkonomiyaki || isToppoki || isMacNCheese;
  const showFillings = config.supportsSlotFillings && config.fillings.length > 0;
  const showSauces = config.sauces.length > 0;
  const showToppings = config.toppings.length > 0;

  const tabs: { id: RailTabId; label: string; icon: typeof Layers; badge?: number }[] = [];
  if (showBase) tabs.push({ id: 'base', label: 'Base', icon: UtensilsCrossed });
  if (showFillings) tabs.push({ id: 'isi', label: 'Isi', icon: Layers });
  if (showSauces)
    tabs.push({
      id: 'saus',
      label: 'Saus',
      icon: Droplets,
      badge: sauceIds.length > 0 ? sauceIds.length : undefined,
    });
  if (showToppings)
    tabs.push({
      id: 'top',
      label: 'Top',
      icon: Sparkles,
      badge: toppingIds.length > 0 ? toppingIds.length : undefined,
    });

  const [preferredTab, setPreferredTab] = useState<RailTabId>('isi');
  const activeTab: RailTabId = tabs.some((t) => t.id === preferredTab)
    ? preferredTab
    : (tabs[0]?.id ?? 'isi');

  const getBaseImage = (vId: string): string => {
    if (isOkonomiyaki) {
      const k = normalizeVariantKey('okonomiyaki', vId) as 'original' | 'mozzarella';
      return OKONOMIYAKI_V1_ASSETS.base[k] ?? OKONOMIYAKI_V1_ASSETS.base.original;
    }
    if (isToppoki) {
      return getToppokiBowlAsset(vId, sauceIds);
    }
    const k = normalizeVariantKey('mac-n-cheese', vId) as 'plain' | 'mozzarella';
    return MAC_N_CHEESE_V1_ASSETS.base[k] ?? MAC_N_CHEESE_V1_ASSETS.base.plain;
  };

  const getBaseShortName = (vId: string, fallback: string): string => {
    if (isToppoki) {
      if (vId === 'topo-moza') return 'Odeng+Moza';
      if (vId === 'topo-odeng') return 'Ex. Odeng';
      return 'Original';
    }
    const lower = fallback.toLowerCase();
    if (lower.includes('moza') || lower.includes('mozza')) return 'Mozarella';
    return 'Original';
  };

  const renderTokenButton = (
    token: BuilderToken,
    opts: {
      active?: boolean;
      selected?: boolean;
      onClick: () => void;
    }
  ) => (
    <button
      key={token.id}
      type="button"
      onClick={opts.onClick}
      className={`relative flex w-full flex-col items-center rounded-xl border-2 px-1 py-1.5 text-center transition active:scale-95 sm:py-2 ${
        opts.selected
          ? 'border-[#C92A2A] bg-[#FFF2F2] shadow-sm ring-1 ring-[#C92A2A]/25'
          : opts.active
            ? 'border-[#EAA221] bg-[#FFF8E6] shadow-sm'
            : 'border-[#161412]/10 bg-[#FFFDF9] hover:border-[#EAA221]'
      }`}
    >
      {opts.active && (
        <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xs">
          <Check className="h-2 w-2" strokeWidth={3} />
        </span>
      )}
      <BuilderTokenBadge token={token} size={36} />
      <span className="mt-1 line-clamp-2 w-full text-[8.5px] leading-[1.1] font-extrabold text-[#161412] sm:text-[9.5px]">
        {token.shortLabel || token.label}
      </span>
    </button>
  );

  const footerHint =
    activeTab === 'isi' && selectedSlotIndex !== null
      ? `Slot #${selectedSlotIndex + 1}/${slotCount || 1}`
      : activeTab === 'saus'
        ? isToppoki
          ? 'Pilih 1 saus'
          : `${sauceIds.length} aktif`
        : activeTab === 'top'
          ? `${toppingIds.length} aktif`
          : 'Tap pilih';

  return (
    <aside
      aria-label={`Panel racik samping ${config.menu.name}`}
      className="flex h-[435px] w-[96px] shrink-0 flex-col overflow-hidden rounded-2xl border border-[#161412]/15 bg-[#F6EFE2] shadow-lg sm:h-[460px] sm:w-[116px] lg:hidden"
    >
      {/* Vertical Rail Mini-Navbar Category Tabs */}
      {tabs.length > 0 && (
        <div
          role="tablist"
          aria-label="Kategori racikan"
          className="grid shrink-0 gap-0.5 border-b border-[#161412]/12 bg-[#161412] p-1"
          style={{
            gridTemplateColumns:
              tabs.length === 4 ? 'repeat(2, minmax(0, 1fr))' : `repeat(${tabs.length}, minmax(0, 1fr))`,
          }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setPreferredTab(tab.id)}
                className={`relative flex flex-col items-center justify-center rounded-lg px-0.5 py-1.5 text-[7.5px] font-extrabold tracking-tight uppercase transition sm:text-[9px] ${
                  isActive
                    ? 'bg-[#EAA221] text-[#161412] shadow-xs'
                    : 'text-[#F6EFE2]/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span className="mt-0.5 leading-none">{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`absolute -top-0.5 -right-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full px-0.5 font-mono-receipt text-[8px] font-black ${
                      isActive ? 'bg-[#C92A2A] text-white' : 'bg-[#EAA221] text-[#161412]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Scrollable Vertical Token Rail */}
      <div className="no-scrollbar flex-1 space-y-1 overflow-y-auto p-1.5 sm:space-y-1.5">
        {activeTab === 'base' &&
          showBase &&
          config.menu.variants.map((variant) => {
            const isSelected = variant.id === variantId;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => onSelectVariant(variant.id)}
                className={`relative flex w-full flex-col items-center rounded-xl border-2 px-1 py-1.5 text-center transition active:scale-95 sm:py-2 ${
                  isSelected
                    ? 'border-[#C92A2A] bg-[#FFF2F2] shadow-sm ring-1 ring-[#C92A2A]/25'
                    : 'border-[#161412]/10 bg-[#FFFDF9]'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#C92A2A] text-white">
                    <Check className="h-2 w-2" strokeWidth={3} />
                  </span>
                )}
                <img
                  src={getBaseImage(variant.id)}
                  alt={variant.label}
                  draggable={false}
                  className="h-10 w-auto object-contain drop-shadow-[0_3px_5px_rgba(0,0,0,0.24)]"
                />
                <span className="mt-1 line-clamp-2 text-[9px] leading-[1.1] font-extrabold text-[#161412]">
                  {getBaseShortName(variant.id, variant.label)}
                </span>
                <span className="font-mono-receipt text-[8.5px] font-bold text-[#C92A2A]">
                  {formatK(variant.price)}
                </span>
              </button>
            );
          })}

        {activeTab === 'isi' &&
          showFillings &&
          config.fillings.map((token) =>
            renderTokenButton(token, {
              selected: selectedBrush?.kind === 'filling' && selectedBrush.tokenId === token.id,
              onClick: () => {
                onSelectBrush({ kind: 'filling', tokenId: token.id });
                onQuickPlaceFilling(token.id);
              },
            })
          )}

        {activeTab === 'saus' &&
          showSauces &&
          config.sauces.map((token) =>
            renderTokenButton(token, {
              active: sauceIds.includes(token.id),
              onClick: () => onToggleSauce(token.id, isToppoki),
            })
          )}

        {activeTab === 'top' &&
          showToppings &&
          config.toppings.map((token) =>
            renderTokenButton(token, {
              active: toppingIds.includes(token.id),
              onClick: () => onToggleTopping(token.id),
            })
          )}

        {tabs.length === 0 && (
          <p className="px-1 py-4 text-center text-[9.5px] font-semibold text-[#161412]/60">
            Pilih porsi di atas
          </p>
        )}
      </div>

      {/* Compact Live Status Pill */}
      <div className="shrink-0 bg-[#161412] px-1.5 py-1.5 text-center font-mono-receipt text-[8.5px] font-extrabold tracking-wider text-[#F7BE38] uppercase">
        {footerHint}
      </div>
    </aside>
  );
};
