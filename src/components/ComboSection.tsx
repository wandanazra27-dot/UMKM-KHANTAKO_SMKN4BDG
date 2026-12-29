import React, { useRef, useState } from 'react';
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
  const [addedId, setAddedId] = useState<string | null>(null);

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
    <section ref={sectionRef} id="paket" className="relative bg-[#FFFDF9] pb-12">
      {/* DARK EDITORIAL BUNDLING BANNER WITH SCROLL PARALLAX + FLOATING DISHES */}
      <motion.div
        ref={bannerRef}
        style={{ scale: bannerBoxScale }}
        className="relative mx-auto max-w-[1440px] overflow-hidden bg-[#161412] px-4 pt-18 pb-44 will-change-transform sm:px-8 lg:rounded-[48px] lg:px-14"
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
          style={{ x: bannerHeadingX }}
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="relative z-10 flex flex-col items-start justify-between gap-6 will-change-transform md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#C92A2A] px-4 py-1.5 text-[11px] font-extrabold tracking-[0.2em] text-white uppercase shadow-lg ring-2 ring-[#F7BE38]/50">
              <Flame className="h-3.5 w-3.5 animate-pulse fill-[#F7BE38] text-[#F7BE38]" />
              PAKET BUNDLING HEMAT • DISKON S/D Rp 11.000
            </span>
            <h2 className="font-display mt-4 text-4xl leading-[0.94] text-[#FFFDF9] uppercase sm:text-6xl">
              PAKET BUNDLING HEMAT,{' '}
              <span className="text-[#F7BE38]">NONGKRONG MAKIN PUAS.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#E9DEC9]/85 sm:text-base">
              Hemat hingga Rp 11.000 dibanding beli satuan—cocok buat berdua atau nongkrong bareng.
            </p>

            {/* Quick Value Proof Pills */}
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold text-[#F7BE38]">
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
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#EAA221] px-6 py-3.5 text-xs font-extrabold tracking-wider text-[#161412] uppercase shadow-xl transition hover:bg-[#F7BE38]"
          >
            RAKIT SATUAN
            <ArrowRight className="h-4 w-4" />
          </motion.a>
        </motion.div>
      </motion.div>

      {/* OVERLAPPING 4-COLUMN HIGH-IMPACT BUNDLING CARDS WITH STAGGERED SCROLL PARALLAX */}
      <div className="relative z-20 mx-auto -mt-32 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                style={{ y: idx % 2 === 0 ? cardsEvenY : cardsOddY }}
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{
                  type: 'spring',
                  stiffness: 170,
                  damping: 20,
                  delay: idx * 0.08,
                }}
                whileHover={{ scale: 1.035 }}
                className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-[30px] p-5 will-change-transform transition-shadow ${isFeatured
                  ? 'bg-gradient-to-b from-[#2B1310] via-[#1C1412] to-[#161412] text-[#FFFDF9] shadow-[0_28px_65px_rgba(201,42,42,0.32)] ring-2 ring-[#EAA221]'
                  : 'bg-[#FFFDF9] text-[#161412] shadow-xl ring-1 ring-[#161412]/12 hover:shadow-[0_26px_55px_rgba(22,20,18,0.18)] hover:ring-2 hover:ring-[#EAA221]'
                  }`}
              >
                {/* Top Ribbon Banner */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase shadow-sm ${isFeatured
                      ? 'bg-[#C92A2A] text-white ring-1 ring-[#F7BE38]/60'
                      : 'bg-[#EAA221] text-[#161412]'
                      }`}
                  >
                    <Sparkles className="h-2.5 w-2.5" />
                    {isFeatured ? 'BEST VALUE • RAME' : combo.badge}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-receipt text-[10px] font-extrabold ${isFeatured
                      ? 'bg-[#EAA221] text-[#161412]'
                      : 'bg-emerald-600 text-white shadow-sm'
                      }`}
                  >
                    <Tag className="h-2.5 w-2.5" />
                    -{discountPct}%
                  </span>
                </div>

                {/* MULTI-DISH FAN COLLAGE (Shows EVERY dish in the bundle!) */}
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center -space-x-3.5 transition-all duration-300 group-hover:-space-x-2">
                      {dishThumbs.map((d, dIdx) => (
                        <div
                          key={`${combo.id}-${d.id}-${dIdx}`}
                          style={{ zIndex: dishThumbs.length - dIdx }}
                          className={`relative h-14 w-14 overflow-hidden rounded-full border-3 bg-[#E9DEC9] shadow-md transition-transform duration-300 group-hover:scale-105 ${isFeatured ? 'border-[#EAA221]' : 'border-[#FFFDF9]'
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
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[10px] font-bold ${isFeatured
                        ? 'bg-white/10 text-[#F7BE38]'
                        : 'bg-[#F6EFE2] text-[#161412]/80'
                        }`}
                    >
                      <Users className="h-3 w-3" />
                      {meta.servings}
                    </span>
                  </div>

                  {/* Prominent Savings Banner */}
                  <div
                    className={`mt-4 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono-receipt text-[11px] font-extrabold ${isFeatured
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40'
                      : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                      }`}
                  >
                    Hemat {formatRupiah(savings)} dibanding satuan!
                  </div>

                  <h3
                    className={`font-display mt-2.5 text-2xl tracking-wide uppercase ${isFeatured ? 'text-[#F7BE38]' : 'text-[#161412] group-hover:text-[#C92A2A]'
                      }`}
                  >
                    {combo.name}
                  </h3>

                  {/* Bundle Contents Checklist */}
                  <ul
                    className={`mt-3 space-y-1.5 text-xs ${isFeatured ? 'text-[#E9DEC9]/90' : 'text-[#161412]/80'
                      }`}
                  >
                    {combo.itemsSummary.map((line) => (
                      <li key={line} className="flex items-center gap-2 font-medium">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${isFeatured
                            ? 'bg-[#EAA221]/20 text-[#F7BE38]'
                            : 'bg-[#C92A2A]/12 text-[#C92A2A]'
                            }`}
                        >
                          ✓
                        </span>
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Price + Per-Person Value + Bold CTA */}
                <div
                  className={`mt-5 border-t border-dashed pt-4 ${isFeatured ? 'border-white/20' : 'border-[#161412]/15'
                    }`}
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <span
                        className={`block font-mono-receipt text-xs line-through ${isFeatured ? 'text-white/45' : 'text-[#161412]/45'
                          }`}
                      >
                        {formatRupiah(combo.originalPrice)}
                      </span>
                      <span
                        className={`font-mono-receipt text-[10px] font-bold ${isFeatured ? 'text-[#F7BE38]/85' : 'text-[#161412]/60'
                          }`}
                      >
                        {meta.splitNote}
                      </span>
                    </div>
                    <span
                      className={`font-mono-receipt text-2xl font-extrabold ${isFeatured ? 'text-[#FFFDF9]' : 'text-[#C92A2A]'
                        }`}
                    >
                      {formatRupiah(combo.price)}
                    </span>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleAddCombo(combo)}
                    className={`mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-full py-3 text-xs font-extrabold tracking-wider uppercase shadow-lg transition ${isJustAdded
                      ? 'bg-emerald-600 text-white'
                      : isFeatured
                        ? 'bg-[#EAA221] text-[#161412] hover:bg-[#F7BE38]'
                        : 'bg-[#161412] text-[#F7BE38] hover:bg-[#C92A2A] hover:text-white'
                      }`}
                  >
                    {isJustAdded ? (
                      <>
                        <Check className="h-4 w-4" />
                        Paket Masuk Nampan!
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        Ambil Paket Ini
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
