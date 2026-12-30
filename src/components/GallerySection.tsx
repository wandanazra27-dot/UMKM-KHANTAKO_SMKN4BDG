import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Camera, Flame, Heart, Sparkles } from 'lucide-react';
import { COMBO_PACKAGES, MENU_ITEMS, formatRupiah } from '../data/menuData';
import { useCart } from '../context/CartContext';
import { ScrollReveal } from './ScrollReveal';

interface ShoppableMoment {
  id: string;
  tag: string;
  title: string;
  caption: string;
  locationNote: string;
  reactionText: string;
  image: string;
  imagePos?: string;
  ctaLabel: string;
  priceLabel: string;
  actionType: 'item' | 'combo';
  menuId?: string;
  variantId?: string;
  comboId?: string;
}

const SHOPPABLE_MOMENTS: ShoppableMoment[] = [
  {
    id: 'mom-1',
    tag: 'Momen di Booth',
    title: 'SENYUM PUAS DI BOOTH KHANTAKO',
    caption:
      'Langsung disantap hangat begitu diangkat dari pan! Takoyaki gurih bertabur katsuobushi melimpah selalu jadi favorit pengunjung.',
    locationNote: 'Booth Resmi KHANTAKO',
    reactionText: '🔥 Wangi panggangan bikin ngiler!',
    image: '/images/moment-booth-smile-hd.jpg',
    imagePos: 'object-[center_22%]',
    ctaLabel: 'Pesan Takoyaki Isi 10',
    priceLabel: formatRupiah(MENU_ITEMS[0].variants[1].price),
    actionType: 'item',
    menuId: 'takoyaki',
    variantId: 'tako-10',
  },
  {
    id: 'mom-2',
    tag: 'Live Cooking',
    title: 'DIMASAK DADAKAN DI PAN PANAS',
    caption:
      'Bukan stok dingin! Kru KHANTAKO memanggang bola takoyaki segar langsung di depan matamu sampai kulitnya keemasan dan dalamnya lumer.',
    locationNote: 'Fresh From The Pan',
    reactionText: '♨️ Selalu hangat baru diangkat!',
    image: '/images/moment-live-cook-hd.jpg',
    imagePos: 'object-[center_20%]',
    ctaLabel: 'Pesan Takoyaki Isi 15',
    priceLabel: formatRupiah(MENU_ITEMS[0].variants[2].price),
    actionType: 'item',
    menuId: 'takoyaki',
    variantId: 'tako-15',
  },
  {
    id: 'mom-3',
    tag: 'Suasana Outlet',
    title: 'BOOTH MERAH KHANTAKO DI MALL',
    caption:
      'Hadir di 5 cabang Bandung & Garut termasuk Miko Mall & Citymall Garut Lantai 1. Pesan lewat web dulu biar sampai booth tinggal ambil hangat tanpa antre!',
    locationNote: '5 Cabang Resmi Bandung & Garut',
    reactionText: '⚡ Pre-order WA biar tanpa antre!',
    image: '/images/moment-booth-mall-hd.jpg',
    imagePos: 'object-center',
    ctaLabel: 'Ambil Paket Duo Jepang',
    priceLabel: formatRupiah(COMBO_PACKAGES[0].price),
    actionType: 'combo',
    comboId: 'combo-duo-jepang',
  },
  {
    id: 'mom-4',
    tag: 'Gigitan Pertama',
    title: 'LUMER & GURIH DI SETIAP GIGITAN',
    caption:
      'Perpaduan adonan lembut hangat, saus racikan spesial, mayonnaise creamy, dan taburan katsuobushi goyang yang bikin susah berhenti ngunyah.',
    locationNote: 'Reels @khantako_takoyaki',
    reactionText: '😋 Sekali coba langsung nagih!',
    image: '/images/moment-happy-bite-hd.jpg',
    imagePos: 'object-[center_25%]',
    ctaLabel: 'Pesan Okonomiyaki Moza',
    priceLabel: formatRupiah(MENU_ITEMS[1].variants[1].price),
    actionType: 'item',
    menuId: 'okonomiyaki',
    variantId: 'okono-moza',
  },
  {
    id: 'mom-5',
    tag: 'Review Pelanggan',
    title: 'FAVORIT FOOD LOVER BANDUNG',
    caption:
      'Dari jajan sore sampai nongkrong rame-rame, ekspresi puas pelanggan di setiap kotak KHANTAKO jadi bukti rasa autentik harga kaki lima.',
    locationNote: '20+ Event Besar & 5 Cabang',
    reactionText: '⭐ Worth it banget mulai 10K!',
    image: '/images/moment-reviewer-hd.jpg',
    imagePos: 'object-[center_18%]',
    ctaLabel: 'Ambil Paket Nongkrong',
    priceLabel: formatRupiah(COMBO_PACKAGES[3].price),
    actionType: 'combo',
    comboId: 'combo-nongkrong',
  },
];

const TRUST_HIGHLIGHTS = [
  '100% Bahan Halal',
  'Dimasak Dadakan',
  '7 Menu • Mulai Rp 10.000',
  '5 Cabang Resmi Bandung',
];

export const GallerySection: React.FC = () => {
  const { openBuilderForMenu } = useCart();
  const [activeId, setActiveId] = useState(SHOPPABLE_MOMENTS[0].id);
  const [isHovering, setIsHovering] = useState(false);

  // Gently auto-cycle gallery panels when not hovered
  useEffect(() => {
    if (isHovering) return;
    const timer = setInterval(() => {
      setActiveId((prev) => {
        const idx = SHOPPABLE_MOMENTS.findIndex((s) => s.id === prev);
        return SHOPPABLE_MOMENTS[(idx + 1) % SHOPPABLE_MOMENTS.length].id;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [isHovering]);

  const handleGoToBuilder = (e: React.MouseEvent, moment: ShoppableMoment) => {
    e.stopPropagation();
    if (moment.actionType === 'combo') {
      const el = document.getElementById('paket');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    openBuilderForMenu(moment.menuId);
  };

  return (
    <section
      id="galeri"
      className="relative overflow-hidden bg-gradient-to-b from-[#F6EFE2] via-[#FAF2E4] to-[#F6EFE2] pt-2 pb-10 sm:pt-4 sm:pb-20"
    >
      {/* Subtle Seigaiha Japanese Wave Pattern — softly feathered top & bottom so ZERO hard seam ever shows */}
      <svg
        aria-hidden="true"
        style={{
          maskImage:
            'linear-gradient(180deg, transparent 0%, black 14%, black 86%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, black 14%, black 86%, transparent 100%)',
        }}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.06]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="galSeigaiha" width="64" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M0 32 A32 32 0 0 1 64 32 M10 32 A22 22 0 0 1 54 32 M20 32 A12 12 0 0 1 44 32"
              fill="none"
              stroke="#C92A2A"
              strokeWidth="1.2"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#galSeigaiha)" />
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-40 -left-24 h-80 w-80 rounded-full bg-[#EAA221]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-24 h-72 w-72 rounded-full bg-[#C92A2A]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-24 bg-gradient-to-t from-[#F6EFE2] via-[#F6EFE2]/80 to-transparent"
      />

      {/* Giant subtle calligraphy background accent */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-44 right-8 hidden select-none text-[130px] leading-none font-black text-[#C92A2A]/[0.05] lg:block"
      >
        たこ焼
      </span>

      {/* Decorative Swaying Mini Red Lanterns flanking the gallery (Desktop) */}
      <motion.div
        aria-hidden="true"
        animate={{ rotate: [-3, 3, -3] }}
        transition={{ repeat: Infinity, duration: 5.2, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top center' }}
        className="pointer-events-none absolute top-36 left-4 z-10 hidden xl:block"
      >
        <svg viewBox="0 0 60 100" className="h-24 w-14 drop-shadow-md">
          <line x1="30" y1="0" x2="30" y2="12" stroke="#5A3921" strokeWidth="2" />
          <rect x="18" y="10" width="24" height="6" rx="2" fill="#161412" />
          <ellipse cx="30" cy="48" rx="22" ry="34" fill="#C92A2A" stroke="#EAA221" strokeWidth="1.5" />
          <rect x="23" y="24" width="14" height="48" rx="7" fill="#FFFDF9" opacity="0.92" />
          <text x="30" y="42" textAnchor="middle" fill="#161412" fontSize="10" fontWeight="800">た</text>
          <text x="30" y="55" textAnchor="middle" fill="#161412" fontSize="10" fontWeight="800">こ</text>
          <text x="30" y="67" textAnchor="middle" fill="#C92A2A" fontSize="10" fontWeight="800">焼</text>
          <rect x="19" y="80" width="22" height="6" rx="2" fill="#161412" />
          <line x1="30" y1="86" x2="30" y2="98" stroke="#EAA221" strokeWidth="2" />
        </svg>
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={{ rotate: [3, -3, 3] }}
        transition={{ repeat: Infinity, duration: 5.8, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top center' }}
        className="pointer-events-none absolute top-36 right-4 z-10 hidden xl:block"
      >
        <svg viewBox="0 0 60 100" className="h-24 w-14 drop-shadow-md">
          <line x1="30" y1="0" x2="30" y2="12" stroke="#5A3921" strokeWidth="2" />
          <rect x="18" y="10" width="24" height="6" rx="2" fill="#161412" />
          <ellipse cx="30" cy="48" rx="22" ry="34" fill="#C92A2A" stroke="#EAA221" strokeWidth="1.5" />
          <rect x="23" y="24" width="14" height="48" rx="7" fill="#FFFDF9" opacity="0.92" />
          <text x="30" y="42" textAnchor="middle" fill="#161412" fontSize="10" fontWeight="800">う</text>
          <text x="30" y="55" textAnchor="middle" fill="#161412" fontSize="10" fontWeight="800">ま</text>
          <text x="30" y="67" textAnchor="middle" fill="#C92A2A" fontSize="10" fontWeight="800">い</text>
          <rect x="19" y="80" width="22" height="6" rx="2" fill="#161412" />
          <line x1="30" y1="86" x2="30" y2="98" stroke="#EAA221" strokeWidth="2" />
        </svg>
      </motion.div>
      {/* CLEAN MINIMAL EDITORIAL DIVIDER STRIP (replaces busy crossed ribbons) */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-2 sm:px-6 sm:pt-4 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-y border-[#161412]/10 py-2.5 sm:gap-x-7 sm:py-3">
          {TRUST_HIGHLIGHTS.map((item, idx) => (
            <React.Fragment key={item}>
              <span className="font-mono-receipt text-[10px] font-extrabold tracking-[0.14em] text-[#161412]/70 uppercase sm:text-[11px]">
                {item}
              </span>
              {idx < TRUST_HIGHLIGHTS.length - 1 && (
                <span aria-hidden="true" className="hidden text-[#C92A2A]/60 sm:inline">
                  •
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <div className="mb-4 flex flex-col justify-between gap-2.5 sm:mb-10 sm:gap-4 md:flex-row md:items-end">
          <ScrollReveal direction="up" distance={44}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C92A2A]/10 px-2.5 py-0.5 font-mono-receipt text-[9px] font-bold tracking-[0.16em] text-[#C92A2A] uppercase sm:px-3.5 sm:py-1 sm:text-[11px] sm:tracking-[0.22em]">
              <Camera className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              SUASANA BOOTH &amp; REELS
            </span>
            <h2 className="font-display mt-1.5 text-[22px] leading-tight text-[#161412] uppercase sm:mt-2 sm:text-[2.2rem] md:text-[2.65rem] xl:text-6xl">
              MOMEN SERU DI <span className="text-[#C92A2A]">KHANTAKO</span>
            </h2>
            <p className="mt-1 max-w-lg text-[11px] text-[#161412]/70 sm:mt-2 sm:text-sm">
              Intip suasana booth, proses masak dadakan, dan ekspresi pelanggan asli kami—klik foto untuk mulai meracik di Rakit Nampan.
            </p>
          </ScrollReveal>

          <ScrollReveal direction="right" delay={0.1}>
            <a
              href="https://www.instagram.com/khantako_takoyaki/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#161412] px-3.5 py-2 text-[10px] font-extrabold tracking-wider text-[#F7BE38] uppercase shadow-lg transition hover:bg-[#C92A2A] hover:text-white sm:gap-2 sm:px-5 sm:py-3 sm:text-xs"
            >
              <Flame className="h-3.5 w-3.5 text-[#EAA221] sm:h-4 sm:w-4" />
              Galeri &amp; Reels @khantako_takoyaki
              <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </a>
          </ScrollReveal>
        </div>

        {/* Interactive Shoppable Moments Accordion with Ornamental Golden Corner Brackets */}
        <ScrollReveal direction="rise" delay={0.12}>
        <div className="relative p-2 sm:p-3">
          {/* Decorative corner brackets */}
          <span className="pointer-events-none absolute top-0 left-0 h-8 w-8 rounded-tl-2xl border-t-2 border-l-2 border-[#C92A2A]/50" />
          <span className="pointer-events-none absolute top-0 right-0 h-8 w-8 rounded-tr-2xl border-t-2 border-r-2 border-[#EAA221]/70" />
          <span className="pointer-events-none absolute bottom-0 left-0 h-8 w-8 rounded-bl-2xl border-b-2 border-l-2 border-[#EAA221]/70" />
          <span className="pointer-events-none absolute right-0 bottom-0 h-8 w-8 rounded-br-2xl border-r-2 border-b-2 border-[#C92A2A]/50" />

          {/* MOBILE HORIZONTAL REELS SWIPE DECK (< md): Zero cramped vertical bars! */}
          <div className="md:hidden">
            <p className="mb-2 text-center font-mono-receipt text-[10px] font-bold tracking-[0.2em] text-[#C92A2A] uppercase">
              ← Geser lihat 5 momen seru →
            </p>
            <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2">
              {SHOPPABLE_MOMENTS.map((moment, idx) => {
                return (
                  <div
                    key={moment.id}
                    className="relative h-[255px] w-[66vw] max-w-[248px] shrink-0 snap-center overflow-hidden rounded-[20px] text-left shadow-xl"
                  >
                    <img
                      src={moment.image}
                      alt={moment.title}
                      className={`absolute inset-0 h-full w-full object-cover ${moment.imagePos ?? 'object-center'}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/95 via-[#161412]/35 to-transparent" />

                    <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between gap-2">
                      <span className="font-mono-receipt rounded-full bg-[#161412]/80 px-2.5 py-0.5 text-[10.5px] font-bold text-[#F7BE38] backdrop-blur-sm">
                        0{idx + 1}
                      </span>
                      <span className="inline-flex max-w-[68%] items-center gap-1 truncate rounded-full bg-[#EAA221]/92 px-2 py-0.5 text-[8.5px] font-extrabold tracking-wider text-[#161412] uppercase shadow">
                        <Sparkles className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{moment.locationNote}</span>
                      </span>
                    </div>

                    <div className="absolute right-0 bottom-0 left-0 p-3 text-[#FFFDF9]">
                      <span className="text-[9px] font-bold tracking-[0.16em] text-[#F7BE38] uppercase">
                        {moment.tag}
                      </span>
                      <h3 className="font-display mt-0.5 text-[16px] leading-tight tracking-wide">
                        {moment.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-[#E9DEC9]/90">
                        {moment.caption}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => handleGoToBuilder(e, moment)}
                        className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-1 truncate whitespace-nowrap rounded-full bg-[#EAA221] px-3 py-1.5 text-[9px] font-extrabold tracking-wider text-[#161412] uppercase shadow-lg transition hover:bg-[#F7BE38] active:scale-95"
                      >
                        <span>{moment.actionType === 'combo' ? 'Lihat Paket Bundling' : 'Racik di Rakit Nampan'}</span>
                        <ArrowRight className="h-3 w-3 shrink-0" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* DESKTOP/TABLET INTERACTIVE 5-PANEL EXPANDING ACCORDION (md+) */}
          <div
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            className="hidden gap-3 md:flex md:h-[370px] md:flex-row lg:h-[430px] xl:h-[500px]"
          >
            {SHOPPABLE_MOMENTS.map((moment, idx) => {
              const isActive = moment.id === activeId;

              return (
                <motion.div
                  key={moment.id}
                  role="button"
                  tabIndex={0}
                  layout
                  onClick={() => setActiveId(moment.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setActiveId(moment.id);
                  }}
                  onMouseEnter={() => setActiveId(moment.id)}
                  transition={{ type: 'spring', stiffness: 240, damping: 26 }}
                  className={`group relative cursor-pointer overflow-hidden rounded-[28px] text-left shadow-xl transition-all ${isActive ? 'flex-[4.5]' : 'flex-[1]'
                    }`}
                >
                  <img
                    src={moment.image}
                    alt={moment.title}
                    className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${moment.imagePos ?? 'object-center'}`}
                  />
                  <div
                    className={`absolute inset-0 transition-opacity duration-300 ${isActive
                      ? 'bg-gradient-to-t from-[#161412]/95 via-[#161412]/35 to-transparent'
                      : 'bg-[#161412]/55 group-hover:bg-[#161412]/35'
                      }`}
                  />

                  {/* Top Number & Location Tag */}
                  <div className="absolute top-4 right-4 left-4 flex items-center justify-between gap-2">
                    <span className="font-mono-receipt rounded-full bg-[#161412]/80 px-2.5 py-1 text-[11px] font-bold text-[#F7BE38] backdrop-blur-sm">
                      0{idx + 1}
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EAA221]/92 px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#161412] uppercase shadow">
                        <Sparkles className="h-3 w-3" />
                        {moment.locationNote}
                      </span>
                    )}
                  </div>

                  {/* Live Floating Reels-Style Reaction Bubble + Rising Hearts on Active Card */}
                  {isActive && (
                    <div className="pointer-events-none absolute top-16 right-4 z-20 hidden flex-col items-end gap-2 sm:flex">
                      <motion.div
                        initial={{ opacity: 0, x: 20, scale: 0.85 }}
                        animate={{ opacity: 1, x: 0, scale: 1, y: [0, -4, 0] }}
                        transition={{
                          opacity: { duration: 0.35 },
                          y: { repeat: Infinity, duration: 2.6, ease: 'easeInOut' },
                        }}
                        className="rounded-full bg-[#161412]/80 px-3.5 py-1.5 text-[11px] font-bold text-[#FFFDF9] shadow-lg ring-1 ring-white/20 backdrop-blur-md"
                      >
                        {moment.reactionText}
                      </motion.div>

                      <div className="relative mr-3 h-16 w-8">
                        {[0, 0.7, 1.4].map((delay, hIdx) => (
                          <motion.span
                            key={hIdx}
                            initial={{ y: 20, opacity: 0, scale: 0.6 }}
                            animate={{
                              y: -36,
                              x: hIdx % 2 === 0 ? -6 : 6,
                              opacity: [0, 1, 0],
                              scale: [0.6, 1.1, 0.8],
                            }}
                            transition={{
                              repeat: Infinity,
                              duration: 2.2,
                              delay,
                              ease: 'easeOut',
                            }}
                            className="absolute right-0 bottom-0 text-[#C92A2A]"
                          >
                            <Heart className="h-4 w-4 fill-current drop-shadow" />
                          </motion.span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Expanded Interactive Shoppable Footer */}
                  <div className="absolute right-0 bottom-0 left-0 p-5 text-[#FFFDF9] sm:p-6">
                    {isActive ? (
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28 }}
                      >
                        <span className="text-[11px] font-bold tracking-[0.22em] text-[#F7BE38] uppercase">
                          {moment.tag}
                        </span>
                        <h3 className="font-display mt-1 text-2xl leading-none tracking-wide sm:text-4xl">
                          {moment.title}
                        </h3>
                        <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#E9DEC9]/90 sm:text-sm">
                          {moment.caption}
                        </p>

                        {/* Action Bar — navigates cleanly to Rakit Nampan / Paket Bundling */}
                        <div className="mt-4 flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={(e) => handleGoToBuilder(e, moment)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#EAA221] px-4 py-2.5 text-xs font-extrabold tracking-wider text-[#161412] uppercase shadow-lg transition hover:bg-[#F7BE38] active:scale-95"
                          >
                            <span>
                              {moment.actionType === 'combo'
                                ? `Lihat Paket • ${moment.priceLabel}`
                                : `Racik di Rakit Nampan • ${moment.priceLabel}`}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>

                          <a
                            href="https://www.instagram.com/khantako_takoyaki/"
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#161412]/60 px-3.5 py-2.5 text-[11px] font-bold text-[#FFFDF9] backdrop-blur-sm transition hover:border-[#EAA221] hover:text-[#F7BE38]"
                          >
                            Reels Asli IG
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </motion.div>
                    ) : (
                      <p className="font-display truncate text-base tracking-wider text-[#FFFDF9]/90 uppercase md:-rotate-90 md:origin-bottom-left md:translate-x-5 md:whitespace-nowrap">
                        {moment.title}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
