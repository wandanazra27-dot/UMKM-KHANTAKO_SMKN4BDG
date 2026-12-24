/**
 * RAKIT NAMPAN JAJANMU — REAL-PHOTO ASSET MANIFEST & TIERED RESOLVER
 * Uses dedicated studio photography in `public/assets/rakit-box/` (isolated from other sections).
 * Every menu starts 100% PLAIN (zero pre-applied sauce/topping), and every variant,
 * sauce, and topping selection visibly updates the food in the box/plate.
 */

export interface ManifestAssetEntry {
  key: string;
  menuId: string;
  variantKey?: string;
  saucesKey?: string;
  path: string;
}

const SAUCE_KEY_MAP: Record<string, string> = {
  'saus-takoyaki': 'takoyaki',
  'saus-tomat': 'tomato',
  mayonnaise: 'mayo',
  'saus-pedas': 'chili',
  gochujang: 'gochujang',
  'chilli-oil': 'chili-oil',
  'saus-dimsum': 'dimsum',
  'saus-keju': 'keju',
};

export function normalizeVariantKey(menuId: string, variantId: string): string {
  switch (menuId) {
    case 'okonomiyaki':
      return variantId === 'okono-moza' ? 'mozzarella' : 'original';
    case 'corndog':
      return variantId === 'corn-sosis' ? 'sosis-moza' : 'full-moza';
    case 'mac-n-cheese':
      return variantId === 'mac-moza' ? 'mozzarella' : 'plain';
    case 'topokki':
      if (variantId === 'topo-moza') return 'odeng-moza';
      if (variantId === 'topo-odeng') return 'odeng';
      return 'original';
    case 'dimsum':
      if (variantId === 'dim-kulit-tahu') return 'kulit-tahu';
      if (variantId === 'dim-seafood') return 'seafood';
      return 'mix';
    case 'takoyaki':
      if (variantId === 'tako-15') return 'isi-15';
      if (variantId === 'tako-10') return 'isi-10';
      return 'isi-6';
    case 'bungeoppang':
      return '2pcs';
    case 'sosis-bakar':
      return 'jumbo';
    default:
      return variantId || 'default';
  }
}

export function normalizeSauceKey(sauceIds: string[]): string {
  if (sauceIds.length === 0) return 'plain';
  const canonical = Array.from(
    new Set(sauceIds.map((id) => SAUCE_KEY_MAP[id] ?? id.toLowerCase()))
  );
  canonical.sort();
  return canonical.join('+');
}

export const TAKOYAKI_V3_ASSETS = {
  packaging: {
    6: '/assets/rakit-box/takoyaki/v3/packaging/box-6.png',
    10: '/assets/rakit-box/takoyaki/v3/packaging/box-10.png',
    15: '/assets/rakit-box/takoyaki/v3/packaging/box-15.png',
  } as Record<6 | 10 | 15, string>,
  baseBalls: [
    '/assets/rakit-box/takoyaki/v3/base/takoyaki-plain-1.png',
    '/assets/rakit-box/takoyaki/v3/base/takoyaki-plain-2.png',
    '/assets/rakit-box/takoyaki/v3/base/takoyaki-plain-3.png',
    '/assets/rakit-box/takoyaki/v3/base/takoyaki-plain-4.png',
    '/assets/rakit-box/takoyaki/v3/base/takoyaki-plain-5.png',
    '/assets/rakit-box/takoyaki/v3/base/takoyaki-plain-6.png',
  ],
  sauces: {
    'saus-takoyaki': '/assets/rakit-box/takoyaki/v3/sauce/sauce-takoyaki.png',
    'saus-tomat': '/assets/rakit-box/takoyaki/v3/sauce/sauce-tomat.png',
    'saus-pedas': '/assets/rakit-box/takoyaki/v3/sauce/sauce-pedas.png',
    mayonnaise: '/assets/rakit-box/takoyaki/v3/sauce/sauce-mayo.png',
  } as Record<string, string>,
  toppings: {
    katsuobushi: '/assets/rakit-box/takoyaki/v3/toppings/topping-katsuobushi.png',
    nori: '/assets/rakit-box/takoyaki/v3/toppings/topping-nori.png',
  } as Record<string, string>,
  badges: {
    tako: '/assets/rakit-box/takoyaki/v3/badges/badge-tako.png',
    keju: '/assets/rakit-box/takoyaki/v3/badges/badge-keju.png',
    beef: '/assets/rakit-box/takoyaki/v3/badges/badge-beef.png',
    crabstick: '/assets/rakit-box/takoyaki/v3/badges/badge-crabstick.png',
    skewerWood: '/assets/rakit-box/takoyaki/v3/badges/skewer-wood.png',
    ringGlow: '/assets/rakit-box/takoyaki/v3/badges/ring-glow.png',
  } as Record<string, string>,
} as const;

export const TAKOYAKI_LAYER_ASSETS = {
  layer_1: {
    box6: TAKOYAKI_V3_ASSETS.packaging[6],
    box10: TAKOYAKI_V3_ASSETS.packaging[10],
    box12: TAKOYAKI_V3_ASSETS.packaging[15],
  },
  layer_2: {
    plainBall: TAKOYAKI_V3_ASSETS.baseBalls[0],
    fallbackBall: '/assets/rakit-box/tako-ball-plain.jpg',
  },
  layer_3: TAKOYAKI_V3_ASSETS.sauces,
  layer_4: {
    katsuobushiNori: TAKOYAKI_V3_ASSETS.toppings.katsuobushi,
  },
} as const;

export function getTakoyakiBoxAsset(slotCount: number): string {
  if (slotCount <= 6) return TAKOYAKI_V3_ASSETS.packaging[6];
  if (slotCount <= 10) return TAKOYAKI_V3_ASSETS.packaging[10];
  return TAKOYAKI_V3_ASSETS.packaging[15];
}

export const RAKIT_BOX_MANIFEST: ManifestAssetEntry[] = [
  // OKONOMIYAKI
  {
    key: 'okonomiyaki__original',
    menuId: 'okonomiyaki',
    variantKey: 'original',
    path: '/assets/rakit-box/okonomiyaki-original-plain.jpg',
  },
  {
    key: 'okonomiyaki__mozzarella',
    menuId: 'okonomiyaki',
    variantKey: 'mozzarella',
    path: '/assets/rakit-box/okonomiyaki-moza.jpg',
  },

  // TOPOKKI
  {
    key: 'topokki__plain',
    menuId: 'topokki',
    saucesKey: 'plain',
    path: '/assets/rakit-box/topokki-plain.jpg',
  },
  {
    key: 'topokki__gochujang',
    menuId: 'topokki',
    saucesKey: 'gochujang',
    path: '/assets/rakit-box/topokki-odeng-moza.jpg',
  },

  // CORNDOG (Zero pre-applied sauce!)
  {
    key: 'corndog__plain',
    menuId: 'corndog',
    saucesKey: 'plain',
    path: '/assets/rakit-box/corndog-plain.jpg',
  },
  {
    key: 'corndog__tomato',
    menuId: 'corndog',
    saucesKey: 'tomato',
    path: '/assets/rakit-box/corndog-tomato.jpg',
  },
  {
    key: 'corndog__chili',
    menuId: 'corndog',
    saucesKey: 'chili',
    path: '/assets/rakit-box/corndog-chili.jpg',
  },
  {
    key: 'corndog__mayo',
    menuId: 'corndog',
    saucesKey: 'mayo',
    path: '/assets/rakit-box/corndog-mayo.jpg',
  },
  {
    key: 'corndog__chili+tomato',
    menuId: 'corndog',
    saucesKey: 'chili+tomato',
    path: '/assets/rakit-box/corndog-chili-tomato.jpg',
  },
  {
    key: 'corndog__mayo+tomato',
    menuId: 'corndog',
    saucesKey: 'mayo+tomato',
    path: '/assets/rakit-box/corndog-mayo-tomato.jpg',
  },
  {
    key: 'corndog__chili+mayo',
    menuId: 'corndog',
    saucesKey: 'chili+mayo',
    path: '/assets/rakit-box/corndog-chili-mayo.jpg',
  },
  {
    key: 'corndog__chili+mayo+tomato',
    menuId: 'corndog',
    saucesKey: 'chili+mayo+tomato',
    path: '/assets/rakit-box/corndog-all-sauce.jpg',
  },

  // MAC N CHEESE (Full un-zoomed skillet!)
  {
    key: 'mac-n-cheese__plain',
    menuId: 'mac-n-cheese',
    variantKey: 'plain',
    path: '/assets/rakit-box/mac-plain.jpg',
  },
  {
    key: 'mac-n-cheese__mozzarella',
    menuId: 'mac-n-cheese',
    variantKey: 'mozzarella',
    path: '/assets/rakit-box/mac-moza.jpg',
  },

  // SOSIS BAKAR (Zero pre-applied sauce!)
  {
    key: 'sosis-bakar__plain',
    menuId: 'sosis-bakar',
    saucesKey: 'plain',
    path: '/assets/rakit-box/sosis-plain.jpg',
  },
  {
    key: 'sosis-bakar__tomato',
    menuId: 'sosis-bakar',
    saucesKey: 'tomato',
    path: '/assets/rakit-box/sosis-tomato.jpg',
  },
  {
    key: 'sosis-bakar__chili',
    menuId: 'sosis-bakar',
    saucesKey: 'chili',
    path: '/assets/rakit-box/sosis-chili.jpg',
  },
  {
    key: 'sosis-bakar__mayo',
    menuId: 'sosis-bakar',
    saucesKey: 'mayo',
    path: '/assets/rakit-box/sosis-mayo.jpg',
  },
  {
    key: 'sosis-bakar__chili+tomato',
    menuId: 'sosis-bakar',
    saucesKey: 'chili+tomato',
    path: '/assets/rakit-box/sosis-chili-tomato.jpg',
  },
  {
    key: 'sosis-bakar__mayo+tomato',
    menuId: 'sosis-bakar',
    saucesKey: 'mayo+tomato',
    path: '/assets/rakit-box/sosis-mayo-tomato.jpg',
  },
  {
    key: 'sosis-bakar__chili+mayo',
    menuId: 'sosis-bakar',
    saucesKey: 'chili+mayo',
    path: '/assets/rakit-box/sosis-chili-mayo.jpg',
  },
  {
    key: 'sosis-bakar__chili+mayo+tomato',
    menuId: 'sosis-bakar',
    saucesKey: 'chili+mayo+tomato',
    path: '/assets/rakit-box/sosis-all-sauce.jpg',
  },
];

export function resolveBuilderAsset({
  menuId,
  variantKey = '',
  sauces,
}: {
  menuId: string;
  variantKey?: string;
  sauces: string[];
}): { src: string; normalizedSauceKey: string } {
  const normalizedSauceKey = normalizeSauceKey(sauces);
  const primarySauce = sauces.length > 0 ? normalizeSauceKey([sauces[0]]) : 'plain';
  const entries = RAKIT_BOX_MANIFEST.filter((e) => e.menuId === menuId);

  // 1. Exact (menuId + variantKey + saucesKey)
  const exact = entries.find(
    (e) =>
      (e.variantKey ? e.variantKey === variantKey : true) &&
      (e.saucesKey ? e.saucesKey === normalizedSauceKey : true)
  );
  if (exact) return { src: exact.path, normalizedSauceKey };

  // 2. (menuId + saucesKey)
  const bySauce =
    entries.find((e) => e.saucesKey === normalizedSauceKey) ??
    entries.find((e) => e.saucesKey === primarySauce);
  if (bySauce) return { src: bySauce.path, normalizedSauceKey };

  // 3. (menuId + variantKey)
  const byVariant = entries.find((e) => e.variantKey === variantKey);
  if (byVariant) return { src: byVariant.path, normalizedSauceKey };

  // 4. Plain base fallback
  const plain = entries.find((e) => e.saucesKey === 'plain') ?? entries[0];
  return { src: plain?.path ?? '/assets/rakit-box/tako-ball-plain.jpg', normalizedSauceKey };
}
