import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, MessageCircle } from 'lucide-react';
import {
  FAQ_INSTAGRAM_HANDLE,
  FAQ_INSTAGRAM_URL,
  FAQ_WHATSAPP_PREFILL,
  faqItems,
  type FaqItem,
} from '../data/faq';
import { buildWhatsAppUrl } from '../data/branches';
import { InstagramGlyph } from './BrandMarks';

export interface FaqSectionProps {
  id?: string;
  items?: FaqItem[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}

const EASE_CURVE = [0.22, 1, 0.36, 1] as const;

export default function FaqSection({
  id = 'faq',
  items = faqItems,
  eyebrow = 'Informasi & Bantuan',
  title = 'PERTANYAAN UMUM (FAQ)',
  subtitle = 'Jawaban singkat seputar menu, cabang resmi, GoFood, Struk Digital, hingga jadwal event KHANTAKO.',
}: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const handleToggle = (itemId: string) => {
    setOpenId((prev) => (prev === itemId ? null : itemId));
  };

  const whatsappUrl = buildWhatsAppUrl(FAQ_WHATSAPP_PREFILL);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="relative overflow-hidden border-t border-espresso-leather bg-gradient-to-b from-[#17120E] via-[#211811] to-[#14100C] px-5 py-14 text-soft-cream sm:py-16 lg:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgb(234_162_33/0.10),transparent_70%)]"
      />
      <div className="relative z-10 mx-auto w-full max-w-[1140px]">
        <motion.header
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: EASE_CURVE }}
          className="mx-auto mb-8 max-w-[640px] text-center"
        >
          <div className="mb-3.5 inline-flex items-center gap-2 rounded-full border border-espresso-leather bg-soft-charcoal px-4 py-1.5 text-[0.7rem] font-bold tracking-[0.14em] text-linen-parchment uppercase sm:text-xs">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-mustard-gold"
            />
            <span>{eyebrow}</span>
          </div>

          <h2
            id={`${id}-heading`}
            className="font-display text-[2.2rem] leading-[1.02] font-extrabold tracking-[0.03em] text-soft-cream uppercase sm:text-[2.9rem] lg:text-[3.4rem]"
          >
            {title}
          </h2>

          {subtitle && (
            <p className="mx-auto mt-3 max-w-[540px] text-sm leading-relaxed text-linen-parchment sm:text-base">
              {subtitle}
            </p>
          )}
        </motion.header>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          {items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                  isOpen
                    ? 'border-[#EAA221]/50 bg-gradient-to-br from-[#EAA221]/[0.10] via-white/[0.04] to-white/[0.015] shadow-[0_12px_28px_rgb(22_20_18/0.55)]'
                    : 'border-white/10 bg-gradient-to-br from-white/[0.05] to-white/[0.015] shadow-[0_6px_18px_rgb(22_20_18/0.35)] hover:border-[#EAA221]/40'
                }`}
              >
                <button
                  type="button"
                  id={`faq-trigger-${item.id}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => handleToggle(item.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-bright-amber sm:px-6 sm:py-4.5"
                >
                  <span className="text-sm leading-snug font-bold text-soft-cream sm:text-base">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors duration-200 ${
                      isOpen
                        ? 'border-mustard-gold bg-mustard-gold text-charcoal-ink'
                        : 'border-espresso-leather bg-charcoal-ink text-mustard-gold'
                    }`}
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={2.4}
                    />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${item.id}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${item.id}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: EASE_CURVE }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-espresso-leather px-5 pt-3 pb-4 text-sm leading-relaxed text-linen-parchment sm:px-6 sm:text-[15px]">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="mt-7 flex flex-col items-center justify-between gap-4 rounded-2xl border border-espresso-leather bg-soft-charcoal px-5 py-4 sm:flex-row sm:px-6">
          <p className="text-sm font-bold text-soft-cream sm:text-base">
            Masih ada pertanyaan?
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-mustard-gold px-4 py-2 text-xs font-extrabold tracking-[0.06em] text-charcoal-ink uppercase shadow-[0_6px_18px_rgb(234_162_33/0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-bright-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber sm:text-sm"
            >
              <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={2.3} />
              <span>Chat WhatsApp Pusat</span>
            </a>

            <a
              href={FAQ_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-espresso-leather bg-charcoal-ink px-4 py-2 text-xs font-bold tracking-[0.04em] text-soft-cream transition-colors duration-200 hover:border-mustard-gold hover:text-bright-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber sm:text-sm"
            >
              <InstagramGlyph size={16} />
              <span>{FAQ_INSTAGRAM_HANDLE}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
