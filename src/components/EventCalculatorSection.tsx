import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  AlertCircle,
  Building2,
  Cake,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Flame,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  Truck,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { KHANTAKO_BRANCHES, useCart } from '../context/CartContext';
import { MENU_ITEMS, type MenuItem, formatK, formatRupiah } from '../data/menuData';

type EventTier = 'hemat' | 'komplit' | 'spesial';
type ServiceMode = 'box' | 'booth';
type CatalogFilter = 'semua' | 'jepang' | 'korea' | 'moza' | 'dimsum-manis';

interface EventLineItem {
  id: string; // unique row key: `${menuId}__${variantId}`
  menuId: string;
  variantId: string;
  qty: number;
  note: string;
}

const VARIANT_SERVINGS: Record<string, { servings: number; measure: string }> = {
  'tako-6': { servings: 1, measure: '6 pcs/box' },
  'tako-10': { servings: 2, measure: '10 pcs/box' },
  'tako-15': { servings: 3, measure: '15 pcs/box' },
  'okono-ori': { servings: 2.5, measure: '1 loyang potong' },
  'okono-moza': { servings: 2.5, measure: '1 loyang moza' },
  'topo-ori': { servings: 1, measure: '1 cup' },
  'topo-odeng': { servings: 1.5, measure: '1 cup odeng' },
  'topo-moza': { servings: 1.5, measure: '1 cup komplit' },
  'corn-full': { servings: 1, measure: '1 tusuk' },
  'corn-sosis': { servings: 1, measure: '1 tusuk' },
  'mac-ori': { servings: 1, measure: '1 bowl' },
  'mac-moza': { servings: 1.5, measure: '1 bowl moza' },
  'bung-2pcs': { servings: 2, measure: '2 pcs kue ikan' },
  'dim-mix': { servings: 2, measure: '4 pcs dimsum' },
  'dim-hisikatsu': { servings: 2, measure: '4 pcs dimsum' },
  'dim-kulit-tahu': { servings: 2, measure: '4 pcs dimsum' },
  'dim-ayam': { servings: 2, measure: '4 pcs dimsum' },
  'dim-nori': { servings: 2, measure: '4 pcs dimsum' },
  'dim-seafood': { servings: 2, measure: '4 pcs dimsum' },
};

const EVENT_TIERS: { id: EventTier; label: string; tagline: string }[] = [
  { id: 'hemat', label: 'Sekolah / OSIS', tagline: 'Tako · Corndog · Bungeo' },
  { id: 'komplit', label: 'Ultah / Arisan', tagline: 'Tako · Dimsum · Bungeo' },
  { id: 'spesial', label: 'Bazar / Event', tagline: 'Mix · Okono · Topokki' },
];

const GUEST_PRESETS = [15, 30, 50, 100, 200, 500];
const BOOTH_DURATIONS = ['2 Jam', '3 Jam', '4 Jam', '6+ Jam'];
const BOX_QUICK_NOTES = [
  'Saus dipisah biar tetap renyah',
  'Tanpa pedas (ramah anak)',
  'Mix semua varian isian',
];
const TODAY_ISO = new Date().toISOString().split('T')[0];

function getDefaultNoteForMenu(menu: MenuItem): string {
  if (menu.fillingOptions && menu.fillingOptions.length > 0) {
    return menu.fillingOptions[menu.fillingOptions.length - 1];
  }
  if (menu.defaultNoteOptions && menu.defaultNoteOptions.length > 0) {
    return menu.defaultNoteOptions[0];
  }
  return 'Saus Lengkap';
}

function getNoteOptionsForMenu(menu: MenuItem): string[] {
  const opts: string[] = [];
  if (menu.fillingOptions) {
    menu.fillingOptions.forEach((f) => opts.push(f));
  }
  if (menu.defaultNoteOptions) {
    menu.defaultNoteOptions.forEach((n) => {
      if (!opts.includes(n)) opts.push(n);
    });
  }
  return opts.length > 0 ? opts : ['Saus Lengkap', 'Tidak Pedas', 'Saus Dipisah'];
}

function buildRecommendedItems(guestCount: number, tier: EventTier): EventLineItem[] {
  const safe = Math.max(1, guestCount);
  if (tier === 'hemat') {
    return [
      {
        id: 'takoyaki__tako-15',
        menuId: 'takoyaki',
        variantId: 'tako-15',
        qty: Math.max(1, Math.ceil(safe / 6)),
        note: 'Mix Rasa',
      },
      {
        id: 'corndog__corn-full',
        menuId: 'corndog',
        variantId: 'corn-full',
        qty: Math.max(2, Math.ceil(safe / 4)),
        note: 'Saus Lengkap (Tomat + Mayo + Pedas)',
      },
      {
        id: 'bungeoppang__bung-2pcs',
        menuId: 'bungeoppang',
        variantId: 'bung-2pcs',
        qty: Math.max(1, Math.ceil(safe / 8)),
        note: 'Mix 2 Rasa',
      },
    ];
  }
  if (tier === 'komplit') {
    return [
      {
        id: 'takoyaki__tako-15',
        menuId: 'takoyaki',
        variantId: 'tako-15',
        qty: Math.max(1, Math.ceil(safe / 6)),
        note: 'Mix Rasa',
      },
      {
        id: 'dimsum__dim-mix',
        menuId: 'dimsum',
        variantId: 'dim-mix',
        qty: Math.max(1, Math.ceil(safe / 5)),
        note: 'Saus Dimsum + Chilli Oil',
      },
      {
        id: 'bungeoppang__bung-2pcs',
        menuId: 'bungeoppang',
        variantId: 'bung-2pcs',
        qty: Math.max(1, Math.ceil(safe / 8)),
        note: 'Mix 2 Rasa',
      },
    ];
  }
  return [
    {
      id: 'takoyaki__tako-15',
      menuId: 'takoyaki',
      variantId: 'tako-15',
      qty: Math.max(1, Math.ceil(safe / 7)),
      note: 'Mix Rasa',
    },
    {
      id: 'okonomiyaki__okono-moza',
      menuId: 'okonomiyaki',
      variantId: 'okono-moza',
      qty: Math.max(1, Math.ceil(safe / 9)),
      note: 'Saus Lengkap (Tomat + Mayo + Pedas)',
    },
    {
      id: 'topokki__topo-odeng',
      menuId: 'topokki',
      variantId: 'topo-odeng',
      qty: Math.max(1, Math.ceil(safe / 7)),
      note: 'Pedas Sedang',
    },
    {
      id: 'dimsum__dim-mix',
      menuId: 'dimsum',
      variantId: 'dim-mix',
      qty: Math.max(1, Math.ceil(safe / 7)),
      note: 'Saus Dimsum + Chilli Oil',
    },
  ];
}

export const EventCalculatorSection: React.FC = () => {
  const { selectedBranchId, setSelectedBranchId, addItem, showToast } = useCart();
  const sectionRef = useRef<HTMLElement>(null);

  const [serviceMode, setServiceMode] = useState<ServiceMode>('box');
  const [guestCount, setGuestCount] = useState<number>(30);
  const [guestInput, setGuestInput] = useState<string>('30');
  const [tier, setTier] = useState<EventTier>('komplit');

  const [customLines, setCustomLines] = useState<EventLineItem[] | null>(null);
  const [catalogOpen, setCatalogOpen] = useState<boolean>(false);
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('semua');
  const [mobileEventTab, setMobileEventTab] = useState<'form' | 'slip'>('form');
  const [showOptionalBrief, setShowOptionalBrief] = useState<boolean>(false);

  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('10:00');
  const [eventLocation, setEventLocation] = useState('');
  const [budgetInput, setBudgetInput] = useState('');

  const [boothDuration, setBoothDuration] = useState<string>('3 Jam');
  const [boothHasPower, setBoothHasPower] = useState<boolean>(true);
  const [boothHasSpace, setBoothHasSpace] = useState<boolean>(true);
  const [boothNeedsTable, setBoothNeedsTable] = useState<boolean>(false);

  const [boxDeliveryType, setBoxDeliveryType] = useState<'pickup' | 'delivery'>('delivery');
  const [selectedDeliveryZone, setSelectedDeliveryZone] = useState<string>(
    KHANTAKO_BRANCHES[0].deliveryZones[0]
  );
  const [selectedBoxNotes, setSelectedBoxNotes] = useState<string[]>([
    'Saus dipisah biar tetap renyah',
  ]);

  const [copiedProposal, setCopiedProposal] = useState(false);
  const [addedToTray, setAddedToTray] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 65, damping: 22 });
  const sheetY = useTransform(smoothScroll, [0, 0.5, 1], [44, 0, -24]);
  const slipY = useTransform(smoothScroll, [0, 0.5, 1], [68, 0, -34]);

  const selectedBranch =
    KHANTAKO_BRANCHES.find((b) => b.id === selectedBranchId) ?? KHANTAKO_BRANCHES[0];

  const activeDeliveryZone = (selectedBranch.deliveryZones as readonly string[]).includes(
    selectedDeliveryZone
  )
    ? selectedDeliveryZone
    : selectedBranch.deliveryZones[0];

  const totalVariantsCount = useMemo(
    () => MENU_ITEMS.reduce((acc, m) => acc + m.variants.length, 0),
    []
  );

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

  const activeLines = useMemo(
    () => customLines ?? buildRecommendedItems(guestCount, tier),
    [customLines, guestCount, tier]
  );

  const summary = useMemo(() => {
    const rows = activeLines
      .map((line) => {
        const menu = MENU_ITEMS.find((m) => m.id === line.menuId);
        if (!menu) return null;
        const variant =
          menu.variants.find((v) => v.id === line.variantId) ?? menu.variants[0];
        const meta = VARIANT_SERVINGS[variant.id] ?? { servings: 1, measure: '1 porsi' };
        return {
          ...line,
          menu,
          variant,
          measure: meta.measure,
          lineTotal: line.qty * variant.price,
          estimatedServings: line.qty * meta.servings,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    const totalPrice = rows.reduce((sum, r) => sum + r.lineTotal, 0);
    const totalBoxes = rows.reduce((sum, r) => sum + r.qty, 0);
    const totalServings = Math.round(rows.reduce((sum, r) => sum + r.estimatedServings, 0));
    const perGuest = rows.length > 0 ? Math.ceil(totalPrice / Math.max(1, guestCount)) : 0;
    const coverageRatio = totalServings / Math.max(1, guestCount);

    let coverageStatus: { label: string; tone: 'good' | 'low' | 'plenty' };
    if (rows.length === 0) {
      coverageStatus = { label: 'Pilih minimal 1 menu', tone: 'low' };
    } else if (coverageRatio < 0.75) {
      coverageStatus = {
        label: `Porsi agak tipis (cukup ±${totalServings} org)`,
        tone: 'low',
      };
    } else if (coverageRatio <= 1.35) {
      coverageStatus = {
        label: `Porsi pas untuk ${guestCount} tamu (±${totalServings} porsi)`,
        tone: 'good',
      };
    } else {
      coverageStatus = {
        label: `Porsi melimpah (±${totalServings} porsi untuk ${guestCount} tamu)`,
        tone: 'plenty',
      };
    }

    const recommendedCrew =
      totalBoxes >= 45 || guestCount >= 120 ? 3 : totalBoxes >= 20 || guestCount >= 50 ? 2 : 1;

    return {
      rows,
      totalPrice,
      totalBoxes,
      totalServings,
      perGuest,
      coverageStatus,
      recommendedCrew,
    };
  }, [activeLines, guestCount]);

  const parsedBudget = useMemo(() => {
    const n = parseInt(budgetInput.replace(/\D/g, ''), 10);
    return !Number.isNaN(n) && n > 0 ? n : null;
  }, [budgetInput]);

  const filteredCatalogMenus = useMemo(() => {
    return MENU_ITEMS.filter((m) => {
      if (catalogFilter === 'semua') return true;
      if (catalogFilter === 'jepang') return m.origin === 'JEPANG';
      if (catalogFilter === 'korea') return m.origin === 'KOREA';
      if (catalogFilter === 'moza') return m.categories.includes('moza');
      if (catalogFilter === 'dimsum-manis')
        return m.category === 'dimsum' || m.category === 'manis';
      return true;
    });
  }, [catalogFilter]);

  const mutateLines = (updater: (prev: EventLineItem[]) => EventLineItem[]) => {
    setCustomLines((prev) => updater(prev ?? buildRecommendedItems(guestCount, tier)));
  };

  const updateRowQty = (rowId: string, nextQty: number) => {
    mutateLines((prev) => {
      if (nextQty <= 0) return prev.filter((r) => r.id !== rowId);
      return prev.map((r) => (r.id === rowId ? { ...r, qty: nextQty } : r));
    });
  };

  const changeRowVariant = (rowId: string, newVariantId: string) => {
    mutateLines((prev) => {
      const target = prev.find((r) => r.id === rowId);
      if (!target) return prev;
      const newId = `${target.menuId}__${newVariantId}`;
      const existing = prev.find((r) => r.id === newId && r.id !== rowId);
      if (existing) {
        return prev
          .filter((r) => r.id !== rowId)
          .map((r) => (r.id === newId ? { ...r, qty: r.qty + target.qty } : r));
      }
      return prev.map((r) =>
        r.id === rowId ? { ...r, id: newId, variantId: newVariantId } : r
      );
    });
  };

  const changeRowNote = (rowId: string, note: string) => {
    mutateLines((prev) => prev.map((r) => (r.id === rowId ? { ...r, note } : r)));
  };

  const addMenuVariantLine = (menu: MenuItem, variantId: string) => {
    const key = `${menu.id}__${variantId}`;
    const defaultAdd = Math.max(1, Math.ceil(guestCount / 15));
    mutateLines((prev) => {
      const existing = prev.find((r) => r.id === key);
      if (existing) {
        return prev.map((r) => (r.id === key ? { ...r, qty: r.qty + defaultAdd } : r));
      }
      return [
        ...prev,
        {
          id: key,
          menuId: menu.id,
          variantId,
          qty: defaultAdd,
          note: getDefaultNoteForMenu(menu),
        },
      ];
    });
    const variant = menu.variants.find((v) => v.id === variantId);
    showToast(`${menu.name} (${variant?.label ?? ''}) ditambahkan ke daftar acara`);
  };

  const handleAutoFitBudget = () => {
    if (!parsedBudget || summary.rows.length === 0 || summary.totalPrice <= parsedBudget) return;
    const ratio = parsedBudget / summary.totalPrice;
    mutateLines((prev) =>
      prev.map((r) => ({
        ...r,
        qty: Math.max(1, Math.floor(r.qty * ratio)),
      }))
    );
    showToast(`Jumlah porsi disesuaikan mendekati budget ${formatRupiah(parsedBudget)}`);
  };

  const handleSelectTier = (nextTier: EventTier) => {
    setTier(nextTier);
    setCustomLines(null);
  };

  const toggleBoxNote = (note: string) => {
    setSelectedBoxNotes((prev) =>
      prev.includes(note) ? prev.filter((n) => n !== note) : [...prev, note]
    );
  };

  const formattedPlanText = useMemo(() => {
    const tierLabel = EVENT_TIERS.find((t) => t.id === tier)?.label ?? 'Acara';
    const serviceLabel =
      serviceMode === 'booth'
        ? `Sewa Booth Live-Cooking (${boothDuration})`
        : `Pesan Box Acara (${boxDeliveryType === 'delivery' ? 'Antar ke Lokasi' : 'Ambil di Cabang'})`;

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
      `Berikut rencana pesanan *${serviceLabel}*:`,
      ``,
      `• Nama Acara / Pemesan: ${eventName.trim() || tierLabel}`,
      `• Tanggal & Jam: ${formattedDate}, pukul ${eventTime || '10:00'} WIB`,
      serviceMode === 'box' && boxDeliveryType === 'pickup'
        ? `• Pengambilan: Ambil langsung di ${selectedBranch.name} (${selectedBranch.hours})`
        : serviceMode === 'box'
          ? `• Wilayah Antar Terdekat: ${activeDeliveryZone} (Detail: ${eventLocation.trim() || 'akan diinfokan'})`
          : `• Lokasi Acara: ${eventLocation.trim() || '(akan diinfokan)'}`,
      `• Perkiraan Tamu: ${guestCount} orang`,
      ``,
      `*Daftar Menu Pilihan (${summary.totalBoxes} box/porsi • ±${summary.totalServings} porsi sajian):*`,
      ...(summary.rows.length > 0
        ? summary.rows.map(
            (r, i) =>
              `${i + 1}. ${r.menu.name} — ${r.variant.label} ×${r.qty} = ${formatRupiah(r.lineTotal)} (${r.note})`
          )
        : ['(Belum ada menu dipilih)']),
      ``,
      `*Estimasi Total: ${formatRupiah(summary.totalPrice)}* (~${formatRupiah(
        summary.perGuest
      )}/tamu • Harga asli lapak)`,
    ];

    if (parsedBudget) {
      const diff = parsedBudget - summary.totalPrice;
      lines.push(
        diff >= 0
          ? `• Target Budget Panitia: ${formatRupiah(parsedBudget)} (Sisa ${formatRupiah(diff)})`
          : `• Target Budget Panitia: ${formatRupiah(parsedBudget)} (Lebih ${formatRupiah(Math.abs(diff))})`
      );
    }

    if (serviceMode === 'booth') {
      lines.push(
        ``,
        `*Detail Kebutuhan Booth Live-Cooking:*`,
        `• Durasi Stand: ${boothDuration} (estimasi ${summary.recommendedCrew} kru)`,
        `• Akses Listrik Standar: ${boothHasPower ? 'Tersedia' : 'Perlu koordinasi'}`,
        `• Area Booth ±2×2 m: ${boothHasSpace ? 'Tersedia' : 'Perlu koordinasi'}`,
        `• Butuh Meja/Tenda Tambahan: ${boothNeedsTable ? 'Ya, mohon dibawakan' : 'Tidak perlu (disediakan panitia)'}`,
        ``,
        `Mohon konfirmasi ketersediaan tanggal & rincian biaya transport/setup booth ya. Terima kasih!`
      );
    } else {
      if (selectedBoxNotes.length > 0) {
        lines.push(`• Catatan Kemasan: ${selectedBoxNotes.join(', ')}`);
      }
      lines.push(
        ``,
        `Mohon konfirmasi ketersediaan tanggal & estimasi waktu penyiapan pesanannya ya. Terima kasih!`
      );
    }

    return lines.join('\n');
  }, [
    activeDeliveryZone,
    boothDuration,
    boothHasPower,
    boothHasSpace,
    boothNeedsTable,
    boxDeliveryType,
    eventDate,
    eventLocation,
    eventName,
    eventTime,
    guestCount,
    parsedBudget,
    selectedBoxNotes,
    selectedBranch.hours,
    selectedBranch.name,
    serviceMode,
    summary,
    tier,
  ]);

  const waUrl = useMemo(
    () =>
      `https://wa.me/${selectedBranch.whatsappNumber}?text=${encodeURIComponent(
        formattedPlanText
      )}`,
    [formattedPlanText, selectedBranch.whatsappNumber]
  );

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

  const handlePushAllToTray = () => {
    if (summary.rows.length === 0) return;
    summary.rows.forEach((row) => {
      const noteText = eventName.trim()
        ? `${row.note} • Acara: ${eventName.trim()}`
        : `${row.note} • Pesanan Acara`;
      addItem(row.menuId, row.variantId, row.qty, noteText);
    });
    setAddedToTray(true);
    showToast(`${summary.totalBoxes} box sajian acara masuk ke Nampan!`);
    setTimeout(() => setAddedToTray(false), 1800);
  };

  return (
    <section
      ref={sectionRef}
      id="paket-acara"
      className="relative overflow-hidden bg-[#F6EFE2] pt-12 pb-10 text-[#161412] sm:pt-24 sm:pb-20"
    >
      {/* Crisp Sculpted Wave Divider from OrderFlowSection (#161412) — ZERO muddy smear! */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -top-[2px] right-0 left-0 z-10 block h-10 w-full sm:h-14"
      >
        <path
          d="M0,-2 L1440,-2 L1440,26 C1120,76 320,76 0,26 Z"
          fill="#161412"
        />
        <path
          d="M0,26 C320,76 1120,76 1440,26"
          fill="none"
          stroke="#EAA221"
          strokeWidth="2.5"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          style={{ y: sheetY }}
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false, amount: 0.1 }}
          transition={{ duration: 0.5 }}
          className="relative rounded-[20px] border-2 border-[#161412] bg-[#FFFDF9] p-3.5 shadow-[5px_5px_0px_#161412] will-change-transform sm:rounded-[28px] sm:p-9 sm:shadow-[10px_10px_0px_#161412]"
        >
          {/* Animated Red Vintage Hanko Booking Stamp */}
          <motion.div
            aria-hidden="true"
            initial={{ scale: 1.7, opacity: 0, rotate: -14 }}
            whileInView={{ scale: 1, opacity: 1, rotate: 3 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ type: 'spring', stiffness: 240, damping: 16, delay: 0.15 }}
            className="pointer-events-none absolute top-5 right-6 hidden rounded-lg border-2 border-[#C92A2A] px-3 py-1 font-mono-receipt text-[10px] font-black tracking-[0.2em] text-[#C92A2A] uppercase sm:block"
          >
            OPEN BOOKING • EVENT &amp; TENANT
          </motion.div>

          {/* Mobile 2-Tab Switcher (< lg): Prevents stacking Form + Dark Slip vertically */}
          <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl border-2 border-[#161412] bg-[#F6EFE2] p-1.5 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileEventTab('form')}
              className={`rounded-xl py-2 text-xs font-extrabold transition ${
                mobileEventTab === 'form'
                  ? 'bg-[#161412] text-[#F7BE38] shadow-sm'
                  : 'text-[#161412]/75'
              }`}
            >
              1. Detail Acara
            </button>
            <button
              type="button"
              onClick={() => setMobileEventTab('slip')}
              className={`rounded-xl py-2 text-xs font-extrabold transition ${
                mobileEventTab === 'slip'
                  ? 'bg-[#C92A2A] text-white shadow-sm'
                  : 'text-[#161412]/75'
              }`}
            >
              2. Paket ({formatK(summary.totalPrice)})
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
            {/* LEFT: INTERACTIVE EVENT BRIEF FORM (5 Cols) */}
            <motion.div
              initial={{ opacity: 0, x: -28, y: 32, scale: 0.97 }}
              whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 'some' }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className={`lg:col-span-5 lg:block ${mobileEventTab === 'form' ? 'block' : 'hidden'}`}
            >
              <span className="inline-flex items-center gap-1.5 font-mono-receipt text-[11px] font-extrabold tracking-[0.22em] text-[#C92A2A] uppercase">
                <Cake className="h-3.5 w-3.5" />
                ULANG TAHUN • SEKOLAH • ARISAN • BAZAR
              </span>
              <h2 className="font-display mt-1.5 text-[24px] leading-[0.98] text-[#161412] uppercase sm:mt-2 sm:text-5xl">
                ACARA RAME? <span className="text-[#C92A2A]">BAWA BOOTH KHANTAKO.</span>
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#161412]/75 sm:mt-2 sm:text-sm">
                Rakit paket dari <strong>{totalVariantsCount} varian menu</strong>, cek budget,
                lalu kirim WA cabang atau salin ke grup panitia.
              </p>

              {/* 1. SERVICE MODE SWITCHER */}
              <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl border-2 border-[#161412] bg-[#F6EFE2] p-1.5">
                <button
                  type="button"
                  onClick={() => setServiceMode('box')}
                  className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${
                    serviceMode === 'box'
                      ? 'bg-[#161412] text-[#F7BE38] shadow-sm'
                      : 'text-[#161412]/75 hover:bg-white/60 hover:text-[#161412]'
                  }`}
                >
                  <Package className="h-4 w-4 shrink-0" />
                  <span>Pesan Box Acara</span>
                </button>
                <button
                  type="button"
                  onClick={() => setServiceMode('booth')}
                  className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${
                    serviceMode === 'booth'
                      ? 'bg-[#C92A2A] text-white shadow-sm'
                      : 'text-[#161412]/75 hover:bg-white/60 hover:text-[#161412]'
                  }`}
                >
                  <Flame className="h-4 w-4 shrink-0" />
                  <span>Sewa Booth Live</span>
                </button>
              </div>

              {/* 2. UNRESTRICTED GUEST COUNT */}
              <div className="mt-3 rounded-2xl border-2 border-[#161412] bg-[#F6EFE2] p-3 sm:mt-4 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <label
                      htmlFor="event-guest-input"
                      className="flex items-center gap-1.5 font-mono-receipt text-xs font-extrabold text-[#161412] uppercase"
                    >
                      <Users className="h-4 w-4 text-[#C92A2A]" />
                      Perkiraan Tamu
                    </label>
                    <p className="mt-0.5 text-[11px] text-[#161412]/65">
                      Ketik angka bebas tanpa batas
                    </p>
                  </div>

                  <div className="inline-flex items-center overflow-hidden rounded-xl border-2 border-[#161412] bg-[#FFFDF9] shadow-[3px_3px_0px_#161412]">
                    <button
                      type="button"
                      onClick={() => setGuests(Math.max(1, guestCount - stepAmount))}
                      aria-label="Kurangi jumlah tamu"
                      className="flex h-9 w-9 items-center justify-center border-r-2 border-[#161412] bg-[#F6EFE2] text-[#161412] transition hover:bg-[#EAA221]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <div className="flex items-center px-2">
                      <input
                        id="event-guest-input"
                        type="text"
                        inputMode="numeric"
                        value={guestInput}
                        onChange={handleGuestInputChange}
                        onBlur={handleGuestInputBlur}
                        aria-label="Masukkan jumlah perkiraan tamu"
                        className="w-14 bg-transparent text-center font-mono-receipt text-base font-black text-[#161412] focus:outline-none"
                      />
                      <span className="font-mono-receipt text-[10px] font-extrabold text-[#161412]/60 uppercase">
                        ORG
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGuests(guestCount + stepAmount)}
                      aria-label="Tambah jumlah tamu"
                      className="flex h-9 w-9 items-center justify-center border-l-2 border-[#161412] bg-[#EAA221] text-[#161412] transition hover:bg-[#F7BE38]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {GUEST_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setGuests(preset)}
                      className={`rounded-lg border-2 px-2 py-0.5 font-mono-receipt text-[11px] font-extrabold transition ${
                        guestCount === preset
                          ? 'border-[#161412] bg-[#161412] text-[#F7BE38]'
                          : 'border-[#161412]/25 bg-[#FFFDF9] text-[#161412] hover:border-[#161412]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. QUICK TEMPLATES */}
              <div className="mt-3 sm:mt-4">
                <p className="mb-1 font-mono-receipt text-[9.5px] font-extrabold tracking-wider text-[#161412]/65 uppercase sm:mb-1.5 sm:text-[10px]">
                  Paket Awal Cepat
                </p>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {EVENT_TIERS.map((t) => {
                    const active = tier === t.id && customLines === null;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleSelectTier(t.id)}
                        className={`flex flex-col items-center justify-center rounded-xl border-2 px-1.5 py-2.5 text-center transition sm:px-2.5 ${
                          active
                            ? 'border-[#161412] bg-[#C92A2A] text-white shadow-[3px_3px_0px_#161412]'
                            : 'border-[#161412]/20 bg-[#FFFDF9] text-[#161412] hover:border-[#161412]'
                        }`}
                      >
                        <p className="whitespace-nowrap text-[10px] leading-tight font-extrabold sm:text-[11px]">
                          {t.label}
                        </p>
                        <p
                          className={`mt-1 text-[8.5px] leading-tight sm:text-[9px] ${
                            active ? 'text-white/85' : 'text-[#161412]/60'
                          }`}
                        >
                          {t.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. OPTIONAL PRACTICAL EVENT BRIEF (Collapsible on mobile to keep form compact!) */}
              <div className="mt-3 lg:hidden">
                <button
                  type="button"
                  onClick={() => setShowOptionalBrief((v) => !v)}
                  className="flex w-full items-center justify-between rounded-xl border border-dashed border-[#161412]/30 bg-[#F6EFE2]/70 px-3 py-2 text-[10.5px] font-extrabold text-[#161412]"
                >
                  <span>+ Nama Acara, Tanggal &amp; Budget (Opsional)</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${showOptionalBrief ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>

              <div
                className={`mt-3 grid-cols-1 gap-2 sm:grid-cols-2 lg:mt-4 lg:grid lg:gap-2.5 ${
                  showOptionalBrief ? 'grid' : 'hidden lg:grid'
                }`}
              >
                <div className="sm:col-span-2">
                  <label
                    htmlFor="event-name"
                    className="block font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#161412]/70 uppercase"
                  >
                    Nama Acara / Pemesan (Opsional)
                  </label>
                  <input
                    id="event-name"
                    type="text"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    placeholder="cth: Pensi SMKN 4 Bandung / Ultah Raka"
                    className="mt-1 w-full rounded-xl border-2 border-[#161412]/25 bg-[#F6EFE2]/70 px-3 py-2 text-xs font-bold text-[#161412] placeholder:font-normal placeholder:text-[#161412]/40 focus:border-[#161412] focus:bg-[#FFFDF9] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="event-date"
                    className="flex items-center gap-1 font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#161412]/70 uppercase"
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
                    className="mt-1 w-full rounded-xl border-2 border-[#161412]/25 bg-[#F6EFE2]/70 px-3 py-2 text-xs font-bold text-[#161412] focus:border-[#161412] focus:bg-[#FFFDF9] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="event-time"
                    className="flex items-center gap-1 font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#161412]/70 uppercase"
                  >
                    <Clock className="h-3 w-3 text-[#C92A2A]" />
                    Jam Mulai / Siap
                  </label>
                  <input
                    id="event-time"
                    type="time"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="mt-1 w-full rounded-xl border-2 border-[#161412]/25 bg-[#F6EFE2]/70 px-3 py-2 text-xs font-bold text-[#161412] focus:border-[#161412] focus:bg-[#FFFDF9] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="event-location"
                    className="block font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#161412]/70 uppercase"
                  >
                    {serviceMode === 'box' && boxDeliveryType === 'pickup'
                      ? 'Pengambilan Box'
                      : 'Lokasi Acara'}
                  </label>
                  {serviceMode === 'box' && boxDeliveryType === 'pickup' ? (
                    <div className="mt-1 flex items-center gap-1.5 rounded-xl border-2 border-emerald-700/35 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-900">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      <span className="truncate">Ambil di {selectedBranch.name}</span>
                    </div>
                  ) : (
                    <input
                      id="event-location"
                      type="text"
                      value={eventLocation}
                      onChange={(e) => setEventLocation(e.target.value)}
                      placeholder="cth: Jl. Kliningan No. 6"
                      className="mt-1 w-full rounded-xl border-2 border-[#161412]/25 bg-[#F6EFE2]/70 px-3 py-2 text-xs font-bold text-[#161412] placeholder:font-normal placeholder:text-[#161412]/40 focus:border-[#161412] focus:bg-[#FFFDF9] focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <label
                    htmlFor="event-budget"
                    className="flex items-center gap-1 font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#161412]/70 uppercase"
                  >
                    <Wallet className="h-3 w-3 text-[#C92A2A]" />
                    Target Budget (Rp)
                  </label>
                  <input
                    id="event-budget"
                    type="text"
                    inputMode="numeric"
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="cth: 500000"
                    className="mt-1 w-full rounded-xl border-2 border-[#161412]/25 bg-[#F6EFE2]/70 px-3 py-2 font-mono-receipt text-xs font-bold text-[#161412] placeholder:font-sans placeholder:font-normal placeholder:text-[#161412]/40 focus:border-[#161412] focus:bg-[#FFFDF9] focus:outline-none"
                  />
                </div>
              </div>

              {/* 5. BRANCH SELECTOR */}
              <div className="mt-3.5">
                <label
                  htmlFor="event-branch"
                  className="flex items-center gap-1.5 font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#161412]/70 uppercase"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#C92A2A]" />
                  Cabang Tujuan (WA Berbeda per Cabang)
                </label>
                <select
                  id="event-branch"
                  value={selectedBranch.id}
                  onChange={(e) => setSelectedBranchId(e.target.value)}
                  className="mt-1 w-full rounded-xl border-2 border-[#161412] bg-[#F6EFE2] px-3.5 py-2.5 text-xs font-extrabold text-[#161412] focus:outline-none"
                >
                  {KHANTAKO_BRANCHES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} • WA {b.whatsappDisplay}
                    </option>
                  ))}
                </select>
              </div>
              {/* Mobile Quick-Jump to Proposal Slip */}
              <button
                type="button"
                onClick={() => setMobileEventTab('slip')}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#C92A2A] py-2.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-md lg:hidden"
              >
                Lihat Paket &amp; Estimasi ({formatRupiah(summary.totalPrice)}) →
              </button>
            </motion.div>

            {/* RIGHT: FULL-FUNCTIONAL EVENT ORDER BUILDER SLIP (7 Cols) */}
            <motion.div
              style={{ y: slipY }}
              initial={{ opacity: 0, x: 28, y: 40, scale: 0.96 }}
              whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 'some' }}
              transition={{ duration: 0.78, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className={`rounded-2xl border-2 border-[#161412] bg-[#1A1614] p-4 text-[#FFFDF9] shadow-[6px_6px_0px_#EAA221] will-change-transform sm:p-6 lg:col-span-7 lg:block ${
                mobileEventTab === 'slip' ? 'block' : 'hidden'
              }`}
            >
              {/* Slip Header */}
              <div className="flex flex-wrap items-start justify-between gap-2 border-b-2 border-dashed border-white/20 pb-3.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-receipt text-[10px] font-bold tracking-[0.2em] text-[#F7BE38] uppercase">
                      {serviceMode === 'booth' ? 'SEWA BOOTH LIVE-COOKING' : 'PESAN BOX ACARA'}
                    </span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono-receipt text-[9px] font-bold text-[#E9DEC9]">
                      HARGA LAPAK
                    </span>
                  </div>
                  <h3 className="font-display mt-1 text-3xl tracking-wide uppercase">
                    UNTUK {guestCount} TAMU
                  </h3>
                </div>

                <div className="flex items-center gap-1.5">
                  {customLines !== null && (
                    <button
                      type="button"
                      onClick={() => setCustomLines(null)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#EAA221]/50 bg-[#EAA221]/15 px-2.5 py-1 font-mono-receipt text-[10px] font-bold text-[#F7BE38] transition hover:bg-[#EAA221] hover:text-[#161412]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset Saran
                    </button>
                  )}
                  {summary.rows.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCustomLines([])}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono-receipt text-[10px] font-bold text-white/60 transition hover:border-rose-400/50 hover:text-rose-300"
                    >
                      Kosongkan
                    </button>
                  )}
                </div>
              </div>

              {/* Live Portion Coverage + Budget Status + 1-Click Auto-Fit Budget */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                    summary.coverageStatus.tone === 'low'
                      ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                      : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                  }`}
                >
                  {summary.coverageStatus.tone === 'low' ? (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  )}
                  {summary.coverageStatus.label}
                </span>

                {parsedBudget !== null && (
                  <>
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono-receipt text-[11px] font-bold ${
                        summary.totalPrice <= parsedBudget
                          ? 'border-emerald-400/45 bg-emerald-500/20 text-emerald-200'
                          : 'border-rose-400/50 bg-rose-500/20 text-rose-200'
                      }`}
                    >
                      {summary.totalPrice <= parsedBudget
                        ? `✓ Masuk Budget (Sisa ${formatRupiah(parsedBudget - summary.totalPrice)})`
                        : `⚠ Lebih ${formatRupiah(summary.totalPrice - parsedBudget)}`}
                    </span>

                    {summary.totalPrice > parsedBudget && (
                      <button
                        type="button"
                        onClick={handleAutoFitBudget}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#EAA221] px-2.5 py-1 text-[11px] font-extrabold text-[#161412] transition hover:bg-[#F7BE38]"
                      >
                        <Zap className="h-3 w-3" />
                        Pas-kan ke Budget
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* INTERACTIVE MENU ROWS */}
              <div className="mt-4 divide-y divide-white/10">
                {summary.rows.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/20 py-6 text-center">
                    <p className="text-xs font-bold text-[#E9DEC9]/75">
                      Daftar menu masih kosong. Buka katalog semua menu di bawah untuk mulai pilih!
                    </p>
                  </div>
                ) : (
                  summary.rows.map((row) => {
                    const noteOptions = getNoteOptionsForMenu(row.menu);
                    return (
                      <div key={row.id} className="py-3 first:pt-0">
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <img
                              src={row.menu.image}
                              alt={row.menu.name}
                              className="h-12 w-12 shrink-0 rounded-xl border-2 border-[#FFFDF9]/80 object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-extrabold text-[#FFFDF9] sm:text-sm">
                                {row.menu.name}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                {row.menu.variants.length > 1 ? (
                                  <select
                                    aria-label={`Varian ${row.menu.name}`}
                                    value={row.variantId}
                                    onChange={(e) => changeRowVariant(row.id, e.target.value)}
                                    className="rounded-md border border-[#EAA221]/40 bg-[#26201D] px-2 py-0.5 text-[11px] font-bold text-[#F7BE38] focus:border-[#EAA221] focus:outline-none"
                                  >
                                    {row.menu.variants.map((v) => (
                                      <option key={v.id} value={v.id}>
                                        {v.label} ({formatK(v.price)})
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-[#F7BE38]">
                                    {row.variant.label} ({formatK(row.variant.price)})
                                  </span>
                                )}

                                <select
                                  aria-label={`Catatan rasa ${row.menu.name}`}
                                  value={row.note}
                                  onChange={(e) => changeRowNote(row.id, e.target.value)}
                                  className="max-w-[175px] truncate rounded-md border border-white/15 bg-[#26201D] px-2 py-0.5 text-[10px] font-semibold text-[#E9DEC9] focus:border-[#EAA221] focus:outline-none"
                                >
                                  {noteOptions.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="inline-flex items-center rounded-lg border border-white/20 bg-[#26201D]">
                              <button
                                type="button"
                                onClick={() => updateRowQty(row.id, row.qty - 1)}
                                aria-label={`Kurangi ${row.menu.name}`}
                                className="flex h-7 w-7 items-center justify-center text-[#E9DEC9] transition hover:bg-white/10 hover:text-white"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <input
                                type="text"
                                inputMode="numeric"
                                aria-label={`Jumlah ${row.menu.name}`}
                                value={row.qty}
                                onChange={(e) => {
                                  const n = parseInt(e.target.value.replace(/\D/g, ''), 10);
                                  if (!Number.isNaN(n) && n > 0) updateRowQty(row.id, n);
                                }}
                                className="w-9 bg-transparent text-center font-mono-receipt text-xs font-black text-[#FFFDF9] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => updateRowQty(row.id, row.qty + 1)}
                                aria-label={`Tambah ${row.menu.name}`}
                                className="flex h-7 w-7 items-center justify-center text-[#F7BE38] transition hover:bg-[#EAA221]/25"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="font-mono-receipt min-w-[78px] text-right text-xs font-extrabold text-[#F7BE38]">
                              {formatRupiah(row.lineTotal)}
                            </span>

                            <button
                              type="button"
                              onClick={() => updateRowQty(row.id, 0)}
                              aria-label={`Hapus ${row.menu.name}`}
                              className="rounded-md p-1 text-white/40 transition hover:bg-rose-500/20 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* EXPANDABLE FULL CATALOG: ALL 7 MENUS & ALL REAL VARIANTS */}
              <div className="mt-3 border-t border-white/12 pt-3">
                <button
                  type="button"
                  onClick={() => setCatalogOpen((v) => !v)}
                  className="flex w-full items-center justify-between rounded-xl border border-[#EAA221]/40 bg-[#EAA221]/10 px-3.5 py-2.5 text-left transition hover:bg-[#EAA221]/18"
                >
                  <span className="flex items-center gap-2 text-xs font-extrabold text-[#F7BE38]">
                    <Plus className="h-4 w-4" />
                    Tambah dari Semua 7 Menu &amp; {totalVariantsCount} Varian Khantako
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#F7BE38] transition-transform ${
                      catalogOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {catalogOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {(
                          [
                            { id: 'semua', label: 'Semua (7)' },
                            { id: 'jepang', label: 'Jepang' },
                            { id: 'korea', label: 'Korea' },
                            { id: 'moza', label: 'Serba Moza' },
                            { id: 'dimsum-manis', label: 'Dimsum & Manis' },
                          ] as const
                        ).map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setCatalogFilter(cat.id)}
                            className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold transition ${
                              catalogFilter === cat.id
                                ? 'bg-[#EAA221] text-[#161412]'
                                : 'bg-white/10 text-[#E9DEC9]/80 hover:bg-white/15'
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>

                      <div className="mt-2.5 grid max-h-[260px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                        {filteredCatalogMenus.map((menu) => (
                          <div
                            key={menu.id}
                            className="rounded-xl border border-white/12 bg-white/[0.04] p-2.5"
                          >
                            <div className="flex items-center gap-2.5">
                              <img
                                src={menu.image}
                                alt={menu.name}
                                className="h-9 w-9 shrink-0 rounded-lg border border-white/25 object-cover"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-extrabold text-[#FFFDF9]">
                                  {menu.name}
                                </p>
                                <p className="font-mono-receipt text-[9px] text-[#E9DEC9]/60">
                                  {menu.origin} • {menu.variants.length} varian
                                </p>
                              </div>
                            </div>

                            <div className="mt-2 flex flex-wrap gap-1">
                              {menu.variants.map((v) => {
                                const alreadyInList = activeLines.some(
                                  (r) => r.menuId === menu.id && r.variantId === v.id
                                );
                                return (
                                  <button
                                    key={v.id}
                                    type="button"
                                    onClick={() => addMenuVariantLine(menu, v.id)}
                                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold transition ${
                                      alreadyInList
                                        ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                                        : 'border-white/18 bg-[#241F1B] text-[#E9DEC9] hover:border-[#EAA221] hover:text-[#F7BE38]'
                                    }`}
                                  >
                                    <Plus className="h-2.5 w-2.5" />
                                    {v.label} · {formatK(v.price)}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* INTERACTIVE MODE-SPECIFIC LOGISTICS PANEL */}
              {serviceMode === 'booth' ? (
                <div className="mt-4 rounded-xl border border-[#EAA221]/40 bg-[#EAA221]/[0.08] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#F7BE38]">
                      <Building2 className="h-3.5 w-3.5" />
                      Atur Detail Sewa Booth Live-Cooking
                    </span>
                    <span className="rounded bg-[#161412]/70 px-2 py-0.5 font-mono-receipt text-[10px] font-bold text-[#E9DEC9]">
                      Saran: {summary.recommendedCrew} Kru Masak
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 font-mono-receipt text-[10px] font-bold text-[#E9DEC9]/70 uppercase">
                      Durasi:
                    </span>
                    {BOOTH_DURATIONS.map((dur) => (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => setBoothDuration(dur)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-extrabold transition ${
                          boothDuration === dur
                            ? 'border-[#EAA221] bg-[#EAA221] text-[#161412]'
                            : 'border-white/15 bg-black/25 text-[#E9DEC9] hover:border-white/35'
                        }`}
                      >
                        {dur}
                      </button>
                    ))}
                  </div>

                  <div className="mt-2.5 grid grid-cols-1 gap-1.5 text-[11px] sm:grid-cols-3">
                    <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-black/25 px-2.5 py-1.5 text-[#E9DEC9]">
                      <input
                        type="checkbox"
                        checked={boothHasPower}
                        onChange={(e) => setBoothHasPower(e.target.checked)}
                        className="accent-[#EAA221]"
                      />
                      <span>Listrik tersedia</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-black/25 px-2.5 py-1.5 text-[#E9DEC9]">
                      <input
                        type="checkbox"
                        checked={boothHasSpace}
                        onChange={(e) => setBoothHasSpace(e.target.checked)}
                        className="accent-[#EAA221]"
                      />
                      <span>Area ±2×2m siap</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-black/25 px-2.5 py-1.5 text-[#E9DEC9]">
                      <input
                        type="checkbox"
                        checked={boothNeedsTable}
                        onChange={(e) => setBoothNeedsTable(e.target.checked)}
                        className="accent-[#EAA221]"
                      />
                      <span>Butuh meja/tenda</span>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-white/15 bg-white/[0.04] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#F7BE38]">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Opsi Pengambilan &amp; Kemasan Box
                    </span>
                    <div className="inline-flex rounded-lg border border-white/15 bg-black/30 p-0.5 text-[10px] font-extrabold">
                      <button
                        type="button"
                        onClick={() => setBoxDeliveryType('delivery')}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
                          boxDeliveryType === 'delivery'
                            ? 'bg-[#EAA221] text-[#161412]'
                            : 'text-[#E9DEC9]/75'
                        }`}
                      >
                        <Truck className="h-3 w-3" />
                        Antar Lokasi
                      </button>
                      <button
                        type="button"
                        onClick={() => setBoxDeliveryType('pickup')}
                        className={`rounded-md px-2 py-1 transition ${
                          boxDeliveryType === 'pickup'
                            ? 'bg-[#EAA221] text-[#161412]'
                            : 'text-[#E9DEC9]/75'
                        }`}
                      >
                        Ambil Cabang
                      </button>
                    </div>
                  </div>

                  {/* Connected Branch Selector right inside Pickup/Delivery Box! */}
                  <div className="mt-2.5 rounded-lg border border-white/12 bg-black/30 p-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="flex items-center gap-1 font-mono-receipt text-[10px] font-extrabold text-[#F7BE38] uppercase">
                        <MapPin className="h-3 w-3 text-[#EAA221]" />
                        {boxDeliveryType === 'pickup'
                          ? 'Ambil di Cabang Mana?'
                          : 'Dikirim dari Cabang:'}
                      </span>
                      <span className="font-mono-receipt text-[10px] text-[#E9DEC9]/70">
                        {selectedBranch.hours}
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {KHANTAKO_BRANCHES.map((b) => {
                        const isPicked = b.id === selectedBranch.id;
                        const shortTitle =
                          b.id === 'gading'
                            ? 'Gading Tutuka'
                            : b.id === 'junti'
                              ? 'Gading Junti Asri'
                              : b.id === 'miko'
                                ? 'Miko Mall'
                                : b.id === 'citylink'
                                  ? 'Festival Citylink'
                                  : 'Podomoro';
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => {
                              setSelectedBranchId(b.id);
                              setSelectedDeliveryZone(b.deliveryZones[0]);
                            }}
                            className={`rounded-lg border px-2.5 py-1.5 text-left transition ${
                              isPicked
                                ? 'border-[#EAA221] bg-[#EAA221] text-[#161412] shadow-sm'
                                : 'border-white/15 bg-white/[0.04] text-[#E9DEC9] hover:border-white/35'
                            }`}
                          >
                            <p className="truncate text-[11px] font-extrabold">{shortTitle}</p>
                            <p
                              className={`font-mono-receipt text-[9px] font-bold ${
                                isPicked ? 'text-[#161412]/75' : 'text-white/50'
                              }`}
                            >
                              {b.hours}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Nearby Delivery Zone Picker (Strict Local Radius Around Chosen Branch!) */}
                    {boxDeliveryType === 'delivery' && (
                      <div className="mt-2.5 border-t border-white/10 pt-2.5">
                        <p className="font-mono-receipt text-[10px] font-extrabold text-[#E9DEC9]/80 uppercase">
                          Pilih Wilayah Antar Terdekat (±5 km dari titik cabang):
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {selectedBranch.deliveryZones.map((zone) => {
                            const active = zone === activeDeliveryZone;
                            return (
                              <button
                                key={zone}
                                type="button"
                                onClick={() => setSelectedDeliveryZone(zone)}
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                                  active
                                    ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                                    : 'border-white/15 bg-white/[0.04] text-[#E9DEC9]/80 hover:border-white/35'
                                }`}
                              >
                                {active ? '✓ ' : ''}
                                {zone}
                              </button>
                            );
                          })}
                        </div>
                        <p className="mt-1.5 text-[10px] text-white/55">
                          Hanya melayani area terdekat sekitar cabang (bukan luar kota) • Ongkir
                          dikonfirmasi via WA.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {BOX_QUICK_NOTES.map((note) => {
                      const active = selectedBoxNotes.includes(note);
                      return (
                        <button
                          key={note}
                          type="button"
                          onClick={() => toggleBoxNote(note)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold transition ${
                            active
                              ? 'border-[#EAA221] bg-[#EAA221]/20 text-[#F7BE38]'
                              : 'border-white/15 bg-black/20 text-[#E9DEC9]/75 hover:border-white/35'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                          {note}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Estimated Totals */}
              <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t-2 border-dashed border-white/20 pt-4">
                <div>
                  <p className="font-mono-receipt text-[10px] font-bold tracking-widest text-[#E9DEC9]/60 uppercase">
                    ESTIMASI TOTAL ({summary.totalBoxes} BOX/PORSI)
                  </p>
                  <p className="font-mono-receipt mt-0.5 text-2xl font-extrabold text-[#F7BE38] sm:text-3xl">
                    {formatRupiah(summary.totalPrice)}
                  </p>
                </div>
                <div className="rounded-lg border border-[#EAA221]/50 bg-[#241F1B] px-3 py-1.5 text-right">
                  <p className="font-mono-receipt text-xs font-extrabold text-[#F7BE38]">
                    ~{formatRupiah(summary.perGuest)} / tamu
                  </p>
                  <p className="text-[10px] text-[#E9DEC9]/70">
                    Harga lapak • Konfirmasi via WA
                  </p>
                </div>
              </div>

              {/* 3 Real Practical Actions */}
              <div className="mt-5 space-y-2.5">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-xs font-extrabold tracking-wider text-white uppercase shadow-lg transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  {serviceMode === 'booth'
                    ? 'Booking Sewa Booth via WhatsApp'
                    : 'Kirim Rincian Box Acara via WhatsApp'}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleCopyProposal}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full border-2 px-4 py-2.5 text-[11px] font-extrabold tracking-wider uppercase transition ${
                      copiedProposal
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : 'border-white/25 bg-white/[0.06] text-[#FFFDF9] hover:border-[#EAA221] hover:text-[#F7BE38]'
                    }`}
                  >
                    {copiedProposal ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Tersalin ke Clipboard!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Salin ke Grup Panitia
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handlePushAllToTray}
                    disabled={summary.rows.length === 0}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full border-2 px-4 py-2.5 text-[11px] font-extrabold tracking-wider uppercase transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      addedToTray
                        ? 'border-emerald-400 bg-emerald-600 text-white'
                        : 'border-[#EAA221] bg-transparent text-[#F7BE38] hover:bg-[#EAA221] hover:text-[#161412]'
                    }`}
                  >
                    {addedToTray ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Masuk Nampan!
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Masukkan ke Nampan
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
