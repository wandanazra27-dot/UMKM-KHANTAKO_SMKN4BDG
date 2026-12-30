import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  Receipt,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  COMBO_PACKAGES,
  MENU_ITEMS,
  formatK,
  formatRupiah,
} from '../data/menuData';
import { KHANTAKO_BRANCHES, useCart } from '../context/CartContext';
import { KhantakoLogo } from './KhantakoLogo';

interface NavLinkItem {
  id: string;
  label: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { id: 'signature', label: 'MENU' },
  { id: 'craving', label: 'PANDUAN' },
  { id: 'rakit-jajan', label: 'RAKIT' },
  { id: 'paket', label: 'PAKET' },
  { id: 'alur-pesan', label: 'ALUR' },
  { id: 'paket-acara', label: 'EVENT' },
  { id: 'lokasi', label: 'LOKASI' },
];

// Full ordered section map so every scroll position maps cleanly to the right nav pill
const SECTION_SPY_MAP: { sectionId: string; navId: string | null }[] = [
  { sectionId: 'beranda', navId: null },
  { sectionId: 'signature', navId: 'signature' },
  { sectionId: 'craving', navId: 'craving' },
  { sectionId: 'rakit-jajan', navId: 'rakit-jajan' },
  { sectionId: 'paket', navId: 'paket' },
  { sectionId: 'alur-pesan', navId: 'alur-pesan' },
  { sectionId: 'ulasan', navId: 'paket-acara' },
  { sectionId: 'paket-acara', navId: 'paket-acara' },
  { sectionId: 'galeri', navId: null },
  { sectionId: 'lokasi', navId: 'lokasi' },
  { sectionId: 'faq', navId: 'lokasi' },
];

const BRANCH_META: Record<string, { shortName: string; openHour: number; closeHour: number }> = {
  gading: { shortName: 'Gading Tutuka', openHour: 11, closeHour: 22 },
  junti: { shortName: 'Gading Junti Asri', openHour: 10, closeHour: 21 },
  miko: { shortName: 'Miko Mall', openHour: 10, closeHour: 21 },
  podomoro: { shortName: 'Podomoro', openHour: 11, closeHour: 21 },
  citymall: { shortName: 'Citymall Garut', openHour: 10, closeHour: 22 },
};

const QUICK_SEARCH_CHIPS = ['Mozarella', 'Pedas', 'Manis', 'Dimsum', '10K', 'Paket'];

function getWibTime(): { hour: number; minute: number; label: string } {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '15');
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    return {
      hour,
      minute,
      label: `${String(hour).padStart(2, '0')}.${String(minute).padStart(2, '0')} WIB`,
    };
  } catch {
    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();
    return {
      hour,
      minute,
      label: `${String(hour).padStart(2, '0')}.${String(minute).padStart(2, '0')} WIB`,
    };
  }
}

export const Navbar: React.FC = () => {
  const {
    items,
    totalItems,
    total,
    selectedBranchId,
    setSelectedBranchId,
    splitCount,
    setSplitCount,
    updateQty,
    removeItem,
    clearCart,
    setIsCheckoutOpen,
    setIsSmartPickOpen,
    showToast,
    openBuilderForMenu,
    cartPulseTick,
  } = useCart();

  const [activeNav, setActiveNav] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [receiptMenuOpen, setReceiptMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [wibTime, setWibTime] = useState(() => getWibTime());

  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Smooth GPU-accelerated page reading progress hairline on the glass bar
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  // Refresh WIB clock every minute for live Open/Closed indicator
  useEffect(() => {
    const timer = setInterval(() => setWibTime(getWibTime()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Accurate scroll-spy across ALL 10 sections (never falsely reverts to top!)
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const triggerY = 170;
      let resolved: string | null = null;

      for (const entry of SECTION_SPY_MAP) {
        const el = document.getElementById(entry.sectionId);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          resolved = entry.navId;
        }
      }

      // If near absolute bottom of document, highlight LOKASI
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80
      ) {
        resolved = 'lokasi';
      }

      setActiveNav(resolved);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close popovers on outside click or Escape, plus Ctrl/Cmd+K quick search shortcut
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setBranchMenuOpen(false);
        setSearchOpen(false);
        setMobileMenuOpen(false);
        setReceiptMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setBranchMenuOpen(false);
        setMobileMenuOpen(false);
        setReceiptMenuOpen(false);
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setBranchMenuOpen(false);
        setSearchOpen(false);
        setMobileMenuOpen(false);
        setReceiptMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Focus search input when popover opens
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  const activeBranch =
    KHANTAKO_BRANCHES.find((b) => b.id === selectedBranchId) ?? KHANTAKO_BRANCHES[0];
  const activeBranchMeta = BRANCH_META[activeBranch.id] ?? BRANCH_META.gading;
  const isActiveBranchOpen =
    wibTime.hour >= activeBranchMeta.openHour && wibTime.hour < activeBranchMeta.closeHour;

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    setBranchMenuOpen(false);
    setSearchOpen(false);
    setReceiptMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRakitFromSearch = (menuId: string) => {
    setMobileMenuOpen(false);
    setBranchMenuOpen(false);
    setSearchOpen(false);
    setReceiptMenuOpen(false);
    openBuilderForMenu(menuId);
  };

  // Instant search across all 7 menu items & 4 bundling packages
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matchedMenus = MENU_ITEMS.filter((item) => {
      if (!q) return true;
      const haystack = [
        item.name,
        item.subtitle,
        item.origin,
        item.category,
        item.description,
        item.filling,
        item.sauce,
        ...item.variants.map((v) => `${v.label} ${v.price} ${formatK(v.price)}`),
        ...item.ingredients.map((ing) => ing.label),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    const matchedCombos = COMBO_PACKAGES.filter((combo) => {
      if (!q) return true;
      const haystack = [
        'paket',
        'bundling',
        'hemat',
        combo.name,
        combo.badge,
        combo.tagline,
        ...combo.itemsSummary,
        String(combo.price),
        formatK(combo.price),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    return {
      menus: matchedMenus.slice(0, q ? 8 : 4),
      combos: matchedCombos.slice(0, q ? 4 : 2),
    };
  }, [searchQuery]);

  const handleSelectBranch = (branchId: string, branchName: string) => {
    setSelectedBranchId(branchId);
    setBranchMenuOpen(false);
    showToast(`Cabang aktif diganti ke ${branchName}`);
  };

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 right-0 left-0 z-50 px-2 transition-all duration-300 sm:px-5 lg:px-8 ${scrolled ? 'pt-1 sm:pt-2' : 'pt-1.5 sm:pt-3.5'
        }`}
    >
      <div className="relative mx-auto max-w-7xl 2xl:max-w-[1380px]">
        {/* ================================================================= */}
        {/* UNIFIED FROSTED LIQUID-GLASS BAR                                  */}
        {/* ================================================================= */}
        <div
          className={`relative overflow-hidden rounded-2xl border transition-all duration-300 backdrop-blur-2xl backdrop-saturate-150 sm:rounded-3xl xl:rounded-full ${scrolled
            ? 'border-white/25 bg-[#181412]/58 shadow-[0_14px_42px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.32),inset_0_-1px_0_rgba(255,255,255,0.08)]'
            : 'border-white/28 bg-[#181412]/48 shadow-[0_10px_34px_rgba(0,0,0,0.20),inset_0_1px_0_rgba(255,255,255,0.36),inset_0_-1px_0_rgba(255,255,255,0.10)]'
            }`}
        >
          {/* Specular Top-Glass Reflection Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/[0.16] via-white/[0.04] to-transparent"
          />

          <div className="relative z-10 flex items-center justify-between gap-1.5 px-2 py-1 sm:gap-2 sm:px-3.5 sm:py-2 xl:px-4">
            {/* LEFT: Brand + Live Branch Status Switcher */}
            <div className="flex min-w-0 flex-1 items-center gap-1 sm:flex-none sm:gap-2">
              <button
                type="button"
                onClick={() => scrollToSection('beranda')}
                className="group flex shrink-0 items-center gap-1 rounded-full px-0.5 py-0.5 text-[#FFFDF9] transition hover:bg-white/10 sm:gap-2 sm:px-1.5"
              >
                <KhantakoLogo
                  variant="icon"
                  className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12 sm:h-8 sm:w-8"
                />
                <span className="font-brand text-[10.5px] tracking-wide drop-shadow-sm sm:text-base">
                  KHANTAKO
                </span>
              </button>

              {/* Vertical glass divider */}
              <span
                aria-hidden="true"
                className="h-3.5 w-px shrink-0 bg-white/20 sm:h-5"
              />

              {/* Live Active Branch Switcher + Real-time Open/Closed WIB Indicator (HP, iPad & Desktop!) */}
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setMobileMenuOpen(false);
                  setReceiptMenuOpen(false);
                  setBranchMenuOpen((v) => !v);
                }}
                aria-expanded={branchMenuOpen}
                title="Ganti cabang aktif & cek jam buka real-time"
                className={`flex min-w-0 items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-bold transition sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-[11px] ${branchMenuOpen
                  ? 'border-[#EAA221]/80 bg-white/18 text-[#F7BE38]'
                  : 'border-white/15 bg-white/[0.08] text-[#FFFDF9]/90 hover:border-white/30 hover:bg-white/15'
                  }`}
              >
                <span className="relative flex h-1.5 w-1.5 shrink-0 sm:h-2 sm:w-2">
                  {isActiveBranchOpen && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2 ${isActiveBranchOpen ? 'bg-emerald-400' : 'bg-[#EAA221]'
                      }`}
                  />
                </span>
                <span className="max-w-[96px] truncate sm:max-w-[115px] xl:max-w-[98px] 2xl:max-w-[125px]">
                  {activeBranchMeta.shortName}
                </span>
                <span
                  className={`hidden rounded px-1 py-0.5 font-mono-receipt text-[9px] font-extrabold uppercase md:inline ${isActiveBranchOpen
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-[#EAA221]/20 text-[#F7BE38]'
                    }`}
                >
                  {isActiveBranchOpen ? 'BUKA' : `${activeBranchMeta.openHour}.00`}
                </span>
                <ChevronDown
                  className={`h-2.5 w-2.5 shrink-0 text-white/70 transition-transform sm:h-3.5 sm:w-3.5 ${branchMenuOpen ? 'rotate-180' : ''
                    }`}
                />
              </button>
            </div>

            {/* CENTER: Layered Glass Nav Pill Track (Desktop xl+) */}
            <nav
              aria-label="Navigasi utama"
              className="hidden items-center gap-0.5 rounded-full border border-white/12 bg-black/20 p-1 xl:flex"
            >
              {NAV_LINKS.map((link) => {
                const isActive = activeNav === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className={`relative rounded-full px-2 py-1.5 text-[10.5px] font-extrabold tracking-wider whitespace-nowrap transition-colors 2xl:px-3 2xl:text-[11px] ${isActive ? 'text-[#161412]' : 'text-[#FFFDF9]/85 hover:text-white'
                      }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeNavPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#EAA221] shadow-[0_2px_10px_rgba(234,162,33,0.45)]"
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* RIGHT: Quick Search + Bingung Pilih + Live Nampan CTA */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              {/* Quick Menu Search Button (Ctrl+K) */}
              <button
                type="button"
                onClick={() => {
                  setBranchMenuOpen(false);
                  setMobileMenuOpen(false);
                  setReceiptMenuOpen(false);
                  setSearchOpen((v) => !v);
                }}
                aria-label="Cari menu cepat"
                title="Cari menu, isian, atau paket (Ctrl+K)"
                className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold transition sm:h-9 sm:w-auto sm:gap-1.5 sm:px-2.5 ${searchOpen
                  ? 'border-[#EAA221] bg-[#EAA221]/25 text-[#F7BE38]'
                  : 'border-white/18 bg-white/[0.08] text-[#FFFDF9]/90 hover:border-white/35 hover:bg-white/16 hover:text-white'
                  }`}
              >
                <Search className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                <span className="hidden font-mono-receipt text-[10px] tracking-wider text-white/70 2xl:inline">
                  CARI
                </span>
              </button>

              {/* Smart Craving / Bingung Pilih */}
              <button
                type="button"
                onClick={() => {
                  setBranchMenuOpen(false);
                  setSearchOpen(false);
                  setReceiptMenuOpen(false);
                  setIsSmartPickOpen(true);
                }}
                title="Bingung pilih? Cari rekomendasi sesuai seleramu"
                className="hidden h-9 items-center gap-1.5 rounded-full border border-[#F7BE38]/35 bg-[#F7BE38]/12 px-2.5 text-[10.5px] font-extrabold tracking-wide whitespace-nowrap text-[#F7BE38] transition hover:border-[#EAA221] hover:bg-[#EAA221] hover:text-[#161412] md:flex 2xl:px-3 2xl:text-[11px]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden 2xl:inline">BINGUNG PILIH?</span>
                <span className="2xl:hidden">PILIHKAN</span>
              </button>

              {/* Live Nampan CTA */}
              <motion.button
                key={`nampan-${cartPulseTick}`}
                data-cart-target="true"
                initial={cartPulseTick > 0 ? { scale: 1.18, rotate: -3 } : false}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 460, damping: 16 }}
                type="button"
                onClick={() => {
                  setBranchMenuOpen(false);
                  setSearchOpen(false);
                  setMobileMenuOpen(false);
                  setReceiptMenuOpen((v) => !v);
                }}
                aria-expanded={receiptMenuOpen}
                title="Lihat struk nampan mengambang"
                className={`relative flex h-6 shrink-0 items-center gap-1 rounded-full border px-2 text-[10px] font-extrabold tracking-wide whitespace-nowrap text-[#161412] shadow-[0_6px_20px_rgba(234,162,33,0.35)] transition active:scale-95 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-xs 2xl:px-3.5 ${
                  receiptMenuOpen
                    ? 'border-[#FFFDF9] bg-[#F7BE38] ring-2 ring-[#F7BE38]/60'
                    : 'border-white/35 bg-[#EAA221] hover:bg-[#F7BE38]'
                }`}
              >
                {cartPulseTick > 0 && (
                  <motion.span
                    key={`pop-${cartPulseTick}`}
                    aria-hidden="true"
                    initial={{ opacity: 1, y: 0, scale: 0.7 }}
                    animate={{ opacity: 0, y: -20, scale: 1.05 }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                    className="pointer-events-none absolute -top-2 right-2 rounded-full bg-[#C92A2A] px-1.5 py-0.5 font-mono-receipt text-[9px] font-black text-white shadow"
                  >
                    +1
                  </motion.span>
                )}
                <ShoppingBag className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">NAMPAN</span>
                <motion.span
                  key={`badge-${totalItems}`}
                  initial={{ scale: 1.35 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                  className="flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#161412] px-1 font-mono-receipt text-[8.5px] font-bold text-[#F7BE38] sm:h-5 sm:min-w-[20px] sm:px-1.5 sm:text-[11px]"
                >
                  {totalItems}
                </motion.span>
                {total > 0 && (
                  <span className="hidden font-mono-receipt text-[11px] font-extrabold md:inline">
                    • {formatK(total)}
                  </span>
                )}
              </motion.button>

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => {
                  setBranchMenuOpen(false);
                  setSearchOpen(false);
                  setReceiptMenuOpen(false);
                  setMobileMenuOpen((v) => !v);
                }}
                aria-label="Toggle Menu"
                className="flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#FFFDF9] transition hover:bg-white/20 sm:h-9 sm:w-9 xl:hidden"
              >
                {mobileMenuOpen ? <X className="h-3 w-3 sm:h-4 sm:w-4" /> : <Menu className="h-3 w-3 sm:h-4 sm:w-4" />}
              </button>
            </div>
          </div>

          {/* COMPACT GLASS NAV STRIP FOR HP & IPAD (< xl) — Clean spacing, all 7 items fit cleanly! */}
          <nav
            aria-label="Navigasi cepat mobile dan tablet"
            className="no-scrollbar relative z-10 flex items-center justify-between gap-1 overflow-x-auto border-t border-white/10 px-2.5 py-1.5 sm:justify-center sm:gap-2 sm:px-3.5 sm:py-1.5 xl:hidden"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeNav === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className={`relative shrink-0 rounded-full px-1.5 py-0.5 text-[8.5px] font-extrabold tracking-wide whitespace-nowrap transition-colors sm:px-3.5 sm:py-1.5 sm:text-[11px] sm:tracking-wider ${isActive
                      ? 'bg-[#EAA221] text-[#161412] shadow-[0_2px_10px_rgba(234,162,33,0.45)]'
                      : 'text-[#FFFDF9]/85 hover:bg-white/10 hover:text-white'
                    }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Live Reading Progress Bar Gliding Along Bottom Lip of Glass */}
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress }}
            className="h-[2px] w-full origin-left bg-gradient-to-r from-[#EAA221] via-[#F7BE38] to-[#C92A2A]"
          />
        </div>

        {/* ================================================================= */}
        {/* POPOVER 1: LIVE BRANCH SWITCHER & STATUS (FROSTED GLASS)          */}
        {/* ================================================================= */}
        <AnimatePresence>
          {branchMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full left-0 z-50 mt-2.5 w-full max-w-md overflow-hidden rounded-3xl border border-white/22 bg-[#161311]/78 p-4 text-[#FFFDF9] shadow-[0_24px_64px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl backdrop-saturate-150"
            >
              <div className="flex items-center justify-between border-b border-white/12 pb-3">
                <div>
                  <span className="font-mono-receipt text-[10px] font-extrabold tracking-[0.2em] text-[#F7BE38] uppercase">
                    PILIH CABANG AKTIF • 5 OUTLET
                  </span>
                  <p className="mt-0.5 text-[11px] text-[#E9DEC9]/75">
                    Otomatis tersambung ke nomor WhatsApp &amp; Nampanmu
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-mono-receipt text-[10px] font-bold text-[#FFFDF9]">
                  <Clock className="h-3 w-3 text-[#F7BE38]" />
                  {wibTime.label}
                </span>
              </div>

              <div className="mt-3 max-h-[58vh] space-y-2 overflow-y-auto pr-0.5">
                {KHANTAKO_BRANCHES.map((branch) => {
                  const meta = BRANCH_META[branch.id] ?? BRANCH_META.gading;
                  const isOpen = wibTime.hour >= meta.openHour && wibTime.hour < meta.closeHour;
                  const isSelected = branch.id === activeBranch.id;

                  return (
                    <div
                      key={branch.id}
                      className={`rounded-2xl border p-3 transition ${isSelected
                        ? 'border-[#EAA221]/80 bg-[#EAA221]/14'
                        : 'border-white/12 bg-white/[0.05] hover:border-white/25 hover:bg-white/[0.09]'
                        }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelectBranch(branch.id, meta.shortName)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-[#FFFDF9]">
                              {branch.name}
                            </span>
                            {isSelected && (
                              <span className="rounded-full bg-[#EAA221] px-1.5 py-0.5 font-mono-receipt text-[9px] font-black text-[#161412]">
                                AKTIF
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#E9DEC9]/75">
                            <span
                              className={`inline-flex items-center gap-1 font-bold ${isOpen ? 'text-emerald-300' : 'text-[#F7BE38]'
                                }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${isOpen ? 'bg-emerald-400' : 'bg-[#EAA221]'
                                  }`}
                              />
                              {isOpen ? 'Buka sekarang' : `Buka pukul ${meta.openHour}.00 WIB`}
                            </span>
                            <span>•</span>
                            <span className="font-mono-receipt">{branch.hours}</span>
                          </div>
                        </button>

                        <a
                          href={`https://wa.me/${branch.whatsappNumber}?text=${encodeURIComponent(
                            `Halo KHANTAKO (${branch.name}), saya mau tanya info menu & pre-order hari ini.`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          title={`Chat WhatsApp ${meta.shortName}`}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1.5 text-[10px] font-extrabold text-emerald-200 transition hover:bg-emerald-500 hover:text-white"
                        >
                          <MessageCircle className="h-3 w-3" />
                          WA
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-white/12 pt-3">
                <span className="font-mono-receipt text-[10px] text-[#E9DEC9]/65">
                  WA {activeBranch.whatsappDisplay}
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection('lokasi')}
                  className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#F7BE38] hover:underline"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Buka Peta &amp; Rute Cabang
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ================================================================= */}
        {/* POPOVER 2: QUICK GLASS MENU SEARCH & 1-CLICK + NAMPAN             */}
        {/* ================================================================= */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full right-0 z-50 mt-2.5 w-full max-w-xl overflow-hidden rounded-3xl border border-white/22 bg-[#161311]/82 p-4 text-[#FFFDF9] shadow-[0_24px_64px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl backdrop-saturate-150"
            >
              {/* Search Input Field */}
              <div className="flex items-center gap-2.5 rounded-2xl border border-white/20 bg-white/[0.08] px-3.5 py-2.5 focus-within:border-[#EAA221]">
                <Search className="h-4 w-4 shrink-0 text-[#F7BE38]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari menu, isian, saus, atau harga (cth: moza, pedas, 10k, dimsum)..."
                  className="w-full bg-transparent text-xs font-semibold text-[#FFFDF9] placeholder:text-white/45 focus:outline-none sm:text-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                    className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Quick Filter Chips */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="font-mono-receipt text-[10px] font-bold text-white/45 uppercase">
                  Cepat:
                </span>
                {QUICK_SEARCH_CHIPS.map((chip) => {
                  const active = searchQuery.toLowerCase() === chip.toLowerCase();
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setSearchQuery(active ? '' : chip)}
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${active
                        ? 'border-[#EAA221] bg-[#EAA221] text-[#161412]'
                        : 'border-white/15 bg-white/[0.06] text-[#E9DEC9] hover:border-white/30 hover:bg-white/12'
                        }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>

              {/* Search Results List */}
              <div className="mt-3 max-h-[340px] space-y-2 overflow-y-auto pr-1">
                {searchResults.menus.length === 0 && searchResults.combos.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/15 py-7 text-center">
                    <p className="text-xs font-bold text-[#E9DEC9]">
                      Tidak ada menu yang cocok dengan &ldquo;{searchQuery}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setIsSmartPickOpen(true);
                      }}
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#EAA221] px-4 py-1.5 text-[11px] font-extrabold text-[#161412]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Coba Bingung Pilih?
                    </button>
                  </div>
                ) : (
                  <>
                    {searchResults.menus.map((item) => {
                      const defaultVariant = item.variants[0];

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleRakitFromSearch(item.id)}
                          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-2.5 text-left transition hover:border-white/25 hover:bg-white/[0.10]"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-11 w-11 shrink-0 rounded-xl border border-white/20 object-cover"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate text-xs font-extrabold text-[#FFFDF9] sm:text-sm">
                                  {item.name}
                                </span>
                                <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono-receipt text-[9px] font-bold text-[#F7BE38]">
                                  {item.origin}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-[11px] text-[#E9DEC9]/70">
                                {defaultVariant.label} • Mulai{' '}
                                <strong className="text-[#F7BE38]">
                                  {formatRupiah(defaultVariant.price)}
                                </strong>
                              </p>
                            </div>
                          </div>

                          <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-[10.5px] font-bold text-[#F7BE38]">
                            Racik →
                          </span>
                        </button>
                      );
                    })}

                    {searchResults.combos.map((combo) => (
                      <button
                        key={combo.id}
                        type="button"
                        onClick={() => scrollToSection('paket')}
                        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#EAA221]/25 bg-[#EAA221]/[0.08] p-2.5 text-left transition hover:border-[#EAA221]/50"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <img
                            src={combo.image}
                            alt={combo.name}
                            className="h-11 w-11 shrink-0 rounded-xl border border-[#EAA221]/40 object-cover"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-extrabold text-[#FFFDF9] sm:text-sm">
                                {combo.name}
                              </span>
                              <span className="rounded bg-[#C92A2A] px-1.5 py-0.5 font-mono-receipt text-[9px] font-bold text-white">
                                PAKET
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-[#E9DEC9]/75">
                              {combo.itemsSummary.join(' + ')} •{' '}
                              <strong className="text-[#F7BE38]">
                                {formatRupiah(combo.price)}
                              </strong>
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-full border border-[#EAA221]/35 bg-[#EAA221]/15 px-3 py-1 text-[10.5px] font-bold text-[#F7BE38]">
                          Lihat →
                        </span>
                      </button>
                    ))}
                  </>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-white/12 pt-2.5 text-[10px] text-white/55">
                <span className="font-mono-receipt">Harga asli lapak • Tanpa biaya ojol</span>
                <button
                  type="button"
                  onClick={() => scrollToSection('rakit-jajan')}
                  className="font-bold text-[#F7BE38] hover:underline"
                >
                  Kustomisasi Saus &amp; Isian →
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ================================================================= */}
        {/* MOBILE CLEAN OPAQUE DRAWER (ZERO BLEED-THROUGH OVERLAP!)          */}
        {/* ================================================================= */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setMobileMenuOpen(false)}
                aria-hidden="true"
                className="fixed inset-0 -z-10 bg-black/55 backdrop-blur-[3px] xl:hidden"
              />
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.22 }}
                className="mt-2.5 max-h-[80svh] overflow-y-auto rounded-3xl border border-[#EAA221]/30 bg-[#161311]/[0.98] p-3.5 text-[#FFFDF9] shadow-[0_24px_64px_rgba(0,0,0,0.75)] xl:hidden"
              >
                {/* Mobile Active Branch Strip — clean single horizontal scrollable row (no jagged 2-row stacking) */}
                <div className="mb-3 rounded-2xl border border-white/12 bg-[#211C19] p-2.5">
                  <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#F7BE38] uppercase">
                    <span className="font-mono-receipt">CABANG AKTIF</span>
                    <span className="font-mono-receipt text-white/70">{wibTime.label}</span>
                  </div>
                  <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-0.5">
                    {KHANTAKO_BRANCHES.map((branch) => {
                      const meta = BRANCH_META[branch.id] ?? BRANCH_META.gading;
                      const active = branch.id === activeBranch.id;
                      return (
                        <button
                          key={branch.id}
                          type="button"
                          onClick={() => handleSelectBranch(branch.id, meta.shortName)}
                          className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition ${
                            active
                              ? 'border-[#EAA221] bg-[#EAA221] text-[#161412]'
                              : 'border-white/15 bg-white/[0.06] text-[#E9DEC9]'
                          }`}
                        >
                          {meta.shortName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Navigation Grid */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollToSection('beranda')}
                    className={`rounded-xl px-3.5 py-2 text-left text-[11.5px] font-extrabold tracking-wider ${
                      activeNav === null
                        ? 'bg-[#EAA221] text-[#161412]'
                        : 'bg-[#211C19] text-[#E9DEC9] hover:bg-white/10'
                    }`}
                  >
                    BERANDA
                  </button>
                  {NAV_LINKS.map((link) => (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => scrollToSection(link.id)}
                      className={`rounded-xl px-3.5 py-2 text-left text-[11.5px] font-extrabold tracking-wider ${
                        activeNav === link.id
                          ? 'bg-[#EAA221] text-[#161412]'
                          : 'bg-[#211C19] text-[#E9DEC9] hover:bg-white/10'
                      }`}
                    >
                      {link.label}
                    </button>
                  ))}
                </div>

                {/* Bottom Functional Actions */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsSmartPickOpen(true);
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#EAA221]/50 bg-[#EAA221]/15 px-3 py-2.5 text-xs font-extrabold text-[#F7BE38]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Bingung Pilih?
                  </button>
                  <a
                    href={`https://wa.me/${activeBranch.whatsappNumber}?text=${encodeURIComponent(
                      `Halo KHANTAKO (${activeBranch.name}), saya mau pre-order menu hari ini.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-extrabold text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WA Cabang
                  </a>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ================================================================= */}
        {/* POPOVER 4: FLOATING STRUK NAMPAN (NGAMBANG DI BAWAH IKON TAS)     */}
        {/* ================================================================= */}
        <AnimatePresence>
          {receiptMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setReceiptMenuOpen(false)}
                className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] sm:hidden"
              />
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-full right-0 z-50 mt-2.5 w-full max-w-[370px] overflow-hidden rounded-[24px] border-2 border-[#161412] bg-[#FFFDF9] text-[#161412] shadow-[0_24px_64px_rgba(0,0,0,0.45),6px_6px_0px_#EAA221]"
              >
                {/* Receipt Top Header */}
                <div className="flex items-center justify-between gap-2 border-b-2 border-dashed border-[#161412]/15 bg-[#F6EFE2] px-4 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Receipt className="h-3.5 w-3.5 shrink-0 text-[#C92A2A]" />
                      <span className="font-mono-receipt text-[10.5px] font-black tracking-[0.16em] text-[#161412] uppercase">
                        STRUK NAMPAN ({totalItems})
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[10.5px] font-semibold text-[#161412]/65">
                      Cabang aktif: <strong className="text-[#C92A2A]">{activeBranchMeta.shortName}</strong>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {items.length > 0 && (
                      <button
                        type="button"
                        onClick={() => clearCart()}
                        className="cursor-pointer rounded-full border border-[#161412]/15 bg-white px-2.5 py-1 font-mono-receipt text-[9.5px] font-bold text-[#C92A2A] transition hover:bg-[#C92A2A] hover:text-white"
                      >
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setReceiptMenuOpen(false)}
                      aria-label="Tutup struk nampan"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#161412] text-[#F7BE38] transition hover:bg-[#C92A2A] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Receipt Body */}
                {items.length === 0 ? (
                  <div className="px-5 py-6 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6EFE2] text-[#C92A2A]">
                      <ShoppingBag className="h-6 w-6" />
                    </div>
                    <p className="font-display mt-3 text-lg text-[#161412] uppercase">
                      NAMPAN MASIH KOSONG
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#161412]/65">
                      Yuk pilih menu favoritmu &amp; racik isian/sausnya di Rakit Nampan — nanti otomatis tercatat di struk ngambang ini.
                    </p>
                    <button
                      type="button"
                      onClick={() => scrollToSection('rakit-jajan')}
                      className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#161412] px-4 py-2.5 text-xs font-extrabold tracking-wider text-[#F7BE38] uppercase transition hover:bg-[#C92A2A] hover:text-white"
                    >
                      <span>Mulai Rakit Nampan</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Ordered Items List */}
                    <div className="menu-scroll max-h-[38svh] divide-y divide-dashed divide-[#161412]/12 overflow-y-auto px-3.5 py-2">
                      {items.map((item) => (
                        <div key={item.key} className="flex items-start gap-2.5 py-2.5">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-11 w-11 shrink-0 rounded-full border border-[#161412]/15 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs leading-snug font-extrabold text-[#161412]">
                                {item.name}{' '}
                                <span className="font-bold text-[#C92A2A]">
                                  ({item.variantLabel})
                                </span>
                              </p>
                              <span className="shrink-0 font-mono-receipt text-xs font-black text-[#161412]">
                                {formatRupiah(item.price * item.qty)}
                              </span>
                            </div>
                            {item.note && (
                              <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#161412]/65">
                                {item.note}
                              </p>
                            )}
                            <div className="mt-1.5 flex items-center justify-between gap-2">
                              <div className="inline-flex items-center overflow-hidden rounded-full border border-[#161412]/20 bg-[#F6EFE2]">
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.key, -1)}
                                  aria-label={`Kurangi ${item.name}`}
                                  className="flex h-6 w-6 cursor-pointer items-center justify-center text-[#161412] transition hover:bg-[#EAA221]"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="min-w-[22px] text-center font-mono-receipt text-[11px] font-black text-[#161412]">
                                  {item.qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.key, 1)}
                                  aria-label={`Tambah ${item.name}`}
                                  className="flex h-6 w-6 cursor-pointer items-center justify-center text-[#161412] transition hover:bg-[#EAA221]"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(item.key)}
                                aria-label={`Hapus ${item.name}`}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-[#161412]/55 transition hover:bg-rose-50 hover:text-[#C92A2A]"
                              >
                                <Trash2 className="h-3 w-3" />
                                Hapus
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Compact Split Bill + Total + Checkout CTA */}
                    <div className="border-t-2 border-dashed border-[#161412]/15 bg-[#F6EFE2]/80 px-4 py-3">
                      {/* Patungan / Split Bill quick pills */}
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-mono-receipt text-[10px] font-bold text-[#161412]/70 uppercase">
                          <Users className="h-3 w-3 text-[#C92A2A]" />
                          Patungan
                        </span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setSplitCount(n)}
                              className={`h-6 w-6 cursor-pointer rounded-full font-mono-receipt text-[10px] font-extrabold transition ${
                                splitCount === n
                                  ? 'bg-[#161412] text-[#F7BE38]'
                                  : 'bg-white text-[#161412]/70 ring-1 ring-[#161412]/15 hover:bg-[#EAA221]/30'
                              }`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="block font-mono-receipt text-[10px] font-bold text-[#161412]/65 uppercase">
                            Total Harga Lapak
                          </span>
                          {splitCount > 1 && (
                            <span className="font-mono-receipt text-[10px] font-extrabold text-[#C92A2A]">
                              ≈ {formatRupiah(Math.ceil(total / splitCount))} / orang ({splitCount} org)
                            </span>
                          )}
                        </div>
                        <span className="font-mono-receipt text-lg font-black text-[#161412]">
                          {formatRupiah(total)}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setReceiptMenuOpen(false);
                            setIsCheckoutOpen(true);
                          }}
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-extrabold tracking-wide text-white uppercase shadow-md transition hover:bg-emerald-700"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Pesan via WA</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollToSection('rakit-jajan')}
                          className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-full border-2 border-[#161412] bg-white px-3 py-2 text-[11px] font-extrabold text-[#161412] transition hover:bg-[#EAA221]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Menu
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
