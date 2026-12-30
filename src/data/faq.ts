export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_INSTAGRAM_HANDLE = '@khantako_takoyaki';
export const FAQ_INSTAGRAM_URL =
  'https://www.instagram.com/khantako_takoyaki?cnvx=MXRqb3Y3c2IzMm02cA==';
export const FAQ_WHATSAPP_PREFILL =
  'Halo KHANTAKO! Saya ingin bertanya lebih lanjut mengenai menu, cabang, atau pemesanan.';

export const faqItems: FaqItem[] = [
  {
    id: 'ketahanan-hangatkan',
    question: 'Berapa lama menu tetap enak dibawa pulang & cara menghangatkannya?',
    answer:
      'Semua menu paling nikmat disantap dalam 30–45 menit selagi hangat. Jika menempuh perjalanan agak jauh, minta saus dipisah agar tekstur tetap renyah. Untuk menghangatkan ulang di rumah, gunakan air fryer atau teflon api kecil selama 2–3 menit tanpa minyak (hindari microwave terlalu lama untuk Corndog & Bungeoppang agar kulit tidak lembek).',
  },
  {
    id: 'alergi-pantangan',
    question: 'Bagaimana jika saya punya alergi seafood, telur, atau keju?',
    answer:
      'Takoyaki & Okonomiyaki mengandung telur, tepung terigu, serta taburan katsuobushi (serutan ikan cakalang); isian Tako, Crabstick, dan Siomay Seafood mengandung seafood. Jika alergi seafood, Anda bisa pilih Takoyaki full Keju/Beef tanpa katsuobushi, Mac n Cheese, Corndog, Bungeoppang, atau Dimsum Ayam. Karena dimasak di area dapur yang sama, mohon tulis info alergi di catatan pesanan.',
  },
  {
    id: 'ubah-batal-pesanan',
    question: 'Apakah pesanan bisa diubah atau dibatalkan setelah dikirim?',
    answer:
      'Perubahan isian, saus, atau pembatalan masih bisa dilakukan selama tim dapur belum mulai menuang adonan ke pan. Setelah penjual mengonfirmasi pesanan sedang dimasak, pesanan tidak dapat dibatalkan agar bahan segar tidak terbuang.',
  },
  {
    id: 'jam-ramai-stok',
    question: 'Kapan jam paling ramai di booth dan bagaimana jika isian favorit habis?',
    answer:
      'Jam paling ramai biasanya pukul 16.00–20.30 WIB serta akhir pekan. Karena adonan dan isian disiapkan segar harian, varian favorit tertentu bisa habis lebih cepat di malam hari—untuk rombongan atau porsi banyak, sebaiknya konfirmasi lebih awal sebelum berangkat.',
  },
  {
    id: 'booking-h-berapa',
    question: 'Untuk pesanan acara atau sewa booth, minimal konfirmasi H-berapa?',
    answer:
      'Untuk pesanan box di atas 20 porsi, disarankan konfirmasi minimal H-1 agar stok bahan segar disiapkan khusus. Sedangkan untuk Sewa Booth Live-Cooking (ultah, OSIS/sekolah, arisan, atau bazar), idealnya booking H-7 sampai H-3 agar jadwal kru dan perlengkapan aman.',
  },
  {
    id: 'metode-bayar-booth',
    question: 'Metode pembayaran apa saja yang diterima langsung di kasir booth?',
    answer:
      'Di kasir outlet KHANTAKO Anda bisa membayar secara tunai maupun scan QRIS langsung di tempat. Website ini tidak memungut pembayaran online atau biaya layanan tambahan—harga yang tertera murni harga asli lapak.',
  },
];
