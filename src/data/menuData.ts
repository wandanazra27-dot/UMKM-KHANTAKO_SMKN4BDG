export interface MenuVariant {
  id: string;
  label: string;
  price: number;
  tag?: string;
}

export interface FlavorProfile {
  gurih: number; // 1-5
  lumer: number; // 1-5
  pedas: number; // 1-5
  renyah: number; // 1-5
  manis: number; // 1-5
}

export interface FloatingIngredient {
  label: string;
  x: string; // percentage position around plate
  y: string;
  delay: number;
}

export interface MenuItem {
  id: string;
  code: string;
  name: string;
  origin: 'JEPANG' | 'KOREA' | 'COMFORT' | 'DIMSUM';
  category: 'jepang' | 'korea' | 'moza' | 'manis' | 'dimsum';
  categories: ('jepang' | 'korea' | 'moza' | 'manis' | 'sharing' | 'dimsum')[];
  subtitle: string;
  tastingNote: string;
  description: string;
  filling: string;
  sauce: string;
  image: string;
  prepMinutes: number;
  isBestSeller?: boolean;
  variants: MenuVariant[];
  fillingOptions?: string[];
  flavorProfile: FlavorProfile;
  ingredients: FloatingIngredient[];
  defaultNoteOptions?: string[];
}

export interface ComboPackage {
  id: string;
  name: string;
  badge: string;
  tagline: string;
  itemsSummary: string[];
  originalPrice: number;
  price: number;
  image: string;
  prepMinutes: number;
  includedItems: { menuId: string; variantId: string; qty: number }[];
}

export interface SauceHighlight {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  tag: string;
  image: string;
  tilt: number;
}

export interface GallerySlide {
  id: string;
  title: string;
  subtitle: string;
  caption: string;
  image: string;
}

export interface PromoCode {
  code: string;
  label: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
}

export const KHANTAKO_INFO = {
  name: 'KHANTAKO',
  tagline: 'Japanese & Korean Street Food',
  whatsappNumber: '6287821053997',
  whatsappDisplay: '0878-2105-3997',
  instagram: '@khantako_takoyaki',
  address: 'Kab. Bandung (Podomoro & Gading Tutuka) & Festival Citylink Jl. Peta No. 241, Jawa Barat',
  openHour: 15, // 15:00 WIB
  closeHour: 22, // 22:00 WIB
  openHoursLabel: 'Setiap Hari • 15.00 – 22.00 WIB',
};

export const PROMO_CODES: PromoCode[] = [
  {
    code: 'KHAN10',
    label: 'Diskon 10% Pelanggan Web',
    type: 'percent',
    value: 10,
    minOrder: 25000,
  },
  {
    code: 'NONGKRONG5K',
    label: 'Potongan Rp 5.000 Min. 40K',
    type: 'fixed',
    value: 5000,
    minOrder: 40000,
  },
  {
    code: 'JAJANHEMAT',
    label: 'Potongan Rp 3.000 Semua Menu',
    type: 'fixed',
    value: 3000,
    minOrder: 15000,
  },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'takoyaki',
    code: '01 / 08',
    name: 'TAKOYAKI',
    origin: 'JEPANG',
    category: 'jepang',
    categories: ['jepang', 'sharing'],
    subtitle: 'SIGNATURE STREET CLASSIC',
    tastingNote: 'Luar renyah keemasan, dalam lumer gurih, katsuobushi menari.',
    description:
      'Bola adonan khas Osaka dipanggang dadakan dengan pilihan isian Keju, Beef, Crabstick, atau Tako (Gurita). Disajikan hangat dengan saus tomat, mayonnaise, saus pedas, serta taburan katsuobushi.',
    filling: 'Pilihan isian: Keju, Beef, Crabstick, atau Tako (Gurita) segar di dalam adonan lembut.',
    sauce: 'Saus Tomat, Mayonnaise creamy, Saus Pedas (bisa request level/tanpa pedas) + Katsuobushi & Nori.',
    image: '/images/takoyaki.jpg',
    prepMinutes: 7,
    isBestSeller: true,
    variants: [
      { id: 'tako-6', label: 'Isi 6', price: 15000 },
      { id: 'tako-10', label: 'Isi 10', price: 20000, tag: 'Favorit' },
      { id: 'tako-15', label: 'Isi 15', price: 25000, tag: 'Porsi Rame' },
    ],
    fillingOptions: ['Tako (Gurita)', 'Keju', 'Beef', 'Crabstick', 'Mix Rasa'],
    flavorProfile: { gurih: 5, lumer: 4, pedas: 3, renyah: 4, manis: 3 },
    ingredients: [
      { label: 'Tako (Gurita)', x: '8%', y: '14%', delay: 0 },
      { label: 'Keju / Beef', x: '76%', y: '16%', delay: 0.2 },
      { label: 'Crabstick', x: '82%', y: '66%', delay: 0.4 },
      { label: 'Tomat • Mayo • Pedas', x: '8%', y: '76%', delay: 0.6 },
      { label: 'Katsuobushi', x: '48%', y: '79%', delay: 0.8 },
    ],
    defaultNoteOptions: [
      'Saus Lengkap (Tomat + Mayo + Pedas)',
      'Tomat + Mayo (Tidak Pedas)',
      'Extra Mayo + Pedas',
      'Saus Dipisah',
    ],
  },
  {
    id: 'okonomiyaki',
    code: '02 / 08',
    name: 'OKONOMIYAKI',
    origin: 'JEPANG',
    category: 'jepang',
    categories: ['jepang', 'moza', 'sharing'],
    subtitle: 'SAVORY OSAKA PANCAKE',
    tastingNote: 'Tebal, padat, wangi panggang, makin nikmat dengan mozzarella lumer.',
    description:
      'Martabak gurih khas Jepang dengan irisan kol segar & adonan spesial, tersedia varian Original dan Okonomiyaki Mozarella yang lumer maksimal dengan saus tomat, mayonnaise, dan pedas.',
    filling: 'Irisan kol segar, telur & adonan panggang tebal (tersedia varian Original & Okonomiyaki Mozarella).',
    sauce: 'Saus Tomat, Mayonnaise creamy, Saus Pedas + taburan Katsuobushi & lelehan Mozarella.',
    image: '/images/okonomiyaki.jpg',
    prepMinutes: 10,
    isBestSeller: true,
    variants: [
      { id: 'okono-ori', label: 'Original', price: 20000 },
      { id: 'okono-moza', label: 'Okonomiyaki Mozarella', price: 30000, tag: 'Best Seller' },
    ],
    flavorProfile: { gurih: 5, lumer: 5, pedas: 3, renyah: 3, manis: 3 },
    ingredients: [
      { label: 'Kol Segar', x: '10%', y: '16%', delay: 0 },
      { label: 'Mozarella Lumer', x: '74%', y: '14%', delay: 0.2 },
      { label: 'Tomat • Mayo • Pedas', x: '74%', y: '68%', delay: 0.4 },
      { label: 'Katsuobushi', x: '12%', y: '78%', delay: 0.6 },
    ],
    defaultNoteOptions: [
      'Saus Lengkap (Tomat + Mayo + Pedas)',
      'Tomat + Mayo (Tidak Pedas)',
      'Extra Mayo',
      'Saus Dipisah',
    ],
  },
  {
    id: 'topokki',
    code: '03 / 08',
    name: 'TOPOKKI',
    origin: 'KOREA',
    category: 'korea',
    categories: ['korea', 'moza'],
    subtitle: 'SEOUL SPICY RICE CAKE',
    tastingNote: 'Kenyal, pedas-manis gochujang pekat, ekstra odeng & keju molor.',
    description:
      'Tteok kenyal dimasak dalam saus gochujang kental khas street food Seoul. Pilih tambahan odeng lembut hingga lelehan mozzarella di atasnya biar makin nagih.',
    filling: 'Tteok (kue beras Korea) kenyal, opsi Extra Odeng (fish cake lembut) & taburan keju Mozzarella.',
    sauce: 'Kuah Gochujang merah pekat pedas-manis gurih khas Seoul, taburan wijen sangrai & daun bawang.',
    image: '/images/topokki.jpg',
    prepMinutes: 8,
    isBestSeller: true,
    variants: [
      { id: 'topo-ori', label: 'Original', price: 10000 },
      { id: 'topo-odeng', label: 'Extra Odeng', price: 15000, tag: 'Populer' },
      { id: 'topo-moza', label: 'Extra Odeng + Moza', price: 25000, tag: 'Komplit' },
    ],
    flavorProfile: { gurih: 4, lumer: 4, pedas: 5, renyah: 1, manis: 3 },
    ingredients: [
      { label: 'Saus Gochujang', x: '8%', y: '16%', delay: 0 },
      { label: 'Odeng Korea', x: '78%', y: '18%', delay: 0.2 },
      { label: 'Mozzarella', x: '80%', y: '72%', delay: 0.4 },
      { label: 'Wijen Sangrai', x: '10%', y: '76%', delay: 0.6 },
    ],
    defaultNoteOptions: ['Pedas Sedang', 'Pedas Nampol', 'Saus Banyak'],
  },
  {
    id: 'corndog',
    code: '04 / 08',
    name: 'CORNDOG',
    origin: 'KOREA',
    category: 'moza',
    categories: ['korea', 'moza'],
    subtitle: 'CRISPY MOZZARELLA PULL',
    tastingNote: 'Krispi di luar, tarikan keju mozzarella panjang di setiap gigitan.',
    description:
      'Street snack favorit dari Korea dengan balutan tepung roti keemasan renyah. Tersedia isi Full Mozzarella atau kombinasi Sosis + Mozzarella yang disiram saus tomat, mayonnaise, dan pedas.',
    filling: 'Full Mozzarella padat molor atau duet Sosis + Mozzarella berbalut crust tepung roti renyah.',
    sauce: 'Saus Tomat, Mayonnaise creamy, dan Saus Pedas (bisa request tidak pedas atau saus dipisah).',
    image: '/images/corndog.jpg',
    prepMinutes: 6,
    isBestSeller: true,
    variants: [
      { id: 'corn-full', label: 'Full Moza', price: 10000, tag: '10K Aja!' },
      { id: 'corn-sosis', label: 'Sosis Moza', price: 15000, tag: 'Favorit' },
    ],
    flavorProfile: { gurih: 4, lumer: 5, pedas: 3, renyah: 5, manis: 2 },
    ingredients: [
      { label: 'Mozzarella Molor', x: '8%', y: '16%', delay: 0 },
      { label: 'Sosis Premium', x: '78%', y: '16%', delay: 0.2 },
      { label: 'Tomat • Mayo • Pedas', x: '74%', y: '70%', delay: 0.4 },
      { label: 'Crust Renyah', x: '12%', y: '78%', delay: 0.6 },
    ],
    defaultNoteOptions: [
      'Saus Lengkap (Tomat + Mayo + Pedas)',
      'Tomat + Mayo (Tidak Pedas)',
      'Extra Pedas + Mayo',
      'Saus Dipisah',
    ],
  },
  {
    id: 'mac-n-cheese',
    code: '05 / 08',
    name: 'MAC N CHEESE',
    origin: 'COMFORT',
    category: 'moza',
    categories: ['moza'],
    subtitle: 'CREAMY MELTED BOWL',
    tastingNote: 'Super creamy, keju gurih melimpah, nyaman disantap selagi hangat.',
    description:
      'Makaroni lembut berbalut saus keju creamy racikan sendiri. Upgrade ke varian Moza untuk lapisan keju mozzarella panggang yang gurih dan molor maksimal.',
    filling: 'Makaroni al dente hangat dalam saus keju cheddar creamy (varian Moza ditambah lapisan Mozzarella).',
    sauce: 'Saus keju susu super creamy, taburan parsley wangi & lelehan keju torch keemasan.',
    image: '/images/mac-n-cheese.jpg',
    prepMinutes: 7,
    variants: [
      { id: 'mac-ori', label: 'Original', price: 10000 },
      { id: 'mac-moza', label: 'Mozarella', price: 20000, tag: 'Extra Lumer' },
    ],
    flavorProfile: { gurih: 5, lumer: 5, pedas: 1, renyah: 2, manis: 2 },
    ingredients: [
      { label: 'Saus Keju Creamy', x: '8%', y: '16%', delay: 0 },
      { label: 'Mozzarella Torch', x: '76%', y: '18%', delay: 0.2 },
      { label: 'Parsley', x: '82%', y: '72%', delay: 0.4 },
      { label: 'Makaroni Al Dente', x: '10%', y: '78%', delay: 0.6 },
    ],
    defaultNoteOptions: ['Original Creamy', 'Tambah Chili Flakes', 'Extra Keju'],
  },
  {
    id: 'bungeoppang',
    code: '06 / 08',
    name: 'BUNGEOPPANG',
    origin: 'KOREA',
    category: 'manis',
    categories: ['korea', 'manis'],
    subtitle: 'SWEET KOREAN FISH PASTRY',
    tastingNote: 'Wangi mentega hangat, kulit renyah tipis, isian manis lembut.',
    description:
      'Kue ikan ikonik dari pasar malam Korea! Dipanggang hangat dalam cetakan khusus, disajikan 2 pcs per porsi dengan pilihan rasa Coklat, Keju, atau Redbean.',
    filling: '2 pcs kue ikan hangat berkulit renyah dengan pilihan varian rasa: Coklat, Keju, atau Redbean.',
    sauce: 'Tanpa saus — nikmat langsung dari kulit renyah hangat dan isian Coklat / Keju / Redbean lumer.',
    image: '/images/bungeoppang.jpg',
    prepMinutes: 8,
    variants: [{ id: 'bung-2pcs', label: '2 Pcs Kue Ikan', price: 15000, tag: 'Isi 2 Pcs' }],
    fillingOptions: ['Coklat', 'Keju', 'Redbean', 'Mix 2 Rasa'],
    flavorProfile: { gurih: 2, lumer: 4, pedas: 1, renyah: 4, manis: 5 },
    ingredients: [
      { label: 'Rasa Coklat', x: '10%', y: '16%', delay: 0 },
      { label: 'Rasa Keju', x: '78%', y: '18%', delay: 0.2 },
      { label: 'Rasa Redbean', x: '76%', y: '72%', delay: 0.4 },
      { label: 'Kulit Renyah', x: '10%', y: '78%', delay: 0.6 },
    ],
    defaultNoteOptions: ['Isi Coklat', 'Isi Keju', 'Isi Redbean', 'Mix Coklat & Keju'],
  },
  {
    id: 'dimsum',
    code: '07 / 08',
    name: 'DIMSUM',
    origin: 'DIMSUM',
    category: 'dimsum',
    categories: ['dimsum', 'sharing'],
    subtitle: 'STEAMED PREMIUM DIMSUM (4 PCS)',
    tastingNote: 'Lembut, padat daging, dikukus hangat dalam klakat bambu — makin nikmat pakai Chilli Oil!',
    description:
      'Dimsum kukus hangat isi 4 pcs per porsi dengan pilihan Siomay Ayam, Siomay Kulit Tahu, Siomay Nori, Siomay Seafood, Hisitkau, atau Dimsum Mix.',
    filling: 'Pilihan varian: Siomay Ayam, Kulit Tahu, Nori, Siomay Seafood, Hisitkau, atau Dimsum Mix (4 pcs).',
    sauce: 'Saus Sambal Dimsum, Mayonnaise, Saus Tomat, atau upgrade Extra Chilli Oil pedas gurih (+2K).',
    image: '/images/dimsum.jpg',
    prepMinutes: 8,
    isBestSeller: true,
    variants: [
      { id: 'dim-mix', label: 'Dimsum Mix (4 Pcs)', price: 20000, tag: 'Favorit' },
      { id: 'dim-hisikatsu', label: 'Dimsum 4 Pcs Hisikatsu', price: 20000 },
      { id: 'dim-kulit-tahu', label: 'Dimsum 4 Pcs Siomay Ayam Kulit Tahu', price: 20000 },
      { id: 'dim-ayam', label: 'Dimsum 4 Pcs Siomay Ayam', price: 20000 },
      { id: 'dim-nori', label: 'Dimsum 4 Pcs Siomay Ayam Nori', price: 20000 },
      { id: 'dim-seafood', label: 'Dimsum 4 Pcs Siomay Seafood', price: 20000 },
    ],
    fillingOptions: ['Dimsum Mix', 'Siomay Ayam', 'Kulit Tahu', 'Siomay Nori', 'Siomay Seafood', 'Hisitkau'],
    flavorProfile: { gurih: 5, lumer: 3, pedas: 3, renyah: 2, manis: 2 },
    ingredients: [
      { label: 'Siomay Ayam & Seafood', x: '8%', y: '16%', delay: 0 },
      { label: 'Kulit Tahu & Nori', x: '74%', y: '16%', delay: 0.2 },
      { label: 'Chilli Oil Pedas', x: '76%', y: '72%', delay: 0.4 },
      { label: 'Kukus Hangat 4 Pcs', x: '8%', y: '78%', delay: 0.6 },
    ],
    defaultNoteOptions: [
      'Saus Dimsum + Chilli Oil',
      'Saus Tomat + Mayo + Pedas',
      'Saus Dipisah',
      'Extra Chilli Oil (+2K)',
    ],
  },
  {
    id: 'sosis-bakar',
    code: '08 / 08',
    name: 'SOSIS BAKAR',
    origin: 'COMFORT',
    category: 'jepang',
    categories: ['sharing'],
    subtitle: 'JUMBO SMOKY GRILLED SAUSAGE',
    tastingNote: 'Wangi bakaran smoky, juicy menggigit, disiram saus tomat, mayo & pedas melimpah.',
    description:
      'Sosis bakar ukuran jumbo yang dibakar dadakan dengan sayatan khas agar bumbu meresap sempurna, disajikan hangat dengan saus tomat, mayonnaise, dan pedas.',
    filling: 'Sosis daging jumbo juicy dibakar dadakan dengan olesan bumbu gurih manis.',
    sauce: 'Saus Tomat, Mayonnaise creamy, dan Saus Pedas (bisa request tidak pedas atau extra pedas).',
    image: '/images/sosis-bakar.jpg',
    prepMinutes: 6,
    variants: [
      { id: 'sosis-jumbo', label: 'Sosis Bakar Jumbo', price: 15000, tag: 'Juicy' },
    ],
    flavorProfile: { gurih: 5, lumer: 2, pedas: 3, renyah: 3, manis: 3 },
    ingredients: [
      { label: 'Sosis Jumbo Juicy', x: '8%', y: '16%', delay: 0 },
      { label: 'Aroma Bakaran', x: '76%', y: '16%', delay: 0.2 },
      { label: 'Tomat • Mayo • Pedas', x: '74%', y: '72%', delay: 0.4 },
      { label: 'Dimasak Dadakan', x: '10%', y: '78%', delay: 0.6 },
    ],
    defaultNoteOptions: [
      'Saus Lengkap (Tomat + Mayo + Pedas)',
      'Tomat + Mayo (Tidak Pedas)',
      'Extra Pedas',
      'Saus Dipisah',
    ],
  },
];

export const COMBO_PACKAGES: ComboPackage[] = [
  {
    id: 'combo-duo-jepang',
    name: 'DUO JEPANG BOX',
    badge: 'PALING LARIS',
    tagline: 'Takoyaki Isi 10 + Okonomiyaki Original',
    itemsSummary: ['1× Takoyaki Isi 10', '1× Okonomiyaki Original'],
    originalPrice: 40000,
    price: 35000,
    image: '/images/takoyaki.jpg',
    prepMinutes: 12,
    includedItems: [
      { menuId: 'takoyaki', variantId: 'tako-10', qty: 1 },
      { menuId: 'okonomiyaki', variantId: 'okono-ori', qty: 1 },
    ],
  },
  {
    id: 'combo-moza-feast',
    name: 'MOZA LOVER FEAST',
    badge: 'SERBA LUMER',
    tagline: 'Corndog Full Moza + Mac n Cheese Moza + Topokki Odeng Moza',
    itemsSummary: ['1× Corndog Full Moza', '1× Mac n Cheese Moza', '1× Topokki Extra Odeng + Moza'],
    originalPrice: 55000,
    price: 48000,
    image: '/images/mac-n-cheese.jpg',
    prepMinutes: 15,
    includedItems: [
      { menuId: 'corndog', variantId: 'corn-full', qty: 1 },
      { menuId: 'mac-n-cheese', variantId: 'mac-moza', qty: 1 },
      { menuId: 'topokki', variantId: 'topo-moza', qty: 1 },
    ],
  },
  {
    id: 'combo-kstreet',
    name: 'K-STREET NIGHT',
    badge: 'PAKET BERDUA',
    tagline: 'Topokki Extra Odeng + Corndog Sosis Moza + Bungeoppang 2 Pcs',
    itemsSummary: ['1× Topokki Extra Odeng', '1× Corndog Sosis Moza', '1× Bungeoppang 2 Pcs'],
    originalPrice: 45000,
    price: 39000,
    image: '/images/topokki.jpg',
    prepMinutes: 12,
    includedItems: [
      { menuId: 'topokki', variantId: 'topo-odeng', qty: 1 },
      { menuId: 'corndog', variantId: 'corn-sosis', qty: 1 },
      { menuId: 'bungeoppang', variantId: 'bung-2pcs', qty: 1 },
    ],
  },
  {
    id: 'combo-nongkrong',
    name: 'NONGKRONG RAME BOX',
    badge: 'HEMAT 11K',
    tagline: 'Takoyaki Isi 15 + Okonomiyaki Moza + Topokki Ori + Corndog Sosis Moza',
    itemsSummary: [
      '1× Takoyaki Isi 15',
      '1× Okonomiyaki Mozarella',
      '1× Topokki Original',
      '1× Corndog Sosis Moza',
    ],
    originalPrice: 80000,
    price: 69000,
    image: '/images/okonomiyaki.jpg',
    prepMinutes: 18,
    includedItems: [
      { menuId: 'takoyaki', variantId: 'tako-15', qty: 1 },
      { menuId: 'okonomiyaki', variantId: 'okono-moza', qty: 1 },
      { menuId: 'topokki', variantId: 'topo-ori', qty: 1 },
      { menuId: 'corndog', variantId: 'corn-sosis', qty: 1 },
    ],
  },
];

export const GALLERY_SLIDES: GallerySlide[] = [
  {
    id: 'gal-1',
    title: 'PANAS DARI PAN',
    subtitle: 'Made to Order',
    caption: 'Setiap bola takoyaki & okonomiyaki dimasak dadakan saat kamu pesan, bukan stok dingin.',
    image: '/images/kitchen-banner.jpg',
  },
  {
    id: 'gal-2',
    title: 'MOZZARELLA MOLOR',
    subtitle: 'Signature Cheese Pull',
    caption: 'Potongan mozzarella padat di Corndog, Okonomiyaki, Topokki & Mac n Cheese yang lumer maksimal.',
    image: '/images/cheese-pull.jpg',
  },
  {
    id: 'gal-3',
    title: 'TAKOYAKI KHAS OSAKA',
    subtitle: 'Isi 6 / 10 / 15',
    caption: 'Disiram saus racikan gurih-manis dan katsuobushi yang langsung menari terkena uap panas.',
    image: '/images/takoyaki.jpg',
  },
  {
    id: 'gal-4',
    title: 'DIMSUM KUKUS HANGAT',
    subtitle: 'Ayam • Kulit Tahu • Seafood',
    caption: 'Dimsum padat isi 4 pcs dikukus hangat dalam klakat bambu, makin mantap dicocol Chilli Oil pedas gurih.',
    image: '/images/dimsum.jpg',
  },
  {
    id: 'gal-5',
    title: 'MANISNYA BUNGEOPPANG',
    subtitle: 'Coklat • Keju • Redbean',
    caption: '2 pcs kue ikan hangat berkulit renyah dengan pilihan isian Coklat, Keju, atau Redbean lumer.',
    image: '/images/bungeoppang.jpg',
  },
];

export const SAUCE_HIGHLIGHTS: SauceHighlight[] = [
  {
    number: '01',
    title: 'SAUS TAKOYAKI',
    subtitle: 'UMAMI • LEGIT',
    description: 'Racikan kental gurih-manis khas Jepang yang bikin tiap gigitan takoyaki & okonomiyaki nempel di lidah.',
    tag: 'Signature',
    image: '/images/takoyaki.jpg',
    tilt: -2.5,
  },
  {
    number: '02',
    title: 'MOZZARELLA TARIK',
    subtitle: 'LUMER • MOLOR',
    description: 'Keju mozzarella asli yang meleleh panas di dalam Corndog, di atas Okonomiyaki, Mac n Cheese & Topokki.',
    tag: 'Best Seller',
    image: '/images/cheese-pull.jpg',
    tilt: 2,
  },
  {
    number: '03',
    title: 'GOCHUJANG SEOUL',
    subtitle: 'PEDAS • PEKAT',
    description: 'Saus cabai fermentasi Korea yang pedasnya hangat, manisnya pas, meresap sampai ke dalam tteok & odeng.',
    tag: 'Pedas Nagih',
    image: '/images/topokki.jpg',
    tilt: -1.8,
  },
  {
    number: '04',
    title: 'TOMAT, MAYO & PEDAS',
    subtitle: 'KLASIK • PAS DI LIDAH',
    description: 'Kombinasi saus tomat segar, mayonnaise creamy, dan saus pedas yang bisa di-request sesuai selera.',
    tag: 'Favorit',
    image: '/images/corndog.jpg',
    tilt: 2.4,
  },
  {
    number: '05',
    title: 'KATSUOBUSHI',
    subtitle: 'SMOKY • AROMATIK',
    description: 'Serutan cakalang tipis yang langsung menari di atas takoyaki dan okonomiyaki yang baru diangkat.',
    tag: 'Autentik',
    image: '/images/okonomiyaki.jpg',
    tilt: -2,
  },
  {
    number: '06',
    title: 'ISIAN BUNGEOPPANG',
    subtitle: 'COKLAT • KEJU • REDBEAN',
    description: 'Isian hangat lumer pilihan Coklat, Keju, atau Redbean di dalam kulit renyah Bungeoppang.',
    tag: 'Sweet Treat',
    image: '/images/bungeoppang.jpg',
    tilt: 1.8,
  },
  {
    number: '07',
    title: 'CHILLI OIL DIMSUM',
    subtitle: 'AROMATIK • PEDAS GURIH',
    description: 'Minyak cabai aromatik pelengkap wajib Dimsum Siomay Ayam, Kulit Tahu & Seafood (+2K).',
    tag: 'Wajib Coba',
    image: '/images/dimsum.jpg',
    tilt: -2.2,
  },
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatK(amount: number): string {
  return `${amount / 1000}K`;
}
