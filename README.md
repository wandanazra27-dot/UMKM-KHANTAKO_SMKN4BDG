# KHANTAKO — Modul Lokasi & Cabang + Footer

Repository terpisah ini khusus memuat 2 section bagian bawah landing page **KHANTAKO** (`LocationsSection` dan `Footer`) dengan struktur modular agar mudah di-copy/di-import ke repository utama tim.

## Tech Stack (Selaras dengan Repo Utama)

- **TypeScript** (`.ts` / `.tsx`)
- **React 19** + **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Framer Motion** (transisi tab `layoutId`, `AnimatePresence`, dan entrance halus)
- **Lucide React** (ikon UI modern)

## Color Palette Resmi (100% Dipatuhi)

Seluruh warna didefinisikan di blok `@theme` pada [`src/index.css`](src/index.css):

- Deep Charcoal Ink: `#161412` (`charcoal-ink`)
- Soft Charcoal: `#241F1B` (`soft-charcoal`)
- Warm Mustard Gold: `#EAA221` (`mustard-gold`)
- Bright Amber: `#F7BE38` (`bright-amber`)
- Spicy Gochujang Red: `#C92A2A` (`gochujang-red`)
- Deep Crimson: `#9E1B1F` (`deep-crimson`)
- Warm Linen Parchment: `#E9DEC9` (`linen-parchment`)
- Soft Cream: `#F6EFE2` (`soft-cream`)
- Crisp Paper White: `#FFFDF9` (`paper-white`)
- Espresso Leather: `#4A2218` (`espresso-leather`)
- Fresh Emerald: `#059669` (`fresh-emerald`)

## Struktur Modular

```text
src/
├── data/
│   ├── branches.ts          # Data cabang (nama, status, alamat, jam buka, WA, link & embed Maps)
│   └── site.ts              # Data brand, navigasi, kontak, & sosmed footer
├── components/
│   ├── BrandMarks.tsx       # Mark KHANTAKO, aksen api, dan ikon brand Instagram/TikTok
│   ├── LocationsSection.tsx # Section Lokasi & Cabang Interaktif (id="lokasi")
│   └── Footer.tsx           # Section Footer (id="footer")
├── index.css                # Token Tailwind CSS v4 @theme + helper glass/ambient
├── App.tsx                  # Preview berurutan: LocationsSection di atas, Footer di bawah
└── main.tsx
```

## Cara Menjalankan Preview Lokal

```bash
npm install
npm run dev
```

## Cara Integrasi ke Repository Utama Tim

1. Copy folder/file berikut ke `src/` repository utama:
   - `src/data/branches.ts`
   - `src/data/site.ts`
   - `src/components/BrandMarks.tsx`
   - `src/components/LocationsSection.tsx`
   - `src/components/Footer.tsx`
2. Gabungkan token `@theme` dan helper class (`.kh-ambient-lokasi`, `.kh-glass-charcoal`, `.kh-map-tone`) dari `src/index.css` ke `src/index.css` repo utama.
3. Pastikan Google Fonts `Barlow Condensed`, `Plus Jakarta Sans`, dan `Noto Serif JP` sudah dimuat di `index.html` (atau sesuaikan `--font-display`, `--font-sans`, `--font-jp` dengan font repo utama).
4. Import dan render di bagian bawah halaman utama:

```tsx
import LocationsSection from './components/LocationsSection';
import Footer from './components/Footer';

// ...di bagian bawah landing page:
<LocationsSection id="lokasi" />
<Footer id="footer" />
```

## Catatan Data Cabang

Data cabang di `src/data/branches.ts` menggunakan contoh realistis area Kota Bandung (selaras dengan label **BANDUNG, JAWA BARAT** pada hero). Silakan perbarui alamat final, nomor WhatsApp, jam buka, serta link/embed Google Maps sebelum rilis produksi.
