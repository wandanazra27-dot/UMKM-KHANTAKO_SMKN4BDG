import { Clock, MessageCircle, MapPin, ArrowUpRight } from 'lucide-react';
import { branches, BRANCH_SELECT_EVENT } from '../data/branches';
import {
  brandInfo as defaultBrandInfo,
  footerNavLinks as defaultNavLinks,
  footerContact as defaultContact,
  footerSocials as defaultSocials,
  type BrandInfo,
  type NavLinkItem,
  type ContactInfo,
  type SocialLinkItem,
} from '../data/siteConfig';
import { InstagramGlyph } from './BrandMarks';
import { ScrollReveal } from './ScrollReveal';

export interface FooterProps {
  id?: string;
  brand?: BrandInfo;
  navLinks?: NavLinkItem[];
  contact?: ContactInfo;
  socials?: SocialLinkItem[];
}

function renderSocialIcon(socialId: SocialLinkItem['id']) {
  if (socialId === 'instagram') {
    return <InstagramGlyph size={15} />;
  }
  return <MessageCircle className="h-[15px] w-[15px]" strokeWidth={2} />;
}

const columnTitleClass =
  'mb-2 text-[10px] font-bold tracking-[0.12em] text-[#EAA221] uppercase sm:mb-2.5 sm:text-[11px]';

const textLinkClass =
  'rounded text-[11px] font-semibold text-[#FFFDF9] transition-colors duration-200 hover:text-[#EAA221] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber sm:text-xs';

export default function Footer({
  id = 'footer',
  brand = defaultBrandInfo,
  navLinks = defaultNavLinks,
  contact = defaultContact,
  socials = defaultSocials,
}: FooterProps) {
  const selectBranch = (branchId: string) => {
    window.dispatchEvent(new CustomEvent(BRANCH_SELECT_EVENT, { detail: branchId }));
  };

  const permanentBranches = branches.filter((branch) => branch.type !== 'event');

  return (
    <footer
      id={id}
      className="relative overflow-hidden border-t border-espresso-leather bg-charcoal-ink text-soft-cream"
    >
      <p
        aria-hidden="true"
        className="pointer-events-none absolute right-4 bottom-1 font-display text-[2.5rem] leading-none font-black tracking-[0.06em] text-soft-cream/[0.03] uppercase select-none sm:right-8 sm:text-[4rem]"
      >
        KHANTAKO
      </p>

      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 pt-5 pb-20 sm:px-8 sm:pt-7 md:pb-5 lg:px-10">
        {/* Top bar: Emblem + tagline di kiri, CTA GoFood & WhatsApp di kanan */}
        <div className="flex flex-col justify-between gap-3 border-b border-espresso-leather pb-4 sm:flex-row sm:items-center sm:pb-5">
          <ScrollReveal direction="up" distance={34} className="flex items-center gap-2.5 sm:gap-3">
            <a
              href="#beranda"
              aria-label={brand.name}
              className="inline-flex shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bright-amber"
            >
              <img
                src="/khantako-logo.png"
                alt={brand.name}
                className="h-9 w-auto object-contain sm:h-11"
              />
            </a>
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[0.12em] text-[#EAA221] uppercase sm:text-[11px]">
                {brand.tagline}
              </p>
              <p className="mt-0.5 max-w-md text-[10.5px] leading-snug text-[#E9DEC9] sm:text-xs">
                Takoyaki &amp; street food hangat dari Bandung — dimasak segar setiap pesanan.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right" delay={0.08} className="flex flex-wrap items-center gap-2">
            <a
              href={contact.gofoodUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full bg-[#EAA221] px-3.5 py-1 text-[10.5px] font-extrabold tracking-[0.06em] text-[#161412] uppercase transition-colors duration-200 hover:bg-[#F7BE38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber sm:min-h-9 sm:px-4 sm:text-[11px]"
            >
              <img
                src="/gofood.jfif"
                alt=""
                aria-hidden="true"
                className="h-4 w-4 shrink-0 rounded-full object-cover"
              />
              <span>GoFood</span>
            </a>

            <a
              href={contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full border border-linen-parchment/70 bg-soft-charcoal px-3.5 py-1 text-[10.5px] font-extrabold tracking-[0.06em] text-paper-white uppercase transition-colors duration-200 hover:border-bright-amber hover:text-bright-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber sm:min-h-9 sm:px-4 sm:text-[11px]"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
              <span>WhatsApp</span>
            </a>
          </ScrollReveal>
        </div>

        {/* Grid utama 3 blok — proporsional & seimbang di desktop maupun HP */}
        <ScrollReveal direction="up" distance={46} delay={0.14}>
        <div className="grid grid-cols-1 gap-6 py-5 sm:grid-cols-2 md:grid-cols-12 md:gap-8 md:py-6 lg:gap-10">
          {/* Blok (a): Navigasi 2 kolom compact biar tinggi sejajar dengan Cabang & Kontak */}
          <nav aria-label="Navigasi Footer" className="md:col-span-4">
            <h3 className={columnTitleClass}>Navigasi</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="group inline-flex items-center gap-1 whitespace-nowrap rounded text-[11px] font-medium text-soft-cream transition-colors duration-200 hover:text-[#EAA221] focus-visible:text-[#EAA221] focus-visible:ring-1 focus-visible:ring-[#EAA221] focus-visible:outline-none motion-reduce:transition-none sm:text-xs"
                  >
                    <span
                      aria-hidden="true"
                      className="h-px w-0 bg-[#EAA221] transition-all duration-200 group-hover:w-2.5 motion-reduce:transition-none"
                    />
                    <span className="relative transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none">
                      {link.label}
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-[#EAA221] transition-transform duration-200 group-hover:scale-x-100 motion-reduce:transition-none"
                      />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Blok (b): Daftar 5 cabang sebagai mini-row interaktif berikon pin */}
          <div className="md:col-span-4">
            <h3 className={columnTitleClass}>Cabang Resmi</h3>
            <ul className="space-y-1.5">
              {permanentBranches.map((branch) => (
                <li key={branch.id}>
                  <a
                    href="#lokasi"
                    onClick={() => selectBranch(branch.id)}
                    className="group relative flex items-center justify-between overflow-hidden rounded-lg border border-espresso-leather/80 bg-soft-charcoal/50 px-3 py-1.5 text-[11px] font-medium text-[#F6EFE2] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#EAA221]/60 hover:bg-[#EAA221]/[0.06] hover:shadow-[0_6px_18px_rgb(234_162_33/0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber motion-reduce:transition-none sm:text-xs"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#EAA221]/10 to-transparent transition-transform duration-500 group-hover:translate-x-full motion-reduce:transition-none"
                    />
                    <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0 text-[#EAA221] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:text-[#EAA221] motion-reduce:transition-none"
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                      <span className="transition-colors duration-300 group-hover:text-[#EAA221] motion-reduce:transition-none">
                        {branch.shortName}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="relative z-10 h-3.5 w-3.5 shrink-0 text-[#EAA221]/50 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#EAA221] motion-reduce:transition-none"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Blok (c): Jam buka, WA, Email, Ikon Sosial */}
          <div className="sm:col-span-2 md:col-span-4">
            <h3 className={columnTitleClass}>Kontak Pusat</h3>
            <ul className="flex flex-col gap-2.5">
              <li className="flex items-start gap-2.5 text-[11px] leading-snug text-[#F6EFE2] sm:text-xs">
                <span
                  aria-hidden="true"
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-linen-parchment/45 bg-espresso-leather text-bright-amber"
                >
                  <Clock className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <span>
                  <span className="block font-semibold text-[#FFFDF9]">{contact.hours}</span>
                  <span className="block text-[10.5px] text-[#E9DEC9]/80 sm:text-[11px]">
                    {contact.hoursNote}
                  </span>
                </span>
              </li>

              <li className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-linen-parchment/45 bg-espresso-leather text-bright-amber"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <a
                  href={contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={textLinkClass}
                >
                  {contact.whatsappDisplay}
                </a>
              </li>

              <li className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-linen-parchment/45 bg-espresso-leather text-bright-amber"
                >
                  <InstagramGlyph size={14} />
                </span>
                <a
                  href={socials.find((s) => s.id === 'instagram')?.href ?? 'https://www.instagram.com/khantako_takoyaki/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={textLinkClass}
                >
                  @khantako_takoyaki
                </a>
              </li>
            </ul>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-espresso-leather/60 pt-3">
              <div className="flex items-center gap-2" aria-label="Media sosial KHANTAKO">
                {socials.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    title={item.label}
                    className="grid h-8 w-8 place-items-center rounded-full border border-linen-parchment/50 bg-espresso-leather text-paper-white transition-all duration-200 hover:-translate-y-0.5 hover:border-bright-amber hover:bg-mustard-gold hover:text-charcoal-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-amber"
                  >
                    {renderSocialIcon(item.id)}
                  </a>
                ))}
              </div>
              <span className="text-[10.5px] font-medium text-[#E9DEC9]/80">
                WA &amp; Instagram Resmi
              </span>
            </div>
          </div>
        </div>
        </ScrollReveal>

        {/* Bottom bar — sleek 1-line editorial strip with UMAMI × Tim lhomba? signature */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-espresso-leather pt-3.5 text-center sm:flex-row sm:text-left">
          <p className="text-[10px] text-[#E9DEC9]/80 sm:text-[11px]">{brand.copyright}</p>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#EAA221]/25 bg-[#EAA221]/[0.06] px-3 py-1">
            <span className="font-serif-italic text-[11px] font-bold tracking-wider text-[#F7BE38] not-italic">
              ✦ UMAMI
            </span>
            <span aria-hidden="true" className="h-3 w-px bg-[#EAA221]/30" />
            <span className="font-mono-receipt text-[9.5px] font-semibold text-[#F6EFE2]/90 sm:text-[10px]">
              Tim lhomba? · SMKN 4 Bandung
            </span>
          </div>

          <span className="text-[10px] font-semibold tracking-[0.08em] text-[#E9DEC9]/80 uppercase sm:text-[11px]">
            {brand.cityLabel}
          </span>
        </div>
      </div>
    </footer>
  );
}
