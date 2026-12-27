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
    id: 'tentang-khantako',
    question: 'Apa itu KHANTAKO dan menu apa saja yang tersedia?',
    answer:
      'KHANTAKO adalah kedai takoyaki di Bandung dengan adonan lembut di dalam, renyah di luar, serta pilihan isian dan saus khas. Untuk daftar menu terbaru dan varian topping, Anda dapat mengecek halaman menu atau bertanya langsung ke WhatsApp pusat kami di 0878-2105-3997.',
  },
  {
    id: 'lokasi-gofood',
    question: 'Cabang mana saja yang tersedia dan bisa dipesan lewat GoFood?',
    answer:
      'KHANTAKO hadir di Gading Tutuka, Gading Junti Asri, Miko Mall, Podomoro, dan Festival Citylink. Layanan GoFood saat ini tersedia khusus untuk cabang Gading Tutuka, Miko Mall, dan Podomoro.',
  },
  {
    id: 'wa-delivery',
    question: 'Apakah KHANTAKO melayani delivery langsung via WhatsApp?',
    answer:
      'Delivery via WhatsApp hanya berlaku di cabang tertentu yang mengaktifkan layanan ini (waDeliveryEnabled), dengan konfirmasi ongkos kirim langsung dari admin WhatsApp pusat (0878-2105-3997) sebelum pesanan diproses.',
  },
  {
    id: 'struk-digital',
    question: 'Bagaimana cara kerja Struk Digital dan pembayarannya?',
    answer:
      'Website KHANTAKO menggunakan Struk Digital (kode pesanan, estimasi total, serta fitur split bill) sebagai acuan pickup di outlet atau konfirmasi pesanan via WhatsApp. Pembayaran tetap dilakukan secara offline (bukan checkout online).',
  },
  {
    id: 'halal-alergen',
    question: 'Apakah bahan KHANTAKO halal dan aman untuk alergi makanan?',
    answer:
      '[Isi status halal/alergen sesuai info outlet]. Jika Anda memiliki alergi bahan tertentu (seperti seafood, telur, atau gluten), silakan konfirmasi terlebih dahulu kepada tim kami sebelum memesan.',
  },
  {
    id: 'event-popup',
    question: 'Apakah KHANTAKO juga hadir di event atau bazar tertentu?',
    answer:
      'Ya, KHANTAKO sesekali hadir di event atau bazar pop-up tertentu. Jika sedang ada jadwal aktif, tab EVENT akan muncul otomatis di bagian Lokasi & Cabang, dan update terbaru selalu kami bagikan di Instagram @khantako_takoyaki.',
  },
];
