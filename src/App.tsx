import { MotionConfig } from 'framer-motion';
import LocationsSection from './components/LocationsSection';
import FaqSection from './components/FaqSection';
import Footer from './components/Footer';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-charcoal-ink text-soft-cream">
        <main className="flex-1">
          <LocationsSection id="lokasi" />
          <FaqSection id="faq" />
        </main>
        <Footer id="footer" />
      </div>
    </MotionConfig>
  );
}
