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
    shortDesc: 'Cocok untuk Takoyaki, Corndog & Sosis Bakar.',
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
    chips: ['Tako (Gurita)', 'Mozarella Molor', 'Beef Slice', 'Crabstick', 'Sosis Jumbo', 'Kol Segar'],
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
        <div className="flex h-full flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center justify-between border-b border-dashed border-[#5A3921]/25 pb-3">
              <span className="font-mono-receipt text-[11px] font-extrabold tracking-[0.18em] text-[#C92A2A] uppercase">
                BUKU PANDUAN KHANTAKO
              </span>
              <span className="rounded-full bg-emerald-100 px-3 py-0.5 font-mono-receipt text-[10px] font-extrabold text-emerald-900">
                100% HALAL
              </span>
            </div>

            <div className="mt-5 flex items-center gap-3.5">
              <div className="shrink-0 rounded-2xl border-2 border-[#161412] bg-white p-2 shadow-[3px_3px_0px_#EAA221]">
                <KhantakoLogo className="h-12 w-auto" />
              </div>
              <div>
                <h3 className="font-display text-3xl leading-none text-[#161412] uppercase">
                  JANJI DAPUR KHANTAKO
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#5A3921]">
                  3 hal utama sebelum kamu mulai meracik nampan:
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {[
                {
                  icon: ShieldCheck,
                  title: '100% Halal & Bahan Segar',
                  desc: 'Gurita, ayam, beef, dan keju mozzarella pilihan harian.',
                },
                {
                  icon: Flame,
                  title: 'Selalu Masak Dadakan',
                  desc: 'Baru dipanggang saat dipesan—bukan stok dingin.',
                },
                {
                  icon: Sparkles,
                  title: 'Bebas Mix Sesuka Hati',
                  desc: 'Atur isian, level pedas, atau saus dipisah langsung.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-center gap-3.5 rounded-2xl border border-[#161412]/10 bg-[#F6EFE2] p-3.5"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C92A2A] text-white shadow-sm">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[#161412]">{item.title}</p>
                      <p className="mt-0.5 text-xs font-medium text-[#3A2B22]">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-[#5A3921]/20 pt-3.5">
            <button
              type="button"
              onClick={() => turnTo(1)}
              className="rounded-full bg-[#161412] px-4 py-1.5 font-mono-receipt text-[11px] font-bold text-[#F7BE38] transition hover:bg-[#C92A2A] hover:text-white"
            >
              Lompat ke Panduan Saus →
            </button>
            <span className="shrink-0 whitespace-nowrap font-mono-receipt text-xs font-bold text-[#5A3921]/65">
              Hal. {sp.leftPageNo}
            </span>
          </div>
        </div>
      );
    }

    if (sp.id === 'saus') {
      return (
        <div className="flex h-full flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center justify-between border-b border-dashed border-[#5A3921]/25 pb-3">
              <span className="inline-flex items-center gap-1.5 font-mono-receipt text-[11px] font-extrabold tracking-[0.18em] text-[#C92A2A] uppercase">
                <Droplets className="h-3.5 w-3.5" />
                PILIHAN SAUS &amp; TOPPING
              </span>
              <span className="font-mono-receipt text-[10px] font-bold text-[#5A3921]">
                5 RACIKAN KHAS
              </span>
            </div>

            <h3 className="font-display mt-3.5 text-3xl leading-none text-[#161412] uppercase">
              ENSIKLOPEDIA SAUS
            </h3>

            <div className="mt-4 space-y-2.5">
              {SAUCES_GUIDE.map((s) => (
                <div
                  key={s.name}
                  className="rounded-2xl border border-[#161412]/10 bg-[#F6EFE2] px-4 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-extrabold text-[#161412]">{s.name}</span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono-receipt text-[10px] font-extrabold ${s.tagStyle}`}
                    >
                      {s.tag}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-[#3A2B22]">{s.shortDesc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-[#5A3921]/20 pt-3.5">
            <span className="text-xs font-semibold text-[#5A3921]">
              Bebas atur saus saat rakit nampan
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono-receipt text-xs font-bold text-[#5A3921]/65">
              Hal. {sp.leftPageNo}
            </span>
          </div>
        </div>
      );
    }

    if (sp.id === 'mix') {
      return (
        <div className="flex h-full flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center justify-between border-b border-dashed border-[#5A3921]/25 pb-3">
              <span className="font-mono-receipt text-[11px] font-extrabold tracking-[0.18em] text-[#C92A2A] uppercase">
                MIX FAVORIT • GURIH &amp; RENYAH
              </span>
              <span className="rounded-full bg-[#EAA221]/25 px-2.5 py-0.5 font-mono-receipt text-[10px] font-extrabold text-[#6D4200]">
                1-KLIK COBA
              </span>
            </div>

            <h3 className="font-display mt-3.5 text-3xl leading-none text-[#161412] uppercase">
              PALING SERING DIRACIK
            </h3>

            <div className="mt-4 space-y-3">
              {FAVORITE_MIXES_LEFT.map((rec) => {
                const isAdded = addedRecipeId === rec.id;
                return (
                  <div
                    key={rec.id}
                    className="flex items-center gap-3.5 rounded-2xl border border-[#161412]/10 bg-[#F6EFE2] p-3"
                  >
                    <img
                      src={rec.image}
                      alt={rec.title}
                      draggable={false}
                      className="h-14 w-14 shrink-0 rounded-xl border-2 border-white object-cover shadow"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded bg-[#C92A2A] px-2 py-0.5 font-mono-receipt text-[9px] font-extrabold text-white">
                        {rec.badge}
                      </span>
                      <p className="mt-1 text-sm leading-tight font-extrabold text-[#161412]">
                        {rec.title}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#3A2B22]">{rec.mixDetail}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTryMix(rec)}
                      className={`inline-flex shrink-0 flex-col items-center justify-center rounded-xl px-3 py-2 text-[11px] font-extrabold shadow-sm transition ${
                        isAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#161412] text-[#F7BE38] hover:bg-[#C92A2A] hover:text-white'
                      }`}
                    >
                      {isAdded ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      <span className="mt-0.5 font-mono-receipt">{formatK(rec.price)}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-[#5A3921]/20 pt-3.5">
            <span className="text-xs font-semibold text-[#5A3921]">
              Klik + langsung masuk Nampan
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono-receipt text-xs font-bold text-[#5A3921]/65">
              Hal. {sp.leftPageNo}
            </span>
          </div>
        </div>
      );
    }

    // Spread 4 Left: Clean High-Contrast Comparison
    return (
      <div className="flex h-full flex-col justify-between p-6 sm:p-8">
        <div>
          <div className="flex items-center justify-between border-b border-dashed border-[#5A3921]/25 pb-3">
            <span className="font-mono-receipt text-[11px] font-extrabold tracking-[0.18em] text-[#C92A2A] uppercase">
              KEUNTUNGAN WEB KHANTAKO
            </span>
            <span className="rounded-full bg-[#161412] px-2.5 py-0.5 font-mono-receipt text-[10px] font-bold text-[#F7BE38]">
              HARGA LAPAK
            </span>
          </div>

          <h3 className="font-display mt-3.5 text-3xl leading-none text-[#161412] uppercase">
            WEB KHANTAKO VS OJOL
          </h3>

          <div className="mt-4 overflow-hidden rounded-2xl border-2 border-[#161412] bg-white">
            <div className="grid grid-cols-12 bg-[#161412] px-4 py-2.5 font-mono-receipt text-[11px] font-extrabold text-[#F7BE38] uppercase">
              <span className="col-span-4">Poin</span>
              <span className="col-span-4">Web Ini</span>
              <span className="col-span-4 text-white/65">Ojol</span>
            </div>
            {[
              { label: 'Harga', web: 'Harga asli lapak', ojol: 'Ada biaya layanan' },
              { label: 'Mix & Saus', web: 'Bebas + saus dipisah', ojol: 'Pilihan terbatas' },
              { label: 'Patungan', web: 'Split Bill otomatis', ojol: 'Hitung manual' },
              { label: 'Bayar', web: 'Langsung di kasir', ojol: 'Harus saldo online' },
            ].map((row, idx) => (
              <div
                key={row.label}
                className={`grid grid-cols-12 items-center gap-2 px-4 py-3 text-xs ${
                  idx > 0 ? 'border-t border-dashed border-[#161412]/15' : ''
                }`}
              >
                <span className="col-span-4 font-extrabold text-[#161412]">{row.label}</span>
                <span className="col-span-4 font-bold text-emerald-700">✓ {row.web}</span>
                <span className="col-span-4 font-medium text-[#5A3921]/75">{row.ojol}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-[#5A3921]/20 pt-3.5">
          <span className="text-xs font-semibold text-[#5A3921]">
            Tanpa pembayaran online di web
          </span>
          <span className="shrink-0 whitespace-nowrap font-mono-receipt text-xs font-bold text-[#5A3921]/65">
            Hal. {sp.leftPageNo}
          </span>
        </div>
      </div>
    );
  };

  const renderRightPage = (sp: GuideSpread) => {
    if (sp.id === 'bahan') {
      return (
        <div className="flex h-full flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center justify-between border-b border-dashed border-[#5A3921]/25 pb-3">
              <span className="inline-flex items-center gap-1.5 font-mono-receipt text-[11px] font-extrabold tracking-[0.18em] text-[#C92A2A] uppercase">
                <Layers className="h-3.5 w-3.5" />
                KOMPOSISI BAHAN ASLI
              </span>
              <span className="font-mono-receipt text-[10px] font-bold text-[#5A3921]">
                8 MENU UTAMA
              </span>
            </div>

            <h3 className="font-display mt-3.5 text-3xl leading-none text-[#161412] uppercase">
              BAHAN &amp; ISIAN UTAMA
            </h3>

            {/* Crisp Visual Chips — Instantly Scannable in 2 Seconds! */}
            <div className="mt-4 space-y-3">
              {INGREDIENT_CHIPS.map((grp) => (
                <div
                  key={grp.title}
                  className="rounded-2xl border border-[#161412]/10 bg-[#F6EFE2] p-3.5"
                >
                  <p className="font-mono-receipt text-[11px] font-extrabold tracking-wider text-[#C92A2A] uppercase">
                    {grp.title}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {grp.chips.map((chip) => (
                      <span
                        key={chip}
                        className="rounded-lg border border-[#161412]/15 bg-white px-2.5 py-1 text-xs font-bold text-[#161412] shadow-2xs"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-[#5A3921]/20 pt-3.5">
            <button
              type="button"
              onClick={() => turnTo(1)}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#C92A2A] hover:underline"
            >
              Buka Panduan Saus →
            </button>
            <span className="shrink-0 whitespace-nowrap font-mono-receipt text-xs font-bold text-[#5A3921]/65">
              Hal. {sp.rightPageNo}
            </span>
          </div>
        </div>
      );
    }

    if (sp.id === 'saus') {
      return (
        <div className="flex h-full flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center justify-between border-b border-dashed border-[#5A3921]/25 pb-3">
              <span className="font-mono-receipt text-[11px] font-extrabold tracking-[0.18em] text-[#C92A2A] uppercase">
                TIPS REQUEST SAUS
              </span>
              <span className="font-mono-receipt text-[10px] font-bold text-[#5A3921]">
                GRATIS CUSTOM
              </span>
            </div>

            <h3 className="font-display mt-3.5 text-3xl leading-none text-[#161412] uppercase">
              BIAR MAKIN PAS DI LIDAH
            </h3>

            <div className="mt-4 space-y-3">
              {[
                {
                  num: '01',
                  title: 'Dibawa pulang?',
                  desc: 'Pilih "Saus Dipisah" biar Corndog & Takoyaki tetap renyah.',
                },
                {
                  num: '02',
                  title: 'Buat anak-anak?',
                  desc: 'Pilih "Tomat + Mayo" — 0% pedas, gurih creamy.',
                },
                {
                  num: '03',
                  title: 'Makan bareng teman?',
                  desc: 'Mix 2–4 isian dalam 1 box biar semua kebagian favoritnya.',
                },
              ].map((tip) => (
                <div
                  key={tip.num}
                  className="flex items-center gap-3.5 rounded-2xl border border-[#161412]/10 bg-[#F6EFE2] p-3.5"
                >
                  <span className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#161412] text-base text-[#F7BE38]">
                    {tip.num}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-[#161412]">{tip.title}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#3A2B22]">{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-[#5A3921]/20 pt-3.5">
            <button
              type="button"
              onClick={scrollToTray}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EAA221] px-4 py-2 text-xs font-extrabold text-[#161412] shadow transition hover:bg-[#161412] hover:text-[#F7BE38]"
            >
              Coba Mix di Bawah
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <span className="shrink-0 whitespace-nowrap font-mono-receipt text-xs font-bold text-[#5A3921]/65">
              Hal. {sp.rightPageNo}
            </span>
          </div>
        </div>
      );
    }

    if (sp.id === 'mix') {
      return (
        <div className="flex h-full flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center justify-between border-b border-dashed border-[#5A3921]/25 pb-3">
              <span className="font-mono-receipt text-[11px] font-extrabold tracking-[0.18em] text-[#C92A2A] uppercase">
                MIX FAVORIT • LUMER &amp; MANIS
              </span>
              <span className="rounded-full bg-[#C92A2A]/12 px-2.5 py-0.5 font-mono-receipt text-[10px] font-extrabold text-[#C92A2A]">
                REKOMENDASI
              </span>
            </div>

            <h3 className="font-display mt-3.5 text-3xl leading-none text-[#161412] uppercase">
              TIM PEDAS, KEJU &amp; MANIS
            </h3>

            <div className="mt-4 space-y-3">
              {FAVORITE_MIXES_RIGHT.map((rec) => {
                const isAdded = addedRecipeId === rec.id;
                return (
                  <div
                    key={rec.id}
                    className="flex items-center gap-3.5 rounded-2xl border border-[#161412]/10 bg-[#F6EFE2] p-3"
                  >
                    <img
                      src={rec.image}
                      alt={rec.title}
                      draggable={false}
                      className="h-14 w-14 shrink-0 rounded-xl border-2 border-white object-cover shadow"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded bg-[#161412] px-2 py-0.5 font-mono-receipt text-[9px] font-extrabold text-[#F7BE38]">
                        {rec.badge}
                      </span>
                      <p className="mt-1 text-sm leading-tight font-extrabold text-[#161412]">
                        {rec.title}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#3A2B22]">{rec.mixDetail}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTryMix(rec)}
                      className={`inline-flex shrink-0 flex-col items-center justify-center rounded-xl px-3 py-2 text-[11px] font-extrabold shadow-sm transition ${
                        isAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#EAA221] text-[#161412] hover:bg-[#161412] hover:text-[#F7BE38]'
                      }`}
                    >
                      {isAdded ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      <span className="mt-0.5 font-mono-receipt">{formatK(rec.price)}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-[#5A3921]/20 pt-3.5">
            <button
              type="button"
              onClick={() => setIsSmartPickOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#161412] px-4 py-2 text-xs font-extrabold text-[#F7BE38] transition hover:bg-[#C92A2A] hover:text-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Bingung? Smart Pick
            </button>
            <span className="shrink-0 whitespace-nowrap font-mono-receipt text-xs font-bold text-[#5A3921]/65">
              Hal. {sp.rightPageNo}
            </span>
          </div>
        </div>
      );
    }

    // Spread 4 Right: Clean 5 Branches
    return (
      <div className="flex h-full flex-col justify-between p-5 sm:p-7">
        <div>
          <div className="flex items-center justify-between border-b border-dashed border-[#5A3921]/25 pb-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono-receipt text-[11px] font-extrabold tracking-[0.18em] text-[#C92A2A] uppercase">
              <MapPin className="h-3.5 w-3.5" />
              5 CABANG RESMI
            </span>
            <span className="font-mono-receipt text-[10px] font-bold text-[#5A3921]">
              BANDUNG
            </span>
          </div>

          <h3 className="font-display mt-3 text-2xl leading-none text-[#161412] uppercase sm:text-3xl">
            JAM BUKA &amp; WA PUSAT
          </h3>

          <div className="mt-3 space-y-2">
            {KHANTAKO_BRANCHES.map((b, idx) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#161412]/10 bg-[#F6EFE2] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-extrabold text-[#161412]">
                    0{idx + 1}. {b.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 font-mono-receipt text-[10px] font-bold text-[#5A3921]">
                    <Clock className="h-3 w-3 shrink-0 text-[#C92A2A]" />
                    {b.hours}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-[#161412] px-2 py-1 font-mono-receipt text-[10px] font-bold text-[#F7BE38]">
                  {b.whatsappDisplay}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-[#5A3921]/20 pt-3.5">
          <button
            type="button"
            onClick={scrollToTray}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#C92A2A] px-5 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-md transition hover:bg-[#161412] hover:text-[#F7BE38]"
          >
            Mulai Rakit Nampan
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <span className="shrink-0 whitespace-nowrap font-mono-receipt text-xs font-bold text-[#5A3921]/65">
            Hal. {sp.rightPageNo}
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
      className="relative overflow-hidden bg-gradient-to-b from-[#F6EFE2] via-[#FAF3E6] to-[#F6EFE2] py-16 sm:py-22"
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
        <div className="mb-8 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C92A2A]/10 px-3.5 py-1 font-mono-receipt text-[11px] font-bold tracking-[0.22em] text-[#C92A2A] uppercase">
              <BookOpen className="h-3.5 w-3.5" />
              BUKU PANDUAN 3D • BAHAN, SAUS &amp; MIX FAVORIT
            </span>
            <h2 className="font-display mt-2 text-4xl text-[#161412] uppercase sm:text-6xl">
              PANDUAN RASA{' '}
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

        {/* CHAPTER BOOKMARK TABS + COVER REPLAY TOGGLE */}
        <div className="no-scrollbar mx-auto flex max-w-5xl items-end justify-start gap-1.5 overflow-x-auto px-3 sm:justify-center">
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
                className={`shrink-0 rounded-t-2xl px-4 py-2 font-mono-receipt text-[10px] font-bold tracking-wider uppercase transition-all sm:text-[11px] ${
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
            className="ml-1 shrink-0 translate-y-0.5 rounded-t-2xl border border-[#EAA221]/40 bg-[#161412] px-3.5 py-2 font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#F7BE38] uppercase transition hover:translate-y-0 hover:bg-[#C92A2A] hover:text-white"
          >
            {coverOpened ? '↺ Tutup Sampul' : '✦ Buka Buku'}
          </button>
        </div>

        {/* ============================================================ */}
        {/* CINEMATIC 3D HARDCOVER OPENING + CASCADE PAPER FLUTTER BOOK  */}
        {/* ============================================================ */}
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
              width: !coverOpened && isDesktop ? '50%' : '96%',
              opacity: coverOpened ? 0.38 : 0.52,
              scaleY: coverOpened ? 1 : 1.15,
            }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute -bottom-5 left-1/2 h-10 -translate-x-1/2 rounded-full bg-[#1E0C08] blur-2xl"
          />

          {/* 3D Book Assembly: Slides from centered closed position (-25% X on desktop) into open 2-page spread (0% X) */}
          <motion.div
            animate={{
              x: !coverOpened && isDesktop ? '-25%' : '0%',
              rotateX: coverOpened ? 0 : isDesktop ? 8 : 4,
              rotateY: coverOpened ? 0 : isDesktop ? -6 : 0,
              rotateZ: coverOpened ? 0 : isDesktop ? -1.2 : 0,
              scale: coverOpened ? 1 : 0.94,
            }}
            transition={{ duration: 1.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative"
          >
            {/* OUTER LEATHER COVER BOARDS — Split so Left Board only appears as the book actually opens! */}
            <div className="relative rounded-[28px] p-3 sm:p-5" style={{ transformStyle: 'preserve-3d' }}>
              {/* LEFT LEATHER BACKBOARD (hidden while closed on desktop so zero ghost half protrudes!) */}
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
                className="pointer-events-none absolute inset-y-0 left-0 z-0 hidden w-1/2 rounded-l-[28px] border-y-2 border-l-2 border-[#EAA221]/35 bg-gradient-to-br from-[#4A2218] via-[#2B130E] to-[#1C0D0A] shadow-[0_28px_60px_rgba(22,20,18,0.32)] lg:block"
              />

              {/* RIGHT LEATHER BACKBOARD (always visible: forms the closed book's solid back cover & 3D page-block thickness!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 rounded-[28px] border-2 border-[#EAA221]/40 bg-gradient-to-br from-[#4A2218] via-[#2B130E] to-[#1C0D0A] shadow-[0_28px_65px_rgba(22,20,18,0.38)] lg:left-1/2 lg:w-1/2 lg:rounded-l-none lg:border-l-0"
              >
                {/* 3D Layered Cream Page-Block Thickness Edge visible when closed */}
                <motion.div
                  animate={{ opacity: coverOpened ? 0 : 1 }}
                  transition={{ duration: 0.4 }}
                  className="pointer-events-none absolute top-3 -right-[10px] bottom-3 hidden w-[11px] rounded-r-md border-y border-r border-[#C8B28E] lg:block"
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
                  className="pointer-events-none absolute inset-y-0 -left-3 hidden w-5 rounded-l-xl border-y-2 border-l-2 border-[#EAA221]/45 bg-gradient-to-r from-[#240B0D] via-[#4D1719] to-[#2B1011] shadow-lg lg:block"
                />
              </div>

              {/* ======================================================= */}
              {/* LAYER A: 3D EMBOSSED HARDCOVER FRONT COVER (SWINGS 180°) */}
              {/* ======================================================= */}
              <motion.div
                initial={false}
                animate={{
                  rotateY: coverOpened ? (isDesktop ? -180 : -162) : 0,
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
                className="group absolute inset-0 z-50 cursor-pointer rounded-[28px] lg:left-1/2 lg:w-1/2 lg:rounded-l-[10px]"
              >
                {/* FRONT LEATHER FACE (with brass corners, gold foil crest & live shimmer) */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'translateZ(2px)',
                  }}
                  className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-[26px] border-2 border-[#EAA221]/70 bg-gradient-to-br from-[#621A1D] via-[#3A1013] to-[#1A0809] p-8 text-center text-[#FFFDF9] shadow-[0_30px_70px_rgba(0,0,0,0.58)] lg:rounded-l-[10px]"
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

                  <span className="relative z-10 inline-flex items-center gap-2 rounded-full border border-[#EAA221]/35 bg-black/25 px-3.5 py-1 font-mono-receipt text-[10px] font-bold tracking-[0.3em] text-[#F7BE38] uppercase">
                    素材とソース • EDISI 2026
                  </span>

                  <div className="relative z-10 flex flex-col items-center">
                    <div className="relative rounded-full border-[3px] border-[#F7BE38] bg-[#FFFDF9] p-4 shadow-[0_14px_34px_rgba(0,0,0,0.55),0_0_0_6px_rgba(234,162,33,0.18)] transition-transform duration-300 group-hover:scale-105">
                      <KhantakoLogo className="h-18 w-auto sm:h-22" />
                    </div>
                    <h3 className="font-brand mt-5 text-3xl tracking-wide text-[#F7BE38] uppercase drop-shadow-[0_3px_0_rgba(0,0,0,0.5)] sm:text-4xl">
                      BUKU PANDUAN
                    </h3>
                    <div className="mt-2 h-[1.5px] w-24 bg-gradient-to-r from-transparent via-[#F7BE38] to-transparent" />
                    <p className="mt-2 font-mono-receipt text-[11px] font-bold tracking-[0.2em] text-[#E9DEC9]/85 uppercase">
                      BAHAN ASLI • SAUS • MIX FAVORIT
                    </p>
                  </div>

                  <span className="relative z-10 inline-flex items-center gap-2 rounded-full border border-[#F7BE38]/60 bg-[#EAA221]/20 px-4 py-1.5 font-mono-receipt text-[10px] font-extrabold tracking-widest text-[#F7BE38] uppercase shadow-inner transition group-hover:bg-[#F7BE38] group-hover:text-[#161412]">
                    <BookOpen className="h-3.5 w-3.5" />
                    {isManuallyClosed ? 'KLIK UNTUK BUKA' : 'MEMBUKA BUKU 3D...'}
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
              {coverOpened && isDesktop && (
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
                      className="pointer-events-none absolute top-5 right-5 bottom-5 left-1/2 hidden rounded-r-[18px] lg:block"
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
                className="pointer-events-none absolute -top-1 left-1/2 z-40 hidden h-16 w-6 -translate-x-1/2 origin-top bg-gradient-to-b from-[#D92D2D] via-[#B81E22] to-[#8C1418] shadow-md lg:block"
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
                    className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-16 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#3B1E16]/24 to-transparent lg:block"
                  />
                  <motion.div
                    aria-hidden="true"
                    animate={{ opacity: coverOpened ? 1 : 0 }}
                    transition={{ duration: 0.5, delay: coverOpened ? 0.5 : 0 }}
                    className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-[1px] -translate-x-1/2 bg-[#3B1E16]/35 lg:block"
                  />

                  {/* 1. STATIC BASE PAGES (Left Page stays completely hidden while closed on desktop!) */}
                  <div className="grid min-h-[500px] grid-cols-1 divide-y divide-dashed divide-[#5A3921]/20 lg:grid-cols-2 lg:divide-y-0">
                    <motion.div
                      animate={{
                        opacity: coverOpened ? 1 : 0,
                      }}
                      transition={{
                        duration: 0.45,
                        delay: coverOpened ? 0.62 : 0,
                      }}
                      className="relative overflow-hidden rounded-t-[18px] bg-[#FFFDF7] lg:rounded-l-[18px] lg:rounded-tr-none"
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
                      className="relative overflow-hidden rounded-b-[18px] bg-[#FFFDF7] lg:rounded-r-[18px] lg:rounded-bl-none"
                    >
                      <div className="h-full bg-gradient-to-r from-[#F5EDE0]/75 via-[#FFFDF7] to-[#FFFDF7]">
                        {renderRightPage(baseRightSpread)}
                      </div>

                      {/* Dynamic Sweeping Cast Shadow cast by opening cover across Right Page */}
                      {coverOpened && isDesktop && (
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
                      className="pointer-events-none absolute top-0 right-0 bottom-0 z-30 hidden w-1/2 lg:block"
                    >
                      <div
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'translateZ(1px)',
                        }}
                        className="absolute inset-0 overflow-hidden rounded-r-[18px] bg-[#FFFDF7] shadow-[inset_14px_0_28px_rgba(59,30,22,0.14),22px_10px_40px_rgba(22,20,18,0.24)]"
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
                      className="pointer-events-none absolute top-0 bottom-0 left-0 z-30 hidden w-1/2 lg:block"
                    >
                      <div
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'translateZ(1px)',
                        }}
                        className="absolute inset-0 overflow-hidden rounded-l-[18px] bg-[#FFFDF7] shadow-[inset_-14px_0_28px_rgba(59,30,22,0.14),-22px_10px_40px_rgba(22,20,18,0.24)]"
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
                Lembar {activeTabIndex + 1} / {GUIDE_SPREADS.length}
              </span>
              <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#5A3921]/70">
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
