import React from 'react';
import { motion } from 'framer-motion';

export type RevealDirection = 'up' | 'rise' | 'down' | 'left' | 'right' | 'scale';

interface ScrollRevealProps {
  children: React.ReactNode;
  direction?: RevealDirection;
  delay?: number;
  duration?: number;
  distance?: number;
  once?: boolean;
  className?: string;
}

// Smooth exponential ease-out for a rich, weighted vertical glide
const REVEAL_EASE = [0.16, 1, 0.3, 1] as const;

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  direction = 'up',
  delay = 0,
  duration,
  distance,
  once = false,
  className,
}) => {
  const isRise = direction === 'rise';
  const yDist = distance ?? (isRise ? 68 : 48);
  const sideDist = distance ?? 28;
  const resolvedDuration = duration ?? (isRise ? 0.85 : 0.72);

  const initialState =
    direction === 'rise'
      ? { opacity: 0, y: yDist, scale: 0.94 }
      : direction === 'up'
        ? { opacity: 0, y: yDist, scale: 0.97 }
        : direction === 'down'
          ? { opacity: 0, y: -yDist, scale: 0.97 }
          : direction === 'left'
            ? { opacity: 0, x: -sideDist, y: 24, scale: 0.97 }
            : direction === 'right'
              ? { opacity: 0, x: sideDist, y: 24, scale: 0.97 }
              : { opacity: 0, scale: 0.92, y: 24 };

  const visibleState = { opacity: 1, x: 0, y: 0, scale: 1 };

  return (
    <motion.div
      initial={initialState}
      whileInView={visibleState}
      viewport={{ once, amount: 'some' }}
      transition={{ duration: resolvedDuration, delay, ease: REVEAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
