import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion';
import {
  ArrowDown,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Flame,
  Hand,
  Layers,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatK } from '../data/menuData';
import { KHANTAKO_BRANCHES, useCart } from '../context/CartContext';
import { KhantakoLogo } from './KhantakoLogo';
import { ScrollReveal } from './ScrollReveal';

interface GuideSpread {
  id: string;
  tabLabel: string;
  leftPageNo: string;
  rightPageNo: string;
}

const GUIDE_SPREADS: GuideSpread[] = [
  {
    id: 'bahan',
    tabLabel: '01 Bahan & Halal',
    leftPageNo: '01',
    rightPageNo: '02',
  },
  {
    id: 'saus',
    tabLabel: '02 Panduan Saus',
    leftPageNo: '03',
    rightPageNo: '04',
  },
  {
    id: 'mix',
    tabLabel: '03 Mix Favorit',
    leftPageNo: '05',
    rightPageNo: '06',
  },
  {
    id: 'lapak',
    tabLabel: '04 Harga & Cabang',
    leftPageNo: '07',
    rightPageNo: '08',
  },
];

interface FavoriteMixRecipe {
  id: string;
  title: string;
  mixDetail: string;
  badge: string;
  menuId: string;
  variantId: string;
  price: number;
  note: string;
  image: string;
}

const FAVORITE_MIXES_LEFT: FavoriteMixRecipe[] = [
  {
    id: 'mix-tako-pelajar',
    title: 'Takoyaki Isi 10',
    mixDetail: 'Mix Tako & Keju + Extra Mayo Pedas',
    badge: 'FAVORIT RAME',
    menuId: 'takoyaki',
    variantId: 'tako-10',
    price: 20000,
    note: 'Isian: Mix Tako & Keju • Extra Mayo + Pedas',
    image: '/images/takoyaki.jpg',
  },
  {
    id: 'mix-corndog-takeaway',
    title: 'Corndog Sosis Moza',
    mixDetail: 'Saus Dipisah — kulit tetap renyah di jalan',
    badge: 'ANTI LEMBEK',
    menuId: 'corndog',
    variantId: 'corn-sosis',
    price: 15000,
    note: 'Saus Dipisah (Tomat + Mayo + Pedas)',
    image: '/images/corndog.jpg',
  },
  {
    id: 'mix-dimsum-chilli',
    title: 'Dimsum Mix 4 Pcs',
    mixDetail: 'Campur 4 varian + Extra Chilli Oil wangi',
    badge: 'COCOK HUJAN',
    menuId: 'dimsum',
    variantId: 'dim-mix',
    price: 20000,
    note: 'Isian: Dimsum Mix • Extra Chilli Oil (+2K)',
    image: '/images/dimsum.jpg',
  },
];

const FAVORITE_MIXES_RIGHT: FavoriteMixRecipe[] = [
  {
    id: 'mix-topokki-nampol',
    title: 'Topokki Odeng + Moza',
    mixDetail: 'Kuah Gochujang pedas nampol + keju lumer',
    badge: 'TIM PEDAS',
    menuId: 'topokki',
    variantId: 'topo-moza',
    price: 25000,
    note: 'Pedas Nampol + Saus Banyak',
    image: '/images/topokki.jpg',
  },
  {
    id: 'mix-okono-keluarga',
    title: 'Okonomiyaki Moza',
    mixDetail: 'Tomat & Mayo creamy — 0% pedas, ramah anak',
    badge: 'RAMAH ANAK',
    menuId: 'okonomiyaki',
    variantId: 'okono-moza',
    price: 30000,
    note: 'Tomat + Mayo (Tidak Pedas)',
    image: '/images/okonomiyaki.jpg',
  },
  {
    id: 'mix-bungeo-manis',
    title: 'Bungeoppang 2 Pcs',
    mixDetail: 'Mix 1 Coklat lumer + 1 Keju gurih hangat',
    badge: 'MANIS HANGAT',
    menuId: 'bungeoppang',
    variantId: 'bung-2pcs',
    price: 15000,
    note: 'Mix Coklat & Keju',
    image: '/images/bungeoppang.jpg',
  },
];

const SAUCES_GUIDE = [
  {
    name: 'Tomat & Mayo Creamy',
    tag: '0% Pedas',
    tagStyle: 'bg-emerald-100 text-emerald-800',
    shortDesc: 'Gurih manis lembut, aman buat anak-anak.',
  },
  {
    name: 'Saus Pedas Khantako',
    tag: 'Pedas Pas',
    tagStyle: 'bg-amber-100 text-amber-900',
    shortDesc: 'Cocok untuk Takoyaki, Okonomiyaki & Corndog.',
  },
  {
    name: 'Kuah Gochujang Seoul',
    tag: 'Pedas Pekat',
    tagStyle: 'bg-rose-100 text-rose-800',
    shortDesc: 'Saus Korea kental pedas-manis untuk Topokki.',
  },
  {
    name: 'Extra Chilli Oil (+2K)',
    tag: 'Pedas Wangi',
    tagStyle: 'bg-rose-100 text-rose-800',
    shortDesc: 'Minyak cabai bawang khusus teman Dimsum.',
  },
  {
    name: 'Katsuobushi & Mozarella',
    tag: 'Topping',
    tagStyle: 'bg-[#EAA221]/25 text-[#6D4200]',
    shortDesc: 'Serutan cakalang hangat & keju tarik molor.',
  },
];

const INGREDIENT_CHIPS = [
  {
    title: 'Isian Gurih (Halal)',
    chips: ['Tako (Gurita)', 'Mozarella Molor', 'Beef Slice', 'Crabstick', 'Sosis', 'Kol Segar'],
  },
  {
    title: 'Dimsum & Street Korea',
    chips: ['Siomay Ayam', 'Siomay Seafood', 'Kulit Tahu', 'Nori', 'Hisitkau', 'Tteok & Odeng'],
  },
  {
    title: 'Isian Manis (Bungeoppang)',
    chips: ['Coklat Lumer', 'Keju Gurih', 'Redbean Korea', 'Bisa Mix 2 Rasa'],
  },
];

interface ActiveFlip {
  fromIdx: number;
  toIdx: number;
  dir: 'next' | 'prev';
}

export const CravingSection: React.FC = () => {
  const { addItem, setIsSmartPickOpen } = useCart();
  const [spreadIdx, setSpreadIdx] = useState(0);
  const [flip, setFlip] = useState<ActiveFlip | null>(null);
  const [hoverCorner, setHoverCorner] = useState<'left' | 'right' | null>(null);
  const [coverOpened, setCoverOpened] = useState(false);
  const [isManuallyClosed, setIsManuallyClosed] = useState(false);
  const [openSequenceKey, setOpenSequenceKey] = useState(0);
  const [addedRecipeId, setAddedRecipeId] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(true);

  const bookRef = useRef<HTMLDivElement>(null);
  const isBookInView = useInView(bookRef, { once: false, amount: 0.22 });
  const dragOriginRef = useRef<{ x: number; dir: 'next' | 'prev' } | null>(null);
  const isAnimatingRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Theatrical auto-open on view: pause briefly so user sees the centered 3D leather cover, then swing open with fluttering pages
  useEffect(() => {
    if (!isBookInView) {
      const resetTimer = window.setTimeout(() => {
        setCoverOpened(false);
        setIsManuallyClosed(false);
      }, 160);
      return () => window.clearTimeout(resetTimer);
    }

    if (isManuallyClosed) return;

    const openTimer = window.setTimeout(() => {
      setCoverOpened(true);
      setOpenSequenceKey((k) => k + 1);
    }, 650);
    return () => window.clearTimeout(openTimer);
  }, [isBookInView, isManuallyClosed]);

  const handleToggleCover = () => {
    if (coverOpened) {
      setFlip(null);
      setIsManuallyClosed(true);
      setCoverOpened(false);
    } else {
      setIsManuallyClosed(false);
      setCoverOpened(true);
      setOpenSequenceKey((k) => k + 1);
    }
  };

  const flipProgress = useMotionValue(0);
  const nextRotateY = useTransform(flipProgress, [0, 1], [0, -180]);
  const prevRotateY = useTransform(flipProgress, [0, 1], [0, 180]);
  const nextSkewY = useTransform(flipProgress, [0, 0.35, 0.65, 1], [0, -4.5, 4.5, 0]);
  const prevSkewY = useTransform(flipProgress, [0, 0.35, 0.65, 1], [0, 4.5, -4.5, 0]);
  const leafLiftZ = useTransform(flipProgress, [0, 0.5, 1], [2, 34, 2]);
  const castShadowOpacity = useTransform(flipProgress, [0, 0.5, 1], [0, 0.32, 0]);
  const sheenOpacity = useTransform(flipProgress, [0, 0.48, 0.52, 1], [0, 0.35, 0.35, 0]);

  const turnTo = (nextIdx: number) => {
    if (isAnimatingRef.current) return;
    const bounded = Math.max(0, Math.min(GUIDE_SPREADS.length - 1, nextIdx));
    if (bounded === spreadIdx) return;

    const dir: 'next' | 'prev' = bounded > spreadIdx ? 'next' : 'prev';
    isAnimatingRef.current = true;
    setHoverCorner(null);
    flipProgress.set(0);
    setFlip({ fromIdx: spreadIdx, toIdx: bounded, dir });

    animate(flipProgress, 1, {
      duration: 0.72,
      ease: [0.32, 0.08, 0.24, 1],
      onComplete: () => {
        setSpreadIdx(bounded);
        setFlip(null);
        flipProgress.set(0);
        isAnimatingRef.current = false;
      },
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isAnimatingRef.current || !coverOpened) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, select')) return;

    const rect = bookRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX > 0.5 && spreadIdx < GUIDE_SPREADS.length - 1) {
      dragOriginRef.current = { x: e.clientX, dir: 'next' };
    } else if (relX <= 0.5 && spreadIdx > 0) {
      dragOriginRef.current = { x: e.clientX, dir: 'prev' };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragOriginRef.current;
    if (!drag || isAnimatingRef.current) return;
    const dx = e.clientX - drag.x;

    if (drag.dir === 'next' && dx < -12) {
      if (!flip) {
        setFlip({ fromIdx: spreadIdx, toIdx: spreadIdx + 1, dir: 'next' });
      }
      const p = Math.min(1, Math.max(0, -dx / 260));
      flipProgress.set(p);
    } else if (drag.dir === 'prev' && dx > 12) {
      if (!flip) {
        setFlip({ fromIdx: spreadIdx, toIdx: spreadIdx - 1, dir: 'prev' });
      }
      const p = Math.min(1, Math.max(0, dx / 260));
      flipProgress.set(p);
    }
  };

  const finishDrag = () => {
    const drag = dragOriginRef.current;
    dragOriginRef.current = null;
    if (!drag || !flip) return;

    const current = flipProgress.get();
    isAnimatingRef.current = true;

    if (current > 0.34) {
      animate(flipProgress, 1, {
        duration: 0.42,
        ease: [0.22, 1, 0.36, 1],
        onComplete: () => {
          setSpreadIdx(flip.toIdx);
          setFlip(null);
          flipProgress.set(0);
          isAnimatingRef.current = false;
        },
      });
    } else {
      animate(flipProgress, 0, {
        duration: 0.32,
        ease: [0.22, 1, 0.36, 1],
        onComplete: () => {
          setFlip(null);
          isAnimatingRef.current = false;
        },
      });
    }
  };

  const handleTryMix = (recipe: FavoriteMixRecipe) => {
    addItem(recipe.menuId, recipe.variantId, 1, recipe.note);
    setAddedRecipeId(recipe.id);
    setTimeout(() => setAddedRecipeId((prev) => (prev === recipe.id ? null : prev)), 1500);
  };

  const scrollToTray = () => {
    const el = document.getElementById('rakit-jajan');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const renderLeftPage = (sp: GuideSpread) => {
    if (sp.id === 'bahan') {
      return (
        <div className="flex h-full flex-col justify-between p-2.5 sm:p-5 lg:p-8">
          <div>
            <div className="flex items-center justify-between gap-1 border-b border-dashed border-[#5A3921]/25 pb-1.5 lg:pb-3">
              <span className="truncate font-mono-receipt text-[7px] font-extrabold tracking-[0.1em] text-[#C92A2A] uppercase sm:text-[9px] lg:text-[11px] lg:tracking-[0.18em]">
                BUKU KHANTAKO
              </span>
              <span className="shrink-0 rounded-full bg-emerald-100 px-1.5 py-0.5 font-mono-receipt text-[6.5px] font-extrabold text-emerald-900 lg:px-3 lg:text-[10px]">
                HALAL
              </span>
            </div>

            <div className="mt-2 flex items-center gap-1.5 lg:mt-5 lg:gap-3.5">
              <div className="shrink-0 rounded-lg border border-[#161412] bg-white p-1 shadow-[2px_2px_0px_#EAA221] lg:rounded-2xl lg:border-2 lg:p-2 lg:shadow-[3px_3px_0px_#EAA221]">
                <KhantakoLogo className="h-6 w-auto sm:h-9 lg:h-12" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-[11px] leading-[1.05] text-[#161412] uppercase sm:text-xl lg:text-3xl">
                  JANJI DAPUR
                </h3>
                <p className="mt-0.5 text-[7.5px] leading-tight font-semibold text-[#5A3921] lg:mt-1 lg:text-xs">
                  3 hal utama:
                </p>
              </div>
            </div>

            <div className="mt-2 space-y-1.5 lg:mt-5 lg:space-y-3">
              {[
                {
                  icon: ShieldCheck,
                  title: '100% Halal',
                  desc: 'Bahan segar pilihan harian.',
                },
                {
                  icon: Flame,
                  title: 'Masak Dadakan',
                  desc: 'Baru dipanggang saat dipesan.',
                },
                {
                  icon: Sparkles,
                  title: 'Bebas Mix',
                  desc: 'Atur isian & saus sendiri.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-center gap-1.5 rounded-lg border border-[#161412]/10 bg-[#F6EFE2] p-1.5 lg:gap-3.5 lg:rounded-2xl lg:p-3.5"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#C92A2A] text-white shadow-sm lg:h-10 lg:w-10 lg:rounded-xl">
                      <Icon className="h-3 w-3 lg:h-5 lg:w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[8.5px] leading-tight font-extrabold text-[#161412] lg:text-sm">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[7px] font-medium text-[#3A2B22] lg:line-clamp-none lg:text-xs">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between gap-1 border-t border-dashed border-[#5A3921]/20 pt-1.5 lg:mt-5 lg:gap-3 lg:pt-3.5">
            <button
              type="button"
              onClick={() => turnTo(1)}
              className="truncate rounded-full bg-[#161412] px-2 py-1 font-mono-receipt text-[7px] font-bold text-[#F7BE38] transition hover:bg-[#C92A2A] hover:text-white lg:px-4 lg:py-1.5 lg:text-[11px]"
            >
              Saus →
            </button>
            <span className="shrink-0 whitespace-nowrap font-mono-receipt text-[7.5px] font-bold text-[#5A3921]/65 lg:text-xs">
              {sp.leftPageNo}
            </span>
          </div>
        </div>
      );
    }

    if (sp.id === 'saus') {
      return (
        <div className="flex h-full flex-col justify-between p-2.5 sm:p-5 lg:p-8">
          <div>
            <div className="flex items-center justify-between gap-1 border-b border-dashed border-[#5A3921]/25 pb-1.5 lg:pb-3">
              <span className="inline-flex items-center gap-1 truncate font-mono-receipt text-[7px] font-extrabold tracking-[0.1em] text-[#C92A2A] uppercase lg:text-[11px] lg:tracking-[0.18em]">
                <Droplets className="hidden h-3.5 w-3.5 lg:inline" />
                SAUS &amp; TOP
              </span>
              <span className="shrink-0 pr-1.5 font-mono-receipt text-[6.5px] font-bold text-[#5A3921] lg:pr-0 lg:text-[10px]">
                5 SAUS
              </span>
            </div>

            <h3 className="font-display mt-2 text-[11px] leading-none text-[#161412] uppercase sm:text-xl lg:mt-3.5 lg:text-3xl">
              SAUS KHAS
            </h3>

            <div className="mt-2 space-y-1 lg:mt-4 lg:space-y-2.5">
              {SAUCES_GUIDE.map((s) => (
                <div
                  key={s.name}
                  className="rounded-lg border border-[#161412]/10 bg-[#F6EFE2] px-1.5 py-1 lg:rounded-2xl lg:px-4 lg:py-2.5"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[7.5px] font-extrabold text-[#161412] lg:text-[13px]">
                      {s.name}
                    </span>
                    <span
                      className={`hidden shrink-0 rounded-full px-2.5 py-0.5 font-mono-receipt text-[10px] font-extrabold lg:inline-block ${s.tagStyle}`}
                    >
                      {s.tag}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[6.5px] font-medium text-[#3A2B22] lg:line-clamp-none lg:text-xs">
                    {s.shortDesc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between gap-1 border-t border-dashed border-[#5A3921]/20 pt-1.5 lg:mt-4 lg:pt-3.5">
            <span className="truncate text-[7px] font-semibold text-[#5A3921] lg:text-xs">
              Bebas atur saus
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono-receipt text-[7.5px] font-bold text-[#5A3921]/65 lg:text-xs">
              {sp.leftPageNo}
            </span>
          </div>
        </div>
      );
    }

    if (sp.id === 'mix') {
      return (
        <div className="flex h-full flex-col justify-between p-2.5 sm:p-5 lg:p-8">
          <div>
            <div className="flex items-center justify-between gap-1 border-b border-dashed border-[#5A3921]/25 pb-1.5 lg:pb-3">
              <span className="truncate font-mono-receipt text-[7px] font-extrabold tracking-[0.1em] text-[#C92A2A] uppercase lg:text-[11px] lg:tracking-[0.18em]">
                MIX FAVORIT
              </span>
              <span className="shrink-0 rounded-full bg-[#EAA221]/25 px-1.5 py-0.5 font-mono-receipt text-[6.5px] font-extrabold text-[#6D4200] lg:px-2.5 lg:text-[10px]">
                1-KLIK
              </span>
            </div>

            <h3 className="font-display mt-2 text-[11px] leading-none text-[#161412] uppercase sm:text-xl lg:mt-3.5 lg:text-3xl">
              SERING DIRACIK
            </h3>

            <div className="mt-2 space-y-1.5 lg:mt-4 lg:space-y-3">
              {FAVORITE_MIXES_LEFT.map((rec) => {
                const isAdded = addedRecipeId === rec.id;
                return (
                  <div
                    key={rec.id}
                    className="flex items-center gap-1.5 rounded-lg border border-[#161412]/10 bg-[#F6EFE2] p-1.5 lg:gap-3.5 lg:rounded-2xl lg:p-3"
                  >
                    <img
                      src={rec.image}
                      alt={rec.title}
                      draggable={false}
                      className="h-8 w-8 shrink-0 rounded-md border border-white object-cover shadow lg:h-14 lg:w-14 lg:rounded-xl lg:border-2"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="hidden rounded bg-[#C92A2A] px-2 py-0.5 font-mono-receipt text-[9px] font-extrabold text-white lg:inline-block">
                        {rec.badge}
                      </span>
                      <p className="truncate text-[8px] leading-tight font-extrabold text-[#161412] lg:mt-1 lg:text-sm">
                        {rec.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[6.5px] font-medium text-[#3A2B22] lg:line-clamp-none lg:text-xs">
                        {rec.mixDetail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTryMix(rec)}
                      className={`inline-flex shrink-0 flex-col items-center justify-center rounded-md px-1.5 py-1 text-[7px] font-extrabold shadow-sm transition lg:rounded-xl lg:px-3 lg:py-2 lg:text-[11px] ${
                        isAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#161412] text-[#F7BE38] hover:bg-[#C92A2A] hover:text-white'
                      }`}
                    >
                      {isAdded ? <Check className="h-2.5 w-2.5 lg:h-4 lg:w-4" /> : <Plus className="h-2.5 w-2.5 lg:h-4 lg:w-4" />}
                      <span className="font-mono-receipt lg:mt-0.5">{formatK(rec.price)}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between gap-1 border-t border-dashed border-[#5A3921]/20 pt-1.5 lg:mt-4 lg:pt-3.5">
            <span className="truncate text-[7px] font-semibold text-[#5A3921] lg:text-xs">
              Klik + masuk Nampan
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono-receipt text-[7.5px] font-bold text-[#5A3921]/65 lg:text-xs">
              {sp.leftPageNo}
            </span>
          </div>
        </div>
      );
    }

    // Spread 4 Left: Clean High-Contrast Comparison
    return (
      <div className="flex h-full flex-col justify-between p-2.5 sm:p-5 lg:p-8">
        <div>
          <div className="flex items-center justify-between gap-1 border-b border-dashed border-[#5A3921]/25 pb-1.5 lg:pb-3">
            <span className="truncate font-mono-receipt text-[7px] font-extrabold tracking-[0.1em] text-[#C92A2A] uppercase lg:text-[11px] lg:tracking-[0.18em]">
              KEUNTUNGAN
            </span>
            <span className="shrink-0 rounded-full bg-[#161412] px-1.5 py-0.5 font-mono-receipt text-[6.5px] font-bold text-[#F7BE38] lg:px-2.5 lg:text-[10px]">
              LAPAK
            </span>
          </div>

          <h3 className="font-display mt-2 text-[11px] leading-none text-[#161412] uppercase sm:text-xl lg:mt-3.5 lg:text-3xl">
            WEB VS OJOL
          </h3>

          <div className="mt-2 overflow-hidden rounded-lg border border-[#161412] bg-white lg:mt-4 lg:rounded-2xl lg:border-2">
            <div className="grid grid-cols-12 bg-[#161412] px-1.5 py-1 font-mono-receipt text-[6.5px] font-extrabold text-[#F7BE38] uppercase lg:px-4 lg:py-2.5 lg:text-[11px]">
              <span className="col-span-4">Poin</span>
              <span className="col-span-4">Web</span>
              <span className="col-span-4 text-white/65">Ojol</span>
            </div>
            {[
              { label: 'Harga', web: 'Asli lapak', ojol: '+Biaya' },
              { label: 'Mix', web: 'Bebas', ojol: 'Terbatas' },
              { label: 'Patungan', web: 'Otomatis', ojol: 'Manual' },
              { label: 'Bayar', web: 'Di kasir', ojol: 'Saldo' },
            ].map((row, idx) => (
              <div
                key={row.label}
                className={`grid grid-cols-12 items-center gap-0.5 px-1.5 py-1.5 text-[6.5px] lg:gap-2 lg:px-4 lg:py-3 lg:text-xs ${
                  idx > 0 ? 'border-t border-dashed border-[#161412]/15' : ''
                }`}
              >
                <span className="col-span-4 truncate font-extrabold text-[#161412]">{row.label}</span>
                <span className="col-span-4 truncate font-bold text-emerald-700">✓ {row.web}</span>
                <span className="col-span-4 truncate font-medium text-[#5A3921]/75">{row.ojol}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between gap-1 border-t border-dashed border-[#5A3921]/20 pt-1.5 lg:mt-4 lg:pt-3.5">
          <span className="truncate text-[7px] font-semibold text-[#5A3921] lg:text-xs">
            Bayar di kasir
          </span>
          <span className="shrink-0 whitespace-nowrap font-mono-receipt text-[7.5px] font-bold text-[#5A3921]/65 lg:text-xs">
            {sp.leftPageNo}
          </span>
        </div>
      </div>
    );
  };

  const renderRightPage = (sp: GuideSpread) => {
    if (sp.id === 'bahan') {
      return (
        <div className="flex h-full flex-col justify-between p-2.5 sm:p-5 lg:p-8">
          <div>
            <div className="flex items-center justify-between gap-1 border-b border-dashed border-[#5A3921]/25 pb-1.5 lg:pb-3">
              <span className="inline-flex items-center gap-1 truncate font-mono-receipt text-[7px] font-extrabold tracking-[0.1em] text-[#C92A2A] uppercase lg:text-[11px] lg:tracking-[0.18em]">
                <Layers className="hidden h-3.5 w-3.5 lg:inline" />
                BAHAN ASLI
              </span>
              <span className="shrink-0 font-mono-receipt text-[6.5px] font-bold text-[#5A3921] lg:text-[10px]">
                7 MENU
              </span>
            </div>

            <h3 className="font-display mt-2 text-[11px] leading-none text-[#161412] uppercase sm:text-xl lg:mt-3.5 lg:text-3xl">
              ISIAN UTAMA
            </h3>

            <div className="mt-2 space-y-1.5 lg:mt-4 lg:space-y-3">
              {INGREDIENT_CHIPS.map((grp) => (
                <div
                  key={grp.title}
                  className="rounded-lg border border-[#161412]/10 bg-[#F6EFE2] p-1.5 lg:rounded-2xl lg:p-3.5"
                >
                  <p className="truncate font-mono-receipt text-[7px] font-extrabold tracking-wider text-[#C92A2A] uppercase lg:text-[11px]">
                    {grp.title}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1 lg:mt-2 lg:gap-1.5">
                    {grp.chips.slice(0, 4).map((chip) => (
                      <span
                        key={chip}
                        className="rounded border border-[#161412]/15 bg-white px-1 py-0.5 text-[6.5px] font-bold text-[#161412] shadow-2xs lg:rounded-lg lg:px-2.5 lg:py-1 lg:text-xs"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between gap-1 border-t border-dashed border-[#5A3921]/20 pt-1.5 lg:mt-5 lg:gap-3 lg:pt-3.5">
            <button
              type="button"
              onClick={() => turnTo(1)}
              className="inline-flex items-center gap-0.5 truncate text-[7.5px] font-extrabold text-[#C92A2A] hover:underline lg:text-xs"
            >
              Panduan Saus →
            </button>
            <span className="shrink-0 whitespace-nowrap font-mono-receipt text-[7.5px] font-bold text-[#5A3921]/65 lg:text-xs">
              {sp.rightPageNo}
            </span>
          </div>
        </div>
      );
    }

    if (sp.id === 'saus') {
      return (
        <div className="flex h-full flex-col justify-between p-2.5 sm:p-5 lg:p-8">
          <div>
            <div className="flex items-center justify-between gap-1 border-b border-dashed border-[#5A3921]/25 pb-1.5 lg:pb-3">
              <span className="truncate font-mono-receipt text-[7px] font-extrabold tracking-[0.1em] text-[#C92A2A] uppercase lg:text-[11px] lg:tracking-[0.18em]">
                TIPS SAUS
              </span>
              <span className="shrink-0 font-mono-receipt text-[6.5px] font-bold text-[#5A3921] lg:text-[10px]">
                GRATIS
              </span>
            </div>

            <h3 className="font-display mt-2 text-[11px] leading-none text-[#161412] uppercase sm:text-xl lg:mt-3.5 lg:text-3xl">
              PAS DI LIDAH
            </h3>

            <div className="mt-2 space-y-1.5 lg:mt-4 lg:space-y-3">
              {[
                {
                  num: '01',
                  title: 'Dibawa pulang?',
                  desc: 'Saus Dipisah biar renyah.',
                },
                {
                  num: '02',
                  title: 'Buat anak?',
                  desc: 'Tomat + Mayo, 0% pedas.',
                },
                {
                  num: '03',
                  title: 'Bareng teman?',
                  desc: 'Mix 2–4 isian 1 box.',
                },
              ].map((tip) => (
                <div
                  key={tip.num}
                  className="flex items-center gap-1.5 rounded-lg border border-[#161412]/10 bg-[#F6EFE2] p-1.5 lg:gap-3.5 lg:rounded-2xl lg:p-3.5"
                >
                  <span className="font-display flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#161412] text-[8.5px] text-[#F7BE38] lg:h-10 lg:w-10 lg:rounded-xl lg:text-base">
                    {tip.num}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[8.5px] font-extrabold text-[#161412] lg:text-sm">
                      {tip.title}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[7px] font-medium text-[#3A2B22] lg:line-clamp-none lg:text-xs">
                      {tip.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between gap-1 border-t border-dashed border-[#5A3921]/20 pt-1.5 lg:mt-4 lg:gap-3 lg:pt-3.5">
            <button
              type="button"
              onClick={scrollToTray}
              className="inline-flex items-center gap-0.5 rounded-full bg-[#EAA221] px-2 py-1 text-[7px] font-extrabold text-[#161412] shadow transition hover:bg-[#161412] hover:text-[#F7BE38] lg:gap-1.5 lg:px-4 lg:py-2 lg:text-xs"
            >
              Coba Mix
              <ArrowDown className="h-2.5 w-2.5 lg:h-3.5 lg:w-3.5" />
            </button>
            <span className="shrink-0 whitespace-nowrap font-mono-receipt text-[7.5px] font-bold text-[#5A3921]/65 lg:text-xs">
              {sp.rightPageNo}
            </span>
          </div>
        </div>
      );
    }

    if (sp.id === 'mix') {
      return (
        <div className="flex h-full flex-col justify-between p-2.5 sm:p-5 lg:p-8">
          <div>
            <div className="flex items-center justify-between gap-1 border-b border-dashed border-[#5A3921]/25 pb-1.5 lg:pb-3">
              <span className="truncate font-mono-receipt text-[7px] font-extrabold tracking-[0.1em] text-[#C92A2A] uppercase lg:text-[11px] lg:tracking-[0.18em]">
                LUMER &amp; MANIS
              </span>
              <span className="shrink-0 rounded-full bg-[#C92A2A]/12 px-1.5 py-0.5 font-mono-receipt text-[6.5px] font-extrabold text-[#C92A2A] lg:px-2.5 lg:text-[10px]">
                REKOM
              </span>
            </div>

            <h3 className="font-display mt-2 text-[11px] leading-none text-[#161412] uppercase sm:text-xl lg:mt-3.5 lg:text-3xl">
              TIM KEJU &amp; MANIS
            </h3>

            <div className="mt-2 space-y-1.5 lg:mt-4 lg:space-y-3">
              {FAVORITE_MIXES_RIGHT.map((rec) => {
                const isAdded = addedRecipeId === rec.id;
                return (
                  <div
                    key={rec.id}
                    className="flex items-center gap-1.5 rounded-lg border border-[#161412]/10 bg-[#F6EFE2] p-1.5 lg:gap-3.5 lg:rounded-2xl lg:p-3"
                  >
                    <img
                      src={rec.image}
                      alt={rec.title}
                      draggable={false}
                      className="h-8 w-8 shrink-0 rounded-md border border-white object-cover shadow lg:h-14 lg:w-14 lg:rounded-xl lg:border-2"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="hidden rounded bg-[#161412] px-2 py-0.5 font-mono-receipt text-[9px] font-extrabold text-[#F7BE38] lg:inline-block">
                        {rec.badge}
                      </span>
                      <p className="truncate text-[8px] leading-tight font-extrabold text-[#161412] lg:mt-1 lg:text-sm">
                        {rec.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[6.5px] font-medium text-[#3A2B22] lg:line-clamp-none lg:text-xs">
                        {rec.mixDetail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTryMix(rec)}
                      className={`inline-flex shrink-0 flex-col items-center justify-center rounded-md px-1.5 py-1 text-[7px] font-extrabold shadow-sm transition lg:rounded-xl lg:px-3 lg:py-2 lg:text-[11px] ${
                        isAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#EAA221] text-[#161412] hover:bg-[#161412] hover:text-[#F7BE38]'
                      }`}
                    >
                      {isAdded ? <Check className="h-2.5 w-2.5 lg:h-4 lg:w-4" /> : <Plus className="h-2.5 w-2.5 lg:h-4 lg:w-4" />}
                      <span className="font-mono-receipt lg:mt-0.5">{formatK(rec.price)}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between gap-1 border-t border-dashed border-[#5A3921]/20 pt-1.5 lg:mt-4 lg:gap-3 lg:pt-3.5">
            <button
              type="button"
              onClick={() => setIsSmartPickOpen(true)}
              className="inline-flex items-center gap-0.5 rounded-full bg-[#161412] px-2 py-1 text-[7px] font-extrabold text-[#F7BE38] transition hover:bg-[#C92A2A] hover:text-white lg:gap-1.5 lg:px-4 lg:py-2 lg:text-xs"
            >
              <Sparkles className="h-2.5 w-2.5 lg:h-3.5 lg:w-3.5" />
              Smart Pick
            </button>
            <span className="shrink-0 whitespace-nowrap font-mono-receipt text-[7.5px] font-bold text-[#5A3921]/65 lg:text-xs">
              {sp.rightPageNo}
            </span>
          </div>
        </div>
      );
    }

    // Spread 4 Right: Clean 5 Branches
    return (
      <div className="flex h-full flex-col justify-between p-2.5 sm:p-5 lg:p-7">
        <div>
          <div className="flex items-center justify-between gap-1 border-b border-dashed border-[#5A3921]/25 pb-1.5 lg:pb-2.5">
            <span className="inline-flex items-center gap-0.5 truncate font-mono-receipt text-[7px] font-extrabold tracking-[0.1em] text-[#C92A2A] uppercase lg:gap-1.5 lg:text-[11px] lg:tracking-[0.18em]">
              <MapPin className="hidden h-3.5 w-3.5 lg:inline" />
              5 CABANG
            </span>
            <span className="shrink-0 font-mono-receipt text-[6.5px] font-bold text-[#5A3921] lg:text-[10px]">
              BDG
            </span>
          </div>

          <h3 className="font-display mt-2 text-[11px] leading-none text-[#161412] uppercase sm:text-xl lg:mt-3 lg:text-3xl">
            JAM BUKA &amp; WA
          </h3>

          <div className="mt-1.5 space-y-1 lg:mt-3 lg:space-y-2">
            {KHANTAKO_BRANCHES.map((b, idx) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-1 rounded-lg border border-[#161412]/10 bg-[#F6EFE2] px-1.5 py-1 lg:gap-2 lg:rounded-xl lg:px-3 lg:py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-[7.5px] font-extrabold text-[#161412] lg:text-[12px]">
                    0{idx + 1}. {b.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-0.5 truncate font-mono-receipt text-[6.5px] font-bold text-[#5A3921] lg:gap-1 lg:text-[10px]">
                    <Clock className="hidden h-3 w-3 shrink-0 text-[#C92A2A] lg:inline" />
                    {b.hours}
                  </p>
                </div>
                <span className="hidden shrink-0 rounded-lg bg-[#161412] px-2 py-1 font-mono-receipt text-[10px] font-bold text-[#F7BE38] lg:inline-block">
                  {b.whatsappDisplay}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between gap-1 border-t border-dashed border-[#5A3921]/20 pt-1.5 lg:mt-4 lg:gap-3 lg:pt-3.5">
          <button
            type="button"
            onClick={scrollToTray}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#C92A2A] px-2 py-1 text-[7px] font-extrabold tracking-wider text-white uppercase shadow-md transition hover:bg-[#161412] hover:text-[#F7BE38] lg:gap-2 lg:px-5 lg:py-2.5 lg:text-xs"
          >
            Rakit Nampan
            <ArrowDown className="h-2.5 w-2.5 lg:h-3.5 lg:w-3.5" />
          </button>
          <span className="shrink-0 whitespace-nowrap font-mono-receipt text-[7.5px] font-bold text-[#5A3921]/65 lg:text-xs">
            {sp.rightPageNo}
          </span>
        </div>
      </div>
    );
  };

  const activeSpread = GUIDE_SPREADS[spreadIdx];
  const baseLeftSpread =
    flip && flip.dir === 'prev' ? GUIDE_SPREADS[flip.toIdx] : activeSpread;
  const baseRightSpread =
    flip && flip.dir === 'next' ? GUIDE_SPREADS[flip.toIdx] : activeSpread;

  const activeTabIndex = flip ? flip.toIdx : spreadIdx;

  return (
    <section
      id="craving"
      className="relative overflow-hidden bg-gradient-to-b from-[#F6EFE2] via-[#FAF3E6] to-[#F6EFE2] py-10 sm:py-16 lg:py-22"
    >
      {/* Feathered Japanese Seigaiha Background Pattern */}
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

      {/* Flanking Japanese Woodblock Stamps */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-6 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#C92A2A]/35 bg-[#FFFDF9]/70 font-black text-[#C92A2A]/70 shadow-sm">
          味
        </div>
        <span className="h-14 w-[1.5px] bg-gradient-to-b from-[#C92A2A]/40 to-transparent" />
        <span className="font-mono-receipt text-[11px] font-bold tracking-[0.36em] text-[#5A3921]/45 uppercase [writing-mode:vertical-rl]">
          素材とソース • PANDUAN RASA
        </span>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-6 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex"
      >
        <span className="font-mono-receipt text-[11px] font-bold tracking-[0.36em] text-[#5A3921]/45 uppercase [writing-mode:vertical-rl]">
          KHANTAKO • 100% HALAL
        </span>
        <span className="h-14 w-[1.5px] bg-gradient-to-t from-[#EAA221]/50 to-transparent" />
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#EAA221]/55 bg-[#FFFDF9]/70 font-black text-[#9E1B1F]/70 shadow-sm">
          焼
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mb-4 flex flex-col items-center justify-between gap-2.5 text-center sm:mb-8 sm:flex-row sm:gap-4 sm:text-left">
          <ScrollReveal direction="up" distance={44}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C92A2A]/10 px-2.5 py-0.5 font-mono-receipt text-[9px] font-bold tracking-[0.16em] text-[#C92A2A] uppercase sm:px-3.5 sm:py-1 sm:text-[11px] sm:tracking-[0.22em]">
              <BookOpen className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              BUKU PANDUAN 3D
            </span>
            <h2 className="font-display mt-1.5 text-[24px] leading-none text-[#161412] uppercase sm:mt-2 sm:text-5xl lg:text-6xl">
              PANDUAN RASA{' '}
              <span className="font-serif-italic font-normal lowercase text-[#C92A2A]">
                khantako
              </span>
            </h2>
          </ScrollReveal>

          <ScrollReveal direction="up" distance={40} delay={0.1}>
            <button
              type="button"
              onClick={() => setIsSmartPickOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#161412] px-3.5 py-2 text-[10px] font-extrabold tracking-wider text-[#F7BE38] uppercase shadow-xl transition hover:bg-[#C92A2A] hover:text-white sm:gap-2 sm:px-5 sm:py-3 sm:text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Bingung Pilih? Smart Pick
            </button>
          </ScrollReveal>
        </div>

        {/* CHAPTER BOOKMARK TABS + COVER REPLAY TOGGLE */}
        <ScrollReveal direction="up" distance={34} delay={0.14}>
          <div
            style={{
              maskImage:
                'linear-gradient(to right, black 0%, black 90%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to right, black 0%, black 90%, transparent 100%)',
            }}
            className="no-scrollbar mx-auto flex max-w-5xl items-end justify-start gap-1.5 overflow-x-auto px-3 pr-6 sm:justify-center sm:pr-3"
          >
          {GUIDE_SPREADS.map((sp, idx) => {
            const isActive = idx === activeTabIndex;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  if (!coverOpened) {
                    setIsManuallyClosed(false);
                    setCoverOpened(true);
                    setOpenSequenceKey((k) => k + 1);
                  }
                  turnTo(idx);
                }}
                className={`shrink-0 rounded-t-xl px-2.5 py-1.5 font-mono-receipt text-[8.5px] font-bold tracking-wider uppercase transition-all sm:rounded-t-2xl sm:px-4 sm:py-2 sm:text-[11px] ${
                  isActive && coverOpened
                    ? 'translate-y-0 bg-[#3B1E16] text-[#F7BE38] shadow-md ring-1 ring-[#EAA221]/50'
                    : 'translate-y-1 bg-[#E9DEC9] text-[#5A3921] hover:translate-y-0 hover:bg-[#EAA221] hover:text-[#161412]'
                }`}
              >
                {sp.tabLabel}
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleToggleCover}
            title={coverOpened ? 'Tutup buku untuk putar ulang animasi buka' : 'Buka sampul buku 3D'}
            className="ml-1 shrink-0 translate-y-0.5 rounded-t-xl border border-[#EAA221]/40 bg-[#161412] px-2.5 py-1.5 font-mono-receipt text-[8.5px] font-extrabold tracking-wider text-[#F7BE38] uppercase transition hover:translate-y-0 hover:bg-[#C92A2A] hover:text-white sm:rounded-t-2xl sm:px-3.5 sm:py-2 sm:text-[10px]"
          >
            {coverOpened ? '↺ Tutup Sampul' : '✦ Buka Buku'}
          </button>
        </div>
        </ScrollReveal>

        {/* ============================================================ */}
        {/* CINEMATIC 3D HARDCOVER OPENING + CASCADE PAPER FLUTTER BOOK  */}
        {/* ============================================================ */}
        <ScrollReveal direction="rise" delay={0.12}>
        <div
          ref={bookRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerLeave={finishDrag}
          className="relative mx-auto max-w-5xl cursor-grab touch-pan-y select-none active:cursor-grabbing"
          style={{ perspective: '2600px' }}
        >
          {/* Dynamic Ground Contact Shadow (compact & centered when closed, spreads wide when opened) */}
          <motion.div
            aria-hidden="true"
            animate={{
              width: !coverOpened ? '50%' : '96%',
              opacity: coverOpened ? 0.38 : 0.52,
              scaleY: coverOpened ? 1 : 1.15,
            }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute -bottom-4 left-1/2 h-8 -translate-x-1/2 rounded-full bg-[#1E0C08] blur-2xl lg:-bottom-5 lg:h-10"
          />

          {/* 3D Book Assembly: Slides from centered closed position (-25% X) into open 2-page spread (0% X) on ALL viewports! */}
          <motion.div
            animate={{
              x: !coverOpened ? '-25%' : '0%',
              rotateX: coverOpened ? 0 : isDesktop ? 8 : 5,
              rotateY: coverOpened ? 0 : isDesktop ? -6 : -4,
              rotateZ: coverOpened ? 0 : isDesktop ? -1.2 : -0.8,
              scale: coverOpened ? 1 : 0.94,
            }}
            transition={{ duration: 1.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative"
          >
            {/* OUTER LEATHER COVER BOARDS — Split so Left Board only appears as the book actually opens! */}
            <div className="relative rounded-[18px] p-1.5 sm:rounded-[24px] sm:p-3 lg:rounded-[28px] lg:p-5" style={{ transformStyle: 'preserve-3d' }}>
              {/* LEFT LEATHER BACKBOARD (hidden while closed so zero ghost half protrudes!) */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                  opacity: coverOpened ? 1 : 0,
                  scaleX: coverOpened ? 1 : 0.92,
                }}
                transition={{
                  duration: 0.45,
                  delay: coverOpened ? 0.38 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: 'right center' }}
                className="pointer-events-none absolute inset-y-0 left-0 z-0 w-1/2 rounded-l-[18px] border-y-2 border-l-2 border-[#EAA221]/35 bg-gradient-to-br from-[#4A2218] via-[#2B130E] to-[#1C0D0A] shadow-[0_20px_45px_rgba(22,20,18,0.32)] sm:rounded-l-[24px] lg:rounded-l-[28px] lg:shadow-[0_28px_60px_rgba(22,20,18,0.32)]"
              />

              {/* RIGHT LEATHER BACKBOARD (always visible: forms the closed book's solid back cover & 3D page-block thickness!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-1/2 rounded-r-[18px] border-y-2 border-r-2 border-[#EAA221]/40 bg-gradient-to-br from-[#4A2218] via-[#2B130E] to-[#1C0D0A] shadow-[0_20px_50px_rgba(22,20,18,0.38)] sm:rounded-r-[24px] lg:rounded-r-[28px] lg:shadow-[0_28px_65px_rgba(22,20,18,0.38)]"
              >
                {/* 3D Layered Cream Page-Block Thickness Edge visible when closed */}
                <motion.div
                  animate={{ opacity: coverOpened ? 0 : 1 }}
                  transition={{ duration: 0.4 }}
                  className="pointer-events-none absolute top-2 -right-[7px] bottom-2 w-[8px] rounded-r-sm border-y border-r border-[#C8B28E] lg:top-3 lg:-right-[10px] lg:bottom-3 lg:w-[11px] lg:rounded-r-md"
                  style={{
                    background:
                      'repeating-linear-gradient(90deg, #F5EBD7 0px, #F5EBD7 1.5px, #D7C29E 1.5px, #D7C29E 3px)',
                    boxShadow: '4px 6px 14px rgba(0,0,0,0.35)',
                  }}
                />
                {/* Embossed Rounded Leather Spine Edge visible on the left of closed cover */}
                <motion.div
                  animate={{ opacity: coverOpened ? 0 : 1 }}
                  transition={{ duration: 0.45 }}
                  className="pointer-events-none absolute inset-y-0 -left-2 w-3.5 rounded-l-lg border-y-2 border-l-2 border-[#EAA221]/45 bg-gradient-to-r from-[#240B0D] via-[#4D1719] to-[#2B1011] shadow-lg lg:-left-3 lg:w-5 lg:rounded-l-xl"
                />
              </div>

              {/* ======================================================= */}
              {/* LAYER A: 3D EMBOSSED HARDCOVER FRONT COVER (SWINGS 180°) */}
              {/* ======================================================= */}
              <motion.div
                initial={false}
                animate={{
                  rotateY: coverOpened ? -180 : 0,
                  opacity: coverOpened ? 0 : 1,
                  z: coverOpened ? 12 : 40,
                }}
                transition={{
                  rotateY: { duration: 1.28, ease: [0.22, 0.9, 0.3, 1] },
                  opacity: {
                    duration: coverOpened ? 0.28 : 0.25,
                    delay: coverOpened ? 1.0 : 0,
                  },
                  z: { duration: 0.6 },
                }}
                style={{
                  transformOrigin: 'left center',
                  transformStyle: 'preserve-3d',
                  pointerEvents: coverOpened ? 'none' : 'auto',
                }}
                onClick={() => {
                  if (!coverOpened) handleToggleCover();
                }}
                className="group absolute inset-y-0 right-0 left-1/2 z-50 w-1/2 cursor-pointer rounded-r-[18px] rounded-l-[6px] sm:rounded-r-[24px] lg:rounded-r-[28px] lg:rounded-l-[10px]"
              >
                {/* FRONT LEATHER FACE */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'translateZ(2px)',
                  }}
                  className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-r-[16px] rounded-l-[6px] border-2 border-[#EAA221]/70 bg-gradient-to-br from-[#621A1D] via-[#3A1013] to-[#1A0809] p-3 text-center text-[#FFFDF9] shadow-[0_20px_50px_rgba(0,0,0,0.58)] sm:p-5 lg:rounded-r-[26px] lg:rounded-l-[10px] lg:p-8 lg:shadow-[0_30px_70px_rgba(0,0,0,0.58)]"
                >
                  {/* Subtle leather spine vertical crease & groove */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-black/45 via-white/[0.06] to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-7 w-[1.5px] bg-[#EAA221]/25 shadow-[2px_0_6px_rgba(0,0,0,0.5)]"
                  />

                  {/* Animated Metallic Gold Light Sweep across Leather Cover */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: ['-140%', '220%'] }}
                    transition={{
                      repeat: Infinity,
                      repeatDelay: 2.2,
                      duration: 1.9,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-18 bg-gradient-to-r from-transparent via-[#F7BE38]/18 to-transparent"
                  />

                  {/* Ornate Double Gold Foil Inner Frame */}
                  <div className="pointer-events-none absolute inset-4 rounded-[18px] border border-[#EAA221]/55" />
                  <div className="pointer-events-none absolute inset-6 rounded-[14px] border border-dashed border-[#EAA221]/30" />

                  {/* 4 Brass Corner Protectors */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 right-2.5 h-6 w-6 rounded-tr-xl border-t-[3px] border-r-[3px] border-[#F7BE38]/85"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 bottom-2.5 h-6 w-6 rounded-br-xl border-r-[3px] border-b-[3px] border-[#F7BE38]/85"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 left-8 h-5 w-5 border-t-2 border-l-2 border-[#F7BE38]/55"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2.5 left-8 h-5 w-5 border-b-2 border-l-2 border-[#F7BE38]/55"
                  />

                  <span className="relative z-10 inline-flex items-center gap-1 rounded-full border border-[#EAA221]/35 bg-black/25 px-2 py-0.5 font-mono-receipt text-[7px] font-bold tracking-[0.18em] text-[#F7BE38] uppercase lg:gap-2 lg:px-3.5 lg:py-1 lg:text-[10px] lg:tracking-[0.3em]">
                    EDISI 2026
                  </span>

                  <div className="relative z-10 flex flex-col items-center">
                    <div className="relative rounded-full border-2 border-[#F7BE38] bg-[#FFFDF9] p-2 shadow-[0_10px_24px_rgba(0,0,0,0.55),0_0_0_4px_rgba(234,162,33,0.18)] transition-transform duration-300 group-hover:scale-105 lg:border-[3px] lg:p-4 lg:shadow-[0_14px_34px_rgba(0,0,0,0.55),0_0_0_6px_rgba(234,162,33,0.18)]">
                      <KhantakoLogo className="h-9 w-auto sm:h-14 lg:h-22" />
                    </div>
                    <h3 className="font-brand mt-2.5 text-sm tracking-wide text-[#F7BE38] uppercase drop-shadow-[0_2px_0_rgba(0,0,0,0.5)] sm:text-2xl lg:mt-5 lg:text-4xl">
                      BUKU PANDUAN
                    </h3>
                    <div className="mt-1.5 h-[1px] w-14 bg-gradient-to-r from-transparent via-[#F7BE38] to-transparent lg:mt-2 lg:h-[1.5px] lg:w-24" />
                    <p className="mt-1 font-mono-receipt text-[7px] font-bold tracking-[0.12em] text-[#E9DEC9]/85 uppercase sm:text-[9px] lg:mt-2 lg:text-[11px] lg:tracking-[0.2em]">
                      BAHAN • SAUS • MIX
                    </p>
                  </div>

                  <span className="relative z-10 inline-flex items-center gap-1 rounded-full border border-[#F7BE38]/60 bg-[#EAA221]/20 px-2.5 py-1 font-mono-receipt text-[7px] font-extrabold tracking-wider text-[#F7BE38] uppercase shadow-inner transition group-hover:bg-[#F7BE38] group-hover:text-[#161412] lg:gap-2 lg:px-4 lg:py-1.5 lg:text-[10px]">
                    <BookOpen className="h-2.5 w-2.5 lg:h-3.5 lg:w-3.5" />
                    {isManuallyClosed ? 'BUKA' : 'MEMBUKA...'}
                  </span>
                </div>

                {/* INSIDE FRONT COVER (Marbled Parchment Endpaper + Ex-Libris Stamp visible mid-flip!) */}
                <div
                  style={{
                    transform: 'rotateY(180deg) translateZ(1px)',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                  className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[26px] border-2 border-[#4A2218] bg-gradient-to-l from-[#E2D3B8] via-[#F5ECDB] to-[#EFE4CF] p-8 shadow-[inset_-18px_0_32px_rgba(43,19,14,0.2)] lg:rounded-r-[10px]"
                >
                  <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#8B5A2B]/45 bg-[#FFFDF7]/70 px-7 py-6 text-center">
                    <span className="font-mono-receipt text-[10px] font-extrabold tracking-[0.3em] text-[#9E1B1F] uppercase">
                      EX LIBRIS • BANDUNG
                    </span>
                    <p className="font-serif-italic mt-2 text-xl text-[#3B1E16]">
                      Khantako Kitchen Guide
                    </p>
                    <span className="mt-1.5 font-mono-receipt text-[9px] font-bold tracking-[0.22em] text-[#5A3921]/70 uppercase">
                      100% HALAL • MASAK DADAKAN
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* ======================================================= */}
              {/* LAYER B: 2 CASCADING FLUTTERING PAPER LEAVES ON OPEN    */}
              {/* ======================================================= */}
              {coverOpened && (
                <>
                  {[
                    {
                      id: 'flutter-1',
                      delay: 0.22,
                      duration: 0.96,
                      zIndex: 46,
                      tint: 'from-[#F6EDE0] via-[#FFFDF7] to-[#FAF1E2]',
                      title: 'PANDUAN SAUS & BAHAN',
                    },
                    {
                      id: 'flutter-2',
                      delay: 0.36,
                      duration: 0.92,
                      zIndex: 44,
                      tint: 'from-[#F2E6D3] via-[#FFFDF9] to-[#F9EFE0]',
                      title: 'MIX FAVORIT KHANTAKO',
                    },
                  ].map((leaf) => (
                    <motion.div
                      key={`${leaf.id}-${openSequenceKey}`}
                      aria-hidden="true"
                      initial={{ rotateY: 0, skewY: 0, opacity: 1 }}
                      animate={{
                        rotateY: [0, -92, -180],
                        skewY: [0, -4.5, 0],
                        opacity: [1, 1, 0],
                      }}
                      transition={{
                        duration: leaf.duration,
                        delay: leaf.delay,
                        times: [0, 0.5, 1],
                        ease: [0.28, 0.08, 0.24, 1],
                      }}
                      style={{
                        transformOrigin: 'left center',
                        transformStyle: 'preserve-3d',
                        zIndex: leaf.zIndex,
                      }}
                      className="pointer-events-none absolute top-2 right-2 bottom-2 left-1/2 rounded-r-[14px] lg:top-5 lg:right-5 lg:bottom-5 lg:rounded-r-[18px]"
                    >
                      {/* Front of fluttering parchment sheet */}
                      <div
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                        }}
                        className={`absolute inset-0 flex flex-col items-center justify-center rounded-r-[18px] border border-[#D4C0A0] bg-gradient-to-r ${leaf.tint} shadow-[inset_16px_0_28px_rgba(59,30,22,0.14),16px_8px_32px_rgba(22,20,18,0.22)]`}
                      >
                        <div className="h-[72%] w-[78%] rounded-xl border border-dashed border-[#8B5A2B]/20 p-6">
                          <div className="h-2.5 w-24 rounded-full bg-[#C92A2A]/15" />
                          <div className="mt-4 h-5 w-44 rounded-full bg-[#161412]/10" />
                          <div className="mt-6 space-y-3">
                            <div className="h-12 rounded-xl bg-[#E9DEC9]/55" />
                            <div className="h-12 rounded-xl bg-[#E9DEC9]/45" />
                            <div className="h-12 rounded-xl bg-[#E9DEC9]/35" />
                          </div>
                          <p className="mt-6 text-center font-mono-receipt text-[9px] font-bold tracking-[0.26em] text-[#8B5A2B]/45 uppercase">
                            {leaf.title}
                          </p>
                        </div>
                      </div>

                      {/* Back of fluttering parchment sheet */}
                      <div
                        style={{
                          transform: 'rotateY(180deg)',
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                        }}
                        className="absolute inset-0 rounded-l-[18px] border border-[#D4C0A0] bg-gradient-to-l from-[#EFE4CF] via-[#FFFDF7] to-[#F7EEDF] shadow-[inset_-16px_0_28px_rgba(59,30,22,0.14)]"
                      />
                    </motion.div>
                  ))}
                </>
              )}

              {/* Red Satin Bookmark Ribbon — drops into place right as pages settle! */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                  y: coverOpened ? 0 : -26,
                  opacity: coverOpened ? 1 : 0,
                  rotate: coverOpened ? [0, -2.5, 1.2, 0] : 0,
                }}
                transition={{
                  y: { duration: 0.65, delay: coverOpened ? 0.72 : 0, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.35, delay: coverOpened ? 0.68 : 0 },
                  rotate: { duration: 0.9, delay: coverOpened ? 0.75 : 0 },
                }}
                className="pointer-events-none absolute -top-0.5 left-1/2 z-40 h-9 w-3.5 -translate-x-1/2 origin-top bg-gradient-to-b from-[#D92D2D] via-[#B81E22] to-[#8C1418] shadow-md lg:-top-1 lg:h-16 lg:w-6"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
              />

              {/* Stacked Paper Pages Frame */}
              <div className="relative z-10 rounded-[20px] p-[3px]">
                {/* Crisp Stacked Paper Side Edges (Left & Right thick book striations when opened) */}
                <motion.div
                  aria-hidden="true"
                  animate={{ opacity: coverOpened ? 1 : 0 }}
                  transition={{ duration: 0.4, delay: coverOpened ? 0.65 : 0 }}
                  className="pointer-events-none absolute inset-y-2 -left-1 hidden w-2 rounded-l-md lg:block"
                  style={{
                    background:
                      'repeating-linear-gradient(90deg, #D5C09D 0px, #D5C09D 1px, #F6EFE2 1px, #F6EFE2 2.5px)',
                  }}
                />
                <motion.div
                  aria-hidden="true"
                  animate={{ opacity: coverOpened ? 1 : 0 }}
                  transition={{ duration: 0.4, delay: coverOpened ? 0.55 : 0 }}
                  className="pointer-events-none absolute inset-y-2 -right-1 hidden w-2 rounded-r-md lg:block"
                  style={{
                    background:
                      'repeating-linear-gradient(90deg, #F6EFE2 0px, #F6EFE2 1.5px, #D5C09D 1.5px, #D5C09D 2.5px)',
                  }}
                />

                <div
                  className="relative rounded-[18px]"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Center Spine Shading (only when book is open) */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ opacity: coverOpened ? 1 : 0 }}
                    transition={{ duration: 0.5, delay: coverOpened ? 0.5 : 0 }}
                    className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-7 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#3B1E16]/24 to-transparent lg:w-16"
                  />
                  <motion.div
                    aria-hidden="true"
                    animate={{ opacity: coverOpened ? 1 : 0 }}
                    transition={{ duration: 0.5, delay: coverOpened ? 0.5 : 0 }}
                    className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[1px] -translate-x-1/2 bg-[#3B1E16]/35"
                  />

                  {/* 1. STATIC BASE PAGES — TRUE 2-PAGE OPEN BOOK ON BOTH HP & DESKTOP! */}
                  <div className="grid min-h-[296px] grid-cols-2 sm:min-h-[380px] lg:min-h-[500px]">
                    <motion.div
                      animate={{
                        opacity: coverOpened ? 1 : 0,
                      }}
                      transition={{
                        duration: 0.45,
                        delay: coverOpened ? 0.62 : 0,
                      }}
                      className="relative overflow-hidden rounded-l-[12px] bg-[#FFFDF7] sm:rounded-l-[16px] lg:rounded-l-[18px]"
                    >
                      <div className="h-full bg-gradient-to-l from-[#F5EDE0]/75 via-[#FFFDF7] to-[#FFFDF7]">
                        {renderLeftPage(baseLeftSpread)}
                      </div>

                      {flip && flip.dir === 'prev' && (
                        <motion.div
                          style={{ opacity: castShadowOpacity }}
                          className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-l from-[#2B130E]/55 via-[#2B130E]/15 to-transparent"
                        />
                      )}

                      {spreadIdx > 0 && !flip && coverOpened && (
                        <motion.button
                          type="button"
                          onMouseEnter={() => setHoverCorner('left')}
                          onMouseLeave={() => setHoverCorner(null)}
                          onClick={() => turnTo(spreadIdx - 1)}
                          animate={{ scale: hoverCorner === 'left' ? 1.38 : 1 }}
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
                    </motion.div>

                    <motion.div
                      animate={{
                        opacity: coverOpened ? 1 : 0.08,
                      }}
                      transition={{
                        duration: 0.55,
                        delay: coverOpened ? 0.42 : 0,
                      }}
                      className="relative overflow-hidden rounded-r-[12px] bg-[#FFFDF7] sm:rounded-r-[16px] lg:rounded-r-[18px]"
                    >
                      <div className="h-full bg-gradient-to-r from-[#F5EDE0]/75 via-[#FFFDF7] to-[#FFFDF7]">
                        {renderRightPage(baseRightSpread)}
                      </div>

                      {/* Dynamic Sweeping Cast Shadow cast by opening cover across Right Page */}
                      {coverOpened && (
                        <motion.div
                          key={`open-shadow-${openSequenceKey}`}
                          aria-hidden="true"
                          initial={{ opacity: 0.55 }}
                          animate={{ opacity: 0 }}
                          transition={{ duration: 0.85, delay: 0.12, ease: 'easeOut' }}
                          className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-[#240E09]/70 via-[#240E09]/25 to-transparent"
                        />
                      )}

                      {flip && flip.dir === 'next' && (
                        <motion.div
                          style={{ opacity: castShadowOpacity }}
                          className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-[#2B130E]/55 via-[#2B130E]/15 to-transparent"
                        />
                      )}

                      {spreadIdx < GUIDE_SPREADS.length - 1 && !flip && coverOpened && (
                        <motion.button
                          type="button"
                          onMouseEnter={() => setHoverCorner('right')}
                          onMouseLeave={() => setHoverCorner(null)}
                          onClick={() => turnTo(spreadIdx + 1)}
                          animate={{ scale: hoverCorner === 'right' ? 1.38 : 1 }}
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
                    </motion.div>
                  </div>

                  {/* 2. FLEXIBLE 2-SIDED 3D PAPER LEAF (Manual Drag / Click Page Turn) */}
                  {flip && flip.dir === 'next' && (
                    <motion.div
                      style={{
                        rotateY: nextRotateY,
                        skewY: nextSkewY,
                        z: leafLiftZ,
                        transformOrigin: 'left center',
                        transformStyle: 'preserve-3d',
                      }}
                      className="pointer-events-none absolute top-0 right-0 bottom-0 z-30 w-1/2"
                    >
                      <div
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'translateZ(1px)',
                        }}
                        className="absolute inset-0 overflow-hidden rounded-r-[12px] bg-[#FFFDF7] shadow-[inset_14px_0_28px_rgba(59,30,22,0.14),22px_10px_40px_rgba(22,20,18,0.24)] lg:rounded-r-[18px]"
                      >
                        <div className="h-full bg-gradient-to-r from-[#F5EDE0]/75 via-[#FFFDF7] to-[#FFFDF7]">
                          {renderRightPage(GUIDE_SPREADS[flip.fromIdx])}
                        </div>
                        <motion.div
                          style={{ opacity: sheenOpacity }}
                          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/70 to-[#E8DEC8]/40"
                        />
                      </div>

                      <div
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg) translateZ(1px)',
                        }}
                        className="absolute inset-0 overflow-hidden rounded-l-[18px] bg-[#FFFDF7] shadow-[inset_-14px_0_28px_rgba(59,30,22,0.14),-22px_10px_40px_rgba(22,20,18,0.24)]"
                      >
                        <div className="h-full bg-gradient-to-l from-[#F5EDE0]/75 via-[#FFFDF7] to-[#FFFDF7]">
                          {renderLeftPage(GUIDE_SPREADS[flip.toIdx])}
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
                      className="pointer-events-none absolute top-0 bottom-0 left-0 z-30 w-1/2"
                    >
                      <div
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'translateZ(1px)',
                        }}
                        className="absolute inset-0 overflow-hidden rounded-l-[12px] bg-[#FFFDF7] shadow-[inset_-14px_0_28px_rgba(59,30,22,0.14),-22px_10px_40px_rgba(22,20,18,0.24)] lg:rounded-l-[18px]"
                      >
                        <div className="h-full bg-gradient-to-l from-[#F5EDE0]/75 via-[#FFFDF7] to-[#FFFDF7]">
                          {renderLeftPage(GUIDE_SPREADS[flip.fromIdx])}
                        </div>
                        <motion.div
                          style={{ opacity: sheenOpacity }}
                          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-transparent via-white/70 to-[#E8DEC8]/40"
                        />
                      </div>

                      <div
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg) translateZ(1px)',
                        }}
                        className="absolute inset-0 overflow-hidden rounded-r-[18px] bg-[#FFFDF7] shadow-[inset_14px_0_28px_rgba(59,30,22,0.14),22px_10px_40px_rgba(22,20,18,0.24)]"
                      >
                        <div className="h-full bg-gradient-to-r from-[#F5EDE0]/75 via-[#FFFDF7] to-[#FFFDF7]">
                          {renderRightPage(GUIDE_SPREADS[flip.toIdx])}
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
          </motion.div>

          {/* BOTTOM CONTROLS */}
          <div className="mt-3.5 flex items-center justify-between gap-2 px-1 sm:mt-6 sm:gap-3 sm:px-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              disabled={activeTabIndex === 0 || Boolean(flip)}
              onClick={() => turnTo(spreadIdx - 1)}
              className="inline-flex items-center gap-1 rounded-full bg-[#161412] px-3 py-1.5 text-[9.5px] font-extrabold tracking-wider text-[#F7BE38] uppercase shadow-lg transition hover:bg-[#C92A2A] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 sm:gap-2 sm:px-5 sm:py-2.5 sm:text-xs"
            >
              <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Balik Kiri</span>
              <span className="sm:hidden">Kiri</span>
            </motion.button>

            <div className="flex flex-col items-center text-center">
              <span className="font-mono-receipt text-[9.5px] font-bold text-[#5A3921] sm:text-xs">
                Hal {activeTabIndex + 1} / {GUIDE_SPREADS.length}
              </span>
              <span className="mt-0.5 hidden items-center gap-1 text-[10px] font-semibold text-[#5A3921]/70 sm:inline-flex">
                <Hand className="h-3 w-3 text-[#C92A2A]" />
                Tarik &amp; geser halaman dengan mouse atau klik sudut lipatan!
              </span>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              disabled={activeTabIndex === GUIDE_SPREADS.length - 1 || Boolean(flip)}
              onClick={() => turnTo(spreadIdx + 1)}
              className="inline-flex items-center gap-1 rounded-full bg-[#C92A2A] px-3 py-1.5 text-[9.5px] font-extrabold tracking-wider text-white uppercase shadow-lg transition hover:bg-[#161412] hover:text-[#F7BE38] disabled:cursor-not-allowed disabled:opacity-35 sm:gap-2 sm:px-5 sm:py-2.5 sm:text-xs"
            >
              <span className="hidden sm:inline">Balik Kanan</span>
              <span className="sm:hidden">Kanan</span>
              <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
            </motion.button>
          </div>
        </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
