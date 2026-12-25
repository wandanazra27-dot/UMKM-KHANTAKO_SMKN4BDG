import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { MenuBoxConfig } from './builderConfig';

interface MenuSelectorCarouselProps {
  configs: MenuBoxConfig[];
  activeMenuId: string;
  onSelectMenu: (menuId: string) => void;
}

/**
 * Transparent PNG assets from `public/assets/rakit-box/` for each menu.
 * Falls back to `cfg.menu.image` only if a menuId is unexpectedly missing.
 */
const MENU_TRANSPARENT_ASSET_MAP: Record<string, string> = {
  takoyaki: '/assets/rakit-box/takoyaki/v3/base/takoyaki-plain-2.png',
  okonomiyaki: '/assets/rakit-box/okonomiyaki/v1/base/okonomiyaki-original.png',
  topokki: '/assets/rakit-box/toppoki/v1/base/odeng-gochujang.png',
  corndog: '/assets/rakit-box/corndog/v1/base/corndog-moza-sosis.png',
  'mac-n-cheese': '/assets/rakit-box/macncheese/v1/base/mac-mozarella.png',
  bungeoppang: '/assets/rakit-box/bungeoppang/v1/fillings/bungeoppang-coklat.png',
  dimsum: '/assets/rakit-box/dimsum/v1/items/dimsum-ayam.png',
  'sosis-bakar': '/assets/rakit-box/sosisbakar/v1/base/sosis-bakar-jumbo.png',
};

const COPIES = 3;
const DRAG_CLICK_THRESHOLD_PX = 8;

export const MenuSelectorCarousel: React.FC<MenuSelectorCarouselProps> = ({
  configs,
  activeMenuId,
  onSelectMenu,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hasInitializedRef = useRef(false);
  const isNormalizingRef = useRef(false);
  const scrollSettleTimerRef = useRef<number | null>(null);

  // Pointer drag state (desktop mouse drag + click disambiguation)
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollLeftRef = useRef(0);
  const dragDistanceRef = useRef(0);

  const count = configs.length;
  const activeIndex = useMemo(() => {
    const idx = configs.findIndex((c) => c.menu.id === activeMenuId);
    return idx >= 0 ? idx : 0;
  }, [configs, activeMenuId]);

  const extendedConfigs = useMemo(
    () =>
      Array.from({ length: COPIES }, (_, copyIdx) =>
        configs.map((cfg, itemIdx) => ({
          cfg,
          copyIdx,
          itemIdx,
          flatIdx: copyIdx * count + itemIdx,
        }))
      ).flat(),
    [configs, count]
  );

  // Exact pixel width of a single 8-item cycle (includes gap)
  const getSetWidth = useCallback((): number => {
    const first = itemRefs.current[0];
    const second = itemRefs.current[count];
    if (!first || !second) return 0;
    return second.offsetLeft - first.offsetLeft;
  }, [count]);

  const getCenteredScrollLeft = useCallback((el: HTMLButtonElement, track: HTMLDivElement) => {
    return el.offsetLeft + el.offsetWidth / 2 - track.clientWidth / 2;
  }, []);

  // Silently wrap scrollLeft back into the middle copy when crossing boundaries
  const normalizeScrollLoop = useCallback(() => {
    const track = trackRef.current;
    if (!track || isNormalizingRef.current) return;
    const setWidth = getSetWidth();
    if (setWidth <= 0) return;

    const current = track.scrollLeft;
    if (current < setWidth * 0.45) {
      isNormalizingRef.current = true;
      track.scrollLeft = current + setWidth;
      if (isDraggingRef.current) {
        dragStartScrollLeftRef.current += setWidth;
      }
      requestAnimationFrame(() => {
        isNormalizingRef.current = false;
      });
    } else if (current > setWidth * 1.55) {
      isNormalizingRef.current = true;
      track.scrollLeft = current - setWidth;
      if (isDraggingRef.current) {
        dragStartScrollLeftRef.current -= setWidth;
      }
      requestAnimationFrame(() => {
        isNormalizingRef.current = false;
      });
    }
  }, [getSetWidth]);

  // Center the nearest copy of a given menu index (shortest circular path)
  const centerMenuIndex = useCallback(
    (targetIdx: number, behavior: ScrollBehavior = 'smooth') => {
      const track = trackRef.current;
      if (!track || count === 0) return;

      const viewportCenter = track.scrollLeft + track.clientWidth / 2;
      let bestEl: HTMLButtonElement | null = null;
      let bestDist = Infinity;

      for (let copy = 0; copy < COPIES; copy++) {
        const el = itemRefs.current[copy * count + targetIdx];
        if (!el) continue;
        const elCenter = el.offsetLeft + el.offsetWidth / 2;
        const dist = Math.abs(elCenter - viewportCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestEl = el;
        }
      }

      if (bestEl) {
        const targetLeft = getCenteredScrollLeft(bestEl, track);
        track.scrollTo({ left: targetLeft, behavior });
      }
    },
    [count, getCenteredScrollLeft]
  );

  // Initial centering in the middle copy (no animation on first mount)
  useEffect(() => {
    const track = trackRef.current;
    if (!track || count === 0) return;

    const raf = requestAnimationFrame(() => {
      const midEl = itemRefs.current[count + activeIndex];
      if (midEl) {
        track.scrollLeft = getCenteredScrollLeft(midEl, track);
        hasInitializedRef.current = true;
      }
    });

    return () => cancelAnimationFrame(raf);
    // Run only once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  // Smoothly center whenever activeMenuId changes (card click, arrow, or external edit restore)
  useEffect(() => {
    if (!hasInitializedRef.current) return;
    centerMenuIndex(activeIndex, 'smooth');
  }, [activeIndex, centerMenuIndex]);

  // Keep centered cleanly on resize
  useEffect(() => {
    const handleResize = () => {
      if (!hasInitializedRef.current) return;
      centerMenuIndex(activeIndex, 'auto');
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeIndex, centerMenuIndex]);

  useEffect(() => {
    return () => {
      if (scrollSettleTimerRef.current !== null) {
        window.clearTimeout(scrollSettleTimerRef.current);
      }
    };
  }, []);

  const handleScroll = () => {
    if (isNormalizingRef.current) return;
    normalizeScrollLoop();
    if (scrollSettleTimerRef.current !== null) {
      window.clearTimeout(scrollSettleTimerRef.current);
    }
    scrollSettleTimerRef.current = window.setTimeout(() => {
      normalizeScrollLoop();
    }, 140);
  };

  const handleStep = (direction: -1 | 1) => {
    if (count === 0) return;
    const nextIdx = (activeIndex + direction + count) % count;
    const nextCfg = configs[nextIdx];
    if (!nextCfg) return;
    onSelectMenu(nextCfg.menu.id);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const track = trackRef.current;
    if (!track) return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartScrollLeftRef.current = track.scrollLeft;
    dragDistanceRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const track = trackRef.current;
    if (!track) return;
    const dx = e.clientX - dragStartXRef.current;
    dragDistanceRef.current = Math.max(dragDistanceRef.current, Math.abs(dx));
    track.scrollLeft = dragStartScrollLeftRef.current - dx;
  };

  const handlePointerUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  const handleItemClick = (cfg: MenuBoxConfig, flatIdx: number) => {
    if (dragDistanceRef.current >= DRAG_CLICK_THRESHOLD_PX) {
      dragDistanceRef.current = 0;
      return;
    }
    dragDistanceRef.current = 0;
    const track = trackRef.current;
    const el = itemRefs.current[flatIdx];
    if (track && el) {
      track.scrollTo({
        left: getCenteredScrollLeft(el, track),
        behavior: 'smooth',
      });
    }
    onSelectMenu(cfg.menu.id);
  };

  const activeConfig = configs[activeIndex];

  return (
    <div className="relative z-10 mb-6 w-full overflow-x-clip">
      {/* Subtle Full-Bleed Street-Food Counter Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#EEDFC6]/55 to-[#E6D4B7]/45"
      />
      {/* Delicate Noren/Bamboo Vertical Lattice Texture */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(90,57,33,0.04) 0px, rgba(90,57,33,0.04) 1px, transparent 1px, transparent 36px)',
          maskImage:
            'linear-gradient(180deg, transparent 0%, black 22%, black 82%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, black 22%, black 82%, transparent 100%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Editorial Header Row (aligned to section content column) */}
      <div className="relative mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 pt-4 pb-2 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#C92A2A] ring-2 ring-[#C92A2A]/20" />
          <span className="font-display shrink-0 text-base tracking-[0.08em] text-[#161412] uppercase sm:text-lg">
            Pilih Menu
          </span>
          <span className="hidden shrink-0 text-xs font-semibold tracking-wider text-[#5A3921]/65 sm:inline sm:text-[13px]">
            • 메뉴 / メニュー
          </span>
          <span
            aria-hidden="true"
            className="hidden h-px w-16 bg-gradient-to-r from-[#5A3921]/35 to-transparent md:block md:w-28 lg:w-44"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <span className="hidden items-center gap-1.5 rounded-full bg-[#FFFDF9]/90 px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#5A3921] shadow-sm ring-1 ring-[#5A3921]/18 sm:inline-flex">
            <span aria-hidden="true" className="text-[#C92A2A]">
              ⇄
            </span>
            Geser / klik menu
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#161412] px-3.5 py-1.5 font-mono-receipt text-xs font-extrabold tracking-[0.14em] text-[#F7BE38] shadow-md ring-2 ring-[#EAA221]/35 sm:text-[13px]">
            <span>{String(activeIndex + 1).padStart(2, '0')}</span>
            <span className="text-[#F7BE38]/55">/</span>
            <span className="text-[#F7BE38]/80">{String(count).padStart(2, '0')}</span>
          </span>
        </div>
      </div>

      {/* Full-Bleed Infinite Carousel Stage */}
      <div className="relative w-full">
        {/* Counter Surface / Table Line (anchors all floating dishes edge-to-edge) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[52px] z-0 sm:bottom-[60px]"
        >
          {/* Warm wood top highlight */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#FFFDF9]/85 to-transparent" />
          {/* Main counter ledge line */}
          <div className="h-[3px] w-full bg-gradient-to-r from-[#5A3921]/8 via-[#5A3921]/55 to-[#5A3921]/8" />
          {/* Soft counter lip shadow */}
          <div className="h-3 w-full bg-gradient-to-b from-[#5A3921]/14 to-transparent" />
        </div>

        {/* Left Arrow Button */}
        <button
          type="button"
          onClick={() => handleStep(-1)}
          aria-label="Menu sebelumnya"
          className="absolute top-[42%] left-2.5 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#161412]/88 text-[#F7BE38] shadow-lg ring-1 ring-[#F7BE38]/30 backdrop-blur-sm transition hover:scale-105 hover:bg-[#C92A2A] hover:text-white active:scale-95 sm:left-5 sm:h-11 sm:w-11"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {/* Right Arrow Button */}
        <button
          type="button"
          onClick={() => handleStep(1)}
          aria-label="Menu berikutnya"
          className="absolute top-[42%] right-2.5 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#161412]/88 text-[#F7BE38] shadow-lg ring-1 ring-[#F7BE38]/30 backdrop-blur-sm transition hover:scale-105 hover:bg-[#C92A2A] hover:text-white active:scale-95 sm:right-5 sm:h-11 sm:w-11"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Scrollable / Draggable Track with True Transparent Edge Mask */}
        <div
          ref={trackRef}
          role="tablist"
          aria-label="Pilihan menu street food Khantako"
          onScroll={handleScroll}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrLeave}
          onPointerLeave={handlePointerUpOrLeave}
          onPointerCancel={handlePointerUpOrLeave}
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
          }}
          className="no-scrollbar relative z-10 flex cursor-grab items-end gap-2 overflow-x-auto px-12 pt-4 pb-3 select-none active:cursor-grabbing sm:gap-5 sm:px-20 sm:pt-6 sm:pb-3.5"
        >
          {extendedConfigs.map(({ cfg, copyIdx, flatIdx }) => {
            const isActive = cfg.menu.id === activeConfig?.menu.id;
            const isMiddleCopy = copyIdx === 1;
            const transparentImgSrc =
              MENU_TRANSPARENT_ASSET_MAP[cfg.menu.id] ?? cfg.menu.image;

            return (
              <button
                key={`${copyIdx}-${cfg.menu.id}`}
                ref={(el) => {
                  itemRefs.current[flatIdx] = el;
                }}
                type="button"
                role="tab"
                tabIndex={isMiddleCopy ? 0 : -1}
                aria-selected={isActive}
                aria-hidden={!isMiddleCopy}
                onClick={() => handleItemClick(cfg, flatIdx)}
                className="group flex w-[132px] shrink-0 flex-col items-center focus:outline-none sm:w-[164px] lg:w-[186px]"
              >
                {/* Floating Transparent Dish Stage */}
                <div className="relative flex h-[126px] w-[126px] items-end justify-center pb-2 sm:h-[156px] sm:w-[156px] lg:h-[176px] lg:w-[176px]">
                  {/* Soft Warm Spotlight Halo behind Active Dish */}
                  {isActive && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-2 h-28 rounded-full opacity-90 blur-2xl sm:h-36"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(234,162,33,0.42) 0%, rgba(201,42,42,0.16) 52%, transparent 78%)',
                      }}
                    />
                  )}

                  {/* Grounded Contact Shadow on the Counter Line */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-1 rounded-full transition-all duration-300 ease-out ${
                      isActive
                        ? 'h-3.5 w-[74%] bg-[#3E200C]/35 blur-[5px]'
                        : 'h-2 w-[56%] bg-[#3E200C]/20 blur-[4px]'
                    }`}
                  />

                  {/* Transparent Food PNG */}
                  <img
                    src={transparentImgSrc}
                    alt={cfg.tabLabel}
                    draggable={false}
                    className={`relative z-10 h-full w-full origin-bottom object-contain transition-all duration-300 ease-out ${
                      isActive
                        ? '-translate-y-1.5 scale-105 opacity-100 grayscale-0 drop-shadow-[0_14px_18px_rgba(62,32,12,0.28)]'
                        : 'translate-y-1 scale-[0.72] opacity-55 grayscale drop-shadow-[0_6px_8px_rgba(22,20,18,0.16)] group-hover:translate-y-0 group-hover:scale-[0.80] group-hover:opacity-85 group-hover:grayscale-[30%]'
                    }`}
                  />

                  {/* Tiny Origin Stamp resting right on the counter line for active menu */}
                  {isActive && (
                    <span className="pointer-events-none absolute -bottom-[7px] z-20 rounded-full bg-[#161412] px-2.5 py-0.5 font-mono-receipt text-[8.5px] font-bold tracking-[0.16em] text-[#F7BE38] uppercase shadow-sm ring-1 ring-[#F6EFE2]">
                      {cfg.menu.origin}
                    </span>
                  )}
                </div>

                {/* Menu Name Label (sits cleanly beneath the counter line) */}
                <span
                  className={`mt-3 w-full truncate text-center transition-all duration-300 sm:mt-3.5 ${
                    isActive
                      ? 'font-display text-[15px] tracking-wide text-[#161412] uppercase sm:text-[18px]'
                      : 'text-[11px] font-semibold tracking-wide text-[#161412]/50 group-hover:text-[#161412]/80 sm:text-xs'
                  }`}
                >
                  {cfg.tabLabel}
                </span>

                {/* Active Crimson Accent Indicator */}
                <span
                  aria-hidden="true"
                  className={`mt-1 h-[2.5px] rounded-full bg-[#C92A2A] transition-all duration-300 ${
                    isActive ? 'w-10 opacity-100' : 'w-0 opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
