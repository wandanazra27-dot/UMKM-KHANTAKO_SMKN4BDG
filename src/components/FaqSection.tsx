import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, ChevronDown } from 'lucide-react';
import {
  FAQ_INSTAGRAM_HANDLE,
  FAQ_INSTAGRAM_URL,
  faqItems,
  type FaqItem,
} from '../data/faq';
import { useCart } from '../context/CartContext';
import { InstagramGlyph } from './BrandMarks';
import { ScrollReveal } from './ScrollReveal';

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
  subtitle = 'Hal-hal praktis yang sering ditanyakan: ketahanan makanan, alergi bahan, jam ramai, hingga metode bayar di booth.',
}: FaqSectionProps) {
  const { setIsFaqChatOpen } = useCart();
  const [openId, setOpenId] = useState<string | null>(null);
  const [showAllFaq, setShowAllFaq] = useState(false);
  const visibleItems = showAllFaq ? items : items.slice(0, 4);

  const handleToggle = (itemId: string) => {
    setOpenId((prev) => (prev === itemId ? null : itemId));
  };

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="relative overflow-hidden bg-gradient-to-b from-[#16110D] via-[#211811] to-[#14100C] px-4 py-8 text-soft-cream sm:px-6 sm:py-12 xl:py-18"
    >
      {/* Feathered gold horizon shimmer instead of hard border-t */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-px bg-gradient-to-r from-transparent via-[#EAA221]/30 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-64 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgb(234_162_33/0.11),transparent_72%)]"
      />
      <div className="relative z-10 mx-auto w-full max-w-[1140px]">
        <motion.header
          initial={{ opacity: 0, y: 42, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 'some' }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mb-5 max-w-[640px] text-center sm:mb-8"
        >
          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-espresso-leather bg-soft-charcoal px-3 py-1 text-[9.5px] font-bold tracking-[0.14em] text-linen-parchment uppercase sm:mb-3.5 sm:gap-2 sm:px-4 sm:py-1.5 sm:text-xs">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-mustard-gold sm:h-2 sm:w-2"
            />
            <span>{eyebrow}</span>
          </div>

          <h2
            id={`${id}-heading`}
            className="font-display text-[21px] leading-[1.02] font-extrabold tracking-[0.03em] text-soft-cream uppercase sm:text-[2.2rem] md:text-[2.6rem] xl:text-[3.4rem]"
          >
            {title}
          </h2>

          {subtitle && (
            <p className="mx-auto mt-2 max-w-[540px] text-xs leading-relaxed text-linen-parchment sm:mt-3 sm:text-base">
              {subtitle}
            </p>
          )}
        </motion.header>

        <div className="grid grid-cols-1 items-start gap-2 sm:gap-3 lg:grid-cols-2">
          {visibleItems.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 40 + (idx % 2) * 10, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 'some' }}
                transition={{
                  duration: 0.68,
                  delay: Math.min(idx * 0.06, 0.24),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`overflow-hidden rounded-2xl border transition-all duration-200 ${isOpen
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
                  className="flex w-full cursor-pointer items-center justify-between gap-2.5 px-3.5 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-bright-amber sm:gap-4 sm:px-6 sm:py-4.5"
                >
                  <span className="text-[12px] leading-snug font-bold text-soft-cream sm:text-base">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-colors duration-200 sm:h-8 sm:w-8 ${isOpen
                        ? 'border-mustard-gold bg-mustard-gold text-charcoal-ink'
                        : 'border-espresso-leather bg-charcoal-ink text-mustard-gold'
                      }`}
                  >
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 sm:h-4 sm:w-4 ${isOpen ? 'rotate-180' : ''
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
                      <div className="border-t border-espresso-leather px-3.5 pt-2.5 pb-3 text-xs leading-relaxed text-linen-parchment sm:px-6 sm:pt-3 sm:pb-4 sm:text-[15px]">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {items.length > 4 && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllFaq((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#EAA221]/45 bg-soft-charcoal px-4 py-1.5 text-[11px] font-bold text-[#F7BE38] transition hover:bg-[#EAA221] hover:text-[#161412]"
            >
              <span>{showAllFaq ? 'Ringkas FAQ' : `Lihat Semua FAQ (${items.length})`}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${showAllFaq ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        )}

        <ScrollReveal direction="up" distance={42} delay={0.14}>
          <div className="mt-4 flex flex-col items-center justify-between gap-2.5 rounded-2xl border border-espresso-leather bg-soft-charcoal px-3.5 py-2.5 sm:mt-7 sm:flex-row sm:gap-3 sm:px-6 sm:py-4">
            <p className="text-xs font-bold text-soft-cream sm:text-base">
              Masih ada pertanyaan lain?
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setIsFaqChatOpen(true)}
                className="inline-flex min-h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-mustard-gold px-3.5 py-1.5 text-[10.5px] font-extrabold tracking-[0.06em] text-charcoal-ink uppercase shadow-[0_6px_18px_rgb(234_162_33/0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-bright-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber sm:min-h-10 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
              >
                <Bot className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" strokeWidth={2.3} />
                <span>Tanya Asisten Khantako</span>
              </button>

              <a
                href={FAQ_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full border border-espresso-leather bg-charcoal-ink px-3.5 py-1.5 text-[10.5px] font-bold tracking-[0.04em] text-soft-cream transition-colors duration-200 hover:border-mustard-gold hover:text-bright-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber sm:min-h-10 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
              >
                <InstagramGlyph size={16} />
                <span>{FAQ_INSTAGRAM_HANDLE}</span>
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
