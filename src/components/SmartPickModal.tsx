import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Flame,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  COMBO_PACKAGES,
  MENU_ITEMS,
  type MenuItem,
  type MenuVariant,
  formatRupiah,
} from '../data/menuData';
import { KHANTAKO_BRANCHES, useCart } from '../context/CartContext';
import {
  checkGeminiAvailability,
  fetchSmartPickGeminiReply,
} from '../lib/khantakoAiClient';

const SECTION_CHIP_LABELS: Record<string, string> = {
  'rakit-jajan': 'Buka Rakit Nampan',
  paket: 'Lihat 4 Paket Bundling',
  'paket-acara': 'Atur Paket Acara',
  lokasi: 'Lihat Peta 5 Cabang',
  craving: 'Buka Buku Panduan 3D',
  'alur-pesan': 'Lihat Alur Pesan',
};

type BudgetOption = 'hemat' | 'sedang' | 'rame';
type MoodOption = 'lumer' | 'gurih' | 'pedas' | 'dimsum' | 'manis';

interface RecommendationCard {
  menu: MenuItem;
  variant: MenuVariant;
  qty: number;
  customLabel?: string;
  reason: string;
}

interface QuickChip {
  label: string;
  action: 'send' | 'navigate' | 'change-budget' | 'change-mood';
  value: string;
  accent?: 'gold' | 'red' | 'subtle';
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  recommendations?: RecommendationCard[];
  totalPrice?: number;
  chips?: QuickChip[];
  tip?: string;
}

const MOOD_CHIPS: QuickChip[] = [
  { label: 'Keju Lumer', action: 'send', value: 'Lagi pengen Keju Lumer' },
  { label: 'Gurih Jepang', action: 'send', value: 'Lagi pengen Gurih Jepang' },
  { label: 'Pedas Korea', action: 'send', value: 'Lagi pengen Pedas Korea' },
  { label: 'Dimsum & Kukus', action: 'send', value: 'Lagi pengen Dimsum & Kukus' },
  { label: 'Manis Hangat', action: 'send', value: 'Lagi pengen Manis Hangat' },
];

const BUDGET_CHIPS: QuickChip[] = [
  { label: 'Hemat (≤ 20K)', action: 'send', value: 'Budget Hemat (≤ 20K)', accent: 'gold' },
  { label: 'Puas (25K–45K)', action: 'send', value: 'Budget Puas (25K–45K)', accent: 'gold' },
  { label: 'Rame-Rame (50K+)', action: 'send', value: 'Budget Rame-Rame (50K+)', accent: 'gold' },
];

const STARTER_PROMPTS = [
  { label: 'Daftar Menu', value: 'Menu apa aja yang ada?' },
  { label: 'Best Seller', value: 'Menu best seller paling laris apa?' },
  { label: 'Ramah Anak', value: 'Menu tidak pedas untuk anak' },
  { label: 'Info Alergi', value: 'Info alergi seafood & telur' },
  { label: 'Cara Pesan', value: 'Gimana cara pesan & bayarnya?' },
  { label: '5 Cabang', value: 'Lokasi 5 cabang dan jam buka' },
  { label: 'Sewa Booth', value: 'Info sewa booth live untuk acara' },
];

const MOOD_LABELS: Record<MoodOption, string> = {
  lumer: 'Keju Lumer',
  gurih: 'Gurih Jepang',
  pedas: 'Pedas Korea',
  dimsum: 'Dimsum & Kukus',
  manis: 'Manis Hangat',
};

const BUDGET_LABELS: Record<BudgetOption, string> = {
  hemat: 'Hemat (≤ 20K)',
  sedang: 'Puas (25K–45K)',
  rame: 'Rame-Rame (50K+)',
};

function buildMenuCard(
  menuId: string,
  variantId: string,
  reason: string,
  qty = 1,
  customLabel?: string
): RecommendationCard | null {
  const menu = MENU_ITEMS.find((m) => m.id === menuId);
  if (!menu) return null;
  const variant = menu.variants.find((v) => v.id === variantId) ?? menu.variants[0];
  return { menu, variant, qty, customLabel, reason };
}

function getRecommendationsFor(
  mood: MoodOption,
  budget: BudgetOption,
  exactMaxRp?: number
): { cards: RecommendationCard[]; intro: string; tip: string } {
  const raw: (RecommendationCard | null)[] = [];
  let intro = '';
  let tip = 'Kamu bisa langsung racik isian, saus & toppingnya di bagian Rakit Nampan.';

  if (mood === 'manis') {
    if (budget === 'hemat') {
      raw.push(
        buildMenuCard(
          'bungeoppang',
          'bung-2pcs',
          '2 pcs kue ikan panggang hangat, renyah di luar & lumer manis di dalam!',
          1,
          '2 Pcs • Mix Coklat & Redbean'
        )
      );
      intro = 'Pas banget buat ngemil manis hangat hemat! Ini pilihan Bungeoppang terbaik buat kamu:';
    } else if (budget === 'sedang') {
      raw.push(
        buildMenuCard(
          'bungeoppang',
          'bung-2pcs',
          'Isian coklat lumer hangat yang bikin mood langsung naik.',
          1,
          '2 Pcs • Full Coklat Lumer'
        ),
        buildMenuCard(
          'bungeoppang',
          'bung-2pcs',
          'Perpaduan manis kacang merah & gurih lembut keju hangat.',
          1,
          '2 Pcs • Mix Keju & Redbean'
        )
      );
      intro = 'Untuk tim Manis Hangat yang pengen puas (atau berdua), duet 4 kue ikan hangat ini juara banget:';
    } else {
      raw.push(
        buildMenuCard(
          'bungeoppang',
          'bung-2pcs',
          '2 porsi (4 pcs) wangi mentega dengan isian coklat & kacang merah klasik.',
          2,
          'Mix Coklat & Redbean'
        ),
        buildMenuCard(
          'bungeoppang',
          'bung-2pcs',
          '2 porsi (4 pcs) kombinasi manis coklat & keju hangat favorit semua umur.',
          2,
          'Mix Coklat & Keju'
        )
      );
      intro = 'Nongkrong rame-rame tim Manis Hangat? 8 pcs Bungeoppang mix semua rasa ini dijamin ludes cepat:';
    }
    tip = 'Semua Bungeoppang dipanggang dadakan tanpa saus — nikmati selagi kulitnya renyah hangat!';
  } else if (mood === 'lumer') {
    if (budget === 'hemat') {
      if (exactMaxRp && exactMaxRp <= 15000) {
        raw.push(
          buildMenuCard('corndog', 'corn-full', 'Full mozzarella molor panjang, cuma 10K!')
        );
        intro = `Pas banget buat budget ${formatRupiah(exactMaxRp)}! Corndog Full Moza ini kejunya molor maksimal:`;
      } else {
        raw.push(
          buildMenuCard('corndog', 'corn-full', 'Full mozzarella molor panjang, cuma 10K!'),
          buildMenuCard('mac-n-cheese', 'mac-ori', 'Makaroni keju creamy hangat cuma 10K.')
        );
        intro = 'Budget hemat tapi pengen keju lumer maksimal? Kombinasi 20K ini paling worth it:';
      }
    } else if (budget === 'sedang') {
      raw.push(
        buildMenuCard('okonomiyaki', 'okono-moza', 'Pancake Jepang tebal + lelehan mozzarella melimpah.'),
        buildMenuCard('corndog', 'corn-full', 'Tarikan keju krispi yang wajib banget dicoba.')
      );
      intro = 'Buat pecinta Keju Lumer sejati, duet ini kombinasi tekstur krispi & lumer paling mantap:';
    } else {
      raw.push(
        buildMenuCard('okonomiyaki', 'okono-moza', 'Menu sharing utama yang tebal & lumer.'),
        buildMenuCard('mac-n-cheese', 'mac-moza', 'Double keju super creamy di mangkuk hangat.'),
        buildMenuCard('corndog', 'corn-sosis', 'Krispi hangat isi sosis & mozzarella.')
      );
      intro = 'Pesta Keju Lumer buat rame-rame! Ketiga menu ini bikin semua kebagian tarikan kejunya:';
    }
    tip = 'Tips: minta saus dipisah kalau dibawa pulang biar kulit Corndog tetap renyah!';
  } else if (mood === 'pedas') {
    if (budget === 'hemat') {
      if (exactMaxRp && exactMaxRp <= 12000) {
        raw.push(
          buildMenuCard(
            'topokki',
            'topo-ori',
            'Kue beras Korea kenyal dengan kuah gochujang pedas-manis pekat, cuma 10K!'
          )
        );
        intro = `Pas buat budget ${formatRupiah(exactMaxRp)}! Topokki Original ini pedas manisnya nagih banget:`;
      } else {
        raw.push(
          buildMenuCard(
            'topokki',
            'topo-odeng',
            'Kue beras kenyal + ekstra odeng dalam kuah gochujang pedas-manis pekat!'
          )
        );
        intro = 'Lagi ngidam Pedas Korea yang hemat? Topokki Extra Odeng ini paling pas di lidah & kantong:';
      }
    } else if (budget === 'sedang') {
      raw.push(
        buildMenuCard(
          'topokki',
          'topo-moza',
          'Pedas gurih gochujang Korea makin nikmat dengan lelehan mozzarella.'
        ),
        buildMenuCard(
          'corndog',
          'corn-sosis',
          'Pasangan krispi dengan siraman Saus Pedas & taburan bubuk cabai.',
          1,
          'Sosis Moza • Saus Pedas'
        )
      );
      intro = 'Mood Pedas Korea yang nampol & bikin puas! Ini rekomendasi paling laris dari dapur kami:';
    } else {
      raw.push(
        buildMenuCard('topokki', 'topo-moza', 'Menu utama pedas Korea lengkap odeng & keju molor.'),
        buildMenuCard('topokki', 'topo-odeng', 'Porsi ekstra biar kuah gochujang cukup buat semua.'),
        buildMenuCard(
          'corndog',
          'corn-sosis',
          'Krispi hangat dengan Saus Pedas + bubuk cabai buat sharing.',
          1,
          'Sosis Moza • Saus Pedas'
        )
      );
      intro = 'Nongkrong tim Pedas Korea! Kombinasi kuah gochujang hangat & Corndog pedas ini anti gagal:';
    }
    tip = 'Di Rakit Nampan kamu bisa pilih Saus Pedas atau Extra Bubuk Cabai sesuai level pedasmu.';
  } else if (mood === 'dimsum') {
    if (budget === 'hemat') {
      raw.push(
        buildMenuCard(
          'dimsum',
          'dim-mix',
          '4 pcs dimsum kukus hangat padat daging + Saus Dimsum & Chilli Oil wangi!'
        )
      );
      intro = 'Lagi pengen yang hangat & lembut? Dimsum Mix 4 Pcs ini paling favorit di lapak:';
    } else if (budget === 'sedang') {
      raw.push(
        buildMenuCard('dimsum', 'dim-mix', 'Campuran 4 varian favorit dalam satu klakat hangat.'),
        buildMenuCard('dimsum', 'dim-kulit-tahu', 'Siomay ayam balut kulit tahu lembut & gurih.')
      );
      intro = 'Pecinta Dimsum & Kukus wajib coba 2 klakat hangat (total 8 pcs) ini:';
    } else {
      raw.push(
        buildMenuCard('dimsum', 'dim-seafood', '4 pcs Siomay Seafood lembut dengan aroma laut segar.'),
        buildMenuCard('dimsum', 'dim-nori', '4 pcs Siomay Ayam balut nori gurih.'),
        buildMenuCard('dimsum', 'dim-hisikatsu', '4 pcs Hisikatsu padat daging buat sharing ramean.')
      );
      intro = 'Klakat dimsum komplit buat rame-rame (total 12 pcs beragam rasa) — hangat & mengenyangkan:';
    }
    tip = 'Cocolan favorit: padukan Saus Dimsum manis-gurih + Chilli Oil biar aromanya makin keluar!';
  } else {
    if (budget === 'hemat') {
      if (exactMaxRp && exactMaxRp <= 16000) {
        raw.push(
          buildMenuCard(
            'takoyaki',
            'tako-6',
            '6 bola hangat bebas mix isian Tako, Keju, Beef & Crabstick — pas 15K!'
          )
        );
        intro = `Pas buat budget ${formatRupiah(exactMaxRp)}! Takoyaki Isi 6 ini gurih hangatnya juara:`;
      } else {
        raw.push(
          buildMenuCard(
            'takoyaki',
            'tako-10',
            'Signature Khantako! 10 bola hangat bisa mix isian Tako, Keju, Beef & Crabstick.'
          )
        );
        intro = 'Signature Gurih Jepang paling aman & pasti enak — Takoyaki Isi 10 juara banget:';
      }
    } else if (budget === 'sedang') {
      raw.push(
        buildMenuCard('takoyaki', 'tako-10', 'Mix bebas isian + katsuobushi goyang di atasnya.'),
        buildMenuCard('okonomiyaki', 'okono-ori', 'Pancake gurih panggang khas Osaka yang padat & wangi.')
      );
      intro = 'Duet klasik Gurih Jepang paling sering dipesan di Khantako! Pas banget buat puas atau berdua:';
    } else {
      raw.push(
        buildMenuCard('takoyaki', 'tako-15', 'Porsi jumbo 15 bola buat sharing, bebas mix 4 isian!'),
        buildMenuCard('okonomiyaki', 'okono-moza', 'Okonomiyaki tebal + mozzarella lumer buat tengah meja.')
      );
      intro = 'Paket Gurih Jepang buat nongkrong rame-rame! Porsi besar, wangi panggangan, dijamin kenyang:';
    }
    tip = 'Di Rakit Nampan kamu bisa atur isian tiap bola Takoyaki satu per satu (Tako/Keju/Beef/Crabstick).';
  }

  return {
    cards: raw.filter((c): c is RecommendationCard => Boolean(c)),
    intro,
    tip,
  };
}

const OFFICIAL_SCOPE_SUMMARY =
  'Yang tersedia & layanan resmi KHANTAKO saat ini hanya:\n' +
  '• 7 Menu Resmi (100% Halal, dimasak dadakan): Takoyaki, Okonomiyaki, Topokki, Corndog, Mac n Cheese, Bungeoppang, dan Dimsum.\n' +
  '• Pemesanan Harian: Rakit Nampan → kirim format pre-order/delivery sekitar booth via WhatsApp ke 5 cabang Bandung & Garut (Gading Tutuka, Gading Junti Asri, Miko Mall, Podomoro, Citymall Garut Lantai 1) atau via GoFood.\n' +
  '• Layanan Acara: Pesan Box Acara & Sewa Booth Live-Cooking (ultah, sekolah/OSIS, arisan, bazar).\n' +
  '• Pembayaran: Langsung di kasir booth (Tunai / QRIS, harga asli lapak — tanpa checkout online & tanpa kode promo).';

function detectMood(text: string): MoodOption | null {
  const q = text.toLowerCase();
  if (/(manis|coklat|cokelat|redbean|kacang merah|bungeo|kue ikan|dessert)/.test(q)) {
    return 'manis';
  }
  if (/(dimsum|siomay|kukus|hisikatsu|hisitkau|kulit tahu|klakat|chilli oil)/.test(q)) {
    return 'dimsum';
  }
  if (/(pedas|pedes|korea|topokki|toppoki|tteok|odeng|gochujang|cabai|cabe)/.test(q)) {
    return 'pedas';
  }
  if (/(keju|moza|mozarella|mozzarella|lumer|creamy|mac\s*n|macaroni|makaroni|corndog|molor)/.test(q)) {
    return 'lumer';
  }
  if (/(gurih|jepang|tako|takoyaki|okono|okonomiyaki|katsuobushi|osaka|asin)/.test(q)) {
    return 'gurih';
  }
  return null;
}

function extractExactBudgetRp(text: string): number | undefined {
  const q = text.toLowerCase();
  const fullRpMatch = q.match(/(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+|\d{4,6})\b/);
  if (fullRpMatch) {
    const raw = Number(fullRpMatch[1].replace(/[.,]/g, ''));
    if (raw >= 5000 && raw <= 500000) return raw;
  }
  const compactMatch = q.match(/(?:rp\.?\s*)?(\d{1,3})\s*(?:k|rb|ribu)\b/);
  if (compactMatch) {
    const raw = Number(compactMatch[1]) * 1000;
    if (raw >= 5000 && raw <= 500000) return raw;
  }
  const contextNumMatch = q.match(
    /(?:budget|bajet|uang|duit|modal|sekitar|kisaran|cuma|punya|maks|max)\s*(\d{1,3})\b/
  );
  if (contextNumMatch) {
    const raw = Number(contextNumMatch[1]) * 1000;
    if (raw >= 5000 && raw <= 500000) return raw;
  }
  return undefined;
}

function detectBudget(text: string): BudgetOption | null {
  const q = text.toLowerCase();

  // 1. Parse full rupiah figures first (e.g. "15000", "15.000", "Rp 35.000", "100000")
  const fullRpMatch = q.match(/(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+|\d{4,6})\b/);
  if (fullRpMatch) {
    const rawDigits = fullRpMatch[1].replace(/[.,]/g, '');
    const thousands = Number(rawDigits) / 1000;
    if (thousands > 0 && thousands <= 22) return 'hemat';
    if (thousands > 22 && thousands <= 48) return 'sedang';
    if (thousands > 48) return 'rame';
  }

  // 2. Parse compact thousands (e.g. "15k", "20rb", "35 ribu", "50k+")
  const compactMatch = q.match(/(?:rp\.?\s*)?(\d{1,3})\s*(?:k|rb|ribu)\b/);
  if (compactMatch) {
    const thousands = Number(compactMatch[1]);
    if (thousands > 0 && thousands <= 22) return 'hemat';
    if (thousands > 22 && thousands <= 48) return 'sedang';
    if (thousands > 48) return 'rame';
  }

  // 3. Parse bare budget numbers with explicit context (e.g. "budget 15", "punya 30", "modal 60")
  const contextNumMatch = q.match(
    /(?:budget|bajet|uang|duit|modal|sekitar|kisaran|cuma|punya|maks|max)\s*(\d{1,3})\b/
  );
  if (contextNumMatch) {
    const thousands = Number(contextNumMatch[1]);
    if (thousands >= 5 && thousands <= 22) return 'hemat';
    if (thousands > 22 && thousands <= 48) return 'sedang';
    if (thousands > 48) return 'rame';
  }

  // 4. Keyword fallbacks
  if (/(hemat|murah|irit|sendiri|pelajar|tipis|<= ?20|≤ ?20|di bawah 20)/.test(q)) {
    return 'hemat';
  }
  if (/(rame|ramai|bareng|geng|keluarga|party|rombongan|50\+|di atas 50)/.test(q)) {
    return 'rame';
  }
  if (/(puas|sedang|berdua|2 orang|standar)/.test(q)) {
    return 'sedang';
  }

  return null;
}

function findMentionedMenu(text: string): MenuItem | null {
  const q = text.toLowerCase();
  if (/(takoyaki|\btako\b)/.test(q)) return MENU_ITEMS.find((m) => m.id === 'takoyaki') ?? null;
  if (/(okonomiyaki|okono)/.test(q)) return MENU_ITEMS.find((m) => m.id === 'okonomiyaki') ?? null;
  if (/(topokki|toppoki|tteok|odeng)/.test(q)) return MENU_ITEMS.find((m) => m.id === 'topokki') ?? null;
  if (/(corndog|corn dog)/.test(q)) return MENU_ITEMS.find((m) => m.id === 'corndog') ?? null;
  if (/(mac\s*n\s*cheese|macaroni|makaroni|\bmac\b)/.test(q)) {
    return MENU_ITEMS.find((m) => m.id === 'mac-n-cheese') ?? null;
  }
  if (/(bungeoppang|bungeo|kue ikan)/.test(q)) {
    return MENU_ITEMS.find((m) => m.id === 'bungeoppang') ?? null;
  }
  if (/(dimsum|siomay|hisikatsu|hisitkau|kulit tahu)/.test(q)) {
    return MENU_ITEMS.find((m) => m.id === 'dimsum') ?? null;
  }
  return null;
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome-0',
    sender: 'bot',
    text: 'Halo! Aku Asisten AI KHANTAKO. Lagi bingung mau jajan apa? Pilih mood rasa di bawah, atau ketik langsung pertanyaanmu (misal: "manis 15rb", "harga takoyaki", "tidak pedas untuk anak", atau "5 cabang")!',
    chips: MOOD_CHIPS,
  };
}

export const SmartPickModal: React.FC = () => {
  const { isSmartPickOpen, setIsSmartPickOpen, openBuilderForMenu } = useCart();
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isGeminiLive, setIsGeminiLive] = useState(false);
  const [activeMood, setActiveMood] = useState<MoodOption | null>(null);
  const [activeBudget, setActiveBudget] = useState<BudgetOption | null>(null);

  // Refs prevent stale closures inside async/timeout replies
  const pendingMoodRef = useRef<MoodOption | null>(null);
  const pendingBudgetRef = useRef<BudgetOption | null>(null);
  const requestSeqRef = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const replyTimerRef = useRef<number | null>(null);

  const setMoodSync = (mood: MoodOption | null) => {
    pendingMoodRef.current = mood;
    setActiveMood(mood);
  };

  const setBudgetSync = (budget: BudgetOption | null) => {
    pendingBudgetRef.current = budget;
    setActiveBudget(budget);
  };

  useEffect(() => {
    if (isSmartPickOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isSmartPickOpen]);

  useEffect(() => {
    if (!isSmartPickOpen) return;
    if (!isGeminiLive) {
      void checkGeminiAvailability().then((available) => {
        if (available) setIsGeminiLive(true);
      });
    }
    if (window.innerWidth >= 640) {
      window.setTimeout(() => inputRef.current?.focus(), 180);
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSmartPickOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSmartPickOpen, isGeminiLive, setIsSmartPickOpen]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const navigateToSection = (sectionId: string, menuId?: string) => {
    setIsSmartPickOpen(false);
    if (sectionId === 'rakit-jajan' && menuId) {
      openBuilderForMenu(menuId, { scroll: false });
    }
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const handleReset = () => {
    requestSeqRef.current += 1;
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    setIsTyping(false);
    setMoodSync(null);
    setBudgetSync(null);
    setInputText('');
    setMessages([createWelcomeMessage()]);
  };

  const makeMsgId = () => `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const enqueueBotReply = (userLabel: string, buildReply: () => ChatMessage) => {
    if (isTyping) return;
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sender: 'user',
      text: userLabel,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    replyTimerRef.current = window.setTimeout(() => {
      const botMsg = buildReply();
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 320);
  };

  const generateBotReply = (rawInput: string): ChatMessage => {
    const q = rawInput.toLowerCase().trim();
    const id = makeMsgId();

    // 1. Explicit change budget request
    if (/(ganti|ubah|tukar|beda|lain)\s*(budget|bajet|harga|kisaran)/.test(q)) {
      setBudgetSync(null);
      const currentMood = pendingMoodRef.current;
      return {
        id,
        sender: 'bot',
        text: currentMood
          ? `Oke, kita ganti budget untuk tim ${MOOD_LABELS[currentMood]}! Mau pakai kisaran budget berapa sekarang?`
          : 'Siap! Kira-kira budget jajanmu di kisaran berapa nih?',
        chips: [
          ...BUDGET_CHIPS,
          { label: 'Ganti Mood Rasa', action: 'change-mood', value: 'change-mood' },
        ],
      };
    }

    // 2. Explicit reset / change mood / "bingung pilih mana" request
    if (
      /(ganti mood|mood lain|pilih mood|menu lain|ulang|reset|mulai lagi|cari mood|bingung|pilih mana|pilihin|pilihkan|mau jajan apa|beli apa ya)/.test(
        q
      ) &&
      !detectMood(q) &&
      !detectBudget(q)
    ) {
      setMoodSync(null);
      setBudgetSync(null);
      return {
        id,
        sender: 'bot',
        text: 'Tenang, biar aku bantu pilihkan! Dari 7 menu resmi KHANTAKO, kamu lagi pengen mood rasa yang seperti apa nih?',
        chips: MOOD_CHIPS,
      };
    }

    // 3. Thanks / acknowledgement
    if (/^(makasih|terima kasih|trims|thanks|thx|tq|oke|ok|siap|sip|mantap|noted|keren)[!.,?\s]*$/.test(q)) {
      return {
        id,
        sender: 'bot',
        text: 'Sama-sama! Kalau sudah ketemu menu incaranmu, langsung racik isian & sausnya di Rakit Nampan ya. Kalau masih mau tanya-tanya, aku siap bantu!',
        chips: [
          { label: 'Buka Rakit Nampan', action: 'navigate', value: 'rakit-jajan', accent: 'gold' },
          { label: 'Ganti Mood Rasa', action: 'change-mood', value: 'change-mood' },
        ],
      };
    }

    // 4. Pure greeting
    if (/^(halo|hai|hi|hello|hey|p|permisi|assalamualaikum|selamat pagi|selamat siang|selamat sore|selamat malam)[!.,?\s]*$/.test(q)) {
      return {
        id,
        sender: 'bot',
        text: 'Halo! Selamat datang di KHANTAKO AI. Mau aku pilihkan jajan sesuai mood & budget, atau mau cek daftar menu, best seller, alergi, dan 5 cabang Bandung & Garut?',
        chips: MOOD_CHIPS,
      };
    }

    const foundMood = detectMood(q);
    const foundBudget = detectBudget(q);
    const exactBudgetRp = extractExactBudgetRp(q);
    const isMoodChipPhrase = q.startsWith('lagi pengen ') || q.startsWith('lagi pengin ');
    const isBudgetChipPhrase = q.startsWith('budget ');

    // 4B. Priority fast-path for official Mood & Budget quick chips (NEVER hijacked by keyword rules like "hangat"!)
    if (isMoodChipPhrase && foundMood) {
      setMoodSync(foundMood);
      setBudgetSync(null);
      return {
        id,
        sender: 'bot',
        text: `Sip, tim ${MOOD_LABELS[foundMood]}! Kira-kira budget jajanmu di kisaran berapa nih biar aku pilihkan kombinasi paling pas?`,
        chips: BUDGET_CHIPS,
      };
    }

    if (isBudgetChipPhrase && foundBudget) {
      const currentMood = pendingMoodRef.current;
      setBudgetSync(foundBudget);
      if (!currentMood) {
        return {
          id,
          sender: 'bot',
          text: `Oke, budget ${BUDGET_LABELS[foundBudget]} ya! Biar makin pas di lidah, kamu lagi pengen rasa apa?`,
          chips: MOOD_CHIPS,
        };
      }
      const { cards, intro, tip } = getRecommendationsFor(currentMood, foundBudget);
      const totalPrice = cards.reduce((sum, c) => sum + c.variant.price * c.qty, 0);
      return {
        id,
        sender: 'bot',
        text: intro,
        recommendations: cards,
        totalPrice,
        tip,
        chips: [
          { label: 'Buka Rakit Nampan', action: 'navigate', value: 'rakit-jajan', accent: 'gold' },
          { label: 'Ganti Budget', action: 'change-budget', value: 'change-budget' },
          { label: 'Ganti Mood Rasa', action: 'change-mood', value: 'change-mood' },
        ],
      };
    }

    // 5. Unavailable menus & out-of-scope service checks (clear scope boundary)
    if (
      /(minuman|minum|es teh|kopi|coffee|boba|matcha|thai tea|jus|juice|air mineral|aqua|soda|latte|milkshake|es jeruk)/.test(
        q
      )
    ) {
      return {
        id,
        sender: 'bot',
        text: `Maaf, saat ini KHANTAKO belum menyediakan menu minuman.\n\n${OFFICIAL_SCOPE_SUMMARY}\n\nMau aku pilihkan dari 7 menu makanan resmi kami?`,
        chips: [
          ...MOOD_CHIPS.slice(0, 3),
          { label: 'Daftar 7 Menu', action: 'send', value: 'Menu apa aja yang ada?', accent: 'gold' },
        ],
      };
    }

    if (
      /(luar kota|luar bandung|jakarta|surabaya|bekasi|depok|bogor|tangerang|jogja|semarang|bali|jne|jnt|j&t|sicepat|anteraja|ekspedisi|kirim paket|shopee|tokopedia|lazada|frozen|beku)/.test(
        q
      )
    ) {
      return {
        id,
        sender: 'bot',
        text: `Maaf, KHANTAKO belum melayani pengiriman luar kota/ekspedisi maupun produk frozen karena semua menu dimasak segar dadakan.\n\n${OFFICIAL_SCOPE_SUMMARY}`,
        chips: [
          { label: 'Lihat 5 Cabang', action: 'navigate', value: 'lokasi', accent: 'gold' },
          { label: 'Atur Paket Acara', action: 'navigate', value: 'paket-acara' },
        ],
      };
    }

    if (
      /(kode promo|voucher|kupon|cashback|paylater|kartu kredit|credit card|cicilan|checkout online|bayar di web|franchise|waralaba|kemitraan|loker|lowongan)/.test(
        q
      )
    ) {
      return {
        id,
        sender: 'bot',
        text: `Maaf, layanan tersebut tidak tersedia di website ini.\n\n${OFFICIAL_SCOPE_SUMMARY}\n\nKalau cari harga lebih hemat, kamu bisa cek 4 Paket Bundling resmi kami!`,
        chips: [
          { label: 'Lihat 4 Paket Bundling', action: 'navigate', value: 'paket', accent: 'gold' },
          { label: 'Lihat Alur Pesan', action: 'navigate', value: 'alur-pesan' },
        ],
      };
    }

    if (
      /(nasi goreng|nasi uduk|nasi|mie ayam|mie goreng|indomie|bakso|seblak|ayam geprek|ayam goreng|geprek|sate|burger|pizza|sushi|ramen|udon|kebab|cilok|cireng|batagor|martabak|donat|croffle|es krim|ice cream|steak|pasta|spaghetti|kentang goreng|french fries|rotibakar|roti bakar|pempek|soto|rendang|warteg)/.test(
        q
      ) &&
      !findMentionedMenu(q)
    ) {
      return {
        id,
        sender: 'bot',
        text: `Maaf, menu tersebut tidak tersedia di KHANTAKO.\n\n${OFFICIAL_SCOPE_SUMMARY}\n\nMau aku rekomendasikan menu KHANTAKO yang paling cocok sama seleramu?`,
        chips: [
          ...MOOD_CHIPS.slice(0, 3),
          { label: 'Daftar 7 Menu', action: 'send', value: 'Menu apa aja yang ada?', accent: 'gold' },
        ],
      };
    }

    if (
      /(cuaca|prakiraan|politik|presiden|pemilu|berita|persib|sepak bola|film|drakor|lagu|musik|konser|game|mobile legends|valorant|matematika|rumus|coding|koding|python|javascript|html|css|saham|crypto|kripto|jodoh|pacar|mantan|curhat|galau|gosip|resep bikin|cara bikin sendiri|cara buat sendiri|bikin puisi|cerpen|terjemahkan|translate)/.test(
        q
      )
    ) {
      return {
        id,
        sender: 'bot',
        text: `Maaf, pertanyaan tersebut di luar cakupan layanan KHANTAKO AI. Aku khusus membantu informasi & rekomendasi seputar KHANTAKO saja ya!\n\n${OFFICIAL_SCOPE_SUMMARY}\n\nAda yang bisa aku bantu dari menu atau layanan KHANTAKO di atas?`,
        chips: [
          { label: 'Pilih Mood Rasa', action: 'change-mood', value: 'change-mood', accent: 'gold' },
          { label: 'Daftar 7 Menu', action: 'send', value: 'Menu apa aja yang ada?' },
          { label: 'Lihat 5 Cabang', action: 'navigate', value: 'lokasi' },
          { label: 'Atur Paket Acara', action: 'navigate', value: 'paket-acara' },
        ],
      };
    }

    // 6. Full menu list query (with real menu photos!)
    if (
      /(daftar menu|semua menu|menu apa|ada menu|jual apa|ada apa aja|pilihan menu|list menu|menu khantako)/.test(q) &&
      !foundMood &&
      !foundBudget
    ) {
      const allMenuCards: RecommendationCard[] = MENU_ITEMS.map((m) => {
        const minPrice = Math.min(...m.variants.map((v) => v.price));
        const maxPrice = Math.max(...m.variants.map((v) => v.price));
        return {
          menu: m,
          variant: m.variants[0],
          qty: 1,
          customLabel:
            minPrice === maxPrice
              ? `${m.variants.length} varian • ${formatRupiah(minPrice)}`
              : `${m.variants.length} varian • ${formatRupiah(minPrice)} – ${formatRupiah(maxPrice)}`,
          reason: m.tastingNote,
        };
      });
      return {
        id,
        sender: 'bot',
        text: 'KHANTAKO punya 7 menu resmi (total 19 varian, 100% halal & dimasak dadakan). Mau aku pilihkan sesuai mood rasamu sekarang?',
        recommendations: allMenuCards,
        tip: 'Klik menu apa saja atau pilih mood rasa di bawah untuk rekomendasi sesuai budgetmu.',
        chips: [
          { label: 'Buka Rakit Nampan', action: 'navigate', value: 'rakit-jajan', accent: 'gold' },
          ...MOOD_CHIPS.slice(0, 4),
        ],
      };
    }

    // 7. Best seller / favorite query (when no specific mood or budget given)
    if (
      /(best seller|bestseller|terlaris|paling laris|favorit|recommended|rekomendasi|paling enak|enak apa|andalan|signature)/.test(q) &&
      !foundMood &&
      !foundBudget
    ) {
      const cards = [
        buildMenuCard('takoyaki', 'tako-10', 'Signature paling laris! Bisa mix isian Tako, Keju, Beef & Crabstick.'),
        buildMenuCard('okonomiyaki', 'okono-moza', 'Pancake Jepang tebal + lelehan mozzarella melimpah.'),
        buildMenuCard('dimsum', 'dim-mix', '4 pcs dimsum kukus hangat + Saus Dimsum & Chilli Oil wangi.'),
      ].filter((c): c is RecommendationCard => Boolean(c));
      return {
        id,
        sender: 'bot',
        text: 'Ini 3 menu Best Seller yang paling sering dipesan pelanggan di 5 cabang KHANTAKO:',
        recommendations: cards,
        totalPrice: cards.reduce((s, c) => s + c.variant.price * c.qty, 0),
        tip: 'Mau rekomendasi yang disesuaikan sama budgetmu? Pilih mood rasa atau ketik budgetnya aja!',
        chips: [
          { label: 'Buka Rakit Nampan', action: 'navigate', value: 'rakit-jajan', accent: 'gold' },
          { label: 'Lihat Paket Bundling', action: 'navigate', value: 'paket' },
          { label: 'Pilih Mood & Budget', action: 'change-mood', value: 'change-mood' },
        ],
      };
    }

    // 8. Kid-friendly / non-spicy query
    if (/(anak|bocil|tidak pedas|ga pedas|gak pedas|tanpa pedas|0% pedas|nggak pedas|ngga pedas)/.test(q)) {
      const cards = [
        buildMenuCard('bungeoppang', 'bung-2pcs', 'Manis hangat isi Coklat/Keju, 0% pedas & pasti disukai anak!', 1, '2 Pcs • Coklat & Keju'),
        buildMenuCard('mac-n-cheese', 'mac-ori', 'Makaroni keju creamy lembut tanpa cabai.'),
        buildMenuCard('takoyaki', 'tako-6', 'Pilih isian Keju/Beef dengan Saus Tomat + Mayo (tanpa saus pedas).'),
      ].filter((c): c is RecommendationCard => Boolean(c));
      return {
        id,
        sender: 'bot',
        text: 'Tenang, ini 3 menu KHANTAKO yang 100% ramah anak & tidak pedas sama sekali:',
        recommendations: cards,
        totalPrice: cards.reduce((s, c) => s + c.variant.price * c.qty, 0),
        tip: 'Di Rakit Nampan tinggal pilih Saus Tomat & Mayonnaise (skip Saus Pedas).',
        chips: [
          { label: 'Racik di Rakit Nampan', action: 'navigate', value: 'rakit-jajan', accent: 'gold' },
          { label: 'Ganti Mood Rasa', action: 'change-mood', value: 'change-mood' },
        ],
      };
    }

    // 9. Specific menu detail / price lookup (e.g. "harga takoyaki", "dimsum ada varian apa", "bungeoppang isi apa")
    const mentionedMenu = findMentionedMenu(q);
    const isAskingMenuDetail =
      mentionedMenu &&
      !foundBudget &&
      !isMoodChipPhrase &&
      (/(harga|berapa|varian|isi|isian|rasa|apa aja|detail|info|deskripsi|porsi|pcs|ada apa)/.test(q) ||
        q.split(/\s+/).length <= 3);

    if (isAskingMenuDetail && mentionedMenu) {
      const variantLines = mentionedMenu.variants
        .map((v) => `• ${v.label} — ${formatRupiah(v.price)}${v.tag ? ` (${v.tag})` : ''}`)
        .join('\n');
      const card: RecommendationCard = {
        menu: mentionedMenu,
        variant: mentionedMenu.variants[0],
        qty: 1,
        customLabel: `${mentionedMenu.variants.length} varian • mulai ${formatRupiah(
          Math.min(...mentionedMenu.variants.map((v) => v.price))
        )}`,
        reason: mentionedMenu.tastingNote,
      };
      return {
        id,
        sender: 'bot',
        text: `Info ${mentionedMenu.name} (${mentionedMenu.origin}):\n${variantLines}\n\n• Isian: ${mentionedMenu.filling}\n• Saus: ${mentionedMenu.sauce}\n• Estimasi masak dadakan: ±${mentionedMenu.prepMinutes} menit.`,
        recommendations: [card],
        tip: 'Mau racik isian & sausnya? Klik Buka Rakit Nampan di bawah!',
        chips: [
          { label: 'Buka Rakit Nampan', action: 'navigate', value: 'rakit-jajan', accent: 'gold' },
          { label: 'Rekomendasi Sesuai Budget', action: 'change-budget', value: 'change-budget' },
          { label: 'Lihat Daftar Menu', action: 'send', value: 'Menu apa aja yang ada?' },
        ],
      };
    }

    // 10. Bundling / package query (with photos!)
    if (/(paket|bundling|promo|diskon|hemat banget|combo)/.test(q) && !foundMood) {
      const comboCards: RecommendationCard[] = COMBO_PACKAGES.map((p) => ({
        menu: {
          ...MENU_ITEMS[0],
          id: p.includedItems[0]?.menuId ?? 'takoyaki',
          name: p.name,
          image: p.image,
        },
        variant: {
          id: p.id,
          label: `Hemat ${formatRupiah(p.originalPrice - p.price)}`,
          price: p.price,
        },
        qty: 1,
        customLabel: `${p.badge} • Hemat ${formatRupiah(p.originalPrice - p.price)}`,
        reason: p.tagline,
      }));
      return {
        id,
        sender: 'bot',
        text: 'Ada 4 Paket Bundling KHANTAKO yang lebih hemat sampai Rp 11.000 dibanding beli satuan:',
        recommendations: comboCards,
        tip: 'Klik Lihat 4 Paket Bundling di bawah untuk langsung ambil paket ke nampanmu!',
        chips: [
          { label: 'Lihat 4 Paket Bundling', action: 'navigate', value: 'paket', accent: 'gold' },
          ...MOOD_CHIPS.slice(0, 3),
        ],
      };
    }

    // 11. Allergen query
    if (/(alergi|seafood|telur|gluten|susu|pantangan|ikan|udang|gurita)/.test(q)) {
      return {
        id,
        sender: 'bot',
        text: 'Info Alergen KHANTAKO:\n• Mengandung telur & terigu: Takoyaki, Okonomiyaki, Corndog, Bungeoppang.\n• Mengandung seafood: isian Tako, Crabstick, Siomay Seafood, & taburan Katsuobushi (ikan).\n\nKalau alergi seafood, aman pilih Takoyaki full Keju/Beef tanpa katsuobushi, Mac n Cheese, Corndog, Bungeoppang, atau Dimsum Ayam—jangan lupa tulis info alergi di catatan pesanan ya!',
        chips: [
          { label: 'Buka Rakit Nampan', action: 'navigate', value: 'rakit-jajan', accent: 'gold' },
          ...MOOD_CHIPS.slice(0, 3),
        ],
      };
    }

    // 12. Halal query
    if (/(halal|haram|babi|pork|mirin|sake|alkohol|komposisi|bahan dasar|bahannya)/.test(q) && !foundMood) {
      return {
        id,
        sender: 'bot',
        text: '100% Halal! Semua bahan & saus di 7 menu KHANTAKO (Takoyaki, Okonomiyaki, Topokki, Corndog, Mac n Cheese, Bungeoppang, Dimsum) menggunakan bahan halal, tanpa mirin/alkohol, dan dimasak segar setiap pesanan.',
        chips: [
          { label: 'Buka Buku Panduan 3D', action: 'navigate', value: 'craving', accent: 'gold' },
          ...MOOD_CHIPS.slice(0, 3),
        ],
      };
    }

    // 13. Sauces & toppings query
    if (/(saus|saos|topping|toping|katsuobushi|mayo|chilli oil|gochujang|dipisah)/.test(q) && !foundBudget && !foundMood) {
      return {
        id,
        sender: 'bot',
        text: 'Pilihan Saus & Topping KHANTAKO:\n• Gurih Jepang & Corndog: Saus Tomat, Mayonnaise, Saus Pedas + Katsuobushi (bisa request Tidak Pedas atau Saus Dipisah).\n• Topokki: Kuah Gochujang Korea pedas-manis pekat.\n• Dimsum: Saus Dimsum + opsi Extra Chilli Oil (+2K).\n• Bungeoppang: Tanpa saus — langsung nikmat hangat dengan isian Coklat, Keju, atau Redbean!',
        chips: [
          { label: 'Buka Buku Panduan 3D', action: 'navigate', value: 'craving', accent: 'gold' },
          { label: 'Buka Rakit Nampan', action: 'navigate', value: 'rakit-jajan' },
        ],
      };
    }

    // 14. Shelf-life / reheating query (strictly reheating/shelf-life so "manis hangat" never gets hijacked!)
    if (/(tahan berapa|ketahanan|tahan lama|basi|hangatkan|hangatin|panasin|panaskan|air fryer|microwave|lembek|bawa pulang|awet)/.test(q)) {
      return {
        id,
        sender: 'bot',
        text: 'Paling nikmat disantap dalam 30–45 menit selagi hangat. Tips bawa pulang:\n• Minta saus dipisah biar kulit tetap renyah.\n• Untuk menghangatkan ulang di rumah, pakai air fryer atau teflon api kecil 2–3 menit tanpa minyak (hindari microwave terlalu lama untuk Corndog & Bungeoppang agar tidak lembek).',
        chips: [
          { label: 'Lihat Panduan Rasa 3D', action: 'navigate', value: 'craving', accent: 'gold' },
          { label: 'Pilih Mood Rasa', action: 'change-mood', value: 'change-mood' },
        ],
      };
    }

    // 15. How to order / Delivery / GoFood / Payment / Cancel / Busy hours
    if (/(cara pesan|cara order|gimana pesan|pesan gimana|delivery|antar|gofood|go food|grabfood|grab food|ojol|pre.?order|pesan online)/.test(q)) {
      return {
        id,
        sender: 'bot',
        text: 'Cara Pesan di KHANTAKO super simpel:\n1. Racik menu, isian & saus di bagian Rakit Nampan.\n2. Pilih 1 dari 5 cabang terdekat & pilih Ambil Sendiri atau Delivery sekitar booth.\n3. Klik kirim ke WhatsApp — format pesanan + kode #KTK langsung rapi otomatis.\n4. Bayar langsung Tunai atau QRIS di kasir booth (harga asli lapak, tanpa mark-up ojol!). Cabang Gading Tutuka & Podomoro juga tersedia di GoFood.',
        chips: [
          { label: 'Lihat Alur Pesan', action: 'navigate', value: 'alur-pesan', accent: 'gold' },
          { label: 'Buka Rakit Nampan', action: 'navigate', value: 'rakit-jajan' },
        ],
      };
    }

    if (/(bayar|pembayaran|qris|tunai|cash|transfer|batal|cancel|ubah pesanan|jam ramai|antre|antri|stok|habis)/.test(q)) {
      return {
        id,
        sender: 'bot',
        text: 'Info Praktis Booth KHANTAKO:\n• Pembayaran: Tunai & QRIS langsung di kasir booth (website ini tanpa checkout online & tanpa biaya tambahan).\n• Ubah/Batal: Masih bisa selama adonan belum mulai dimasak di pan.\n• Jam Ramai: Sekitar 16.00–20.30 WIB & akhir pekan — disarankan konfirmasi lebih awal kalau pesan banyak.',
        chips: [
          { label: 'Lihat Alur Pesan', action: 'navigate', value: 'alur-pesan', accent: 'gold' },
          { label: 'Pilih Mood Rasa', action: 'change-mood', value: 'change-mood' },
        ],
      };
    }

    // 16. Prep time & event lead time
    if (/(berapa lama|lama masak|menit|tunggu|h-berapa|h berapa|h-1|h-7|booking|minimal pesan)/.test(q)) {
      return {
        id,
        sender: 'bot',
        text: 'Estimasi Waktu KHANTAKO:\n• Jajan harian: 6–10 menit per porsi karena semua dimasak dadakan (made to order).\n• Pesan Box Acara (>20 porsi): idealnya konfirmasi minimal H-1.\n• Sewa Booth Live-Cooking: disarankan booking H-7 sampai H-3 agar jadwal kru & perlengkapan aman.',
        chips: [
          { label: 'Atur Paket Acara', action: 'navigate', value: 'paket-acara', accent: 'gold' },
          { label: 'Buka Rakit Nampan', action: 'navigate', value: 'rakit-jajan' },
        ],
      };
    }

    // 17. Branch / location / hours query
    if (/(cabang|lokasi|alamat|dimana|di mana|jam buka|jam tutup|jam operasional|buka jam|tutup jam|maps|peta|bandung|garut|miko|gading|podomoro|citymall|citimall|junti|terdekat|outlet)/.test(q)) {
      const branchList = KHANTAKO_BRANCHES.map((b) => `• ${b.name} (${b.hours})`).join('\n');
      return {
        id,
        sender: 'bot',
        text: `KHANTAKO punya 5 outlet resmi di Bandung & Garut:\n${branchList}\n\nKamu bisa langsung lihat rute Google Maps & chat WA tiap cabang di bagian Lokasi.`,
        chips: [
          { label: 'Lihat Peta 5 Cabang', action: 'navigate', value: 'lokasi', accent: 'gold' },
          { label: 'Pilih Mood Rasa', action: 'change-mood', value: 'change-mood' },
        ],
      };
    }

    // 18. Event / Booth rental query
    if (/(event|acara|ultah|ulang tahun|osis|sekolah|arisan|bazar|sewa booth|catering|katering|nikahan|kampus)/.test(q)) {
      return {
        id,
        sender: 'bot',
        text: 'Bisa banget! KHANTAKO melayani:\n• Pesan Box Acara — bebas pilih menu dari 7 menu resmi sesuai jumlah tamu.\n• Sewa Booth Live-Cooking — masak langsung di lokasi acara (1 hari hingga beberapa hari) untuk ultah, sekolah/OSIS, arisan, atau bazar!',
        chips: [
          { label: 'Atur Paket Acara', action: 'navigate', value: 'paket-acara', accent: 'gold' },
          { label: 'Pilih Mood Rasa', action: 'change-mood', value: 'change-mood' },
        ],
      };
    }

    // 19. Mood & Budget Recommendation Engine (using synchronous refs!)
    const resolvedMood = foundMood ?? pendingMoodRef.current;
    const resolvedBudget = foundBudget ?? pendingBudgetRef.current;

    if (foundMood && !resolvedBudget) {
      setMoodSync(foundMood);
      return {
        id,
        sender: 'bot',
        text: `Sip, tim ${MOOD_LABELS[foundMood]}! Kira-kira budget jajanmu di kisaran berapa nih biar aku pilihkan kombinasi paling pas?`,
        chips: BUDGET_CHIPS,
      };
    }

    if (foundBudget && !resolvedMood) {
      setBudgetSync(foundBudget);
      return {
        id,
        sender: 'bot',
        text: `Oke, budget ${BUDGET_LABELS[foundBudget]} ya! Biar makin pas di lidah, kamu lagi pengen rasa apa?`,
        chips: MOOD_CHIPS,
      };
    }

    if (resolvedMood && resolvedBudget) {
      setMoodSync(resolvedMood);
      setBudgetSync(resolvedBudget);
      const { cards, intro, tip } = getRecommendationsFor(
        resolvedMood,
        resolvedBudget,
        exactBudgetRp
      );
      const totalPrice = cards.reduce((sum, c) => sum + c.variant.price * c.qty, 0);

      return {
        id,
        sender: 'bot',
        text: intro,
        recommendations: cards,
        totalPrice,
        tip,
        chips: [
          { label: 'Buka Rakit Nampan', action: 'navigate', value: 'rakit-jajan', accent: 'gold' },
          { label: 'Ganti Budget', action: 'change-budget', value: 'change-budget' },
          { label: 'Ganti Mood Rasa', action: 'change-mood', value: 'change-mood' },
        ],
      };
    }

    // 20. Out-of-Topic (OOT) Fallback with explicit KHANTAKO scope
    return {
      id,
      sender: 'bot',
      text: `Maaf, pertanyaan tersebut di luar cakupan layanan KHANTAKO AI. Aku khusus membantu informasi & rekomendasi seputar KHANTAKO saja ya!\n\n${OFFICIAL_SCOPE_SUMMARY}\n\nMau pilih mood rasa atau cek menu & cabang kami?`,
      chips: [
        { label: 'Pilih Mood Rasa', action: 'change-mood', value: 'change-mood', accent: 'gold' },
        { label: 'Daftar 7 Menu', action: 'send', value: 'Menu apa aja yang ada?' },
        { label: 'Lihat 5 Cabang', action: 'navigate', value: 'lokasi' },
        { label: 'Atur Paket Acara', action: 'navigate', value: 'paket-acara' },
      ],
    };
  };

  const handleSendText = (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || isTyping) return;

    const lower = clean.toLowerCase();
    const isInstantLocalFlow =
      lower.startsWith('lagi pengen ') ||
      lower.startsWith('lagi pengin ') ||
      lower === 'menu apa aja yang ada?';

    if (isInstantLocalFlow) {
      enqueueBotReply(clean, () => generateBotReply(clean));
      return;
    }

    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }

    const detectedMood = detectMood(lower);
    const detectedBudget = detectBudget(lower);
    if (detectedMood) setMoodSync(detectedMood);
    if (detectedBudget) setBudgetSync(detectedBudget);

    const historySnapshot = messages.slice(-6).map((m) => ({
      sender: m.sender,
      text: m.text,
    }));

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sender: 'user',
      text: clean,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    const seq = ++requestSeqRef.current;

    void fetchSmartPickGeminiReply({
      message: clean,
      history: historySnapshot,
      activeMood: pendingMoodRef.current ? MOOD_LABELS[pendingMoodRef.current] : null,
      activeBudget: pendingBudgetRef.current ? BUDGET_LABELS[pendingBudgetRef.current] : null,
    }).then((aiResult) => {
      if (seq !== requestSeqRef.current) return;

      if (aiResult) {
        setIsGeminiLive(true);
        const cards = aiResult.recommendations
          .map((rec) => buildMenuCard(rec.menuId, rec.variantId, rec.reason, rec.qty))
          .filter((c): c is RecommendationCard => Boolean(c));

        const chips: QuickChip[] = [];
        if (aiResult.navigateTo && SECTION_CHIP_LABELS[aiResult.navigateTo]) {
          chips.push({
            label: SECTION_CHIP_LABELS[aiResult.navigateTo],
            action: 'navigate',
            value: aiResult.navigateTo,
            accent: 'gold',
          });
        } else if (cards.length > 0) {
          chips.push({
            label: 'Buka Rakit Nampan',
            action: 'navigate',
            value: 'rakit-jajan',
            accent: 'gold',
          });
        }
        chips.push({ label: 'Ganti Mood Rasa', action: 'change-mood', value: 'change-mood' });
        if (cards.length > 0) {
          chips.push({ label: 'Ganti Budget', action: 'change-budget', value: 'change-budget' });
        }

        const totalPrice =
          cards.length > 0
            ? cards.reduce((sum, c) => sum + c.variant.price * c.qty, 0)
            : undefined;

        const botMsg: ChatMessage = {
          id: makeMsgId(),
          sender: 'bot',
          text: aiResult.reply,
          recommendations: cards.length > 0 ? cards : undefined,
          totalPrice,
          tip: aiResult.tip,
          chips,
        };
        setMessages((prev) => [...prev, botMsg]);
        setIsTyping(false);
        return;
      }

      // Seamless automatic fallback to local smart engine if offline / unconfigured / rate-limited
      const fallbackMsg = generateBotReply(clean);
      setMessages((prev) => [...prev, fallbackMsg]);
      setIsTyping(false);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendText(inputText);
  };

  const handleChipClick = (chip: QuickChip, recommendedMenuId?: string) => {
    if (chip.action === 'navigate') {
      navigateToSection(chip.value, recommendedMenuId);
      return;
    }

    if (isTyping) return;

    if (chip.action === 'change-budget') {
      setBudgetSync(null);
      const currentMood = pendingMoodRef.current;
      enqueueBotReply('Ganti Budget', () => ({
        id: makeMsgId(),
        sender: 'bot',
        text: currentMood
          ? `Oke, masih tim ${MOOD_LABELS[currentMood]} ya! Mau pilih kisaran budget berapa sekarang?`
          : 'Boleh! Kira-kira budget jajanmu di kisaran berapa sekarang?',
        chips: [
          ...BUDGET_CHIPS,
          { label: 'Ganti Mood Rasa', action: 'change-mood', value: 'change-mood' },
        ],
      }));
      return;
    }

    if (chip.action === 'change-mood') {
      setMoodSync(null);
      setBudgetSync(null);
      enqueueBotReply('Ganti Mood Rasa', () => ({
        id: makeMsgId(),
        sender: 'bot',
        text: 'Siap, kita pilih ulang dari awal ya! Lagi pengen rasa yang seperti apa nih?',
        chips: MOOD_CHIPS,
      }));
      return;
    }

    handleSendText(chip.value);
  };

  return (
    <AnimatePresence>
      {isSmartPickOpen && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center p-2 sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSmartPickOpen(false)}
            className="absolute inset-0 bg-[#161412]/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-[86svh] max-h-[670px] w-full max-w-lg flex-col overflow-hidden rounded-[26px] border border-[#EAA221]/35 bg-[#161412] text-[#FFFDF9] shadow-[0_28px_80px_rgba(0,0,0,0.65)] sm:h-[640px] sm:rounded-3xl"
          >
            {/* CHATBOT HEADER */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#241612] via-[#1C1412] to-[#161412] px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#EAA221]/50 bg-gradient-to-br from-[#C92A2A] to-[#EAA221] text-white shadow-lg">
                  <Bot className="h-5 w-5" />
                  <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-[#161412] bg-emerald-400" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display truncate text-lg leading-none tracking-wide text-[#FFFDF9] uppercase">
                      KHANTAKO AI
                    </h3>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#EAA221]/18 px-2 py-0.5 font-mono-receipt text-[9px] font-extrabold text-[#F7BE38] uppercase">
                      <Sparkles className="h-2.5 w-2.5" />
                      {isGeminiLive ? 'GEMINI AI' : 'ONLINE'}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[#E9DEC9]/70">
                    {activeMood || activeBudget
                      ? `Aktif: ${activeMood ? MOOD_LABELS[activeMood] : 'Semua Rasa'}${
                          activeBudget ? ` • ${BUDGET_LABELS[activeBudget]}` : ''
                        }`
                      : 'Asisten jajan • Bantu pilih menu, rasa & budget'}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleReset}
                  title="Mulai chat baru"
                  aria-label="Mulai chat baru"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/5 text-[#E9DEC9] transition hover:border-[#EAA221]/50 hover:text-[#F7BE38]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsSmartPickOpen(false)}
                  aria-label="Tutup"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#EAA221] hover:text-[#161412]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* CHAT MESSAGES STREAM */}
            <div className="menu-scroll flex-1 space-y-3.5 overflow-y-auto px-3.5 py-4 sm:px-5">
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#EAA221]/40 bg-[#261914] text-[#F7BE38]">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                    )}

                    <div
                      className={`max-w-[86%] space-y-2.5 ${
                        isUser ? 'items-end' : 'items-start'
                      }`}
                    >
                      {/* Text Bubble */}
                      <div
                        className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line sm:text-[13px] ${
                          isUser
                            ? 'rounded-br-xs bg-[#EAA221] font-bold text-[#161412] shadow-md'
                            : 'rounded-bl-xs border border-white/10 bg-white/[0.06] text-[#FFF8EC]'
                        }`}
                      >
                        {msg.text}
                      </div>

                      {/* Embedded Recommendation Cards (Pure Info — ZERO Add-to-Cart Button!) */}
                      {msg.recommendations && msg.recommendations.length > 0 && (
                        <div className="rounded-2xl border border-[#EAA221]/25 bg-[#1F1815] p-3 shadow-lg">
                          <div className="mb-2 flex items-center justify-between gap-2 border-b border-dashed border-white/12 pb-2">
                            <span className="inline-flex items-center gap-1 font-mono-receipt text-[10px] font-extrabold tracking-wider text-[#F7BE38] uppercase">
                              <Flame className="h-3.5 w-3.5 text-[#C92A2A]" />
                              Rekomendasi Untukmu
                            </span>
                            {msg.totalPrice !== undefined && (
                              <span className="font-mono-receipt text-xs font-extrabold text-white">
                                Estimasi {formatRupiah(msg.totalPrice)}
                              </span>
                            )}
                          </div>

                          <div className="space-y-2">
                            {msg.recommendations.map((rec, idx) => (
                              <div
                                key={`${rec.menu.id}-${rec.variant.id}-${idx}`}
                                className="flex items-center gap-2.5 rounded-xl bg-white/[0.05] p-2"
                              >
                                <img
                                  src={rec.menu.image}
                                  alt={rec.menu.name}
                                  loading="eager"
                                  className="h-11 w-11 shrink-0 rounded-full border border-[#EAA221]/50 bg-[#2B211B] object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-[11.5px] leading-snug font-extrabold text-white">
                                    {rec.qty > 1 ? `${rec.qty}× ` : ''}
                                    {rec.menu.name}{' '}
                                    <span className="text-[#F7BE38]">
                                      ({rec.customLabel ?? rec.variant.label})
                                    </span>
                                  </p>
                                  <p className="mt-0.5 text-[10.5px] leading-snug text-[#E9DEC9]/75">
                                    {rec.reason}
                                  </p>
                                </div>
                                <span className="shrink-0 font-mono-receipt text-[11px] font-bold text-[#F7BE38]">
                                  {formatRupiah(rec.variant.price * rec.qty)}
                                </span>
                              </div>
                            ))}
                          </div>

                          {msg.tip && (
                            <p className="mt-2.5 rounded-lg bg-[#EAA221]/10 px-2.5 py-1.5 text-[10.5px] leading-snug text-[#FDE6A8]">
                              💡 {msg.tip}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Interactive Quick-Reply / Navigation Chips */}
                      {msg.chips && msg.chips.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {msg.chips.map((chip) => (
                            <button
                              key={`${msg.id}-${chip.label}`}
                              type="button"
                              disabled={isTyping && chip.action !== 'navigate'}
                              onClick={() =>
                                handleChipClick(chip, msg.recommendations?.[0]?.menu.id)
                              }
                              className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${
                                chip.accent === 'gold'
                                  ? 'border-[#EAA221]/60 bg-[#EAA221]/18 text-[#F7BE38] hover:bg-[#EAA221] hover:text-[#161412]'
                                  : 'border-white/15 bg-white/[0.06] text-[#E9DEC9] hover:border-[#EAA221]/50 hover:bg-white/12 hover:text-white'
                              }`}
                            >
                              <span>{chip.label}</span>
                              {chip.action === 'navigate' && (
                                <ArrowRight className="h-3 w-3 shrink-0" />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {/* AI Typing Indicator */}
              {isTyping && (
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#EAA221]/40 bg-[#261914] text-[#F7BE38]">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-xs border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                        transition={{
                          repeat: Infinity,
                          duration: 0.9,
                          delay: dot * 0.18,
                        }}
                        className="h-1.5 w-1.5 rounded-full bg-[#F7BE38]"
                      />
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* QUICK STARTER BAR + CHAT INPUT */}
            <div className="shrink-0 border-t border-white/10 bg-[#1B1613] px-3 pt-2 pb-3 sm:px-4">
              <div className="no-scrollbar mb-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    disabled={isTyping}
                    onClick={() => handleSendText(item.value)}
                    className="shrink-0 cursor-pointer rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-bold text-[#E9DEC9]/80 transition hover:border-[#EAA221]/50 hover:bg-[#EAA221]/15 hover:text-[#F7BE38] disabled:opacity-40"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit}>
                <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#120F0D] px-3.5 py-1.5 focus-within:border-[#EAA221]/70">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Ketik pertanyaanmu (cth: manis 15rb, harga takoyaki)..."
                    className="min-w-0 flex-1 bg-transparent py-1 text-xs text-[#FFFDF9] placeholder:text-white/40 focus:outline-none sm:text-[13px]"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim() || isTyping}
                    aria-label="Kirim pesan"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#EAA221] text-[#161412] transition hover:bg-[#F7BE38] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
