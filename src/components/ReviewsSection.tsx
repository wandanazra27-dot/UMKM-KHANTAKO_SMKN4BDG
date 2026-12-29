import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronDown,
  ExternalLink,
  MapPin,
  PenLine,
  Plus,
  Quote,
  Send,
  Star,
  Store,
  X,
} from 'lucide-react';
import { KHANTAKO_INFO, MENU_ITEMS, formatK } from '../data/menuData';
import { KHANTAKO_BRANCHES, useCart } from '../context/CartContext';

type ReviewPlatform = 'GoFood' | 'Google Maps' | 'Instagram' | 'Ulasan Web';

interface VerifiedReview {
  id: string;
  reviewer: string;
  avatarInitials: string;
  avatarBg: string;
  branch: string;
  platform: ReviewPlatform;
  rating: number;
  dateLabel: string;
  menuOrdered: string;
  menuId: string;
  variantId: string;
  price: number;
  proofImage: string;
  quote: string;
  highlightTag: string;
  verifyUrl?: string;
  verifyLabel?: string;
}

const USER_REVIEWS_KEY = 'khantako_user_reviews_v1';

const VERIFIED_REVIEWS: VerifiedReview[] = [
  {
    id: 'rev-1',
    reviewer: 'Pelanggan Gading Tutuka',
    avatarInitials: 'GT',
    avatarBg: 'bg-emerald-600',
    branch: 'Gading Tutuka, Kab. Bandung',
    platform: 'GoFood',
    rating: 5,
    dateLabel: '4.8★ GoFood',
    menuOrdered: 'Takoyaki Isi 10 (Mix Isian)',
    menuId: 'takoyaki',
    variantId: 'tako-10',
    price: 20000,
    proofImage: '/images/takoyaki.jpg',
    quote:
      'Suka banget karena isian takoyaki isi 10 bisa pilih sendiri — gurita, keju, beef, sampai crabstick. Katsuobushi-nya pas, gurih dan ramah di kantong!',
    highlightTag: 'Isian Custom Favorit',
    verifyUrl: 'https://www.google.com/search?q=GoFood+Khantako+Takoyaki+Gading+Tutuka',
    verifyLabel: 'GoFood',
  },
  {
    id: 'rev-2',
    reviewer: 'Pelanggan Podomoro',
    avatarInitials: 'PM',
    avatarBg: 'bg-[#C92A2A]',
    branch: 'Cabang Podomoro, Bandung',
    platform: 'Google Maps',
    rating: 5,
    dateLabel: '4.8★ Maps',
    menuOrdered: 'Okonomiyaki Mozarella',
    menuId: 'okonomiyaki',
    variantId: 'okono-moza',
    price: 30000,
    proofImage: '/images/okonomiyaki.jpg',
    quote:
      'Porsinya mengenyangkan banget untuk camilan sore! Request extra saus tomat, mayo & pedas makin mantap — kejunya lumer sampai gigitan terakhir.',
    highlightTag: 'Porsi Mengenyangkan',
    verifyUrl: 'https://www.google.com/maps/search/Khantako+Takoyaki+Kabupaten+Bandung+Jawa+Barat',
    verifyLabel: 'Maps',
  },
  {
    id: 'rev-3',
    reviewer: 'Food Reviewer Bandung',
    avatarInitials: 'IG',
    avatarBg: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]',
    branch: '@khantako_takoyaki',
    platform: 'Instagram',
    rating: 5,
    dateLabel: 'Reels Review',
    menuOrdered: 'Corndog Sosis Moza',
    menuId: 'corndog',
    variantId: 'corn-sosis',
    price: 15000,
    proofImage: '/images/cheese-pull.jpg',
    quote:
      'Street food Jepang–Korea lengkap di satu booth! Mulai 10 ribuan udah dapat Corndog Mozarella molor, Topokki kuah gochujang pekat, sampai Bungeoppang.',
    highlightTag: 'Mulai 10 Ribuan',
    verifyUrl: 'https://www.instagram.com/khantako_takoyaki/',
    verifyLabel: 'Reels IG',
  },
  {
    id: 'rev-4',
    reviewer: 'Pelanggan Citylink',
    avatarInitials: 'FC',
    avatarBg: 'bg-emerald-700',
    branch: 'Festival Citylink, Jl. Peta',
    platform: 'GoFood',
    rating: 5,
    dateLabel: '4.7★ GoFood',
    menuOrdered: 'Dimsum Mix 4 Pcs + Chilli Oil',
    menuId: 'dimsum',
    variantId: 'dim-mix',
    price: 20000,
    proofImage: '/images/dimsum.jpg',
    quote:
      'Selain takoyaki, Dimsum Siomay Ayam Kulit Tahu & Seafood-nya juga enak banget! Kukusannya hangat, padat daging, wajib tambah Chilli Oil biar nampol.',
    highlightTag: 'Dimsum + Chilli Oil',
    verifyUrl: 'https://www.google.com/search?q=GoFood+Khantako+Takoyaki+Bandung',
    verifyLabel: 'GoFood',
  },
  {
    id: 'rev-5',
    reviewer: 'Pelajar Soreang',
    avatarInitials: 'SR',
    avatarBg: 'bg-[#EAA221] text-[#161412]',
    branch: 'Gading Tutuka, Soreang',
    platform: 'Google Maps',
    rating: 5,
    dateLabel: 'Langganan',
    menuOrdered: 'Bungeoppang 2 Pcs',
    menuId: 'bungeoppang',
    variantId: 'bung-2pcs',
    price: 15000,
    proofImage: '/images/bungeoppang.jpg',
    quote:
      'Kue ikan Bungeoppang-nya hangat dan wangi banget, bisa mix Coklat & Keju. Harga bersahabat buat pelajar & sering patungan rame-rame bareng teman!',
    highlightTag: 'Ramah Pelajar',
    verifyUrl: 'https://www.google.com/maps/search/Khantako+Takoyaki+Kabupaten+Bandung+Jawa+Barat',
    verifyLabel: 'Maps',
  },
  {
    id: 'rev-6',
    reviewer: 'Langganan Nongkrong',
    avatarInitials: 'BD',
    avatarBg: 'bg-[#C92A2A]',
    branch: 'Podomoro, Kab. Bandung',
    platform: 'GoFood',
    rating: 5,
    dateLabel: 'Best Seller',
    menuOrdered: 'Mac n Cheese Mozarella',
    menuId: 'mac-n-cheese',
    variantId: 'mac-moza',
    price: 20000,
    proofImage: '/images/mac-n-cheese.jpg',
    quote:
      'Mac n Cheese Mozarella-nya creamy banget buat nemenin nongkrong. Enak sekarang bisa racik & hitung total dulu dari rumah biar cepat!',
    highlightTag: 'Anti Antre',
    verifyUrl: 'https://www.google.com/search?q=GoFood+Khantako+Takoyaki+Bandung',
    verifyLabel: 'GoFood',
  },
];

const RATING_METRICS = [
  { label: 'Cita Rasa & Saus', score: 4.9, pct: 98 },
  { label: 'Isian Custom', score: 4.9, pct: 98 },
  { label: 'Harga & Porsi', score: 4.8, pct: 96 },
  { label: 'Variasi Menu', score: 4.8, pct: 96 },
];

const AutoStar: React.FC<{ index: number; active: boolean }> = ({ index, active }) => {
  return (
    <motion.div
      initial={{ scale: 0.6, rotate: -26 }}
      animate={
        active
          ? {
              scale: [0.6, 1.28, 1],
              rotate: 0,
              y: [0, -6, 0],
            }
          : { scale: 0.6, rotate: -26, y: 0 }
      }
      transition={{
        scale: { duration: 0.52, delay: 0.14 + index * 0.2, ease: [0.22, 1, 0.36, 1] },
        rotate: { duration: 0.52, delay: 0.14 + index * 0.2, ease: [0.22, 1, 0.36, 1] },
        y: {
          repeat: Infinity,
          duration: 2.6,
          delay: 0.8 + index * 0.2,
          ease: 'easeInOut',
        },
      }}
      className="relative will-change-transform"
    >
      <Star className="h-10 w-10 text-[#161412]/16 sm:h-16 sm:w-16" />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: active ? 1 : 0 }}
        transition={{ duration: 0.38, delay: 0.18 + index * 0.2 }}
        className="pointer-events-none absolute inset-0"
      >
        <Star className="h-10 w-10 fill-[#EAA221] text-[#C92A2A] drop-shadow-[0_12px_24px_rgba(234,162,33,0.65)] sm:h-16 sm:w-16" />
      </motion.div>
    </motion.div>
  );
};

const AutoMetricGauge: React.FC<{
  label: string;
  score: number;
  pct: number;
  index: number;
  active: boolean;
}> = ({ label, score, pct, index, active }) => {
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!active) {
      if (numRef.current) numRef.current.textContent = '0.0★';
      return;
    }
    let rafId = 0;
    const delayMs = 220 + index * 140;
    const duration = 1250;
    const timer = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        if (numRef.current) {
          numRef.current.textContent = `${(score * eased).toFixed(1)}★`;
        }
        if (t < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(rafId);
    };
  }, [active, score, index]);

  return (
    <div className="rounded-2xl bg-[#FFFDF9]/90 px-3.5 py-2.5 shadow-md ring-1 ring-[#161412]/10 backdrop-blur-sm">
      <div className="flex items-center justify-between text-[11px] font-bold text-[#161412]">
        <span>{label}</span>
        <span ref={numRef} className="font-mono-receipt text-[#C92A2A] tabular-nums">
          0.0★
        </span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#161412]/10">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: active ? pct / 100 : 0 }}
          transition={{ duration: 1.25, delay: 0.22 + index * 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#C92A2A] via-[#EAA221] to-[#F7BE38] will-change-transform"
        />
      </div>
    </div>
  );
};

export const ReviewsSection: React.FC = () => {
  const { addItem, showToast } = useCart();
  const trackRef = useRef<HTMLDivElement>(null);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const heroScoreRef = useRef<HTMLSpanElement>(null);

  const [platformFilter, setPlatformFilter] = useState<'Semua' | ReviewPlatform>('Semua');
  const [addedReviewId, setAddedReviewId] = useState<string | null>(null);
  const [writeOpen, setWriteOpen] = useState(false);

  // User-submitted reviews persisted in localStorage
  const [userReviews, setUserReviews] = useState<VerifiedReview[]>(() => {
    try {
      const raw = localStorage.getItem(USER_REVIEWS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  // Live Guestbook Form state
  const [draftName, setDraftName] = useState('');
  const [draftBranch, setDraftBranch] = useState<string>(KHANTAKO_BRANCHES[0].name);
  const [draftMenuId, setDraftMenuId] = useState<string>(MENU_ITEMS[0].id);
  const [draftRating, setDraftRating] = useState<number>(5);
  const [draftQuote, setDraftQuote] = useState('');

  const allReviews = useMemo(() => [...userReviews, ...VERIFIED_REVIEWS], [userReviews]);
  const filteredReviews = useMemo(
    () =>
      platformFilter === 'Semua'
        ? allReviews
        : allReviews.filter((r) => r.platform === platformFilter),
    [allReviews, platformFilter]
  );

  const handleTryFromReview = (rev: VerifiedReview) => {
    addItem(rev.menuId, rev.variantId, 1);
    setAddedReviewId(rev.id);
    setTimeout(() => setAddedReviewId((prev) => (prev === rev.id ? null : prev)), 1400);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQuote = draftQuote.trim();
    if (!cleanQuote) return;
    const cleanName = draftName.trim() || 'Pengunjung Khantako';
    const pickedMenu = MENU_ITEMS.find((m) => m.id === draftMenuId) ?? MENU_ITEMS[0];
    const pickedVar = pickedMenu.variants[0];
    const initials = cleanName
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'KT';

    const nextEntry: VerifiedReview = {
      id: `user-${Date.now()}`,
      reviewer: cleanName,
      avatarInitials: initials,
      avatarBg: 'bg-[#C92A2A]',
      branch: draftBranch,
      platform: 'Ulasan Web',
      rating: draftRating,
      dateLabel: 'Baru Saja',
      menuOrdered: `${pickedMenu.name} (${pickedVar.label})`,
      menuId: pickedMenu.id,
      variantId: pickedVar.id,
      price: pickedVar.price,
      proofImage: pickedMenu.image,
      quote: cleanQuote,
      highlightTag: 'Ulasan Pengunjung',
    };

    const updated = [nextEntry, ...userReviews];
    setUserReviews(updated);
    try {
      localStorage.setItem(USER_REVIEWS_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }

    setDraftName('');
    setDraftQuote('');
    setDraftRating(5);
    setPlatformFilter('Semua');
    setWriteOpen(false);
    showToast('Terima kasih! Ulasanmu langsung tertempel di Dinding Khantako.');
  };

  // Trigger auto-climb ONLY once the sticky rating stage is actually centered in view!
  const isHeroVisible = useInView(heroStageRef, { once: false, amount: 0.65 });

  useEffect(() => {
    if (!isHeroVisible) {
      if (heroScoreRef.current) heroScoreRef.current.textContent = '0.0';
      return;
    }
    let rafId = 0;
    const duration = 1600;
    const timer = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        if (heroScoreRef.current) {
          heroScoreRef.current.textContent = (4.8 * eased).toFixed(1);
        }
        if (t < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }, 120);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(rafId);
    };
  }, [isHeroVisible]);

  // Sticky Scroll-Parallax across 210vh:
  // 0.00 -> 0.36: ACT 1 — Giant Stars & 0.0 -> 4.8 auto-animate smoothly on their own!
  // 0.38 -> 0.68: Smooth parallax morph into Act 2 Infinite Review River!
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 50,
    damping: 22,
    mass: 0.45,
    restDelta: 0.0005,
  });

  // Act 1 Giant Rating Stage transforms
  const giantScale = useTransform(smoothScroll, [0, 0.32, 0.6], [0.96, 1.04, 0.72]);
  const giantY = useTransform(smoothScroll, [0, 0.36, 0.62], ['0vh', '-1vh', '-24vh']);
  const giantOpacity = useTransform(smoothScroll, [0, 0.4, 0.56], [1, 1, 0]);
  const starBurstSpread = useTransform(smoothScroll, [0, 0.35], [6, 16]);

  // Act 2 Infinite Review River transforms
  const riverOpacity = useTransform(smoothScroll, [0.44, 0.68], [0, 1]);
  const riverY = useTransform(smoothScroll, [0.44, 0.7], [80, 0]);
  const riverScale = useTransform(smoothScroll, [0.44, 0.7], [0.95, 1]);

  return (
    <section
      id="ulasan"
      className="relative bg-gradient-to-b from-[#F6EFE2] via-[#EFE4CF] to-[#F6EFE2]"
    >
      {/* Seamless top blend from EventCalculatorSection (#F6EFE2) into warm parchment */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 z-10 h-24"
        style={{
          background:
            'linear-gradient(180deg, #F6EFE2 0%, rgba(246,239,226,0.7) 55%, rgba(246,239,226,0) 100%)',
        }}
      />
      {/* UNIFIED SCROLL-PARALLAX RATING & AUTO-MOVING REVIEW WALL (HP 155vh + Desktop 210vh!) */}
      <div ref={trackRef} className="relative h-[155vh] lg:h-[210vh]">
        <div
          ref={heroStageRef}
          className="sticky top-0 flex h-[100svh] w-full flex-col justify-center overflow-hidden pt-16 pb-14 sm:pb-4 lg:h-screen lg:pb-0"
        >
          {/* Warm Ambient Golden & Crimson Radial Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EAA221]/20 blur-3xl"
          />

          {/* ============================================================ */}
          {/* ACT 1: GIANT 4.8★ RATING & STARS ZOOM-FORWARD PARALLAX INTRO */}
          {/* ============================================================ */}
          <motion.div
            style={{
              scale: giantScale,
              y: giantY,
              opacity: giantOpacity,
            }}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-4 text-center"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#161412] px-4 py-1.5 text-[11px] font-bold tracking-[0.24em] text-[#F7BE38] uppercase shadow-xl">
              <BadgeCheck className="h-4 w-4 text-emerald-400" />
              RATING NYATA GOFOOD JAWA BARAT
            </span>

            {/* GIANT 5 GOLDEN STARS AUTO-LIGHTING ONE-BY-ONE */}
            <motion.div
              style={{ gap: starBurstSpread }}
              className="mt-6 flex items-center justify-center gap-2 sm:gap-4"
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <AutoStar key={i} index={i} active={isHeroVisible} />
              ))}
            </motion.div>

            {/* MASSIVE 0.0 -> 4.8 / 5.0 AUTO-COUNTING HERO SCORE (0 RE-RENDERS!) */}
            <div className="mt-2 flex items-baseline justify-center gap-1.5 sm:mt-3 sm:gap-2">
              <span
                ref={heroScoreRef}
                className="font-display text-[74px] leading-none text-[#161412] tabular-nums drop-shadow-[0_12px_30px_rgba(22,20,18,0.16)] sm:text-[130px] lg:text-[156px]"
              >
                0.0
              </span>
              <span className="font-display text-2xl text-[#C92A2A] sm:text-4xl lg:text-5xl">/ 5.0</span>
            </div>

            <p className="max-w-lg text-xs font-semibold text-[#161412]/80 sm:text-sm lg:text-base">
              Dipercaya pecinta Japanese &amp; Korean Street Food di{' '}
              <strong className="text-[#C92A2A]">Kabupaten Bandung &amp; Festival Citylink</strong>
            </p>

            {/* 4 Mini Auto-Animated Gauge Pills */}
            <div className="mt-4 grid w-full max-w-3xl grid-cols-2 gap-2 sm:mt-6 sm:grid-cols-4 sm:gap-2.5">
              {RATING_METRICS.map((m, idx) => (
                <AutoMetricGauge
                  key={m.label}
                  label={m.label}
                  score={m.score}
                  pct={m.pct}
                  index={idx}
                  active={isHeroVisible}
                />
              ))}
            </div>

            {/* Scroll Cue to reveal Act 2 Review Stream */}
            <div className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-[#161412]/10 px-4 py-1.5 font-mono-receipt text-[10px] font-bold tracking-[0.2em] text-[#161412]/75 uppercase">
              SCROLL LAGI UNTUK BUKTI ULASAN NYATA
              <ChevronDown className="h-3.5 w-3.5 animate-bounce text-[#C92A2A]" />
            </div>
          </motion.div>

          {/* ============================================================ */}
          {/* ACT 2: INTERACTIVE TACTILE BOOTH REVIEW WALL                 */}
          {/* ============================================================ */}
          <motion.div
            style={{
              opacity: riverOpacity,
              y: riverY,
              scale: riverScale,
            }}
            className="relative z-30 flex w-full flex-col justify-between"
          >
            {/* Header Bar + Interactive Platform Filters */}
            <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-3 px-4 lg:flex-row lg:items-end lg:px-8">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#161412] px-3 py-1 font-mono-receipt text-[10px] font-bold tracking-[0.2em] text-[#F7BE38] uppercase">
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
                  DINDING ULASAN BOOTH • KLIK MENU UNTUK COBA
                </span>
                <h2 className="font-display mt-1.5 text-[25px] leading-none text-[#161412] uppercase sm:mt-2 sm:text-4xl lg:text-5xl">
                  KATA PELANGGAN <span className="text-[#C92A2A]">KHANTAKO</span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    'Semua',
                    'GoFood',
                    'Google Maps',
                    'Instagram',
                    ...(userReviews.length > 0 ? (['Ulasan Web'] as const) : []),
                  ] as const
                ).map((tab) => {
                  const active = platformFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setPlatformFilter(tab)}
                      className={`rounded-full border-2 px-2.5 py-1 text-[10px] font-extrabold transition sm:px-3 sm:py-1.5 sm:text-[11px] ${
                        active
                          ? 'border-[#161412] bg-[#161412] text-[#F7BE38] shadow-[2px_2px_0px_#EAA221]'
                          : 'border-[#161412]/20 bg-[#FFFDF9] text-[#161412] hover:border-[#161412]'
                      }`}
                    >
                      {tab === 'Google Maps' ? 'Maps' : tab}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TACTILE WASHI-TAPED REVIEW WALL (ALTERNATING CREAM & ESPRESSO CARDS!) */}
            <div className="relative mt-3 overflow-hidden py-3 sm:mt-5 sm:py-5">
              {/* Soft Cream Edge Fades */}
              <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-6 bg-gradient-to-r from-[#EFE4CF] to-transparent sm:w-20" />
              <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-6 bg-gradient-to-l from-[#EFE4CF] to-transparent sm:w-20" />

              {filteredReviews.length >= 4 ? (
                <div className="animate-marquee-cards flex items-stretch gap-3.5 pr-3.5 sm:gap-6 sm:pr-6">
                  {[...filteredReviews, ...filteredReviews].map((rev, idx) => {
                    const isDarkCard = idx % 2 === 1;
                    const tiltClass = idx % 2 === 0 ? '-rotate-[1.2deg]' : 'rotate-[1.1deg]';
                    const isAdded = addedReviewId === rev.id;

                    return (
                      <article
                        key={`${rev.id}-${idx}`}
                        className={`group relative flex w-[228px] shrink-0 flex-col justify-between rounded-[18px] border-2 border-[#161412] p-2.5 transition-all duration-300 hover:z-20 hover:-translate-y-2 hover:rotate-0 sm:w-[340px] sm:rounded-[24px] sm:p-5 lg:w-[360px] ${tiltClass} ${
                          isDarkCard
                            ? 'bg-[#1B1614] text-[#FFFDF9] shadow-[4px_4px_0px_#C92A2A] sm:shadow-[6px_6px_0px_#C92A2A]'
                            : 'bg-[#FFFDF9] text-[#161412] shadow-[4px_4px_0px_#EAA221] sm:shadow-[6px_6px_0px_#EAA221]'
                        }`}
                      >
                        {/* Authentic Top Washi Tape Accent */}
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute -top-2 left-1/2 h-3 w-12 -translate-x-1/2 -rotate-2 rounded-xs border border-[#161412]/15 opacity-90 shadow-xs sm:-top-2.5 sm:h-4 sm:w-16 ${
                            isDarkCard ? 'bg-[#EAA221]' : 'bg-[#C92A2A]/85'
                          }`}
                        />

                        <div>
                          {/* Platform Stamp + Stars */}
                          <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                            <span
                              className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[8.5px] font-extrabold tracking-wider uppercase sm:gap-1 sm:px-2.5 sm:text-[10px] ${
                                rev.platform === 'GoFood'
                                  ? 'bg-emerald-500/20 text-emerald-600'
                                  : rev.platform === 'Instagram'
                                    ? 'bg-pink-500/20 text-pink-500'
                                    : rev.platform === 'Ulasan Web'
                                      ? 'bg-[#C92A2A] text-white'
                                      : 'bg-[#EAA221]/25 text-[#9A5B00]'
                              } ${isDarkCard && rev.platform !== 'Ulasan Web' ? '!text-[#F7BE38]' : ''}`}
                            >
                              <BadgeCheck className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                              {rev.platform}
                            </span>

                            <div className="flex items-center gap-0.5 text-[#EAA221]">
                              {Array.from({ length: rev.rating }).map((_, s) => (
                                <Star key={s} className="h-2.5 w-2.5 fill-current sm:h-3.5 sm:w-3.5" />
                              ))}
                              <span
                                className={`ml-1 hidden whitespace-nowrap font-mono-receipt text-[10px] font-bold sm:inline ${
                                  isDarkCard ? 'text-[#E9DEC9]/70' : 'text-[#161412]/60'
                                }`}
                              >
                                {rev.dateLabel}
                              </span>
                            </div>
                          </div>

                          {/* Shoppable Food Photo Strip (+ Coba Menu Ini!) */}
                          <div
                            className={`mt-2 flex items-center gap-2 rounded-xl border p-1.5 sm:mt-3.5 sm:gap-3 sm:rounded-2xl sm:p-2.5 ${
                              isDarkCard
                                ? 'border-white/12 bg-white/[0.06]'
                                : 'border-[#161412]/10 bg-[#F6EFE2]'
                            }`}
                          >
                            <img
                              src={rev.proofImage}
                              alt={rev.menuOrdered}
                              className="h-9 w-9 shrink-0 rounded-lg border border-[#FFFDF9] object-cover shadow-sm sm:h-13 sm:w-13 sm:rounded-xl sm:border-2"
                            />
                            <div className="min-w-0 flex-1">
                              <span
                                className={`inline-block rounded px-1 py-0.5 font-mono-receipt text-[7.5px] font-extrabold uppercase sm:px-1.5 sm:text-[9px] ${
                                  isDarkCard
                                    ? 'bg-[#EAA221]/20 text-[#F7BE38]'
                                    : 'bg-[#C92A2A]/12 text-[#9A2121]'
                                }`}
                              >
                                {rev.highlightTag}
                              </span>
                              <p className="mt-0.5 truncate text-[10px] font-extrabold sm:text-xs">
                                {rev.menuOrdered}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTryFromReview(rev)}
                              title={`Tambah ${rev.menuOrdered} ke Nampan`}
                              className={`inline-flex shrink-0 flex-col items-center rounded-lg px-1.5 py-1 text-[9px] font-extrabold transition active:scale-95 sm:rounded-xl sm:px-2.5 sm:py-1.5 sm:text-[10px] ${
                                isAdded
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-[#EAA221] text-[#161412] hover:bg-[#F7BE38]'
                              }`}
                            >
                              {isAdded ? <Check className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" /> : <Plus className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" />}
                              <span className="font-mono-receipt text-[8px] sm:text-[9px]">
                                {formatK(rev.price)}
                              </span>
                            </button>
                          </div>

                          {/* Quote */}
                          <div className="mt-2 sm:mt-3.5">
                            <Quote
                              className={`mb-0.5 h-3 w-3 sm:mb-1 sm:h-4 sm:w-4 ${
                                isDarkCard ? 'text-[#EAA221]/60' : 'text-[#C92A2A]/45'
                              }`}
                            />
                            <p
                              className={`line-clamp-3 text-[10.5px] leading-snug sm:line-clamp-none sm:text-[13px] sm:leading-relaxed ${
                                isDarkCard ? 'text-[#E9DEC9]/90' : 'text-[#221A15]'
                              }`}
                            >
                              &ldquo;{rev.quote}&rdquo;
                            </p>
                          </div>
                        </div>

                        {/* Crisp Reviewer Footer */}
                        <div
                          className={`mt-2.5 flex items-center justify-between gap-1.5 border-t border-dashed pt-2 sm:mt-4 sm:gap-2 sm:pt-3 ${
                            isDarkCard ? 'border-white/15' : 'border-[#161412]/15'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-extrabold text-white shadow-sm sm:h-8 sm:w-8 sm:text-[11px] ${rev.avatarBg}`}
                            >
                              {rev.avatarInitials}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[10px] font-extrabold sm:text-xs">{rev.reviewer}</p>
                              <p
                                className={`flex items-center gap-0.5 truncate text-[8.5px] sm:gap-1 sm:text-[10px] ${
                                  isDarkCard ? 'text-[#E9DEC9]/65' : 'text-[#161412]/60'
                                }`}
                              >
                                <Store className="h-2 w-2 shrink-0 text-[#C92A2A] sm:h-2.5 sm:w-2.5" />
                                {rev.branch}
                              </p>
                            </div>
                          </div>

                          {rev.verifyUrl && (
                            <a
                              href={rev.verifyUrl}
                              target="_blank"
                              rel="noreferrer"
                              className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-1 text-[8.5px] font-extrabold transition sm:gap-1 sm:px-3 sm:py-1.5 sm:text-[10px] ${
                                isDarkCard
                                  ? 'bg-white/10 text-[#F7BE38] hover:bg-[#EAA221] hover:text-[#161412]'
                                  : 'bg-[#161412] text-[#F7BE38] hover:bg-[#C92A2A] hover:text-white'
                              }`}
                            >
                              {rev.verifyLabel}
                              <ExternalLink className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="mx-auto flex max-w-7xl justify-start gap-6 overflow-x-auto px-6 py-2 lg:justify-center">
                  {filteredReviews.map((rev, idx) => {
                    const isDarkCard = idx % 2 === 1;
                    const isAdded = addedReviewId === rev.id;
                    return (
                      <article
                        key={rev.id}
                        className={`relative flex w-[320px] shrink-0 flex-col justify-between rounded-[24px] border-2 border-[#161412] p-5 sm:w-[360px] ${
                          isDarkCard
                            ? 'bg-[#1B1614] text-[#FFFDF9] shadow-[6px_6px_0px_#C92A2A]'
                            : 'bg-[#FFFDF9] text-[#161412] shadow-[6px_6px_0px_#EAA221]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#EAA221]/20 px-2.5 py-0.5 text-[10px] font-extrabold text-[#EAA221] uppercase">
                              <BadgeCheck className="h-3 w-3" />
                              {rev.platform}
                            </span>
                            <div className="flex items-center gap-0.5 text-[#EAA221]">
                              {Array.from({ length: rev.rating }).map((_, s) => (
                                <Star key={s} className="h-3.5 w-3.5 fill-current" />
                              ))}
                            </div>
                          </div>

                          <div
                            className={`mt-3.5 flex items-center gap-3 rounded-2xl border p-2.5 ${
                              isDarkCard
                                ? 'border-white/12 bg-white/[0.06]'
                                : 'border-[#161412]/10 bg-[#F6EFE2]'
                            }`}
                          >
                            <img
                              src={rev.proofImage}
                              alt={rev.menuOrdered}
                              className="h-13 w-13 shrink-0 rounded-xl border-2 border-[#FFFDF9] object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-extrabold">{rev.menuOrdered}</p>
                              <p className="font-mono-receipt text-[10px] opacity-70">
                                {rev.highlightTag}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTryFromReview(rev)}
                              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#EAA221] px-2.5 py-1.5 text-[10px] font-extrabold text-[#161412]"
                            >
                              {isAdded ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                              {formatK(rev.price)}
                            </button>
                          </div>

                          <p className="mt-3 text-xs leading-relaxed sm:text-[13px]">
                            &ldquo;{rev.quote}&rdquo;
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-dashed border-current/15 pt-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-extrabold text-white ${rev.avatarBg}`}
                            >
                              {rev.avatarInitials}
                            </span>
                            <div>
                              <p className="text-xs font-extrabold">{rev.reviewer}</p>
                              <p className="text-[10px] opacity-65">{rev.branch}</p>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom Interactive Action Strip + Write Your Review CTA */}
            <div className="mx-auto mt-2.5 w-full max-w-7xl px-4 sm:mt-3 sm:px-6 lg:px-8">
              <div className="flex flex-col items-center justify-between gap-2.5 rounded-xl border-2 border-[#161412] bg-[#161412] px-3.5 py-2.5 text-[#FFFDF9] shadow-[4px_4px_0px_#C92A2A] sm:flex-row sm:gap-3 sm:rounded-2xl sm:px-5 sm:py-3.5 sm:shadow-[5px_5px_0px_#C92A2A]">
                <div className="flex items-center justify-center gap-1.5 text-center sm:justify-start sm:gap-2.5 sm:text-left">
                  <MapPin className="hidden h-4 w-4 shrink-0 text-[#F7BE38] sm:block" />
                  <p className="text-[11px] leading-snug font-semibold text-[#E9DEC9] sm:text-xs">
                    <MapPin className="mr-1 -mt-0.5 inline h-3 w-3 text-[#F7BE38] sm:hidden" />
                    Pernah jajan di Khantako?{' '}
                    <strong className="text-white">
                      Tempel ulasanmu langsung di dinding ini!
                    </strong>
                  </p>
                </div>

                <div className="flex w-full flex-wrap items-center justify-center gap-1.5 sm:w-auto sm:gap-2">
                  <button
                    type="button"
                    onClick={() => setWriteOpen(true)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#C92A2A] px-2.5 py-1.5 text-[10px] font-extrabold tracking-wide text-white uppercase shadow transition hover:bg-[#EAA221] hover:text-[#161412] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-[11px] sm:tracking-wider"
                  >
                    <PenLine className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    Tulis Ulasan<span className="hidden sm:inline"> Kamu</span>
                  </button>
                  <a
                    href="https://www.google.com/maps/search/Khantako+Takoyaki+Kabupaten+Bandung+Jawa+Barat"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EAA221] px-2.5 py-1.5 text-[10px] font-extrabold text-[#161412] transition hover:bg-[#F7BE38] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-[11px]"
                  >
                    <span className="hidden sm:inline">Google </span>Maps
                    <ExternalLink className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                  </a>
                  <a
                    href="https://www.instagram.com/khantako_takoyaki/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-white/5 px-2.5 py-1.5 text-[10px] font-bold text-white transition hover:border-[#EAA221] hover:text-[#F7BE38] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-[11px]"
                  >
                    <span className="sm:hidden">Instagram</span>
                    <span className="hidden sm:inline">{KHANTAKO_INFO.instagram}</span>
                    <ArrowUpRight className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Crisp Sculpted Wave Transition into Lokasi & Cabang Kami (#22100E) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-20 -mt-20 -mb-[2px] sm:-mt-12 lg:mt-0 lg:pt-4"
      >
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="pointer-events-none block h-10 w-full sm:h-14"
        >
          <path d="M-2,48 C360,-4 1080,-4 1442,48 L1442,74 L-2,74 Z" fill="#22100E" />
          <path
            d="M-2,48 C360,-4 1080,-4 1442,48"
            fill="none"
            stroke="#EAA221"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      {/* LIVE GUESTBOOK MODAL: TEMPEL ULASAN KE DINDING KHANTAKO */}
      <AnimatePresence>
        {writeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
            onClick={() => setWriteOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSubmitReview}
              className="w-full max-w-md rounded-[28px] border-2 border-[#161412] bg-[#FFFDF9] p-6 text-[#161412] shadow-[10px_10px_0px_#EAA221]"
            >
              <div className="flex items-center justify-between border-b border-dashed border-[#161412]/15 pb-3">
                <div>
                  <span className="font-mono-receipt text-[10px] font-extrabold tracking-[0.2em] text-[#C92A2A] uppercase">
                    DINDING ULASAN PENGUNJUNG
                  </span>
                  <h3 className="font-display text-2xl text-[#161412] uppercase">
                    TULIS KESANMU DI KHANTAKO
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setWriteOpen(false)}
                  aria-label="Tutup form ulasan"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#161412]/20 hover:bg-[#161412] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {/* Interactive 5-Star Picker */}
                <div>
                  <span className="font-mono-receipt text-[10px] font-extrabold text-[#161412]/70 uppercase">
                    Rating Kamu
                  </span>
                  <div className="mt-1 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setDraftRating(star)}
                        aria-label={`Beri ${star} bintang`}
                        className="transition hover:scale-110"
                      >
                        <Star
                          className={`h-7 w-7 ${
                            star <= draftRating
                              ? 'fill-[#EAA221] text-[#C92A2A]'
                              : 'text-[#161412]/20'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 font-mono-receipt text-xs font-extrabold text-[#C92A2A]">
                      {draftRating}.0 / 5.0
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="rev-name"
                      className="font-mono-receipt text-[10px] font-extrabold text-[#161412]/70 uppercase"
                    >
                      Nama Kamu
                    </label>
                    <input
                      id="rev-name"
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      placeholder="cth: Naurah / Raka"
                      className="mt-1 w-full rounded-xl border-2 border-[#161412]/20 bg-[#F6EFE2] px-3 py-2 text-xs font-bold focus:border-[#161412] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rev-branch"
                      className="font-mono-receipt text-[10px] font-extrabold text-[#161412]/70 uppercase"
                    >
                      Cabang
                    </label>
                    <select
                      id="rev-branch"
                      value={draftBranch}
                      onChange={(e) => setDraftBranch(e.target.value)}
                      className="mt-1 w-full rounded-xl border-2 border-[#161412]/20 bg-[#F6EFE2] px-3 py-2 text-xs font-bold focus:border-[#161412] focus:bg-white focus:outline-none"
                    >
                      {KHANTAKO_BRANCHES.map((b) => (
                        <option key={b.id} value={b.name}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rev-menu"
                    className="font-mono-receipt text-[10px] font-extrabold text-[#161412]/70 uppercase"
                  >
                    Menu yang Kamu Pesan
                  </label>
                  <select
                    id="rev-menu"
                    value={draftMenuId}
                    onChange={(e) => setDraftMenuId(e.target.value)}
                    className="mt-1 w-full rounded-xl border-2 border-[#161412]/20 bg-[#F6EFE2] px-3 py-2 text-xs font-bold focus:border-[#161412] focus:bg-white focus:outline-none"
                  >
                    {MENU_ITEMS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.variants[0].label})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rev-quote"
                    className="font-mono-receipt text-[10px] font-extrabold text-[#161412]/70 uppercase"
                  >
                    Ceritakan Rasanya
                  </label>
                  <textarea
                    id="rev-quote"
                    required
                    rows={3}
                    value={draftQuote}
                    onChange={(e) => setDraftQuote(e.target.value)}
                    placeholder="cth: Corndog moza-nya molor parah, saus dipisah bikin tetap renyah!"
                    className="mt-1 w-full rounded-xl border-2 border-[#161412]/20 bg-[#F6EFE2] px-3 py-2 text-xs font-medium focus:border-[#161412] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#161412] bg-[#C92A2A] px-5 py-3 text-xs font-extrabold tracking-wider text-white uppercase shadow-[3px_3px_0px_#161412] transition hover:bg-[#161412] hover:text-[#F7BE38]"
              >
                <Send className="h-3.5 w-3.5" />
                Tempel ke Dinding Ulasan
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
