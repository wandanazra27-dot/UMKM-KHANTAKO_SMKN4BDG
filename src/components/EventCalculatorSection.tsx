import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  Building2,
  Cake,
  Calendar,
  Check,
  CheckCheck,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  Flame,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Plus,
  Store,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { KHANTAKO_BRANCHES, useCart } from '../context/CartContext';
import { MENU_ITEMS, type MenuItem, formatK, formatRupiah } from '../data/menuData';
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from '../data/siteConfig';

type ServiceMode = 'box' | 'booth';
type BoxMenuFilter = 'semua' | 'dipilih';

interface EventLineItem {
  lineId: string;
  menuId: string;
  variantId: string;
  qty: number;
  filling?: string;
  sauce?: string;
}

let eventLineSeq = 0;
function createLineId(menuId: string): string {
  eventLineSeq += 1;
  return `${menuId}-${Date.now()}-${eventLineSeq}`;
}

function getEventVariantLabel(menu: MenuItem, variantLabel: string): string {
  if (menu.id === 'takoyaki') {
    if (variantLabel === 'Isi 6') return 'Box 6';
    if (variantLabel === 'Isi 10') return 'Box 10';
    if (variantLabel === 'Isi 15') return 'Box 15';
  }
  return variantLabel;
}

const GUEST_PRESETS = [15, 30, 50, 100, 200];
const BOOTH_FORMAT_OPTIONS = [
  { id: 'Sekolah / OSIS', label: 'Sekolah / OSIS', desc: 'Pensi, classmeeting & kantin event' },
  { id: 'Ulang Tahun / Arisan', label: 'Ultah / Arisan', desc: 'Kumpul keluarga & private party' },
  { id: 'Kantor / Komunitas', label: 'Kantor / Komunitas', desc: 'Gathering & family day' },
  { id: 'Lainnya', label: 'Lainnya', desc: 'Acara khusus / tulis sendiri' },
] as const;
const BOOTH_DAY_PRESETS = [1, 2, 3, 4] as const;
const TODAY_ISO = new Date().toISOString().split('T')[0];

function addDaysIso(isoDate: string, daysToAdd: number): string {
  if (!isoDate) return '';
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return '';
  dt.setDate(dt.getDate() + daysToAdd);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatIndoDate(isoDate: string): string {
  if (!isoDate) return 'Belum dipilih';
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// Separate filling options ONLY for menus whose filling is chosen independently from variant
function getFillingOptions(menu: MenuItem): string[] | null {
  if (menu.id === 'takoyaki') {
    return ['Mix Rasa', 'Tako (Gurita)', 'Keju', 'Beef', 'Crabstick'];
  }
  if (menu.id === 'bungeoppang') {
    return ['Mix 2 Rasa', 'Coklat', 'Keju', 'Redbean'];
  }
  return null;
}

// Separate sauce dropdown options (null for Bungeoppang which is served without sauce)
function getSauceOptions(menu: MenuItem): string[] | null {
  if (menu.id === 'bungeoppang') return null;
  if (menu.id === 'takoyaki' || menu.id === 'okonomiyaki' || menu.id === 'corndog') {
    return [
      'Saus Lengkap (Tomat + Mayo + Pedas)',
      'Tidak Pedas (Tomat + Mayo)',
      'Extra Mayo + Pedas',
      'Saus Dipisah',
    ];
  }
  if (menu.id === 'topokki') {
    return ['Gochujang Sedang', 'Gochujang Pedas Nampol', 'Kuah Banyak'];
  }
  if (menu.id === 'mac-n-cheese') {
    return ['Original Creamy', 'Tambah Chili Flakes', 'Extra Keju'];
  }
  if (menu.id === 'dimsum') {
    return [
      'Saus Dimsum + Chilli Oil',
      'Saus Dimsum Saja',
      'Saus Tomat + Mayo',
      'Saus Dipisah',
    ];
  }
  return ['Saus Lengkap', 'Tidak Pedas', 'Saus Dipisah'];
}

function createInitialBoxLines(): EventLineItem[] {
  return [
    {
      lineId: 'init-takoyaki-1',
      menuId: 'takoyaki',
      variantId: 'tako-15',
      qty: 5,
      filling: 'Mix Rasa',
      sauce: 'Saus Lengkap (Tomat + Mayo + Pedas)',
    },
    {
      lineId: 'init-dimsum-1',
      menuId: 'dimsum',
      variantId: 'dim-mix',
      qty: 5,
      sauce: 'Saus Dimsum + Chilli Oil',
    },
  ];
}

export const EventCalculatorSection: React.FC = () => {
  const { selectedBranchId, setSelectedBranchId, showToast } = useCart();
  const sectionRef = useRef<HTMLElement>(null);

  const [serviceMode, setServiceMode] = useState<ServiceMode>('box');
  const [guestCount, setGuestCount] = useState<number>(30);
  const [guestInput, setGuestInput] = useState<string>('30');
  const [mobileEventTab, setMobileEventTab] = useState<'form' | 'slip'>('form');

  // Clean Box Acara states (single source of truth, zero duplicate pickers)
  const [boxLines, setBoxLines] = useState<EventLineItem[]>(() => createInitialBoxLines());
  const [qtyDrafts, setQtyDrafts] = useState<Record<string, string>>({});
  const [menuViewFilter, setMenuViewFilter] = useState<BoxMenuFilter>('semua');
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('10:00');
  const [boxDeliveryType, setBoxDeliveryType] = useState<'pickup' | 'delivery'>('pickup');
  const [eventLocation, setEventLocation] = useState('');

  // Dedicated clean states for Sewa Booth Live
  const [boothFormat, setBoothFormat] = useState<string>(BOOTH_FORMAT_OPTIONS[0].id);
  const [boothCustomFormat, setBoothCustomFormat] = useState<string>('');
  const [boothDays, setBoothDays] = useState<number>(1);
  const [boothStartDate, setBoothStartDate] = useState<string>('');
  const [boothEndDate, setBoothEndDate] = useState<string>('');
  const [boothLocation, setBoothLocation] = useState<string>('');

  const [copiedProposal, setCopiedProposal] = useState(false);
  const [waPreviewOpen, setWaPreviewOpen] = useState(false);

  useEffect(() => {
    if (!waPreviewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWaPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [waPreviewOpen]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 65, damping: 22 });
  const sheetY = useTransform(smoothScroll, [0, 0.5, 1], [44, 0, -24]);

  const selectedBranch =
    KHANTAKO_BRANCHES.find((b) => b.id === selectedBranchId) ?? KHANTAKO_BRANCHES[0];

  const setGuests = (val: number) => {
    const safe = Math.max(1, Math.round(val));
    setGuestCount(safe);
    setGuestInput(String(safe));
  };

  const stepAmount = guestCount >= 500 ? 50 : guestCount >= 100 ? 10 : 5;

  const handleGuestInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '');
    setGuestInput(digitsOnly);
    const parsed = parseInt(digitsOnly, 10);
    if (!Number.isNaN(parsed) && parsed > 0) {
      setGuestCount(parsed);
    }
  };

  const handleGuestInputBlur = () => {
    const parsed = parseInt(guestInput, 10);
    if (Number.isNaN(parsed) || parsed < 1) {
      setGuests(guestCount || 10);
    } else {
      setGuests(parsed);
    }
  };

  const handleSetBoothDays = (nextDays: number) => {
    const safeDays = Math.max(1, Math.min(30, nextDays));
    setBoothDays(safeDays);
    if (safeDays >= 2 && boothStartDate) {
      setBoothEndDate(addDaysIso(boothStartDate, safeDays - 1));
    } else if (safeDays === 1) {
      setBoothEndDate('');
    }
  };

  const handleBoothStartDateChange = (nextStart: string) => {
    setBoothStartDate(nextStart);
    if (boothDays >= 2 && nextStart) {
      setBoothEndDate(addDaysIso(nextStart, boothDays - 1));
    }
  };

  const handleBoothEndDateChange = (nextEnd: string) => {
    setBoothEndDate(nextEnd);
    if (boothStartDate && nextEnd) {
      const s = new Date(`${boothStartDate}T00:00:00`).getTime();
      const e = new Date(`${nextEnd}T00:00:00`).getTime();
      if (!Number.isNaN(s) && !Number.isNaN(e) && e > s) {
        const diff = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
        setBoothDays(Math.max(2, Math.min(30, diff)));
      }
    }
  };

  const linesByMenuId = useMemo(() => {
    const map = new Map<string, EventLineItem[]>();
    boxLines.forEach((line) => {
      const existing = map.get(line.menuId);
      if (existing) {
        existing.push(line);
      } else {
        map.set(line.menuId, [line]);
      }
    });
    return map;
  }, [boxLines]);

  const summary = useMemo(() => {
    const rows = boxLines
      .map((line) => {
        const menu = MENU_ITEMS.find((m) => m.id === line.menuId);
        if (!menu) return null;
        const variant =
          menu.variants.find((v) => v.id === line.variantId) ?? menu.variants[0];
        return {
          ...line,
          menu,
          variant,
          variantLabel: getEventVariantLabel(menu, variant.label),
          lineTotal: line.qty * variant.price,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    const groups = MENU_ITEMS.map((menu) => {
      const items = rows.filter((r) => r.menuId === menu.id);
      if (items.length === 0) return null;
      return {
        menu,
        items,
        totalQty: items.reduce((sum, r) => sum + r.qty, 0),
        subtotal: items.reduce((sum, r) => sum + r.lineTotal, 0),
      };
    }).filter((g): g is NonNullable<typeof g> => g !== null);

    return {
      rows,
      groups,
      selectedMenuCount: groups.length,
      totalPrice: rows.reduce((sum, r) => sum + r.lineTotal, 0),
      totalBoxes: rows.reduce((sum, r) => sum + r.qty, 0),
    };
  }, [boxLines]);

  const visibleBoxMenus = useMemo(() => {
    if (menuViewFilter === 'dipilih') {
      return MENU_ITEMS.filter((m) => (linesByMenuId.get(m.id)?.length ?? 0) > 0);
    }
    return MENU_ITEMS;
  }, [linesByMenuId, menuViewFilter]);

  const clearQtyDraft = (lineId: string) => {
    setQtyDrafts((prev) => {
      if (!(lineId in prev)) return prev;
      const next = { ...prev };
      delete next[lineId];
      return next;
    });
  };

  const addMenuLine = (menu: MenuItem) => {
    const fillingOpts = getFillingOptions(menu);
    const sauceOpts = getSauceOptions(menu);

    setBoxLines((prev) => {
      const existingForMenu = prev.filter((r) => r.menuId === menu.id);
      const isFirst = existingForMenu.length === 0;
      const defaultQty = isFirst
        ? Math.max(1, Math.min(10, Math.ceil(guestCount / 10)))
        : 1;

      let nextVariantId = menu.variants[0]?.id ?? '';
      if (!isFirst && menu.variants.length > 1) {
        const usedVariantIds = new Set(existingForMenu.map((r) => r.variantId));
        const unusedVariant = menu.variants.find((v) => !usedVariantIds.has(v.id));
        nextVariantId = unusedVariant?.id ?? menu.variants[existingForMenu.length % menu.variants.length].id;
      }

      let nextFilling = fillingOpts?.[0];
      if (!isFirst && fillingOpts && menu.variants.length <= 1) {
        const usedFillings = new Set(existingForMenu.map((r) => r.filling).filter(Boolean));
        const unusedFilling = fillingOpts.find((f) => !usedFillings.has(f));
        nextFilling = unusedFilling ?? fillingOpts[existingForMenu.length % fillingOpts.length];
      }

      return [
        ...prev,
        {
          lineId: createLineId(menu.id),
          menuId: menu.id,
          variantId: nextVariantId,
          qty: defaultQty,
          filling: nextFilling,
          sauce: sauceOpts?.[0],
        },
      ];
    });
  };

  const removeBoxLine = (lineId: string) => {
    clearQtyDraft(lineId);
    setBoxLines((prev) => prev.filter((r) => r.lineId !== lineId));
  };

  const setLineQty = (lineId: string, nextQty: number) => {
    if (nextQty <= 0) {
      removeBoxLine(lineId);
      return;
    }
    setBoxLines((prev) =>
      prev.map((r) => (r.lineId === lineId ? { ...r, qty: nextQty } : r))
    );
  };

  const handleQtyInputChange = (lineId: string, rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, '');
    setQtyDrafts((prev) => ({ ...prev, [lineId]: digitsOnly }));
    if (digitsOnly !== '') {
      const parsed = parseInt(digitsOnly, 10);
      if (!Number.isNaN(parsed) && parsed > 0) {
        setLineQty(lineId, parsed);
      }
    }
  };

  const handleQtyInputBlur = (lineId: string) => {
    const draft = qtyDrafts[lineId];
    clearQtyDraft(lineId);
    if (draft === undefined) return;
    if (draft === '0') {
      removeBoxLine(lineId);
      return;
    }
    const parsed = parseInt(draft, 10);
    if (!Number.isNaN(parsed) && parsed > 0) {
      setLineQty(lineId, parsed);
    }
  };

  const updateBoxLine = (lineId: string, patch: Partial<EventLineItem>) => {
    setBoxLines((prev) =>
      prev.map((r) => (r.lineId === lineId ? { ...r, ...patch } : r))
    );
  };

  const boothDateRangeLabel = useMemo(() => {
    if (!boothStartDate) return 'Belum dipilih';
    if (boothDays <= 1) return formatIndoDate(boothStartDate);
    const resolvedEnd = boothEndDate || addDaysIso(boothStartDate, boothDays - 1);
    return `${formatIndoDate(boothStartDate)} – ${formatIndoDate(resolvedEnd)}`;
  }, [boothDays, boothEndDate, boothStartDate]);

  const resolvedBoothFormat =
    boothFormat === 'Lainnya'
      ? boothCustomFormat.trim() || 'Lainnya (akan diinfokan)'
      : boothFormat;

  const formattedPlanText = useMemo(() => {
    if (serviceMode === 'booth') {
      const scheduleText =
        boothDays >= 2
          ? `${boothDays} Hari (${boothDateRangeLabel})`
          : `1 Hari (${boothStartDate ? formatIndoDate(boothStartDate) : 'tanggal belum dipilih'})`;

      return [
        `Halo *KHANTAKO*! Saya ingin mengajukan *Sewa Booth Live-Cooking*:`,
        ``,
        `• Nama Pemesan / Acara: ${eventName.trim() || '(belum diisi)'}`,
        `• Format Acara: ${resolvedBoothFormat}`,
        `• Perkiraan Tamu: ${guestCount} orang`,
        `• Durasi Sewa Booth: ${boothDays} hari`,
        `• ${boothDays >= 2 ? 'Rentang Tanggal Acara' : 'Tanggal Acara'}: ${scheduleText}`,
        `• Lokasi Acara: ${boothLocation.trim() || '(akan diinfokan)'}`,
        ``,
        `Mohon info ketersediaan jadwal, skema paket booth live, & mekanisme pembayarannya lewat chat WA ini ya. Terima kasih!`,
      ].join('\n');
    }

    const serviceLabel =
      boxDeliveryType === 'delivery'
        ? 'Pesan Box Acara (Antar ke Lokasi)'
        : 'Pesan Box Acara (Ambil di Cabang)';

    const formattedDate = eventDate
      ? new Date(`${eventDate}T00:00:00`).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
      : '(belum ditentukan)';

    const lines = [
      `Halo *KHANTAKO* (${selectedBranch.name})!`,
      `Berikut pesanan *${serviceLabel}*:`,
      ``,
      `• Nama Pemesan / Acara: ${eventName.trim() || '(belum diisi)'}`,
      `• Perkiraan Tamu: ${guestCount} orang`,
      `• Tanggal & Jam Siap: ${formattedDate}, pukul ${eventTime || '10:00'} WIB`,
      boxDeliveryType === 'pickup'
        ? `• Pengambilan: Ambil langsung di ${selectedBranch.name} (${selectedBranch.hours})`
        : `• Alamat Pengantaran: ${eventLocation.trim() || '(sesuai permintaan — akan diinfokan)'}`,
      ``,
      `*Daftar Menu Pilihan (${summary.totalBoxes} box/porsi):*`,
      ...(summary.groups.length > 0
        ? summary.groups.flatMap((group, gIdx) => {
          const header = `${gIdx + 1}. *${group.menu.name}* (${group.totalQty} box/porsi • ${formatRupiah(
            group.subtotal
          )})`;
          const itemLines = group.items.map((r) => {
            const details: string[] = [];
            if (r.filling) details.push(`Isian: ${r.filling}`);
            if (r.sauce) details.push(`Saus: ${r.sauce}`);
            const detailStr = details.length > 0 ? ` — ${details.join(' | ')}` : '';
            return `   • ${r.variantLabel} ×${r.qty} = ${formatRupiah(r.lineTotal)}${detailStr}`;
          });
          return [header, ...itemLines];
        })
        : ['(Belum ada menu dipilih)']),
      ``,
      `*Estimasi Total: ${formatRupiah(summary.totalPrice)}* (Harga asli lapak)`,
    ];

    lines.push(
      ``,
      `Mohon konfirmasi ketersediaan, estimasi penyiapan & mekanisme pembayarannya lewat chat WA ini ya. Terima kasih!`
    );

    return lines.join('\n');
  }, [
    boothDateRangeLabel,
    boothDays,
    boothLocation,
    boothStartDate,
    boxDeliveryType,
    eventDate,
    eventLocation,
    eventName,
    eventTime,
    guestCount,
    resolvedBoothFormat,
    selectedBranch.hours,
    selectedBranch.name,
    serviceMode,
    summary,
  ]);

  const waUrl = useMemo(() => {
    const targetNumber =
      serviceMode === 'booth' ? WHATSAPP_NUMBER : selectedBranch.whatsappNumber;
    return `https://wa.me/${targetNumber}?text=${encodeURIComponent(formattedPlanText)}`;
  }, [formattedPlanText, selectedBranch.whatsappNumber, serviceMode]);

  const handleCopyProposal = async () => {
    try {
      await navigator.clipboard.writeText(formattedPlanText);
      setCopiedProposal(true);
      showToast('Rincian acara disalin — siap tempel ke grup panitia!');
      setTimeout(() => setCopiedProposal(false), 1800);
    } catch {
      showToast('Gagal menyalin otomatis, silakan kirim langsung via WA.');
    }
  };

  return (
    <section
      ref={sectionRef}
      id="paket-acara"
      className="relative overflow-hidden bg-[#F6EFE2] pt-12 pb-10 text-[#161412] sm:pt-16 sm:pb-14 xl:pt-24 xl:pb-20"
    >
      {/* Soft top ambient cream-gold bridge (no overlapping SVG curve) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-32 bg-[radial-gradient(ellipse_62%_65%_at_50%_0%,rgba(234,162,33,0.12),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          style={{ y: sheetY }}
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false, amount: 0.1 }}
          transition={{ duration: 0.5 }}
          className="relative rounded-[20px] border-2 border-[#161412] bg-[#FFFDF9] p-3.5 shadow-[5px_5px_0px_#161412] will-change-transform sm:rounded-[24px] sm:p-6 sm:shadow-[8px_8px_0px_#161412] xl:rounded-[28px] xl:p-9 xl:shadow-[10px_10px_0px_#161412]"
        >
          {/* FULL-WIDTH BOLD SECTION HEADER — Instantly clear for Event Box & Booth Rental! */}
          <div className="mb-5 flex flex-col justify-between gap-3 border-b-2 border-dashed border-[#161412]/15 pb-4 sm:mb-7 sm:pb-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C92A2A]/10 px-3 py-1 font-mono-receipt text-[9.5px] font-extrabold tracking-[0.16em] text-[#C92A2A] uppercase sm:text-[11px] sm:tracking-[0.22em]">
                <Cake className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                LAYANAN ACARA • ULANG TAHUN • SEKOLAH • ARISAN • KANTOR
              </span>
              <h2 className="font-display mt-2 text-[24px] leading-[0.95] text-[#161412] uppercase sm:text-[2.25rem] md:text-[2.7rem] xl:text-[3.5rem]">
                PESAN BOX ACARA &amp;{' '}
                <span className="text-[#C92A2A]">SEWA BOOTH LIVE</span>
              </h2>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#161412]/75 sm:text-sm">
                Lagi bikin acara sekolah, ulang tahun, arisan, atau kantor? Pesan box porsi besar
                dengan harga asli lapak atau hadirkan booth masak langsung KHANTAKO di lokasimu.
              </p>
            </div>

            {/* Vintage Hanko Stamp */}
            <motion.div
              aria-hidden="true"
              initial={{ scale: 1.5, opacity: 0, rotate: -10 }}
              whileInView={{ scale: 1, opacity: 1, rotate: 2 }}
              viewport={{ once: false, amount: 0.35 }}
              transition={{ type: 'spring', stiffness: 240, damping: 16, delay: 0.12 }}
              className="hidden shrink-0 self-start rounded-lg border-2 border-[#C92A2A] px-3.5 py-1.5 font-mono-receipt text-[10px] font-black tracking-[0.2em] text-[#C92A2A] uppercase lg:block"
            >
              OPEN BOOKING • EVENT &amp; BOOTH
            </motion.div>
          </div>

          {/* Mobile 2-Tab Switcher (< lg) */}
          <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl border-2 border-[#161412] bg-[#F6EFE2] p-1.5 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileEventTab('form')}
              className={`rounded-xl py-2 text-xs font-extrabold transition ${mobileEventTab === 'form'
                ? 'bg-[#161412] text-[#F7BE38] shadow-sm'
                : 'text-[#161412]/75'
                }`}
            >
              1. Detail Acara
            </button>
            <button
              type="button"
              onClick={() => setMobileEventTab('slip')}
              className={`rounded-xl py-2 text-xs font-extrabold transition ${mobileEventTab === 'slip'
                ? 'bg-[#C92A2A] text-white shadow-sm'
                : 'text-[#161412]/75'
                }`}
            >
              {serviceMode === 'booth'
                ? '2. Menu Booth & Kirim'
                : `2. Pilih Menu (${formatK(summary.totalPrice)})`}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-7">
            {/* LEFT: STEP-BY-STEP EVENT BRIEF FORM (5 Cols) */}
            <motion.div
              initial={{ opacity: 0, x: -24, y: 24, scale: 0.98 }}
              whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 'some' }}
              transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
              className={`lg:col-span-5 lg:block ${mobileEventTab === 'form' ? 'block' : 'hidden'}`}
            >
              {/* SERVICE MODE SWITCHER */}
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border-2 border-[#161412] bg-[#F6EFE2] p-1 sm:gap-2 sm:rounded-2xl sm:p-1.5">
                <button
                  type="button"
                  onClick={() => setServiceMode('box')}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[10.5px] font-extrabold transition sm:gap-2 sm:rounded-xl sm:px-3 sm:py-2.5 sm:text-xs ${serviceMode === 'box'
                    ? 'bg-[#161412] text-[#F7BE38] shadow-sm'
                    : 'text-[#161412]/75 hover:bg-white/60 hover:text-[#161412]'
                    }`}
                >
                  <Package className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span>Pesan Box Acara</span>
                </button>
                <button
                  type="button"
                  onClick={() => setServiceMode('booth')}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[10.5px] font-extrabold transition sm:gap-2 sm:rounded-xl sm:px-3 sm:py-2.5 sm:text-xs ${serviceMode === 'booth'
                    ? 'bg-[#C92A2A] text-white shadow-sm'
                    : 'text-[#161412]/75 hover:bg-white/60 hover:text-[#161412]'
                    }`}
                >
                  <Flame className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span>Sewa Booth Live</span>
                </button>
              </div>

              {/* GUEST COUNT (SHARED) */}
              <div className="mt-2.5 rounded-xl border-2 border-[#161412] bg-[#F6EFE2] p-2.5 sm:mt-4 sm:rounded-2xl sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label
                      htmlFor="event-guest-input"
                      className="flex items-center gap-1 font-mono-receipt text-[11px] font-extrabold text-[#161412] uppercase sm:gap-1.5 sm:text-xs"
                    >
                      <Users className="h-3.5 w-3.5 text-[#C92A2A] sm:h-4 sm:w-4" />
                      Perkiraan Tamu
                    </label>
                    <p className="mt-0.5 text-[10px] text-[#161412]/65 sm:text-[11px]">
                      Ketik angka bebas tanpa batas
                    </p>
                  </div>

                  <div className="inline-flex items-center overflow-hidden rounded-xl border-2 border-[#161412] bg-[#FFFDF9] shadow-[2px_2px_0px_#161412] sm:shadow-[3px_3px_0px_#161412]">
                    <button
                      type="button"
                      onClick={() => setGuests(Math.max(1, guestCount - stepAmount))}
                      aria-label="Kurangi jumlah tamu"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center border-r-2 border-[#161412] bg-[#F6EFE2] text-[#161412] transition hover:bg-[#EAA221] sm:h-9 sm:w-9"
                    >
                      <Minus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </button>
                    <div className="flex items-center px-1.5 sm:px-2">
                      <input
                        id="event-guest-input"
                        type="text"
                        inputMode="numeric"
                        value={guestInput}
                        onChange={handleGuestInputChange}
                        onBlur={handleGuestInputBlur}
                        aria-label="Masukkan jumlah perkiraan tamu"
                        className="w-11 bg-transparent text-center font-mono-receipt text-sm font-black text-[#161412] focus:outline-none sm:w-14 sm:text-base"
                      />
                      <span className="font-mono-receipt text-[9px] font-extrabold text-[#161412]/60 uppercase sm:text-[10px]">
                        ORG
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGuests(guestCount + stepAmount)}
                      aria-label="Tambah jumlah tamu"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center border-l-2 border-[#161412] bg-[#EAA221] text-[#161412] transition hover:bg-[#F7BE38] sm:h-9 sm:w-9"
                    >
                      <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-1 sm:mt-3 sm:gap-1.5">
                  {GUEST_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setGuests(preset)}
                      className={`cursor-pointer rounded-lg border-2 px-2 py-0.5 font-mono-receipt text-[10px] font-extrabold transition sm:text-[11px] ${guestCount === preset
                        ? 'border-[#161412] bg-[#161412] text-[#F7BE38]'
                        : 'border-[#161412]/25 bg-[#FFFDF9] text-[#161412] hover:border-[#161412]'
                        }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {serviceMode === 'booth' ? (
                /* ============================================================ */
                /* SEWA BOOTH LIVE — COMPACT 2-CARD FORM (PRECISION ALIGNED!)   */
                /* ============================================================ */
                <div className="mt-3 space-y-2.5 sm:mt-3.5 sm:space-y-3">
                  {/* CARD 1: IDENTITAS, LOKASI & FORMAT ACARA */}
                  <div className="rounded-xl border-2 border-[#161412]/15 bg-[#F6EFE2]/65 p-3 sm:rounded-2xl sm:p-3.5">
                    <p className="mb-2 flex items-center gap-1.5 font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#161412] uppercase">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#C92A2A] text-[9px] text-white">
                        1
                      </span>
                      Identitas, Lokasi &amp; Format Acara
                    </p>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="booth-name"
                          className="block font-mono-receipt text-[9.5px] font-extrabold text-[#161412]/70 uppercase"
                        >
                          Nama Pemesan / Acara
                        </label>
                        <input
                          id="booth-name"
                          type="text"
                          value={eventName}
                          onChange={(e) => setEventName(e.target.value)}
                          placeholder="cth: Raka / Pensi SMKN 4"
                          className="mt-1 w-full rounded-xl border-2 border-[#161412]/20 bg-[#FFFDF9] px-3 py-1.5 text-xs font-bold text-[#161412] placeholder:font-normal placeholder:text-[#161412]/40 focus:border-[#161412] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="booth-location"
                          className="block font-mono-receipt text-[9.5px] font-extrabold text-[#161412]/70 uppercase"
                        >
                          Lokasi Acara
                        </label>
                        <div className="relative mt-1">
                          <MapPin className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#C92A2A]" />
                          <input
                            id="booth-location"
                            type="text"
                            value={boothLocation}
                            onChange={(e) => setBoothLocation(e.target.value)}
                            placeholder="cth: Aula SMKN 4 Bandung"
                            className="w-full rounded-xl border-2 border-[#161412]/20 bg-[#FFFDF9] py-1.5 pr-3 pl-7.5 text-xs font-bold text-[#161412] placeholder:font-normal placeholder:text-[#161412]/40 focus:border-[#161412] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5">
                      <p className="mb-1.5 font-mono-receipt text-[9.5px] font-extrabold text-[#161412]/70 uppercase">
                        Format Acara
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {BOOTH_FORMAT_OPTIONS.map((opt) => {
                          const active = boothFormat === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setBoothFormat(opt.id)}
                              className={`cursor-pointer rounded-xl border-2 px-2.5 py-2 text-left transition ${active
                                ? 'border-[#161412] bg-[#C92A2A] text-white shadow-[2px_2px_0px_#161412]'
                                : 'border-[#161412]/15 bg-[#FFFDF9] text-[#161412] hover:border-[#161412]'
                                }`}
                            >
                              <p className="text-[11px] leading-tight font-extrabold">{opt.label}</p>
                              <p
                                className={`mt-0.5 text-[9px] leading-snug ${active ? 'text-white/85' : 'text-[#161412]/60'
                                  }`}
                              >
                                {opt.desc}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      {boothFormat === 'Lainnya' && (
                        <input
                          type="text"
                          value={boothCustomFormat}
                          onChange={(e) => setBoothCustomFormat(e.target.value)}
                          placeholder="Tulis jenis acaramu (cth: Pernikahan, Syukuran, Reuni)"
                          className="mt-2 w-full rounded-xl border-2 border-[#C92A2A]/45 bg-[#FFFDF9] px-3 py-1.5 text-xs font-bold text-[#161412] placeholder:font-normal placeholder:text-[#161412]/45 focus:border-[#161412] focus:outline-none"
                        />
                      )}
                    </div>
                  </div>

                  {/* CARD 2: DURASI & TANGGAL / RENTANG TANGGAL */}
                  <div className="rounded-xl border-2 border-[#161412]/15 bg-[#F6EFE2]/65 p-3 sm:rounded-2xl sm:p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#161412] uppercase">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#C92A2A] text-[9px] text-white">
                          2
                        </span>
                        Durasi &amp; {boothDays >= 2 ? 'Rentang Tanggal' : 'Tanggal Acara'}
                      </p>

                      <div className="inline-flex items-center overflow-hidden rounded-xl border-2 border-[#161412] bg-[#FFFDF9] shadow-[2px_2px_0px_#161412]">
                        <button
                          type="button"
                          onClick={() => handleSetBoothDays(boothDays - 1)}
                          aria-label="Kurangi hari sewa"
                          className="flex h-7 w-7 cursor-pointer items-center justify-center border-r-2 border-[#161412] bg-[#F6EFE2] text-[#161412] transition hover:bg-[#EAA221]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 font-mono-receipt text-xs font-black text-[#161412]">
                          {boothDays} HARI
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSetBoothDays(boothDays + 1)}
                          aria-label="Tambah hari sewa"
                          className="flex h-7 w-7 cursor-pointer items-center justify-center border-l-2 border-[#161412] bg-[#EAA221] text-[#161412] transition hover:bg-[#F7BE38]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 grid grid-cols-4 gap-1.5">
                      {BOOTH_DAY_PRESETS.map((days) => {
                        const active = boothDays === days;
                        return (
                          <button
                            key={days}
                            type="button"
                            onClick={() => handleSetBoothDays(days)}
                            className={`cursor-pointer rounded-lg border-2 py-1 font-mono-receipt text-[10.5px] font-extrabold transition ${active
                              ? 'border-[#161412] bg-[#161412] text-[#F7BE38]'
                              : 'border-[#161412]/20 bg-[#FFFDF9] text-[#161412] hover:border-[#161412]'
                              }`}
                          >
                            {days} Hari
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-2.5 border-t border-dashed border-[#161412]/15 pt-2.5">
                      {boothDays >= 2 ? (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="booth-start-date"
                              className="flex items-center gap-1 font-mono-receipt text-[9.5px] font-extrabold text-[#161412]/70 uppercase"
                            >
                              <Calendar className="h-3 w-3 text-[#C92A2A]" />
                              Tanggal Mulai
                            </label>
                            <input
                              id="booth-start-date"
                              type="date"
                              min={TODAY_ISO}
                              value={boothStartDate}
                              onChange={(e) => handleBoothStartDateChange(e.target.value)}
                              className="mt-1 w-full rounded-xl border-2 border-[#161412]/20 bg-[#FFFDF9] px-3 py-1.5 text-xs font-bold text-[#161412] focus:border-[#161412] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="booth-end-date"
                              className="flex items-center gap-1 font-mono-receipt text-[9.5px] font-extrabold text-[#161412]/70 uppercase"
                            >
                              <Calendar className="h-3 w-3 text-[#C92A2A]" />
                              Tanggal Selesai
                            </label>
                            <input
                              id="booth-end-date"
                              type="date"
                              min={boothStartDate ? addDaysIso(boothStartDate, 1) : TODAY_ISO}
                              value={boothEndDate}
                              onChange={(e) => handleBoothEndDateChange(e.target.value)}
                              className="mt-1 w-full rounded-xl border-2 border-[#161412]/20 bg-[#FFFDF9] px-3 py-1.5 text-xs font-bold text-[#161412] focus:border-[#161412] focus:outline-none"
                            />
                          </div>
                        </div>
                      ) : (
                        <div>
                          <label
                            htmlFor="booth-single-date"
                            className="flex items-center gap-1 font-mono-receipt text-[9.5px] font-extrabold text-[#161412]/70 uppercase"
                          >
                            <Calendar className="h-3 w-3 text-[#C92A2A]" />
                            Tanggal Pelaksanaan
                          </label>
                          <input
                            id="booth-single-date"
                            type="date"
                            min={TODAY_ISO}
                            value={boothStartDate}
                            onChange={(e) => handleBoothStartDateChange(e.target.value)}
                            className="mt-1 w-full rounded-xl border-2 border-[#161412]/20 bg-[#FFFDF9] px-3 py-1.5 text-xs font-bold text-[#161412] focus:border-[#161412] focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMobileEventTab('slip')}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#C92A2A] py-2.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-md lg:hidden"
                  >
                    Lihat 7 Menu Live &amp; Ajukan Booth →
                  </button>
                </div>
              ) : (
                /* ============================================================ */
                /* PESAN BOX ACARA — SIMPLE, LOGICAL 3-STEP FORM (ZERO CLUTTER) */
                /* ============================================================ */
                <div className="mt-3 space-y-3 sm:mt-4 sm:space-y-3.5">
                  {/* STEP 1: DATA & JADWAL ACARA */}
                  <div className="rounded-xl border-2 border-[#161412]/15 bg-[#F6EFE2]/65 p-3 sm:rounded-2xl sm:p-3.5">
                    <p className="mb-2.5 flex items-center gap-1.5 font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#161412] uppercase">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#161412] text-[9px] text-[#F7BE38]">
                        1
                      </span>
                      Jadwal &amp; Nama Pemesan
                    </p>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="event-name"
                          className="block font-mono-receipt text-[9.5px] font-extrabold text-[#161412]/70 uppercase"
                        >
                          Nama Pemesan / Acara
                        </label>
                        <input
                          id="event-name"
                          type="text"
                          value={eventName}
                          onChange={(e) => setEventName(e.target.value)}
                          placeholder="cth: Raka / Pensi SMKN 4 Bandung"
                          className="mt-1 w-full rounded-xl border-2 border-[#161412]/20 bg-[#FFFDF9] px-3 py-2 text-xs font-bold text-[#161412] placeholder:font-normal placeholder:text-[#161412]/40 focus:border-[#161412] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="event-date"
                          className="flex items-center gap-1 font-mono-receipt text-[9.5px] font-extrabold text-[#161412]/70 uppercase"
                        >
                          <Calendar className="h-3 w-3 text-[#C92A2A]" />
                          Tanggal Acara
                        </label>
                        <input
                          id="event-date"
                          type="date"
                          min={TODAY_ISO}
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="mt-1 w-full rounded-xl border-2 border-[#161412]/20 bg-[#FFFDF9] px-3 py-2 text-xs font-bold text-[#161412] focus:border-[#161412] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="event-time"
                          className="flex items-center gap-1 font-mono-receipt text-[9.5px] font-extrabold text-[#161412]/70 uppercase"
                        >
                          <Clock className="h-3 w-3 text-[#C92A2A]" />
                          Jam Siap
                        </label>
                        <input
                          id="event-time"
                          type="time"
                          value={eventTime}
                          onChange={(e) => setEventTime(e.target.value)}
                          className="mt-1 w-full rounded-xl border-2 border-[#161412]/20 bg-[#FFFDF9] px-3 py-2 text-xs font-bold text-[#161412] focus:border-[#161412] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* STEP 2: PENGAMBILAN & CABANG (SINGLE PLACE — NO DUPLICATE!) */}
                  <div className="rounded-xl border-2 border-[#161412]/15 bg-[#F6EFE2]/65 p-3 sm:rounded-2xl sm:p-3.5">
                    <p className="mb-2.5 flex items-center gap-1.5 font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#161412] uppercase">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#161412] text-[9px] text-[#F7BE38]">
                        2
                      </span>
                      Cara Pengambilan &amp; Cabang
                    </p>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setBoxDeliveryType('pickup')}
                        className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 py-2 text-[11px] font-extrabold transition ${boxDeliveryType === 'pickup'
                          ? 'border-[#161412] bg-[#161412] text-[#F7BE38]'
                          : 'border-[#161412]/20 bg-[#FFFDF9] text-[#161412]/75 hover:border-[#161412]'
                          }`}
                      >
                        <Store className="h-3.5 w-3.5" />
                        Ambil di Cabang
                      </button>
                      <button
                        type="button"
                        onClick={() => setBoxDeliveryType('delivery')}
                        className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 py-2 text-[11px] font-extrabold transition ${boxDeliveryType === 'delivery'
                          ? 'border-[#161412] bg-[#161412] text-[#F7BE38]'
                          : 'border-[#161412]/20 bg-[#FFFDF9] text-[#161412]/75 hover:border-[#161412]'
                          }`}
                      >
                        <Truck className="h-3.5 w-3.5" />
                        Antar ke Lokasi
                      </button>
                    </div>

                    <div className="mt-2.5 space-y-2">
                      <div>
                        <label
                          htmlFor="event-branch"
                          className="block font-mono-receipt text-[9.5px] font-extrabold text-[#161412]/70 uppercase"
                        >
                          {boxDeliveryType === 'pickup' ? 'Pilih Cabang Pengambilan' : 'Dikirim dari Cabang'}
                        </label>
                        <select
                          id="event-branch"
                          value={selectedBranch.id}
                          onChange={(e) => setSelectedBranchId(e.target.value)}
                          className="mt-1 w-full rounded-xl border-2 border-[#161412]/25 bg-[#FFFDF9] px-3 py-2 text-xs font-extrabold text-[#161412] focus:border-[#161412] focus:outline-none"
                        >
                          {KHANTAKO_BRANCHES.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name} ({b.hours})
                            </option>
                          ))}
                        </select>
                      </div>

                      {boxDeliveryType === 'delivery' ? (
                        <div>
                          <label
                            htmlFor="event-location"
                            className="block font-mono-receipt text-[9.5px] font-extrabold text-[#161412]/70 uppercase"
                          >
                            Alamat Lengkap Lokasi Acara
                          </label>
                          <input
                            id="event-location"
                            type="text"
                            value={eventLocation}
                            onChange={(e) => setEventLocation(e.target.value)}
                            placeholder="cth: Jl. Kliningan No. 6, Gedung Aula Lt. 2, Bandung"
                            className="mt-1 w-full rounded-xl border-2 border-[#161412]/20 bg-[#FFFDF9] px-3 py-2 text-xs font-bold text-[#161412] placeholder:font-normal placeholder:text-[#161412]/40 focus:border-[#161412] focus:outline-none"
                          />
                          <p className="mt-1 text-[10px] text-[#161412]/60">
                            Lokasi pengantaran bebas sesuai permintaan acara — penyesuaian ongkir
                            dikonfirmasi lewat WhatsApp.
                          </p>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 rounded-xl border border-emerald-700/30 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-900">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                          <span>
                            Ambil langsung di <strong>{selectedBranch.name}</strong> (
                            {selectedBranch.hours})
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Mobile Quick-Jump to Menu Selection */}
                  <button
                    type="button"
                    onClick={() => setMobileEventTab('slip')}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#C92A2A] py-2.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-md lg:hidden"
                  >
                    Lanjut Pilih Menu ({formatRupiah(summary.totalPrice)}) →
                  </button>
                </div>
              )}
            </motion.div>

            {/* RIGHT: READ-ONLY 7-MENU LIVE (BOOTH) | CLEAN MENU & SAUCE PICKER (BOX) */}
            <motion.div
              initial={{ opacity: 0, x: 24, y: 28, scale: 0.97 }}
              whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 'some' }}
              transition={{ duration: 0.72, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className={`flex flex-col rounded-2xl border-2 border-[#161412] bg-[#1A1614] p-4 text-[#FFFDF9] shadow-[6px_6px_0px_#EAA221] will-change-transform sm:p-5 lg:col-span-7 lg:flex lg:h-full ${mobileEventTab === 'slip' ? 'flex' : 'hidden'
                }`}
            >
              {serviceMode === 'booth' ? (
                /* ============================================================ */
                /* SEWA BOOTH LIVE — READ-ONLY MENU DESCRIPTIONS (ZERO ACTIONS) */
                /* ============================================================ */
                <div className="flex h-full flex-col">
                  <div className="shrink-0 border-b-2 border-dashed border-white/20 pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-mono-receipt text-[10px] font-bold tracking-[0.2em] text-[#F7BE38] uppercase">
                        <Building2 className="h-3.5 w-3.5 text-[#EAA221]" />
                        SEWA BOOTH LIVE-COOKING
                      </span>
                      <span className="rounded bg-[#C92A2A] px-2 py-0.5 font-mono-receipt text-[9px] font-extrabold text-white uppercase">
                        7 MENU MASAK LANGSUNG
                      </span>
                    </div>
                    <h3 className="font-display mt-1.5 text-2xl tracking-wide uppercase sm:text-3xl">
                      MENU LIVE DI BOOTH KHANTAKO
                    </h3>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-[#E9DEC9]/75 sm:text-xs">
                      Semua menu berikut siap dimasak segar langsung di lokasi acaramu — lengkap
                      dengan kru masak &amp; perlengkapan stand KHANTAKO.
                    </p>
                  </div>

                  <div className="mt-3 lg:relative lg:min-h-[220px] lg:flex-1">
                    <div className="menu-scroll max-h-[310px] space-y-2 overflow-y-auto pr-1 lg:absolute lg:inset-0 lg:max-h-none">
                      {MENU_ITEMS.map((item) => {
                        const minP = item.variants[0]?.price ?? 10000;
                        const maxP = item.variants[item.variants.length - 1]?.price ?? minP;
                        const priceInfo =
                          minP === maxP ? formatK(minP) : `${formatK(minP)} – ${formatK(maxP)}`;

                        return (
                          <div
                            key={item.id}
                            className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-2.5 sm:p-3"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-12 w-12 shrink-0 rounded-full border-2 border-[#EAA221]/55 object-cover shadow-md sm:h-13 sm:w-13"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <div className="flex items-center gap-1.5">
                                  <h4 className="font-display text-base leading-none tracking-wide text-[#FFFDF9] uppercase sm:text-lg">
                                    {item.name}
                                  </h4>
                                  <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono-receipt text-[8.5px] font-bold text-[#F7BE38] uppercase">
                                    {item.origin}
                                  </span>
                                </div>
                                <span className="font-mono-receipt text-[10px] font-bold text-[#E9DEC9]/75">
                                  {priceInfo}
                                </span>
                              </div>
                              <p className="mt-1 text-[11px] leading-snug font-medium text-[#E9DEC9]/90">
                                {item.tastingNote}
                              </p>
                              <p className="mt-1 line-clamp-1 font-mono-receipt text-[9.5px] text-[#E9DEC9]/55">
                                {item.filling}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-3.5 shrink-0">
                    {/* Live Summary of Filled Booth Brief */}
                    <div className="rounded-xl border border-[#EAA221]/35 bg-[#EAA221]/[0.08] p-3">
                      <div className="flex items-center justify-between gap-2 border-b border-dashed border-white/15 pb-2">
                        <span className="font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#F7BE38] uppercase">
                          Ringkasan Pengajuan Booth
                        </span>
                        <span className="font-mono-receipt text-[10px] text-[#E9DEC9]/75">
                          Tim Event Pusat • {WHATSAPP_DISPLAY}
                        </span>
                      </div>

                      <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
                        <div className="col-span-2">
                          <span className="block font-mono-receipt text-[9px] text-white/50 uppercase">
                            Nama Pemesan / Acara
                          </span>
                          <span className="block truncate font-extrabold text-[#FFFDF9]">
                            {eventName.trim() || 'Belum diisi'}
                          </span>
                        </div>
                        <div>
                          <span className="block font-mono-receipt text-[9px] text-white/50 uppercase">
                            Format Acara
                          </span>
                          <span className="block truncate font-extrabold text-[#FFFDF9]">
                            {resolvedBoothFormat}
                          </span>
                        </div>
                        <div>
                          <span className="block font-mono-receipt text-[9px] text-white/50 uppercase">
                            Perkiraan Tamu
                          </span>
                          <span className="font-extrabold text-[#F7BE38]">{guestCount} Orang</span>
                        </div>
                        <div>
                          <span className="block font-mono-receipt text-[9px] text-white/50 uppercase">
                            Durasi &amp; Tanggal
                          </span>
                          <span className="font-extrabold text-[#FFFDF9]">
                            {boothDays} Hari · {boothDateRangeLabel}
                          </span>
                        </div>
                        <div>
                          <span className="block font-mono-receipt text-[9px] text-white/50 uppercase">
                            Lokasi Acara
                          </span>
                          <span className="block truncate font-extrabold text-[#FFFDF9]">
                            {boothLocation.trim() || 'Belum diisi'}
                          </span>
                        </div>
                      </div>

                      <p className="mt-2.5 border-t border-dashed border-white/15 pt-2 font-mono-receipt text-[10px] font-bold text-[#F7BE38]/90">
                        Pembayaran &amp; rincian paket diatur langsung lewat chat WhatsApp.
                      </p>
                    </div>

                    <div className="mt-3.5 space-y-2">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-lg transition hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Ajukan Sewa Booth via WA
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setWaPreviewOpen(true)}
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#EAA221]/45 bg-[#EAA221]/12 px-3 py-2 text-[11px] font-extrabold tracking-wider text-[#F7BE38] uppercase transition hover:bg-[#EAA221] hover:text-[#161412]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Preview WA
                        </button>

                        <button
                          type="button"
                          onClick={handleCopyProposal}
                          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-3 py-2 text-[11px] font-extrabold tracking-wider uppercase transition ${copiedProposal
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                            : 'border-white/25 bg-white/[0.06] text-[#FFFDF9] hover:border-[#EAA221] hover:text-[#F7BE38]'
                            }`}
                        >
                          {copiedProposal ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Tersalin!
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Salin Rincian
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* ============================================================ */
                /* PESAN BOX ACARA — CLEAN MENU PICKER WITH SEPARATE SAUCE!     */
                /* ============================================================ */
                <div className="flex h-full flex-col">
                  <div className="shrink-0 flex flex-wrap items-start justify-between gap-2 border-b-2 border-dashed border-white/20 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-receipt text-[10px] font-bold tracking-[0.2em] text-[#F7BE38] uppercase">
                          PILIH MENU BOX ACARA
                        </span>
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono-receipt text-[9px] font-bold text-[#E9DEC9]">
                          HARGA LAPAK
                        </span>
                      </div>
                      <h3 className="font-display mt-1 text-2xl tracking-wide uppercase sm:text-3xl">
                        UNTUK {guestCount} TAMU
                      </h3>
                    </div>

                    {summary.rows.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setBoxLines([]);
                          setQtyDrafts({});
                        }}
                        className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono-receipt text-[10px] font-bold text-white/65 transition hover:border-rose-400/50 hover:text-rose-300"
                      >
                        Kosongkan
                      </button>
                    )}
                  </div>

                  {/* Clean Filter Tabs */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-full border border-white/15 bg-black/30 p-0.5 text-[10.5px] font-extrabold">
                      <button
                        type="button"
                        onClick={() => setMenuViewFilter('semua')}
                        className={`cursor-pointer rounded-full px-3 py-1 transition ${menuViewFilter === 'semua'
                          ? 'bg-[#EAA221] text-[#161412]'
                          : 'text-[#E9DEC9]/75 hover:text-white'
                          }`}
                      >
                        Semua Menu ({MENU_ITEMS.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setMenuViewFilter('dipilih')}
                        className={`cursor-pointer rounded-full px-3 py-1 transition ${menuViewFilter === 'dipilih'
                          ? 'bg-[#EAA221] text-[#161412]'
                          : 'text-[#E9DEC9]/75 hover:text-white'
                          }`}
                      >
                        Dipilih ({summary.selectedMenuCount})
                      </button>
                    </div>
                    <span className="hidden font-mono-receipt text-[9.5px] text-white/50 sm:inline">
                      {summary.rows.length > 0
                        ? `${summary.rows.length} baris varian · bisa campur per menu`
                        : 'Klik + Tambah untuk atur varian & saus'}
                    </span>
                  </div>

                  {/* Clean 7-Menu List — matches left column height to the exact pixel on desktop! */}
                  <div className="mt-3 lg:relative lg:min-h-[250px] lg:flex-1">
                    <div className="menu-scroll max-h-[340px] space-y-2.5 overflow-y-auto pr-1 lg:absolute lg:inset-0 lg:max-h-none">
                      {visibleBoxMenus.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-white/20 py-8 text-center">
                          <p className="text-xs font-bold text-[#E9DEC9]/80">
                            Belum ada menu dipilih.
                          </p>
                          <button
                            type="button"
                            onClick={() => setMenuViewFilter('semua')}
                            className="mt-2 cursor-pointer rounded-full bg-[#EAA221] px-4 py-1.5 text-[11px] font-extrabold text-[#161412]"
                          >
                            Lihat Semua 7 Menu
                          </button>
                        </div>
                      ) : (
                        visibleBoxMenus.map((menu) => {
                          const menuLines = linesByMenuId.get(menu.id) ?? [];
                          const isSelected = menuLines.length > 0;
                          const minPrice = Math.min(...menu.variants.map((v) => v.price));
                          const fillingOptions = getFillingOptions(menu);
                          const sauceOptions = getSauceOptions(menu);
                          const hasVariantSelect = menu.variants.length > 1;
                          const colCount =
                            (hasVariantSelect ? 1 : 0) +
                            (fillingOptions ? 1 : 0) +
                            (sauceOptions ? 1 : 0);

                          const menuTotalQty = menuLines.reduce((sum, l) => sum + l.qty, 0);
                          const menuSubtotal = menuLines.reduce((sum, l) => {
                            const v =
                              menu.variants.find((vr) => vr.id === l.variantId) ??
                              menu.variants[0];
                            return sum + l.qty * v.price;
                          }, 0);
                          const addButtonLabel =
                            menu.id === 'takoyaki' ? 'Tambah Box' : 'Tambah Varian';

                          return (
                            <div
                              key={menu.id}
                              className={`rounded-xl border p-3 transition ${isSelected
                                ? 'border-[#EAA221]/60 bg-[#EAA221]/[0.08]'
                                : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                                }`}
                            >
                              {/* Menu Header: Thumbnail + Name + Summary + Add Variant/Box Button */}
                              <div className="flex items-center justify-between gap-2.5">
                                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                  <img
                                    src={menu.image}
                                    alt={menu.name}
                                    className={`h-10 w-10 shrink-0 rounded-xl border object-cover sm:h-11 sm:w-11 ${isSelected ? 'border-[#EAA221]' : 'border-white/20 opacity-85'
                                      }`}
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-extrabold text-[#FFFDF9] sm:text-[13.5px]">
                                      {menu.name}
                                    </p>
                                    <p className="mt-0.5 truncate font-mono-receipt text-[10px] font-bold text-[#F7BE38] sm:text-[10.5px]">
                                      {isSelected
                                        ? `${menuLines.length} baris · ${menuTotalQty} box/porsi · ${formatRupiah(menuSubtotal)}`
                                        : `Mulai ${formatRupiah(minPrice)}`}
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => addMenuLine(menu)}
                                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-[10.5px] font-extrabold transition sm:px-3.5 sm:text-[11px] ${isSelected
                                    ? 'border-[#EAA221] bg-[#EAA221] text-[#161412] hover:bg-[#F7BE38]'
                                    : 'border-[#EAA221]/55 bg-[#EAA221]/15 text-[#F7BE38] hover:bg-[#EAA221] hover:text-[#161412]'
                                    }`}
                                >
                                  <Plus className="h-3 w-3" />
                                  {addButtonLabel}
                                </button>
                              </div>

                              {/* Multi-Line Order Rows (ONLY when menu has 1 or more lines) */}
                              {isSelected && (
                                <div className="mt-2.5 space-y-2 border-t border-white/10 pt-2.5">
                                  {menuLines.map((line, lineIdx) => {
                                    const currentVariant =
                                      menu.variants.find((v) => v.id === line.variantId) ??
                                      menu.variants[0];
                                    const currentVariantLabel = getEventVariantLabel(
                                      menu,
                                      currentVariant.label
                                    );
                                    const lineTotal = line.qty * currentVariant.price;

                                    return (
                                      <div
                                        key={line.lineId}
                                        className="rounded-lg border border-white/12 bg-[#14110F]/80 p-2.5"
                                      >
                                        {/* Row Top Bar: Index + Subtotal | Qty Stepper + Delete */}
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <div className="flex min-w-0 items-center gap-1.5">
                                            <span className="inline-flex shrink-0 items-center rounded bg-[#EAA221]/20 px-1.5 py-0.5 font-mono-receipt text-[9px] font-extrabold text-[#F7BE38] uppercase">
                                              #{lineIdx + 1}
                                            </span>
                                            <span className="truncate font-mono-receipt text-[10.5px] font-bold text-[#E9DEC9]">
                                              {currentVariantLabel} ×{line.qty}
                                            </span>
                                            <span className="font-mono-receipt text-[10.5px] font-extrabold text-[#F7BE38]">
                                              = {formatRupiah(lineTotal)}
                                            </span>
                                          </div>

                                          <div className="flex shrink-0 items-center gap-1.5">
                                            <div className="inline-flex items-center rounded-lg border border-[#EAA221]/50 bg-[#26201D]">
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  clearQtyDraft(line.lineId);
                                                  setLineQty(line.lineId, line.qty - 1);
                                                }}
                                                aria-label={`Kurangi ${menu.name} baris ${lineIdx + 1}`}
                                                className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#E9DEC9] transition hover:bg-white/10 hover:text-white"
                                              >
                                                <Minus className="h-3 w-3" />
                                              </button>
                                              <input
                                                type="text"
                                                inputMode="numeric"
                                                aria-label={`Jumlah ${menu.name} baris ${lineIdx + 1}`}
                                                value={qtyDrafts[line.lineId] ?? String(line.qty)}
                                                onFocus={(e) => e.currentTarget.select()}
                                                onChange={(e) =>
                                                  handleQtyInputChange(line.lineId, e.target.value)
                                                }
                                                onBlur={() => handleQtyInputBlur(line.lineId)}
                                                onKeyDown={(e) => {
                                                  if (e.key === 'Enter') e.currentTarget.blur();
                                                }}
                                                className="w-10 bg-transparent text-center font-mono-receipt text-[11.5px] font-black text-[#FFFDF9] focus:outline-none"
                                              />
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  clearQtyDraft(line.lineId);
                                                  setLineQty(line.lineId, line.qty + 1);
                                                }}
                                                aria-label={`Tambah ${menu.name} baris ${lineIdx + 1}`}
                                                className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#F7BE38] transition hover:bg-[#EAA221]/25"
                                              >
                                                <Plus className="h-3 w-3" />
                                              </button>
                                            </div>

                                            <button
                                              type="button"
                                              onClick={() => removeBoxLine(line.lineId)}
                                              aria-label={`Hapus ${menu.name} baris ${lineIdx + 1}`}
                                              title="Hapus baris"
                                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-white/60 transition hover:border-rose-400/60 hover:bg-rose-500/15 hover:text-rose-300"
                                            >
                                              <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                          </div>
                                        </div>

                                        {/* Row Option Dropdowns: Varian/Box -> Isian -> Saus */}
                                        <div
                                          className={`mt-2 grid gap-2 ${colCount >= 3
                                            ? 'grid-cols-1 sm:grid-cols-3'
                                            : colCount === 2
                                              ? 'grid-cols-1 sm:grid-cols-2'
                                              : 'grid-cols-1 sm:grid-cols-2'
                                            }`}
                                        >
                                          {/* 1. VARIAN / BOX DROPDOWN */}
                                          {hasVariantSelect && (
                                            <div>
                                              <label className="mb-1 block font-mono-receipt text-[8.5px] font-bold tracking-wider text-white/55 uppercase">
                                                {menu.id === 'takoyaki' ? 'Ukuran Box' : 'Varian / Porsi'}
                                              </label>
                                              <select
                                                aria-label={`Varian ${menu.name} baris ${lineIdx + 1}`}
                                                value={currentVariant.id}
                                                onChange={(e) =>
                                                  updateBoxLine(line.lineId, {
                                                    variantId: e.target.value,
                                                  })
                                                }
                                                className="w-full rounded-lg border border-[#EAA221]/40 bg-[#26201D] px-2.5 py-1.5 text-[11px] font-bold text-[#F7BE38] focus:border-[#EAA221] focus:outline-none"
                                              >
                                                {menu.variants.map((v) => (
                                                  <option key={v.id} value={v.id}>
                                                    {getEventVariantLabel(menu, v.label)} ({formatK(v.price)})
                                                  </option>
                                                ))}
                                              </select>
                                            </div>
                                          )}

                                          {/* 2. ISIAN / RASA DROPDOWN */}
                                          {fillingOptions && (
                                            <div>
                                              <label className="mb-1 block font-mono-receipt text-[8.5px] font-bold tracking-wider text-white/55 uppercase">
                                                Pilihan Isian
                                              </label>
                                              <select
                                                aria-label={`Isian ${menu.name} baris ${lineIdx + 1}`}
                                                value={line.filling ?? fillingOptions[0]}
                                                onChange={(e) =>
                                                  updateBoxLine(line.lineId, {
                                                    filling: e.target.value,
                                                  })
                                                }
                                                className="w-full rounded-lg border border-white/20 bg-[#26201D] px-2.5 py-1.5 text-[11px] font-semibold text-[#FFFDF9] focus:border-[#EAA221] focus:outline-none"
                                              >
                                                {fillingOptions.map((opt) => (
                                                  <option key={opt} value={opt}>
                                                    {opt}
                                                  </option>
                                                ))}
                                              </select>
                                            </div>
                                          )}

                                          {/* 3. SAUS DROPDOWN or Tanpa Saus note */}
                                          {sauceOptions ? (
                                            <div>
                                              <label className="mb-1 block font-mono-receipt text-[8.5px] font-bold tracking-wider text-white/55 uppercase">
                                                Pilihan Saus
                                              </label>
                                              <select
                                                aria-label={`Saus ${menu.name} baris ${lineIdx + 1}`}
                                                value={line.sauce ?? sauceOptions[0]}
                                                onChange={(e) =>
                                                  updateBoxLine(line.lineId, {
                                                    sauce: e.target.value,
                                                  })
                                                }
                                                className="w-full rounded-lg border border-white/20 bg-[#26201D] px-2.5 py-1.5 text-[11px] font-semibold text-[#E9DEC9] focus:border-[#EAA221] focus:outline-none"
                                              >
                                                {sauceOptions.map((opt) => (
                                                  <option key={opt} value={opt}>
                                                    {opt}
                                                  </option>
                                                ))}
                                              </select>
                                            </div>
                                          ) : (
                                            <div className="flex flex-col justify-end">
                                              <span className="mb-1 block font-mono-receipt text-[8.5px] font-bold tracking-wider text-white/55 uppercase">
                                                Saus
                                              </span>
                                              <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-[#E9DEC9]/70">
                                                Tanpa Saus (Dipanggang Hangat)
                                              </span>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="mt-3.5 shrink-0">
                    {/* Estimated Totals (Tanpa Harga per Tamu) */}
                    <div className="flex flex-wrap items-end justify-between gap-3 border-t-2 border-dashed border-white/20 pt-3.5">
                      <div>
                        <p className="font-mono-receipt text-[10px] font-bold tracking-widest text-[#E9DEC9]/60 uppercase">
                          ESTIMASI TOTAL ({summary.totalBoxes} BOX/PORSI)
                        </p>
                        <p className="font-mono-receipt mt-0.5 text-2xl font-extrabold text-[#F7BE38] sm:text-3xl">
                          {formatRupiah(summary.totalPrice)}
                        </p>
                      </div>
                      <span className="rounded-lg border border-white/15 bg-[#241F1B] px-3 py-1.5 font-mono-receipt text-[10px] font-bold text-[#E9DEC9]/80">
                        Harga asli lapak • Pembayaran diatur via WA
                      </span>
                    </div>

                    {/* Clean Actions: Send WA + Preview WA + Copy (Tanpa "Masukkan ke Nampan") */}
                    <div className="mt-3.5 space-y-2">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-lg transition hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Kirim Pesanan via WA
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setWaPreviewOpen(true)}
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#EAA221]/45 bg-[#EAA221]/12 px-3 py-2 text-[11px] font-extrabold tracking-wider text-[#F7BE38] uppercase transition hover:bg-[#EAA221] hover:text-[#161412]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Preview WA
                        </button>

                        <button
                          type="button"
                          onClick={handleCopyProposal}
                          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-3 py-2 text-[11px] font-extrabold tracking-wider uppercase transition ${copiedProposal
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                            : 'border-white/25 bg-white/[0.06] text-[#FFFDF9] hover:border-[#EAA221] hover:text-[#F7BE38]'
                            }`}
                        >
                          {copiedProposal ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Tersalin!
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Salin Rincian
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* WHATSAPP MESSAGE PREVIEW MODAL */}
      <AnimatePresence>
        {waPreviewOpen && (
          <div className="fixed inset-0 z-[92] flex items-end justify-center p-2.5 sm:items-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWaPreviewOpen(false)}
              className="absolute inset-0 bg-[#161412]/75 backdrop-blur-sm"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Preview Pesan WhatsApp"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex max-h-[86svh] w-full max-w-md flex-col overflow-hidden rounded-3xl border-2 border-[#161412] bg-[#ECE5DD] shadow-[0_24px_75px_rgba(0,0,0,0.6)]"
            >
              {/* Authentic WhatsApp Header */}
              <div className="flex shrink-0 items-center justify-between gap-3 bg-[#075E54] px-4 py-3 text-white">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFFDF9] p-1 shadow-sm">
                    <img
                      src="/images/khantako-logo.png"
                      alt="Khantako"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold tracking-wide">
                      {serviceMode === 'booth'
                        ? 'KHANTAKO Event Pusat'
                        : `KHANTAKO ${selectedBranch.name}`}
                    </p>
                    <p className="font-mono-receipt text-[10px] text-white/80">
                      {serviceMode === 'booth'
                        ? WHATSAPP_DISPLAY
                        : selectedBranch.whatsappDisplay}{' '}
                      • Preview Pesan WA
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setWaPreviewOpen(false)}
                  aria-label="Tutup preview"
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* WhatsApp Chat Bubble Preview Area */}
              <div className="menu-scroll flex-1 overflow-y-auto px-3.5 py-4">
                <div className="mb-3 text-center">
                  <span className="inline-block rounded-full bg-[#161412]/10 px-3 py-0.5 font-mono-receipt text-[9.5px] font-bold text-[#161412]/70 uppercase">
                    Preview Teks Otomatis
                  </span>
                </div>

                <div className="ml-auto max-w-[95%] rounded-2xl rounded-tr-xs border border-[#b7df9b] bg-[#DCF8C6] px-3.5 py-2.5 text-[#111B21] shadow-sm">
                  <div className="space-y-0.5 text-[11.5px] leading-relaxed sm:text-xs">
                    {formattedPlanText.split('\n').map((line, idx) => {
                      if (!line.trim()) {
                        return <div key={idx} className="h-2" />;
                      }
                      const parts = line.split(/(\*[^*]+\*)/g);
                      return (
                        <p key={idx} className="break-words">
                          {parts.map((part, pIdx) =>
                            part.startsWith('*') && part.endsWith('*') ? (
                              <strong key={pIdx} className="font-extrabold">
                                {part.slice(1, -1)}
                              </strong>
                            ) : (
                              <React.Fragment key={pIdx}>{part}</React.Fragment>
                            )
                          )}
                        </p>
                      );
                    })}
                  </div>

                  <div className="mt-1.5 flex items-center justify-end gap-1 font-mono-receipt text-[9.5px] text-[#667781]">
                    <span>Siap kirim</span>
                    <CheckCheck className="h-3.5 w-3.5 text-[#53BDEB]" />
                  </div>
                </div>
              </div>

              {/* Preview Modal Actions */}
              <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-[#161412]/10 bg-[#F7F3EC] p-3">
                <button
                  type="button"
                  onClick={handleCopyProposal}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#161412]/20 bg-white px-3 py-2.5 text-[11px] font-extrabold tracking-wider text-[#161412] uppercase transition hover:border-[#161412]"
                >
                  {copiedProposal ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Tersalin!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Salin Teks
                    </>
                  )}
                </button>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-3 py-2.5 text-[11px] font-extrabold tracking-wider text-white uppercase shadow-md transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Kirim ke WA
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
