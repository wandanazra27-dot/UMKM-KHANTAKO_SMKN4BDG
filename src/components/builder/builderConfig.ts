import { MENU_ITEMS, type MenuItem, type MenuVariant } from '../../data/menuData';
import {
  BUNGEOPPANG_V1_ASSETS,
  CORNDOG_V1_ASSETS,
  DIMSUM_V1_ASSETS,
  MAC_N_CHEESE_V1_ASSETS,
  OKONOMIYAKI_V1_ASSETS,
  SOSIS_BAKAR_V1_ASSETS,
  TOPPOKI_V1_ASSETS,
} from '../../data/realisticMenuAssets';

export type BuilderAssetKind = 'filling' | 'sauce' | 'topping';
export type PackagingType =
  | 'takoyaki-box'
  | 'dimsum-steamer'
  | 'paper-tray-round'
  | 'bowl-tray'
  | 'skewer-tray'
  | 'pastry-box'
  | 'skillet-tray';

export interface BuilderToken {
  id: string;
  label: string;
  shortLabel: string;
  kind: BuilderAssetKind;
  ringColor: string;
  bgColor: string;
  accentColor: string;
  imageSrc?: string;
}

export interface MenuBoxConfig {
  menu: MenuItem;
  tabLabel: string;
  packaging: PackagingType;
  packagingLabel: string;
  slotShape: 'takoyaki' | 'round-pan' | 'steamer' | 'fish' | 'bowl' | 'skewer' | 'plate';
  supportsSlotFillings: boolean;
  defaultVariantId: string;
  fillings: BuilderToken[];
  sauces: BuilderToken[];
  toppings: BuilderToken[];
}

export const BUILDER_MEDIA = {
  kraftBoxOpen: '/assets/rakit-box/box-kraft-open.jpg',
  dimsumSteamerEmpty: '/assets/rakit-box/dimsum-steamer-empty.jpg',
  takoyakiPlain: '/assets/rakit-box/tako-ball-plain.jpg',
  dimsumAyam: '/assets/rakit-box/dimsum-ayam.jpg',
  dimsumKulitTahu: '/assets/rakit-box/dimsum-kulit-tahu.jpg',
  dimsumSeafood: '/assets/rakit-box/dimsum-seafood.jpg',
  dimsumNori: '/assets/rakit-box/dimsum-nori.jpg',
  dimsumHisitkau: '/assets/rakit-box/dimsum-hisitkau.jpg',
  bungeoppangCoklat: '/assets/rakit-box/bungeoppang-coklat.jpg',
  bungeoppangRedbean: '/assets/rakit-box/bungeoppang-redbean.jpg',
  bungeoppangKeju: '/assets/rakit-box/bungeoppang-keju.jpg',
  badgeTako: '/assets/rakit-box/ing-tako.jpg',
  badgeKeju: '/assets/rakit-box/ing-keju.jpg',
  badgeBeef: '/assets/rakit-box/ing-beef.jpg',
  badgeCrabstick: '/assets/rakit-box/ing-crabstick.jpg',
  badgeCoklat: '/assets/rakit-box/ing-coklat.jpg',
  badgeRedbean: '/assets/rakit-box/ing-redbean.jpg',
  katsuobushi: '/assets/rakit-box/top-katsuobushi.jpg',
  nori: '/assets/rakit-box/top-nori.jpg',
  daunBawang: '/assets/rakit-box/top-daun-bawang.jpg',
  parsley: '/assets/rakit-box/top-parsley.jpg',
} as const;

export const SAUCE_CATALOG: Record<string, BuilderToken> = {
  'saus-takoyaki': {
    id: 'saus-takoyaki',
    label: 'Saus Takoyaki',
    shortLabel: 'Saus Tako',
    kind: 'sauce',
    ringColor: '#5B220B',
    bgColor: '#FDF3E7',
    accentColor: '#4A1A08',
    imageSrc: '/assets/rakit-box/takoyaki/v3/sauce/sauce-takoyaki.png',
  },
  'saus-tomat': {
    id: 'saus-tomat',
    label: 'Saus Tomat',
    shortLabel: 'Tomat',
    kind: 'sauce',
    ringColor: '#B81D1D',
    bgColor: '#FFF0F0',
    accentColor: '#D92626',
    imageSrc: '/assets/rakit-box/takoyaki/v3/sauce/sauce-tomat.png',
  },
  mayonnaise: {
    id: 'mayonnaise',
    label: 'Mayonnaise',
    shortLabel: 'Mayo',
    kind: 'sauce',
    ringColor: '#C99C22',
    bgColor: '#FFFCEB',
    accentColor: '#F6E8B8',
    imageSrc: '/assets/rakit-box/takoyaki/v3/sauce/sauce-mayo.png',
  },
  'saus-pedas': {
    id: 'saus-pedas',
    label: 'Saus Pedas',
    shortLabel: 'Pedas',
    kind: 'sauce',
    ringColor: '#A11212',
    bgColor: '#FFE8E8',
    accentColor: '#DC2626',
    imageSrc: '/assets/rakit-box/takoyaki/v3/sauce/sauce-pedas.png',
  },
  gochujang: {
    id: 'gochujang',
    label: 'Saus Gochujang',
    shortLabel: 'Gochujang',
    kind: 'sauce',
    ringColor: '#8A1418',
    bgColor: '#FDE8E8',
    accentColor: '#B91C1C',
  },
  'chilli-oil': {
    id: 'chilli-oil',
    label: 'Chilli Oil',
    shortLabel: 'Chilli Oil',
    kind: 'sauce',
    ringColor: '#9A2411',
    bgColor: '#FFF1E8',
    accentColor: '#C93318',
  },
  'saus-dimsum': {
    id: 'saus-dimsum',
    label: 'Saus Dimsum',
    shortLabel: 'Saus Dimsum',
    kind: 'sauce',
    ringColor: '#B8390C',
    bgColor: '#FFF3EB',
    accentColor: '#EA580C',
  },
  'saus-keju': {
    id: 'saus-keju',
    label: 'Saus Keju Creamy',
    shortLabel: 'Saus Keju',
    kind: 'sauce',
    ringColor: '#C47109',
    bgColor: '#FFF8E1',
    accentColor: '#F59E0B',
  },
};

export const TOPPING_CATALOG: Record<string, BuilderToken> = {
  katsuobushi: {
    id: 'katsuobushi',
    label: 'Katsuobushi',
    shortLabel: 'Katsuobushi',
    kind: 'topping',
    ringColor: '#A66D40',
    bgColor: '#FDF3E7',
    accentColor: '#C68658',
    imageSrc: '/assets/rakit-box/takoyaki/v3/toppings/topping-katsuobushi.png',
  },
  nori: {
    id: 'nori',
    label: 'Nori / Aonori',
    shortLabel: 'Nori',
    kind: 'topping',
    ringColor: '#24592F',
    bgColor: '#EEF7F0',
    accentColor: '#3B7F48',
    imageSrc: '/assets/rakit-box/takoyaki/v3/toppings/topping-nori.png',
  },
  wijen: {
    id: 'wijen',
    label: 'Wijen Sangrai',
    shortLabel: 'Wijen',
    kind: 'topping',
    ringColor: '#B58938',
    bgColor: '#FCF6E8',
    accentColor: '#D4A84F',
  },
  'daun-bawang': {
    id: 'daun-bawang',
    label: 'Daun Bawang',
    shortLabel: 'D. Bawang',
    kind: 'topping',
    ringColor: '#327A36',
    bgColor: '#EEF8EE',
    accentColor: '#52A855',
    imageSrc: BUILDER_MEDIA.daunBawang,
  },
  parsley: {
    id: 'parsley',
    label: 'Parsley',
    shortLabel: 'Parsley',
    kind: 'topping',
    ringColor: '#2D6A4F',
    bgColor: '#EBF5F0',
    accentColor: '#40916C',
    imageSrc: BUILDER_MEDIA.parsley,
  },
  'chili-flakes': {
    id: 'chili-flakes',
    label: 'Chili Flakes',
    shortLabel: 'Chili Flake',
    kind: 'topping',
    ringColor: '#B91C1C',
    bgColor: '#FEF2F2',
    accentColor: '#DC2626',
  },
};

const FILLING_STYLE_MAP: Record<
  string,
  {
    id: string;
    shortLabel: string;
    ringColor: string;
    bgColor: string;
    accentColor: string;
    imageSrc?: string;
  }
> = {
  'tako (gurita)': {
    id: 'tako',
    shortLabel: 'Tako',
    ringColor: '#C93838',
    bgColor: '#FFF3F3',
    accentColor: '#E86B6B',
    imageSrc: '/assets/rakit-box/takoyaki/v3/badges/badge-tako.png',
  },
  keju: {
    id: 'keju',
    shortLabel: 'Keju',
    ringColor: '#D99B06',
    bgColor: '#FFFBEB',
    accentColor: '#FACC15',
    imageSrc: '/assets/rakit-box/takoyaki/v3/badges/badge-keju.png',
  },
  beef: {
    id: 'beef',
    shortLabel: 'Beef',
    ringColor: '#A94422',
    bgColor: '#FDF2EC',
    accentColor: '#B84A27',
    imageSrc: '/assets/rakit-box/takoyaki/v3/badges/badge-beef.png',
  },
  crabstick: {
    id: 'crabstick',
    shortLabel: 'Crab',
    ringColor: '#DE473C',
    bgColor: '#FFF1F1',
    accentColor: '#F26B5E',
    imageSrc: '/assets/rakit-box/takoyaki/v3/badges/badge-crabstick.png',
  },
  coklat: {
    id: 'coklat',
    shortLabel: 'Coklat',
    ringColor: '#5B311B',
    bgColor: '#F7EFEA',
    accentColor: '#522E1B',
    imageSrc: BUILDER_MEDIA.badgeCoklat,
  },
  redbean: {
    id: 'redbean',
    shortLabel: 'Redbean',
    ringColor: '#8B2243',
    bgColor: '#FBEFF3',
    accentColor: '#8B2243',
    imageSrc: BUILDER_MEDIA.badgeRedbean,
  },
  'siomay ayam': {
    id: 'siomay-ayam',
    shortLabel: 'Ayam',
    ringColor: '#C97B32',
    bgColor: '#FDF5EB',
    accentColor: '#C27832',
    imageSrc: BUILDER_MEDIA.dimsumAyam,
  },
  'kulit tahu': {
    id: 'kulit-tahu',
    shortLabel: 'K. Tahu',
    ringColor: '#B87C24',
    bgColor: '#FCF6E6',
    accentColor: '#A97724',
    imageSrc: BUILDER_MEDIA.dimsumKulitTahu,
  },
  'siomay nori': {
    id: 'siomay-nori',
    shortLabel: 'Nori',
    ringColor: '#1E522B',
    bgColor: '#EEF8F0',
    accentColor: '#24522E',
    imageSrc: BUILDER_MEDIA.dimsumNori,
  },
  'siomay seafood': {
    id: 'siomay-seafood',
    shortLabel: 'Seafood',
    ringColor: '#D64F43',
    bgColor: '#FFF2F0',
    accentColor: '#D9483B',
    imageSrc: BUILDER_MEDIA.dimsumSeafood,
  },
  hisitkau: {
    id: 'hisitkau',
    shortLabel: 'Hisitkau',
    ringColor: '#8C7A68',
    bgColor: '#FAF3ED',
    accentColor: '#9C6239',
    imageSrc: BUILDER_MEDIA.dimsumHisitkau,
  },
};

function makeFillingToken(label: string): BuilderToken {
  const key = label.trim().toLowerCase();
  const style = FILLING_STYLE_MAP[key] ?? {
    id: key.replace(/[^a-z0-9]+/g, '-'),
    shortLabel: label.split(' ')[0],
    ringColor: '#EAA221',
    bgColor: '#FFF9EC',
    accentColor: '#C92A2A',
  };
  return {
    id: style.id,
    label,
    shortLabel: style.shortLabel,
    kind: 'filling',
    ringColor: style.ringColor,
    bgColor: style.bgColor,
    accentColor: style.accentColor,
    imageSrc: style.imageSrc,
  };
}

function getSaucesForMenu(menu: MenuItem): BuilderToken[] {
  switch (menu.id) {
    case 'takoyaki':
      return [
        SAUCE_CATALOG['saus-takoyaki'],
        SAUCE_CATALOG['saus-tomat'],
        SAUCE_CATALOG.mayonnaise,
        SAUCE_CATALOG['saus-pedas'],
      ];
    case 'okonomiyaki':
      return [
        SAUCE_CATALOG['saus-takoyaki'],
        SAUCE_CATALOG['saus-tomat'],
        SAUCE_CATALOG['saus-pedas'],
        SAUCE_CATALOG.mayonnaise,
      ].map((token) => ({
        ...token,
        imageSrc: OKONOMIYAKI_V1_ASSETS.sauces[token.id] ?? token.imageSrc,
      }));
    case 'topokki':
      return [
        {
          ...SAUCE_CATALOG.gochujang,
          label: 'Saus Gochujang',
          shortLabel: 'Gochujang',
        },
        {
          ...SAUCE_CATALOG['saus-keju'],
          label: 'Saus Creamy Cheese',
          shortLabel: 'Creamy Cheese',
        },
      ];
    case 'corndog':
      return [
        SAUCE_CATALOG['saus-tomat'],
        SAUCE_CATALOG['saus-pedas'],
        SAUCE_CATALOG.mayonnaise,
      ].map((token) => ({
        ...token,
        imageSrc: CORNDOG_V1_ASSETS.sauces[token.id] ?? token.imageSrc,
      }));
    case 'sosis-bakar':
      return [
        SAUCE_CATALOG['saus-tomat'],
        SAUCE_CATALOG['saus-pedas'],
        SAUCE_CATALOG.mayonnaise,
      ].map((token) => ({
        ...token,
        imageSrc: SOSIS_BAKAR_V1_ASSETS.sauces[token.id] ?? token.imageSrc,
      }));
    case 'mac-n-cheese':
      return [];
    case 'bungeoppang':
      return [];
    case 'dimsum':
      return [
        SAUCE_CATALOG['saus-dimsum'],
        SAUCE_CATALOG['saus-tomat'],
        SAUCE_CATALOG['chilli-oil'],
        SAUCE_CATALOG.mayonnaise,
      ].map((token) => ({
        ...token,
        label: token.id === 'mayonnaise' ? 'Mayonaise' : token.label,
        imageSrc: DIMSUM_V1_ASSETS.sauces[token.id] ?? token.imageSrc,
      }));
    default:
      return [
        SAUCE_CATALOG['saus-tomat'],
        SAUCE_CATALOG.mayonnaise,
        SAUCE_CATALOG['saus-pedas'],
      ];
  }
}

function getToppingsForMenu(menu: MenuItem): BuilderToken[] {
  switch (menu.id) {
    case 'takoyaki':
      return [TOPPING_CATALOG.katsuobushi];
    case 'okonomiyaki':
      return [TOPPING_CATALOG.katsuobushi, TOPPING_CATALOG.nori].map((token) => ({
        ...token,
        imageSrc: OKONOMIYAKI_V1_ASSETS.toppings[token.id] ?? token.imageSrc,
      }));
    case 'topokki':
      return [TOPPING_CATALOG.wijen, TOPPING_CATALOG['daun-bawang']].map((token) => ({
        ...token,
        imageSrc: TOPPOKI_V1_ASSETS.toppings[token.id] ?? token.imageSrc,
      }));
    case 'corndog':
      return [
        {
          ...TOPPING_CATALOG['chili-flakes'],
          label: 'Bubuk Cabai',
          shortLabel: 'Bubuk Cabai',
          imageSrc: CORNDOG_V1_ASSETS.toppings['chili-flakes'],
        },
      ];
    case 'mac-n-cheese':
      return [TOPPING_CATALOG.parsley, TOPPING_CATALOG['chili-flakes']].map((token) => ({
        ...token,
        imageSrc: MAC_N_CHEESE_V1_ASSETS.toppings[token.id] ?? token.imageSrc,
      }));
    case 'bungeoppang':
      return [];
    case 'dimsum':
      return [];
    case 'sosis-bakar':
      return [
        {
          ...TOPPING_CATALOG['chili-flakes'],
          label: 'Bubuk Cabai',
          shortLabel: 'Bubuk Cabai',
          imageSrc: SOSIS_BAKAR_V1_ASSETS.toppings['chili-flakes'],
        },
      ];
    default:
      return [TOPPING_CATALOG.katsuobushi, TOPPING_CATALOG.nori];
  }
}

function getFillingsForMenu(menu: MenuItem): BuilderToken[] {
  if (menu.id === 'bungeoppang') {
    return (menu.fillingOptions ?? [])
      .filter((f) => !['mix rasa', 'mix 2 rasa', 'dimsum mix'].includes(f.toLowerCase()))
      .map((label) => {
        const token = makeFillingToken(label);
        return {
          ...token,
          imageSrc: BUNGEOPPANG_V1_ASSETS.fillings[token.id] ?? token.imageSrc,
        };
      });
  }
  if (menu.id === 'dimsum') {
    return (menu.fillingOptions ?? [])
      .filter((f) => !['mix rasa', 'mix 2 rasa', 'dimsum mix'].includes(f.toLowerCase()))
      .map((label) => {
        const token = makeFillingToken(label);
        return {
          ...token,
          imageSrc: DIMSUM_V1_ASSETS.items[token.id] ?? token.imageSrc,
        };
      });
  }
  if (menu.id === 'takoyaki') {
    return (menu.fillingOptions ?? [])
      .filter((f) => !['mix rasa', 'mix 2 rasa', 'dimsum mix'].includes(f.toLowerCase()))
      .map(makeFillingToken);
  }
  return [];
}

function getPackagingForMenu(menuId: string): { type: PackagingType; label: string } {
  switch (menuId) {
    case 'takoyaki':
      return { type: 'takoyaki-box', label: 'Kraft Box Takoyaki' };
    case 'dimsum':
      return { type: 'dimsum-steamer', label: 'Klakat Bambu Dimsum' };
    case 'bungeoppang':
      return { type: 'pastry-box', label: 'Ceramic Plate Bungeoppang' };
    case 'okonomiyaki':
      return { type: 'paper-tray-round', label: 'Japanese Counter Okonomiyaki' };
    case 'topokki':
      return { type: 'bowl-tray', label: 'Korean Street Bowl Toppoki' };
    case 'mac-n-cheese':
      return { type: 'skillet-tray', label: 'Baked Ceramic Mac n Cheese' };
    case 'corndog':
      return { type: 'skewer-tray', label: 'Plate Studio' };
    case 'sosis-bakar':
      return { type: 'skewer-tray', label: 'Grill Counter Sosis Bakar' };
    default:
      return { type: 'takoyaki-box', label: 'Box Khantako' };
  }
}

function getSlotShape(menuId: string): MenuBoxConfig['slotShape'] {
  switch (menuId) {
    case 'takoyaki':
      return 'takoyaki';
    case 'okonomiyaki':
      return 'round-pan';
    case 'dimsum':
      return 'steamer';
    case 'bungeoppang':
      return 'fish';
    case 'topokki':
    case 'mac-n-cheese':
      return 'bowl';
    case 'corndog':
    case 'sosis-bakar':
      return 'skewer';
    default:
      return 'plate';
  }
}

function getTabLabel(menu: MenuItem): string {
  switch (menu.id) {
    case 'mac-n-cheese':
      return 'Mac n Cheese';
    case 'sosis-bakar':
      return 'Sosis Bakar';
    default:
      return menu.name
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase());
  }
}

export function getSlotCountForVariant(menuId: string, variant: MenuVariant): number {
  const label = variant.label.toLowerCase();
  const isiMatch = label.match(/isi\s*(\d+)/);
  if (isiMatch) return Math.max(1, Math.min(20, parseInt(isiMatch[1], 10)));
  const pcsMatch = label.match(/(\d+)\s*pcs/);
  if (pcsMatch) return Math.max(1, Math.min(12, parseInt(pcsMatch[1], 10)));
  if (menuId === 'takoyaki') return 6;
  if (menuId === 'dimsum') return 4;
  if (menuId === 'bungeoppang') return 2;
  return 1;
}

export function getMenuBoxConfig(menuId: string): MenuBoxConfig {
  const menu = MENU_ITEMS.find((m) => m.id === menuId) ?? MENU_ITEMS[0];
  const pkg = getPackagingForMenu(menu.id);
  const fillings = getFillingsForMenu(menu);
  return {
    menu,
    tabLabel: getTabLabel(menu),
    packaging: pkg.type,
    packagingLabel: pkg.label,
    slotShape: getSlotShape(menu.id),
    supportsSlotFillings: fillings.length > 0,
    defaultVariantId: menu.variants[0].id,
    fillings,
    sauces: getSaucesForMenu(menu),
    toppings: getToppingsForMenu(menu),
  };
}

export const ALL_MENU_BOX_CONFIGS: MenuBoxConfig[] = MENU_ITEMS.filter(
  (m) => m.id !== 'sosis-bakar'
).map((m) => getMenuBoxConfig(m.id));

export function summarizeSlots(slots: string[]): string {
  const filled = slots.filter(Boolean);
  if (filled.length === 0) return 'Kosong';
  const counts = new Map<string, number>();
  filled.forEach((label) => {
    counts.set(label, (counts.get(label) ?? 0) + 1);
  });
  return Array.from(counts.entries())
    .map(([label, count]) => (count > 1 ? `${count}× ${label}` : label))
    .join(', ');
}
