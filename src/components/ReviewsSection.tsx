import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  ArrowUpRight,
  BadgeCheck,
  ChevronDown,
  ExternalLink,
  MapPin,
  Play,
  Quote,
  Star,
  Store,
} from 'lucide-react';
import { KHANTAKO_INFO } from '../data/menuData';

interface VerifiedReview {
  id: string;
  reviewer: string;
  avatarInitials: string;
  avatarBg: string;
  branch: string;
  platform: 'GoFood' | 'Google Maps' | 'Instagram';
  rating: number;
  dateLabel: string;
  menuOrdered: string;
  proofImage: string;
  quote: string;
  highlightTag: string;
  verifyUrl: string;
  verifyLabel: string;
}

const VERIFIED_REVIEWS: VerifiedReview[] = [
  {
    id: 'rev-1',
    reviewer: 'Pembeli GoFood Terverifikasi',
    avatarInitials: 'GT',
    avatarBg: 'bg-emerald-600',
    branch: 'Cabang Gading Tutuka, Kab. Bandung',
    platform: 'GoFood',
    rating: 5,
    dateLabel: 'Rating Cabang 4.8★',
    menuOrdered: 'Takoyaki Isi 10 (Custom Tako, Keju, Beef)',
    proofImage: '/images/takoyaki.jpg',
    quote:
      'Suka banget karena isian takoyaki isi 10 bisa pilih sendiri sesuai selera — gurita, keju, beef, sampai crabstick. Katsuobushi-nya pas, gurih dan harganya ramah di kantong!',
    highlightTag: 'Isian Custom Favorit',
    verifyUrl: 'https://www.google.com/search?q=GoFood+Khantako+Takoyaki+Gading+Tutuka',
    verifyLabel: 'Cek di GoFood',
  },
  {
    id: 'rev-2',
    reviewer: 'Ulasan Google Maps',
    avatarInitials: 'PM',
    avatarBg: 'bg-[#C92A2A]',
    branch: 'Cabang Podomoro, Jawa Barat',
    platform: 'Google Maps',
    rating: 5,
    dateLabel: 'Rating Cabang 4.8★',
    menuOrdered: 'Okonomiyaki Mozarella + Extra Saus',
    proofImage: '/images/okonomiyaki.jpg',
    quote:
      'Porsinya mengenyangkan banget untuk camilan sore! Tips dari pelanggan: request extra saus tomat, mayo & pedas biar makin mantap — kejunya lumer sampai gigitan terakhir.',
    highlightTag: 'Porsi Mengenyangkan',
    verifyUrl: 'https://www.google.com/maps/search/Khantako+Takoyaki+Kabupaten+Bandung+Jawa+Barat',
    verifyLabel: 'Cek Google Maps',
  },
  {
    id: 'rev-3',
    reviewer: 'Review Food Blogger Bandung',
    avatarInitials: 'IG',
    avatarBg: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]',
    branch: 'Instagram @khantako_takoyaki',
    platform: 'Instagram',
    rating: 5,
    dateLabel: 'Video Reels Review',
    menuOrdered: 'Topokki Extra Odeng + Corndog Moza',
    proofImage: '/images/cheese-pull.jpg',
    quote:
      'Jajanan street food Jepang–Korea lengkap di satu booth! Mulai 10 ribuan udah dapat Corndog Full Mozarella molor, Topokki kuah gochujang pekat, sampai Bungeoppang hangat.',
    highlightTag: 'Value for Money 10K+',
    verifyUrl: 'https://www.instagram.com/khantako_takoyaki/',
    verifyLabel: 'Tonton Reels IG',
  },
  {
    id: 'rev-4',
    reviewer: 'Pembeli GoFood Terverifikasi',
    avatarInitials: 'FC',
    avatarBg: 'bg-emerald-700',
    branch: 'Festival Citylink & Bandung',
    platform: 'GoFood',
    rating: 5,
    dateLabel: 'Rating Cabang 4.7★',
    menuOrdered: 'Dimsum Mix 4 Pcs + Chilli Oil',
    proofImage: '/images/dimsum.jpg',
    quote:
      'Ternyata selain takoyaki, Dimsum Siomay Ayam Kulit Tahu & Seafood-nya juga enak banget! Kukusannya hangat, padat daging, wajib tambah Chilli Oil-nya biar makin nampol.',
    highlightTag: 'Dimsum + Chilli Oil',
    verifyUrl: 'https://www.google.com/search?q=GoFood+Khantako+Takoyaki+Bandung',
    verifyLabel: 'Cek di GoFood',
  },
  {
    id: 'rev-5',
    reviewer: 'Ulasan Pelanggan Soreang',
    avatarInitials: 'SR',
    avatarBg: 'bg-[#EAA221] text-[#161412]',
    branch: 'Gading Junti Asri & Tutuka',
    platform: 'Google Maps',
    rating: 5,
    dateLabel: 'Langganan Pelajar',
    menuOrdered: 'Bungeoppang 2 Pcs (Coklat & Keju)',
    proofImage: '/images/bungeoppang.jpg',
    quote:
      'Kue ikan Bungeoppang-nya hangat dan wangi banget, bisa pilih isian Coklat, Keju, atau Redbean. Harga bersahabat buat pelajar & sering ada paket hemat rame-rame!',
    highlightTag: 'Ramah Pelajar',
    verifyUrl: 'https://www.google.com/maps/search/Khantako+Takoyaki+Kabupaten+Bandung+Jawa+Barat',
    verifyLabel: 'Cek Google Maps',
  },
  {
    id: 'rev-6',
    reviewer: 'Pembeli GoFood Terverifikasi',
    avatarInitials: 'BD',
    avatarBg: 'bg-[#161412]',
    branch: 'Cabang Podomoro & GoFood',
    platform: 'GoFood',
    rating: 5,
    dateLabel: 'Best Seller Snack',
    menuOrdered: 'Sosis Bakar Jumbo & Mac n Cheese Moza',
    proofImage: '/images/sosis-bakar.jpg',
    quote:
      'Sosis bakar jumbo & Mac n Cheese Mozarella-nya cocok banget buat nemenin nongkrong. Karena kadang ramai & cepat habis, sekarang enak bisa pesan dulu biar nggak antre!',
    highlightTag: 'Anti Antre Pre-Order',
    verifyUrl: 'https://www.google.com/search?q=GoFood+Khantako+Takoyaki+Bandung',
    verifyLabel: 'Cek di GoFood',
  },
];

const RATING_METRICS = [
  { label: 'Cita Rasa & Saus', score: 4.9, pct: 98 },
  { label: 'Isian Custom', score: 4.9, pct: 98 },
  { label: 'Harga & Porsi', score: 4.8, pct: 96 },
  { label: 'Variasi Menu', score: 4.8, pct: 96 },
];

const AnimatedScore: React.FC<{ target: number; active: boolean; delayMs?: number }> = ({
  target,
  active,
  delayMs = 0,
}) => {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!active) return;
    let rafId = 0;
    const timeout = setTimeout(() => {
      const duration = 1150;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setVal(target * eased);
        if (t < 1) rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    }, delayMs);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(rafId);
    };
  }, [active, target, delayMs]);

  return <>{val.toFixed(1)}</>;
};

export const ReviewsSection: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(trackRef, { once: true, amount: 0.1 });

  // Sticky Scroll-Parallax across 230vh:
  // 0.0 -> 0.36: ACT 1 — Giant 4.8★ Stars burst forward in center spotlight!
  // 0.36 -> 0.68: Smooth parallax morph — Giant rating zooms out & fades up while the infinite moving review stream rises in!
  // 0.68 -> 1.0: ACT 2 — Infinite continuously-gliding review river + compact header + verification bar!
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  // Act 1 Giant Rating Stage transforms (flies forward slightly then recedes & fades out cleanly)
  const giantScale = useTransform(smoothScroll, [0, 0.24, 0.52], [0.92, 1.12, 0.65]);
  const giantY = useTransform(smoothScroll, [0, 0.24, 0.52], ['0vh', '-2vh', '-26vh']);
  const giantOpacity = useTransform(smoothScroll, [0, 0.32, 0.5], [1, 1, 0]);
  const starBurstSpread = useTransform(smoothScroll, [0, 0.28], [0, 14]);

  // Act 2 Infinite Review River transforms (rises up cleanly with parallax right after Giant Rating!)
  const riverOpacity = useTransform(smoothScroll, [0.38, 0.64], [0, 1]);
  const riverY = useTransform(smoothScroll, [0.38, 0.68], [90, 0]);
  const riverScale = useTransform(smoothScroll, [0.38, 0.68], [0.94, 1]);

  return (
    <section
      id="ulasan"
      className="relative bg-gradient-to-b from-[#F6EFE2] via-[#EFE4CF] to-[#F6EFE2]"
    >
      {/* Seamless top blend from dark SauceCarouselSection (#130E0C) into warm parchment */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 z-10 h-28"
        style={{
          background:
            'linear-gradient(180deg, #130E0C 0%, rgba(19,14,12,0.45) 35%, rgba(246,239,226,0) 100%)',
        }}
      />
      {/* Seamless bottom blend into dark PANAS | LUMER footer banner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-24"
        style={{
          background:
            'linear-gradient(180deg, rgba(246,239,226,0) 0%, rgba(22,20,18,0.55) 75%, #161412 100%)',
        }}
      />
      {/* TALL STICKY PARALLAX RUNWAY (185vh — snappy & balanced) */}
      <div ref={trackRef} className="relative h-[185vh]">
        <div className="sticky top-0 flex h-screen w-full flex-col justify-center overflow-hidden pt-16">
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

            {/* GIANT 5 GOLDEN STARS FLYING FORWARD */}
            <motion.div
              style={{ gap: starBurstSpread }}
              className="mt-6 flex items-center justify-center gap-2 sm:gap-4"
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, rotate: -40, y: 20 }}
                  animate={
                    isInView
                      ? {
                          scale: [0, 1.32, 1],
                          rotate: 0,
                          y: [0, -8, 0],
                        }
                      : {}
                  }
                  transition={{
                    scale: { duration: 0.55, delay: 0.1 * i },
                    rotate: { duration: 0.55, delay: 0.1 * i },
                    y: {
                      repeat: Infinity,
                      duration: 2.4,
                      delay: i * 0.2,
                      ease: 'easeInOut',
                    },
                  }}
                >
                  <Star className="h-10 w-10 fill-[#EAA221] text-[#C92A2A] drop-shadow-[0_12px_24px_rgba(234,162,33,0.65)] sm:h-16 sm:w-16" />
                </motion.div>
              ))}
            </motion.div>

            {/* MASSIVE 4.8 / 5.0 COUNT-UP HERO SCORE */}
            <div className="mt-3 flex items-baseline justify-center gap-2">
              <span className="font-display text-[110px] leading-none text-[#161412] tabular-nums drop-shadow-[0_12px_30px_rgba(22,20,18,0.16)] sm:text-[156px]">
                <AnimatedScore target={4.8} active={isInView} />
              </span>
              <span className="font-display text-4xl text-[#C92A2A] sm:text-5xl">/ 5.0</span>
            </div>

            <p className="max-w-lg text-sm font-semibold text-[#161412]/80 sm:text-base">
              Dipercaya pecinta Japanese &amp; Korean Street Food di{' '}
              <strong className="text-[#C92A2A]">Kabupaten Bandung &amp; Festival Citylink</strong>
            </p>

            {/* 4 Mini Animated Gauge Pills */}
            <div className="mt-6 grid w-full max-w-3xl grid-cols-2 gap-2.5 sm:grid-cols-4">
              {RATING_METRICS.map((m, idx) => (
                <div
                  key={m.label}
                  className="rounded-2xl bg-[#FFFDF9]/90 px-3.5 py-2.5 shadow-md ring-1 ring-[#161412]/10 backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#161412]">
                    <span>{m.label}</span>
                    <span className="font-mono-receipt text-[#C92A2A]">
                      <AnimatedScore target={m.score} active={isInView} delayMs={180 + idx * 110} />
                      ★
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#161412]/10">
                    <motion.div
                      initial={{ width: '0%' }}
                      animate={isInView ? { width: `${m.pct}%` } : { width: '0%' }}
                      transition={{ duration: 1, delay: 0.25 + idx * 0.1 }}
                      className="h-full rounded-full bg-gradient-to-r from-[#C92A2A] via-[#EAA221] to-[#F7BE38]"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Scroll Cue to reveal Act 2 Review Stream */}
            <div className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-[#161412]/10 px-4 py-1.5 font-mono-receipt text-[10px] font-bold tracking-[0.2em] text-[#161412]/75 uppercase">
              SCROLL LAGI UNTUK BUKTI ULASAN NYATA
              <ChevronDown className="h-3.5 w-3.5 animate-bounce text-[#C92A2A]" />
            </div>
          </motion.div>

          {/* ============================================================ */}
          {/* ACT 2: CONTINUOUS INFINITE AUTO-GLIDING REVIEW CARDS RIVER   */}
          {/* ============================================================ */}
          <motion.div
            style={{
              opacity: riverOpacity,
              y: riverY,
              scale: riverScale,
            }}
            className="relative z-30 flex w-full flex-col justify-between"
          >
            {/* Compact Header Bar */}
            <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-end sm:px-6 lg:px-8">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#161412] px-3 py-1 font-mono-receipt text-[10px] font-bold tracking-[0.2em] text-[#F7BE38] uppercase">
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
                  ULASAN BERJALAN OTOMATIS • BUKTI NYATA
                </span>
                <h2 className="font-display mt-2 text-4xl leading-none text-[#161412] uppercase sm:text-5xl">
                  KATA PELANGGAN <span className="text-[#C92A2A]">KHANTAKO</span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-2 rounded-full bg-[#161412] px-4 py-2 text-xs font-extrabold text-[#F7BE38] shadow">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span>4.8 / 5.0 GoFood</span>
                </div>
                <a
                  href="https://www.instagram.com/khantako_takoyaki/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C92A2A] px-4 py-2 text-xs font-extrabold tracking-wider text-white uppercase shadow transition hover:bg-[#161412] hover:text-[#F7BE38]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Reels IG
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* SEAMLESS INFINITE AUTO-MOVING REVIEW STREAM (Maju sendiri terus-menerus!) */}
            <div className="relative mt-6 overflow-hidden py-4">
              {/* Soft Cream Edge Fades */}
              <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-10 bg-gradient-to-r from-[#EFE4CF] to-transparent sm:w-24" />
              <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-10 bg-gradient-to-l from-[#EFE4CF] to-transparent sm:w-24" />

              <div className="animate-marquee-cards flex items-stretch gap-5 pr-5">
                {[...VERIFIED_REVIEWS, ...VERIFIED_REVIEWS].map((rev, idx) => (
                  <article
                    key={`${rev.id}-${idx}`}
                    className="group relative flex w-[320px] shrink-0 flex-col justify-between overflow-hidden rounded-[26px] bg-[#FFFDF9] p-5 shadow-lg ring-1 ring-[#161412]/10 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:ring-2 hover:ring-[#EAA221] sm:w-[365px]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold tracking-wider uppercase ${
                            rev.platform === 'GoFood'
                              ? 'bg-emerald-100 text-emerald-800'
                              : rev.platform === 'Instagram'
                                ? 'bg-pink-100 text-pink-800'
                                : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          <BadgeCheck className="h-3 w-3" />
                          {rev.platform}
                        </span>

                        <div className="flex items-center gap-0.5 text-[#EAA221]">
                          {Array.from({ length: rev.rating }).map((_, s) => (
                            <Star key={s} className="h-3.5 w-3.5 fill-current" />
                          ))}
                          <span className="ml-1 font-mono-receipt text-[10px] font-bold text-[#161412]/60">
                            {rev.dateLabel}
                          </span>
                        </div>
                      </div>

                      {/* Photo Proof Strip */}
                      <div className="mt-3.5 flex items-center gap-3 rounded-2xl bg-[#F6EFE2]/85 p-2.5 ring-1 ring-[#161412]/8">
                        <img
                          src={rev.proofImage}
                          alt={rev.menuOrdered}
                          className="h-13 w-13 shrink-0 rounded-xl border-2 border-[#FFFDF9] object-cover shadow-sm"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="inline-block rounded-md bg-[#EAA221]/25 px-2 py-0.5 text-[9px] font-extrabold tracking-wider text-[#8C5600] uppercase">
                            {rev.highlightTag}
                          </span>
                          <p className="mt-0.5 truncate text-xs font-extrabold text-[#161412]">
                            {rev.menuOrdered}
                          </p>
                        </div>
                      </div>

                      {/* Quote */}
                      <div className="mt-3.5">
                        <Quote className="mb-1 h-4 w-4 text-[#C92A2A]/40" />
                        <p className="text-xs leading-relaxed text-[#161412]/85 sm:text-[13px]">
                          &ldquo;{rev.quote}&rdquo;
                        </p>
                      </div>
                    </div>

                    {/* Footer with Direct Verification Link */}
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-dashed border-[#161412]/15 pt-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold text-white shadow-sm ${rev.avatarBg}`}
                        >
                          {rev.avatarInitials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-extrabold text-[#161412]">
                            {rev.reviewer}
                          </p>
                          <p className="flex items-center gap-1 truncate text-[10px] text-[#161412]/60">
                            <Store className="h-2.5 w-2.5 shrink-0 text-[#C92A2A]" />
                            {rev.branch}
                          </p>
                        </div>
                      </div>

                      <a
                        href={rev.verifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#161412] px-3 py-1.5 text-[10px] font-bold text-[#F7BE38] transition hover:bg-[#C92A2A] hover:text-white"
                      >
                        {rev.verifyLabel}
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Bottom Verification Strip */}
            <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col items-center justify-between gap-3 rounded-2xl bg-[#161412] px-5 py-3.5 text-[#FFFDF9] shadow-xl sm:flex-row">
                <div className="flex items-center gap-2.5 text-center sm:text-left">
                  <MapPin className="h-4 w-4 shrink-0 text-[#F7BE38]" />
                  <p className="text-xs font-semibold text-[#E9DEC9]">
                    Ulasan berjalan otomatis (arahkan kursor untuk jeda) • Cabang{' '}
                    <strong className="text-white">
                      Kab. Bandung &amp; Festival Citylink, Jawa Barat
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  <a
                    href="https://www.google.com/maps/search/Khantako+Takoyaki+Kabupaten+Bandung+Jawa+Barat"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EAA221] px-4 py-1.5 text-[11px] font-extrabold text-[#161412] transition hover:bg-[#F7BE38]"
                  >
                    Google Maps
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href="https://www.instagram.com/khantako_takoyaki/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-[11px] font-bold text-white transition hover:border-[#EAA221] hover:text-[#F7BE38]"
                  >
                    {KHANTAKO_INFO.instagram}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
