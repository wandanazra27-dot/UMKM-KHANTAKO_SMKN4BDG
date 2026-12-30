import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart, type CartFlightEvent } from '../context/CartContext';

interface TargetPoint {
  x: number;
  y: number;
}

function getCartTargetPoint(): TargetPoint {
  const targetEl = document.querySelector<HTMLElement>('[data-cart-target="true"]');
  if (targetEl) {
    const rect = targetEl.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }
  return {
    x: window.innerWidth - 64,
    y: 36,
  };
}

const FlyingDishToken: React.FC<{
  flight: CartFlightEvent;
  onDone: (id: number) => void;
}> = ({ flight, onDone }) => {
  const [target] = useState<TargetPoint>(() => getCartTargetPoint());

  useEffect(() => {
    const timer = window.setTimeout(() => onDone(flight.id), 760);
    return () => window.clearTimeout(timer);
  }, [flight.id, onDone]);

  const dx = target.x - flight.startX;
  const midX = flight.startX + dx * 0.48;
  const peakY = Math.max(
    28,
    Math.min(flight.startY, target.y) - Math.min(130, Math.max(54, Math.abs(dx) * 0.22))
  );

  return (
    <>
      {/* 1. Launch micro-spark burst right where the user clicked */}
      {[
        { angle: -135, dist: 34 },
        { angle: -65, dist: 42 },
        { angle: -15, dist: 32 },
        { angle: 165, dist: 28 },
      ].map((sp, i) => {
        const rad = (sp.angle * Math.PI) / 180;
        const tx = Math.cos(rad) * sp.dist;
        const ty = Math.sin(rad) * sp.dist;
        return (
          <motion.span
            key={`sp-${flight.id}-${i}`}
            initial={{ x: flight.startX, y: flight.startY, scale: 0.4, opacity: 1 }}
            animate={{ x: flight.startX + tx, y: flight.startY + ty, scale: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="fixed top-0 left-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F7BE38] shadow-[0_0_8px_#EAA221]"
          />
        );
      })}

      {/* 2. Parabolic Flying Circular Dish Thumbnail soaring into NAMPAN */}
      <motion.div
        initial={{
          x: flight.startX,
          y: flight.startY,
          scale: 0.55,
          rotate: -10,
          opacity: 0.96,
        }}
        animate={{
          x: [flight.startX, midX, target.x],
          y: [flight.startY, peakY, target.y],
          scale: [0.55, 1.15, 0.34],
          rotate: [-10, -16, 14],
          opacity: [0.98, 1, 0.9, 0],
        }}
        transition={{
          duration: 0.62,
          times: [0, 0.45, 0.92, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 will-change-transform"
      >
        <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-[#F7BE38] bg-[#161412] shadow-[0_12px_28px_rgba(201,42,42,0.52),0_0_0_2.5px_rgba(22,20,18,0.85)] sm:h-12 sm:w-12 lg:h-14 lg:w-14 lg:border-[2.5px]">
          <img
            src={flight.image}
            alt={flight.label}
            className="h-full w-full scale-110 object-cover"
          />
        </div>
        <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full border border-[#FFFDF9] bg-[#C92A2A] px-1 font-mono-receipt text-[9px] font-black text-white shadow">
          +1
        </span>
      </motion.div>

      {/* 3. Celebratory Golden Impact Ring right on the NAMPAN pill as dish lands */}
      <motion.span
        initial={{ x: target.x, y: target.y, scale: 0.35, opacity: 0 }}
        animate={{ scale: [0.35, 1.55, 1.9], opacity: [0, 0.9, 0] }}
        transition={{ duration: 0.42, delay: 0.5, ease: 'easeOut' }}
        className="fixed top-0 left-0 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#F7BE38] shadow-[0_0_20px_rgba(247,190,56,0.75)]"
      />
    </>
  );
};

export const CartFlyOverlay: React.FC = () => {
  const { cartFlights, clearCartFlight } = useCart();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[96] overflow-hidden"
    >
      <AnimatePresence>
        {cartFlights.map((flight) => (
          <FlyingDishToken
            key={flight.id}
            flight={flight}
            onDone={clearCartFlight}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
