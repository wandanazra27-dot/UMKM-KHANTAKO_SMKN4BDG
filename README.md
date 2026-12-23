# KHANTAKO — Japanese & Korean Street Food Interactive Landing Page

Website landing page interaktif untuk **UMKM KHANTAKO** (*Japanese & Korean Street Food* — Kabupaten Bandung & Festival Citylink, Jawa Barat), dikembangkan dengan pendekatan **Vibe Coding** untuk kompetisi **VIBEIT 2026 — Informatics Expo UII**.

---

## Latar Belakang & Pemecahan Masalah UMKM

UMKM kuliner kaki lima seperti **Khantako** menghadapi beberapa kendala operasional harian yang langsung diselesaikan melalui fitur-fitur interaktif di website ini:

| Permasalahan Nyata UMKM | Solusi Interaktif di Website KHANTAKO |
| :--- | :--- |
| **Antrean lama & salah catat pesanan di WhatsApp** (pilihan varian porsi, rasa, dan saus sering tertukar) | **Rakit Nampan Visual + Struk Kertas Live** + **Checkout WhatsApp Terstruktur** dengan pilihan **Cabang**, **Metode Bayar (QRIS/Tunai/Transfer)**, **Kode Antrean Digital (`#KTK-xxx`)**, dan **Riwayat Pesanan (Pesan Lagi 1-Klik)**. |
| **Pembeli bingung memilih menu/varian sesuai selera & budget** | **Meja Mutar Interaktif 3-Tahap** (*Scroll-Driven Zoom + Panah Penunjuk Presisi*), **Buku Menu Hardcover 3D (Tarik & Geser Halaman Real-Time)**, **Pencarian Menu Instan**, dan **Smart Craving Finder ("Bingung Pilih?")**. |
| **Pelajar/mahasiswa ribet hitung patungan saat nongkrong** | **4 Kartu Paket Bundling Hemat** (kolase foto semua isi paket + nominal hemat s/d Rp 11.000 + hitungan per orang) & **Kalkulator Split Bill (1–5 orang)** langsung di Struk Live. |
| **Admin WA kewalahan menjawab pertanyaan berulang & arah lokasi cabang** | **Peta Google Maps Interaktif 3 Cabang Jawa Barat** (Gading Tutuka, Festival Citylink Jl. Peta 241, Podomoro) + **Accordion FAQ Interaktif** (Halal, QRIS, Request Saus, Pesanan Acara). |
| **Kurangnya bukti sosial & daya tarik visual digital** | **Shoppable Customer Moments Gallery** (1-klik pesan menu di foto + link Reels `@khantako_takoyaki`) & **Paralaks Rating 4.8★ GoFood → Aliran Ulasan Otomatis** dengan tombol verifikasi langsung ke GoFood & Google Maps. |

---

## Daftar 8 Menu Asli UMKM Khantako

1. **Takoyaki** — Isi 6 (15K) • Isi 10 (20K) • Isi 15 (25K) | *Rasa: Tako (Gurita), Keju, Beef, Crabstick, Mix*
2. **Okonomiyaki** — Original (20K) • Okonomiyaki Mozarella (30K)
3. **Topokki** — Original (10K) • Extra Odeng (15K) • Extra Odeng + Moza (25K)
4. **Corndog** — Full Moza (10K) • Sosis Moza (15K)
5. **Mac n Cheese** — Original (10K) • Mozarella (20K)
6. **Bungeoppang** — 2 Pcs Kue Ikan (15K) | *Rasa: Coklat, Keju, Redbean, Mix*
7. **Dimsum (4 Pcs)** — Dimsum Mix (20K) • Siomay Kulit Tahu (20K) • Siomay Seafood (25K) | *Varian: Siomay Ayam, Kulit Tahu, Nori, Seafood, Hisitkau + opsi Chilli Oil*
8. **Sosis Bakar Jumbo** — 15K | *Saus Tomat, Mayonnaise & Pedas*

---

## Implementasi Pendekatan Vibe Coding

Pengembangan website ini memanfaatkan alur **Vibe Coding** secara iteratif dan terarah:

1. **Riset Identitas & Data UMKM Nyata**: Palet warna (*Kuning Mustard, Hitam Charcoal, Merah Gochujang, Krem Linen*) diadaptasi dari papan menu asli Khantako; dilengkapi logo resmi Khantako, 8 menu + harga asli, kontak WhatsApp (`0878-2105-3997`), Instagram (`@khantako_takoyaki`), dan 3 lokasi cabang Jawa Barat.
2. **Iterasi Desain & Interaksi Berbasis AI**:
   - Membangun *Hero Ilustrasi Yatai Paralaks 3D* yang bereaksi pada gerakan kursor.
   - Merancang transisi *Sticky Scroll Parallax* pada **Meja Mutar 8 Piring** hingga presisi tanpa tabrakan teks (*viewport-unit positioning* + panah penunjuk).
   - Membangun **Buku Menu Hardcover 3D** dengan fisika *live pointer drag* (kertas melengkung mengikuti kursor + bayangan realistis).
   - Mengoptimasi *bundle splitting* (`vite.config.ts`) serta memperbaiki bug `position: sticky` akibat `overflow-x: hidden` → `overflow-x: clip`.
3. **Verifikasi & Polishing**: Diuji pada viewport desktop maupun mobile (390px) dengan `tsc -b && vite build` hingga 0 error dan 0 warning.

---

## Tech Stack

- **React 19 + TypeScript + Vite 8**
- **Tailwind CSS v4**
- **Framer Motion** (*scroll-linked parallax, 3D book page-flip physics, spring micro-interactions*)
- **Lucide React**

---

## Menjalankan Proyek Secara Lokal

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
npm run preview
```
