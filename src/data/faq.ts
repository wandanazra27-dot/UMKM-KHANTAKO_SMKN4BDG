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
      'KHANTAKO adalah kedai Japanese & Korean street food di Bandung dengan 7 menu utama: Takoyaki, Okonomiyaki, Topokki, Corndog Mozzarella, Mac n Cheese, Bungeoppang, dan Dimsum yang dimasak dadakan. Anda bisa eksplor semua varian langsung di web ini atau hubungi WhatsApp pusat kami di 0878-2105-3997.',
  },
  {
    id: 'lokasi-gofood',
    question: 'Cabang mana saja yang tersedia dan bisa dipesan lewat GoFood?',
    answer:
      'KHANTAKO hadir di Gading Tutuka, Gading Junti Asri, Miko Mall, Podomoro, dan Festival Citylink. Untuk pemesanan online via GoFood saat ini terkonfirmasi pada cabang Gading Tutuka dan Podomoro, sementara cabang lainnya dapat langsung didatangi atau dihubungi lewat WhatsApp pusat (0878-2105-3997).',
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
      'Seluruh menu KHANTAKO menggunakan 100% bahan halal dan dimasak dadakan setiap pesanan. Jika Anda memiliki alergi bahan tertentu (seperti seafood/gurita, telur, susu/keju, atau gluten), silakan tulis di catatan pesanan atau konfirmasi terlebih dahulu kepada tim kami sebelum memesan.',
  },
  {
    id: 'event-popup',
    question: 'Apakah KHANTAKO juga hadir di event atau bazar tertentu?',
    answer:
      'Ya, KHANTAKO sesekali hadir di event atau bazar pop-up tertentu. Jika sedang ada jadwal aktif, tab EVENT akan muncul otomatis di bagian Lokasi & Cabang, dan update terbaru selalu kami bagikan di Instagram @khantako_takoyaki.',
  },
];
