import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  MapPin,
  Sparkles,
  Store,
  X,
  ZoomIn,
} from 'lucide-react';
import { KHANTAKO_INFO } from '../data/menuData';

interface KhantakoEventItem {
  id: string;
  title: string;
  venue: string;
  dateLabel: string;
  year: string;
  category: string;
  organizer: string;
  poster: string;
  highlight?: string;
}

const KHANTAKO_EVENTS: KhantakoEventItem[] = [
  {
    id: 'evt-kkjb-bi-2025',
    title: 'Karya Kreatif Jawa Barat 2025',
    venue: 'Bandung Trans Convention Center',
    dateLabel: '17–20 Juli 2025',
    year: '2025',
    category: 'Kurasi Bank Indonesia',
    organizer: 'Bank Indonesia Jabar • Sunda Karsa Fest',
    poster: '/images/events/event-kkjb-bi-2025.jpg',
    highlight: 'UMKM Terkurasi BI',
  },
  {
    id: 'evt-sabuga-itb-2026',
    title: 'Amaze U — The Greatest 9',
    venue: 'Gedung Sabuga ITB, Bandung',
    dateLabel: '24–25 Juli 2026',
    year: '2026',
    category: 'Sekolah & Kampus',
    organizer: 'BPK Penabur 76 • Booth No. 15',
    poster: '/images/events/event-sabuga-itb-2026.jpg',
    highlight: 'Booth No. 15',
  },
  {
    id: 'evt-foodbash-summarecon-2025',
    title: 'Foodbash Kuliner Munggahan',
    venue: 'Summarecon Mall Bandung',
    dateLabel: '22–28 Feb 2025',
    year: '2025',
    category: 'Mall & Food Festival',
    organizer: 'Food Festival Bandung × WIKA EO',
    poster: '/images/events/event-foodbash-summarecon-2025.jpg',
  },
  {
    id: 'evt-seuhaaah-braga-2025',
    title: 'DIGI Seuhaaah Festival',
    venue: 'Braga Citywalk Bandung',
    dateLabel: 'Sabtu–Minggu, Agu 2025',
    year: '2025',
    category: 'Mall & Food Festival',
    organizer: 'Bank BJB × Braga Weekend Market',
    poster: '/images/events/event-seuhaaah-braga-2025.jpg',
  },
  {
    id: 'evt-riang-riung-kbp-2025',
    title: 'Riang Riung Festival',
    venue: 'Bale Pare, Kota Baru Parahyangan',
    dateLabel: '04–08 Juni 2025',
    year: '2025',
    category: 'Festival Kuliner',
    organizer: 'FFB × WIKA EO',
    poster: '/images/events/event-riang-riung-kbp-2025.jpg',
  },
  {
    id: 'evt-jajanan-receh-garut-2025',
    title: 'Festival Jajanan Receh',
    venue: 'Ciplaz Garut',
    dateLabel: '27 Jun – 06 Jul 2025',
    year: '2025',
    category: 'Festival Kuliner',
    organizer: 'Bank BJB × FFB × WIKA EO',
    poster: '/images/events/event-jajanan-receh-garut-2025.jpg',
  },
  {
    id: 'evt-lebaran-tsm-2024',
    title: 'Kuliner Rame Rame Lebaran',
    venue: 'Plaza Trans Studio Mall Bandung',
    dateLabel: '09–14 April 2024',
    year: '2024',
    category: 'Mall & Food Festival',
    organizer: 'WIKA Organizer × FFB',
    poster: '/images/events/event-lebaran-tsm-2024.jpg',
  },
  {
    id: 'evt-capgomeh-bip-2024',
    title: 'Cap Go Meh Food Festival',
    venue: 'Terrace Mall — Bandung Indah Plaza',
    dateLabel: '20–25 Feb 2024',
    year: '2024',
    category: 'Mall & Food Festival',
    organizer: 'The Paradise Organizer × BIP',
    poster: '/images/events/event-capgomeh-bip-2024.jpg',
  },
  {
    id: 'evt-jajanan-receh-garut-2024',
    title: 'Festival Jajanan Receh — Tahun Baru',
    venue: 'Parkir Tropikana Ciplaz Garut',
    dateLabel: '28 Des 2024 – 05 Jan 2025',
    year: '2024',
    category: 'Festival Kuliner',
    organizer: 'FFB × WIKA EO',
    poster: '/images/events/event-jajanan-receh-garut-2024.jpg',
  },
  {
    id: 'evt-eleon-market',
    title: 'Eleon Market — Tenant Line Up',
    venue: 'Bandung Pop-Up Market',
    dateLabel: 'Official F&B Tenant',
    year: '2024',
    category: 'Pop-Up Market',
    organizer: 'Eleon Market',
    poster: '/images/events/event-eleon-market.jpg',
  },
  {
    id: 'evt-mom-baby-kids-2023',
    title: 'Mom, Baby and Kids Fair 2023',
    venue: 'Bandung Family Exhibition',
    dateLabel: '2023',
    year: '2023',
    category: 'Pameran Keluarga',
    organizer: 'The Paradise Organizer',
    poster: '/images/events/event-mom-baby-kids-2023.jpg',
  },
  {
    id: 'evt-seuhaaah-paskal-2022',
    title: 'Seuhaaah Festival — FFB Vol. 33',
    venue: 'Lobby Langit 23 Paskal Bandung',
    dateLabel: '17–21 Agustus 2022',
    year: '2022',
    category: 'Mall & Food Festival',
    organizer: 'Food Festival Bandung × 23 Paskal',
    poster: '/images/events/event-seuhaaah-paskal-2022.jpg',
  },
  {
    id: 'evt-summer-bites-ciwalk-2022',
    title: 'Summer Bites Culinary — FFB Vol. 32',
    venue: 'Union Square & Green Park Ciwalk',
    dateLabel: '03–07 Agustus 2022',
    year: '2022',
    category: 'Mall & Food Festival',
    organizer: 'Food Festival Bandung × Cihampelas Walk',
    poster: '/images/events/event-summer-bites-ciwalk-2022.jpg',
  },
  {
    id: 'evt-asian-cuisine-ip-2022',
    title: 'Culinary Festival — Asian Cuisine',
    venue: 'Atrium Hall Istana Plaza Bandung',
    dateLabel: '28 Jan – 06 Feb 2022',
    year: '2022',
    category: 'Mall & Food Festival',
    organizer: 'Istana Plaza Bandung',
    poster: '/images/events/event-asian-cuisine-ip-2022.jpg',
  },
  {
    id: 'evt-bandung-boga-carita-2020',
    title: 'Bandung Boga Carita',
    venue: 'Lap. Prabuwangi Park, Bandung',
    dateLabel: '18 April 2020',
    year: '2020',
    category: 'Festival Musik & Kuliner',
    organizer: 'Bandung Boga Carita',
    poster: '/images/events/event-bandung-boga-carita-2020.jpg',
  },
  {
    id: 'evt-bandung-baheula-ciwalk-2020',
    title: 'Food Club Culinary — Bandung Baheula',
    venue: 'Cihampelas Walk (Ciwalk), Bandung',
    dateLabel: '11–15 Maret 2020',
    year: '2020',
    category: 'Mall & Food Festival',
    organizer: 'Food Club Culinary × Cihampelas Walk',
    poster: '/images/events/event-bandung-baheula-ciwalk-2020.jpg',
  },
  {
    id: 'evt-food-club-bip-2019',
    title: 'Food Club Culinary Fiesta',
    venue: 'Bandung Indah Plaza (BIP)',
    dateLabel: '18–22 September 2019',
    year: '2019',
    category: 'Mall & Food Festival',
    organizer: 'Food Club Culinary × KAMI Production',
    poster: '/images/events/event-food-club-bip-2019.jpg',
  },
  {
    id: 'evt-super-generation-fest',
    title: 'Super Generation Fest',
    venue: 'Bandung',
    dateLabel: 'Official F&B Tenant',
    year: '2019',
    category: 'Festival Musik & Kuliner',
    organizer: 'SuperMusic × 3Hundred',
    poster: '/images/events/event-super-generation-fest.jpg',
  },
  {
    id: 'evt-kids-geo-weekend',
    title: 'Bandung Kids Geo Weekend',
    venue: 'Geo Fun Bandung — Food Bazaar',
    dateLabel: 'Official Food Bazaar Tenant',
    year: '2019',
    category: 'Festival Keluarga',
    organizer: 'Geo Fun Bandung',
    poster: '/images/events/event-kids-geo-weekend.jpg',
  },
  {
    id: 'evt-food-club-bip-2018',
    title: 'Food Club Culinary Festival',
    venue: 'Area Terrace, Bandung Indah Plaza',
    dateLabel: '14–18 November 2018',
    year: '2018',
    category: 'Mall & Food Festival',
    organizer: 'Food Club Culinary × KAMI Production',
    poster: '/images/events/event-food-club-bip-2018.jpg',
  },
];

const EVENT_TRUST_METRICS = [
  { label: 'Kurasi Resmi', value: 'Bank Indonesia', detail: 'KKJB 2025', pct: 100 },
  { label: 'Mall & Festival', value: '8+ Mall Besar', detail: 'TSM • Summarecon • IP', pct: 96 },
  { label: 'Kampus & Sekolah', value: 'Sabuga ITB', detail: 'The Greatest 9', pct: 94 },
  { label: 'Konsisten Hadir', value: 'Sejak 2018', detail: 'Bandung, KBP & Garut', pct: 98 },
];

/* Auto-animated golden badge icons — zero React re-renders during scroll! */
const AutoTrustBadge: React.FC<{ index: number; active: boolean }> = ({ index, active }) => (
  <motion.div
    initial={{ scale: 0.45, opacity: 0.25, rotate: -14 }}
    animate={
      active
        ? { scale: 1, opacity: 1, rotate: 0 }
        : { scale: 0.45, opacity: 0.25, rotate: -14 }
    }
    transition={{
      type: 'spring',
      stiffness: 240,
      damping: 18,
      delay: active ? 0.1 + index * 0.11 : 0,
    }}
    className="relative"
  >
    <Award className="h-7 w-7 fill-[#F7BE38]/30 text-[#EAA221] drop-shadow-[0_6px_14px_rgba(234,162,33,0.45)] sm:h-11 sm:w-11 lg:h-13 lg:w-13" />
  </motion.div>
);

const AutoTrustMetricCard: React.FC<{
  label: string;
  value: string;
  detail: string;
  pct: number;
  index: number;
  active: boolean;
}> = ({ label, value, detail, pct, index, active }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
    transition={{ duration: 0.5, delay: active ? 0.35 + index * 0.08 : 0 }}
    className="rounded-xl border border-[#161412]/12 bg-[#FFFDF9]/92 px-2.5 py-2 text-left shadow-sm backdrop-blur-sm sm:rounded-2xl sm:px-3.5 sm:py-2.5"
  >
    <div className="flex items-center justify-between gap-1 text-[9.5px] font-bold sm:text-[10.5px]">
      <span className="truncate text-[#161412]/65 uppercase">{label}</span>
      <span className="shrink-0 font-mono-receipt text-[9px] font-extrabold text-[#C92A2A] sm:text-[10px]">
        {detail}
      </span>
    </div>
    <p className="font-display mt-0.5 truncate text-sm tracking-wide text-[#161412] uppercase sm:text-base">
      {value}
    </p>
    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#161412]/10">
      <motion.div
        initial={{ width: '0%' }}
        animate={{ width: active ? `${pct}%` : '0%' }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: active ? 0.4 + index * 0.09 : 0 }}
        className="h-full rounded-full bg-gradient-to-r from-[#EAA221] to-[#C92A2A]"
      />
    </div>
  </motion.div>
);

export const ReviewsSection: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const heroCountRef = useRef<HTMLSpanElement>(null);

  const [selectedEventIdx, setSelectedEventIdx] = useState<number | null>(null);
  const [showAllModal, setShowAllModal] = useState(false);

  const isHeroVisible = useInView(heroStageRef, { once: false, amount: 0.25 });

  // Auto-count 0 -> 13+ on entry (0 React re-renders!)
  useEffect(() => {
    let rafId = 0;
    if (!isHeroVisible) {
      if (heroCountRef.current) heroCountRef.current.textContent = '0';
      return;
    }
    const start = performance.now();
    const duration = 1150;
    const targetCount = KHANTAKO_EVENTS.length;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      if (heroCountRef.current) {
        const current = Math.round(targetCount * eased);
        heroCountRef.current.textContent = t >= 1 ? `${targetCount}+` : `${current}`;
      }
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isHeroVisible]);

  // Keyboard navigation inside Lightbox modal
  useEffect(() => {
    if (selectedEventIdx === null && !showAllModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedEventIdx !== null) {
          setSelectedEventIdx(null);
        } else {
          setShowAllModal(false);
        }
      } else if (selectedEventIdx !== null && e.key === 'ArrowRight') {
        setSelectedEventIdx((prev) =>
          prev === null ? null : (prev + 1) % KHANTAKO_EVENTS.length
        );
      } else if (selectedEventIdx !== null && e.key === 'ArrowLeft') {
        setSelectedEventIdx((prev) =>
          prev === null ? null : (prev - 1 + KHANTAKO_EVENTS.length) % KHANTAKO_EVENTS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEventIdx, showAllModal]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 52,
    damping: 22,
    mass: 0.45,
  });

  // Act 1 Giant Event Trust Intro transforms (same cinematic parallax feel!)
  const giantScale = useTransform(smoothScroll, [0, 0.32, 0.6], [0.96, 1.04, 0.72]);
  const giantY = useTransform(smoothScroll, [0, 0.36, 0.62], ['0vh', '-1vh', '-24vh']);
  const giantOpacity = useTransform(smoothScroll, [0, 0.4, 0.56], [1, 1, 0]);
  const badgeBurstSpread = useTransform(smoothScroll, [0, 0.35], [6, 16]);

  // Act 2 Infinite Event Poster Wall transforms
  const riverOpacity = useTransform(smoothScroll, [0.44, 0.68], [0, 1]);
  const riverY = useTransform(smoothScroll, [0.44, 0.7], [80, 0]);
  const riverScale = useTransform(smoothScroll, [0.44, 0.7], [0.95, 1]);

  const selectedEvent =
    selectedEventIdx !== null ? KHANTAKO_EVENTS[selectedEventIdx] : null;

  const scrollToBoothRental = () => {
    document.getElementById('paket-acara')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="ulasan"
      className="relative bg-gradient-to-b from-[#F6EFE2] via-[#EFE4CF] to-[#F6EFE2]"
    >
      {/* Seamless top blend from GallerySection (#F6EFE2) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 z-10 h-24"
        style={{
          background:
            'linear-gradient(180deg, #F6EFE2 0%, rgba(246,239,226,0.7) 55%, rgba(246,239,226,0) 100%)',
        }}
      />

      {/* UNIFIED SCROLL-PARALLAX EVENT TRUST INTRO & POSTER WALL (HP 155vh + Desktop 210vh!) */}
      <div ref={trackRef} className="relative h-[155vh] lg:h-[210vh]">
        <div
          ref={heroStageRef}
          className="sticky top-0 flex h-[100svh] w-full flex-col justify-center overflow-hidden pt-28 pb-4 sm:pt-28 sm:pb-6 lg:h-screen lg:pt-20 lg:pb-0"
        >
          {/* Warm Ambient Golden & Crimson Radial Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EAA221]/20 blur-3xl"
          />

          {/* ============================================================ */}
          {/* ACT 1: KEPERCAYAAN PELANGGAN PADA MENGIKUTI EVENT            */}
          {/* ============================================================ */}
          <motion.div
            style={{
              scale: giantScale,
              y: giantY,
              opacity: giantOpacity,
            }}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pt-20 text-center lg:pt-12"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#161412] px-4 py-1.5 text-[10px] font-bold tracking-[0.2em] text-[#F7BE38] uppercase shadow-xl sm:text-[11px] sm:tracking-[0.24em]">
              <BadgeCheck className="h-3.5 w-3.5 text-emerald-400 sm:h-4 sm:w-4" />
              JEJAK EVENT RESMI • 2018 – 2026
            </span>

            {/* 5 GOLDEN TRUST BADGES AUTO-LIGHTING ONE-BY-ONE */}
            <motion.div
              style={{ gap: badgeBurstSpread }}
              className="mt-4 flex items-center justify-center gap-2 sm:mt-6 sm:gap-4"
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <AutoTrustBadge key={i} index={i} active={isHeroVisible} />
              ))}
            </motion.div>

            {/* MASSIVE 0 -> 13+ EVENT AUTO-COUNTING HERO NUMBER */}
            <div className="mt-1.5 flex items-baseline justify-center gap-2 sm:mt-3 sm:gap-3">
              <span
                ref={heroCountRef}
                className="font-display text-[58px] leading-none text-[#161412] tabular-nums drop-shadow-[0_12px_30px_rgba(22,20,18,0.16)] sm:text-[124px] lg:text-[152px]"
              >
                0
              </span>
              <span className="font-display text-xl text-[#C92A2A] uppercase sm:text-4xl lg:text-5xl">
                EVENT BESAR
              </span>
            </div>

            <p className="mt-1 max-w-2xl text-xs font-extrabold text-[#161412] sm:text-base lg:text-lg">
              Kepercayaan pelanggan pada mengikuti event
            </p>
            <p className="mt-1 max-w-xl text-[11px] font-medium text-[#161412]/75 sm:text-sm">
              Dipercaya hadir di kurasi resmi{' '}
              <strong className="text-[#C92A2A]">Bank Indonesia, Sabuga ITB, Summarecon Mall</strong>
              , hingga <strong className="text-[#C92A2A]">Trans Studio Mall Bandung</strong>.
            </p>

            {/* 4 Mini Auto-Animated Event Credibility Cards */}
            <div className="mt-4 grid w-full max-w-3xl grid-cols-2 gap-2 sm:mt-6 sm:grid-cols-4 sm:gap-2.5">
              {EVENT_TRUST_METRICS.map((m, idx) => (
                <AutoTrustMetricCard
                  key={m.label}
                  label={m.label}
                  value={m.value}
                  detail={m.detail}
                  pct={m.pct}
                  index={idx}
                  active={isHeroVisible}
                />
              ))}
            </div>

            {/* Scroll Cue to reveal Act 2 Event Posters */}
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#161412]/10 px-3 py-1 font-mono-receipt text-[9px] font-bold tracking-[0.16em] text-[#161412]/75 uppercase sm:mt-7 sm:px-4 sm:py-1.5 sm:text-[10px] sm:tracking-[0.2em]">
              SCROLL LAGI UNTUK LIHAT FOTO &amp; POSTER EVENT
              <ChevronDown className="h-3 w-3 animate-bounce text-[#C92A2A] sm:h-3.5 sm:w-3.5" />
            </div>
          </motion.div>

          {/* ============================================================ */}
          {/* ACT 2: DINDING FOTO & POSTER EVENT RESMI KHANTAKO            */}
          {/* ============================================================ */}
          <motion.div
            style={{
              opacity: riverOpacity,
              y: riverY,
              scale: riverScale,
            }}
            className="relative z-30 flex w-full flex-col justify-between"
          >
            {/* Header Bar */}
            <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-2 px-4 sm:flex-row sm:items-end lg:px-8">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#161412] px-2.5 py-0.5 font-mono-receipt text-[8.5px] font-bold tracking-[0.14em] text-[#F7BE38] uppercase sm:gap-1.5 sm:px-3 sm:py-1 sm:text-[10px] sm:tracking-[0.2em]">
                  <Sparkles className="h-3 w-3 text-[#F7BE38] sm:h-3.5 sm:w-3.5" />
                  DOKUMENTASI EVENT NYATA • {KHANTAKO_EVENTS.length} EVENT TERCATAT
                </span>
                <h2 className="font-display mt-1.5 text-[22px] leading-none text-[#161412] uppercase sm:mt-2 sm:text-[2.1rem] md:text-[2.5rem] xl:text-5xl">
                  JEJAK EVENT <span className="text-[#C92A2A]">KHANTAKO</span>
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowAllModal(true)}
                className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#161412] bg-[#FFFDF9] px-3 py-1.5 font-mono-receipt text-[10px] font-extrabold text-[#161412] uppercase shadow-[3px_3px_0px_#161412] transition hover:-translate-y-0.5 hover:bg-[#EAA221] sm:px-4 sm:py-2 sm:text-[11px]"
              >
                <Grid2x2 className="h-3.5 w-3.5 text-[#C92A2A]" />
                Lihat Semua {KHANTAKO_EVENTS.length} Poster
              </button>
            </div>

            {/* TACTILE WASHI-TAPED EVENT POSTER WALL */}
            <div className="relative mt-2.5 overflow-hidden py-3 sm:mt-4 sm:py-4">
              {/* Soft Cream Edge Fades */}
              <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-6 bg-gradient-to-r from-[#EFE4CF] to-transparent sm:w-20" />
              <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-6 bg-gradient-to-l from-[#EFE4CF] to-transparent sm:w-20" />

              <div className="animate-marquee-cards flex items-stretch gap-3.5 pr-3.5 sm:gap-5 sm:pr-5">
                {[...KHANTAKO_EVENTS, ...KHANTAKO_EVENTS].map((evt, idx) => {
                  const realIdx = idx % KHANTAKO_EVENTS.length;
                  const isDarkCard = idx % 2 === 1;
                  const tiltClass = idx % 2 === 0 ? '-rotate-[1.1deg]' : 'rotate-[1deg]';

                  return (
                    <article
                      key={`${evt.id}-${idx}`}
                      className={`group relative flex w-[194px] shrink-0 flex-col justify-between rounded-[16px] border-2 border-[#161412] p-2 transition-all duration-300 hover:z-20 hover:-translate-y-2 hover:rotate-0 sm:w-[232px] sm:rounded-[22px] sm:p-3 lg:w-[252px] xl:w-[272px] xl:rounded-[24px] xl:p-3.5 ${tiltClass} ${
                        isDarkCard
                          ? 'bg-[#1B1614] text-[#FFFDF9] shadow-[4px_4px_0px_#C92A2A] sm:shadow-[6px_6px_0px_#C92A2A]'
                          : 'bg-[#FFFDF9] text-[#161412] shadow-[4px_4px_0px_#EAA221] sm:shadow-[6px_6px_0px_#EAA221]'
                      }`}
                    >
                      {/* Authentic Top Washi Tape Accent */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -top-2 left-1/2 h-3 w-12 -translate-x-1/2 -rotate-2 rounded-xs border border-[#161412]/15 opacity-90 shadow-xs sm:-top-2.5 sm:h-3.5 sm:w-16 ${
                          isDarkCard ? 'bg-[#EAA221]' : 'bg-[#C92A2A]/85'
                        }`}
                      />

                      <div>
                        {/* Category & Year Strip */}
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`inline-flex max-w-[70%] truncate items-center gap-1 rounded-full px-2 py-0.5 text-[8px] font-extrabold tracking-wider uppercase sm:px-2.5 sm:text-[9px] ${
                              evt.highlight
                                ? 'bg-[#C92A2A] text-white'
                                : isDarkCard
                                  ? 'bg-[#EAA221]/20 text-[#F7BE38]'
                                  : 'bg-[#EAA221]/25 text-[#8A5000]'
                            }`}
                          >
                            <BadgeCheck className="h-2.5 w-2.5 shrink-0" />
                            <span className="truncate">{evt.category}</span>
                          </span>

                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 font-mono-receipt text-[8.5px] font-extrabold sm:text-[9.5px] ${
                              isDarkCard
                                ? 'bg-white/10 text-[#F7BE38]'
                                : 'bg-[#161412] text-[#F7BE38]'
                            }`}
                          >
                            {evt.year}
                          </span>
                        </div>

                        {/* REAL OFFICIAL EVENT POSTER (Click to Zoom!) */}
                        <button
                          type="button"
                          onClick={() => setSelectedEventIdx(realIdx)}
                          aria-label={`Perbesar poster ${evt.title}`}
                          className={`relative mt-2 block aspect-square w-full cursor-pointer overflow-hidden rounded-xl border text-left sm:mt-2.5 sm:rounded-2xl ${
                            isDarkCard ? 'border-white/15 bg-black/30' : 'border-[#161412]/12 bg-[#F6EFE2]'
                          }`}
                        >
                          <img
                            src={evt.poster}
                            alt={`Poster ${evt.title} — ${evt.venue}`}
                            loading="lazy"
                            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-[#161412]/80 px-2 py-0.5 font-mono-receipt text-[8.5px] font-bold text-[#F7BE38] opacity-90 backdrop-blur-xs transition group-hover:bg-[#C92A2A] group-hover:text-white sm:text-[9.5px]">
                            <ZoomIn className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                            Detail
                          </span>
                        </button>
                      </div>

                      {/* Event Meta Footer */}
                      <div
                        className={`mt-2 border-t border-dashed pt-2 sm:mt-2.5 sm:pt-2.5 ${
                          isDarkCard ? 'border-white/15' : 'border-[#161412]/15'
                        }`}
                      >
                        <h3 className="line-clamp-1 font-display text-sm tracking-wide uppercase sm:text-base">
                          {evt.title}
                        </h3>
                        <p
                          className={`mt-0.5 flex items-center gap-1 truncate text-[9.5px] font-bold sm:text-[10.5px] ${
                            isDarkCard ? 'text-[#F7BE38]' : 'text-[#C92A2A]'
                          }`}
                        >
                          <MapPin className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                          <span className="truncate">{evt.venue}</span>
                        </p>
                        <div
                          className={`mt-1 flex items-center justify-between gap-2 font-mono-receipt text-[8.5px] sm:text-[9.5px] ${
                            isDarkCard ? 'text-[#E9DEC9]/65' : 'text-[#161412]/60'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1 truncate">
                            <Calendar className="h-2.5 w-2.5 shrink-0" />
                            <span className="truncate">{evt.dateLabel}</span>
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Bottom Interactive Action Strip — Connect directly to Sewa Booth Event! */}
            <div className="mx-auto mt-2 w-full max-w-7xl px-4 sm:mt-2.5 sm:px-6 lg:px-8">
              <div className="flex flex-col items-center justify-between gap-2.5 rounded-xl border-2 border-[#161412] bg-[#161412] px-3.5 py-2.5 text-[#FFFDF9] shadow-[4px_4px_0px_#C92A2A] sm:flex-row sm:gap-3 sm:rounded-2xl sm:px-5 sm:py-3 sm:shadow-[5px_5px_0px_#C92A2A]">
                <div className="flex items-center justify-center gap-1.5 text-center sm:justify-start sm:gap-2.5 sm:text-left">
                  <Store className="hidden h-4 w-4 shrink-0 text-[#F7BE38] sm:block" />
                  <p className="text-[11px] leading-snug font-semibold text-[#E9DEC9] sm:text-xs">
                    <Store className="mr-1 -mt-0.5 inline h-3 w-3 text-[#F7BE38] sm:hidden" />
                    Mau hadirkan booth live KHANTAKO di acara sekolah, kampus, atau mall-mu?{' '}
                    <strong className="text-white">Kami siap turun langsung!</strong>
                  </p>
                </div>

                <div className="flex w-full flex-wrap items-center justify-center gap-1.5 sm:w-auto sm:gap-2">
                  <button
                    type="button"
                    onClick={scrollToBoothRental}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#C92A2A] px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-white uppercase shadow transition hover:bg-[#EAA221] hover:text-[#161412] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-[11px] sm:tracking-wider"
                  >
                    Sewa Booth Event
                    <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAllModal(true)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#EAA221] px-2.5 py-1.5 text-[10px] font-extrabold text-[#161412] transition hover:bg-[#F7BE38] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-[11px]"
                  >
                    <Grid2x2 className="h-3 w-3" />
                    Semua Event
                  </button>
                  <a
                    href="https://www.instagram.com/khantako_takoyaki/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-white/5 px-2.5 py-1.5 text-[10px] font-bold text-white transition hover:border-[#EAA221] hover:text-[#F7BE38] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-[11px]"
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

      {/* ================================================================ */}
      {/* MODAL 1: ALL 20 EVENT POSTERS OVERVIEW GRID                      */}
      {/* ================================================================ */}
      <AnimatePresence>
        {showAllModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[88] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
            onClick={() => setShowAllModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88svh] w-full max-w-5xl flex-col overflow-hidden rounded-[24px] border-2 border-[#161412] bg-[#FFFDF9] text-[#161412] shadow-[10px_10px_0px_#EAA221]"
            >
              <div className="flex items-start justify-between gap-2 border-b border-dashed border-[#161412]/15 bg-[#F6EFE2] px-4 py-3.5 sm:items-center sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <span className="block font-mono-receipt text-[9.5px] leading-snug font-extrabold tracking-[0.16em] text-[#C92A2A] uppercase sm:text-[10px] sm:tracking-[0.2em]">
                    ARSIP EVENT RESMI KHANTAKO{' '}
                    <span className="whitespace-nowrap">(2018 – 2026)</span>
                  </span>
                  <h3 className="font-display mt-0.5 text-lg leading-tight text-[#161412] uppercase sm:text-2xl">
                    {KHANTAKO_EVENTS.length} EVENT &amp; FESTIVAL YANG PERNAH DIIKUTI
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllModal(false)}
                  aria-label="Tutup daftar event"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#161412]/20 bg-white hover:bg-[#161412] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-6">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                  {KHANTAKO_EVENTS.map((evt, idx) => (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => setSelectedEventIdx(idx)}
                      className="group flex w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#161412]/15 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:border-[#C92A2A] hover:shadow-md"
                    >
                      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-[#F6EFE2]">
                        <img
                          src={evt.poster}
                          alt={evt.title}
                          loading="lazy"
                          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="absolute top-2 right-2 rounded-full bg-[#161412]/85 px-2 py-0.5 font-mono-receipt text-[9px] font-extrabold text-[#F7BE38] shadow">
                          {evt.year}
                        </span>
                      </div>
                      <div className="flex w-full min-w-0 flex-1 flex-col justify-between p-2 sm:p-2.5">
                        <p className="w-full break-words whitespace-normal font-display text-[11px] leading-snug text-[#161412] uppercase sm:text-sm">
                          {evt.title}
                        </p>
                        <div className="mt-1.5 w-full min-w-0">
                          <p className="flex items-start gap-1 text-[9.5px] leading-snug font-semibold text-[#C92A2A] sm:text-[10px]">
                            <MapPin className="mt-0.5 h-2.5 w-2.5 shrink-0" />
                            <span className="min-w-0 flex-1 break-words whitespace-normal">
                              {evt.venue}
                            </span>
                          </p>
                          <p className="mt-0.5 break-words whitespace-normal font-mono-receipt text-[8.5px] leading-snug text-[#161412]/60 sm:text-[9px]">
                            {evt.dateLabel}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================ */}
      {/* MODAL 2: FULL HD POSTER LIGHTBOX VIEWER                          */}
      {/* ================================================================ */}
      <AnimatePresence>
        {selectedEvent && selectedEventIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/82 p-3 backdrop-blur-sm sm:p-6"
            onClick={() => setSelectedEventIdx(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90svh] w-full max-w-xl flex-col overflow-y-auto rounded-[22px] border-2 border-[#EAA221] bg-[#161412] text-[#FFFDF9] shadow-2xl sm:rounded-[26px]"
            >
              {/* Top Bar */}
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#C92A2A] px-2.5 py-0.5 font-mono-receipt text-[9.5px] font-extrabold text-white uppercase">
                    {selectedEvent.category}
                  </span>
                  <span className="font-mono-receipt text-[10px] font-bold text-[#F7BE38]">
                    {selectedEventIdx + 1} / {KHANTAKO_EVENTS.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEventIdx(null)}
                  aria-label="Tutup pratinjau poster"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white hover:bg-[#EAA221] hover:text-[#161412]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Full Uncropped Poster */}
              <div className="relative flex items-center justify-center bg-[#0F0D0C] p-3 sm:p-4">
                <img
                  src={selectedEvent.poster}
                  alt={selectedEvent.title}
                  className="max-h-[52svh] w-auto rounded-xl object-contain shadow-xl sm:max-h-[58svh]"
                />

                {/* Prev / Next Navigation Buttons */}
                <button
                  type="button"
                  aria-label="Poster sebelumnya"
                  onClick={() =>
                    setSelectedEventIdx(
                      (selectedEventIdx - 1 + KHANTAKO_EVENTS.length) % KHANTAKO_EVENTS.length
                    )
                  }
                  className="absolute top-1/2 left-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#161412]/85 text-[#F7BE38] ring-1 ring-[#EAA221]/60 transition hover:bg-[#EAA221] hover:text-[#161412]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Poster berikutnya"
                  onClick={() =>
                    setSelectedEventIdx((selectedEventIdx + 1) % KHANTAKO_EVENTS.length)
                  }
                  className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#161412]/85 text-[#F7BE38] ring-1 ring-[#EAA221]/60 transition hover:bg-[#EAA221] hover:text-[#161412]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Event Metadata Details */}
              <div className="space-y-1.5 px-5 py-4">
                <h3 className="font-display text-xl text-[#F7BE38] uppercase sm:text-2xl">
                  {selectedEvent.title}
                </h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#E9DEC9]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <MapPin className="h-3.5 w-3.5 text-[#C92A2A]" />
                    {selectedEvent.venue}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono-receipt text-[11px] text-[#F7BE38]">
                    <Calendar className="h-3.5 w-3.5" />
                    {selectedEvent.dateLabel}
                  </span>
                </div>
                <p className="text-[11px] text-[#E9DEC9]/70">
                  Penyelenggara: <strong className="text-white">{selectedEvent.organizer}</strong>
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
