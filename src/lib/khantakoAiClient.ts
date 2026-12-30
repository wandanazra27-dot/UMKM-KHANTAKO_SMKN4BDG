export interface AiHistoryTurn {
  sender: 'user' | 'bot';
  text: string;
}

export interface SmartPickAiRecommendation {
  menuId: string;
  variantId: string;
  qty: number;
  reason: string;
}

export interface SmartPickAiResponse {
  provider: 'gemini';
  model: string;
  reply: string;
  recommendations: SmartPickAiRecommendation[];
  tip?: string;
  navigateTo: string | null;
}

export interface FaqAiResponse {
  provider: 'gemini';
  model: string;
  reply: string;
  showCta: boolean;
  waMessage: string;
  waLabel: string;
}

const AI_CLIENT_TIMEOUT_MS = 14000;

export async function checkGeminiAvailability(): Promise<boolean> {
  try {
    const res = await fetch('/api/chat', { method: 'GET' });
    if (!res.ok) return false;
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) return false;
    const data = (await res.json()) as { ok?: boolean; hasKey?: boolean };
    return Boolean(data.ok && data.hasKey);
  } catch {
    return false;
  }
}

export async function fetchSmartPickGeminiReply(params: {
  message: string;
  history: AiHistoryTurn[];
  activeMood: string | null;
  activeBudget: string | null;
}): Promise<SmartPickAiResponse | null> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), AI_CLIENT_TIMEOUT_MS);

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        mode: 'smart-pick',
        message: params.message,
        history: params.history.slice(-6),
        context: {
          activeMood: params.activeMood,
          activeBudget: params.activeBudget,
        },
      }),
    });

    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) return null;

    const data = (await res.json()) as {
      fallback?: boolean;
      provider?: string;
      model?: string;
      reply?: string;
      recommendations?: SmartPickAiRecommendation[];
      tip?: string;
      navigateTo?: string | null;
    };

    if (data.fallback || !data.reply) return null;

    return {
      provider: 'gemini',
      model: data.model ?? 'gemini-2.5-flash',
      reply: data.reply,
      recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
      tip: data.tip,
      navigateTo: data.navigateTo ?? null,
    };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function fetchFaqGeminiReply(params: {
  message: string;
  history: AiHistoryTurn[];
}): Promise<FaqAiResponse | null> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), AI_CLIENT_TIMEOUT_MS);

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        mode: 'faq',
        message: params.message,
        history: params.history.slice(-6),
      }),
    });

    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) return null;

    const data = (await res.json()) as {
      fallback?: boolean;
      provider?: string;
      model?: string;
      reply?: string;
      showCta?: boolean;
      waMessage?: string;
      waLabel?: string;
    };

    if (data.fallback || !data.reply) return null;

    return {
      provider: 'gemini',
      model: data.model ?? 'gemini-2.5-flash',
      reply: data.reply,
      showCta: data.showCta ?? true,
      waMessage: data.waMessage ?? `Halo Admin KHANTAKO! Saya ingin bertanya: "${params.message}"`,
      waLabel: data.waLabel ?? 'Pesan via WhatsApp',
    };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
