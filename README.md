# UMAMI × KHANTAKO — Interactive Landing Page UMKM

**UMAMI** adalah produk digital landing page interaktif karya **Tim lhomba? (SMKN 4 Bandung)** yang dirancang khusus untuk **UMKM KHANTAKO** (*Japanese & Korean Street Food* — Bandung & Garut, Jawa Barat). Website ini dikembangkan dengan pendekatan **Vibe Coding** berbasis kolaborasi manusia & AI secara menyeluruh (*end-to-end*) untuk kompetisi **VIBEIT 2026 — Informatics Expo UII**.

> **Live Website:** https://umkm-khantako-umami.vercel.app

---

## Apa Itu UMAMI?

Terinspirasi dari istilah kuliner Jepang untuk *rasa gurih autentik* (ciri khas Takoyaki & Okonomiyaki KHANTAKO), **UMAMI** merupakan singkatan dari 5 pilar utama produk digital ini:

- **U — UMKM Digital**: Etalase resmi modern untuk identitas, 7 menu asli (19 varian), dan 20+ jejak event nyata UMKM KHANTAKO.
- **M — Menu Interaktif**: Meja Bundar 7 Menu & Buku Panduan Rasa 3D agar pembeli langsung paham bahan halal, saus, & harga asli lapak.
- **A — Atur Nampan**: Rakit isian, saus, & topping secara visual dengan **Struk Nampan Mengambang** langsung di ikon tas Navbar, animasi *Fly-to-Nampan*, & split bill otomatis (1–5 orang).
- **M — Maps 5 Cabang**: Peta Google Maps interaktif, alamat, & status buka real-time WIB untuk 5 outlet resmi di Bandung & Garut.
- **I — Intelijen AI**: 2 asisten pintar bertenaga **Hybrid Google Gemini AI (`gemini-3.5-flash-lite`)** — **AI "Bingung Pilih?"** (rekomendasi menu sesuai mood, jumlah orang, budget, & alergi) dan **"Asisten Khantako"** (FAQ & layanan pelanggan terhubung ke WhatsApp).

---

## Latar Belakang & Pemecahan Masalah UMKM

UMKM kuliner kaki lima seperti **KHANTAKO** memiliki 7 menu (19 varian) yang bebas mix isian & saus, 5 cabang aktif di Bandung & Garut, serta rekam jejak di **20+ event besar sejak 2018**. Kendala operasional harian yang ditemui di lapangan langsung diselesaikan lewat fitur-fitur di **UMAMI**:

| Permasalahan Nyata UMKM | Solusi Interaktif di UMAMI × KHANTAKO |
| :--- | :--- |
| **Antrean lama & salah catat pesanan di WhatsApp** (pilihan varian porsi, isian, dan saus sering tertukar) | **Rakit Nampan Visual Interaktif** (mulai bersih dari `0`, animasi *Fly-to-Nampan*) + **Struk Nampan Mengambang** langsung di ikon tas Navbar + **Checkout WhatsApp Terstruktur** lengkap dengan pilihan **Cabang**, **Tanpa Pembayaran Online (bayar langsung di kasir atau diatur lewat WhatsApp)**, **Kode Pesanan (`#KTK-xxx`)**, dan **Riwayat Pesanan**. |
| **Pembeli baru bingung memilih menu/varian sesuai selera, jumlah orang, alergi, & budget** | **Meja Bundar Interaktif 7 Menu** (*Auto-Zoom halus di Laptop/iPad Landscape & Scroll Manual di HP*), **Buku Panduan Rasa 3D** (*drag & flip halaman real-time*), **Pencarian Menu Instan (`Ctrl+K`)**, dan **Hybrid Gemini AI "Bingung Pilih?"** yang memunculkan kartu foto + harga asli. |
| **Pelajar/mahasiswa ribet hitung patungan saat nongkrong** | **4 Kartu Paket Bundling Hemat** (kolase foto isi paket + hemat s/d Rp 11.000 + hitungan per orang) & **Kalkulator Split Bill Otomatis (1–5 orang)** langsung di Struk Mengambang maupun Checkout. |
| **Potensi omzet event belum terekspos & panitia bingung cara booking** | **Jejak 20+ Event Resmi (2018–2026)** lengkap dengan **20 poster asli** (Kurasi Bank Indonesia KKJB 2025, Sabuga ITB 2026, Summarecon Mall, TSM, Braga Citywalk, 23 Paskal, Ciwalk, BIP, Istana Plaza, Ciplaz Garut, dll) + **Kalkulator Pesan Box Acara & Sewa Booth Live** dengan **Preview WA** sebelum kirim. |
| **Admin WA kewalahan menjawab pertanyaan berulang & arah 5 cabang** | **Peta Google Maps Interaktif 5 Cabang Resmi Bandung & Garut** (Gading Tutuka, Gading Junti Asri, Miko Mall, Podomoro, Citymall Garut Lantai 1 — status buka real-time WIB + 2 tombol *Info Cabang / Peta Maps* di HP) + **Accordion FAQ** + **Chatbot Hybrid Gemini "Asisten Khantako"**. |

---

## Metodologi *Vibe Coding* & Pemanfaatan AI (*End-to-End*)

Pengembangan **UMAMI** tidak dilakukan dengan sekali *generate* otomatis (*one-shot*), melainkan menerapkan **Human-in-the-Loop Vibe Coding** — sebuah alur kerja di mana **Tim lhomba? berperan sebagai *Product Director*, peneliti UMKM, dan kurator kualitas**, sementara **AI dimanfaatkan secara strategis di tiga lapisan sekaligus: rekayasa kode, penguatan aset visual, dan kecerdasan buatan yang tertanam langsung di dalam produk live**.

### 1. Pembagian Peran: Manusia (*Tim lhomba?*) vs AI

| Tahap Pengembangan | Peran Tim lhomba? (*Human-Led*) | Peran AI (*Vibe Coding Accelerator*) |
| :--- | :--- | :--- |
| **Brainstorming & Diskusi Produk** | Mengajak AI berdiskusi dua arah (*thought partner*) untuk menguji ide: perumusan nama & akronim **UMAMI**, strategi mengganti rating tidak akurat menjadi **Jejak 20+ Event Resmi**, penyusunan urutan *storytelling* 11 section, hingga pertimbangan *trade-off* chatbot lokal vs Hybrid Gemini API. | Memberikan opsi alternatif, analisis kelebihan-kekurangan (*pros & cons*), audit celah UX/konsistensi, dan rekomendasi arsitektur sebelum keputusan final ditetapkan oleh tim. |
| **Riset & Kurasi Data UMKM** | Mengumpulkan data lapangan asli KHANTAKO: 7 menu (19 varian), harga asli lapak, 5 cabang aktif terbaru (termasuk penutupan FCL → ganti **Citymall Garut Lt. 1**), kontak WA pusat & IG, foto booth nyata, serta **20 poster event 2018–2026**. | Merapikan struktur data TypeScript (`menuData.ts`, `branches.ts`, `KHANTAKO_KNOWLEDGE_BASE`) agar konsisten di seluruh komponen dan bebas konflik data. |
| **Eksplorasi Referensi & Arah Desain** | Menentukan identitas *Japanese–Korean Street Food* (palet *Kuning Mustard, Hitam Charcoal, Merah Gochujang, Krem Linen*), nama produk **UMAMI**, urutan cerita 11 section, dan standar kejujuran konten (anti rating/menu fiktif). | Menerjemahkan arahan visual & *prompt* deskriptif tim menjadi komponen UI interaktif responsif dengan **React 19 + Tailwind CSS v4 + Framer Motion**. |
| **Aset Visual & Ilustrasi** | Menentukan komposisi suasana gerobak *Yatai* serta memilih foto dokumentasi booth nyata yang ingin dipertahankan keasliannya. | **Nano Banana (AI Image Generation & Enhancement)** membuat ilustrasi latar *Yatai Sunset* Osaka × Seoul dan melakukan *HD enhancement* foto dokumentasi asli booth tanpa mengubah momen nyatanya. |
| **Fitur AI di Dalam Produk** | Menetapkan batasan topik (*guardrail*), akurasi harga/alergi, dan memastikan foto menu wajib tampil saat rekomendasi muncul. | **Google Gemini API (`gemini-3.5-flash-lite`)** melalui Vercel Serverless (`/api/chat.ts`) menjadi otak percakapan natural dengan *Structured JSON* & *auto-fallback* lokal. |
| **Pengujian Multi-Perangkat & Revisi** | Menguji langsung di **HP (Android/iPhone), iPad, & Laptop** pada live Vercel, mengirim tangkapan layar celah UI/UX, dan memberi kritik langsung per bagian. | Mendiagnosis akar masalah teknis secara cepat, mengeksekusi refactoring terarah, dan memverifikasi **`tsc -b && vite build` + `oxlint` (0 error)** di setiap iterasi. |
| **Video Demo & Presentasi** | Menyusun alur cerita, arahan narasi, serta mengkurasi tampilan & ritme video akhir agar jujur sesuai kondisi nyata UMKM. | **Google Antigravity (*Agentic AI IDE*)** membantu merancang & merakit video demo dan presentasi (*video-as-code*) bersama tim. |

### 2. Tiga Pilar Pemanfaatan AI dalam Proyek Ini

1. **Google Antigravity (*Agentic AI IDE — Gemini*) sebagai *Brainstorming & Vibe Coding Partner***  
   AI tidak hanya dipakai sebagai "mesin ketik kode", melainkan diajak **brainstorming dua arah** sejak tahap konsep — mulai dari merumuskan nama 1 kata & akronim **UMAMI**, mendiskusikan urutan *storytelling* 11 section, menimbang strategi bukti kepercayaan pelanggan (ulasan vs dokumentasi **20+ Event Resmi**), hingga memilih arsitektur **Hybrid Gemini API** yang aman di Vercel. Dari hasil diskusi tersebut, tim mengarahkan AI lewat *prompting* iteratif berbasis referensi dan screenshot nyata untuk membangun interaksi kompleks yang butuh presisi fisika & tata letak:
   - **Meja Bundar 7 Menu** (rotasi 60fps: *Auto-Zoom halus* di Laptop/iPad Landscape & *Scroll Manual* responsif di HP).
   - **Buku Panduan Rasa 3D** (*live pointer-drag page curl* untuk bahan halal, panduan saus, mix favorit, & info 5 cabang).
   - **Rakit Nampan Multi-Box** (stage interaktif khusus untuk masing-masing 7 menu, termasuk klakat bambu Dimsum + 4 mangkok saus cocol responsif, animasi *Fly-to-Nampan*, dan **Struk Nampan Mengambang** langsung di ikon tas Navbar).
   - **9 Transisi Antar-Section** beranimasi halus tanpa celah garis subpixel.
   - **Kalkulator Pesan Box Acara & Sewa Booth Live** dengan **Preview WA** sebelum kirim.
   - **Produksi Video Demo & Presentasi**: Tidak hanya kode website, **video demo & presentasi UMAMI × KHANTAKO** juga dibuat dengan bantuan **AI Google Antigravity** (perancangan alur visual, *motion* presentasi, dan perakitan *video-as-code* bersama tim).

2. **Nano Banana (*AI Visual Generation & HD Enhancement*)**  
   Digunakan secara terukur untuk menciptakan ilustrasi hero *Yatai Sunset* khas Osaka × Seoul serta menajamkan kualitas foto dokumentasi asli gerai KHANTAKO agar tampil bersih, hangat, dan serasi di galeri **Momen Seru Khantako** tanpa memalsukan keaslian UMKM.

3. **Google Gemini API (`gemini-3.5-flash-lite`) Tertanam Langsung di Website**  
   AI tidak hanya berhenti sebagai alat bantu ngoding — **Gemini AI benar-benar hidup di dalam website UMAMI** untuk membantu pelanggan melalui arsitektur **Hybrid Serverless AI**:

```text
[Pengunjung di Browser (HP / iPad / Laptop)]
   │  "Yah itu mah cuma 4, aku orangnya ber-6 — budget 45rb, alergi seafood"
   ▼
[POST /api/chat.ts — Vercel Serverless Function]
   ├─ API Key tersimpan aman di Vercel Env (GEMINI_API_KEY, tidak bocor ke client/GitHub)
   ├─ Normalisasi riwayat percakapan (user-first alternating turns)
   ├─ Grounded System Prompt (7 Menu, 19 Varian, 5 Cabang, 4 Bundling, Alergi, Anti-Halusinasi)
   ├─ Memanggil Google Gemini API (gemini-3.5-flash-lite) + filter blok thought
   ├─ Memvalidasi Structured JSON Output ({ reply, recommendations[menuId, variantId], tip })
   ▼
[Frontend Hydrator (SmartPickModal & FaqChatbotWidget)]
   ├─ Mencocokkan menuId & variantId ke data resmi → Foto & Harga 100% akurat
   └─ Graceful Auto-Fallback ke Engine Lokal jika offline / kuota limit (0% error saat demo!)
```

### 3. Contoh Nyata Siklus Iterasi *Vibe Coding* (`Uji Nyata → Kritik → Refine`)
Setiap kali tim mengetes hasil deploy langsung di HP & laptop, temuan lapangan segera diselesaikan secara iteratif bersama AI:
- **Validasi Kejujuran Bisnis**: Menghapus menu fiktif (*Sosis Bakar*), menghapus angka rating palsu `4.8★` dan menggantinya dengan **20 poster event resmi (2018–2026)**, menghapus tab pop-up event fiktif di Lokasi, serta memperbarui cabang **Festival Citylink (tutup)** → **Citymall Garut Lantai 1** secara serentak di 12 file.
- **Debugging Produksi Nyata di Vercel & HP**: Memperbaiki sintaks Google Fonts CSS2 (`Bricolage Grotesque` & `Anton`) agar font konsisten di mobile/Vercel, mengatasi `iframe` Google Maps di HP dengan 2 tombol *Info Cabang / Peta Maps* + pemuatan *eager*, memperbaiki 4 mangkok saus Dimsum & bar `BOX: #1 ✓` agar tidak terpotong di layar sempit, memperbaiki *wrapping* teks modal 20 Event di iPhone, hingga mendiagnosis & memigrasikan model ke **`gemini-3.5-flash-lite`** via endpoint diagnostik `/api/chat?ping=1`.
- **Peningkatan UX dari Pengalaman Langsung**: Menambahkan **Struk Nampan Mengambang** langsung di ikon tas Navbar (`🛍️`) agar pengguna bisa mengecek/mengedit pesanan & menghitung patungan dari bagian mana pun tanpa harus bolak-balik mencari tombol Struk di bawah.

### 4. Kolaborasi Tim via GitHub
Anggota **Tim lhomba?** bekerja paralel pada branch masing-masing sebelum digabungkan ke `main` dan di-deploy otomatis ke Vercel:
- Pengembangan *Hero UMAMI, Meja Bundar, Buku 3D, Paket Bundling, Jejak 20+ Event, Hybrid Gemini AI (`/api/chat.ts`), Struk Mengambang, & integrasi menyeluruh*.
- Pengembangan *Rakit Nampan Visual Interaktif* (stage khusus per menu, drag-and-drop isian/saus/topping, ambient background) serta *transisi antar-section*.
- Pengembangan *Lokasi 5 Cabang Interaktif, Accordion FAQ, & Footer*.

---

## Alur 11 Section Landing Page

1. **Beranda (`KHANTAKO × UMAMI`)** — Hero ilustrasi Yatai dengan wordmark interaktif, watermark `UMAMI`, pita akronim UMAMI, & akses cepat 7 menu.
2. **Meja Bundar 7 Menu** — Eksplorasi bahan, saus, profil rasa, & harga asli lapak.
3. **Panduan Rasa 3D** — Buku 3D interaktif tentang bahan halal, panduan saus, mix favorit, & perbandingan harga lapak.
4. **Rakit Nampan** — Racik isian, saus, & topping untuk seluruh 7 menu dengan struk live & patungan otomatis.
5. **Paket Bundling Hemat** — 4 pilihan paket hemat s/d Rp 11.000 dengan 1-klik masuk nampan (*Fly-to-Nampan*).
6. **Alur Pemesanan** — Simulasi visual interaktif untuk datang langsung ke booth maupun pre-order WA.
7. **Jejak 20+ Event Resmi (2018–2026)** — Dokumentasi 20 poster event besar + Lightbox & galeri grid penuh.
8. **Pesan Box Acara & Sewa Booth Live** — Pemilihan menu box fleksibel & form booking booth + Preview WA.
9. **Momen Seru Khantako** — Galeri foto nyata suasana booth, masak dadakan, & pelanggan.
10. **Lokasi 5 Cabang Resmi** — Peta Google Maps interaktif, alamat, jam operasional WIB, & navigasi rute.
11. **FAQ + Asisten Khantako** — Pertanyaan umum & asisten chat Hybrid Gemini AI terhubung ke WhatsApp.

---

## Daftar 7 Menu Asli UMKM KHANTAKO (19 Varian)

1. **Takoyaki** — Isi 6 (15K) • Isi 10 (20K) • Isi 15 (25K) | *Isian: Tako (Gurita), Keju, Beef, Crabstick, Mix*
2. **Okonomiyaki** — Original (20K) • Okonomiyaki Mozarella (30K)
3. **Topokki** — Original (10K) • Extra Odeng (15K) • Extra Odeng + Moza (25K)
4. **Corndog** — Full Moza (10K) • Sosis Moza (15K)
5. **Mac n Cheese** — Original (10K) • Mozarella (20K)
6. **Bungeoppang** — 2 Pcs Kue Ikan (15K) | *Isian: Coklat, Keju, Redbean, Mix*
7. **Dimsum (4 Pcs)** — Dimsum Mix, Hisikatsu, Siomay Ayam Kulit Tahu, Siomay Ayam, Siomay Ayam Nori, Siomay Seafood (20K) + opsi Extra Chilli Oil (+2K)

## 5 Cabang Resmi KHANTAKO (Bandung & Garut)

1. **Gading Tutuka** — Jl. Gading Tutuka No.17, Cingcin, Soreang, Kab. Bandung *(GoFood tersedia)*
2. **Gading Junti Asri** — Jl. Komplek Gading Junti Asri Blok G1 No.4, Katapang, Kab. Bandung
3. **Miko Mall** — Jl. Kopo Raya No.599, Kopo, Kota Bandung
4. **Podomoro** — Area Podomoro, Bandung *(GoFood tersedia)*
5. **Citymall Garut (Lantai 1)** — Citimall Garut Lt. 1, Jl. Jenderal Sudirman No.31, Karangpawitan, Garut

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4
- **Animasi & Ikon**: Framer Motion (*scroll-linked parallax, 3D book page-flip physics, Fly-to-Nampan, spring micro-interactions*), Lucide React
- **AI & Backend Serverless**: Vercel Serverless Function ([`api/chat.ts`](./api/chat.ts)) + **Google Gemini API (`gemini-3.5-flash-lite`)** dengan *Structured JSON Output*, *Grounded Knowledge Base*, & *Graceful Local Fallback*
- **AI Development Tools**: Google Antigravity (*Agentic AI IDE* — kode website & produksi video demo/presentasi), Nano Banana (*Visual Enhancement*)
- **Deployment & CI**: Vercel (*Continuous Deployment terhubung ke branch `main` GitHub*)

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

Build produksi & verifikasi lint:

```bash
npm run build
npm run lint
```

### Konfigurasi Gemini API Key di Vercel

Chatbot **"Bingung Pilih?"** dan **"Asisten Khantako"** memakai mode **Hybrid Gemini AI** melalui [`api/chat.ts`](./api/chat.ts):

1. Ambil API Key gratis dari [Google AI Studio](https://aistudio.google.com/apikey).
2. Di **Vercel Dashboard → Settings → Environment Variables**, tambahkan:
   - `GEMINI_API_KEY` = API key Gemini kamu *(aman di server, tidak pernah terekspos ke browser/GitHub)*.
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite` *(opsional, default otomatis `gemini-3.5-flash-lite`)*.
3. Cek kesehatan integrasi lewat `/api/chat?ping=1` (harus mengembalikan `"ok": true`). Jika key belum diisi atau kuota habis, chatbot otomatis memakai engine lokal tanpa error.
