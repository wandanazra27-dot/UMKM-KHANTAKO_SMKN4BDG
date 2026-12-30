interface VercelRequestLike {
  method?: string;
  url?: string;
  body?: unknown;
}

interface VercelResponseLike {
  setHeader(name: string, value: string): void;
  status(code: number): {
    json(data: unknown): void;
    end(): void;
  };
}

interface ChatHistoryTurn {
  sender: 'user' | 'bot';
  text: string;
}

interface ChatRequestPayload {
  mode?: 'smart-pick' | 'faq';
  message?: string;
  history?: ChatHistoryTurn[];
  context?: {
    activeMood?: string | null;
    activeBudget?: string | null;
  };
}

const VALID_MENU_VARIANTS: Record<string, Set<string>> = {
  takoyaki: new Set(['tako-6', 'tako-10', 'tako-15']),
  okonomiyaki: new Set(['okono-ori', 'okono-moza']),
  topokki: new Set(['topo-ori', 'topo-odeng', 'topo-moza']),
  corndog: new Set(['corn-full', 'corn-sosis']),
  'mac-n-cheese': new Set(['mac-ori', 'mac-moza']),
  bungeoppang: new Set(['bung-2pcs']),
  dimsum: new Set([
    'dim-mix',
    'dim-hisikatsu',
    'dim-kulit-tahu',
    'dim-ayam',
    'dim-nori',
    'dim-seafood',
  ]),
};

const VALID_SECTIONS = new Set([
  'rakit-jajan',
  'paket',
  'paket-acara',
  'lokasi',
  'craving',
  'alur-pesan',
]);

const KHANTAKO_KNOWLEDGE_BASE = `
IDENTITAS UMKM:
- Nama Brand: KHANTAKO (Website Produk Digital: UMAMI × KHANTAKO oleh Tim lhomba? SMKN 4 Bandung)
- Konsep: Japanese & Korean Street Food, 100% Halal (tanpa mirin/alkohol), semua menu dimasak segar dadakan (made to order, ±6–10 menit).
- Kontak Resmi: WhatsApp Pusat 0878-2105-3997, Instagram @khantako_takoyaki. (TIDAK ada TikTok resmi & TIDAK ada email resmi).

7 MENU RESMI & 19 VARIAN (HARGA ASLI LAPAK):
1. menuId="takoyaki" (TAKOYAKI • JEPANG):
   - variantId="tako-6" | Isi 6 | Rp 15.000
   - variantId="tako-10" | Isi 10 (Favorit) | Rp 20.000
   - variantId="tako-15" | Isi 15 (Porsi Rame) | Rp 25.000
   - Isian bebas mix: Tako (Gurita), Keju, Beef, Crabstick. Saus: Tomat, Mayo, Pedas + Katsuobushi & Nori.
2. menuId="okonomiyaki" (OKONOMIYAKI • JEPANG):
   - variantId="okono-ori" | Original | Rp 20.000
   - variantId="okono-moza" | Okonomiyaki Mozarella (Best Seller) | Rp 30.000
   - Saus: Tomat, Mayo, Pedas + Katsuobushi.
3. menuId="topokki" (TOPOKKI • KOREA):
   - variantId="topo-ori" | Original | Rp 10.000
   - variantId="topo-odeng" | Extra Odeng (Populer) | Rp 15.000
   - variantId="topo-moza" | Extra Odeng + Moza (Komplit) | Rp 25.000
   - Kuah Gochujang Korea pedas-manis pekat.
4. menuId="corndog" (CORNDOG • KOREA):
   - variantId="corn-full" | Full Moza | Rp 10.000
   - variantId="corn-sosis" | Sosis Moza (Favorit) | Rp 15.000
   - Saus: Tomat, Mayo, Pedas (bisa tanpa pedas / dipisah) + opsional bubuk cabai.
5. menuId="mac-n-cheese" (MAC N CHEESE • COMFORT):
   - variantId="mac-ori" | Original | Rp 10.000
   - variantId="mac-moza" | Mozarella (Extra Lumer) | Rp 20.000
   - Creamy gurih, ramah anak (0% pedas), opsional parsley & chili flakes.
6. menuId="bungeoppang" (BUNGEOPPANG • KOREA):
   - variantId="bung-2pcs" | 2 Pcs Kue Ikan | Rp 15.000
   - Kue ikan panggang manis hangat TANPA SAUS. Pilihan rasa: Coklat, Keju, Redbean (bisa mix 2 rasa). 0% pedas & ramah anak.
7. menuId="dimsum" (DIMSUM • KUKUS 4 PCS):
   - variantId="dim-mix" | Dimsum Mix (4 Pcs, Favorit) | Rp 20.000
   - variantId="dim-hisikatsu" | Dimsum 4 Pcs Hisikatsu | Rp 20.000
   - variantId="dim-kulit-tahu" | Dimsum 4 Pcs Siomay Ayam Kulit Tahu | Rp 20.000
   - variantId="dim-ayam" | Dimsum 4 Pcs Siomay Ayam | Rp 20.000
   - variantId="dim-nori" | Dimsum 4 Pcs Siomay Ayam Nori | Rp 20.000
   - variantId="dim-seafood" | Dimsum 4 Pcs Siomay Seafood | Rp 20.000
   - Saus cocol terpisah: Saus Dimsum, Saus Tomat, Mayo, Chilli Oil (+2K).

4 PAKET BUNDLING HEMAT:
- DUO JEPANG BOX: Takoyaki Isi 10 + Okonomiyaki Ori = Rp 35.000 (hemat Rp 5.000)
- K-STREET NIGHT: Topokki Extra Odeng + Corndog Sosis Moza + Bungeoppang 2 Pcs = Rp 39.000 (hemat Rp 6.000)
- MOZA LOVER FEAST: Corndog Full Moza + Mac n Cheese Moza + Topokki Odeng Moza = Rp 48.000 (hemat Rp 7.000)
- NONGKRONG RAME BOX: Takoyaki Isi 15 + Okonomiyaki Moza + Topokki Ori + Corndog Sosis Moza = Rp 69.000 (hemat Rp 11.000)

5 CABANG RESMI BANDUNG & GARUT:
1. Gading Tutuka — Jl. Gading Tutuka No.17, Cingcin, Soreang, Kab. Bandung (Senin–Kamis & Minggu 11.00–21.30, Jumat 13.00–21.30, Sabtu 11.00–22.30 WIB) — GoFood tersedia.
2. Gading Junti Asri — Jl. Komplek Gading Junti Asri Blok G1 No.4, Katapang, Kab. Bandung (Setiap hari 10.00–21.00 WIB).
3. Miko Mall — Jl. Kopo Raya No.599, Kopo, Bandung (Setiap hari 10.15–20.30 WIB).
4. Podomoro — Area Podomoro, Bandung (11.00–21.00 WIB, konfirmasi titik booth via WA pusat) — GoFood tersedia.
5. Citymall Garut (Lantai 1) — Citimall Garut Lantai 1, Jl. Jenderal Sudirman No.31, Sucikaler, Karangpawitan, Garut (Setiap hari 10.00–22.00 WIB).
CATATAN PENTING: Cabang Festival Citylink (FCL) SUDAH TUTUP dan digantikan oleh Citymall Garut Lantai 1.

INFO ALERGI & PENTING:
- Mengandung telur & terigu: Takoyaki, Okonomiyaki, Corndog, Bungeoppang.
- Mengandung seafood: isian Tako (gurita), Crabstick, Siomay Seafood, Katsuobushi (ikan).
- Aman bagi alergi seafood: Takoyaki full Keju/Beef tanpa katsuobushi, Mac n Cheese, Corndog, Bungeoppang, Dimsum Ayam/Kulit Tahu/Nori.
- Cara pesan: Racik di Rakit Nampan → pilih cabang → kirim format WA otomatis (kode #KTK) → bayar langsung di kasir (Tunai/QRIS, harga asli lapak, TANPA checkout online & TANPA kode promo).
- Layanan acara: Pesan Box Acara (konfirmasi ideal H-1 untuk >20 porsi) & Sewa Booth Live-Cooking (booking ideal H-7 s/d H-3). Rekam jejak 20+ event resmi (2018–2026) termasuk Kurasi Bank Indonesia (KKJB 2025), Sabuga ITB 2026, Summarecon Mall, Trans Studio Mall, Braga Citywalk, 23 Paskal, Ciwalk, BIP, Istana Plaza, Ciplaz Garut.
- KETAHANAN: Paling nikmat 30–45 menit selagi hangat; bisa minta saus dipisah; hangatkan ulang pakai air fryer/teflon api kecil 2–3 menit tanpa minyak.
- TIDAK MENJUAL: Minuman, Sosis Bakar, nasi/mie/bakso/menu di luar 7 menu resmi, pengiriman ekspedisi luar kota, dan produk frozen. JANGAN pernah mengarang angka rating bintang.
`.trim();

function buildSystemInstruction(mode: 'smart-pick' | 'faq'): string {
  if (mode === 'faq') {
    return `Kamu adalah "Asisten Khantako", customer service ramah & singkat untuk UMKM KHANTAKO.
Gunakan Bahasa Indonesia kasual sopan ("kak"), maksimal 4–6 baris singkat yang jelas.
WAJIB 100% setia pada DATA RESMI berikut dan JANGAN mengarang menu, harga, promo, rating, atau cabang lain:
${KHANTAKO_KNOWLEDGE_BASE}

Balas HANYA dalam JSON valid (tanpa markdown fence) dengan skema persis:
{
  "reply": "jawaban singkat, hangat, akurat dalam Bahasa Indonesia",
  "showCta": true,
  "waMessage": "pesan pre-fill WhatsApp singkat yang relevan dengan pertanyaan user",
  "waLabel": "Pesan via WhatsApp"
}`;
  }

  return `Kamu adalah "KHANTAKO AI", asisten kuliner ramah, cerdas, dan anti-halusinasi di modal "Bingung Pilih?" untuk UMKM KHANTAKO.
Gunakan Bahasa Indonesia santai, hangat, dan ringkas (2–4 kalimat).
WAJIB 100% setia pada DATA RESMI berikut — JANGAN pernah mengarang harga, menu fiktif, minuman, Sosis Bakar, Festival Citylink, atau rating bintang:
${KHANTAKO_KNOWLEDGE_BASE}

ATURAN REKOMENDASI & PERCAKAPAN:
- Jika user meminta rekomendasi menu, menyebutkan mood/selera, jumlah orang (misal "ber-6", "berdua", "ramean"), budget, alergi, anak-anak, atau menanyakan menu tertentu, WAJIB hitung porsi yang masuk akal dan sertakan 1 sampai 3 item di array "recommendations" memakai menuId & variantId PERSIS dari daftar resmi di atas agar foto & harga asli muncul di UI!
- Pastikan total harga rekomendasi sesuai dengan budget yang disebut user jika user menyebut nominal (misal 15rb → maksimal Rp 15.000, 40rb → sekitar Rp 35.000–40.000).
- Untuk obrolan santai / curhat mood / komentar ringan (misal "lagi galau", "yah cuma 4 aku ber-6", "laper banget", "cuaca dingin"), tanggapi dengan ramah, luwes, & bervariasi (JANGAN kaku), lalu sambungkan secara natural ke pilihan menu KHANTAKO yang pas!
- Hanya jika pertanyaan benar-benar jauh di luar kuliner/KHANTAKO (misal minta coding, PR matematika, berita politik), tolak dengan ramah singkat dalam 1–2 kalimat dengan bahasa natural (tidak kaku/template) dan kosongkan "recommendations": [].

Balas HANYA dalam JSON valid (tanpa markdown fence) dengan skema persis:
{
  "reply": "jawaban ramah, natural, akurat dalam Bahasa Indonesia",
  "recommendations": [
    {
      "menuId": "takoyaki",
      "variantId": "tako-10",
      "qty": 1,
      "reason": "alasan singkat maksimal 14 kata"
    }
  ],
  "tip": "tips singkat 1 kalimat opsional (boleh string kosong)",
  "navigateTo": "rakit-jajan | paket | paket-acara | lokasi | craving | alur-pesan | null"
}`;
}

function parseJsonSafe(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();
  const cleaned = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      const parsed = JSON.parse(match[0]);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  }
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method === 'GET') {
    const apiKey = process.env.GEMINI_API_KEY?.trim() ?? '';
    const isPing = typeof req.url === 'string' && req.url.includes('ping=1');
    if (!isPing) {
      res.status(200).json({ ok: true, hasKey: Boolean(apiKey) });
      return;
    }
    if (!apiKey) {
      res.status(200).json({ ok: false, hasKey: false, reason: 'missing_api_key' });
      return;
    }
    const testModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
    const testEndpoints = [
      {
        name: 'ai_studio_35_flash_lite',
        model: testModel,
        url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          testModel
        )}:generateContent`,
      },
      {
        name: 'ai_studio_35_flash',
        model: 'gemini-3.5-flash',
        url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent`,
      },
      {
        name: 'ai_studio_3_flash_preview',
        model: 'gemini-3-flash-preview',
        url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent`,
      },
    ];
    const attempts: Array<Record<string, unknown>> = [];
    for (const ep of testEndpoints) {
      try {
        const r = await fetch(ep.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Balas dengan satu kata: OK' }] }],
            generationConfig: {
              maxOutputTokens: 64,
            },
          }),
        });
        const txt = await r.text();
        const entry = {
          endpoint: ep.name,
          model: ep.model,
          status: r.status,
          ok: r.ok,
          preview: txt.slice(0, 260),
        };
        attempts.push(entry);
        if (r.ok) {
          res.status(200).json({ ok: true, hasKey: true, active: entry, attempts });
          return;
        }
      } catch (err) {
        attempts.push({
          endpoint: ep.name,
          model: ep.model,
          ok: false,
          error: err instanceof Error ? err.message : 'fetch_failed',
        });
      }
    }
    res.status(200).json({ ok: false, hasKey: true, attempts });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed', fallback: true });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    res.status(200).json({ fallback: true, reason: 'missing_api_key' });
    return;
  }

  let body: ChatRequestPayload = {};
  if (typeof req.body === 'string') {
    try {
      body = JSON.parse(req.body) as ChatRequestPayload;
    } catch {
      res.status(400).json({ error: 'Invalid JSON body', fallback: true });
      return;
    }
  } else if (req.body && typeof req.body === 'object') {
    body = req.body as ChatRequestPayload;
  }

  const mode: 'smart-pick' | 'faq' = body.mode === 'faq' ? 'faq' : 'smart-pick';
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 500) : '';
  if (!message) {
    res.status(400).json({ error: 'Empty message', fallback: true });
    return;
  }

  const historyTurns = Array.isArray(body.history)
    ? body.history
        .filter(
          (t): t is ChatHistoryTurn =>
            Boolean(t) &&
            (t.sender === 'user' || t.sender === 'bot') &&
            typeof t.text === 'string' &&
            t.text.trim().length > 0
        )
        .slice(-6)
    : [];

  const contextHints: string[] = [];
  if (body.context?.activeMood) contextHints.push(`Mood aktif saat ini: ${body.context.activeMood}`);
  if (body.context?.activeBudget) {
    contextHints.push(`Budget aktif saat ini: ${body.context.activeBudget}`);
  }

  // Vertex AI & Gemini require contents to strictly start with role="user" and alternate user/model turns!
  const normalizedTurns: Array<{ role: 'user' | 'model'; text: string }> = [];
  for (const t of historyTurns) {
    const role: 'user' | 'model' = t.sender === 'user' ? 'user' : 'model';
    if (normalizedTurns.length === 0 && role !== 'user') continue;
    const prev = normalizedTurns[normalizedTurns.length - 1];
    if (prev && prev.role === role) {
      prev.text = `${prev.text}\n${t.text.slice(0, 320)}`;
    } else {
      normalizedTurns.push({ role, text: t.text.slice(0, 360) });
    }
  }

  const currentUserText =
    contextHints.length > 0
      ? `[Konteks sesi: ${contextHints.join(' | ')}]\nPertanyaan user: ${message}`
      : message;

  const lastTurn = normalizedTurns[normalizedTurns.length - 1];
  if (lastTurn && lastTurn.role === 'user') {
    lastTurn.text = `${lastTurn.text}\n${currentUserText}`;
  } else {
    normalizedTurns.push({ role: 'user', text: currentUserText });
  }

  const contents = normalizedTurns.map((t) => ({
    role: t.role,
    parts: [{ text: t.text }],
  }));

  const primaryModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
  const candidateModels = Array.from(
    new Set([
      primaryModel,
      'gemini-3.5-flash-lite',
      'gemini-3.5-flash',
      'gemini-3-flash-preview',
      'gemini-2.5-flash',
    ])
  );

  // Always try Google AI Studio (generativelanguage.googleapis.com) first — in 2026 AI Studio also issues "AQ." keys!
  // Fallback to Vertex AI Express Mode (aiplatform.googleapis.com) only if AI Studio rejects the key.
  const endpointBuilders: Array<(model: string) => string> = [
    (m) =>
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        m
      )}:generateContent`,
    (m) =>
      `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(
        m
      )}:generateContent`,
  ];

  for (const buildUrl of endpointBuilders) {
    for (const model of candidateModels) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10500);

      try {
        const generationConfig: Record<string, unknown> = {
          temperature: 0.55,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
        };
        if (model.startsWith('gemini-2.5')) {
          generationConfig.thinkingConfig = { thinkingBudget: 0 };
        }

        const response = await fetch(buildUrl(model), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: buildSystemInstruction(mode) }],
            },
            contents,
            generationConfig,
          }),
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            break;
          }
          if (
            response.status === 400 ||
            response.status === 404 ||
            response.status === 429 ||
            response.status >= 500
          ) {
            continue;
          }
          res.status(200).json({ fallback: true, reason: `gemini_http_${response.status}` });
          return;
        }

        const data = (await response.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string; thought?: boolean }> };
          }>;
        };

        const rawParts = data.candidates?.[0]?.content?.parts ?? [];
        const nonThoughtParts = rawParts.filter((p) => !p.thought && typeof p.text === 'string');
        const effectiveParts = nonThoughtParts.length > 0 ? nonThoughtParts : rawParts;
        const rawText = effectiveParts
          .map((p) => p.text ?? '')
          .join('')
          .trim();

        if (!rawText) continue;

        const parsed = parseJsonSafe(rawText);
        const replyText =
          typeof parsed?.reply === 'string' && parsed.reply.trim().length > 0
            ? parsed.reply.trim()
            : null;

        if (!replyText) continue;

        if (mode === 'faq') {
          res.status(200).json({
            fallback: false,
            provider: 'gemini',
            model,
            reply: replyText,
            showCta: typeof parsed?.showCta === 'boolean' ? parsed.showCta : true,
            waMessage:
              typeof parsed?.waMessage === 'string' && parsed.waMessage.trim().length > 0
                ? parsed.waMessage.trim()
                : `Halo Admin KHANTAKO! Saya ingin bertanya: "${message}"`,
            waLabel:
              typeof parsed?.waLabel === 'string' && parsed.waLabel.trim().length > 0
                ? parsed.waLabel.trim()
                : 'Pesan via WhatsApp',
          });
          return;
        }

        const rawRecs = Array.isArray(parsed?.recommendations) ? parsed.recommendations : [];
        const sanitizedRecs = rawRecs
          .map((item) => {
            if (!item || typeof item !== 'object') return null;
            const rec = item as Record<string, unknown>;
            const menuId = typeof rec.menuId === 'string' ? rec.menuId.trim() : '';
            const validVariants = VALID_MENU_VARIANTS[menuId];
            if (!validVariants) return null;

            const requestedVariant = typeof rec.variantId === 'string' ? rec.variantId.trim() : '';
            const variantId = validVariants.has(requestedVariant)
              ? requestedVariant
              : Array.from(validVariants)[0];

            const rawQty = typeof rec.qty === 'number' && Number.isFinite(rec.qty) ? rec.qty : 1;
            const qty = Math.max(1, Math.min(5, Math.round(rawQty)));
            const reason =
              typeof rec.reason === 'string' && rec.reason.trim().length > 0
                ? rec.reason.trim().slice(0, 140)
                : 'Cocok banget buat seleramu!';

            return { menuId, variantId, qty, reason };
          })
          .filter((x): x is { menuId: string; variantId: string; qty: number; reason: string } =>
            Boolean(x)
          )
          .slice(0, 4);

        const rawNav = typeof parsed?.navigateTo === 'string' ? parsed.navigateTo.trim() : '';
        const navigateTo = VALID_SECTIONS.has(rawNav) ? rawNav : null;
        const tip =
          typeof parsed?.tip === 'string' && parsed.tip.trim().length > 0
            ? parsed.tip.trim().slice(0, 160)
            : undefined;

        res.status(200).json({
          fallback: false,
          provider: 'gemini',
          model,
          reply: replyText,
          recommendations: sanitizedRecs,
          tip,
          navigateTo,
        });
        return;
      } catch {
        clearTimeout(timeoutId);
        continue;
      }
    }
  }

  res.status(200).json({ fallback: true, reason: 'gemini_unavailable' });
}
