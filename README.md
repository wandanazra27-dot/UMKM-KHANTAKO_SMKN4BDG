# KHANTAKO — Japanese & Korean Street Food Interactive Landing Page

Website landing page interaktif untuk **UMKM KHANTAKO** (*Japanese & Korean Street Food* — Bandung & Kabupaten Bandung, Jawa Barat), dikembangkan dengan pendekatan **Vibe Coding** untuk kompetisi **VIBEIT 2026 — Informatics Expo UII**.

---

## Latar Belakang & Pemecahan Masalah UMKM

UMKM kuliner kaki lima seperti **KHANTAKO** memiliki 7 menu (19 varian) yang bebas mix isian & saus, 5 cabang Bandung, serta pengalaman di **20+ event besar sejak 2018**. Kendala operasional harian yang ditemui di lapangan langsung diselesaikan lewat fitur-fitur interaktif di website ini:

| Permasalahan Nyata UMKM | Solusi Interaktif di Website KHANTAKO |
| :--- | :--- |
| **Antrean lama & salah catat pesanan di WhatsApp** (pilihan varian porsi, isian, dan saus sering tertukar) | **Rakit Nampan Visual Interaktif + Struk Kertas Live** (mulai bersih dari `0`, animasi *Fly-to-Nampan*) + **Checkout WhatsApp Terstruktur** dengan pilihan **Cabang**, **Metode Bayar (QRIS/Tunai/Transfer)**, **Kode Antrean Digital (`#KTK-xxx`)**, dan **Riwayat Pesanan**. |
| **Pembeli baru bingung memilih menu/varian sesuai selera & budget** | **Meja Bundar Interaktif 7 Menu** (*Auto-Zoom halus di Laptop/iPad Landscape & Scroll Manual di HP*), **Buku Panduan Rasa 3D** (*drag & flip halaman real-time* untuk bahan halal, saus, & mix favorit), **Pencarian Menu Instan**, dan **AI "Bingung Pilih?"** (rekomendasi rasa & budget). |
| **Pelajar/mahasiswa ribet hitung patungan saat nongkrong** | **4 Kartu Paket Bundling Hemat** (kolase foto isi paket + hemat s/d Rp 11.000 + hitungan per orang) & **Kalkulator Split Bill Otomatis (1–5 orang)** langsung di Struk Live. |
| **Potensi omzet event belum terekspos & panitia bingung cara booking** | **Jejak 20+ Event Resmi (2018–2026)** lengkap dengan **20 poster asli** (Kurasi Bank Indonesia KKJB, Sabuga ITB, Summarecon Mall, TSM, Braga Citywalk, 23 Paskal, Ciwalk, BIP, Istana Plaza, dll) + **Kalkulator Pesan Box Acara & Sewa Booth Live** dengan fitur **Preview WA** sebelum kirim. |
| **Admin WA kewalahan menjawab pertanyaan berulang & arah 5 cabang** | **Peta Google Maps Interaktif 5 Cabang Resmi Bandung** (Gading Tutuka, Gading Junti Asri, Miko Mall, Podomoro, Festival Citylink — status buka real-time WIB) + **Accordion FAQ** + **Chatbot "Asisten Khantako"** (FAQ hybrid & alih otomatis ke WhatsApp Admin). |

---

## Alur 11 Section Landing Page

1. **Beranda** — Hero ilustrasi Yatai + 7 menu unggulan & akses cepat.
2. **Meja Bundar 7 Menu** — Eksplorasi bahan, saus, profil rasa, & harga asli lapak.
3. **Panduan Rasa 3D** — Buku 3D interaktif tentang bahan halal, panduan saus, & mix favorit.
4. **Rakit Nampan** — Racik isian, saus, & topping secara visual dengan struk live & patungan otomatis.
5. **Paket Bundling Hemat** — 4 pilihan paket hemat s/d 14% dengan 1-klik masuk nampan (*Fly-to-Nampan*).
6. **Alur Pemesanan** — Simulasi visual interaktif untuk datang langsung ke booth maupun pre-order WA.
7. **Jejak 20+ Event Resmi (2018–2026)** — Dokumentasi 20 poster event besar + Lightbox & galeri penuh.
8. **Pesan Box Acara & Sewa Booth Live** — Pemilihan menu box fleksibel & form booking booth + Preview WA.
9. **Momen Seru Khantako** — Galeri foto nyata suasana booth, masak dadakan, & pelanggan.
10. **Lokasi 5 Cabang Resmi** — Peta interaktif, alamat, jam operasional WIB, & navigasi Google Maps.
11. **FAQ + Asisten Khantako** — Pertanyaan umum & asisten chat interaktif terhubung ke WhatsApp.

---

## Daftar 7 Menu Asli UMKM KHANTAKO (19 Varian)

1. **Takoyaki** — Isi 6 (15K) • Isi 10 (20K) • Isi 15 (25K) | *Isian: Tako (Gurita), Keju, Beef, Crabstick, Mix*
2. **Okonomiyaki** — Original (20K) • Okonomiyaki Mozarella (30K)
3. **Topokki** — Original (10K) • Extra Odeng (15K) • Extra Odeng + Moza (25K)
4. **Corndog** — Full Moza (10K) • Sosis Moza (15K)
5. **Mac n Cheese** — Original (10K) • Mozarella (20K)
6. **Bungeoppang** — 2 Pcs Kue Ikan (15K) | *Isian: Coklat, Keju, Redbean, Mix*
7. **Dimsum (4 Pcs)** — Dimsum Mix, Hisikatsu, Siomay Ayam Kulit Tahu, Siomay Ayam, Siomay Ayam Nori, Siomay Seafood (20K) + opsi Extra Chilli Oil (+2K)

---

## Implementasi Pendekatan Vibe Coding

Pengembangan website ini memanfaatkan alur **Vibe Coding** secara iteratif dan terarah:

1. **Riset Identitas & Data UMKM Nyata**: Palet warna (*Kuning Mustard, Hitam Charcoal, Merah Gochujang, Krem Linen*) diadaptasi dari identitas asli KHANTAKO; dilengkapi logo resmi, 7 menu + 19 varian asli, 20 poster event resmi (2018–2026), WhatsApp pusat (`0878-2105-3997`), Instagram (`@khantako_takoyaki`), dan 5 lokasi cabang Bandung.
2. **Iterasi Desain, Animasi & UX Multi-Perangkat**:
   - Skala responsif terpisah untuk **HP (`< 640px`)**, **iPad (`640–1023px`)**, dan **iPad Landscape / Laptop (`≥ 1024px`)**.
   - Transisi antar-section yang bervariasi dengan ikon modern & efek GPU-accelerated (`transform`/`opacity`) agar tetap mulus 60fps.
   - Semua alur transaksi dimulai bersih dari `0` (Nampan `0`, Rakit Box kosong, Box Acara `0`) untuk pengalaman nyata saat pengunjung pertama kali membuka website.
3. **Verifikasi & Polishing**: Diuji pada viewport desktop maupun mobile (`390×844`) dengan `tsc -b && vite build` dan `oxlint` hingga **0 error**.

---

## Tech Stack

- **React 19 + TypeScript + Vite 8**
- **Tailwind CSS v4**
- **Framer Motion** (*scroll-linked parallax, 3D book page-flip physics, Fly-to-Nampan, spring micro-interactions*)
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
