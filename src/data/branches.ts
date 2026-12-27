/**
 * Daftar cabang KHANTAKO.
 * Nomor WhatsApp tidak disimpan per cabang — semua chat memakai nomor pusat
 * di siteConfig.ts. Pesan otomatis tetap berbeda lewat `whatsappPrefill`.
 *
 * Sumber alamat/jam yang dipakai (perlu dicek ulang tim sebelum produksi):
 * - Gading Tutuka: Jl. Gading Tutuka No.17. Jam mengikuti catatan menu 2026
 *   (Senin–Kamis & Minggu 11.00–21.30, Jumat 13.00–21.30, Sabtu 11.00–22.30).
 *   GoFood outlet ini: https://gofood.link/a/yM9AQis
 * - Gading Junti Asri: Jl. Komplek Gading Junti Asri Blok G1 No.4, Katapang.
 *   Jam publik ±10.00–21.00.
 * - Miko Mall: Jl. Kopo Raya No.599. Jam publik 10.15–20.30.
 * - Festival Citylink: Food Court Lantai 3, Jl. Peta No.241.
 *   Senin–Kamis & Sabtu–Minggu 11.00–20.30, Jumat 10.15–21.00.
 * - Podomoro: nama cabang diminta tim, tetapi unit pastinya belum muncul
 *   di daftar publik. Peta memakai pencarian nama; ganti mapsUrl, embedUrl,
 *   dan jam begitu titik resmi ada.
 * Nomor pusat 0878-2105-3997 tercantum pada listing Gading Tutuka dan
 * Gading Junti Asri. Nomor cabang lama yang berbeda sudah dihapus.
 */

import { WHATSAPP_NUMBER } from './siteConfig';

export interface Branch {
  id: string;
  type?: 'permanent' | 'event';
  isActive?: boolean;
  eventPeriod?: string;
  waDeliveryEnabled?: boolean;
  shortName: string;
  name: string;
  badge?: string;
  status: string;
  isOpen: boolean;
  address: string;
  landmark?: string;
  hours: string;
  hoursNote?: string;
  whatsappPrefill: string;
  mapsUrl: string;
  embedUrl: string;
  gofoodUrl?: string;
}

const GOFOOD_TUTUKA = 'https://gofood.link/a/yM9AQis';
const GOFOOD_MIKO_MALL = 'https://gofood.link/a/xRgtxcS';
const GOFOOD_PODOMORO = 'https://gofood.link/a/yM9RJf5';

function mapsSearch(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Pin koordinat, tanpa kartu info bisnis. Kartu putih embed dipotong di UI. */
function mapsEmbed(lat: number, lng: number): string {
  return `https://maps.google.com/maps?q=${lat},${lng}&z=16&hl=id&output=embed&iwloc=`;
}

function mapsEmbedQuery(query: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&hl=id&output=embed&iwloc=`;
}

export const branches: Branch[] = [
  {
    id: 'gading-tutuka',
    shortName: 'Gading Tutuka',
    name: 'KHANTAKO Gading Tutuka',
    status: 'Sesuai jadwal',
    isOpen: true,
    address:
      'Jl. Gading Tutuka No.17, Cingcin, Soreang, Kabupaten Bandung, Jawa Barat 40921',
    landmark: 'Sebelah SURGA – Surabi Gading Abah',
    hours: 'Senin–Kamis & Minggu, 11.00 – 21.30 WIB',
    hoursNote: 'Jumat 13.00 – 21.30 · Sabtu 11.00 – 22.30 WIB',
    whatsappPrefill:
      'Halo KHANTAKO! Saya ingin pesan / bertanya untuk cabang Gading Tutuka.',
    mapsUrl: mapsSearch('Khantako Takoyaki Jl. Gading Tutuka No.17 Soreang Bandung'),
    embedUrl: mapsEmbed(-7.024901, 107.542678),
    gofoodUrl: GOFOOD_TUTUKA,
  },
  {
    id: 'gading-junti-asri',
    shortName: 'Gading Junti Asri',
    name: 'KHANTAKO Gading Junti Asri',
    badge: 'Katapang',
    status: 'Sesuai jadwal',
    isOpen: true,
    address:
      'Jl. Komplek Gading Junti Asri Blok G1 No.4, Sangkanhurip, Katapang, Kabupaten Bandung, Jawa Barat 40921',
    landmark: 'Komplek Gading Junti Asri',
    hours: 'Setiap hari, 10.00 – 21.00 WIB',
    hoursNote: 'Jumat–Sabtu tetap 10.00 – 21.00 WIB',
    whatsappPrefill:
      'Halo KHANTAKO! Saya ingin pesan / bertanya untuk cabang Gading Junti Asri.',
    mapsUrl: mapsSearch('Khantako Takoyaki Gading Junti Asri Katapang Bandung'),
    embedUrl: mapsEmbed(-7.000667, 107.568202),
  },
  {
    id: 'miko-mall',
    shortName: 'Miko Mall',
    name: 'KHANTAKO Miko Mall',
    badge: 'Kopo',
    status: 'Sesuai jadwal',
    isOpen: true,
    address:
      'Miko Mall, Jl. Kopo Raya No.599, Cirangrang, Babakan Ciparay, Kota Bandung, Jawa Barat 40227',
    landmark: 'Mengikuti jam operasional mall',
    hours: 'Setiap hari, 10.15 – 20.30 WIB',
    whatsappPrefill:
      'Halo KHANTAKO! Saya ingin pesan / bertanya untuk cabang Miko Mall.',
    mapsUrl: mapsSearch('Miko Mall Jl. Kopo No.599 Bandung'),
    embedUrl: mapsEmbedQuery('Miko Mall Jl. Kopo No. 599 Bandung'),
    gofoodUrl: GOFOOD_MIKO_MALL,
  },
  {
    id: 'podomoro',
    shortName: 'Podomoro',
    name: 'KHANTAKO Podomoro',
    badge: 'Perlu titik unit',
    status: 'Konfirmasi jam',
    isOpen: true,
    address: 'Podomoro, Kota Bandung, Jawa Barat',
    landmark: 'Alamat unit belum terindeks publik — ganti setelah tim mengonfirmasi',
    hours: 'Mengikuti jam area Podomoro',
    hoursNote: 'Jumat–Sabtu: konfirmasi lewat WhatsApp pusat',
    whatsappPrefill:
      'Halo KHANTAKO! Saya ingin pesan / bertanya untuk cabang Podomoro.',
    mapsUrl: mapsSearch('Khantako Takoyaki Podomoro Bandung'),
    embedUrl: mapsEmbedQuery('Khantako Takoyaki Podomoro Bandung'),
    gofoodUrl: GOFOOD_PODOMORO,
  },
  {
    id: 'festival-citylink',
    shortName: 'Festival Citylink',
    name: 'KHANTAKO Festival Citylink',
    badge: 'Food Court',
    status: 'Sesuai jadwal',
    isOpen: true,
    address:
      'Food Court Lantai 3, Festival Citylink, Jl. Peta No.241, Suka Asih, Bojongloa Kaler, Kota Bandung',
    landmark: 'Jumat buka lebih awal dan tutup lebih malam',
    hours: 'Senin–Kamis, Sabtu & Minggu, 11.00 – 20.30 WIB',
    hoursNote: 'Jumat 10.15 – 21.00 WIB',
    whatsappPrefill:
      'Halo KHANTAKO! Saya ingin pesan / bertanya untuk cabang Festival Citylink.',
    mapsUrl: mapsSearch('Festival Citylink Jl. Peta No.241 Bandung'),
    embedUrl: mapsEmbedQuery('Festival Citylink Bandung'),
  },
  {
    id: 'event-bandung-kuliner-fest',
    type: 'event',
    isActive: true,
    eventPeriod: '10–12 Jan 2027',
    shortName: 'Bandung Kuliner Fest',
    name: 'KHANTAKO @ Bandung Kuliner Fest',
    badge: 'Pop-Up Event',
    status: 'Event aktif',
    isOpen: true,
    address:
      'Area Tenant Kuliner Booth B-12, Lapangan Gasibu / Gedung Sate, Bandung, Jawa Barat',
    landmark: 'Booth pop-up spesial menu signature & paket hemat',
    hours: 'Jumat–Minggu, 10.00 – 21.00 WIB',
    whatsappPrefill:
      'Halo KHANTAKO! Saya ingin bertanya mengenai booth/event KHANTAKO @ Bandung Kuliner Fest (10–12 Jan 2027).',
    mapsUrl: mapsSearch('Lapangan Gasibu Bandung'),
    embedUrl: mapsEmbedQuery('Lapangan Gasibu Bandung'),
  },
];

export const BRANCH_SELECT_EVENT = 'khantako:select-branch';

export function buildWhatsAppUrl(prefill: string): string {
  const number = WHATSAPP_NUMBER.replace(/[^\d]/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(prefill)}`;
}
