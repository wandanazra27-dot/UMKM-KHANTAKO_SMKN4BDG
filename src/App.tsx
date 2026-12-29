import React, { useState } from 'react';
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
import { formatRupiah } from './data/menuData';

const ToastAndMobileBar: React.FC = () => {
  const { toastMessage, totalItems, total, setIsCheckoutOpen } = useCart();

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

      {/* Mobile Floating Sticky Cart Bar */}
      {totalItems > 0 && (
        <div className="fixed right-4 bottom-4 left-4 z-40 md:hidden">
          <button
            type="button"
            onClick={() => setIsCheckoutOpen(true)}
            className="flex w-full items-center justify-between rounded-full bg-[#161412] px-5 py-3.5 text-[#FFFDF9] shadow-2xl ring-2 ring-[#EAA221]"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EAA221] text-xs font-extrabold text-[#161412]">
                {totalItems}
              </span>
              <span className="text-xs font-bold tracking-wide">Lihat Nampan &amp; Pesan</span>
            </div>
            <div className="flex items-center gap-2 font-mono-receipt text-sm font-extrabold text-[#F7BE38]">
              {formatRupiah(total)}
              <ShoppingBag className="h-4 w-4" />
            </div>
          </button>
        </div>
      )}
    </>
  );
};

export function App() {
  const [loaded, setLoaded] = useState(false);
  const [quickDishIdx, setQuickDishIdx] = useState<number | null>(null);

  return (
    <CartProvider>
      {!loaded && <Preloader onComplete={() => setLoaded(true)} />}

      <div className="min-h-screen bg-[#FFFDF9] text-[#161412]">
        <Navbar />
        <main>
          <WelcomeHeroHeader onQuickSelectDish={(idx) => setQuickDishIdx(idx)} />
          <SignatureStageSection externalDishIndex={quickDishIdx} />
          <CravingSection />
          <TableBuilderSection />
          <ComboSection />
          <GallerySection />
          <OrderFlowSection />
          <EventCalculatorSection />
          <ReviewsSection />
          <LocationsSection id="lokasi" />
          <FaqSection id="faq" />
        </main>
        <Footer id="footer" />

        <CheckoutModal />
        <SmartPickModal />
        <ToastAndMobileBar />
      </div>
    </CartProvider>
  );
}

export default App;
