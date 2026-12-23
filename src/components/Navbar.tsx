import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, ShoppingBag, Sparkles, X } from 'lucide-react';
import { formatK } from '../data/menuData';
import { useCart } from '../context/CartContext';
import { KhantakoLogo } from './KhantakoLogo';

const NAV_LINKS = [
  { id: 'beranda', label: 'BERANDA' },
  { id: 'meja-mutar', label: 'SIGNATURE' },
  { id: 'rakit-jajan', label: 'RAKIT JAJAN' },
  { id: 'craving', label: 'BUKU MENU' },
  { id: 'paket', label: 'PAKET' },
  { id: 'galeri', label: 'GALERI' },
];

export const Navbar: React.FC = () => {
  const { totalItems, total, setIsCheckoutOpen, setIsSmartPickOpen } = useCart();
  const [activeSection, setActiveSection] = useState('beranda');
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 30);
      const triggerY = 180;
      let current = NAV_LINKS[0].id;
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom > triggerY) {
          current = link.id;
          break;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
        scrolled ? 'py-2.5' : 'py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Glass Brand Pill */}
        <button
          onClick={() => scrollToSection('beranda')}
          className="group flex items-center gap-2 rounded-full bg-[#161412]/40 py-1.5 pr-4 pl-2 text-[#FFFDF9] shadow-[0_8px_28px_rgba(0,0,0,0.25)] ring-1 ring-white/20 backdrop-blur-xl transition hover:bg-[#161412]/60 hover:ring-[#EAA221]/60"
        >
          <KhantakoLogo
            variant="icon"
            className="h-8 w-8 transition-transform group-hover:rotate-12"
          />
          <span className="font-display text-xl tracking-wider drop-shadow-sm">KHANTAKO</span>
        </button>

        {/* Center: Frosted Glass Floating Pill Nav (Desktop) */}
        <nav className="hidden items-center gap-1 rounded-full bg-[#161412]/40 p-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.28)] ring-1 ring-white/20 backdrop-blur-xl lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className={`relative rounded-full px-4 py-1.5 text-xs font-bold tracking-wider transition-colors ${
                  isActive ? 'text-[#161412]' : 'text-[#FFFDF9]/85 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#EAA221] shadow-sm"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Glass Smart Pick + Glass-Gold Cart CTA */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSmartPickOpen(true)}
            className="hidden items-center gap-1.5 rounded-full bg-[#161412]/40 px-4 py-2 text-xs font-bold text-[#F7BE38] shadow-[0_8px_24px_rgba(0,0,0,0.22)] ring-1 ring-white/20 backdrop-blur-xl transition hover:bg-[#EAA221] hover:text-[#161412] hover:ring-[#EAA221] sm:flex"
          >
            <Sparkles className="h-3.5 w-3.5" />
            BINGUNG PILIH?
          </button>

          <button
            onClick={() => setIsCheckoutOpen(true)}
            className="flex items-center gap-2 rounded-full bg-[#EAA221]/90 px-4 py-2 text-xs font-extrabold tracking-wide text-[#161412] shadow-[0_8px_28px_rgba(234,162,33,0.3)] ring-1 ring-white/30 backdrop-blur-xl transition hover:bg-[#F7BE38] active:scale-95"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">NAMPAN</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#161412]/90 px-1.5 text-[11px] font-bold text-[#F7BE38]">
              {totalItems}
            </span>
            {total > 0 && (
              <span className="hidden font-mono-receipt text-[11px] font-bold md:inline">
                • {formatK(total)}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#161412]/45 text-[#FFFDF9] ring-1 ring-white/20 backdrop-blur-xl lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Glass Dropdown Nav */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mt-2 rounded-2xl border border-white/20 bg-[#161412]/70 p-4 text-[#FFFDF9] shadow-2xl backdrop-blur-2xl lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className={`rounded-xl px-4 py-2.5 text-left text-sm font-bold tracking-wider ${
                  activeSection === link.id
                    ? 'bg-[#EAA221] text-[#161412]'
                    : 'text-[#E9DEC9] hover:bg-white/10'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setIsSmartPickOpen(true);
              }}
              className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-[#EAA221]/50 bg-[#EAA221]/15 px-4 py-2.5 text-sm font-bold text-[#F7BE38]"
            >
              <Sparkles className="h-4 w-4" />
              Bingung Pilih? Coba Smart Craving!
            </button>
          </div>
        </motion.div>
      )}
    </header>
  );
};
