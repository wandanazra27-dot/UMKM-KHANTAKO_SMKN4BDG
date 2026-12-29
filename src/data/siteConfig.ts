/**
 * Konfigurasi brand, navigasi, kontak pusat, dan tautan pesan online KHANTAKO.
 * Satu-satunya sumber kontak pusat — LocationsSection dan Footer wajib membaca file ini.
 *
 * Belum ada file logo SVG/PNG resmi di repo. Wordmark dirakit dari huruf + aksen api
 * di BrandMarks.tsx. Font aktif (jangan diganti sebelum aset tim masuk):
 * Barlow Condensed (display), Plus Jakarta Sans (isi), Noto Serif JP (kanji).
 *
 * KONFIRMASI SETELAH ASET ASLI MASUK:
 * - Ganti BrandMark jika ada logo SVG/PNG.
 * - Samakan email, Instagram, dan TikTok dengan akun resmi.
 * - Deep link GoFood di bawah ini terkonfirmasi untuk outlet Gading Tutuka
 *   (https://gofood.link/a/yM9AQis). GrabFood masih tautan pencarian merek.
 */

export interface BrandInfo {
  name: string;
  tagline: string;
  description: string;
  cityLabel: string;
  copyright: string;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface ContactInfo {
  address: string;
  hours: string;
  hoursNote: string;
  whatsappDisplay: string;
  whatsappNumber: string;
  whatsappHref: string;
  email: string;
  emailHref: string;
  gofoodUrl: string;
  grabfoodUrl: string;
}

export interface SocialLinkItem {
  id: 'instagram' | 'tiktok' | 'whatsapp';
  label: string;
  href: string;
}

export const WHATSAPP_DISPLAY = '0878-2105-3997';
export const WHATSAPP_NUMBER = '6287821053997';

export const brandInfo: BrandInfo = {
  name: 'KHANTAKO',
  tagline: 'Japanese & Korean Street Food',
  description:
    'Kedai Japanese & Korean street food hangat dari Bandung. Takoyaki, odeng, tteokbokki, dan aneka jajan segar yang dimasak langsung setiap pesanan.',
  cityLabel: 'Bandung, Jawa Barat',
  copyright: '© 2026 KHANTAKO. All rights reserved.',
};

export const footerNavLinks: NavLinkItem[] = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Menu Signature', href: '#signature' },
  { label: 'Panduan Rasa 3D', href: '#craving' },
  { label: 'Rakit Nampan', href: '#rakit-jajan' },
  { label: 'Paket Bundling', href: '#paket' },
  { label: 'Galeri', href: '#galeri' },
  { label: 'Alur Pemesanan', href: '#alur-pesan' },
  { label: 'Acara & Sewa Booth', href: '#paket-acara' },
  { label: 'Ulasan', href: '#ulasan' },
  { label: 'Lokasi', href: '#lokasi' },
  { label: 'FAQ', href: '#faq' },
];

const centralWhatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Halo KHANTAKO! Saya ingin bertanya seputar outlet atau pesanan.'
)}`;

export const footerContact: ContactInfo = {
  address: 'Bandung & sekitarnya · lima outlet',
  hours: 'Umumnya setiap hari, 10.00 – 22.00 WIB',
  hoursNote: 'Jumat & Sabtu beberapa cabang buka lebih malam. Jadwal pasti ada di kartu cabang.',
  whatsappDisplay: WHATSAPP_DISPLAY,
  whatsappNumber: WHATSAPP_NUMBER,
  whatsappHref: centralWhatsappHref,
  email: 'halo@khantako.id',
  emailHref: 'mailto:halo@khantako.id',
  gofoodUrl: 'https://gofood.link/a/yM9AQis',
  grabfoodUrl: 'https://food.grab.com/id/id/restaurants?search=Khantako%20Takoyaki',
};

export const footerSocials: SocialLinkItem[] = [
  {
    id: 'instagram',
    label: 'Instagram @khantako_takoyaki',
    href: 'https://www.instagram.com/khantako_takoyaki?cnvx=MXRqb3Y3c2IzMm02cA==',
  },
  {
    id: 'tiktok',
    label: 'TikTok KHANTAKO',
    href: 'https://tiktok.com',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp KHANTAKO',
    href: centralWhatsappHref,
  },
];
