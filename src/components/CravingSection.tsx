import React, { useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Hand,
  Plus,
  Sparkles,
  Tag,
} from 'lucide-react';
import { MENU_ITEMS, PROMO_CODES, type MenuItem, formatRupiah } from '../data/menuData';
import { useCart } from '../context/CartContext';
import { KhantakoLogo } from './KhantakoLogo';

interface BookSpread {
  id: string;
  tabLabel: string;
  leftPageNo: string;
  rightPageNo: string;
  leftType: 'cover' | 'dish';
  leftDishIdx?: number;
  rightType: 'dish' | 'promo';
  rightDishIdx?: number;
}

const BOOK_SPREADS: BookSpread[] = [
  {
    id: 'spread-0',
    tabLabel: '01 Sampul & Tako',
    leftPageNo: '01',
    rightPageNo: '02',
    leftType: 'cover',
    rightType: 'dish',
    rightDishIdx: 0,
  },
  {
    id: 'spread-1',
    tabLabel: '02 Okono & Topokki',
    leftPageNo: '03',
    rightPageNo: '04',
    leftType: 'dish',
    leftDishIdx: 1,
    rightType: 'dish',
    rightDishIdx: 2,
  },
  {
    id: 'spread-2',
    tabLabel: '03 Serba Moza',
    leftPageNo: '05',
    rightPageNo: '06',
    leftType: 'dish',
    leftDishIdx: 3,
    rightType: 'dish',
    rightDishIdx: 4,
  },
  {
    id: 'spread-3',
    tabLabel: '04 Manis & Dimsum',
    leftPageNo: '07',
    rightPageNo: '08',
    leftType: 'dish',
    leftDishIdx: 5,
    rightType: 'dish',
    rightDishIdx: 6,
  },
  {
    id: 'spread-4',
    tabLabel: '05 Sosis & Promo',
    leftPageNo: '09',
    rightPageNo: '10',
    leftType: 'dish',
    leftDishIdx: 7,
    rightType: 'promo',
  },
];

const DishBookPage: React.FC<{
  dish: MenuItem;
  pageNo: string;
  onAdd: (dish: MenuItem, variantId: string, filling?: string) => void;
}> = ({ dish, pageNo, onAdd }) => {
  const [selectedVarIdx, setSelectedVarIdx] = useState(0);
  const [selectedFilling, setSelectedFilling] = useState(dish.fillingOptions?.[0] ?? '');
  const [added, setAdded] = useState(false);

  const variant = dish.variants[selectedVarIdx] ?? dish.variants[0];

  const handleQuickAdd = () => {
    onAdd(dish, variant.id, selectedFilling || undefined);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="flex h-full flex-col justify-between p-5 sm:p-7">
      <div>
        <div className="flex items-center justify-between border-b border-dashed border-[#5A3921]/25 pb-2.5">
          <span className="font-mono-receipt text-[10px] font-bold tracking-[0.22em] text-[#C92A2A] uppercase">
            {dish.origin} • {dish.code}
          </span>
          <span className="font-mono-receipt rounded-full bg-[#EAA221]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#8A5400]">
            SIAP ~{dish.prepMinutes} MNT
          </span>
        </div>

        <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <motion.div
            whileHover={{ rotate: 10, scale: 1.07 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            className="relative h-26 w-26 shrink-0 overflow-hidden rounded-full border-4 border-[#FFFDF9] bg-[#E9DEC9] shadow-[0_12px_26px_rgba(74,37,17,0.2)] ring-2 ring-[#EAA221]/50 sm:h-30 sm:w-30"
          >
            <img
              src={dish.image}
              alt={dish.name}
              draggable={false}
              className="h-full w-full scale-105 object-cover"
            />
          </motion.div>

          <div className="min-w-0 flex-1 text-center sm:text-left">
            <h3 className="font-display text-3xl leading-none text-[#161412] uppercase sm:text-4xl">
              {dish.name}
            </h3>
            <p className="font-serif-italic mt-1 text-xs text-[#9E1B1F] sm:text-sm">
              &ldquo;{dish.tastingNote}&rdquo;
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#161412]/75">{dish.filling}</p>
          </div>
        </div>

        <div className="mt-4 space-y-1.5 rounded-2xl bg-[#F6EFE2]/90 p-3 ring-1 ring-[#5A3921]/12">
          <p className="font-mono-receipt text-[9px] font-bold tracking-[0.22em] text-[#5A3921]/70 uppercase">
            PILIH VARIAN &amp; HARGA:
          </p>
          {dish.variants.map((v, idx) => {
            const isSel = idx === selectedVarIdx;
            return (
              <motion.button
                key={v.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedVarIdx(idx)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-xs transition ${
                  isSel
                    ? 'bg-[#161412] font-bold text-[#F7BE38] shadow-sm'
                    : 'bg-[#FFFDF9]/80 font-semibold text-[#161412] hover:bg-[#EAA221]/25'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSel ? 'bg-[#F7BE38]' : 'bg-[#C92A2A]'
                    }`}
                  />
                  {v.label}
                </span>
                <span className="font-mono-receipt">{formatRupiah(v.price)}</span>
              </motion.button>
            );
          })}
        </div>

        {dish.fillingOptions && dish.fillingOptions.length > 0 && (
          <div className="mt-3">
            <p className="font-mono-receipt text-[9px] font-bold tracking-[0.2em] text-[#5A3921]/70 uppercase">
              VARIAN RASA:
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {dish.fillingOptions.map((fl) => (
                <motion.button
                  key={fl}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSelectedFilling(fl)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                    selectedFilling === fl
                      ? 'bg-[#C92A2A] text-white shadow-sm'
                      : 'bg-[#E9DEC9]/75 text-[#161412]/80 hover:bg-[#EAA221]/40'
                  }`}
                >
                  {fl}
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-[#5A3921]/20 pt-3">
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleQuickAdd}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-extrabold tracking-wider uppercase shadow-md transition ${
            added
              ? 'bg-emerald-600 text-white'
              : 'bg-[#EAA221] text-[#161412] hover:bg-[#161412] hover:text-[#F7BE38]'
          }`}
        >
          {added ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Masuk Nampan!
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              Tambah • {formatRupiah(variant.price)}
            </>
          )}
        </motion.button>

        <span className="font-mono-receipt text-xs font-bold text-[#5A3921]/50">Hal. {pageNo}</span>
      </div>
    </div>
  );
};

interface ActiveFlip {
  fromIdx: number;
  toIdx: number;
  dir: 'next' | 'prev';
}

export const CravingSection: React.FC = () => {
  const { addItem, applyPromoCode, setIsSmartPickOpen } = useCart();
  const [spreadIdx, setSpreadIdx] = useState(0);
  const [flip, setFlip] = useState<ActiveFlip | null>(null);
  const [hoverCorner, setHoverCorner] = useState<'left' | 'right' | null>(null);

  const bookRef = useRef<HTMLDivElement>(null);
  const dragOriginRef = useRef<{ x: number; dir: 'next' | 'prev' } | null>(null);
  const isAnimatingRef = useRef(false);

  // Live continuous flip progress: 0 (resting) -> 1 (fully flipped across the spine!)
  const flipProgress = useMotionValue(0);

  // Organic curved-paper transforms derived continuously from flipProgress (0 -> 1)
  const nextRotateY = useTransform(flipProgress, [0, 1], [0, -180]);
  const prevRotateY = useTransform(flipProgress, [0, 1], [0, 180]);
  // Soft paper bend & lift at midpoint (0.5) so the leaf feels flexible like real paper, never stiff cardboard!
  const nextSkewY = useTransform(flipProgress, [0, 0.35, 0.65, 1], [0, -4.5, 4.5, 0]);
  const prevSkewY = useTransform(flipProgress, [0, 0.35, 0.65, 1], [0, 4.5, -4.5, 0]);
  const leafLiftZ = useTransform(flipProgress, [0, 0.5, 1], [2, 34, 2]);
  const castShadowOpacity = useTransform(flipProgress, [0, 0.5, 1], [0, 0.32, 0]);
  const sheenOpacity = useTransform(flipProgress, [0, 0.48, 0.52, 1], [0, 0.35, 0.35, 0]);

  // Programmatic buttery spring page flip (for buttons, tabs, corners, TOC)
  const turnTo = (nextIdx: number) => {
    if (isAnimatingRef.current) return;
    const bounded = Math.max(0, Math.min(BOOK_SPREADS.length - 1, nextIdx));
    if (bounded === spreadIdx) return;

    const dir: 'next' | 'prev' = bounded > spreadIdx ? 'next' : 'prev';
    isAnimatingRef.current = true;
    setHoverCorner(null);
    flipProgress.set(0);
    setFlip({ fromIdx: spreadIdx, toIdx: bounded, dir });

    animate(flipProgress, 1, {
      type: 'spring',
      stiffness: 62,
      damping: 16,
      mass: 0.9,
      onComplete: () => {
        setSpreadIdx(bounded);
        setFlip(null);
        flipProgress.set(0);
        isAnimatingRef.current = false;
      },
    });
  };

  // REAL-TIME INTERACTIVE DRAG-TO-SLIDE FLIP (Page follows your mouse/finger smoothly!)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isAnimatingRef.current) return;
    if ((e.target as HTMLElement).closest('button, a')) return;
    if (!bookRef.current) return;

    const rect = bookRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const onRightHalf = relX > rect.width / 2;

    if (onRightHalf && spreadIdx < BOOK_SPREADS.length - 1) {
      dragOriginRef.current = { x: e.clientX, dir: 'next' };
    } else if (!onRightHalf && spreadIdx > 0) {
      dragOriginRef.current = { x: e.clientX, dir: 'prev' };
    } else {
      dragOriginRef.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOriginRef.current || isAnimatingRef.current || !bookRef.current) return;

    const dx = e.clientX - dragOriginRef.current.x;
    const dir = dragOriginRef.current.dir;
    const halfWidth = Math.max(240, bookRef.current.offsetWidth * 0.48);

    // Only activate drag once moved > 8px in the valid turning direction
    const rawProgress = dir === 'next' ? -dx / halfWidth : dx / halfWidth;
    if (rawProgress <= 0.02) return;

    const clamped = Math.max(0, Math.min(1, rawProgress));
    if (!flip) {
      setFlip({
        fromIdx: spreadIdx,
        toIdx: dir === 'next' ? spreadIdx + 1 : spreadIdx - 1,
        dir,
      });
    }
    flipProgress.set(clamped);
  };

  const finishDrag = () => {
    if (!dragOriginRef.current) return;
    dragOriginRef.current = null;

    if (!flip) return;
    const current = flipProgress.get();
    const targetFlip = flip;
    isAnimatingRef.current = true;

    if (current > 0.22) {
      // Complete the flip softly with natural paper inertia!
      animate(flipProgress, 1, {
        type: 'spring',
        stiffness: 75,
        damping: 17,
        onComplete: () => {
          setSpreadIdx(targetFlip.toIdx);
          setFlip(null);
          flipProgress.set(0);
          isAnimatingRef.current = false;
        },
      });
    } else {
      // Gently fall back down if dragged only slightly
      animate(flipProgress, 0, {
        type: 'spring',
        stiffness: 160,
        damping: 22,
        onComplete: () => {
          setFlip(null);
          flipProgress.set(0);
          isAnimatingRef.current = false;
        },
      });
    }
  };

  const handleBookAdd = (dish: MenuItem, variantId: string, filling?: string) => {
    addItem(dish.id, variantId, 1, filling ? `Rasa: ${filling}` : undefined);
  };

  const renderLeftPage = (sp: BookSpread) => {
    if (sp.leftType === 'cover') {
      return (
        <div className="flex h-full flex-col justify-between p-6 text-center sm:p-8">
          <div className="flex items-center justify-between border-b border-dashed border-[#5A3921]/25 pb-2.5">
            <span className="font-mono-receipt text-[10px] font-bold tracking-[0.22em] text-[#C92A2A] uppercase">
              EDISI JAWA BARAT
            </span>
            <span className="font-mono-receipt text-[10px] font-bold text-[#5A3921]/60">
              8 MENU LENGKAP
            </span>
          </div>

          <div className="my-auto flex flex-col items-center py-4">
            <KhantakoLogo className="h-24 w-auto drop-shadow-md sm:h-28" />
            <h3 className="font-display mt-3 text-4xl tracking-wider text-[#161412] uppercase">
              DAFTAR MENU
            </h3>
            <p className="font-serif-italic mt-1 text-sm text-[#9E1B1F]">
              Japanese &amp; Korean Street Food — Dimasak Dadakan
            </p>

            <div className="mt-5 grid w-full grid-cols-2 gap-2 text-left text-xs">
              {[
                { label: '01. Takoyaki', target: 0 },
                { label: '02. Okonomiyaki', target: 1 },
                { label: '03. Topokki', target: 1 },
                { label: '04. Corndog Moza', target: 2 },
                { label: '05. Mac n Cheese', target: 2 },
                { label: '06. Bungeoppang', target: 3 },
                { label: '07. Dimsum 4 Pcs', target: 3 },
                { label: '08. Sosis Bakar', target: 4 },
              ].map((toc) => (
                <button
                  key={toc.label}
                  type="button"
                  onClick={() => turnTo(toc.target)}
                  className="flex items-center justify-between rounded-xl bg-[#F6EFE2] px-3 py-2 font-bold text-[#161412] transition hover:bg-[#EAA221]"
                >
                  <span>{toc.label}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-[#C92A2A]" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-dashed border-[#5A3921]/20 pt-3">
            <span className="font-mono-receipt text-[10px] font-bold text-[#5A3921]/70">
              SAUS: TOMAT • MAYO • PEDAS
            </span>
            <span className="font-mono-receipt text-xs font-bold text-[#5A3921]/50">
              Hal. {sp.leftPageNo}
            </span>
          </div>
        </div>
      );
    }

    return (
      <DishBookPage
        key={`left-${sp.id}`}
        dish={MENU_ITEMS[sp.leftDishIdx ?? 0]}
        pageNo={sp.leftPageNo}
        onAdd={handleBookAdd}
      />
    );
  };

  const renderRightPage = (sp: BookSpread) => {
    if (sp.rightType === 'dish' && sp.rightDishIdx !== undefined) {
      return (
        <DishBookPage
          key={`right-${sp.id}`}
          dish={MENU_ITEMS[sp.rightDishIdx]}
          pageNo={sp.rightPageNo}
          onAdd={handleBookAdd}
        />
      );
    }

    return (
      <div className="flex h-full flex-col justify-between p-6 sm:p-8">
        <div>
          <div className="flex items-center justify-between border-b border-dashed border-[#5A3921]/25 pb-2.5">
            <span className="font-mono-receipt text-[10px] font-bold tracking-[0.22em] text-[#C92A2A] uppercase">
              HALAMAN PENUTUP
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#C92A2A] px-2.5 py-0.5 text-[10px] font-bold text-white">
              <Flame className="h-3 w-3" />
              PROMO WEB
            </span>
          </div>

          <h3 className="font-display mt-4 text-3xl text-[#161412] uppercase sm:text-4xl">
            KODE PROMO &amp; <span className="text-[#C92A2A]">RACIKAN SAUS</span>
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#161412]/75">
            Klik langsung kode promo di bawah untuk otomatis aktif di Struk Jajan Live kamu!
          </p>

          <div className="mt-4 space-y-2.5">
            {PROMO_CODES.map((p) => (
              <button
                key={p.code}
                type="button"
                onClick={() => applyPromoCode(p.code)}
                className="group flex w-full items-center justify-between rounded-2xl border-2 border-dashed border-[#EAA221] bg-[#FFF8E7] px-4 py-3 text-left transition hover:bg-[#EAA221]/20"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono-receipt text-sm font-extrabold text-[#C92A2A]">
                    <Tag className="h-3.5 w-3.5" />
                    {p.code}
                  </span>
                  <p className="text-xs font-semibold text-[#161412]/80">{p.label}</p>
                </div>
                <span className="rounded-full bg-[#161412] px-3 py-1 text-[10px] font-bold text-[#F7BE38] group-hover:bg-[#C92A2A] group-hover:text-white">
                  Pakai
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-2xl bg-[#161412] p-4 text-xs text-[#E9DEC9]">
            <p className="font-bold text-[#F7BE38]">Pilihan Saus &amp; Topping:</p>
            <p className="mt-1 leading-relaxed">
              Saus Tomat • Mayonnaise • Saus Pedas • Extra Chilli Oil (+2K untuk Dimsum) •
              Katsuobushi.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-dashed border-[#5A3921]/20 pt-3">
          <a
            href="#rakit-jajan"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C92A2A] px-5 py-2 text-xs font-extrabold text-white uppercase shadow hover:bg-[#161412] hover:text-[#F7BE38]"
          >
            Lanjut ke Struk Jajan →
          </a>
          <span className="font-mono-receipt text-xs font-bold text-[#5A3921]/50">
            Hal. {sp.rightPageNo}
          </span>
        </div>
      </div>
    );
  };

  const activeSpread = BOOK_SPREADS[spreadIdx];
  const baseLeftSpread =
    flip && flip.dir === 'prev' ? BOOK_SPREADS[flip.toIdx] : activeSpread;
  const baseRightSpread =
    flip && flip.dir === 'next' ? BOOK_SPREADS[flip.toIdx] : activeSpread;

  const activeTabIndex = flip ? flip.toIdx : spreadIdx;

  return (
    <section
      id="craving"
      className="relative overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-[#F7EFE1] to-[#FFFDF9] py-14 sm:py-20"
    >
      {/* Feathered Japanese Asanoha / Seigaiha Background Pattern */}
      <svg
        aria-hidden="true"
        style={{
          maskImage:
            'linear-gradient(180deg, transparent 0%, black 14%, black 86%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, black 14%, black 86%, transparent 100%)',
        }}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.055]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="bookSeigaiha" width="60" height="30" patternUnits="userSpaceOnUse">
            <path
              d="M0 30 A30 30 0 0 1 60 30 M10 30 A20 20 0 0 1 50 30 M20 30 A10 10 0 0 1 40 30"
              fill="none"
              stroke="#9E1B1F"
              strokeWidth="1.1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bookSeigaiha)" />
      </svg>

      {/* Warm Ambient Flank Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 -left-24 h-80 w-80 rounded-full bg-[#EAA221]/22 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-12 h-80 w-80 rounded-full bg-[#C92A2A]/14 blur-3xl"
      />

      {/* Left & Right Flanking Japanese Menu Woodblock Stamps (fills wide screen flanks elegantly!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-6 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#C92A2A]/35 bg-[#FFFDF9]/70 font-black text-[#C92A2A]/70 shadow-sm">
          味
        </div>
        <span className="h-14 w-[1.5px] bg-gradient-to-b from-[#C92A2A]/40 to-transparent" />
        <span className="font-mono-receipt text-[11px] font-bold tracking-[0.36em] text-[#5A3921]/45 uppercase [writing-mode:vertical-rl]">
          お品書き • BUKU MENU RESMI
        </span>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-6 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex"
      >
        <span className="font-mono-receipt text-[11px] font-bold tracking-[0.36em] text-[#5A3921]/45 uppercase [writing-mode:vertical-rl]">
          KHANTAKO • JAWA BARAT
        </span>
        <span className="h-14 w-[1.5px] bg-gradient-to-t from-[#EAA221]/50 to-transparent" />
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#EAA221]/55 bg-[#FFFDF9]/70 font-black text-[#9E1B1F]/70 shadow-sm">
          焼
        </div>
      </div>

      {/* Gently Drifting Sakura Petals Around the Menu Book */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          { left: '8%', top: '22%', delay: 0, dur: 7.5 },
          { left: '14%', top: '74%', delay: 1.4, dur: 8.5 },
          { left: '88%', top: '26%', delay: 0.8, dur: 8 },
          { left: '92%', top: '70%', delay: 2.1, dur: 7.8 },
        ].map((p, idx) => (
          <motion.div
            key={idx}
            animate={{
              y: [0, 22, 0],
              x: [0, idx % 2 === 0 ? 12 : -12, 0],
              rotate: [0, 45, 0],
            }}
            transition={{
              repeat: Infinity,
              duration: p.dur,
              delay: p.delay,
              ease: 'easeInOut',
            }}
            style={{ left: p.left, top: p.top }}
            className="absolute hidden opacity-55 lg:block"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2C15 6 20 9 19 15C18 19 14 21 12 22C10 21 6 19 5 15C4 9 9 6 12 2Z"
                fill="#E88B9C"
              />
            </svg>
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mb-8 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C92A2A]/10 px-3.5 py-1 font-mono-receipt text-[11px] font-bold tracking-[0.22em] text-[#C92A2A] uppercase">
              <BookOpen className="h-3.5 w-3.5" />
              BUKU MENU INTERAKTIF • TARIK &amp; GESER LEMBAR
            </span>
            <h2 className="font-display mt-2 text-4xl text-[#161412] uppercase sm:text-6xl">
              BUKU MENU{' '}
              <span className="font-serif-italic font-normal lowercase text-[#C92A2A]">
                khantako
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setIsSmartPickOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#161412] px-5 py-3 text-xs font-extrabold tracking-wider text-[#F7BE38] uppercase shadow-xl transition hover:bg-[#C92A2A] hover:text-white"
          >
            <Sparkles className="h-4 w-4" />
            Bingung Pilih? Smart Pick
          </button>
        </div>

        {/* CHAPTER BOOKMARK TABS */}
        <div className="no-scrollbar mx-auto flex max-w-4xl items-end justify-start gap-1.5 overflow-x-auto px-3 sm:justify-center">
          {BOOK_SPREADS.map((sp, idx) => {
            const isActive = idx === activeTabIndex;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => turnTo(idx)}
                className={`shrink-0 rounded-t-2xl px-4 py-2 font-mono-receipt text-[10px] font-bold tracking-wider uppercase transition-all sm:text-[11px] ${
                  isActive
                    ? 'translate-y-0 bg-[#3B1E16] text-[#F7BE38] shadow-md ring-1 ring-[#EAA221]/50'
                    : 'translate-y-1 bg-[#E9DEC9] text-[#5A3921] hover:translate-y-0 hover:bg-[#EAA221] hover:text-[#161412]'
                }`}
              >
                {sp.tabLabel}
              </button>
            );
          })}
        </div>

        {/* ============================================================ */}
        {/* FLUID REAL-TIME DRAG-TO-FLIP 3D PAPER BOOK                   */}
        {/* ============================================================ */}
        <div
          ref={bookRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerLeave={finishDrag}
          className="relative mx-auto max-w-5xl cursor-grab touch-pan-y select-none active:cursor-grabbing"
          style={{ perspective: '2400px' }}
        >
          {/* Hardcover Leather Outer Frame */}
          <div className="relative rounded-[28px] bg-gradient-to-br from-[#4A2218] via-[#2B130E] to-[#1C0D0A] p-3 shadow-[0_32px_70px_rgba(22,20,18,0.32)] ring-2 ring-[#EAA221]/35 sm:p-5">
            {/* Red Bookmark Ribbon */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-1 left-1/2 z-40 hidden h-14 w-6 -translate-x-1/2 bg-gradient-to-b from-[#C92A2A] to-[#9E1B1F] shadow-md lg:block"
              style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
            />

            {/* Stacked Paper Pages Frame */}
            <div className="relative rounded-[20px] bg-[#E8DEC8] p-[3px] shadow-inner">
              <div
                className="relative rounded-[18px] bg-[#FFFDF7]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Center Spine Shading */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-14 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#3B1E16]/20 to-transparent lg:block"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-[1px] -translate-x-1/2 bg-[#3B1E16]/30 lg:block"
                />

                {/* 1. STATIC BASE PAGES (Always solid underneath) */}
                <div className="grid min-h-[500px] grid-cols-1 divide-y divide-dashed divide-[#5A3921]/20 lg:grid-cols-2 lg:divide-y-0">
                  {/* Base Left Page */}
                  <div className="relative overflow-hidden rounded-l-[18px] bg-[#FFFDF7]">
                    <div className="h-full bg-gradient-to-l from-[#F5EDE0]/70 via-[#FFFDF7] to-[#FFFDF7]">
                      {renderLeftPage(baseLeftSpread)}
                    </div>

                    {/* Soft dynamic shadow cast on left page when turning backward */}
                    {flip && flip.dir === 'prev' && (
                      <motion.div
                        style={{ opacity: castShadowOpacity }}
                        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-l from-[#2B130E]/55 via-[#2B130E]/15 to-transparent"
                      />
                    )}

                    {/* Organic Hoverable Curled Corner (Left) */}
                    {spreadIdx > 0 && !flip && (
                      <motion.button
                        type="button"
                        onMouseEnter={() => setHoverCorner('left')}
                        onMouseLeave={() => setHoverCorner(null)}
                        onClick={() => turnTo(spreadIdx - 1)}
                        animate={{
                          scale: hoverCorner === 'left' ? 1.35 : 1,
                        }}
                        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                        title="Klik untuk balik ke halaman sebelumnya"
                        className="absolute bottom-0 left-0 z-20 hidden h-12 w-12 origin-bottom-left overflow-hidden rounded-bl-[18px] lg:block"
                      >
                        <span
                          className="block h-full w-full bg-gradient-to-tr from-[#CBB492] via-[#EFE5D2] to-transparent shadow-inner"
                          style={{ clipPath: 'polygon(0 0, 0 100%, 100% 100%)' }}
                        />
                      </motion.button>
                    )}
                  </div>

                  {/* Base Right Page */}
                  <div className="relative overflow-hidden rounded-r-[18px] bg-[#FFFDF7]">
                    <div className="h-full bg-gradient-to-r from-[#F5EDE0]/70 via-[#FFFDF7] to-[#FFFDF7]">
                      {renderRightPage(baseRightSpread)}
                    </div>

                    {/* Soft dynamic shadow cast on right page when turning forward */}
                    {flip && flip.dir === 'next' && (
                      <motion.div
                        style={{ opacity: castShadowOpacity }}
                        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-[#2B130E]/55 via-[#2B130E]/15 to-transparent"
                      />
                    )}

                    {/* Organic Hoverable Curled Corner (Right) */}
                    {spreadIdx < BOOK_SPREADS.length - 1 && !flip && (
                      <motion.button
                        type="button"
                        onMouseEnter={() => setHoverCorner('right')}
                        onMouseLeave={() => setHoverCorner(null)}
                        onClick={() => turnTo(spreadIdx + 1)}
                        animate={{
                          scale: hoverCorner === 'right' ? 1.35 : 1,
                        }}
                        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                        title="Klik untuk balik ke halaman selanjutnya"
                        className="absolute right-0 bottom-0 z-20 hidden h-12 w-12 origin-bottom-right overflow-hidden rounded-br-[18px] lg:block"
                      >
                        <span
                          className="block h-full w-full bg-gradient-to-tl from-[#CBB492] via-[#EFE5D2] to-transparent shadow-inner"
                          style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
                        />
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* 2. FLEXIBLE 2-SIDED 3D PAPER LEAF — FOLLOWS DRAG & SPRING-FLIPS WITH ORGANIC CURVE! */}
                {flip && flip.dir === 'next' && (
                  <motion.div
                    style={{
                      rotateY: nextRotateY,
                      skewY: nextSkewY,
                      z: leafLiftZ,
                      transformOrigin: 'left center',
                      transformStyle: 'preserve-3d',
                    }}
                    className="pointer-events-none absolute top-0 right-0 bottom-0 z-30 hidden w-1/2 lg:block"
                  >
                    {/* Front Face (Old Right Page — Solid opaque bg + translateZ(1px) eliminates any bleed!) */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'translateZ(1px)',
                      }}
                      className="absolute inset-0 overflow-hidden rounded-r-[18px] bg-[#FFFDF7] shadow-[inset_14px_0_28px_rgba(59,30,22,0.14),22px_10px_40px_rgba(22,20,18,0.24)]"
                    >
                      <div className="h-full bg-gradient-to-r from-[#F5EDE0]/75 via-[#FFFDF7] to-[#FFFDF7]">
                        {renderRightPage(BOOK_SPREADS[flip.fromIdx])}
                      </div>
                      <motion.div
                        style={{ opacity: sheenOpacity }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/70 to-[#E8DEC8]/40"
                      />
                    </div>

                    {/* Back Face (New Left Page — Solid opaque bg + rotateY(180deg) translateZ(1px)) */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg) translateZ(1px)',
                      }}
                      className="absolute inset-0 overflow-hidden rounded-l-[18px] bg-[#FFFDF7] shadow-[inset_-14px_0_28px_rgba(59,30,22,0.14),-22px_10px_40px_rgba(22,20,18,0.24)]"
                    >
                      <div className="h-full bg-gradient-to-l from-[#F5EDE0]/75 via-[#FFFDF7] to-[#FFFDF7]">
                        {renderLeftPage(BOOK_SPREADS[flip.toIdx])}
                      </div>
                      <motion.div
                        style={{ opacity: sheenOpacity }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-l from-transparent via-white/60 to-[#E8DEC8]/35"
                      />
                    </div>
                  </motion.div>
                )}

                {flip && flip.dir === 'prev' && (
                  <motion.div
                    style={{
                      rotateY: prevRotateY,
                      skewY: prevSkewY,
                      z: leafLiftZ,
                      transformOrigin: 'right center',
                      transformStyle: 'preserve-3d',
                    }}
                    className="pointer-events-none absolute top-0 bottom-0 left-0 z-30 hidden w-1/2 lg:block"
                  >
                    {/* Front Face (Old Left Page) */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'translateZ(1px)',
                      }}
                      className="absolute inset-0 overflow-hidden rounded-l-[18px] bg-[#FFFDF7] shadow-[inset_-14px_0_28px_rgba(59,30,22,0.14),-22px_10px_40px_rgba(22,20,18,0.24)]"
                    >
                      <div className="h-full bg-gradient-to-l from-[#F5EDE0]/75 via-[#FFFDF7] to-[#FFFDF7]">
                        {renderLeftPage(BOOK_SPREADS[flip.fromIdx])}
                      </div>
                      <motion.div
                        style={{ opacity: sheenOpacity }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-l from-transparent via-white/70 to-[#E8DEC8]/40"
                      />
                    </div>

                    {/* Back Face (New Right Page) */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg) translateZ(1px)',
                      }}
                      className="absolute inset-0 overflow-hidden rounded-r-[18px] bg-[#FFFDF7] shadow-[inset_14px_0_28px_rgba(59,30,22,0.14),22px_10px_40px_rgba(22,20,18,0.24)]"
                    >
                      <div className="h-full bg-gradient-to-r from-[#F5EDE0]/75 via-[#FFFDF7] to-[#FFFDF7]">
                        {renderRightPage(BOOK_SPREADS[flip.toIdx])}
                      </div>
                      <motion.div
                        style={{ opacity: sheenOpacity }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-[#E8DEC8]/35"
                      />
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          {/* BOTTOM CONTROLS + LIVE DRAG HINT */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              disabled={activeTabIndex === 0 || Boolean(flip)}
              onClick={() => turnTo(spreadIdx - 1)}
              className="inline-flex items-center gap-2 rounded-full bg-[#161412] px-5 py-2.5 text-xs font-extrabold tracking-wider text-[#F7BE38] uppercase shadow-lg transition hover:bg-[#C92A2A] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
              Balik Kiri
            </motion.button>

            <div className="flex flex-col items-center text-center">
              <span className="font-mono-receipt text-xs font-bold text-[#5A3921]">
                Lembar {activeTabIndex + 1} / {BOOK_SPREADS.length}
              </span>
              <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#5A3921]/70">
                <Hand className="h-3 w-3 text-[#C92A2A]" />
                Tarik &amp; geser langsung halaman dengan mouse atau klik sudut lipatan!
              </span>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              disabled={activeTabIndex === BOOK_SPREADS.length - 1 || Boolean(flip)}
              onClick={() => turnTo(spreadIdx + 1)}
              className="inline-flex items-center gap-2 rounded-full bg-[#C92A2A] px-5 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-lg transition hover:bg-[#161412] hover:text-[#F7BE38] disabled:cursor-not-allowed disabled:opacity-35"
            >
              Balik Kanan
              <ChevronRight className="h-4 w-4" />
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
};
