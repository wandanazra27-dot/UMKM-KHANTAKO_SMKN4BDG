import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { KhantakoLogo } from './KhantakoLogo';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + 5;
      });
    }, 55);

    const exitTimer = setTimeout(() => {
      setVisible(false);
      setTimeout(onComplete, 550);
    }, 1500);

    return () => {
      clearInterval(timer);
      clearTimeout(exitTimer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#161412] text-[#FFFDF9]"
        >
          {/* Smoky warm ember radial glow */}
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              background:
                'radial-gradient(circle at 50% 55%, rgba(234,162,33,0.28) 0%, rgba(201,42,42,0.16) 34%, rgba(22,20,18,1) 70%)',
            }}
          />

          {/* Floating ember sparks */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {[18, 32, 46, 54, 65, 78].map((left, idx) => (
              <span
                key={idx}
                className="animate-spark absolute bottom-1/3 h-1.5 w-1.5 rounded-full bg-[#F7BE38]"
                style={{
                  left: `${left}%`,
                  animationDelay: `${idx * 0.28}s`,
                }}
              />
            ))}
          </div>

          {/* Brand Emblem with authentic Khantako cloud crest & flame animation */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="relative z-10 flex w-full max-w-3xl flex-col items-center px-4 text-center"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
              className="mb-3 drop-shadow-[0_14px_30px_rgba(234,162,33,0.35)] sm:mb-4"
            >
              <KhantakoLogo className="h-22 w-auto sm:h-32" />
            </motion.div>

            <div className="mb-6 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#EAA221]/40 bg-[#EAA221]/10 px-3 py-1 text-[8.5px] font-semibold tracking-[0.14em] text-[#F7BE38] uppercase sm:mb-7 sm:gap-2 sm:px-4 sm:text-[11px] sm:tracking-[0.25em]">
              <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#EAA221] sm:h-2 sm:w-2" />
              <span>Japanese &amp; Korean Street Food • たこ焼</span>
            </div>

            <div className="relative flex items-center">
              <h1 className="font-display whitespace-nowrap text-5xl tracking-wider text-[#FFFDF9] sm:text-8xl">
                KHANTAK
                <span className="relative inline-block text-[#EAA221]">
                  O
                  {/* Rising flame/steam accent over the O */}
                  <motion.svg
                    viewBox="0 0 36 36"
                    className="absolute -top-6 left-1/2 h-7 w-7 -translate-x-1/2 text-[#C92A2A] sm:-top-7 sm:h-9 sm:w-9"
                    animate={{ y: [0, -5, 0], scale: [1, 1.08, 1] }}
                    transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
                  >
                    <path
                      fill="#EAA221"
                      d="M18 3C18 3 26 11 26 19C26 24.5 22.4 29 18 29C13.6 29 10 24.5 10 19C10 15.5 12 12 13.5 10.5C13.5 13 15 15 16.5 15C15.5 11 18 3 18 3Z"
                    />
                    <path
                      fill="#C92A2A"
                      d="M18 14C18 14 22 18 22 22C22 24.8 20.2 27 18 27C15.8 27 14 24.8 14 22C14 19.5 16.5 16 18 14Z"
                    />
                  </motion.svg>
                </span>
              </h1>
            </div>

            {/* Progress bar */}
            <div className="mt-6 w-48 overflow-hidden rounded-full bg-white/10 p-0.5 sm:mt-8 sm:w-56">
              <motion.div
                className="h-1.5 rounded-full bg-gradient-to-r from-[#C92A2A] via-[#EAA221] to-[#F7BE38]"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="font-mono-receipt mt-2.5 text-[10px] tracking-[0.2em] text-[#E9DEC9]/80 uppercase sm:mt-3 sm:text-xs sm:tracking-[0.28em]">
              MEMANASKAN PAN KHANTAKO... {progress}%
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
