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
      if (variantId === 'dim-hisikatsu') return 'hisikatsu';
      if (variantId === 'dim-kulit-tahu') return 'kulit-tahu';
      if (variantId === 'dim-ayam') return 'ayam';
      if (variantId === 'dim-nori') return 'nori';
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

export const OKONOMIYAKI_V1_ASSETS = {
  base: {
    original: '/assets/rakit-box/okonomiyaki/v1/base/okonomiyaki-original.png',
    mozzarella: '/assets/rakit-box/okonomiyaki/v1/base/okonomiyaki-mozzarella.png',
  } as Record<'original' | 'mozzarella', string>,
  sauces: {
    'saus-takoyaki': '/assets/rakit-box/okonomiyaki/v1/sauce/sauce-okonomiyaki.png',
    'saus-tomat': '/assets/rakit-box/okonomiyaki/v1/sauce/sauce-tomat.png',
    'saus-pedas': '/assets/rakit-box/okonomiyaki/v1/sauce/sauce-pedas.png',
    mayonnaise: '/assets/rakit-box/okonomiyaki/v1/sauce/sauce-mayo.png',
  } as Record<string, string>,
  toppings: {
    katsuobushi: '/assets/rakit-box/okonomiyaki/v1/toppings/topping-katsuobushi.png',
    nori: '/assets/rakit-box/okonomiyaki/v1/toppings/topping-nori.png',
  } as Record<string, string>,
} as const;

export const TOPPOKI_V1_ASSETS = {
  base: {
    original: {
      plain: '/assets/rakit-box/toppoki/v1/base/original-plain.png',
      gochujang: '/assets/rakit-box/toppoki/v1/base/original-gochujang.png',
      creamy: '/assets/rakit-box/toppoki/v1/base/original-creamy.png',
    },
    odeng: {
      plain: '/assets/rakit-box/toppoki/v1/base/odeng-plain.png',
      gochujang: '/assets/rakit-box/toppoki/v1/base/odeng-gochujang.png',
      creamy: '/assets/rakit-box/toppoki/v1/base/odeng-creamy.png',
    },
    'odeng-moza': {
      plain: '/assets/rakit-box/toppoki/v1/base/odeng-moza-plain.png',
      gochujang: '/assets/rakit-box/toppoki/v1/base/odeng-moza-gochujang.png',
      creamy: '/assets/rakit-box/toppoki/v1/base/odeng-moza-creamy.png',
    },
  } as Record<'original' | 'odeng' | 'odeng-moza', Record<'plain' | 'gochujang' | 'creamy', string>>,
  toppings: {
    wijen: '/assets/rakit-box/toppoki/v1/toppings/sesame.png',
    'daun-bawang': '/assets/rakit-box/toppoki/v1/toppings/scallion.png',
  } as Record<string, string>,
} as const;

export function getToppokiSauceKey(sauceIds: string[]): 'plain' | 'gochujang' | 'creamy' {
  if (sauceIds.includes('gochujang')) return 'gochujang';
  if (sauceIds.includes('saus-keju')) return 'creamy';
  return 'plain';
}

export function getToppokiBowlAsset(variantId: string, sauceIds: string[]): string {
  const variantKey = normalizeVariantKey('topokki', variantId) as
    | 'original'
    | 'odeng'
    | 'odeng-moza';
  const sauceKey = getToppokiSauceKey(sauceIds);
  const group = TOPPOKI_V1_ASSETS.base[variantKey] ?? TOPPOKI_V1_ASSETS.base.original;
  return group[sauceKey] ?? group.plain;
}

export const CORNDOG_V1_ASSETS = {
  base: {
    'full-moza': '/assets/rakit-box/corndog/v1/base/corndog-full-moza.png',
    'sosis-moza': '/assets/rakit-box/corndog/v1/base/corndog-moza-sosis.png',
  } as Record<'full-moza' | 'sosis-moza', string>,
  sauces: {
    'saus-tomat': '/assets/rakit-box/corndog/v1/sauce/sauce-tomat.png',
    'saus-pedas': '/assets/rakit-box/corndog/v1/sauce/sauce-pedas.png',
    mayonnaise: '/assets/rakit-box/corndog/v1/sauce/sauce-mayo.png',
  } as Record<string, string>,
  toppings: {
    'chili-flakes': '/assets/rakit-box/corndog/v1/toppings/chili-powder.png',
  } as Record<string, string>,
} as const;

export const MAC_N_CHEESE_V1_ASSETS = {
  base: {
    plain: '/assets/rakit-box/macncheese/v1/base/mac-original.png',
    mozzarella: '/assets/rakit-box/macncheese/v1/base/mac-mozarella.png',
  } as Record<'plain' | 'mozzarella', string>,
  toppings: {
    parsley: '/assets/rakit-box/macncheese/v1/toppings/parsley.png',
    'chili-flakes': '/assets/rakit-box/macncheese/v1/toppings/chili-powder.png',
  } as Record<string, string>,
} as const;

export const BUNGEOPPANG_V1_ASSETS = {
  plate: '/assets/rakit-box/bungeoppang/v1/base/plate-empty.png',
  fillings: {
    coklat: '/assets/rakit-box/bungeoppang/v1/fillings/bungeoppang-coklat.png',
    keju: '/assets/rakit-box/bungeoppang/v1/fillings/bungeoppang-keju.png',
    redbean: '/assets/rakit-box/bungeoppang/v1/fillings/bungeoppang-redbean.png',
  } as Record<string, string>,
} as const;

export const DIMSUM_V1_ASSETS = {
  steamer: '/assets/rakit-box/dimsum/v1/base/bamboo-steamer-empty.png',
  items: {
    hisitkau: '/assets/rakit-box/dimsum/v1/items/dimsum-hisikatsu.png',
    'kulit-tahu': '/assets/rakit-box/dimsum/v1/items/dimsum-kulit-tahu.png',
    'siomay-ayam': '/assets/rakit-box/dimsum/v1/items/dimsum-ayam.png',
    'siomay-nori': '/assets/rakit-box/dimsum/v1/items/dimsum-nori.png',
    'siomay-seafood': '/assets/rakit-box/dimsum/v1/items/dimsum-seafood.png',
  } as Record<string, string>,
  sauces: {
    'saus-dimsum': '/assets/rakit-box/dimsum/v1/sauce/sauce-dimsum.png',
    'saus-tomat': '/assets/rakit-box/dimsum/v1/sauce/sauce-tomat.png',
    'chilli-oil': '/assets/rakit-box/dimsum/v1/sauce/sauce-chili-oil.png',
    mayonnaise: '/assets/rakit-box/dimsum/v1/sauce/sauce-mayo.png',
  } as Record<string, string>,
} as const;

export const SOSIS_BAKAR_V1_ASSETS = {
  base: '/assets/rakit-box/sosisbakar/v1/base/sosis-bakar-jumbo.png',
  sauces: {
    'saus-tomat': '/assets/rakit-box/sosisbakar/v1/sauce/sauce-tomat.png',
    'saus-pedas': '/assets/rakit-box/sosisbakar/v1/sauce/sauce-pedas.png',
    mayonnaise: '/assets/rakit-box/sosisbakar/v1/sauce/sauce-mayo.png',
  } as Record<string, string>,
  toppings: {
    'chili-flakes': '/assets/rakit-box/sosisbakar/v1/toppings/chili-powder.png',
  } as Record<string, string>,
} as const;

export const RAKIT_BOX_MANIFEST: ManifestAssetEntry[] = [
  // OKONOMIYAKI (V1 transparent RGBA assets)
  {
    key: 'okonomiyaki__original',
    menuId: 'okonomiyaki',
    variantKey: 'original',
    path: OKONOMIYAKI_V1_ASSETS.base.original,
  },
  {
    key: 'okonomiyaki__mozzarella',
    menuId: 'okonomiyaki',
    variantKey: 'mozzarella',
    path: OKONOMIYAKI_V1_ASSETS.base.mozzarella,
  },

  // TOPOKKI (V1 full-bowl 3x3 variants)
  {
    key: 'topokki__original__plain',
    menuId: 'topokki',
    variantKey: 'original',
    saucesKey: 'plain',
    path: TOPPOKI_V1_ASSETS.base.original.plain,
  },
  {
    key: 'topokki__original__gochujang',
    menuId: 'topokki',
    variantKey: 'original',
    saucesKey: 'gochujang',
    path: TOPPOKI_V1_ASSETS.base.original.gochujang,
  },
  {
    key: 'topokki__original__keju',
    menuId: 'topokki',
    variantKey: 'original',
    saucesKey: 'keju',
    path: TOPPOKI_V1_ASSETS.base.original.creamy,
  },
  {
    key: 'topokki__odeng__plain',
    menuId: 'topokki',
    variantKey: 'odeng',
    saucesKey: 'plain',
    path: TOPPOKI_V1_ASSETS.base.odeng.plain,
  },
  {
    key: 'topokki__odeng__gochujang',
    menuId: 'topokki',
    variantKey: 'odeng',
    saucesKey: 'gochujang',
    path: TOPPOKI_V1_ASSETS.base.odeng.gochujang,
  },
  {
    key: 'topokki__odeng__keju',
    menuId: 'topokki',
    variantKey: 'odeng',
    saucesKey: 'keju',
    path: TOPPOKI_V1_ASSETS.base.odeng.creamy,
  },
  {
    key: 'topokki__odeng-moza__plain',
    menuId: 'topokki',
    variantKey: 'odeng-moza',
    saucesKey: 'plain',
    path: TOPPOKI_V1_ASSETS.base['odeng-moza'].plain,
  },
  {
    key: 'topokki__odeng-moza__gochujang',
    menuId: 'topokki',
    variantKey: 'odeng-moza',
    saucesKey: 'gochujang',
    path: TOPPOKI_V1_ASSETS.base['odeng-moza'].gochujang,
  },
  {
    key: 'topokki__odeng-moza__keju',
    menuId: 'topokki',
    variantKey: 'odeng-moza',
    saucesKey: 'keju',
    path: TOPPOKI_V1_ASSETS.base['odeng-moza'].creamy,
  },

  // CORNDOG (V1 transparent RGBA base plates + realistic overlay sauces)
  {
    key: 'corndog__full-moza',
    menuId: 'corndog',
    variantKey: 'full-moza',
    path: CORNDOG_V1_ASSETS.base['full-moza'],
  },
  {
    key: 'corndog__sosis-moza',
    menuId: 'corndog',
    variantKey: 'sosis-moza',
    path: CORNDOG_V1_ASSETS.base['sosis-moza'],
  },

  // MAC N CHEESE (V1 transparent RGBA black ceramic bowls)
  {
    key: 'mac-n-cheese__plain',
    menuId: 'mac-n-cheese',
    variantKey: 'plain',
    path: MAC_N_CHEESE_V1_ASSETS.base.plain,
  },
  {
    key: 'mac-n-cheese__mozzarella',
    menuId: 'mac-n-cheese',
    variantKey: 'mozzarella',
    path: MAC_N_CHEESE_V1_ASSETS.base.mozzarella,
  },

  // SOSIS BAKAR (V1 transparent RGBA base bowl + realistic zigzag sauce overlays)
  {
    key: 'sosis-bakar__jumbo',
    menuId: 'sosis-bakar',
    variantKey: 'jumbo',
    path: SOSIS_BAKAR_V1_ASSETS.base,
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
