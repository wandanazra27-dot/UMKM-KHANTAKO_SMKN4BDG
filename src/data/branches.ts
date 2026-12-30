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
 * - Citymall Garut: Lantai 1, Jl. Jenderal Sudirman No.31, Sucikaler, Karangpawitan, Garut.
 *   Jam operasional mall 10.00–22.00 WIB.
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
const GOFOOD_PODOMORO = 'https://gofood.link/a/yM9RJf5';

function mapsSearch(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Pin koordinat, tanpa kartu info bisnis. Kartu putih embed dipotong di UI. */
function mapsEmbed(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat},${lng}&z=16&hl=id&output=embed`;
}

function mapsEmbedQuery(query: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&hl=id&output=embed`;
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
  },
  {
    id: 'podomoro',
    shortName: 'Podomoro',
    name: 'KHANTAKO Podomoro',
    badge: 'Area Podomoro',
    status: 'Sesuai jadwal',
    isOpen: true,
    address: 'Podomoro, Kota Bandung, Jawa Barat',
    landmark: 'Konfirmasi titik booth & ketersediaan lewat WhatsApp pusat',
    hours: 'Mengikuti jam area Podomoro',
    hoursNote: 'Jumat–Sabtu: konfirmasi lewat WhatsApp pusat',
    whatsappPrefill:
      'Halo KHANTAKO! Saya ingin pesan / bertanya untuk cabang Podomoro.',
    mapsUrl: mapsSearch('Khantako Takoyaki Podomoro Bandung'),
    embedUrl: mapsEmbedQuery('Khantako Takoyaki Podomoro Bandung'),
    gofoodUrl: GOFOOD_PODOMORO,
  },
  {
    id: 'citymall-garut',
    shortName: 'Citymall Garut',
    name: 'KHANTAKO Citymall Garut',
    badge: 'Garut · Lt. 1',
    status: 'Sesuai jadwal',
    isOpen: true,
    address:
      'Lantai 1, Citimall (Citymall) Garut, Jl. Jenderal Sudirman No.31, Sucikaler, Karangpawitan, Kabupaten Garut, Jawa Barat 44182',
    landmark: 'Lantai 1 — mengikuti jam operasional mall',
    hours: 'Setiap hari, 10.00 – 22.00 WIB',
    whatsappPrefill:
      'Halo KHANTAKO! Saya ingin pesan / bertanya untuk cabang Citymall Garut Lantai 1.',
    mapsUrl: mapsSearch('Citimall Garut Jl. Jenderal Sudirman No.31 Garut'),
    embedUrl: mapsEmbedQuery('Citimall Garut Jl. Jenderal Sudirman No. 31 Garut'),
  },
];

export const BRANCH_SELECT_EVENT = 'khantako:select-branch';

export function buildWhatsAppUrl(prefill: string): string {
  const number = WHATSAPP_NUMBER.replace(/[^\d]/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(prefill)}`;
}
