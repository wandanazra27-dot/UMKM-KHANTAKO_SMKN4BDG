import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Flame, Plus, Sparkles, X } from 'lucide-react';
import { MENU_ITEMS, formatRupiah } from '../data/menuData';
import { useCart } from '../context/CartContext';

type BudgetOption = 'hemat' | 'sedang' | 'rame';
type MoodOption = 'lumer' | 'gurih' | 'pedas' | 'dimsum' | 'bakar' | 'manis';

export const SmartPickModal: React.FC = () => {
  const { isSmartPickOpen, setIsSmartPickOpen, addItem, showToast } = useCart();
  const [budget, setBudget] = useState<BudgetOption>('sedang');
  const [mood, setMood] = useState<MoodOption>('lumer');

  const recommendation = useMemo(() => {
    const picks: { menuId: string; variantId: string; reason: string; note?: string }[] = [];

    if (mood === 'dimsum') {
      if (budget === 'hemat') {
        picks.push({
          menuId: 'dimsum',
          variantId: 'dim-mix',
          reason: '4 pcs dimsum kukus hangat + Chilli Oil wangi!',
          note: 'Saus Dimsum + Chilli Oil',
        });
      } else if (budget === 'sedang') {
        picks.push({
          menuId: 'dimsum',
          variantId: 'dim-mix',
          reason: 'Dimsum Mix 4 Pcs padat daging.',
          note: 'Saus Dimsum + Chilli Oil',
        });
        picks.push({
          menuId: 'takoyaki',
          variantId: 'tako-6',
          reason: 'Pasangan gurih hangat dari pan.',
        });
      } else {
        picks.push({
          menuId: 'dimsum',
          variantId: 'dim-seafood',
          reason: 'Varian Siomay Seafood premium 4 pcs.',
          note: 'Saus Dimsum + Chilli Oil',
        });
        picks.push({
          menuId: 'dimsum',
          variantId: 'dim-kulit-tahu',
          reason: 'Siomay Kulit Tahu lembut buat sharing.',
          note: 'Saus Dimsum + Chilli Oil',
        });
        picks.push({
          menuId: 'takoyaki',
          variantId: 'tako-10',
          reason: 'Biar makin komplit & kenyang bareng!',
        });
      }
    } else if (mood === 'bakar') {
      if (budget === 'hemat') {
        picks.push({
          menuId: 'sosis-bakar',
          variantId: 'sosis-jumbo',
          reason: 'Sosis jumbo juicy aroma bakaran cuma 15K!',
        });
      } else if (budget === 'sedang') {
        picks.push({
          menuId: 'sosis-bakar',
          variantId: 'sosis-jumbo',
          reason: 'Wangi smoky, saus tomat + mayo + pedas.',
        });
        picks.push({
          menuId: 'dimsum',
          variantId: 'dim-mix',
          reason: 'Pendamping kukus lembut + Chilli Oil.',
          note: 'Saus Dimsum + Chilli Oil',
        });
      } else {
        picks.push({
          menuId: 'sosis-bakar',
          variantId: 'sosis-jumbo',
          reason: 'Sosis bakar jumbo favorit nongkrong.',
        });
        picks.push({
          menuId: 'takoyaki',
          variantId: 'tako-15',
          reason: 'Porsi isi 15 paling puas buat rame-rame.',
        });
        picks.push({
          menuId: 'mac-n-cheese',
          variantId: 'mac-moza',
          reason: 'Tambahan creamy keju lumer.',
        });
      }
    } else if (mood === 'pedas') {
      if (budget === 'hemat') {
        picks.push({
          menuId: 'topokki',
          variantId: 'topo-odeng',
          reason: 'Pedas gurih gochujang pas di kantong!',
        });
      } else if (budget === 'sedang') {
        picks.push({
          menuId: 'topokki',
          variantId: 'topo-odeng',
          reason: 'Kuah gochujang pekat + odeng lembut.',
        });
        picks.push({
          menuId: 'dimsum',
          variantId: 'dim-mix',
          reason: 'Dimsum kukus cocol Extra Chilli Oil pedas!',
          note: 'Extra Chilli Oil (+2K)',
        });
      } else {
        picks.push({
          menuId: 'topokki',
          variantId: 'topo-moza',
          reason: 'Wajib ada buat pecinta pedas Korea.',
        });
        picks.push({
          menuId: 'dimsum',
          variantId: 'dim-mix',
          reason: 'Dimsum + Chilli Oil makin nampol.',
          note: 'Extra Chilli Oil (+2K)',
        });
        picks.push({
          menuId: 'corndog',
          variantId: 'corn-sosis',
          reason: 'Sosis + moza penyeimbang pedas.',
        });
      }
    } else if (mood === 'lumer') {
      if (budget === 'hemat') {
        picks.push({
          menuId: 'corndog',
          variantId: 'corn-full',
          reason: 'Full mozzarella cuma 10K!',
        });
        picks.push({
          menuId: 'mac-n-cheese',
          variantId: 'mac-ori',
          reason: 'Creamy keju hangat cuma 10K.',
        });
      } else if (budget === 'sedang') {
        picks.push({
          menuId: 'okonomiyaki',
          variantId: 'okono-moza',
          reason: 'Tebal, gurih, topping moza melimpah.',
        });
        picks.push({
          menuId: 'corndog',
          variantId: 'corn-full',
          reason: 'Tarikan keju wajib coba.',
        });
      } else {
        picks.push({
          menuId: 'okonomiyaki',
          variantId: 'okono-moza',
          reason: 'Menu sharing paling lumer.',
        });
        picks.push({
          menuId: 'mac-n-cheese',
          variantId: 'mac-moza',
          reason: 'Double keju super creamy.',
        });
        picks.push({
          menuId: 'corndog',
          variantId: 'corn-sosis',
          reason: 'Krispi hangat isi sosis + moza.',
        });
      }
    } else if (mood === 'manis') {
      picks.push({
        menuId: 'bungeoppang',
        variantId: 'bung-2pcs',
        reason: '2 pcs kue ikan hangat manis renyah!',
        note: 'Mix Coklat & Keju',
      });
      if (budget !== 'hemat') {
        picks.push({
          menuId: 'takoyaki',
          variantId: 'tako-6',
          reason: 'Biar ada penyeimbang gurihnya.',
        });
      }
      if (budget === 'rame') {
        picks.push({
          menuId: 'dimsum',
          variantId: 'dim-mix',
          reason: 'Tambahan dimsum hangat buat sharing.',
        });
      }
    } else {
      // gurih
      if (budget === 'hemat') {
        picks.push({
          menuId: 'takoyaki',
          variantId: 'tako-10',
          reason: 'Isi 10 paling pas & kenyang.',
        });
      } else if (budget === 'sedang') {
        picks.push({
          menuId: 'takoyaki',
          variantId: 'tako-10',
          reason: 'Signature Khantako!',
        });
        picks.push({
          menuId: 'okonomiyaki',
          variantId: 'okono-ori',
          reason: 'Duet Jepang paling mantap.',
        });
      } else {
        picks.push({
          menuId: 'takoyaki',
          variantId: 'tako-15',
          reason: 'Isi 15 buat sharing bareng.',
        });
        picks.push({
          menuId: 'okonomiyaki',
          variantId: 'okono-moza',
          reason: 'Gurih + lumer bikin nagih.',
        });
        picks.push({
          menuId: 'sosis-bakar',
          variantId: 'sosis-jumbo',
          reason: 'Sosis bakar jumbo pelengkap nongkrong.',
        });
      }
    }

    return picks.map((p) => {
      const menu = MENU_ITEMS.find((m) => m.id === p.menuId)!;
      const variant = menu.variants.find((v) => v.id === p.variantId) ?? menu.variants[0];
      return { menu, variant, reason: p.reason, note: p.note };
    });
  }, [budget, mood]);

  const totalPrice = recommendation.reduce((sum, r) => sum + r.variant.price, 0);

  const addAllRecommendations = () => {
    recommendation.forEach((r) => addItem(r.menu.id, r.variant.id, 1, r.note));
    showToast('Semua rekomendasi masuk ke Nampan!');
    setIsSmartPickOpen(false);
    const el = document.getElementById('rakit-jajan');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {isSmartPickOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSmartPickOpen(false)}
            className="absolute inset-0 bg-[#161412]/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#161412] p-6 text-[#FFFDF9] shadow-2xl ring-1 ring-[#EAA221]/30"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAA221]/15 px-3 py-1 text-[10px] font-bold tracking-widest text-[#F7BE38] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  SMART CRAVING FINDER
                </span>
                <h3 className="font-display mt-2 text-3xl tracking-wide text-[#FFFDF9]">
                  BINGUNG MAU JAJAN APA?
                </h3>
                <p className="mt-1 text-xs text-[#E9DEC9]/70">
                  Pilih budget &amp; mood rasamu, biar Khantako pilihkan kombinasi paling pas!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSmartPickOpen(false)}
                aria-label="Tutup"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#EAA221] hover:text-[#161412]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Step 1: Budget */}
            <div className="mt-5">
              <p className="text-[11px] font-bold tracking-widest text-[#E9DEC9]/60 uppercase">
                1. Budget Jajan
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[
                  { id: 'hemat' as const, label: 'Hemat', sub: '≤ 20K' },
                  { id: 'sedang' as const, label: 'Puas', sub: '25K – 45K' },
                  { id: 'rame' as const, label: 'Rame-Rame', sub: '50K+' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBudget(opt.id)}
                    className={`rounded-2xl border p-3 text-left transition ${
                      budget === opt.id
                        ? 'border-[#EAA221] bg-[#EAA221] text-[#161412]'
                        : 'border-white/10 bg-white/5 text-[#E9DEC9] hover:border-[#EAA221]/50'
                    }`}
                  >
                    <p className="text-xs font-extrabold">{opt.label}</p>
                    <p className="font-mono-receipt text-[11px] opacity-80">{opt.sub}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Mood (All 8 Khantako Menus Covered including Dimsum & Sosis Bakar!) */}
            <div className="mt-4">
              <p className="text-[11px] font-bold tracking-widest text-[#E9DEC9]/60 uppercase">
                2. Lagi Pengin Rasa Apa?
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {[
                  { id: 'lumer' as const, label: 'Keju Lumer' },
                  { id: 'gurih' as const, label: 'Gurih Jepang' },
                  { id: 'pedas' as const, label: 'Pedas Korea' },
                  { id: 'dimsum' as const, label: 'Dimsum & Kukus' },
                  { id: 'bakar' as const, label: 'Bakar & Smoky' },
                  { id: 'manis' as const, label: 'Manis Hangat' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMood(opt.id)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      mood === opt.id
                        ? 'border-[#C92A2A] bg-[#C92A2A] text-white'
                        : 'border-white/10 bg-white/5 text-[#E9DEC9] hover:border-white/30'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Result Cards */}
            <div className="mt-5 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#F7BE38]">
                  <Flame className="h-4 w-4" />
                  REKOMENDASI UNTUKMU
                </span>
                <span className="font-mono-receipt text-sm font-extrabold text-white">
                  Total {formatRupiah(totalPrice)}
                </span>
              </div>

              <div className="space-y-2.5">
                {recommendation.map((rec) => (
                  <div
                    key={`${rec.menu.id}-${rec.variant.id}`}
                    className="flex items-center gap-3 rounded-xl bg-white/5 p-2.5"
                  >
                    <img
                      src={rec.menu.image}
                      alt={rec.menu.name}
                      className="h-12 w-12 shrink-0 rounded-full border border-[#EAA221]/50 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-white">
                        {rec.menu.name}{' '}
                        <span className="text-[#F7BE38]">({rec.variant.label})</span>
                      </p>
                      <p className="text-[11px] text-[#E9DEC9]/70">{rec.reason}</p>
                    </div>
                    <span className="font-mono-receipt text-xs font-bold text-[#F7BE38]">
                      {formatRupiah(rec.variant.price)}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addAllRecommendations}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#EAA221] py-3 text-xs font-extrabold tracking-wider text-[#161412] uppercase shadow-lg transition hover:bg-[#F7BE38]"
              >
                <Plus className="h-4 w-4" />
                MASUKKAN SEMUA KE NAMPAN
                <Check className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
