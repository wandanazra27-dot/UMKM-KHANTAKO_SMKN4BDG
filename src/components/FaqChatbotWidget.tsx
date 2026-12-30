import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ExternalLink,
  HelpCircle,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  COMBO_PACKAGES,
  MENU_ITEMS,
  formatRupiah,
} from '../data/menuData';
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from '../data/siteConfig';
import { KHANTAKO_BRANCHES, useCart } from '../context/CartContext';
import { checkGeminiAvailability, fetchFaqGeminiReply } from '../lib/khantakoAiClient';

interface FaqQuickChip {
  label: string;
  query: string;
  group: 'umum' | 'produk';
}

interface FaqChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  showQuickChips?: boolean;
  showCta?: boolean;
  waMessage?: string;
  waLabel?: string;
}

// Hybrid FAQ Chips: ~30% Pertanyaan Umum (4) & ~70% Spesifik Produk (9)
const FAQ_QUICK_CHIPS: FaqQuickChip[] = [
  // ~30% Umum
  { label: 'Jam Operasional', query: 'Jam operasional buka tutup 5 cabang', group: 'umum' },
  { label: 'Metode Pembayaran', query: 'Metode pembayaran di booth dan acara', group: 'umum' },
  { label: 'Lokasi & Pengiriman', query: 'Lokasi 5 cabang dan pengiriman ongkir', group: 'umum' },
  { label: 'Ubah / Batal Pesanan', query: 'Apakah pesanan bisa diubah atau dibatalkan', group: 'umum' },
  // ~70% Spesifik Produk
  { label: 'Menu Best Seller', query: 'Menu best seller paling laris', group: 'produk' },
  { label: 'Daftar 7 Menu & Harga', query: 'Daftar 7 menu dan harga', group: 'produk' },
  { label: 'Request Saus & Mix', query: 'Apakah bisa mix isian dan request saus', group: 'produk' },
  { label: 'Menu Ramah Anak', query: 'Menu tidak pedas yang ramah anak', group: 'produk' },
  { label: 'Bahan, Halal & Alergi', query: 'Info bahan halal dan alergi makanan', group: 'produk' },
  { label: 'Ketahanan & Hangatkan', query: 'Ketahanan makanan dan cara menghangatkan', group: 'produk' },
  { label: 'Lama Masak & Pre-Order', query: 'Berapa lama masak dan cara pre-order', group: 'produk' },
  { label: 'Paket Bundling Hemat', query: 'Info paket bundling hemat dan promo', group: 'produk' },
  { label: 'Pesan Box & Sewa Booth', query: 'Info pesan box acara dan sewa booth live', group: 'produk' },
];

function buildWaLink(prefillText: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(prefillText)}`;
}

function createWelcomeMessage(): FaqChatMessage {
  return {
    id: 'faq-welcome-0',
    sender: 'bot',
    text: 'Halo kak! Selamat datang di KHANTAKO. Ada yang bisa Asisten Khantako bantu hari ini? Kakak bisa klik topik di bawah atau ketik langsung pertanyaannya (misal: "harga", "halal", "mix isian", "ongkir", "acara") ya!',
    showQuickChips: true,
    showCta: false,
  };
}

function createMenuPromptMessage(): FaqChatMessage {
  return {
    id: `faq-topics-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    sender: 'bot',
    text: 'Boleh banget kak! Silakan pilih topik pertanyaan di bawah atau ketik langsung hal lain yang ingin kakak tanyakan ya:',
    showQuickChips: true,
    showCta: false,
  };
}

function matchFaqReply(rawInput: string): FaqChatMessage {
  const q = rawInput.toLowerCase().trim();
  const id = `faq-bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  // 1. Sapaan hangat
  if (
    /^(halo|hai|hi|hello|hey|p|permisi|assalamualaikum|selamat pagi|selamat siang|selamat sore|selamat malam)[!.,?\s]*$/.test(
      q
    )
  ) {
    return {
      id,
      sender: 'bot',
      text: 'Halo juga kak! Senang bisa bantu. Kakak lagi cari info seputar menu KHANTAKO, jam buka 5 cabang, request saus/mix, pembayaran, atau pesanan acara nih?',
      showQuickChips: true,
      showCta: false,
    };
  }

  // 2. Ucapan terima kasih
  if (
    /^(makasih|terima kasih|trims|thanks|thx|tq|oke|ok|siap|sip|mantap|noted)[!.,?\s]*$/.test(q)
  ) {
    return {
      id,
      sender: 'bot',
      text: 'Sama-sama kak! Semoga jajannya makin nikmat ya. Kalau mau langsung order atau tanya hal lain, tinggal klik tombol di bawah ini aja kak!',
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya ingin pesan menu KHANTAKO nih.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 3. Ubah / Batal Pesanan (Umum)
  if (/(batal|cancel|ubah pesanan|ganti pesanan|revisi pesanan|tukar pesanan)/.test(q)) {
    return {
      id,
      sender: 'bot',
      text: 'Untuk perubahan isian, saus, atau pembatalan pesanan:\n• Masih bisa dilakukan selama tim dapur belum mulai menuang adonan ke pan.\n• Setelah penjual mengonfirmasi pesanan sedang dimasak, pesanan tidak dapat dibatalkan agar bahan segar tidak terbuang.\n\nKalau mau segera ubah pesanan yang barusan dikirim, langsung chat admin cabang lewat WhatsApp ya kak!',
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya ingin konfirmasi perubahan pesanan saya ya.',
      waLabel: 'Chat Admin WhatsApp',
    };
  }

  // 4. Jam Operasional & Jam Ramai (Umum)
  if (/(jam operasional|jam buka|buka jam|tutup jam|operasional|jam ramai|antre|antri|stok|habis)/.test(q)) {
    const hoursList = KHANTAKO_BRANCHES.map((b) => `• ${b.name}: ${b.hours}`).join('\n');
    return {
      id,
      sender: 'bot',
      text: `Ini jam operasional setiap hari untuk 5 cabang resmi KHANTAKO Bandung kak:\n${hoursList}\n\nTips: jam paling ramai biasanya pukul 16.00–20.30 WIB & akhir pekan. Karena adonan dan isian disiapkan segar harian, varian favorit bisa habis lebih cepat di malam hari — sebaiknya pre-order dulu lewat WA biar aman ya kak!`,
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya mau cek stok & pre-order untuk hari ini ya.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 5. Metode Pembayaran (Umum)
  if (/(pembayaran|metode bayar|bayar|qris|tunai|cash|transfer|checkout|paylater|dp)/.test(q)) {
    return {
      id,
      sender: 'bot',
      text: 'Metode pembayaran di KHANTAKO super jelas dan transparan kak:\n• Jajan harian di booth: bisa bayar Tunai atau scan QRIS langsung di kasir outlet.\n• Pesan Box Acara & Sewa Booth Live: mekanisme pembayaran diatur langsung bareng admin lewat chat WhatsApp.\n• Website ini tidak memungut pembayaran online atau biaya layanan tambahan — semua harga murni harga asli lapak!',
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya mau pesan & konfirmasi pembayaran lewat WA ya.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 6. Kontak / Admin WA / Instagram (Umum)
  if (/(kontak|nomor wa|no wa|whatsapp|admin|instagram|\big\b|sosmed|media sosial|hubungi)/.test(q)) {
    return {
      id,
      sender: 'bot',
      text: `Kakak bisa hubungi tim KHANTAKO langsung di:\n• WhatsApp Pusat: ${WHATSAPP_DISPLAY}\n• Instagram Resmi: @khantako_takoyaki\n\nKalau mau chat langsung sekarang, tinggal klik tombol WhatsApp di bawah ya kak!`,
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya ingin bertanya lebih lanjut mengenai KHANTAKO.',
      waLabel: 'Chat WhatsApp Admin',
    };
  }

  // 7. GoFood & Harga Lapak vs Ojol (Spesifik)
  if (/(gofood|go food|grabfood|grab food|ojol|mark.?up|beda harga|lebih murah)/.test(q)) {
    return {
      id,
      sender: 'bot',
      text: 'Bedanya pesan lewat website/WA vs aplikasi ojol:\n• Lewat Website (Rakit Nampan) → WhatsApp: dapat harga asli lapak 100% tanpa mark-up aplikasi, dan bisa request isian/saus super detail.\n• Lewat GoFood: tersedia untuk outlet resmi kami seperti cabang Miko Mall (harga mengikuti ketentuan aplikasi GoFood).\n\nKalau dekat booth atau pesan bareng teman, pre-order via WA jauh lebih hemat kak!',
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya mau pre-order harga asli lapak lewat WhatsApp ya.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 8. Lokasi, Pengiriman & Ongkir (Umum)
  if (
    /(lokasi|cabang|alamat|dimana|di mana|pengiriman|ongkir|antar|delivery|luar kota|kirim|bandung|garut|miko|gading|podomoro|citymall|citimall|junti)/.test(
      q
    )
  ) {
    const branches = KHANTAKO_BRANCHES.map((b) => `• ${b.name} (${b.hours})`).join('\n');
    return {
      id,
      sender: 'bot',
      text: `KHANTAKO hadir di 5 cabang resmi area Bandung & Garut kak:\n${branches}\n\nUntuk pengiriman:\n• Jajan harian: bisa Ambil di Booth, Delivery area sekitar cabang via WA, atau pesan via GoFood.\n• Pesan Box Acara & Sewa Booth Live: lokasi pengantaran bebas sesuai permintaan acara — penyesuaian ongkir dikonfirmasi langsung lewat WhatsApp ya kak!`,
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya mau tanya ongkir / pesan antar ke alamat saya.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 9. Menu Ramah Anak / Tidak Pedas (Spesifik Produk)
  if (/(anak|bocil|tidak pedas|ga pedas|gak pedas|nggak pedas|ngga pedas|tanpa pedas|0% pedas)/.test(q)) {
    return {
      id,
      sender: 'bot',
      text: 'Ada banyak pilihan yang 100% ramah anak & 0% pedas kak:\n• Bungeoppang 2 Pcs (Rp 15.000) — kue ikan panggang manis hangat isi Coklat atau Keju, tanpa saus.\n• Mac n Cheese Original (Rp 10.000) / Moza (Rp 20.000) — creamy gurih tanpa cabai.\n• Takoyaki, Okonomiyaki & Corndog — bisa request Saus Tomat + Mayonnaise saja (skip Saus Pedas).\n• Dimsum Ayam — cukup pakai Saus Tomat/Mayo tanpa Chilli Oil!',
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya mau pesan menu yang tidak pedas / ramah anak ya.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 10. Request Saus, Topping & Mix Isian (Spesifik Produk)
  if (/(mix|campur|saus|saos|topping|toping|katsuobushi|mayo|chilli oil|gochujang|dipisah|request|pedas)/.test(q)) {
    return {
      id,
      sender: 'bot',
      text: 'Bisa banget custom sesuai selera kak!\n• Mix Isian: 1 box Takoyaki boleh campur isian Tako, Keju, Beef, & Crabstick; Bungeoppang 2 pcs juga boleh mix 2 rasa (Coklat/Keju/Redbean); Dimsum ada varian Dimsum Mix 4 pcs.\n• Pilihan Saus: Takoyaki, Okonomiyaki & Corndog pakai Saus Tomat + Mayo + Pedas + Katsuobushi (bisa request Tidak Pedas, Extra Mayo, atau Saus Dipisah).\n• Dimsum pakai Saus Dimsum + opsi Extra Chilli Oil (+2K).\n• Bungeoppang disajikan hangat tanpa saus!',
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya mau pesan menu dengan request mix isian & saus khusus.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 11. Lama Masak, Estimasi Tunggu & Pre-Order (Spesifik Produk)
  if (/(lama masak|berapa lama|berapa menit|menit|tunggu|pre.?order|po|dadakan|fresh|segar|cara pesan|cara order|gimana pesan|pesan|order)/.test(q)) {
    return {
      id,
      sender: 'bot',
      text: 'Semua menu KHANTAKO dimasak segar dadakan (made to order), bukan stok dingin kak:\n• Estimasi masak harian: ±6–10 menit per porsi.\n• Cara pre-order gampang: racik di Rakit Nampan → pilih cabang → klik kirim WA (kode #KTK langsung rapi otomatis) → pas sampai booth tinggal ambil hangat tanpa antre lama!\n• Untuk Box Acara (>20 porsi) idealnya H-1, dan Sewa Booth Live idealnya H-7 s/d H-3.',
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya mau pre-order menu KHANTAKO sekarang.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 12. Porsi & Ukuran / Cocok Buat Berapa Orang (Spesifik Produk)
  if (/(porsi|berapa pcs|isi berapa|ukuran|buat berapa orang|sharing|rame|sendiri|berdua)/.test(q)) {
    return {
      id,
      sender: 'bot',
      text: 'Panduan porsi menu KHANTAKO biar pas sama jumlah orang:\n• Takoyaki: Isi 6 (pas 1 orang), Isi 10 (puas / berdua), Isi 15 (sharing 2–3 orang).\n• Okonomiyaki: 1 loyang tebal potong (pas buat 2–3 orang).\n• Topokki / Mac n Cheese / Corndog: pas untuk 1 orang per porsi.\n• Bungeoppang: isi 2 pcs kue ikan per porsi.\n• Dimsum: isi 4 pcs per porsi (cocok buat sharing!).',
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya mau pesan beberapa porsi untuk makan bareng nih.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 13. Menu Best Seller (Spesifik Produk)
  if (/(best seller|bestseller|terlaris|paling laris|favorit|rekomendasi|paling enak|andalan)/.test(q)) {
    return {
      id,
      sender: 'bot',
      text: 'Ini 4 menu Best Seller yang paling sering di-repeat order pelanggan KHANTAKO kak:\n• Takoyaki Isi 10 (Rp 20.000) — bebas mix isian Tako, Keju, Beef & Crabstick + katsuobushi.\n• Okonomiyaki Mozarella (Rp 30.000) — tebal, gurih, lelehan moza melimpah.\n• Dimsum Mix 4 Pcs (Rp 20.000) — lembut padat daging, makin mantap pakai Chilli Oil.\n• Topokki Extra Odeng + Moza (Rp 25.000) — kuah gochujang pedas-manis pekat!\n\nYuk cobain kak, semua dimasak hangat dadakan pas kakak pesan!',
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya tertarik pesan menu Best Seller KHANTAKO nih.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 14. Paket Bundling & Promo (Spesifik Produk)
  if (/(paket|bundling|promo|diskon|hemat|voucher|combo)/.test(q)) {
    const combos = COMBO_PACKAGES.map(
      (c) =>
        `• ${c.name} — ${formatRupiah(c.price)} (hemat ${formatRupiah(c.originalPrice - c.price)})`
    ).join('\n');
    return {
      id,
      sender: 'bot',
      text: `Di KHANTAKO nggak pakai kode promo ribet kak — langsung hemat lewat 4 Paket Bundling resmi kami:\n${combos}\n\nCocok banget buat nongkrong berdua sampai ramean, langsung hemat sampai Rp 11.000 dari harga asli lapak!`,
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya mau pesan Paket Bundling Hemat KHANTAKO ya.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 15. Bahan, Halal & Alergi (Spesifik Produk)
  if (/(halal|bahan|alergi|seafood|telur|keju|susu|mirin|alkohol|babi|pantangan|aman)/.test(q)) {
    return {
      id,
      sender: 'bot',
      text: 'Tenang kak, semua menu KHANTAKO 100% Halal — tanpa mirin/alkohol dan dimasak segar dadakan setiap pesanan.\n\nInfo Alergi Bahan:\n• Mengandung telur & terigu: Takoyaki, Okonomiyaki, Corndog, Bungeoppang.\n• Mengandung seafood: isian Tako (gurita), Crabstick, Siomay Seafood, & taburan Katsuobushi (ikan).\n\nKalau punya alergi seafood, aman pilih Takoyaki full Keju/Beef tanpa katsuobushi, Mac n Cheese, Corndog, Bungeoppang, atau Dimsum Ayam—cukup tulis catatan alergi saat pesan ya kak!',
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya mau konsultasi catatan alergi / pesan menu KHANTAKO.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 16. Ketahanan Produk & Cara Hangatkan (Spesifik Produk)
  if (/(tahan|ketahanan|basi|hangatkan|hangatin|panasin|panaskan|air fryer|microwave|lembek|bawa pulang|awet)/.test(q)) {
    return {
      id,
      sender: 'bot',
      text: 'Semua menu KHANTAKO paling nikmat disantap dalam 30–45 menit selagi hangat kak.\n\nTips bawa pulang biar tetap juara:\n• Minta "Saus Dipisah" biar kulit Corndog & Takoyaki tetap renyah di jalan.\n• Kalau mau dihangatkan lagi di rumah, pakai air fryer atau teflon api kecil 2–3 menit tanpa minyak (hindari microwave kelamaan biar kulit Corndog & Bungeoppang nggak lembek).',
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya mau pre-order menu KHANTAKO dengan saus dipisah ya.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 17. Pesan Box Acara & Sewa Booth Live (Spesifik Produk & Layanan)
  if (/(acara|event|sewa booth|booth|box acara|ultah|ulang tahun|osis|sekolah|arisan|kantor|komunitas|catering|katering|h-berapa|h-1|h-7|booking)/.test(q)) {
    return {
      id,
      sender: 'bot',
      text: 'Bisa banget kak! KHANTAKO melayani 2 opsi untuk acara (Ulang Tahun, Sekolah/OSIS, Arisan, Kantor/Komunitas):\n• Pesan Box Acara — bebas pilih dari 7 menu resmi + varian & saus terpisah, pengantaran sesuai permintaan alamat acara (untuk >20 porsi idealnya konfirmasi H-1).\n• Sewa Booth Live-Cooking — masak langsung di lokasi acara 1 hari hingga beberapa hari lengkap dengan kru & stand (idealnya booking H-7 s/d H-3).\n• Pembayaran acara diatur langsung lewat chat WhatsApp bersama admin!',
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya mau tanya & booking Pesan Box Acara / Sewa Booth Live-Cooking.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 18. Detail Menu Spesifik (jika user ketik nama menu tertentu)
  const menuMatchers: { id: string; regex: RegExp }[] = [
    { id: 'takoyaki', regex: /(takoyaki|\btako\b)/ },
    { id: 'okonomiyaki', regex: /(okonomiyaki|okono)/ },
    { id: 'topokki', regex: /(topokki|toppoki|tteok|odeng)/ },
    { id: 'corndog', regex: /(corndog|corn dog)/ },
    { id: 'mac-n-cheese', regex: /(mac\s*n\s*cheese|macaroni|makaroni)/ },
    { id: 'bungeoppang', regex: /(bungeoppang|bungeo|kue ikan)/ },
    { id: 'dimsum', regex: /(dimsum|siomay|hisikatsu|hisitkau|kulit tahu)/ },
  ];
  const matchedMenuEntry = menuMatchers.find((m) => m.regex.test(q));
  if (matchedMenuEntry) {
    const item = MENU_ITEMS.find((m) => m.id === matchedMenuEntry.id);
    if (item) {
      const variantsText = item.variants
        .map((v) => `• ${v.label}: ${formatRupiah(v.price)}`)
        .join('\n');
      return {
        id,
        sender: 'bot',
        text: `Ini detail menu ${item.name} (${item.origin}) di KHANTAKO kak:\n${variantsText}\n\n• Isian: ${item.filling}\n• Saus: ${item.sauce}\n• Dimasak segar dadakan ±${item.prepMinutes} menit.`,
        showCta: true,
        waMessage: `Halo Admin KHANTAKO! Saya mau pesan ${item.name} nih.`,
        waLabel: 'Pesan via WhatsApp',
      };
    }
  }

  // 19. Daftar 7 Menu & Harga (Spesifik Produk)
  if (/(harga|daftar menu|7 menu|semua menu|menu apa|jual apa|list menu|berapa)/.test(q)) {
    const menuList = MENU_ITEMS.map((m) => {
      const minP = Math.min(...m.variants.map((v) => v.price));
      const maxP = Math.max(...m.variants.map((v) => v.price));
      const range = minP === maxP ? formatRupiah(minP) : `${formatRupiah(minP)} – ${formatRupiah(maxP)}`;
      return `• ${m.name} (${m.origin}): ${range}`;
    }).join('\n');
    return {
      id,
      sender: 'bot',
      text: `Ini daftar 7 menu resmi KHANTAKO (harga asli lapak, 100% halal & dimasak dadakan):\n${menuList}\n\nSemua harga terjangkau mulai 10K aja kak! Mau langsung pesan yang mana nih?`,
      showCta: true,
      waMessage: 'Halo Admin KHANTAKO! Saya sudah lihat daftar 7 menu dan mau pesan nih.',
      waLabel: 'Pesan via WhatsApp',
    };
  }

  // 20. Fallback langsung alihkan ke WhatsApp Admin jika bot tidak bisa menjawab
  return {
    id,
    sender: 'bot',
    text: 'Maaf ya kak, pertanyaan ini belum bisa dijawab otomatis oleh Asisten Khantako. Supaya langsung dapat jawaban paling pas & cepat, yuk lanjut chat langsung ke Admin WhatsApp KHANTAKO aja ya kak!',
    showCta: true,
    waMessage: `Halo Admin KHANTAKO! Saya ingin bertanya: "${rawInput}"`,
    waLabel: 'Lanjut ke WhatsApp Admin',
  };
}

export const FaqChatbotWidget: React.FC = () => {
  const {
    isFaqChatOpen,
    setIsFaqChatOpen,
    isCheckoutOpen,
    isSmartPickOpen,
  } = useCart();

  const [messages, setMessages] = useState<FaqChatMessage[]>(() => [createWelcomeMessage()]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isGeminiLive, setIsGeminiLive] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    if (isFaqChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isFaqChatOpen]);

  useEffect(() => {
    if (!isFaqChatOpen) return;
    if (!isGeminiLive) {
      void checkGeminiAvailability().then((available) => {
        if (available) setIsGeminiLive(true);
      });
    }
    if (window.innerWidth >= 640) {
      window.setTimeout(() => inputRef.current?.focus(), 180);
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFaqChatOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFaqChatOpen, isGeminiLive, setIsFaqChatOpen]);

  const handleReset = () => {
    requestSeqRef.current += 1;
    setIsTyping(false);
    setInputText('');
    setMessages([createWelcomeMessage()]);
  };

  const sendQuery = (displayLabel: string, queryText?: string) => {
    const cleanDisplay = displayLabel.trim();
    const cleanQuery = (queryText ?? displayLabel).trim();
    if (!cleanDisplay || isTyping) return;

    const historySnapshot = messages.slice(-6).map((m) => ({
      sender: m.sender,
      text: m.text,
    }));

    setMessages((prev) => [
      ...prev,
      {
        id: `faq-user-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        sender: 'user',
        text: cleanDisplay,
      },
    ]);
    setInputText('');
    setIsTyping(true);

    const seq = ++requestSeqRef.current;

    void fetchFaqGeminiReply({
      message: cleanQuery,
      history: historySnapshot,
    }).then((aiResult) => {
      if (seq !== requestSeqRef.current) return;

      if (aiResult) {
        setIsGeminiLive(true);
        setMessages((prev) => [
          ...prev,
          {
            id: `faq-bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            sender: 'bot',
            text: aiResult.reply,
            showCta: aiResult.showCta,
            waMessage: aiResult.waMessage,
            waLabel: aiResult.waLabel,
          },
        ]);
        setIsTyping(false);
        return;
      }

      const reply = matchFaqReply(cleanQuery);
      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
    });
  };

  const handleAskAnother = () => {
    if (isTyping) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `faq-user-${Date.now()}`,
        sender: 'user',
        text: 'Tanya Hal Lain',
      },
      createMenuPromptMessage(),
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(inputText);
  };

  // Hide while full-screen Checkout or SmartPick modal is open
  const hideChat = isCheckoutOpen || isSmartPickOpen;

  return (
    <AnimatePresence>
      {isFaqChatOpen && !hideChat && (
        <>
          {/* Click-outside dismiss backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsFaqChatOpen(false)}
            className="fixed inset-0 z-[87] bg-[#161412]/45 backdrop-blur-[2px]"
          />

          <motion.aside
            aria-label="Asisten Khantako FAQ Chatbot"
            initial={{ opacity: 0, y: 26, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-2.5 bottom-2.5 z-[88] flex h-[82svh] max-h-[620px] flex-col overflow-hidden rounded-[28px] border border-[#EAA221]/40 bg-[#181310]/96 text-[#FFFDF9] shadow-[0_28px_85px_rgba(0,0,0,0.75),0_0_0_1px_rgba(255,255,255,0.06)_inset] backdrop-blur-2xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[595px] sm:w-[410px] sm:rounded-[28px]"
          >
            {/* Top Signature Accent Hairline */}
            <div
              aria-hidden="true"
              className="h-[2.5px] w-full shrink-0 bg-gradient-to-r from-[#C92A2A] via-[#F7BE38] to-[#C92A2A]"
            />

            {/* HEADER */}
            <div className="relative flex shrink-0 items-center justify-between gap-2.5 border-b border-white/10 bg-gradient-to-r from-[#281712] via-[#1E1511] to-[#191310] px-4 py-3.5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 left-6 h-24 w-44 rounded-full bg-[#EAA221]/18 blur-2xl"
              />

              <div className="relative flex min-w-0 items-center gap-3">
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#F7BE38]/55 bg-[#FFFDF9] p-1 shadow-[0_6px_20px_rgba(234,162,33,0.28)]">
                  <img
                    src="/images/khantako-logo.png"
                    alt="Khantako"
                    className="h-full w-full object-contain"
                  />
                  <span className="absolute -right-0.5 -bottom-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#181310]">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-[17px] leading-none tracking-wide text-[#FFFDF9] uppercase sm:text-[18px]">
                    Asisten Khantako
                  </h3>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/18 px-1.5 py-0.5 font-mono-receipt text-[9px] font-extrabold text-emerald-300 uppercase">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                      {isGeminiLive ? 'Gemini AI' : 'Online'}
                    </span>
                    <span className="truncate text-[11px] text-[#E9DEC9]/70">
                      FAQ &amp; Layanan Pelanggan
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleReset}
                  title="Mulai ulang chat"
                  aria-label="Mulai ulang chat"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-[#E9DEC9] transition hover:border-[#EAA221]/55 hover:bg-[#EAA221]/15 hover:text-[#F7BE38]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFaqChatOpen(false)}
                  aria-label="Tutup chat"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.08] text-white transition hover:border-[#EAA221] hover:bg-[#EAA221] hover:text-[#161412]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* CHAT STREAM WITH SUBTLE SEIGAIHA WATERMARK */}
            <div className="relative flex-1 overflow-hidden">
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.032]"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <pattern id="faqChatSeigaiha" width="48" height="24" patternUnits="userSpaceOnUse">
                    <path
                      d="M0 24 A24 24 0 0 1 48 24 M8 24 A16 16 0 0 1 40 24 M16 24 A8 8 0 0 1 32 24"
                      fill="none"
                      stroke="#F7BE38"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#faqChatSeigaiha)" />
              </svg>

              <div className="menu-scroll relative z-10 h-full space-y-3.5 overflow-y-auto px-3.5 py-4">
                {messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  const umumChips = FAQ_QUICK_CHIPS.filter((c) => c.group === 'umum');
                  const produkChips = FAQ_QUICK_CHIPS.filter((c) => c.group === 'produk');

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22 }}
                      className={`flex gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser && (
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#EAA221]/45 bg-gradient-to-br from-[#2E1A13] to-[#1D1511] text-[#F7BE38] shadow-sm">
                          <Sparkles className="h-3.5 w-3.5" />
                        </span>
                      )}

                      <div className={`max-w-[88%] space-y-2.5 ${isUser ? 'items-end' : 'items-start'}`}>
                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line sm:text-[12.5px] ${
                            isUser
                              ? 'rounded-br-sm bg-gradient-to-br from-[#F7BE38] to-[#E2961A] font-bold text-[#161412] shadow-[0_6px_18px_rgba(234,162,33,0.28)]'
                              : 'rounded-bl-sm border border-white/12 bg-gradient-to-br from-white/[0.08] to-white/[0.03] text-[#FFF8EC] shadow-[0_6px_18px_rgba(0,0,0,0.28)]'
                          }`}
                        >
                          {msg.text}
                        </div>

                        {/* Structured Aesthetic Quick Reply Card (~30% Umum & ~70% Spesifik Produk) */}
                        {msg.showQuickChips && (
                          <div className="space-y-2.5 rounded-2xl border border-[#EAA221]/20 bg-white/[0.035] p-3 backdrop-blur-sm">
                            <div>
                              <p className="mb-1.5 flex items-center gap-1.5 font-mono-receipt text-[9px] font-extrabold tracking-[0.14em] text-[#E9DEC9]/65 uppercase">
                                <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
                                Informasi Umum
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {umumChips.map((chip) => (
                                  <button
                                    key={`${msg.id}-${chip.label}`}
                                    type="button"
                                    disabled={isTyping}
                                    onClick={() => sendQuery(chip.label, chip.query)}
                                    className="cursor-pointer rounded-full border border-white/16 bg-white/[0.06] px-2.5 py-1 text-[10.5px] font-semibold text-[#F4ECDC] transition hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/14 hover:text-white active:scale-95 disabled:opacity-45"
                                  >
                                    {chip.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="border-t border-dashed border-white/10 pt-2">
                              <p className="mb-1.5 flex items-center gap-1.5 font-mono-receipt text-[9px] font-extrabold tracking-[0.14em] text-[#F7BE38]/85 uppercase">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#EAA221]" />
                                Seputar Menu &amp; Layanan
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {produkChips.map((chip) => (
                                  <button
                                    key={`${msg.id}-${chip.label}`}
                                    type="button"
                                    disabled={isTyping}
                                    onClick={() => sendQuery(chip.label, chip.query)}
                                    className="cursor-pointer rounded-full border border-[#EAA221]/40 bg-[#EAA221]/12 px-2.5 py-1 text-[10.5px] font-bold text-[#F9CC63] transition hover:-translate-y-0.5 hover:border-[#F7BE38] hover:bg-[#EAA221] hover:text-[#161412] active:scale-95 disabled:opacity-45"
                                  >
                                    {chip.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Conversion & Next-Step CTA on EVERY bot answer */}
                        {msg.showCta && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <a
                              href={buildWaLink(
                                msg.waMessage ??
                                  'Halo Admin KHANTAKO! Saya ingin pesan menu KHANTAKO.'
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500 px-3.5 py-1.5 text-[11px] font-extrabold text-white shadow-[0_6px_16px_rgba(16,185,129,0.3)] transition hover:-translate-y-0.5 hover:from-emerald-500 hover:to-emerald-400"
                            >
                              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                              <span>{msg.waLabel ?? 'Pesan via WhatsApp'}</span>
                              <ExternalLink className="h-3 w-3 shrink-0 opacity-85" />
                            </a>

                            <button
                              type="button"
                              disabled={isTyping}
                              onClick={handleAskAnother}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#EAA221]/45 bg-white/[0.05] px-3 py-1.5 text-[11px] font-bold text-[#F7BE38] transition hover:bg-[#EAA221] hover:text-[#161412] disabled:opacity-45"
                            >
                              <HelpCircle className="h-3 w-3 shrink-0" />
                              <span>Tanya Hal Lain</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}

                {/* Typing indicator */}
                {isTyping && (
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#EAA221]/45 bg-[#261914] text-[#F7BE38]">
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                    <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-sm border border-white/12 bg-white/[0.07] px-3.5 py-2.5">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                          transition={{ repeat: Infinity, duration: 0.85, delay: dot * 0.16 }}
                          className="h-1.5 w-1.5 rounded-full bg-[#F7BE38]"
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* TEXT INPUT BAR */}
            <form
              onSubmit={handleSubmit}
              className="shrink-0 border-t border-white/10 bg-gradient-to-t from-[#14100D] to-[#1C1612] px-3.5 pt-2.5 pb-3"
            >
              <div className="flex items-center gap-2 rounded-full border border-white/16 bg-[#100D0B]/95 px-3.5 py-1.5 shadow-inner transition focus-within:border-[#EAA221]/75 focus-within:ring-2 focus-within:ring-[#EAA221]/18">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Tanya harga, halal, mix isian, ongkir..."
                  className="min-w-0 flex-1 bg-transparent py-1 text-xs text-[#FFFDF9] placeholder:text-white/40 focus:outline-none sm:text-[12.5px]"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isTyping}
                  aria-label="Kirim pertanyaan"
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-[#F7BE38] to-[#DE9116] text-[#161412] shadow-md transition hover:scale-105 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:scale-100"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5 text-center font-mono-receipt text-[9px] tracking-wide text-white/45">
                Pilih topik cepat atau ketik langsung • Balas instan 24/7
              </p>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
