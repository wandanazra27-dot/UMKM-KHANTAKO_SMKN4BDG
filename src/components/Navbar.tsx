import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  Check,
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  Menu,
  MessageCircle,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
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
  { sectionId: 'galeri', navId: 'paket' },
  { sectionId: 'alur-pesan', navId: 'alur-pesan' },
  { sectionId: 'paket-acara', navId: 'paket-acara' },
  { sectionId: 'ulasan', navId: null },
  { sectionId: 'lokasi', navId: 'lokasi' },
  { sectionId: 'faq', navId: 'lokasi' },
];

const BRANCH_META: Record<string, { shortName: string; openHour: number; closeHour: number }> = {
  gading: { shortName: 'Gading Tutuka', openHour: 11, closeHour: 22 },
  junti: { shortName: 'Gading Junti Asri', openHour: 10, closeHour: 21 },
  miko: { shortName: 'Miko Mall', openHour: 10, closeHour: 21 },
  podomoro: { shortName: 'Podomoro', openHour: 11, closeHour: 21 },
  citylink: { shortName: 'Citylink Mall', openHour: 11, closeHour: 21 },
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
    totalItems,
    total,
    selectedBranchId,
    setSelectedBranchId,
    setIsCheckoutOpen,
    setIsSmartPickOpen,
    addItem,
    addCombo,
    showToast,
  } = useCart();

  const [activeNav, setActiveNav] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);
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
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setBranchMenuOpen(false);
        setMobileMenuOpen(false);
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setBranchMenuOpen(false);
        setSearchOpen(false);
        setMobileMenuOpen(false);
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
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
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

  const handleQuickAddMenu = (menuId: string, variantId: string) => {
    addItem(menuId, variantId, 1);
    const key = `${menuId}-${variantId}`;
    setJustAddedKey(key);
    setTimeout(() => setJustAddedKey((prev) => (prev === key ? null : prev)), 1100);
  };

  const handleQuickAddCombo = (comboId: string) => {
    const combo = COMBO_PACKAGES.find((c) => c.id === comboId);
    if (!combo) return;
    addCombo(combo);
    setJustAddedKey(comboId);
    setTimeout(() => setJustAddedKey((prev) => (prev === comboId ? null : prev)), 1100);
  };

  const handleSelectBranch = (branchId: string, branchName: string) => {
    setSelectedBranchId(branchId);
    setBranchMenuOpen(false);
    showToast(`Cabang aktif diganti ke ${branchName}`);
  };

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 right-0 left-0 z-50 px-3 transition-all duration-300 sm:px-5 lg:px-8 ${scrolled ? 'pt-2' : 'pt-3.5'
        }`}
    >
      <div className="relative mx-auto max-w-7xl">
        {/* ================================================================= */}
        {/* UNIFIED FROSTED LIQUID-GLASS BAR                                  */}
        {/* ================================================================= */}
        <div
          className={`relative overflow-hidden rounded-full border transition-all duration-300 backdrop-blur-2xl backdrop-saturate-150 ${scrolled
            ? 'border-white/25 bg-[#181412]/58 shadow-[0_14px_42px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.32),inset_0_-1px_0_rgba(255,255,255,0.08)]'
            : 'border-white/28 bg-[#181412]/48 shadow-[0_10px_34px_rgba(0,0,0,0.20),inset_0_1px_0_rgba(255,255,255,0.36),inset_0_-1px_0_rgba(255,255,255,0.10)]'
            }`}
        >
          {/* Specular Top-Glass Reflection Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/[0.16] via-white/[0.04] to-transparent"
          />

          <div className="relative z-10 flex items-center justify-between gap-2 px-2.5 py-1.5 sm:px-3 sm:py-2">
            {/* LEFT: Brand + Live Branch Status Switcher */}
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => scrollToSection('beranda')}
                className="group flex shrink-0 items-center gap-2 rounded-full px-1.5 py-0.5 text-[#FFFDF9] transition hover:bg-white/10"
              >
                <KhantakoLogo
                  variant="icon"
                  className="h-8 w-8 transition-transform duration-300 group-hover:rotate-12"
                />
                <span className="font-brand text-sm tracking-wide drop-shadow-sm sm:text-base">
                  KHANTAKO
                </span>
              </button>

              {/* Vertical glass divider */}
              <span
                aria-hidden="true"
                className="hidden h-5 w-px bg-white/20 sm:inline-block"
              />

              {/* Live Active Branch Switcher + Real-time Open/Closed WIB Indicator */}
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setMobileMenuOpen(false);
                  setBranchMenuOpen((v) => !v);
                }}
                aria-expanded={branchMenuOpen}
                title="Ganti cabang aktif & cek jam buka real-time"
                className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-bold transition sm:flex ${branchMenuOpen
                  ? 'border-[#EAA221]/80 bg-white/18 text-[#F7BE38]'
                  : 'border-white/15 bg-white/[0.08] text-[#FFFDF9]/90 hover:border-white/30 hover:bg-white/15'
                  }`}
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  {isActiveBranchOpen && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${isActiveBranchOpen ? 'bg-emerald-400' : 'bg-[#EAA221]'
                      }`}
                  />
                </span>
                <span className="max-w-[96px] truncate xl:max-w-[125px]">
                  {activeBranchMeta.shortName}
                </span>
                <span
                  className={`hidden rounded px-1 py-0.5 font-mono-receipt text-[9px] font-extrabold uppercase xl:inline ${isActiveBranchOpen
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-[#EAA221]/20 text-[#F7BE38]'
                    }`}
                >
                  {isActiveBranchOpen ? 'BUKA' : `${activeBranchMeta.openHour}.00`}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-white/70 transition-transform ${branchMenuOpen ? 'rotate-180' : ''
                    }`}
                />
              </button>
            </div>

            {/* CENTER: Layered Glass Nav Pill Track (Desktop) */}
            <nav
              aria-label="Navigasi utama"
              className="hidden items-center gap-0.5 rounded-full border border-white/12 bg-black/20 p-1 lg:flex"
            >
              {NAV_LINKS.map((link) => {
                const isActive = activeNav === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className={`relative rounded-full px-3 py-1.5 text-[11px] font-extrabold tracking-wider transition-colors xl:px-3.5 ${isActive ? 'text-[#161412]' : 'text-[#FFFDF9]/85 hover:text-white'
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
            <div className="flex shrink-0 items-center gap-1.5">
              {/* Quick Menu Search Button (Ctrl+K) */}
              <button
                type="button"
                onClick={() => {
                  setBranchMenuOpen(false);
                  setMobileMenuOpen(false);
                  setSearchOpen((v) => !v);
                }}
                aria-label="Cari menu cepat"
                title="Cari menu, isian, atau paket (Ctrl+K)"
                className={`flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-bold transition ${searchOpen
                  ? 'border-[#EAA221] bg-[#EAA221]/25 text-[#F7BE38]'
                  : 'border-white/18 bg-white/[0.08] text-[#FFFDF9]/90 hover:border-white/35 hover:bg-white/16 hover:text-white'
                  }`}
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden font-mono-receipt text-[10px] tracking-wider text-white/70 xl:inline">
                  CARI
                </span>
              </button>

              {/* Smart Craving / Bingung Pilih */}
              <button
                type="button"
                onClick={() => {
                  setBranchMenuOpen(false);
                  setSearchOpen(false);
                  setIsSmartPickOpen(true);
                }}
                title="Bingung pilih? Cari rekomendasi sesuai seleramu"
                className="hidden h-9 items-center gap-1.5 rounded-full border border-[#F7BE38]/35 bg-[#F7BE38]/12 px-3 text-[11px] font-extrabold tracking-wide text-[#F7BE38] transition hover:border-[#EAA221] hover:bg-[#EAA221] hover:text-[#161412] md:flex"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">BINGUNG PILIH?</span>
                <span className="xl:hidden">PILIHKAN</span>
              </button>

              {/* Live Nampan CTA */}
              <motion.button
                key={totalItems}
                initial={{ scale: 0.94 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                type="button"
                onClick={() => {
                  setBranchMenuOpen(false);
                  setSearchOpen(false);
                  setIsCheckoutOpen(true);
                }}
                className="flex h-9 items-center gap-1.5 rounded-full border border-white/35 bg-[#EAA221] px-3.5 text-xs font-extrabold tracking-wide text-[#161412] shadow-[0_6px_20px_rgba(234,162,33,0.35)] transition hover:bg-[#F7BE38] active:scale-95"
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">NAMPAN</span>
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#161412] px-1.5 font-mono-receipt text-[11px] font-bold text-[#F7BE38]">
                  {totalItems}
                </span>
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
                  setMobileMenuOpen((v) => !v);
                }}
                aria-label="Toggle Menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#FFFDF9] transition hover:bg-white/20 lg:hidden"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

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
                      const addedKey = `${item.id}-${defaultVariant.id}`;
                      const isAdded = justAddedKey === addedKey;

                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-2.5 transition hover:border-white/25 hover:bg-white/[0.10]"
                        >
                          <button
                            type="button"
                            onClick={() => scrollToSection('rakit-jajan')}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                          >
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
                          </button>

                          <button
                            type="button"
                            onClick={() => handleQuickAddMenu(item.id, defaultVariant.id)}
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition active:scale-95 ${isAdded
                              ? 'bg-emerald-500 text-white'
                              : 'bg-[#EAA221] text-[#161412] hover:bg-[#F7BE38]'
                              }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Masuk
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                Nampan
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}

                    {searchResults.combos.map((combo) => {
                      const isAdded = justAddedKey === combo.id;
                      return (
                        <div
                          key={combo.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-[#EAA221]/25 bg-[#EAA221]/[0.08] p-2.5 transition hover:border-[#EAA221]/50"
                        >
                          <button
                            type="button"
                            onClick={() => scrollToSection('paket')}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                          >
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
                          </button>

                          <button
                            type="button"
                            onClick={() => handleQuickAddCombo(combo.id)}
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition active:scale-95 ${isAdded
                              ? 'bg-emerald-500 text-white'
                              : 'bg-[#EAA221] text-[#161412] hover:bg-[#F7BE38]'
                              }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Masuk
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                Paket
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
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
        {/* MOBILE FROSTED GLASS DRAWER                                       */}
        {/* ================================================================= */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              className="mt-2.5 overflow-hidden rounded-3xl border border-white/22 bg-[#161311]/82 p-4 text-[#FFFDF9] shadow-[0_24px_64px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl backdrop-saturate-150 lg:hidden"
            >
              {/* Mobile Active Branch Strip */}
              <div className="mb-3 rounded-2xl border border-white/12 bg-white/[0.06] p-3">
                <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#F7BE38] uppercase">
                  <span className="font-mono-receipt">CABANG AKTIF</span>
                  <span className="font-mono-receipt text-white/70">{wibTime.label}</span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {KHANTAKO_BRANCHES.map((branch) => {
                    const meta = BRANCH_META[branch.id] ?? BRANCH_META.gading;
                    const active = branch.id === activeBranch.id;
                    return (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() => handleSelectBranch(branch.id, meta.shortName)}
                        className={`rounded-xl border px-2 py-2 text-center text-[11px] font-extrabold transition ${active
                          ? 'border-[#EAA221] bg-[#EAA221] text-[#161412]'
                          : 'border-white/12 bg-white/[0.05] text-[#E9DEC9]'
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
                  className={`rounded-xl px-3.5 py-2.5 text-left text-xs font-extrabold tracking-wider ${activeNav === null
                    ? 'bg-[#EAA221] text-[#161412]'
                    : 'bg-white/[0.05] text-[#E9DEC9] hover:bg-white/10'
                    }`}
                >
                  BERANDA
                </button>
                {NAV_LINKS.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className={`rounded-xl px-3.5 py-2.5 text-left text-xs font-extrabold tracking-wider ${activeNav === link.id
                      ? 'bg-[#EAA221] text-[#161412]'
                      : 'bg-white/[0.05] text-[#E9DEC9] hover:bg-white/10'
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
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
