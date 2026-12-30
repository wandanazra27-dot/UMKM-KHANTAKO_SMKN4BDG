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
import { ScrollReveal } from './ScrollReveal';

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
    shortLabel: 'Lokasi',
    kicker: '01 • CEK CABANG',
    title: 'Pilih Cabang & Jam Buka',
    desc: 'Cek 5 cabang Bandung & rute peta sebelum jalan.',
    footnote: '5 Outlet • Buka 10.00–21.30 WIB',
    icon: MapPin,
    pinX: 90,
    pinY: 68,
    pathProgress: 0.04,
  },
  {
    num: '02',
    shortLabel: 'Menu',
    kicker: '02 • PILIH MENU',
    title: 'Tentukan Isian & Saus',
    desc: 'Pilih mix menu dari web biar di booth nggak lama.',
    footnote: 'Bebas mix isian & saus',
    icon: UtensilsCrossed,
    pinX: 320,
    pinY: 162,
    pathProgress: 0.36,
  },
  {
    num: '03',
    shortLabel: 'Kasir',
    kicker: '03 • BAYAR DI KASIR',
    title: 'Pesan & Bayar Langsung',
    desc: 'Harga asli lapak. Patungan otomatis di nampan.',
    footnote: 'Bayar langsung di kasir',
    icon: Users,
    pinX: 102,
    pinY: 274,
    pathProgress: 0.69,
  },
  {
    num: '04',
    shortLabel: 'Pan',
    kicker: '04 • MASAK DADAKAN',
    title: 'Disantap Selagi Hangat',
    desc: 'Dipanggang fresh saat pesan (±5–12 menit).',
    footnote: 'Fresh dari pan panas',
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
    title: 'Rakit Menu & Mix Saus',
    desc: 'Atur isian, saus, dan patungan 1–5 orang.',
    footnote: 'Bebas mix visual',
    icon: UtensilsCrossed,
  },
  {
    num: '02',
    kicker: 'PILIH CABANG',
    title: 'Pilih Outlet & Ambil / Antar',
    desc: 'Ambil di booth atau delivery area sekitar.',
    footnote: 'Ongkir via WA',
    icon: Truck,
  },
  {
    num: '03',
    kicker: 'KIRIM WA',
    title: 'Kirim Format Rapi ke WA',
    desc: 'Kode #KTK & estimasi harga langsung siap kirim.',
    footnote: 'Harga asli lapak',
    icon: MessageCircle,
  },
  {
    num: '04',
    kicker: 'KONFIRMASI',
    title: 'Tunggu Balas & Ambil Hangat',
    desc: 'Dimasak setelah dibalas. Bayar di kasir/tempat.',
    footnote: 'Tanpa bayar online',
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
                    <span className="font-mono-receipt text-[#C92A2A]">Rp 60.000</span>
                  </div>
                  <p className="mt-1 font-mono-receipt text-[10px] font-bold text-[#4A2218]/75">
                    Patungan 3 org: Rp 20.000/org [Kasir]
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

                <div className="flex items-center justify-center gap-1.5 rounded-xl border border-[#161412]/20 bg-[#FFFDF9] px-3 py-2 text-[10px] font-extrabold text-[#161412]">
                  <Store className="h-3 w-3 text-[#C92A2A]" />
                  <span>Ambil Booth</span>
                  <span className="font-mono-receipt text-[#161412]/40">/</span>
                  <Truck className="h-3 w-3 text-[#C92A2A]" />
                  <span>Delivery</span>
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
                className="flex h-full flex-col justify-between gap-1.5"
              >
                <div className="flex shrink-0 items-center gap-2 rounded-xl bg-[#075E54] px-2.5 py-1.5 text-white">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFFDF9] font-display text-[10px] text-[#C92A2A]">
                    KTK
                  </div>
                  <div>
                    <p className="text-[10.5px] leading-tight font-extrabold">
                      KHANTAKO Gading Tutuka
                    </p>
                    <p className="text-[8.5px] text-white/80">0878-2105-3997</p>
                  </div>
                </div>

                <div className="menu-scroll ml-2 flex-1 overflow-y-auto rounded-2xl rounded-br-xs border border-[#161412]/10 bg-[#DCF8C6] px-2.5 py-2 text-left text-[8px] leading-[1.35] text-[#161412] shadow-xs">
                  <p>
                    Halo <strong>KHANTAKO</strong>! Saya mau pesan lewat website:
                  </p>
                  <p className="font-mono-receipt font-extrabold text-[#075E54]">
                    Kode Pesanan: #KTK-482
                  </p>

                  <div className="mt-1 space-y-0.5 text-[#161412]/85">
                    <p>Cabang: Khantako Gading Tutuka (Soreang)</p>
                    <p>Nama: Nasywa</p>
                    <p>Pengambilan: Ambil di Booth (15–20 menit lagi)</p>
                  </div>

                  <p className="mt-1.5 font-extrabold">Daftar Pesanan (Harga Asli Lapak):</p>
                  <div className="mt-0.5 space-y-1">
                    <div>
                      <p className="font-semibold">
                        1. [Pesanan #1] Takoyaki (Isi 10) ×2 = Rp 40.000
                      </p>
                      <p className="pl-2.5 italic text-[#161412]/75">
                        Isian: 5× Keju, 5× Beef
                      </p>
                      <p className="pl-2.5 italic text-[#161412]/75">
                        Saus: Saus Takoyaki, Mayonnaise
                      </p>
                      <p className="pl-2.5 italic text-[#161412]/75">
                        Topping: Katsuobushi
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold">
                        2. [Pesanan #2] Dimsum (Dimsum Mix 4 Pcs) ×1 = Rp 20.000
                      </p>
                      <p className="pl-2.5 italic text-[#161412]/75">
                        Isian: 2× Siomay Ayam, 2× Kulit Tahu
                      </p>
                      <p className="pl-2.5 italic text-[#161412]/75">
                        Saus: Chilli Oil, Saus Dimsum
                      </p>
                    </div>
                  </div>

                  <div className="mt-1.5 border-t border-[#161412]/15 pt-1 font-mono-receipt">
                    <p>Subtotal: Rp 60.000</p>
                    <p className="font-extrabold">
                      Total Estimasi: Rp 60.000 [Bayar di kasir]
                    </p>
                  </div>

                  <p className="mt-1 text-[7.5px] text-[#161412]/80">
                    Mohon konfirmasi ketersediaan &amp; estimasi siapnya ya. Terima kasih!
                  </p>

                  <div className="mt-0.5 flex items-center justify-end gap-1 text-[8px] text-sky-700">
                    <span>16:30</span>
                    <CheckCheck className="h-3 w-3" />
                  </div>
                </div>

                <p className="shrink-0 text-center font-mono-receipt text-[8.5px] font-bold text-[#4A2218]/75">
                  Format sama persis seperti Struk Rakit Nampan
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
  const [mobileShowMap, setMobileShowMap] = useState(false);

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
    setMobileShowMap(false);
  };

  const currentWalkin = WALKIN_STEPS[activeStep] ?? WALKIN_STEPS[0];

  return (
    <section
      id="alur-pesan"
      className="relative overflow-hidden bg-[#161412] pt-12 pb-12 text-[#FFFDF9] sm:pt-18 sm:pb-18 lg:pt-24 lg:pb-24"
    >
      {/* Warm top ambient glow softening the light-to-dark bridge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-44 bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(234,162,33,0.10),transparent_72%)]"
      />

      {/* Feathered vintage dot-grid texture — fades smoothly at top & bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'radial-gradient(#F7BE38 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage:
            'linear-gradient(180deg, transparent 0%, black 16%, black 84%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, black 16%, black 84%, transparent 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Header */}
        <ScrollReveal direction="up" distance={46} className="flex flex-col items-center text-center">
          <span className="font-mono-receipt text-[9.5px] font-bold tracking-[0.22em] text-[#F7BE38] uppercase sm:text-[11px] sm:tracking-[0.28em]">
            ALUR PESAN MUDAH
          </span>
          <h2 className="font-display mt-1.5 text-[21px] leading-[1.05] tracking-wide uppercase sm:mt-2.5 sm:text-[2.15rem] md:text-[2.6rem] xl:mt-3 xl:text-6xl">
            CARA PESAN DI <span className="text-[#EAA221]">KHANTAKO</span>
          </h2>

          {/* Crisp Tactile Tab Switcher */}
          <div className="mt-3.5 inline-flex max-w-full rounded-full border-2 border-[#E9DEC9]/20 bg-[#241F1B] p-1 sm:mt-7 sm:p-1.5">
            {(
              [
                { id: 'walkin', label: 'Datang ke Booth', icon: Store },
                { id: 'preorder', label: 'Pre-Order / WA', icon: MessageCircle },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-extrabold tracking-wide whitespace-nowrap transition-colors sm:gap-2 sm:px-6 sm:py-2.5 sm:text-xs ${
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
        </ScrollReveal>

        <ScrollReveal direction="rise" delay={0.12}>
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
              className="mt-4 grid grid-cols-1 items-center gap-3 rounded-[20px] border-2 border-[#161412] bg-[#F6EFE2] p-3 text-[#161412] shadow-[5px_5px_0px_#C92A2A] sm:mt-10 sm:gap-8 sm:rounded-[28px] sm:p-8 sm:shadow-[10px_10px_0px_#C92A2A] lg:grid-cols-12"
            >
              {/* MOBILE HORIZONTAL STEP RAIL + MAP TOGGLE (< lg): Zero vertical map+card stack! */}
              <div className="lg:col-span-6">
                <div className="mb-2.5 flex items-center justify-between gap-2 lg:hidden">
                  <div
                    style={{
                      maskImage:
                        'linear-gradient(to right, black 0%, black 86%, transparent 100%)',
                      WebkitMaskImage:
                        'linear-gradient(to right, black 0%, black 86%, transparent 100%)',
                    }}
                    className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto pr-4"
                  >
                    {WALKIN_STEPS.map((s, idx) => (
                      <button
                        key={s.num}
                        type="button"
                        onClick={() => {
                          setActiveStep(idx);
                          setMobileShowMap(false);
                        }}
                        className={`shrink-0 rounded-full border-2 border-[#161412] px-2.5 py-1 font-mono-receipt text-[10px] font-black transition ${
                          idx === activeStep && !mobileShowMap
                            ? 'bg-[#C92A2A] text-white shadow-[2px_2px_0px_#161412]'
                            : 'bg-[#FFFDF9] text-[#161412]'
                        }`}
                      >
                        {s.num} {s.shortLabel}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileShowMap((v) => !v)}
                    className={`shrink-0 rounded-full border-2 border-[#161412] px-2.5 py-1 font-mono-receipt text-[10px] font-extrabold uppercase ${
                      mobileShowMap
                        ? 'bg-[#161412] text-[#F7BE38]'
                        : 'bg-[#EAA221] text-[#161412]'
                    }`}
                  >
                    {mobileShowMap ? 'Detail' : 'Peta'}
                  </button>
                </div>

                {/* INK-DRAWN WINDING STREET MAP (Always visible lg+, toggleable on mobile!) */}
                <div className={`relative ${mobileShowMap ? 'block' : 'hidden lg:block'}`}>
                <div className="mb-2.5 flex items-center justify-between border-b-2 border-[#161412]/15 pb-2 sm:mb-3 sm:pb-2.5">
                  <span className="font-mono-receipt text-[9.5px] font-extrabold tracking-[0.18em] text-[#C92A2A] uppercase sm:text-[10px] sm:tracking-[0.22em]">
                    PETA KUNJUNGAN BOOTH • BANDUNG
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

                <div className="relative mx-auto aspect-[420/440] w-full max-w-[300px] rounded-2xl border-2 border-[#161412] bg-[#EFE5D2] p-2 sm:max-w-[430px]">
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
              </div>

              {/* RIGHT: STORYBOARD DETAIL SHEET */}
              <div
                className={`flex-col justify-between lg:col-span-6 lg:flex ${
                  mobileShowMap ? 'hidden lg:flex' : 'flex'
                }`}
              >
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
                      <h3 className="font-display mt-1 text-xl leading-tight text-[#161412] uppercase sm:mt-1.5 sm:text-3xl lg:text-4xl">
                        {currentWalkin.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#161412]/80 sm:mt-2 sm:text-sm">
                        {currentWalkin.desc}
                      </p>
                      <div className="mt-3 inline-block rounded-lg border-2 border-[#161412] bg-[#FFFDF9] px-2.5 py-1.5 font-mono-receipt text-[9.5px] font-bold text-[#161412] shadow-[2px_2px_0px_#EAA221] sm:mt-4 sm:px-3.5 sm:py-2 sm:text-[11px] sm:shadow-[3px_3px_0px_#EAA221]">
                        {currentWalkin.footnote}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-3.5 flex flex-col gap-2.5 border-t border-dashed border-[#161412]/20 pt-3 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:border-t-2 sm:pt-5">
                  <div className="flex items-center justify-center gap-2.5 sm:justify-start">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveStep((p) => (p - 1 + WALKIN_STEPS.length) % WALKIN_STEPS.length)
                      }
                      aria-label="Langkah sebelumnya"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#161412] bg-[#FFFDF9] text-[#161412] transition hover:bg-[#161412] hover:text-[#F7BE38] sm:h-10 sm:w-10"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="shrink-0 whitespace-nowrap font-mono-receipt text-xs font-extrabold text-[#161412]/70">
                      {activeStep + 1} / {WALKIN_STEPS.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveStep((p) => (p + 1) % WALKIN_STEPS.length)}
                      aria-label="Langkah berikutnya"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#161412] bg-[#FFFDF9] text-[#161412] transition hover:bg-[#161412] hover:text-[#F7BE38] sm:h-10 sm:w-10"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                    <a
                      href="#rakit-jajan"
                      className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#161412] bg-[#EAA221] px-4 py-2 text-[11px] font-extrabold tracking-wider text-[#161412] uppercase shadow-[2px_2px_0px_#161412] transition hover:translate-y-[-1px] sm:px-5 sm:py-2.5 sm:text-xs sm:shadow-[3px_3px_0px_#161412]"
                    >
                      Rakit Nampan
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </a>
                    <a
                      href="#lokasi"
                      className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#161412] bg-[#FFFDF9] px-4 py-2 text-[11px] font-extrabold text-[#161412] uppercase shadow-[2px_2px_0px_#161412] transition hover:bg-[#161412] hover:text-white sm:py-2.5 sm:text-xs sm:shadow-none"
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
              className="mt-4 grid grid-cols-1 items-center gap-3 rounded-[20px] border-2 border-[#EAA221]/40 bg-[#1F1A17] p-3 text-[#FFFDF9] shadow-[5px_5px_0px_#EAA221] sm:mt-8 sm:gap-6 sm:rounded-[28px] sm:p-6 sm:shadow-[10px_10px_0px_#EAA221] lg:grid-cols-12 lg:p-7"
            >
              {/* MOBILE HORIZONTAL PREORDER STEP BAR + SCREEN TOGGLE (< lg) */}
              <div className="flex items-center justify-between gap-2 lg:hidden">
                <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto">
                  {PREORDER_STEPS.map((st, idx) => (
                    <button
                      key={st.num}
                      type="button"
                      onClick={() => {
                        setActiveStep(idx);
                        setMobileShowMap(false);
                      }}
                      className={`shrink-0 rounded-full border border-[#EAA221]/40 px-2.5 py-1 font-mono-receipt text-[10px] font-black transition ${
                        idx === activeStep && !mobileShowMap
                          ? 'bg-[#EAA221] text-[#161412]'
                          : 'bg-[#161412] text-[#E9DEC9]/80'
                      }`}
                    >
                      {st.num}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setMobileShowMap((v) => !v)}
                  className="shrink-0 rounded-full bg-[#C92A2A] px-2.5 py-1 font-mono-receipt text-[9.5px] font-extrabold text-white uppercase"
                >
                  {mobileShowMap ? 'Langkah' : 'Layar HP'}
                </button>
              </div>

              {/* LEFT: HANDHELD LIVE ORDER SCREEN */}
              <div
                className={`flex-col items-center lg:col-span-5 lg:flex ${
                  mobileShowMap ? 'flex' : 'hidden lg:flex'
                }`}
              >
                <div className="mb-2 flex w-full max-w-[300px] items-center justify-between sm:mb-3 sm:max-w-[320px]">
                  <span className="font-mono-receipt text-[9.5px] font-extrabold tracking-[0.18em] text-[#F7BE38] uppercase sm:text-[10px]">
                    SIMULASI WA
                  </span>
                  <button
                    type="button"
                    onClick={() => setAutoPlay((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#161412] px-2 py-0.5 font-mono-receipt text-[9.5px] font-bold text-[#E9DEC9] hover:border-[#EAA221] sm:px-2.5 sm:py-1 sm:text-[10px]"
                  >
                    {autoPlay ? <Pause className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> : <Play className="h-2.5 w-2.5 sm:h-3 sm:w-3" />}
                    {autoPlay ? 'AUTO' : 'JEDA'}
                  </button>
                </div>

                <PreorderSlipPreview stepIdx={activeStep} />
              </div>

              {/* RIGHT: COMPACT NUMBERED STEPS */}
              <div
                className={`flex-col justify-between lg:col-span-7 lg:flex ${
                  mobileShowMap ? 'hidden lg:flex' : 'flex'
                }`}
              >
                <div className="mb-2.5 border-b border-white/12 pb-2 sm:mb-4 sm:pb-3">
                  <span className="font-mono-receipt text-[9px] font-extrabold tracking-[0.2em] text-[#F7BE38] uppercase sm:text-[10px]">
                    PRE-ORDER VIA WA
                  </span>
                  <h3 className="font-display mt-0.5 text-lg leading-tight tracking-wide text-[#FFFDF9] uppercase sm:mt-1 sm:text-2xl lg:text-3xl">
                    PESAN DARI RUMAH, TINGGAL AMBIL
                  </h3>
                </div>

                <div className="divide-y divide-white/10 border-y border-white/10">
                  {PREORDER_STEPS.map((step, idx) => {
                    const isActive = idx === activeStep;
                    return (
                      <button
                        key={step.num}
                        type="button"
                        onClick={() => setActiveStep(idx)}
                        className={`relative block w-full py-2.5 text-left transition sm:py-3 ${
                          isActive ? 'bg-white/[0.05] px-2.5 sm:px-3.5' : 'px-1.5 hover:bg-white/[0.02] sm:px-2'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 sm:items-baseline sm:gap-3.5">
                          <span
                            className={`font-display shrink-0 text-lg leading-none sm:text-2xl ${
                              isActive ? 'text-[#EAA221]' : 'text-white/25'
                            }`}
                          >
                            {step.num}
                          </span>
                          <div className="min-w-0 flex-1">
                            <span className="hidden font-mono-receipt text-[9.5px] font-bold tracking-[0.18em] text-[#E9DEC9]/55 uppercase sm:inline">
                              {step.kicker}
                            </span>
                            <h4
                              className={`text-[13px] leading-snug font-extrabold sm:mt-0.5 sm:text-sm lg:text-base ${
                                isActive ? 'text-[#FFFDF9]' : 'text-[#E9DEC9]/75'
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
                                  transition={{ duration: 0.24 }}
                                  className="overflow-hidden"
                                >
                                  <p className="mt-1 text-[11px] leading-snug text-[#E9DEC9]/80 sm:mt-1.5 sm:text-xs">
                                    {step.desc}
                                  </p>
                                  <p className="mt-1 font-mono-receipt text-[9.5px] font-bold text-[#F7BE38] sm:mt-1.5 sm:text-[10px]">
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

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 sm:mt-4 sm:gap-3">
                  <span className="hidden font-mono-receipt text-[10.5px] text-[#E9DEC9]/60 sm:inline">
                    Klik angka untuk ganti simulasi layar
                  </span>
                  <a
                    href="#rakit-jajan"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border-2 border-[#161412] bg-[#EAA221] px-5 py-2 text-[11px] font-extrabold tracking-wider text-[#161412] uppercase shadow-[2px_2px_0px_#0D0B0A] transition hover:bg-[#F7BE38] sm:w-auto sm:py-2.5 sm:text-xs sm:shadow-[3px_3px_0px_#0D0B0A]"
                  >
                    Rakit Pesanan
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </ScrollReveal>
      </div>

      {/* Bottom ambient fade preparing seamless bridge into EventCalculatorSection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-28 bg-gradient-to-t from-[#161412] via-[#161412]/70 to-transparent"
      />
    </section>
  );
};
