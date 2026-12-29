import React, { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  ArrowUp,
  ArrowUpRight,
  AtSign,
  Building2,
  ChevronDown,
  Clock,
  ExternalLink,
  HelpCircle,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Store,
} from 'lucide-react';
import { KHANTAKO_INFO } from '../data/menuData';
import { useCart } from '../context/CartContext';
import { KhantakoLogo } from './KhantakoLogo';

const BRANCHES = [
  {
    id: 'gading',
    name: 'Kab. Bandung (Gading Tutuka)',
    area: 'Gading Tutuka, Kabupaten Bandung, Jawa Barat',
    hours: 'Setiap Hari • 15.00 – 22.00 WIB',
    note: 'Makan di tempat • Bawa pulang • Delivery sekitar',
    whatsappNumber: '6287821053997',
    whatsappDisplay: '0878-2105-3997',
    mapQuery: 'Khantako+Takoyaki+Kabupaten+Bandung+Jawa+Barat',
    mapsLink: 'https://www.google.com/maps/search/Khantako+Takoyaki+Kabupaten+Bandung+Jawa+Barat',
  },
  {
    id: 'citylink',
    name: 'Festival Citylink',
    area: 'Jl. Peta No. 241, Kota Bandung, Jawa Barat',
    hours: 'Setiap Hari • 10.00 – 22.00 WIB',
    note: 'Outlet Mall • Booth Resmi Khantako',
    whatsappNumber: '6287821053998',
    whatsappDisplay: '0878-2105-3998',
    mapQuery: 'Khantako+Takoyaki+Festival+Citylink+Jl.+Peta+No.241+Bandung',
    mapsLink: 'https://www.google.com/maps/search/Khantako+Takoyaki+Festival+Citylink+Jl.+Peta+No.241+Bandung',
  },
  {
    id: 'podomoro',
    name: 'Cabang Podomoro',
    area: 'Podomoro, Kabupaten Bandung, Jawa Barat',
    hours: 'Setiap Hari • 15.00 – 22.00 WIB',
    note: 'Pick-up di Booth & Delivery sekitar',
    whatsappNumber: '6287821053999',
    whatsappDisplay: '0878-2105-3999',
    mapQuery: 'Khantako+Takoyaki+Podomoro+Kabupaten+Bandung+Jawa+Barat',
    mapsLink: 'https://www.google.com/maps/search/Khantako+Takoyaki+Podomoro+Bandung+Jawa+Barat',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Apakah semua menu Khantako Halal?',
    a: 'Ya, 100% bahan yang digunakan (sosis, beef, gurita, dimsum ayam/seafood, saus & keju mozzarella) menggunakan bahan halal dan dimasak dadakan.',
  },
  {
    q: 'Apakah di website ini ada pembayaran online? Bagaimana cara bayarnya?',
    a: 'Tidak ada pembayaran online di web. Seluruh harga yang tampil adalah harga asli lapak (tanpa mark-up aplikasi ojol). Fitur Split Bill hanya sebagai estimasi patungan—pembayaran tetap dilakukan langsung di kasir atau saat serah terima.',
  },
  {
    q: 'Bisa bebas mix isian, request saus dipisah, atau delivery?',
    a: 'Bisa banget! Di Rakit Nampan kamu bebas mix isian dan saus secara visual (Tomat, Mayo, Pedas, Chilli Oil, atau dipisah). Tersedia juga opsi Delivery untuk area sekitar cabang (ongkir dikonfirmasi penjual via WA).',
  },
  {
    q: 'Bisa pesan untuk acara ulang tahun, sekolah, atau sewa tenant booth?',
    a: 'Bisa! Kamu bisa pilih perkiraan jumlah tamu di bagian Event & Ulang Tahun di atas, atau langsung klik tombol Pesan Sewa Tenant untuk acara sekolah, ulang tahun, arisan, maupun bazar.',
  },
];

export const FooterSection: React.FC = () => {
  const { selectedBranchId, setSelectedBranchId, setIsCheckoutOpen, setIsSmartPickOpen } =
    useCart();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const bannerRef = useRef<HTMLDivElement>(null);

  // Opposing horizontal scroll-parallax on the giant PANAS | LUMER split banner!
  const { scrollYProgress: bannerProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });
  const smoothBanner = useSpring(bannerProgress, { stiffness: 65, damping: 22 });
  const panasX = useTransform(smoothBanner, [0, 1], [-48, 32]);
  const lumerX = useTransform(smoothBanner, [0, 1], [48, -32]);
  const splitImgScale = useTransform(smoothBanner, [0, 1], [1.04, 1.2]);

  const branch = BRANCHES.find((b) => b.id === selectedBranchId) ?? BRANCHES[0];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#FFFDF9]">
      {/* 50/50 SPLIT VISUAL BANNER (PANAS | LUMER) WITH OPPOSING SCROLL PARALLAX */}
      <div ref={bannerRef} className="grid grid-cols-1 md:grid-cols-2">
        <div className="group relative flex h-[300px] items-center justify-center overflow-hidden bg-[#161412] sm:h-[380px]">
          <motion.img
            style={{ scale: splitImgScale }}
            src="/images/kitchen-banner.jpg"
            alt="Panas dari Pan"
            className="absolute inset-0 h-full w-full object-cover opacity-60 will-change-transform"
          />
          <div className="absolute inset-0 bg-[#161412]/40" />
          <motion.div style={{ x: panasX }} className="relative z-10 text-center will-change-transform">
            <span className="font-mono-receipt text-xs font-bold tracking-[0.3em] text-[#F7BE38] uppercase">
              FRESHLY GRILLED
            </span>
            <h3 className="font-brand mt-1 text-6xl tracking-wider text-[#FFFDF9] sm:text-8xl">
              PANAS
            </h3>
          </motion.div>
        </div>

        <div className="group relative flex h-[300px] items-center justify-center overflow-hidden bg-[#161412] sm:h-[380px]">
          <motion.img
            style={{ scale: splitImgScale }}
            src="/images/cheese-pull.jpg"
            alt="Keju Mozzarella Lumer"
            className="absolute inset-0 h-full w-full object-cover opacity-65 will-change-transform"
          />
          <div className="absolute inset-0 bg-[#161412]/40" />
          <motion.div style={{ x: lumerX }} className="relative z-10 text-center will-change-transform">
            <span className="font-mono-receipt text-xs font-bold tracking-[0.3em] text-[#EAA221] uppercase">
              SIGNATURE MOZZARELLA
            </span>
            <h3 className="font-brand mt-1 text-6xl tracking-wider text-[#FFFDF9] sm:text-8xl">
              LUMER
            </h3>
          </motion.div>
        </div>
      </div>

      {/* INFORMATIVE KINETIC MARQUEE (BRANCH HOURS, HALAL & EVENT INFO) */}
      <div className="overflow-hidden border-y border-[#161412]/10 bg-[#F6EFE2] py-5">
        <div className="animate-marquee-slow flex items-center gap-10">
          {[0, 1].map((i) => (
            <div key={i} className="flex shrink-0 items-center gap-10">
              <span className="font-display text-4xl text-[#161412] uppercase sm:text-6xl">
                CITYLINK 10.00–22.00
              </span>
              <span className="text-3xl text-[#C92A2A]">✦</span>
              <span className="font-display text-stroke-crimson text-4xl italic uppercase sm:text-6xl">
                GADING TUTUKA &amp; PODOMORO 15.00–22.00
              </span>
              <span className="text-3xl text-[#EAA221]">✦</span>
              <span className="font-display text-4xl text-[#161412] uppercase sm:text-6xl">
                100% HALAL • MULAI 10K
              </span>
              <span className="text-3xl text-[#C92A2A]">✦</span>
              <span className="font-display text-stroke-crimson text-4xl italic uppercase sm:text-6xl">
                TERIMA EVENT &amp; SEWA BOOTH
              </span>
              <span className="text-3xl text-[#EAA221]">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* FULL-BLEED EDGE-TO-EDGE EDITORIAL BENTO FOOTER + INTERACTIVE GOOGLE MAPS */}
      <div id="lokasi-booth" className="relative overflow-hidden bg-[#161412] pt-14 pb-8 text-[#FFFDF9]">
        {/* Subtle Seigaiha Japanese wave texture & warm corner glow */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.045]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="footerSeigaiha" width="60" height="30" patternUnits="userSpaceOnUse">
              <path
                d="M0 30 A30 30 0 0 1 60 30 M10 30 A20 20 0 0 1 50 30 M20 30 A10 10 0 0 1 40 30"
                fill="none"
                stroke="#F7BE38"
                strokeWidth="1.2"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#footerSeigaiha)" />
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#C92A2A]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-[#EAA221]/18 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* TOP BENTO GRID: Brand Story + Interactive Multi-Branch Google Maps */}
          <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* LEFT BENTO CARD (5 Cols): Vibrant Crimson Brand Card */}
            <div className="flex flex-col justify-between rounded-[28px] bg-gradient-to-br from-[#C92A2A] via-[#A61E22] to-[#7D1519] p-6 shadow-xl ring-1 ring-white/15 sm:p-8 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="rounded-2xl bg-[#FFFDF9] p-2 shadow-md">
                    <KhantakoLogo className="h-12 w-auto" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#161412]/80 px-3.5 py-1.5 font-mono-receipt text-[10px] font-bold tracking-widest text-[#F7BE38] uppercase">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                    たこ焼 • JAWA BARAT
                  </span>
                </div>

                <h2 className="font-display mt-5 text-4xl leading-[0.95] uppercase sm:text-5xl">
                  MAMPIR HANGAT KE <span className="text-[#F7BE38]">KHANTAKO.</span>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[#FFFDF9]/85">
                  Cabang aktif sekarang: <strong>{branch.name}</strong> ({branch.hours}). Pilih
                  cabang di peta sebelah kanan untuk langsung terhubung ke nomor WA-nya.
                </p>
              </div>

              {/* Action Buttons: Pesan WhatsApp (PO) & Pesan Sewa Tenant */}
              <div className="mt-6 space-y-2.5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setIsCheckoutOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#161412] px-4 py-3 text-xs font-extrabold tracking-wider text-[#F7BE38] uppercase shadow-lg transition hover:bg-[#EAA221] hover:text-[#161412]"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    Pesan WhatsApp (PO)
                  </button>
                  <a
                    href={`https://wa.me/${branch.whatsappNumber}?text=${encodeURIComponent(
                      `Halo *KHANTAKO* (${branch.name})! Saya ingin menanyakan informasi *Sewa Tenant / Booth Live Cooking* untuk acara kami. Boleh minta detail paket & syaratnya? Terima kasih!`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/35 bg-white/15 px-4 py-3 text-xs font-extrabold tracking-wider text-white uppercase backdrop-blur-sm transition hover:bg-white hover:text-[#C92A2A]"
                  >
                    <Building2 className="h-4 w-4 shrink-0" />
                    Pesan Sewa Tenant
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => setIsSmartPickOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/25 bg-[#161412]/25 px-4 py-2.5 text-[11px] font-bold tracking-wider text-[#FFFDF9] uppercase transition hover:bg-[#161412]/50"
                >
                  Masih Bingung Pilih Menu? Bantu Pilihkan →
                </button>

                {/* Direct Contact Pills (Active Branch Phone + Official IG) */}
                <div className="grid grid-cols-1 gap-2 pt-1 text-xs sm:grid-cols-2">
                  <a
                    href={`https://wa.me/${branch.whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded-xl bg-[#161412]/35 px-3 py-2.5 font-semibold text-[#FFFDF9] ring-1 ring-white/15 transition hover:bg-[#161412]/60"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[#F7BE38]" />
                    <span className="truncate">{branch.whatsappDisplay}</span>
                  </a>
                  <a
                    href="https://www.instagram.com/khantako_takoyaki/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded-xl bg-[#161412]/35 px-3 py-2.5 font-semibold text-[#FFFDF9] ring-1 ring-white/15 transition hover:bg-[#161412]/60"
                  >
                    <AtSign className="h-4 w-4 shrink-0 text-[#F7BE38]" />
                    <span className="truncate">{KHANTAKO_INFO.instagram}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* RIGHT BENTO CARD (7 Cols): INTERACTIVE MULTI-BRANCH GOOGLE MAPS */}
            <div className="flex flex-col justify-between rounded-[28px] bg-[#221D19] p-5 shadow-xl ring-1 ring-white/10 sm:p-6 lg:col-span-7">
              {/* Top Header + Branch Switcher */}
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="flex items-center gap-1.5 font-mono-receipt text-[10px] font-bold tracking-[0.22em] text-[#F7BE38] uppercase">
                    <MapPin className="h-3.5 w-3.5 text-[#C92A2A]" />
                    LOKASI OUTLET &amp; PETA INTERAKTIF
                  </p>
                  <h3 className="font-display mt-0.5 text-2xl tracking-wide text-[#FFFDF9] uppercase">
                    TEMUKAN BOOTH KHANTAKO
                  </h3>
                </div>

                {/* Branch Switcher Pills (Globally Synced with Navbar, Tray & Event!) */}
                <div className="flex flex-wrap gap-1.5">
                  {BRANCHES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBranchId(b.id)}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${b.id === branch.id
                        ? 'bg-[#EAA221] text-[#161412] shadow-md'
                        : 'bg-white/5 text-[#E9DEC9]/75 ring-1 ring-white/10 hover:text-white'
                        }`}
                    >
                      {b.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Embedded Interactive Google Map */}
              <div className="relative mt-4 h-[240px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#161412] sm:h-[270px]">
                <iframe
                  key={branch.id}
                  title={`Peta Lokasi ${branch.name} Khantako`}
                  src={`https://maps.google.com/maps?q=${branch.mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0 grayscale-[15%] contrast-[1.06]"
                />

                {/* Floating Open in Google Maps CTA */}
                <a
                  href={branch.mapsLink}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-[#161412]/90 px-4 py-2 text-[11px] font-extrabold text-[#F7BE38] shadow-xl ring-1 ring-[#EAA221]/50 backdrop-blur-md transition hover:bg-[#EAA221] hover:text-[#161412]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Buka Rute Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              {/* Selected Branch Details Strip */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/10">
                  <p className="flex items-center gap-1 font-mono-receipt text-[10px] font-bold text-[#EAA221] uppercase">
                    <Store className="h-3 w-3" />
                    Area
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#FFFDF9]">{branch.area}</p>
                </div>
                <div className="rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/10">
                  <p className="flex items-center gap-1 font-mono-receipt text-[10px] font-bold text-[#EAA221] uppercase">
                    <Clock className="h-3 w-3" />
                    Jam Buka
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#FFFDF9]">{branch.hours}</p>
                </div>
                <div className="rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/10">
                  <p className="flex items-center gap-1 font-mono-receipt text-[10px] font-bold text-emerald-400 uppercase">
                    <Phone className="h-3 w-3" />
                    WA Cabang
                  </p>
                  <p className="mt-1 font-mono-receipt text-xs font-bold text-[#FFFDF9]">
                    {branch.whatsappDisplay}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#E9DEC9]/70">{branch.note}</p>
                </div>
              </div>
            </div>
          </div>

          {/* INTERACTIVE FAQ STRIP (Reduces repetitive WA admin questions!) */}
          <div className="relative z-10 mt-6 rounded-[24px] bg-[#221D19] p-5 ring-1 ring-white/10 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-[#F7BE38]" />
                <h4 className="font-display text-xl tracking-wide text-[#FFFDF9] uppercase">
                  PERTANYAAN YANG SERING DITANYAKAN (FAQ)
                </h4>
              </div>
              <span className="hidden font-mono-receipt text-[10px] font-bold tracking-widest text-[#E9DEC9]/55 uppercase sm:inline">
                HALAL • BAYAR DI KASIR • SEWA TENANT
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/10"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-bold text-[#FFFDF9] transition hover:text-[#F7BE38]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#EAA221] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''
                          }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="border-t border-white/10 px-4 py-3 text-xs leading-relaxed text-[#E9DEC9]/80">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* MIDDLE STRIP: Quick Navigation + Anti-Antre Tip + Back to Top */}
          <div className="relative z-10 mt-6 grid grid-cols-1 items-center gap-4 rounded-2xl bg-white/[0.04] px-5 py-4 ring-1 ring-white/10 lg:grid-cols-12">
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-bold text-[#E9DEC9]/80 lg:col-span-7 lg:justify-start">
              <a href="#beranda" className="hover:text-[#F7BE38]">
                Beranda
              </a>
              <a href="#signature" className="hover:text-[#F7BE38]">
                Menu Signature
              </a>
              <a href="#rakit-jajan" className="hover:text-[#F7BE38]">
                Rakit Nampan
              </a>
              <a href="#craving" className="hover:text-[#F7BE38]">
                Buku Menu
              </a>
              <a href="#paket" className="hover:text-[#F7BE38]">
                Paket Hemat
              </a>
              <a href="#paket-acara" className="hover:text-[#F7BE38]">
                Paket Acara
              </a>
              <a href="#galeri" className="hover:text-[#F7BE38]">
                Galeri
              </a>
              <a href="#ulasan" className="hover:text-[#F7BE38]">
                Ulasan 4.8★
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 lg:col-span-5 lg:justify-end">
              <a
                href="https://www.instagram.com/khantako_takoyaki/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3.5 py-1.5 text-[11px] font-bold text-[#F7BE38] ring-1 ring-white/10 transition hover:bg-[#EAA221] hover:text-[#161412]"
              >
                Video Review Food Blogger
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#EAA221] px-4 py-1.5 text-[11px] font-extrabold text-[#161412] uppercase shadow transition hover:bg-[#F7BE38]"
              >
                Ke Atas
                <ArrowUp className="h-3.5 w-3.5" />
              </motion.button>
            </div>
          </div>

          {/* BOTTOM COPYRIGHT & FULL-BLEED EDITORIAL BRAND FOOTER STRIP */}
          <div className="relative z-10 mt-6 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-xs text-[#E9DEC9]/65 sm:flex-row">
            <p>© 2026 UMKM KHANTAKO — Japanese &amp; Korean Street Food, Jawa Barat.</p>
            <p className="font-mono-receipt text-[11px] text-[#E9DEC9]/55">
              Fresh From The Pan • Kab. Bandung &amp; Festival Citylink
            </p>
          </div>
        </div>

        {/* Giant Edge-to-Edge Subtle Brand Finale */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-4 overflow-hidden text-center select-none"
        >
          <span className="font-display block text-[15vw] leading-[0.82] tracking-[0.06em] text-white/[0.045] uppercase">
            KHANTAKO
          </span>
        </div>
      </div>
    </footer>
  );
};
