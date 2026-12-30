# UMAMI × KHANTAKO — Interactive Landing Page UMKM

**UMAMI** adalah produk digital landing page interaktif karya **Tim lhomba? (SMKN 4 Bandung)** yang dirancang khusus untuk **UMKM KHANTAKO** (*Japanese & Korean Street Food* — Bandung & Garut, Jawa Barat), dikembangkan dengan pendekatan **Vibe Coding** untuk kompetisi **VIBEIT 2026 — Informatics Expo UII**.

> **Live Website:** https://umkm-khantako-umami.vercel.app

---

## Apa Itu UMAMI?

Terinspirasi dari istilah kuliner Jepang untuk *rasa gurih autentik* (ciri khas Takoyaki & Okonomiyaki KHANTAKO), **UMAMI** merupakan singkatan dari 5 pilar utama website ini:

- **U — UMKM Digital**: Etalase resmi modern untuk identitas, 7 menu asli (19 varian), dan 20+ jejak event UMKM KHANTAKO.
- **M — Menu Interaktif**: Meja Bundar 7 Menu & Buku Panduan Rasa 3D agar pembeli langsung paham bahan halal, saus, & harga lapak.
- **A — Atur Nampan**: Rakit isian, saus, & topping secara visual dengan struk live, animasi *Fly-to-Nampan*, & split bill otomatis (1–5 orang).
- **M — Maps 5 Cabang**: Peta Google Maps interaktif, alamat, & status buka real-time WIB untuk 5 outlet resmi Bandung & Garut.
- **I — Intelijen AI**: 2 asisten pintar Hybrid **Gemini AI** — **AI "Bingung Pilih?"** (rekomendasi menu sesuai mood, budget & alergi) dan **"Asisten Khantako"** (FAQ & CS otomatis terhubung ke WhatsApp).

---

## Latar Belakang & Pemecahan Masalah UMKM

UMKM kuliner kaki lima seperti **KHANTAKO** memiliki 7 menu (19 varian) yang bebas mix isian & saus, 5 cabang Bandung & Garut, serta pengalaman di **20+ event besar sejak 2018**. Kendala operasional harian yang ditemui di lapangan langsung diselesaikan lewat fitur-fitur di **UMAMI**:

| Permasalahan Nyata UMKM | Solusi Interaktif di UMAMI × KHANTAKO |
| :--- | :--- |
| **Antrean lama & salah catat pesanan di WhatsApp** (pilihan varian porsi, isian, dan saus sering tertukar) | **Rakit Nampan Visual Interaktif + Struk Kertas Live** (mulai bersih dari `0`, animasi *Fly-to-Nampan*) + **Checkout WhatsApp Terstruktur** dengan pilihan **Cabang**, **Metode Bayar (QRIS/Tunai/Transfer)**, **Kode Antrean Digital (`#KTK-xxx`)**, dan **Riwayat Pesanan**. |
| **Pembeli baru bingung memilih menu/varian sesuai selera & budget** | **Meja Bundar Interaktif 7 Menu** (*Auto-Zoom halus di Laptop/iPad Landscape & Scroll Manual di HP*), **Buku Panduan Rasa 3D** (*drag & flip halaman real-time* untuk bahan halal, saus, & mix favorit), **Pencarian Menu Instan**, dan **AI "Bingung Pilih?"**. |
| **Pelajar/mahasiswa ribet hitung patungan saat nongkrong** | **4 Kartu Paket Bundling Hemat** (kolase foto isi paket + hemat s/d Rp 11.000 + hitungan per orang) & **Kalkulator Split Bill Otomatis (1–5 orang)** langsung di Struk Live. |
| **Potensi omzet event belum terekspos & panitia bingung cara booking** | **Jejak 20+ Event Resmi (2018–2026)** lengkap dengan **20 poster asli** (Kurasi Bank Indonesia KKJB, Sabuga ITB, Summarecon Mall, TSM, Braga Citywalk, 23 Paskal, Ciwalk, BIP, Istana Plaza, dll) + **Kalkulator Pesan Box Acara & Sewa Booth Live** dengan **Preview WA** sebelum kirim. |
| **Admin WA kewalahan menjawab pertanyaan berulang & arah 5 cabang** | **Peta Google Maps Interaktif 5 Cabang Resmi Bandung & Garut** (Gading Tutuka, Gading Junti Asri, Miko Mall, Podomoro, Citymall Garut Lantai 1 — status buka real-time WIB) + **Accordion FAQ** + **Chatbot "Asisten Khantako"**. |

---

## Proses Pengembangan & Implementasi Vibe Coding

Pengembangan **UMAMI** tidak dilakukan dengan sekali *generate* otomatis, melainkan melalui proses kolaboratif di mana **ide, riset UMKM, arah desain, kurasi konten, dan validasi keputusan 100% dipegang oleh Tim lhomba?**, sementara AI berperan sebagai akselerator teknis (*Vibe Coding partner*).

### 1. Riset Dasar, Pengumpulan Referensi & Perumusan Ide (Human-Led)
- **Observasi Data Asli UMKM**: Tim mengumpulkan langsung data riil KHANTAKO — 7 menu & 19 varian resmi, harga asli lapak (Rp 10.000–Rp 30.000), jam buka & lokasi 5 cabang Bandung & Garut, kontak WhatsApp pusat (`0878-2105-3997`), Instagram (`@khantako_takoyaki`), foto dokumentasi booth nyata, hingga **20 poster event resmi dari 2018–2026**.
- **Eksplorasi Referensi Visual & Interaksi**: Tim meriset gaya visual *Japanese–Korean Street Food* (palet *Kuning Mustard, Hitam Charcoal, Merah Gochujang, Krem Linen*) dan referensi interaksi modern (*Meja Putar interaktif, Buku Panduan 3D, peracikan box visual, dan alur cerita landing page*).
- **Kurasi Jujur & Realistis**: Tim secara sadar menetapkan prinsip anti-konten fiktif — menghapus menu yang memang tidak dijual, tidak menampilkan angka rating mengada-ada (diganti dengan bukti nyata **20+ Event Resmi** termasuk kurasi Bank Indonesia & Sabuga ITB), menyatukan alur pemesanan ke **Rakit Nampan**, dan memastikan setiap transaksi selalu dimulai bersih dari `0`.

### 2. Peran & Pemanfaatan AI dalam Alur Vibe Coding
- **Google Antigravity (Agentic AI IDE — Gemini)**:
  - Digunakan untuk menerjemahkan konsep & arahan tim secara iteratif ke dalam arsitektur **React 19 + TypeScript + Tailwind CSS v4 + Framer Motion**.
  - Membangun interaksi kompleks yang membutuhkan presisi matematis & fisika animasi: **Meja Bundar 7 Menu** (rotasi GPU 60fps), **Buku Panduan 3D** (*live pointer-drag page curl*), **Rakit Nampan multi-box**, animasi **Fly-to-Nampan**, **9 transisi antar-section**, hingga logika **Kalkulator Box Acara & Sewa Booth Live + Preview WA**.
  - Membantu merancang 2 asisten interaktif berbasis aturan & kata kunci (*offline-ready*, respons instan, dengan batas topik jelas + alih ke WhatsApp): **AI "Bingung Pilih?"** dan **"Asisten Khantako"**.
- **AI Visual Enhancement (*Nano Banana*)**:
  - Dimanfaatkan untuk membuat ilustrasi latar *Yatai Sunset* di Beranda serta meningkatkan ketajaman foto dokumentasi booth asli UMKM KHANTAKO agar tampil HD dan rapi di galeri **Momen Seru Khantako** tanpa mengubah keaslian momennya.

### 3. Kolaborasi Tim via GitHub & Integrasi Modul
Anggota **Tim lhomba?** bekerja paralel pada branch masing-masing sebelum disatukan ke `main`:
- Pengembangan *Hero, Meja Bundar, Buku 3D, Bundling, Event Showcase, AI Assistants, & integrasi menyeluruh*.
- Pengembangan *Rakit Nampan Visual Interaktif* (stage khusus per menu, drag-and-drop isian/saus/topping, ambient background) serta *transisi antar-section*.
- Pengembangan *Lokasi 5 Cabang Interaktif, Accordion FAQ, & Footer*.

### 4. Pengujian Multi-Perangkat, Kritik Visual & Polishing Iteratif
Setiap iterasi langsung diuji oleh tim di **HP, iPad, dan Laptop** serta melalui live deployment **Vercel**:
- Menyesuaikan skala & perilaku khusus per perangkat (contoh: **Meja Bundar** memakai *Auto-Zoom halus* di Laptop/iPad Landscape dan *Scroll Manual* yang nyaman di HP; **Paket Bundling** memakai *center-snap* di HP agar fokus 1 kartu di tengah).
- Menemukan & memperbaiki isu teknis nyata saat uji langsung di HP & Vercel: perbaikan sintaks URL Google Fonts CSS2 agar font tampil identik di semua perangkat, perbaikan visibilitas iframe **Google Maps** di layar mobile, penyusunan ulang tab Buku 3D & langkah Rakit Nampan agar tidak terpotong di HP, penghapusan celah garis subpixel antar-section, serta verifikasi akhir **`tsc -b && vite build` dan `oxlint` dengan 0 error**.

---

## Alur 11 Section Landing Page

1. **Beranda (`KHANTAKO × UMAMI`)** — Hero ilustrasi Yatai dengan wordmark interaktif, watermark `UMAMI`, & akses cepat 7 menu.
2. **Meja Bundar 7 Menu** — Eksplorasi bahan, saus, profil rasa, & harga asli lapak.
3. **Panduan Rasa 3D** — Buku 3D interaktif tentang bahan halal, panduan saus, mix favorit, & perbandingan harga lapak.
4. **Rakit Nampan** — Racik isian, saus, & topping untuk seluruh 7 menu dengan struk live & patungan otomatis.
5. **Paket Bundling Hemat** — 4 pilihan paket hemat s/d 14% dengan 1-klik masuk nampan (*Fly-to-Nampan*).
6. **Alur Pemesanan** — Simulasi visual interaktif untuk datang langsung ke booth maupun pre-order WA.
7. **Jejak 20+ Event Resmi (2018–2026)** — Dokumentasi 20 poster event besar + Lightbox & galeri penuh.
8. **Pesan Box Acara & Sewa Booth Live** — Pemilihan menu box fleksibel & form booking booth + Preview WA.
9. **Momen Seru Khantako** — Galeri foto nyata suasana booth, masak dadakan, & pelanggan.
10. **Lokasi 5 Cabang Resmi** — Peta Google Maps interaktif, alamat, jam operasional WIB, & navigasi rute.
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

## Tech Stack

- **React 19 + TypeScript + Vite 8**
- **Tailwind CSS v4**
- **Framer Motion** (*scroll-linked parallax, 3D book page-flip physics, Fly-to-Nampan, spring micro-interactions*)
- **Lucide React**
- **Hybrid Gemini AI (`api/chat.ts`)** — Vercel Serverless Function memanggil **Google Gemini API** (`gemini-3.5-flash-lite`) dengan *Grounded Knowledge Base* KHANTAKO, *Structured JSON Output* (kartu foto & harga 100% terverifikasi), API Key aman di Environment Variable server, serta *Graceful Auto-Fallback* ke engine lokal jika offline/limit.
- **Vercel** (*Continuous Deployment terhubung ke branch `main` GitHub*)

---

## Tim Pengembang

Dikembangkan oleh **Tim lhomba? — SMKN 4 Bandung** untuk **VIBEIT 2026 — Informatics Expo UII**:
- `@wandanazra27-dot`
- `@starrynass`
- `@NaurahSalsabila`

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

### Konfigurasi Opsional Gemini API Key (Vercel)

Chatbot **"Bingung Pilih?"** dan **"Asisten Khantako"** mendukung mode **Hybrid Gemini AI** melalui endpoint serverless [`api/chat.ts`](./api/chat.ts):

1. Ambil API Key gratis dari [Google AI Studio](https://aistudio.google.com/apikey).
2. Di **Vercel Dashboard → Settings → Environment Variables**, tambahkan:
   - `GEMINI_API_KEY` = API key Gemini kamu (disimpan aman di server, tidak pernah terekspos ke browser/GitHub).
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite` *(opsional, default otomatis `gemini-3.5-flash-lite`)*.
3. Redeploy di Vercel. Jika key belum diisi atau kuota habis, chatbot otomatis memakai engine lokal tanpa error.
