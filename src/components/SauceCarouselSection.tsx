import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Sparkles } from 'lucide-react';
import { SAUCE_HIGHLIGHTS } from '../data/menuData';

const TYPEWRITER_PHRASES = ['TERLALU LUMER.', 'TERLALU GURIH.', 'BIKIN NAGIH.'];

const SAUCE_MARQUEE = [
  'SAUS TOMAT • MAYONNAISE • PEDAS',
  'MOZZARELLA TARIK',
  'CHILLI OIL DIMSUM',
  'GOCHUJANG PEDAS',
  'KATSUOBUSHI ASLI',
  'COKLAT • KEJU • REDBEAN',
];

const PAIRING_MAP: Record<string, string[]> = {
  '01': ['Takoyaki', 'Okonomiyaki'],
  '02': ['Corndog', 'Okonomiyaki', 'Mac n Cheese'],
  '03': ['Topokki', 'Extra Odeng'],
  '04': ['Takoyaki', 'Corndog', 'Sosis Bakar'],
  '05': ['Takoyaki', 'Okonomiyaki'],
  '06': ['Bungeoppang 2 Pcs'],
  '07': ['Dimsum Mix', 'Siomay Seafood'],
};

export const SauceCarouselSection: React.FC = () => {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [displayed, setDisplayed] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = TYPEWRITER_PHRASES[phraseIdx];
    const speed = isDeleting ? 45 : 85;

    const timer = setTimeout(() => {
      if (!isDeleting && displayed.length < current.length) {
        setDisplayed(current.slice(0, displayed.length + 1));
      } else if (!isDeleting && displayed.length === current.length) {
        setTimeout(() => setIsDeleting(true), 1200);
      } else if (isDeleting && displayed.length > 0) {
        setDisplayed(current.slice(0, displayed.length - 1));
      } else if (isDeleting && displayed.length === 0) {
        setIsDeleting(false);
        setPhraseIdx((prev) => (prev + 1) % TYPEWRITER_PHRASES.length);
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [displayed, isDeleting, phraseIdx]);

  return (
    <section className="relative overflow-hidden bg-[#130E0C] pb-20 text-[#FFFDF9]">
      {/* Warm Atmospheric Spotlight & Giant Ghost Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(201,42,42,0.45) 0%, rgba(234,162,33,0.18) 45%, rgba(19,14,12,0) 75%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-32 flex justify-center overflow-hidden select-none"
      >
        <span className="font-display whitespace-nowrap text-[140px] leading-none text-white/[0.025] uppercase sm:text-[220px]">
          SAUS &amp; TOPPING
        </span>
      </div>

      {/* Floating warm sparks */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[12, 29, 51, 72, 88].map((left, idx) => (
          <span
            key={idx}
            className="animate-spark absolute bottom-20 h-1.5 w-1.5 rounded-full bg-[#F7BE38]/70"
            style={{ left: `${left}%`, animationDelay: `${idx * 0.55}s` }}
          />
        ))}
      </div>

      {/* Top Crimson Marquee */}
      <div className="relative z-20 overflow-hidden bg-[#C92A2A] py-3 shadow-lg">
        <div className="animate-marquee-left flex items-center gap-8">
          {[...SAUCE_MARQUEE, ...SAUCE_MARQUEE].map((text, idx) => (
            <div key={idx} className="flex shrink-0 items-center gap-8">
              <span className="font-mono-receipt text-xs font-bold tracking-[0.22em] text-[#FFFDF9] uppercase">
                {text}
              </span>
              <span className="text-[#F7BE38]">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* Typewriter Editorial Header */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-16 text-center sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAA221]/35 bg-[#EAA221]/10 px-4 py-1 font-mono-receipt text-[11px] font-bold tracking-[0.24em] text-[#F7BE38] uppercase backdrop-blur-sm">
          <Flame className="h-3.5 w-3.5 fill-current text-[#EAA221]" />
          RAHASIA SAUS &amp; TOPPING KHANTAKO
        </span>
        <h2 className="font-display mt-4 min-h-[60px] text-5xl tracking-wide text-[#FFFDF9] uppercase drop-shadow-[0_10px_28px_rgba(234,162,33,0.22)] sm:min-h-[88px] sm:text-7xl">
          <span className="bg-gradient-to-r from-[#FFFDF9] via-[#F7BE38] to-[#EAA221] bg-clip-text text-transparent">
            {displayed}
          </span>
          <span className="ml-1 inline-block animate-pulse text-[#C92A2A]">|</span>
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#E9DEC9]/75">
          Setiap menu Khantako dipadukan dengan saus racikan dan topping melimpah — meluncur mulus
          otomatis, arahkan kursor ke kartu untuk melihat detailnya.
        </p>
      </div>

      {/* Staggered Wave Collectible Cards — Seamless Infinite Auto-Scroll! */}
      <div className="relative z-10 mt-10 overflow-hidden py-12">
        {/* Soft left & right edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-14 bg-gradient-to-r from-[#130E0C] via-[#130E0C]/80 to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-14 bg-gradient-to-l from-[#130E0C] via-[#130E0C]/80 to-transparent sm:w-28" />

        <div className="animate-marquee-cards flex items-stretch gap-7 pr-7">
          {[...SAUCE_HIGHLIGHTS, ...SAUCE_HIGHLIGHTS].map((card, idx) => {
            const isMoodyFull = card.image.includes('cheese-pull');
            const pairings = PAIRING_MAP[card.number] ?? ['Semua Menu'];
            const waveOffset = idx % 2 === 0 ? '-translate-y-3' : 'translate-y-3';

            return (
              <motion.a
                key={`${card.number}-${idx}`}
                href="#rakit-jajan"
                whileHover={{ rotate: 0, y: -16, scale: 1.04 }}
                style={{ rotate: `${card.tilt}deg` }}
                className={`group relative flex w-[275px] shrink-0 flex-col justify-between overflow-hidden rounded-[30px] border border-white/10 bg-gradient-to-b from-[#2A221D] via-[#1D1714] to-[#15110F] p-5 shadow-[0_24px_50px_rgba(0,0,0,0.55)] transition-all hover:border-[#EAA221]/60 hover:shadow-[0_28px_60px_rgba(234,162,33,0.18)] sm:w-[300px] ${waveOffset}`}
              >
                {/* Top warm hover light */}
                <div className="pointer-events-none absolute -top-12 left-1/2 h-32 w-44 -translate-x-1/2 rounded-full bg-[#EAA221]/10 blur-2xl transition-opacity duration-300 group-hover:bg-[#EAA221]/25" />

                <div>
                  {/* Header: Big Number + Shimmering Pill Tag */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-display text-4xl text-[#C92A2A] drop-shadow">
                      {card.number}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EAA221]/15 px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#F7BE38] uppercase ring-1 ring-[#EAA221]/35">
                      <Sparkles className="h-2.5 w-2.5" />
                      {card.tag}
                    </span>
                  </div>

                  {/* Seamless Circular Plate Stage (no stark beige box!) or Full Moody Photo */}
                  <div className="relative my-5 flex h-44 w-full items-center justify-center">
                    {isMoodyFull ? (
                      <div className="h-full w-full overflow-hidden rounded-2xl border border-white/10 shadow-lg">
                        <img
                          src={card.image}
                          alt={card.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                    ) : (
                      <div className="relative flex items-center justify-center">
                        {/* Outer dashed golden ring */}
                        <span className="pointer-events-none absolute -inset-2.5 rounded-full border border-dashed border-[#EAA221]/30 transition-transform duration-700 group-hover:rotate-45 group-hover:border-[#EAA221]/80" />
                        <div className="h-36 w-36 overflow-hidden rounded-full border-4 border-[#FFFDF9]/90 bg-[#E9DEC9] shadow-[0_14px_30px_rgba(0,0,0,0.6)] ring-4 ring-[#C92A2A]/35 transition-transform duration-500 group-hover:scale-108 group-hover:rotate-6">
                          <img
                            src={card.image}
                            alt={card.title}
                            className="h-full w-full scale-108 object-cover"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="font-mono-receipt text-[10px] font-bold tracking-[0.2em] text-[#EAA221] uppercase">
                    {card.subtitle}
                  </p>
                  <h3 className="font-display mt-1 text-2xl tracking-wide text-[#FFFDF9] uppercase transition-colors group-hover:text-[#F7BE38]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#E9DEC9]/75">
                    {card.description}
                  </p>
                </div>

                {/* Pairing Footer Chips */}
                <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
                  <span className="font-mono-receipt text-[9px] font-bold tracking-wider text-[#E9DEC9]/45 uppercase">
                    COCOK:
                  </span>
                  {pairings.map((p) => (
                    <span
                      key={p}
                      className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-semibold text-[#F7BE38] ring-1 ring-white/10"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </motion.a>
            );
          })}
        </div>
      </div>

      {/* Subtle Bottom Hint */}
      <div className="relative z-10 flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 font-mono-receipt text-[10px] font-bold tracking-[0.2em] text-[#E9DEC9]/70 uppercase">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#EAA221]" />
          BERJALAN OTOMATIS • ARAHKAN KURSOR UNTUK JEDA &amp; KLIK UNTUK PESAN
        </span>
      </div>
    </section>
  );
};
