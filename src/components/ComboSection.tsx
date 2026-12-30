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
    const viewportCenter = el.scrollLeft + el.clientWidth / 2;
    let closestIdx = 0;
    let closestDist = Infinity;
    for (let i = 0; i < el.children.length; i++) {
      const child = el.children[i] as HTMLElement;
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(childCenter - viewportCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }
    setActiveCardIdx(closestIdx);
  };

  const scrollToCard = (idx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const child = el.children[idx] as HTMLElement | undefined;
    if (child) {
      const targetLeft = child.offsetLeft - (el.clientWidth - child.offsetWidth) / 2;
      el.scrollTo({
        left: Math.max(0, targetLeft),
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

  const bannerImgY = useTransform(smoothScroll, [0, 1], ['-10%', '12%']);
  const bannerImgScale = useTransform(smoothScroll, [0, 1], [1.03, 1.14]);
  const bannerBoxScale = useTransform(smoothScroll, [0, 0.25], [0.97, 1]);
  const cardsRowY = useTransform(smoothScroll, [0.08, 0.55], [18, 0]);

  const handleAddCombo = (combo: ComboPackage) => {
    addCombo(combo);
    setAddedId(combo.id);
    setTimeout(() => setAddedId((prev) => (prev === combo.id ? null : prev)), 1500);
  };

  return (
    <section ref={sectionRef} id="paket" className="relative bg-[#FFFDF9] pt-4 pb-10 sm:pt-6 sm:pb-14 lg:pt-8 lg:pb-16">
      {/* SLEEK PROPORTIONAL BUNDLING BANNER (aligned cleanly inside max-w-7xl) */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <motion.div
          ref={bannerRef}
          style={isSmUp ? { scale: bannerBoxScale } : undefined}
          className="relative overflow-hidden rounded-[22px] bg-[#161412] px-4 pt-5 pb-14 shadow-[0_18px_45px_rgba(22,20,18,0.18)] will-change-transform sm:rounded-[28px] sm:px-7 sm:pt-8 sm:pb-22 lg:rounded-[34px] lg:px-10 lg:pt-9 lg:pb-24"
        >
          <motion.img
            style={{ y: bannerImgY, scale: bannerImgScale }}
            src="/images/kitchen-banner.jpg"
            alt="Paket Bundling Hemat Khantako"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-38 will-change-transform"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#161412]/92 via-[#161412]/78 to-[#161412]/62" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161412] via-transparent to-[#161412]/35" />

          {/* Rising warm ember sparks */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {[16, 36, 58, 78, 90].map((left, i) => (
              <span
                key={i}
                className="animate-spark absolute bottom-14 h-1.5 w-1.5 rounded-full bg-[#F7BE38]"
                style={{ left: `${left}%`, animationDelay: `${i * 0.5}s` }}
              />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 'some' }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-start justify-between gap-4 will-change-transform md:flex-row md:items-center lg:gap-8"
          >
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C92A2A] px-2.5 py-0.5 text-[8.5px] font-extrabold tracking-[0.14em] text-white uppercase shadow-md ring-1 ring-[#F7BE38]/50 sm:gap-2 sm:px-3.5 sm:py-1 sm:text-[10.5px] sm:tracking-[0.18em]">
                <Flame className="h-2.5 w-2.5 animate-pulse fill-[#F7BE38] text-[#F7BE38] sm:h-3 sm:w-3" />
                PAKET HEMAT • S/D Rp 11.000
              </span>
              <h2 className="font-display mt-2 text-[20px] leading-[1.04] text-[#FFFDF9] uppercase sm:mt-2.5 sm:text-[1.95rem] md:text-[2.25rem] xl:text-[2.85rem]">
                PAKET BUNDLING HEMAT,{' '}
                <span className="text-[#F7BE38]">NONGKRONG MAKIN PUAS.</span>
              </h2>
              <p className="mt-1.5 max-w-lg text-[11px] leading-relaxed text-[#E9DEC9]/85 sm:mt-2 sm:text-sm">
                Hemat hingga Rp 11.000 dibanding beli satuan—cocok buat berdua atau nongkrong bareng.
              </p>

              {/* Quick Value Proof Pills */}
              <div className="mt-2.5 hidden flex-wrap gap-1.5 text-[10.5px] font-bold text-[#F7BE38] sm:mt-3.5 sm:flex">
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 ring-1 ring-white/15 backdrop-blur-sm">
                  ✓ Hemat s/d 14%
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 ring-1 ring-white/15 backdrop-blur-sm">
                  ✓ Porsi 2 – 4 Orang
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 ring-1 ring-white/15 backdrop-blur-sm">
                  ✓ 1 Klik Masuk Nampan
                </span>
              </div>
            </div>

            {/* Balanced Right Column: Floating Dish Previews + CTA together (no empty dark gap) */}
            <div className="flex shrink-0 flex-row items-center gap-3 md:flex-col md:items-end md:gap-4">
              <div
                aria-hidden="true"
                className="pointer-events-none hidden items-center -space-x-2.5 md:flex lg:gap-2.5 lg:space-x-0"
              >
                {[
                  { src: '/images/takoyaki.jpg', delay: 0, dur: 4.4 },
                  { src: '/images/cheese-pull.jpg', delay: 0.4, dur: 5 },
                  { src: '/images/topokki.jpg', delay: 0.8, dur: 4.7 },
                ].map((d, i) => (
                  <motion.div
                    key={d.src}
                    animate={{ y: [0, -6, 0], rotate: [i === 1 ? 2 : -2, i === 1 ? -2 : 2, i === 1 ? 2 : -2] }}
                    transition={{ repeat: Infinity, duration: d.dur, delay: d.delay, ease: 'easeInOut' }}
                    className="h-14 w-14 overflow-hidden rounded-full border-2 border-[#F7BE38]/75 shadow-[0_10px_24px_rgba(0,0,0,0.55)] lg:h-16 lg:w-16"
                  >
                    <img src={d.src} alt="" className="h-full w-full scale-115 object-cover" />
                  </motion.div>
                ))}
              </div>

              <motion.a
                href="#rakit-jajan"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#EAA221] px-4 py-2 text-[10.5px] font-extrabold tracking-wider text-[#161412] uppercase shadow-lg transition hover:bg-[#F7BE38] sm:gap-2 sm:px-5 sm:py-2.5 sm:text-xs"
              >
                RAKIT SATUAN
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </motion.a>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* OVERLAPPING 4-COLUMN HIGH-IMPACT BUNDLING CARDS (Neatly aligned baseline, compact & balanced!) */}
      <motion.div
        style={isSmUp ? { y: cardsRowY } : undefined}
        className="relative z-20 mx-auto -mt-9 max-w-7xl px-5 will-change-transform sm:-mt-16 sm:px-9 lg:-mt-18 lg:px-12"
      >
        <motion.p
          animate={{ x: [-3, 3, -3] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
          className="mb-2 text-center font-mono-receipt text-[8.5px] font-bold tracking-[0.18em] text-[#F7BE38] uppercase sm:hidden"
        >
          ← Geser 4 paket hemat →
        </motion.p>
        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          className="no-scrollbar -mx-5 flex snap-x snap-mandatory items-stretch gap-3 overflow-x-auto px-[11vw] pt-1 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pt-0 sm:pb-0 lg:grid-cols-4"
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

            const isActiveMobileCard = !isSmUp && idx === activeCardIdx;

            return (
              <motion.div
                key={combo.id}
                initial={{ opacity: 0, y: 30, scale: 0.94 }}
                whileInView={{
                  opacity: isSmUp ? 1 : isActiveMobileCard ? 1 : 0.72,
                  y: 0,
                  scale: isSmUp ? 1 : isActiveMobileCard ? 1 : 0.93,
                }}
                viewport={{ once: false, amount: 'some' }}
                transition={{
                  duration: 0.42,
                  delay: isSmUp ? idx * 0.08 : 0,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={isSmUp ? { y: -6, scale: 1.02 } : undefined}
                whileTap={{ scale: 0.985 }}
                className={`group relative flex w-[78vw] max-w-[300px] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[20px] p-3.5 will-change-transform transition-shadow sm:h-full sm:w-auto sm:max-w-none sm:rounded-[24px] sm:p-4.5 ${isFeatured
                  ? 'bg-gradient-to-b from-[#2B1310] via-[#1C1412] to-[#161412] text-[#FFFDF9] shadow-[0_14px_32px_rgba(201,42,42,0.28)] ring-2 ring-[#EAA221] sm:shadow-[0_18px_40px_rgba(201,42,42,0.3)]'
                  : 'bg-[#FFFDF9] text-[#161412] shadow-md ring-1 ring-[#161412]/12 hover:shadow-[0_22px_45px_rgba(22,20,18,0.16)] hover:ring-2 hover:ring-[#EAA221] sm:shadow-lg'
                  }`}
              >
                {/* Subtle animated golden shimmer sweep across featured card */}
                {isFeatured && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: ['-140%', '240%'] }}
                    transition={{ repeat: Infinity, repeatDelay: 3.4, duration: 1.4, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-18 bg-gradient-to-r from-transparent via-[#F7BE38]/18 to-transparent"
                  />
                )}

                {/* Top Ribbon Banner */}
                <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                  <span
                    className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[8.5px] font-extrabold tracking-wider uppercase shadow-sm sm:gap-1 sm:px-2.5 sm:py-1 sm:text-[9.5px] ${isFeatured
                      ? 'bg-[#C92A2A] text-white ring-1 ring-[#F7BE38]/60'
                      : 'bg-[#EAA221] text-[#161412]'
                      }`}
                  >
                    <Sparkles className="h-2.5 w-2.5 animate-pulse" />
                    {isFeatured ? 'BEST VALUE' : combo.badge}
                  </span>

                  <motion.span
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ repeat: Infinity, duration: 2.6, delay: idx * 0.4, ease: 'easeInOut' }}
                    className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono-receipt text-[9px] font-extrabold sm:gap-1 sm:px-2 sm:py-0.5 sm:text-[10px] ${isFeatured
                      ? 'bg-[#EAA221] text-[#161412]'
                      : 'bg-emerald-600 text-white shadow-sm'
                      }`}
                  >
                    <Tag className="h-2.5 w-2.5" />
                    -{discountPct}%
                  </motion.span>
                </div>

                {/* MULTI-DISH FAN COLLAGE (Gentle living micro-float!) */}
                <div className="mt-2.5 sm:mt-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center -space-x-2.5 transition-all duration-300 group-hover:-space-x-2 sm:-space-x-3">
                      {dishThumbs.map((d, dIdx) => (
                        <motion.div
                          key={`${combo.id}-${d.id}-${dIdx}`}
                          animate={{ y: [0, -3.5, 0] }}
                          transition={{
                            repeat: Infinity,
                            duration: 2.8 + dIdx * 0.45,
                            delay: idx * 0.25 + dIdx * 0.3,
                            ease: 'easeInOut',
                          }}
                          style={{ zIndex: dishThumbs.length - dIdx }}
                          className={`relative h-10 w-10 overflow-hidden rounded-full border-2 bg-[#E9DEC9] shadow-md transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12 ${isFeatured ? 'border-[#EAA221]' : 'border-[#FFFDF9]'
                            }`}
                        >
                          <img
                            src={d.image}
                            alt={d.name}
                            className="h-full w-full scale-105 object-cover"
                          />
                        </motion.div>
                      ))}
                    </div>

                    <span
                      className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 text-[9px] font-bold sm:gap-1 sm:rounded-xl sm:px-2 sm:py-1 sm:text-[10px] ${isFeatured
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
                    className={`mt-2.5 inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono-receipt text-[9px] font-extrabold sm:mt-3 sm:rounded-lg sm:px-2.5 sm:py-0.5 sm:text-[10.5px] ${isFeatured
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40'
                      : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                      }`}
                  >
                    Hemat {formatRupiah(savings)}
                  </div>

                  <h3
                    className={`font-display mt-1.5 truncate text-[15px] leading-tight tracking-wide uppercase sm:mt-2 sm:whitespace-normal sm:text-xl ${isFeatured ? 'text-[#F7BE38]' : 'text-[#161412] group-hover:text-[#C92A2A]'
                      }`}
                  >
                    {combo.name}
                  </h3>

                  {/* Bundle Contents Checklist */}
                  <ul
                    className={`mt-2 space-y-1 text-[10px] sm:mt-2.5 sm:space-y-1.5 sm:text-[11.5px] ${isFeatured ? 'text-[#E9DEC9]/90' : 'text-[#161412]/80'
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
                  className={`mt-3 border-t border-dashed pt-2.5 sm:mt-4 sm:pt-3.5 ${isFeatured ? 'border-white/20' : 'border-[#161412]/15'
                    }`}
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <span
                        className={`block font-mono-receipt text-[10px] line-through sm:text-[11px] ${isFeatured ? 'text-white/45' : 'text-[#161412]/45'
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
                      className={`font-mono-receipt text-base font-extrabold sm:text-xl ${isFeatured ? 'text-[#FFFDF9]' : 'text-[#C92A2A]'
                        }`}
                    >
                      {formatRupiah(combo.price)}
                    </span>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleAddCombo(combo)}
                    className={`mt-2.5 flex w-full items-center justify-center gap-1 rounded-full py-2 text-[10px] font-extrabold tracking-wider uppercase shadow-lg transition sm:mt-3 sm:gap-1.5 sm:py-2.5 sm:text-[11.5px] ${isJustAdded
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
      </motion.div>

      {/* Soft cream-to-warm bottom bridge into OrderFlowSection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-20 bg-gradient-to-b from-transparent via-[#FFFDF9]/75 to-[#FFFDF9]"
      />
    </section>
  );
};
