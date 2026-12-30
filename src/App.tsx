import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ShoppingBag } from 'lucide-react';
import { CartProvider, useCart } from './context/CartContext';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { WelcomeHeroHeader } from './components/WelcomeHeroHeader';
import { SignatureStageSection } from './components/SignatureStageSection';
import { OrderFlowSection } from './components/OrderFlowSection';
import { TableBuilderSection } from './components/TableBuilderSection';
import { CravingSection } from './components/CravingSection';
import { ComboSection } from './components/ComboSection';
import { EventCalculatorSection } from './components/EventCalculatorSection';
import { GallerySection } from './components/GallerySection';
import { ReviewsSection } from './components/ReviewsSection';
import LocationsSection from './components/LocationsSection';
import FaqSection from './components/FaqSection';
import Footer from './components/Footer';
import { CheckoutModal } from './components/CheckoutModal';
import { SmartPickModal } from './components/SmartPickModal';
import { FaqChatbotWidget } from './components/FaqChatbotWidget';
import { CartFlyOverlay } from './components/CartFlyOverlay';
import { SectionTransition } from './components/SectionTransition';
import { formatRupiah } from './data/menuData';

const ToastAndMobileBar: React.FC = () => {
  const { toastMessage, totalItems, total, setIsCheckoutOpen } = useCart();
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 320);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Live Toast Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            className="fixed bottom-20 left-1/2 z-[85] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#161412] px-5 py-2.5 text-xs font-bold text-[#FFFDF9] shadow-2xl ring-1 ring-[#EAA221]/60 md:bottom-6"
          >
            <CheckCircle2 className="h-4 w-4 text-[#EAA221]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Floating Sticky Cart Bar — hidden on top Hero so bottom marquee stays 100% clear! */}
      <AnimatePresence>
        {totalItems > 0 && pastHero && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.25 }}
            className="fixed right-3 bottom-3 left-3 z-40 md:hidden"
          >
            <button
              type="button"
              onClick={() => setIsCheckoutOpen(true)}
              className="flex w-full items-center justify-between rounded-full bg-[#161412]/95 px-4 py-3 text-[#FFFDF9] shadow-2xl ring-2 ring-[#EAA221] backdrop-blur-md"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EAA221] text-[11px] font-extrabold text-[#161412]">
                  {totalItems}
                </span>
                <span className="text-[11.5px] font-bold tracking-wide">Lihat Nampan &amp; Pesan</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono-receipt text-xs font-extrabold text-[#F7BE38]">
                {formatRupiah(total)}
                <ShoppingBag className="h-3.5 w-3.5" />
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export function App() {
  const [loaded, setLoaded] = useState(false);
  const [quickDishIdx, setQuickDishIdx] = useState<number | null>(null);

  return (
    <CartProvider>
      {!loaded && <Preloader onComplete={() => setLoaded(true)} />}

      <div className="min-h-screen overflow-x-clip bg-[#FFFDF9] text-[#161412]">
        <Navbar />
        <main>
          <WelcomeHeroHeader onQuickSelectDish={(idx) => setQuickDishIdx(idx)} />
          <SignatureStageSection externalDishIndex={quickDishIdx} />
          <SectionTransition
            variant="wave-seigaiha"
            fromColor="#1B0C0B"
            toColor="#F6EFE2"
          />
          <CravingSection />
          <SectionTransition
            variant="mizuhiki-bridge"
            fromColor="#F6EFE2"
            toColor="#F6EFE2"
          />
          <TableBuilderSection />
          <SectionTransition
            variant="bundle-coupon"
            fromColor="#F6EFE2"
            toColor="#FFFDF9"
          />
          <ComboSection />
          <SectionTransition
            variant="noren-arch"
            fromColor="#FFFDF9"
            toColor="#161412"
          />
          <OrderFlowSection />
          <SectionTransition
            variant="ticket-crest"
            fromColor="#161412"
            toColor="#F6EFE2"
          />
          <ReviewsSection />
          <SectionTransition
            variant="event-cta-bridge"
            fromColor="#F6EFE2"
            toColor="#F6EFE2"
          />
          <EventCalculatorSection />
          <SectionTransition
            variant="polaroid-filmstrip"
            fromColor="#F6EFE2"
            toColor="#F6EFE2"
          />
          <GallerySection />
          <SectionTransition
            variant="lokasi-horizon"
            fromColor="#F6EFE2"
            toColor="#22100E"
          />
          <LocationsSection id="lokasi" />
          <SectionTransition
            variant="lantern-horizon"
            fromColor="#120E0B"
            toColor="#16110D"
          />
          <FaqSection id="faq" />
        </main>
        <Footer id="footer" />

        <CheckoutModal />
        <SmartPickModal />
        <FaqChatbotWidget />
        <CartFlyOverlay />
        <ToastAndMobileBar />
      </div>
    </CartProvider>
  );
}

export default App;
