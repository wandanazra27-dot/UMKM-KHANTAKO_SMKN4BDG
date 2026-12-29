import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  MapPin,
  MessageCircle,
  Pause,
  Phone,
  Play,
  Receipt,
  Store,
  Truck,
  Users,
  UtensilsCrossed,
} from 'lucide-react';

type FlowTab = 'walkin' | 'preorder';

interface WalkinStep {
  num: string;
  shortLabel: string;
  kicker: string;
  title: string;
  desc: string;
  footnote: string;
  icon: typeof Store;
  pinX: number;
  pinY: number;
  pathProgress: number;
}

const WALKIN_STEPS: WalkinStep[] = [
  {
    num: '01',
    shortLabel: 'Cek Lokasi',
    kicker: 'TITIK 01 / CEK OUTLET',
    title: 'Pilih Cabang Terdekat & Jam Buka',
    desc: 'Lihat dulu lokasi 5 cabang resmi Khantako di Bandung dan rute petanya sebelum jalan, biar datangnya pas booth sudah buka.',
    footnote: '5 Outlet Bandung • Umumnya buka 10.00–21.30 WIB',
    icon: MapPin,
    pinX: 90,
    pinY: 68,
    pathProgress: 0.04,
  },
  {
    num: '02',
    shortLabel: 'Pilih Menu',
    kicker: 'TITIK 02 / RACIK DARI JALAN',
    title: 'Tentukan Isian & Saus Sebelum Tiba',
    desc: 'Intip menu dan mix isian kesukaanmu dari web sambil di jalan. Sampai depan booth tinggal pesan, tidak perlu mikir lama.',
    footnote: 'Bisa lihat detail bahan & pilihan saus di Buku Menu',
    icon: UtensilsCrossed,
    pinX: 320,
    pinY: 162,
    pathProgress: 0.36,
  },
  {
    num: '03',
    shortLabel: 'Bayar Kasir',
    kicker: 'TITIK 03 / DEPAN BOOTH',
    title: 'Pesan Langsung & Bayar di Kasir',
    desc: 'Dapat harga asli lapak tanpa biaya tambahan aplikasi. Kalau jajan bareng teman, tinggal lihat hitungan patungan dari nampanmu.',
    footnote: 'Split Bill hanya keterangan patungan • Bayar langsung di kasir',
    icon: Users,
    pinX: 102,
    pinY: 274,
    pathProgress: 0.69,
  },
  {
    num: '04',
    shortLabel: 'Masak Fresh',
    kicker: 'TITIK 04 / DARI PAN',
    title: 'Dimasak Dadakan, Disantap Hangat',
    desc: 'Semua pesanan langsung dipanggang panas di pan begitu kamu pesan, jadi takoyaki dan kejunya tetap lumer.',
    footnote: 'Waktu masak sekitar 5–12 menit tergantung antrean booth',
    icon: Flame,
    pinX: 326,
    pinY: 374,
    pathProgress: 1,
  },
];

const PREORDER_STEPS = [
  {
    num: '01',
    kicker: 'SUSUN NAMPAN',
    title: 'Rakit Pesanan Rombongan & Mix Saus',
    desc: 'Cocok kalau beli banyak dengan variasi beda-beda. Atur isian, saus, dan patungan 1–5 orang, lalu salin ke grup teman bila perlu.',
    footnote: 'Bisa bebas mix isian & saus secara visual',
    icon: UtensilsCrossed,
  },
  {
    num: '02',
    kicker: 'PILIH CABANG',
    title: 'Tentukan Outlet & Ambil / Delivery',
    desc: 'Pilih salah satu dari 5 cabang resmi Bandung untuk ambil langsung di booth atau delivery khusus area sekitar cabang.',
    footnote: 'Ongkir delivery dikonfirmasi penjual lewat WhatsApp',
    icon: Truck,
  },
  {
    num: '03',
    kicker: 'KIRIM FORMAT WA',
    title: 'Kirim Daftar Rapi Lewat WhatsApp',
    desc: 'Format pesanan, kode #KTK, cabang, dan estimasi harga asli lapak langsung rapi tanpa ketik ulang satu per satu.',
    footnote: 'Harga asli lapak • Tanpa mark-up aplikasi ojol',
    icon: MessageCircle,
  },
  {
    num: '04',
    kicker: 'KONFIRMASI PENJUAL',
    title: 'Tunggu Konfirmasi & Ambil Hangat',
    desc: 'Pesanan mulai dimasak setelah dibalas penjual di WhatsApp. Pembayaran tetap dilakukan di kasir atau saat pesanan diterima.',
    footnote: 'Tidak ada pembayaran online di website',
    icon: CheckCircle2,
  },
];

/* ============================================================================
   MODE 1 VIGNETTES: TACTILE PAPER & INK STREET-FOOD STORYBOARD
   ============================================================================ */
const WalkinStoryboard: React.FC<{ stepIdx: number }> = ({ stepIdx }) => {
  if (stepIdx === 0) {
    return (
      <div className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-[#161412] bg-[#EFE5D2] px-4">
        {/* Authentic drafted paper map grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(90,57,33,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(90,57,33,0.16) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2">
          {[
            { name: 'Gading Tutuka', hrs: '11–21.30', type: 'BOOTH' },
            { name: 'Gading Junti Asri', hrs: '10–21', type: 'BOOTH' },
            { name: 'Miko Mall', hrs: '10.15–20.30', type: 'MALL' },
            { name: 'Podomoro', hrs: '11–21', type: 'BOOTH' },
            { name: 'Festival Citylink', hrs: '11–20.30', type: 'MALL' },
          ].map((b, i) => (
            <motion.div
              key={b.name}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-1.5 rounded-xl border-2 border-[#161412] bg-[#FFFDF9] px-2.5 py-1.5 shadow-[3px_3px_0px_#161412]"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C92A2A]" />
              <div className="text-left">
                <p className="text-[10px] font-extrabold text-[#161412]">{b.name}</p>
                <p className="font-mono-receipt text-[8.5px] font-bold text-[#4A2218]/70">
                  {b.type} • {b.hrs}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (stepIdx === 1) {
    return (
      <div className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-[#161412] bg-[#EFE5D2] px-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 24, ease: 'linear' }}
          className="absolute h-36 w-36 rounded-full border-2 border-dashed border-[#5A3921]/30"
        />
        <img
          src="/images/takoyaki.jpg"
          alt="Racikan Takoyaki"
          className="relative z-10 h-24 w-24 rounded-full border-[3px] border-[#161412] object-cover shadow-[4px_4px_0px_#161412]"
        />
        {['Gurita', 'Keju', 'Mayo', 'Pedas'].map((chip, i) => {
          const pos = ['top-4 left-6', 'top-4 right-6', 'bottom-4 left-8', 'bottom-4 right-8'][i];
          return (
            <motion.span
              key={chip}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.08 }}
              className={`absolute ${pos} rounded-lg border-2 border-[#161412] bg-[#FFFDF9] px-2.5 py-1 font-mono-receipt text-[10px] font-extrabold text-[#161412] shadow-[2px_2px_0px_#C92A2A]`}
            >
              + {chip}
            </motion.span>
          );
        })}
      </div>
    );
  }

  if (stepIdx === 2) {
    return (
      <div className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-[#161412] bg-[#EFE5D2] px-4">
        <motion.div
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-full max-w-[285px] -rotate-1 rounded-xl border-2 border-[#161412] bg-[#FFFDF9] p-3.5 text-[#161412] shadow-[5px_5px_0px_#161412]"
        >
          <div className="flex items-center justify-between border-b-2 border-dashed border-[#161412]/20 pb-2">
            <span className="flex items-center gap-1.5 font-mono-receipt text-[10px] font-extrabold text-[#161412]">
              <Receipt className="h-3.5 w-3.5 text-[#C92A2A]" />
              CATATAN PATUNGAN
            </span>
            <span className="rounded bg-[#EAA221] px-2 py-0.5 font-mono-receipt text-[9px] font-extrabold text-[#161412]">
              3 ORANG
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between font-mono-receipt text-xs font-extrabold">
            <span className="text-[#161412]/70">Estimasi / orang</span>
            <span className="text-base text-[#C92A2A]">Rp 18.500</span>
          </div>
          <motion.div
            initial={{ scale: 1.35, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.25, type: 'spring', stiffness: 260, damping: 18 }}
            className="mt-2.5 rounded-md border-2 border-[#C92A2A] py-1 text-center font-mono-receipt text-[10px] font-black tracking-wider text-[#C92A2A] uppercase"
          >
            BAYAR DI KASIR • HARGA LAPAK
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative flex h-48 w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-[#161412] bg-[#1C1613] px-4 text-[#FFFDF9]">
      <div className="mb-1.5 flex items-end gap-4">
        {[0, 1, 2].map((s) => (
          <motion.span
            key={s}
            animate={{ y: [6, -14], opacity: [0, 0.8, 0] }}
            transition={{ repeat: Infinity, duration: 1.9, delay: s * 0.45, ease: 'easeOut' }}
            className="h-6 w-1 rounded-full bg-[#F7BE38]"
          />
        ))}
      </div>
      <div className="flex items-center gap-3">
        {['/images/takoyaki.jpg', '/images/okonomiyaki.jpg', '/images/bungeoppang.jpg'].map(
          (src, i) => (
            <img
              key={src}
              src={src}
              alt="Menu hangat Khantako"
              className={`rounded-full border-2 border-[#FFFDF9] object-cover shadow-md ${
                i === 1 ? 'h-18 w-18 ring-2 ring-[#EAA221]' : 'h-14 w-14'
              }`}
            />
          )
        )}
      </div>
      <span className="mt-3 font-mono-receipt text-[10px] font-extrabold tracking-[0.2em] text-[#F7BE38] uppercase">
        FRESH FROM THE PAN • 5–12 MENIT
      </span>
    </div>
  );
};

/* ============================================================================
   MODE 2 VISUAL: TACTILE KITCHEN ORDER CARD & AUTHENTIC WA PHONE PREVIEW
   (100% INSIDE KHANTAKO BRAND PALETTE — ZERO NEON AI GLOW!)
   ============================================================================ */
const PreorderSlipPreview: React.FC<{ stepIdx: number }> = ({ stepIdx }) => {
  return (
    <div className="mx-auto w-full max-w-[320px]">
      {/* Authentic Matte Charcoal Handheld Frame (Clean Editorial — No Neon Blobs) */}
      <div className="overflow-hidden rounded-[34px] border-[4px] border-[#161412] bg-[#241F1B] p-2.5 shadow-[10px_10px_0px_#0D0B0A]">
        <div className="flex items-center justify-between px-4 pt-1 pb-2 font-mono-receipt text-[10px] font-bold text-[#E9DEC9]/70">
          <span>16:30 WIB</span>
          <span className="h-3.5 w-16 rounded-full bg-[#161412]" />
          <span>4G</span>
        </div>

        <div className="relative h-[340px] overflow-hidden rounded-[24px] border border-[#161412] bg-[#F6EFE2] p-3.5 text-[#161412]">
          <AnimatePresence mode="wait">
            {stepIdx === 0 && (
              <motion.div
                key="po-0"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="flex h-full flex-col justify-between"
              >
                <div className="flex items-center justify-between border-b border-dashed border-[#161412]/20 pb-2">
                  <span className="font-mono-receipt text-[10px] font-extrabold text-[#C92A2A]">
                    NAMPAN ROMBONGAN
                  </span>
                  <span className="rounded bg-[#161412] px-2 py-0.5 font-mono-receipt text-[9px] font-bold text-[#F7BE38]">
                    3 MENU
                  </span>
                </div>

                <div className="relative mx-auto flex h-34 w-34 items-center justify-center rounded-full border-4 border-[#5A3921] bg-[#4A2C16] shadow-inner">
                  {['/images/takoyaki.jpg', '/images/topokki.jpg', '/images/dimsum.jpg'].map(
                    (src, i) => {
                      const pos = [
                        { x: -24, y: -14 },
                        { x: 24, y: -12 },
                        { x: 0, y: 22 },
                      ][i];
                      return (
                        <motion.img
                          key={src}
                          src={src}
                          alt="Item"
                          initial={{ scale: 0, x: 0, y: -24 }}
                          animate={{ scale: 1, x: pos.x, y: pos.y }}
                          transition={{ delay: i * 0.14, type: 'spring', stiffness: 210, damping: 16 }}
                          className="absolute h-12 w-12 rounded-full border-2 border-[#FFFDF9] object-cover shadow"
                        />
                      );
                    }
                  )}
                </div>

                <div className="rounded-xl border border-[#161412]/15 bg-[#FFFDF9] p-3">
                  <div className="flex justify-between text-xs font-extrabold">
                    <span>Estimasi Total</span>
                    <span className="font-mono-receipt text-[#C92A2A]">Rp 65.000</span>
                  </div>
                  <p className="mt-1 font-mono-receipt text-[10px] font-bold text-[#4A2218]/75">
                    Patungan 3 org: Rp 21.700/org [Kasir]
                  </p>
                </div>
              </motion.div>
            )}

            {stepIdx === 1 && (
              <motion.div
                key="po-1"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="flex h-full flex-col justify-between"
              >
                <div className="border-b border-dashed border-[#161412]/20 pb-2">
                  <p className="font-mono-receipt text-[10px] font-extrabold text-[#C92A2A]">
                    DIREKTORI WA CABANG
                  </p>
                  <p className="text-xs font-extrabold">Pilih Outlet Tujuan</p>
                </div>

                <div className="space-y-1.5">
                  {[
                    { name: 'Gading Tutuka', wa: '0878-2105-3997', active: true },
                    { name: 'Gading Junti Asri', wa: '0878-2105-3997', active: false },
                    { name: 'Miko Mall', wa: '0878-2105-3997', active: false },
                    { name: 'Podomoro', wa: '0878-2105-3997', active: false },
                    { name: 'Festival Citylink', wa: '0878-2105-3997', active: false },
                  ].map((b) => (
                    <div
                      key={b.name}
                      className={`flex items-center justify-between rounded-xl border-2 px-2.5 py-1.5 text-[10px] ${
                        b.active
                          ? 'border-[#161412] bg-[#EAA221] font-extrabold text-[#161412] shadow-[2px_2px_0px_#161412]'
                          : 'border-[#161412]/12 bg-[#FFFDF9] text-[#161412]/70'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Phone className="h-3 w-3" />
                        {b.name}
                      </span>
                      <span className="font-mono-receipt text-[9px] font-bold">{b.wa}</span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="flex items-center justify-center gap-1 rounded-xl bg-[#161412] py-2 text-[10px] font-extrabold text-[#F7BE38]">
                    <Store className="h-3 w-3" /> Ambil Booth
                  </div>
                  <div className="flex items-center justify-center gap-1 rounded-xl border border-[#161412]/20 bg-[#FFFDF9] py-2 text-[10px] font-bold text-[#161412]">
                    <Truck className="h-3 w-3" /> Delivery
                  </div>
                </div>
              </motion.div>
            )}

            {stepIdx === 2 && (
              <motion.div
                key="po-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="flex h-full flex-col justify-between"
              >
                <div className="flex items-center gap-2.5 rounded-xl bg-[#075E54] px-3 py-2 text-white">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFFDF9] font-display text-[11px] text-[#C92A2A]">
                    KTK
                  </div>
                  <div>
                    <p className="text-[11px] font-extrabold">KHANTAKO Gading Tutuka</p>
                    <p className="text-[9px] text-white/80">0878-2105-3997</p>
                  </div>
                </div>

                <div className="ml-4 rounded-2xl rounded-br-xs border border-[#161412]/10 bg-[#DCF8C6] p-3 text-left text-[10px] leading-relaxed text-[#161412] shadow-xs">
                  <p className="font-mono-receipt font-extrabold text-[#075E54]">
                    *Kode Pesanan: #KTK-482*
                  </p>
                  <p className="mt-1">
                    1. Takoyaki Isi 10 (Mix Keju+Beef) ×2
                    <br />
                    2. Dimsum 4 Pcs + Chilli Oil ×1
                  </p>
                  <p className="mt-1.5 border-t border-[#161412]/15 pt-1 font-mono-receipt font-bold">
                    Total: Rp 65.000 [Bayar di kasir]
                  </p>
                  <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-sky-700">
                    <span>16:30</span>
                    <CheckCheck className="h-3.5 w-3.5" />
                  </div>
                </div>

                <p className="text-center font-mono-receipt text-[9px] font-bold text-[#4A2218]/75">
                  Rapi otomatis • Tanpa salah catat
                </p>
              </motion.div>
            )}

            {stepIdx === 3 && (
              <motion.div
                key="po-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="flex h-full flex-col justify-between"
              >
                <div className="flex items-center gap-2.5 rounded-xl bg-[#075E54] px-3 py-2 text-white">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFFDF9] font-display text-[11px] text-[#C92A2A]">
                    KTK
                  </div>
                  <div>
                    <p className="text-[11px] font-extrabold">KHANTAKO Gading Tutuka</p>
                    <p className="text-[9px] text-white/80">Online</p>
                  </div>
                </div>

                <div className="mr-4 rounded-2xl rounded-bl-xs border border-[#161412]/12 bg-[#FFFDF9] p-3 text-left text-[11px] leading-relaxed text-[#161412] shadow-xs">
                  <p className="font-bold text-[#C92A2A]">Penjual Khantako:</p>
                  <p className="mt-1">
                    Siap kak, pesanan <strong>#KTK-482</strong> sudah kami terima dan langsung
                    dimasak hangat ya.
                  </p>
                </div>

                <div className="rounded-xl border-2 border-[#161412] bg-[#FFFDF9] p-2.5 text-center">
                  <p className="font-mono-receipt text-[10px] font-extrabold text-[#059669]">
                    ✓ DIKONFIRMASI PENJUAL
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#161412]/70">
                    Ambil hangat di booth • Bayar langsung di kasir
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mx-auto mt-2.5 h-1 w-20 rounded-full bg-white/25" />
      </div>
    </div>
  );
};

export const OrderFlowSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<FlowTab>('walkin');
  const [activeStep, setActiveStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  const stepCount = activeTab === 'walkin' ? WALKIN_STEPS.length : PREORDER_STEPS.length;

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % stepCount);
    }, 4500);
    return () => clearInterval(timer);
  }, [autoPlay, activeTab, stepCount]);

  const switchTab = (tab: FlowTab) => {
    setActiveTab(tab);
    setActiveStep(0);
  };

  const currentWalkin = WALKIN_STEPS[activeStep] ?? WALKIN_STEPS[0];

  return (
    <section
      id="alur-pesan"
      className="relative overflow-hidden bg-[#161412] pt-24 pb-24 text-[#FFFDF9] sm:pt-28 sm:pb-28"
    >
      {/* Crisp Sculpted Wave Divider from GallerySection (#FFFDF9) — ZERO muddy gray smudge! */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-0 right-0 left-0 z-10 h-10 w-full sm:h-14"
      >
        <path
          d="M0,0 L1440,0 L1440,26 C1120,76 320,76 0,26 Z"
          fill="#FFFDF9"
        />
        <path
          d="M0,26 C320,76 1120,76 1440,26"
          fill="none"
          stroke="#EAA221"
          strokeWidth="2.5"
        />
      </svg>
      {/* Subtle vintage grid texture — clean editorial, zero neon blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'radial-gradient(#F7BE38 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Header */}
        <div className="flex flex-col items-center text-center">
          <span className="font-mono-receipt text-[11px] font-bold tracking-[0.28em] text-[#F7BE38] uppercase">
            PANDUAN JAJAN • DUA CARA PESAN
          </span>
          <h2 className="font-display mt-3 text-4xl leading-[0.95] tracking-wide uppercase sm:text-6xl">
            MAU DATANG LANGSUNG <span className="text-[#EAA221]">ATAU PESAN DARI RUMAH?</span>
          </h2>
          <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-[#E9DEC9]/80">
            Cek langkah cepatnya biar sampai booth nggak perlu antre lama.
          </p>

          {/* Crisp Tactile Tab Switcher */}
          <div className="mt-7 inline-flex rounded-full border-2 border-[#E9DEC9]/20 bg-[#241F1B] p-1.5">
            {(
              [
                { id: 'walkin', label: 'Datang ke Booth', icon: Store },
                { id: 'preorder', label: 'Pre-Order / Delivery WA', icon: MessageCircle },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className={`relative flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold tracking-wide transition-colors sm:px-6 ${
                    isActive ? 'text-[#161412]' : 'text-[#E9DEC9]/80 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="orderFlowSwitch"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className={`absolute inset-0 rounded-full ${
                        tab.id === 'walkin' ? 'bg-[#F6EFE2]' : 'bg-[#EAA221]'
                      }`}
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'walkin' ? (
            /* ================================================================ */
            /* MODE 1: PRINTED VINTAGE FOLDED STREET-MAP POSTER (WARM PAPER!)   */
            /* ================================================================ */
            <motion.div
              key="walkin-paper"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35 }}
              onMouseEnter={() => setAutoPlay(false)}
              onMouseLeave={() => setAutoPlay(true)}
              className="mt-10 grid grid-cols-1 items-center gap-8 rounded-[28px] border-2 border-[#161412] bg-[#F6EFE2] p-5 text-[#161412] shadow-[10px_10px_0px_#C92A2A] sm:p-8 lg:grid-cols-12"
            >
              {/* LEFT: INK-DRAWN WINDING STREET MAP ON WARM LINEN */}
              <div className="relative lg:col-span-6">
                <div className="mb-3 flex items-center justify-between border-b-2 border-[#161412]/15 pb-2.5">
                  <span className="font-mono-receipt text-[10px] font-extrabold tracking-[0.22em] text-[#C92A2A] uppercase">
                    PETA KUNJUNGAN BOOTH • JAWA BARAT
                  </span>
                  <button
                    type="button"
                    onClick={() => setAutoPlay((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#161412]/25 bg-[#FFFDF9] px-2.5 py-1 font-mono-receipt text-[10px] font-bold text-[#161412] hover:bg-[#EAA221]"
                  >
                    {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    {autoPlay ? 'AUTO' : 'JEDA'}
                  </button>
                </div>

                <div className="relative mx-auto aspect-[420/440] w-full max-w-[430px] rounded-2xl border-2 border-[#161412] bg-[#EFE5D2] p-2">
                  {/* Subtle vintage stamp in corner */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 right-3 rotate-6 rounded border-2 border-[#C92A2A]/45 px-2 py-0.5 font-mono-receipt text-[9px] font-black tracking-widest text-[#C92A2A]/60"
                  >
                    KHANTAKO 印
                  </div>

                  <svg
                    viewBox="0 0 420 440"
                    className="h-full w-full overflow-visible"
                    aria-hidden="true"
                  >
                    <path
                      d="M 90 68 C 240 68, 330 90, 320 162 C 310 234, 96 205, 102 274 C 108 345, 235 374, 326 374"
                      fill="none"
                      stroke="#D8C7AB"
                      strokeWidth="18"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 90 68 C 240 68, 330 90, 320 162 C 310 234, 96 205, 102 274 C 108 345, 235 374, 326 374"
                      fill="none"
                      stroke="#5A3921"
                      strokeOpacity="0.35"
                      strokeWidth="2"
                      strokeDasharray="6 8"
                      strokeLinecap="round"
                    />
                    <motion.path
                      d="M 90 68 C 240 68, 330 90, 320 162 C 310 234, 96 205, 102 274 C 108 345, 235 374, 326 374"
                      fill="none"
                      stroke="#C92A2A"
                      strokeWidth="6"
                      strokeLinecap="round"
                      initial={false}
                      animate={{ pathLength: currentWalkin.pathProgress }}
                      transition={{ type: 'spring', stiffness: 75, damping: 18 }}
                    />
                  </svg>

                  {WALKIN_STEPS.map((s, idx) => {
                    const Icon = s.icon;
                    const isActive = idx === activeStep;
                    const isPassed = idx < activeStep;
                    const leftPct = (s.pinX / 420) * 100;
                    const topPct = (s.pinY / 440) * 100;

                    return (
                      <button
                        key={s.num}
                        type="button"
                        onClick={() => setActiveStep(idx)}
                        style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                        className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                      >
                        <motion.div
                          animate={{ scale: isActive ? 1.15 : 1 }}
                          whileHover={{ scale: 1.12 }}
                          className={`relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#161412] transition-colors sm:h-15 sm:w-15 ${
                            isActive
                              ? 'bg-[#C92A2A] text-[#FFFDF9] shadow-[4px_4px_0px_#161412]'
                              : isPassed
                                ? 'bg-[#EAA221] text-[#161412] shadow-[2px_2px_0px_#161412]'
                                : 'bg-[#FFFDF9] text-[#161412]/75 hover:bg-[#EAA221]/40'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                          <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#161412] bg-[#FFFDF9] font-mono-receipt text-[9px] font-black text-[#161412]">
                            {s.num}
                          </span>
                        </motion.div>

                        <span
                          className={`mt-1.5 inline-block whitespace-nowrap rounded-md border border-[#161412] px-2 py-0.5 text-[10px] font-extrabold transition ${
                            isActive
                              ? 'bg-[#161412] text-[#F7BE38]'
                              : 'bg-[#FFFDF9] text-[#161412]'
                          }`}
                        >
                          {s.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT: STORYBOARD DETAIL SHEET */}
              <div className="flex flex-col justify-between lg:col-span-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`walkin-${activeStep}`}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.28 }}
                    className="space-y-5"
                  >
                    <WalkinStoryboard stepIdx={activeStep} />

                    <div>
                      <span className="font-mono-receipt text-[11px] font-extrabold tracking-[0.2em] text-[#C92A2A] uppercase">
                        {currentWalkin.kicker}
                      </span>
                      <h3 className="font-display mt-1.5 text-3xl leading-tight text-[#161412] uppercase sm:text-4xl">
                        {currentWalkin.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#161412]/80">
                        {currentWalkin.desc}
                      </p>
                      <div className="mt-4 inline-block rounded-lg border-2 border-[#161412] bg-[#FFFDF9] px-3.5 py-2 font-mono-receipt text-[11px] font-bold text-[#161412] shadow-[3px_3px_0px_#EAA221]">
                        {currentWalkin.footnote}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-[#161412]/20 pt-5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveStep((p) => (p - 1 + WALKIN_STEPS.length) % WALKIN_STEPS.length)
                      }
                      aria-label="Langkah sebelumnya"
                      className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#161412] bg-[#FFFDF9] text-[#161412] transition hover:bg-[#161412] hover:text-[#F7BE38]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveStep((p) => (p + 1) % WALKIN_STEPS.length)}
                      aria-label="Langkah berikutnya"
                      className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#161412] bg-[#FFFDF9] text-[#161412] transition hover:bg-[#161412] hover:text-[#F7BE38]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <span className="ml-1 font-mono-receipt text-xs font-extrabold text-[#161412]/65">
                      {activeStep + 1} / {WALKIN_STEPS.length}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href="#rakit-jajan"
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#161412] bg-[#EAA221] px-5 py-2.5 text-xs font-extrabold tracking-wider text-[#161412] uppercase shadow-[3px_3px_0px_#161412] transition hover:translate-y-[-1px]"
                    >
                      Rakit Nampan
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href="#lokasi"
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#161412] bg-[#FFFDF9] px-4 py-2.5 text-xs font-extrabold text-[#161412] uppercase transition hover:bg-[#161412] hover:text-white"
                    >
                      Peta Cabang
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* ================================================================ */
            /* MODE 2: DARK ESPRESSO DISPATCH BOARD + HANDHELD ORDER PREVIEW    */
            /* (COMPLETELY CONTRASTING VISUAL FROM WARM-PAPER MODE 1!)          */
            /* ================================================================ */
            <motion.div
              key="preorder-board"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35 }}
              onMouseEnter={() => setAutoPlay(false)}
              onMouseLeave={() => setAutoPlay(true)}
              className="mt-10 grid grid-cols-1 items-center gap-8 rounded-[28px] border-2 border-[#EAA221]/40 bg-[#1F1A17] p-5 text-[#FFFDF9] shadow-[10px_10px_0px_#EAA221] sm:p-8 lg:grid-cols-12"
            >
              {/* LEFT: HANDHELD LIVE ORDER SCREEN */}
              <div className="flex flex-col items-center lg:col-span-5">
                <div className="mb-3 flex w-full max-w-[320px] items-center justify-between">
                  <span className="font-mono-receipt text-[10px] font-extrabold tracking-[0.2em] text-[#F7BE38] uppercase">
                    SIMULASI LAYAR PESANAN
                  </span>
                  <button
                    type="button"
                    onClick={() => setAutoPlay((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#161412] px-2.5 py-1 font-mono-receipt text-[10px] font-bold text-[#E9DEC9] hover:border-[#EAA221]"
                  >
                    {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    {autoPlay ? 'AUTO' : 'JEDA'}
                  </button>
                </div>

                <PreorderSlipPreview stepIdx={activeStep} />
              </div>

              {/* RIGHT: NUMBERED EDITORIAL INDEX ACCORDION */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <div className="mb-5 border-b border-white/15 pb-4">
                  <span className="font-mono-receipt text-[10px] font-extrabold tracking-[0.22em] text-[#F7BE38] uppercase">
                    PRE-ORDER &amp; DELIVERY WHATSAPP
                  </span>
                  <h3 className="font-display mt-1 text-3xl tracking-wide text-[#FFFDF9] uppercase">
                    PESAN DARI RUMAH, DATANG TINGGAL AMBIL
                  </h3>
                </div>

                <div className="divide-y divide-white/12 border-y border-white/12">
                  {PREORDER_STEPS.map((step, idx) => {
                    const isActive = idx === activeStep;
                    return (
                      <button
                        key={step.num}
                        type="button"
                        onClick={() => setActiveStep(idx)}
                        className={`relative block w-full py-4 text-left transition ${
                          isActive ? 'bg-white/[0.04] px-4' : 'px-2 hover:bg-white/[0.02]'
                        }`}
                      >
                        <div className="flex items-baseline gap-4">
                          <span
                            className={`font-display text-2xl leading-none ${
                              isActive ? 'text-[#EAA221]' : 'text-white/25'
                            }`}
                          >
                            {step.num}
                          </span>
                          <div className="min-w-0 flex-1">
                            <span className="font-mono-receipt text-[10px] font-bold tracking-[0.2em] text-[#E9DEC9]/55 uppercase">
                              {step.kicker}
                            </span>
                            <h4
                              className={`mt-0.5 text-base font-extrabold ${
                                isActive ? 'text-[#FFFDF9]' : 'text-[#E9DEC9]/80'
                              }`}
                            >
                              {step.title}
                            </h4>

                            <AnimatePresence initial={false}>
                              {isActive && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.26 }}
                                  className="overflow-hidden"
                                >
                                  <p className="mt-2 text-xs leading-relaxed text-[#E9DEC9]/85 sm:text-[13px]">
                                    {step.desc}
                                  </p>
                                  <p className="mt-2 font-mono-receipt text-[10px] font-bold text-[#F7BE38]">
                                    → {step.footnote}
                                  </p>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>

                        {isActive && autoPlay && (
                          <motion.div
                            key={`po-bar-${activeStep}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 4.5, ease: 'linear' }}
                            className="absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-[#EAA221]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono-receipt text-[11px] text-[#E9DEC9]/65">
                    Klik nomor langkah untuk ganti tampilan di layar HP
                  </span>
                  <a
                    href="#rakit-jajan"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#161412] bg-[#EAA221] px-6 py-2.5 text-xs font-extrabold tracking-wider text-[#161412] uppercase shadow-[3px_3px_0px_#0D0B0A] transition hover:bg-[#F7BE38]"
                  >
                    Mulai Rakit Pesanan
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
