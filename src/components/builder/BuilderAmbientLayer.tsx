import React from 'react';

interface BuilderAmbientLayerProps {
  activeMenuId: string;
}

const AMBIENT_BACKGROUNDS: { menuId: string; src: string }[] = [
  { menuId: 'takoyaki', src: '/assets/builder-ambient/backgrounds/takoyaki.png' },
  { menuId: 'okonomiyaki', src: '/assets/builder-ambient/backgrounds/okonomiyaki.png' },
  { menuId: 'topokki', src: '/assets/builder-ambient/backgrounds/toppoki.png' },
  { menuId: 'corndog', src: '/assets/builder-ambient/backgrounds/corndog.png' },
  { menuId: 'mac-n-cheese', src: '/assets/builder-ambient/backgrounds/macncheese.png' },
  { menuId: 'bungeoppang', src: '/assets/builder-ambient/backgrounds/bungeoppang.png' },
  { menuId: 'dimsum', src: '/assets/builder-ambient/backgrounds/dimsum.png' },
  { menuId: 'sosis-bakar', src: '/assets/builder-ambient/backgrounds/sosisbakar.png' },
];

const SAKURA_SRC = '/assets/builder-ambient/particles/sakura-petal.png';
const MAPLE_SRC = '/assets/builder-ambient/particles/maple-leaves.png';

const JAPAN_DOMINANT_MENUS = new Set(['takoyaki', 'okonomiyaki', 'bungeoppang']);

interface SakuraParticle {
  id: string;
  left: string;
  sizeClass: string;
  duration: string;
  delay: string;
  jpOnly?: boolean;
}

const SAKURA_PARTICLES: SakuraParticle[] = [
  { id: 'sak-1', left: '3%', sizeClass: 'h-7 w-7 sm:h-10 sm:w-10', duration: '17s', delay: '-2s' },
  { id: 'sak-2', left: '11%', sizeClass: 'h-6 w-6 sm:h-8 sm:w-8', duration: '21s', delay: '-11s', jpOnly: true },
  { id: 'sak-3', left: '19%', sizeClass: 'h-6 w-6 sm:h-9 sm:w-9', duration: '19s', delay: '-6s' },
  { id: 'sak-4', left: '27%', sizeClass: 'h-5 w-5 sm:h-7 sm:w-7', duration: '24s', delay: '-15s', jpOnly: true },
  { id: 'sak-5', left: '35%', sizeClass: 'h-7 w-7 sm:h-9 sm:w-9', duration: '20s', delay: '-4s' },
  { id: 'sak-6', left: '43%', sizeClass: 'h-5 w-5 sm:h-7 sm:w-7', duration: '23s', delay: '-13s', jpOnly: true },
  { id: 'sak-7', left: '51%', sizeClass: 'h-6 w-6 sm:h-8 sm:w-8', duration: '18s', delay: '-8s' },
  { id: 'sak-8', left: '59%', sizeClass: 'h-5 w-5 sm:h-7 sm:w-7', duration: '25s', delay: '-17s', jpOnly: true },
  { id: 'sak-9', left: '66%', sizeClass: 'h-7 w-7 sm:h-10 sm:w-10', duration: '20s', delay: '-1s' },
  { id: 'sak-10', left: '73%', sizeClass: 'h-6 w-6 sm:h-8 sm:w-8', duration: '22s', delay: '-10s', jpOnly: true },
  { id: 'sak-11', left: '80%', sizeClass: 'h-6 w-6 sm:h-8 sm:w-8', duration: '19s', delay: '-14s' },
  { id: 'sak-12', left: '87%', sizeClass: 'h-5 w-5 sm:h-7 sm:w-7', duration: '24s', delay: '-5s', jpOnly: true },
  { id: 'sak-13', left: '92%', sizeClass: 'h-7 w-7 sm:h-9 sm:w-9', duration: '21s', delay: '-9s' },
  { id: 'sak-14', left: '96%', sizeClass: 'h-5 w-5 sm:h-7 sm:w-7', duration: '23s', delay: '-3s', jpOnly: true },
];

interface MapleCluster {
  id: string;
  left: string;
  top: string;
  sizeClass: string;
  duration: string;
  delay: string;
  jpOnly?: boolean;
}

const MAPLE_CLUSTERS: MapleCluster[] = [
  {
    id: 'map-1',
    left: '-4%',
    top: '8%',
    sizeClass: 'w-44 sm:w-64 lg:w-72',
    duration: '24s',
    delay: '-4s',
  },
  {
    id: 'map-2',
    left: '76%',
    top: '22%',
    sizeClass: 'w-40 sm:w-56 lg:w-64',
    duration: '28s',
    delay: '-11s',
    jpOnly: true,
  },
];

export const BuilderAmbientLayer: React.FC<BuilderAmbientLayerProps> = ({ activeMenuId }) => {
  const isJapanDominant = JAPAN_DOMINANT_MENUS.has(activeMenuId);
  const effectiveMenuId = AMBIENT_BACKGROUNDS.some((b) => b.menuId === activeMenuId)
    ? activeMenuId
    : 'takoyaki';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* Crossfading Per-Menu Ambient Backgrounds */}
      <div
        style={{
          maskImage:
            'linear-gradient(180deg, transparent 0%, black 8%, black 92%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, black 8%, black 92%, transparent 100%)',
        }}
        className="absolute inset-0"
      >
        {AMBIENT_BACKGROUNDS.map(({ menuId, src }) => {
          const isActive = menuId === effectiveMenuId;
          return (
            <img
              key={menuId}
              src={src}
              alt=""
              decoding="async"
              draggable={false}
              className={`absolute inset-0 h-full w-full object-cover object-top mix-blend-multiply transition-opacity duration-700 ease-in-out ${
                isActive ? 'opacity-45' : 'opacity-0'
              }`}
            />
          );
        })}
      </div>

      {/* Soft Cream Vignette to Preserve Contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(246,239,226,0.18) 0%, rgba(246,239,226,0.52) 100%)',
        }}
      />

      {/* Drifting Autumn Maple Leaf Clusters */}
      {MAPLE_CLUSTERS.map((cluster) => {
        const opacityClass = isJapanDominant
          ? 'opacity-[0.40]'
          : cluster.jpOnly
            ? 'opacity-0'
            : 'opacity-[0.24]';
        return (
          <img
            key={cluster.id}
            src={MAPLE_SRC}
            alt=""
            decoding="async"
            draggable={false}
            style={{
              left: cluster.left,
              top: cluster.top,
              animationDuration: cluster.duration,
              animationDelay: cluster.delay,
            }}
            className={`ambient-maple-drift absolute mix-blend-multiply transition-opacity duration-700 ease-in-out ${cluster.sizeClass} ${opacityClass}`}
          />
        );
      })}

      {/* Floating Sakura Petals */}
      {SAKURA_PARTICLES.map((petal) => {
        const opacityClass = isJapanDominant
          ? 'opacity-[0.50]'
          : petal.jpOnly
            ? 'opacity-0'
            : 'opacity-[0.30]';
        return (
          <img
            key={petal.id}
            src={SAKURA_SRC}
            alt=""
            decoding="async"
            draggable={false}
            style={{
              left: petal.left,
              top: '-6%',
              animationDuration: petal.duration,
              animationDelay: petal.delay,
            }}
            className={`ambient-sakura-drift absolute mix-blend-multiply transition-opacity duration-700 ease-in-out ${petal.sizeClass} ${opacityClass}`}
          />
        );
      })}
    </div>
  );
};
