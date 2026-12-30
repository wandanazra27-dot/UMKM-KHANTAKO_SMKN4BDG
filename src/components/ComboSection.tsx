import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, Check, Flame, Plus, Sparkles, Tag, Users } from 'lucide-react';
import { COMBO_PACKAGES, MENU_ITEMS, type ComboPackage, formatRupiah } from '../data/menuData';
import { useCart } from '../context/CartContext';

const COMBO_META: Record<
  string,
  { servings: string; splitNote: string; featured?: boolean }
> = {
  'combo-duo-jepang': {
    servings: '2 Orang',
    splitNote: '≈ Rp 17.500 / orang',
  },
  'combo-moza-feast': {
    servings: '2–3 Orang',
    splitNote: '≈ Rp 16.000 / orang',
  },
  'combo-kstreet': {
    servings: '2–3 Orang',
    splitNote: '≈ Rp 13.000 / orang',
  },
  'combo-nongkrong': {
    servings: '3–4 Orang',
    splitNote: '≈ Rp 17.250 / orang',
    featured: true,
  },
};

export const ComboSection: React.FC = () => {
  const { addCombo } = useCart();
  const sectionRef = useRef<HTMLElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [isSmUp, setIsSmUp] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const sync = () => setIsSmUp(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || isSmUp) return;
    const cardStep = 236;
    const nextIdx = Math.round(el.scrollLeft / cardStep);
    setActiveCardIdx(Math.max(0, Math.min(COMBO_PACKAGES.length - 1, nextIdx)));
  };

  const scrollToCard = (idx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const child = el.children[idx] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({
        left: child.offsetLeft - 16,
        behavior: 'smooth',
      });
      setActiveCardIdx(idx);
    }
  };

  // Silky scroll parallax across the entire Paket Bundling section!
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 22,
    mass: 0.35,
  });

  const bannerImgY = useTransform(smoothScroll, [0, 1], ['-12%', '16%']);
  const bannerImgScale = useTransform(smoothScroll, [0, 1], [1.04, 1.2]);
  const bannerBoxScale = useTransform(smoothScroll, [0, 0.28], [0.95, 1]);
  const bannerHeadingX = useTransform(smoothScroll, [0, 0.45], [-24, 0]);
  const cardsEvenY = useTransform(smoothScroll, [0.1, 0.7], [34, -14]);
  const cardsOddY = useTransform(smoothScroll, [0.1, 0.7], [54, -22]);

  const handleAddCombo = (combo: ComboPackage) => {
    addCombo(combo);
    setAddedId(combo.id);
    setTimeout(() => setAddedId((prev) => (prev === combo.id ? null : prev)), 1500);
  };

  return (
    <section ref={sectionRef} id="paket" className="relative bg-[#FFFDF9] pb-10 sm:pb-16 lg:pb-20">
      {/* DARK EDITORIAL BUNDLING BANNER WITH SCROLL PARALLAX + FLOATING DISHES */}
      <motion.div
        ref={bannerRef}
        style={isSmUp ? { scale: bannerBoxScale } : undefined}
        className="relative mx-auto max-w-[1440px] overflow-hidden bg-[#161412] px-4 pt-6 pb-16 will-change-transform sm:px-8 sm:pt-14 sm:pb-36 lg:rounded-[48px] lg:px-14 lg:pt-18 lg:pb-44"
      >
        <motion.img
          style={{ y: bannerImgY, scale: bannerImgScale }}
          src="/images/kitchen-banner.jpg"
          alt="Paket Bundling Hemat Khantako"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40 will-change-transform"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161412] via-[#161412]/72 to-[#161412]/40" />

        {/* Floating Appetizing Dish Previews in Banner Right Flank (Desktop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 right-14 z-10 hidden items-center gap-4 lg:flex"
        >
          {[
            { src: '/images/takoyaki.jpg', delay: 0, dur: 4.4 },
            { src: '/images/cheese-pull.jpg', delay: 0.4, dur: 5 },
            { src: '/images/topokki.jpg', delay: 0.8, dur: 4.7 },
          ].map((d, i) => (
            <motion.div
              key={d.src}
              animate={{ y: [0, -10, 0], rotate: [i === 1 ? 3 : -3, i === 1 ? -3 : 3, i === 1 ? 3 : -3] }}
              transition={{ repeat: Infinity, duration: d.dur, delay: d.delay, ease: 'easeInOut' }}
              className="h-20 w-20 overflow-hidden rounded-full border-2 border-[#F7BE38]/75 shadow-[0_14px_30px_rgba(0,0,0,0.65)]"
            >
              <img src={d.src} alt="" className="h-full w-full scale-115 object-cover" />
            </motion.div>
          ))}
        </div>

        {/* Rising warm ember sparks */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[14, 28, 46, 63, 79, 90].map((left, i) => (
            <span
              key={i}
              className="animate-spark absolute bottom-20 h-1.5 w-1.5 rounded-full bg-[#F7BE38]"
              style={{ left: `${left}%`, animationDelay: `${i * 0.45}s` }}
            />
          ))}
        </div>

        <motion.div
          style={isSmUp ? { x: bannerHeadingX } : undefined}
          initial={{ opacity: 0, y: 48, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 'some' }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex flex-col items-start justify-between gap-3.5 will-change-transform sm:gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C92A2A] px-2.5 py-0.5 text-[8.5px] font-extrabold tracking-[0.14em] text-white uppercase shadow-lg ring-1 ring-[#F7BE38]/50 sm:gap-2 sm:px-4 sm:py-1.5 sm:text-[11px] sm:tracking-[0.2em] sm:ring-2">
              <Flame className="h-2.5 w-2.5 animate-pulse fill-[#F7BE38] text-[#F7BE38] sm:h-3.5 sm:w-3.5" />
              PAKET HEMAT • S/D Rp 11.000
            </span>
            <h2 className="font-display mt-2 text-[21px] leading-[1.02] text-[#FFFDF9] uppercase sm:mt-3 sm:text-[2.2rem] md:text-[2.65rem] xl:mt-4 xl:text-6xl">
              PAKET BUNDLING HEMAT,{' '}
              <span className="text-[#F7BE38]">NONGKRONG MAKIN PUAS.</span>
            </h2>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#E9DEC9]/85 sm:mt-3 sm:text-base">
              Hemat hingga Rp 11.000 dibanding beli satuan—cocok buat berdua atau nongkrong bareng.
            </p>

            {/* Quick Value Proof Pills */}
            <div className="mt-3 hidden flex-wrap gap-2 text-[11px] font-bold text-[#F7BE38] sm:mt-4 sm:flex">
              <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15 backdrop-blur-sm">
                ✓ Hemat s/d 14%
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15 backdrop-blur-sm">
                ✓ Porsi 2 – 4 Orang
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15 backdrop-blur-sm">
                ✓ 1 Klik Masuk Nampan
              </span>
            </div>
          </div>

          <motion.a
            href="#rakit-jajan"
            initial={{ opacity: 0, x: 28, y: 20, scale: 0.96 }}
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 'some' }}
            transition={{ duration: 0.68, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#EAA221] px-4 py-2 text-[10.5px] font-extrabold tracking-wider text-[#161412] uppercase shadow-xl transition hover:bg-[#F7BE38] sm:gap-2 sm:px-6 sm:py-3.5 sm:text-xs"
          >
            RAKIT SATUAN
            <ArrowRight className="h-4 w-4" />
          </motion.a>
        </motion.div>
      </motion.div>

      {/* OVERLAPPING 4-COLUMN HIGH-IMPACT BUNDLING CARDS (Compact Level Swipe Deck on HP, 4-Col Grid on Desktop!) */}
      <div className="relative z-20 mx-auto -mt-11 max-w-7xl px-4 sm:-mt-28 sm:px-6 lg:-mt-32 lg:px-8">
        <p className="mb-2 text-center font-mono-receipt text-[8.5px] font-bold tracking-[0.18em] text-[#F7BE38] uppercase sm:hidden">
          ← Geser 4 paket hemat →
        </p>
        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory items-stretch gap-3 overflow-x-auto px-4 pt-1 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pt-0 sm:pb-0 lg:grid-cols-4"
        >
          {COMBO_PACKAGES.map((combo, idx) => {
            const savings = combo.originalPrice - combo.price;
            const discountPct = Math.round((savings / combo.originalPrice) * 100);
            const isJustAdded = addedId === combo.id;
            const meta = COMBO_META[combo.id] ?? {
              servings: '2 Orang',
              splitNote: '',
              featured: false,
            };
            const isFeatured = Boolean(meta.featured);

            const dishThumbs = combo.includedItems
              .map((inc) => MENU_ITEMS.find((m) => m.id === inc.menuId))
              .filter((m): m is NonNullable<typeof m> => Boolean(m));

            return (
              <motion.div
                key={combo.id}
                style={isSmUp ? { y: idx % 2 === 0 ? cardsEvenY : cardsOddY } : undefined}
                initial={{ opacity: 0, y: isSmUp ? 54 + idx * 8 : 32, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 'some' }}
                transition={{
                  duration: 0.72,
                  delay: isSmUp ? idx * 0.09 : idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={isSmUp ? { scale: 1.035 } : undefined}
                className={`group relative flex w-[228px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[18px] p-3 will-change-transform transition-shadow sm:h-full sm:w-auto sm:rounded-[30px] sm:p-5 ${isFeatured
                  ? 'bg-gradient-to-b from-[#2B1310] via-[#1C1412] to-[#161412] text-[#FFFDF9] shadow-[0_14px_32px_rgba(201,42,42,0.28)] ring-2 ring-[#EAA221] sm:shadow-[0_18px_45px_rgba(201,42,42,0.32)]'
                  : 'bg-[#FFFDF9] text-[#161412] shadow-md ring-1 ring-[#161412]/12 hover:shadow-[0_26px_55px_rgba(22,20,18,0.18)] hover:ring-2 hover:ring-[#EAA221] sm:shadow-xl'
                  }`}
              >
                {/* Top Ribbon Banner */}
                <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                  <span
                    className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[8.5px] font-extrabold tracking-wider uppercase shadow-sm sm:gap-1 sm:px-3 sm:py-1 sm:text-[10px] ${isFeatured
                      ? 'bg-[#C92A2A] text-white ring-1 ring-[#F7BE38]/60'
                      : 'bg-[#EAA221] text-[#161412]'
                      }`}
                  >
                    <Sparkles className="h-2.5 w-2.5" />
                    {isFeatured ? 'BEST VALUE' : combo.badge}
                  </span>

                  <span
                    className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono-receipt text-[9px] font-extrabold sm:gap-1 sm:px-2.5 sm:py-1 sm:text-[10px] ${isFeatured
                      ? 'bg-[#EAA221] text-[#161412]'
                      : 'bg-emerald-600 text-white shadow-sm'
                      }`}
                  >
                    <Tag className="h-2.5 w-2.5" />
                    -{discountPct}%
                  </span>
                </div>

                {/* MULTI-DISH FAN COLLAGE */}
                <div className="mt-2.5 sm:mt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center -space-x-2.5 transition-all duration-300 group-hover:-space-x-2 sm:-space-x-3.5">
                      {dishThumbs.map((d, dIdx) => (
                        <div
                          key={`${combo.id}-${d.id}-${dIdx}`}
                          style={{ zIndex: dishThumbs.length - dIdx }}
                          className={`relative h-10 w-10 overflow-hidden rounded-full border-2 bg-[#E9DEC9] shadow-md transition-transform duration-300 group-hover:scale-105 sm:h-14 sm:w-14 sm:border-3 ${isFeatured ? 'border-[#EAA221]' : 'border-[#FFFDF9]'
                            }`}
                        >
                          <img
                            src={d.image}
                            alt={d.name}
                            className="h-full w-full scale-105 object-cover"
                          />
                        </div>
                      ))}
                    </div>

                    <span
                      className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 text-[9px] font-bold sm:gap-1 sm:rounded-xl sm:px-2.5 sm:py-1 sm:text-[10px] ${isFeatured
                        ? 'bg-white/10 text-[#F7BE38]'
                        : 'bg-[#F6EFE2] text-[#161412]/80'
                        }`}
                    >
                      <Users className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                      {meta.servings}
                    </span>
                  </div>

                  {/* Prominent Savings Banner */}
                  <div
                    className={`mt-2.5 inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono-receipt text-[9px] font-extrabold sm:mt-4 sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-[11px] ${isFeatured
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40'
                      : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                      }`}
                  >
                    Hemat {formatRupiah(savings)}
                  </div>

                  <h3
                    className={`font-display mt-1.5 truncate text-[15px] leading-tight tracking-wide uppercase sm:mt-2.5 sm:whitespace-normal sm:text-2xl ${isFeatured ? 'text-[#F7BE38]' : 'text-[#161412] group-hover:text-[#C92A2A]'
                      }`}
                  >
                    {combo.name}
                  </h3>

                  {/* Bundle Contents Checklist */}
                  <ul
                    className={`mt-2 space-y-1 text-[10px] sm:mt-3 sm:space-y-1.5 sm:text-xs ${isFeatured ? 'text-[#E9DEC9]/90' : 'text-[#161412]/80'
                      }`}
                  >
                    {combo.itemsSummary.map((line) => (
                      <li key={line} className="flex items-center gap-1.5 font-medium sm:gap-2">
                        <span
                          className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-[8px] font-bold sm:h-4 sm:w-4 sm:text-[9px] ${isFeatured
                            ? 'bg-[#EAA221]/20 text-[#F7BE38]'
                            : 'bg-[#C92A2A]/12 text-[#C92A2A]'
                            }`}
                        >
                          ✓
                        </span>
                        <span className="truncate">{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Price + Per-Person Value + Bold CTA */}
                <div
                  className={`mt-3 border-t border-dashed pt-2.5 sm:mt-5 sm:pt-4 ${isFeatured ? 'border-white/20' : 'border-[#161412]/15'
                    }`}
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <span
                        className={`block font-mono-receipt text-[10px] line-through sm:text-xs ${isFeatured ? 'text-white/45' : 'text-[#161412]/45'
                          }`}
                      >
                        {formatRupiah(combo.originalPrice)}
                      </span>
                      <span
                        className={`font-mono-receipt text-[8.5px] font-bold sm:text-[10px] ${isFeatured ? 'text-[#F7BE38]/85' : 'text-[#161412]/60'
                          }`}
                      >
                        {meta.splitNote}
                      </span>
                    </div>
                    <span
                      className={`font-mono-receipt text-base font-extrabold sm:text-2xl ${isFeatured ? 'text-[#FFFDF9]' : 'text-[#C92A2A]'
                        }`}
                    >
                      {formatRupiah(combo.price)}
                    </span>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleAddCombo(combo)}
                    className={`mt-2.5 flex w-full items-center justify-center gap-1 rounded-full py-2 text-[10px] font-extrabold tracking-wider uppercase shadow-lg transition sm:mt-3.5 sm:gap-1.5 sm:py-3 sm:text-xs ${isJustAdded
                      ? 'bg-emerald-600 text-white'
                      : isFeatured
                        ? 'bg-[#EAA221] text-[#161412] hover:bg-[#F7BE38]'
                        : 'bg-[#161412] text-[#F7BE38] hover:bg-[#C92A2A] hover:text-white'
                      }`}
                  >
                    {isJustAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        Masuk Nampan!
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        Ambil Paket
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Mobile Dot Indicator */}
        <div className="mt-1.5 flex items-center justify-center gap-1.5 sm:hidden">
          {COMBO_PACKAGES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              aria-label={`Lihat ${c.name}`}
              onClick={() => scrollToCard(idx)}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                idx === activeCardIdx
                  ? 'w-5 bg-[#C92A2A]'
                  : 'w-1.5 bg-[#161412]/25'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Soft cream-to-warm bottom bridge into OrderFlowSection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-20 bg-gradient-to-b from-transparent via-[#FFFDF9]/75 to-[#FFFDF9]"
      />
    </section>
  );
};
