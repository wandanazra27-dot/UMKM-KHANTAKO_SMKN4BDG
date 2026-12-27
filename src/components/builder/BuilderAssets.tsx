import React from 'react';
import { BUILDER_MEDIA, type BuilderToken } from './builderConfig';

export interface AssetBadgeProps {
  token: BuilderToken;
  size?: number;
  className?: string;
  imageSrc?: string;
}

const SauceColorSwatch: React.FC<{ token: BuilderToken; size: number }> = ({ token, size }) => (
  <span
    style={{
      width: size,
      height: size,
      borderColor: '#FFFFFF',
      backgroundColor: token.accentColor,
    }}
    className="inline-flex shrink-0 items-center justify-center rounded-full border-[3px] shadow-[0_3px_10px_rgba(22,20,18,0.18)] ring-1 ring-black/10"
    aria-hidden="true"
  >
    <span className="font-mono-receipt text-[9px] font-extrabold tracking-tight text-white/95 uppercase drop-shadow-xs">
      {token.shortLabel.slice(0, 2)}
    </span>
  </span>
);

const ToppingColorSwatch: React.FC<{ token: BuilderToken; size: number }> = ({ token, size }) => (
  <span
    style={{
      width: size,
      height: size,
      borderColor: token.ringColor,
      backgroundColor: token.bgColor,
      color: token.ringColor,
    }}
    className="inline-flex shrink-0 items-center justify-center rounded-full border-2 font-mono-receipt text-[10px] font-extrabold uppercase shadow-sm"
    aria-hidden="true"
  >
    {token.shortLabel.slice(0, 2)}
  </span>
);

export const FillingBadgeIcon: React.FC<AssetBadgeProps> = ({
  token,
  size = 46,
  className = '',
  imageSrc,
}) => {
  const resolvedSrc = imageSrc ?? token.imageSrc;
  return (
    <span
      style={{
        width: size,
        height: size,
        borderColor: token.ringColor,
        backgroundColor: token.bgColor,
      }}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-[2.5px] shadow-[0_3px_8px_rgba(22,20,18,0.22)] ring-1 ring-white/80 ${className}`}
    >
      {resolvedSrc ? (
        <img src={resolvedSrc} alt={token.label} className="h-full w-full scale-110 object-cover" />
      ) : (
        <span className="font-mono-receipt text-[10px] font-extrabold text-[#161412]">
          {token.shortLabel.slice(0, 2)}
        </span>
      )}
    </span>
  );
};

export const SauceBadgeIcon: React.FC<AssetBadgeProps> = ({
  token,
  size = 44,
  className = '',
  imageSrc,
}) => {
  const resolvedSrc = imageSrc ?? token.imageSrc;
  if (resolvedSrc) {
    return (
      <span
        style={{ width: size, height: size, borderColor: token.ringColor }}
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-[2.5px] bg-white shadow-sm ${className}`}
      >
        <img src={resolvedSrc} alt={token.label} className="h-full w-full object-cover" />
      </span>
    );
  }
  return (
    <span className={`inline-flex ${className}`}>
      <SauceColorSwatch token={token} size={size} />
    </span>
  );
};

export const ToppingBadgeIcon: React.FC<AssetBadgeProps> = ({
  token,
  size = 44,
  className = '',
  imageSrc,
}) => {
  const resolvedSrc = imageSrc ?? token.imageSrc;
  if (resolvedSrc) {
    return (
      <span
        style={{ width: size, height: size, borderColor: token.ringColor }}
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-[2.5px] bg-[#FAF3E8] shadow-sm ring-1 ring-white/80 ${className}`}
      >
        <img src={resolvedSrc} alt={token.label} className="h-full w-full scale-110 object-cover" />
      </span>
    );
  }
  return (
    <span className={`inline-flex ${className}`}>
      <ToppingColorSwatch token={token} size={size} />
    </span>
  );
};

export const BuilderTokenBadge: React.FC<AssetBadgeProps> = (props) => {
  if (props.token.kind === 'sauce') return <SauceBadgeIcon {...props} />;
  if (props.token.kind === 'topping') return <ToppingBadgeIcon {...props} />;
  return <FillingBadgeIcon {...props} />;
};

/**
 * REAL-PHOTO TOPPING & SAUCE ACCENT SCATTER (for Takoyaki & Dish Plates)
 * Renders ONLY real photographed flakes (`top-katsuobushi.jpg`, `top-nori.jpg`, `top-daun-bawang.jpg`, `top-parsley.jpg`)
 * or glossy sauce glaze patches when user actively selects them! Zero on initial plain state.
 */
export const RealDishGarnishLayer: React.FC<{
  sauceIds: string[];
  toppingIds: string[];
  variant?: 'ball' | 'plate';
}> = ({ sauceIds, toppingIds, variant = 'plate' }) => {
  if (sauceIds.length === 0 && toppingIds.length === 0) return null;

  const isBall = variant === 'ball';
  const size = isBall ? 'h-9 w-9' : 'h-24 w-24';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-full"
    >
      {/* Sauce glaze layer for ball/plate dishes without pre-baked sauce images */}
      {sauceIds.includes('saus-takoyaki') && (
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse 68% 54% at 50% 44%, rgba(72,26,8,0.72) 0%, rgba(72,26,8,0.35) 52%, transparent 78%)',
          }}
        />
      )}
      {sauceIds.includes('saus-tomat') && (
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse 56% 42% at 45% 48%, rgba(204,32,26,0.62) 0%, transparent 75%)',
          }}
        />
      )}
      {sauceIds.includes('saus-pedas') && (
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse 58% 44% at 55% 52%, rgba(185,20,16,0.6) 0%, transparent 75%)',
          }}
        />
      )}
      {sauceIds.includes('saus-keju') && (
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse 64% 52% at 50% 50%, rgba(246,184,32,0.52) 0%, transparent 76%)',
          }}
        />
      )}
      {sauceIds.includes('mayonnaise') && (
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'linear-gradient(125deg, transparent 28%, rgba(255,249,224,0.82) 30%, rgba(255,249,224,0.82) 34%, transparent 36%, transparent 48%, rgba(255,249,224,0.82) 50%, rgba(255,249,224,0.82) 54%, transparent 56%, transparent 66%, rgba(255,249,224,0.78) 68%, rgba(255,249,224,0.78) 72%, transparent 74%)',
            maskImage: 'radial-gradient(circle, black 38%, transparent 72%)',
            WebkitMaskImage: 'radial-gradient(circle, black 38%, transparent 72%)',
          }}
        />
      )}

      {/* Real macro topping photographs */}
      {toppingIds.includes('katsuobushi') && (
        <img
          src={BUILDER_MEDIA.katsuobushi}
          alt=""
          className={`absolute rounded-full object-cover opacity-90 shadow-sm ${size}`}
          style={{
            maskImage: 'radial-gradient(circle, black 36%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(circle, black 36%, transparent 70%)',
          }}
        />
      )}
      {toppingIds.includes('nori') && (
        <img
          src={BUILDER_MEDIA.nori}
          alt=""
          className={`absolute rounded-full object-cover opacity-85 ${isBall ? 'h-7 w-7' : 'h-20 w-20'}`}
          style={{
            maskImage: 'radial-gradient(circle, black 34%, transparent 68%)',
            WebkitMaskImage: 'radial-gradient(circle, black 34%, transparent 68%)',
          }}
        />
      )}
      {toppingIds.includes('daun-bawang') && (
        <img
          src={BUILDER_MEDIA.daunBawang}
          alt=""
          className={`absolute rounded-full object-cover opacity-90 ${isBall ? 'h-7 w-7' : 'h-20 w-20'}`}
          style={{
            maskImage: 'radial-gradient(circle, black 34%, transparent 68%)',
            WebkitMaskImage: 'radial-gradient(circle, black 34%, transparent 68%)',
          }}
        />
      )}
      {toppingIds.includes('parsley') && (
        <img
          src={BUILDER_MEDIA.parsley}
          alt=""
          className={`absolute rounded-full object-cover opacity-80 ${isBall ? 'h-7 w-7' : 'h-20 w-20'}`}
          style={{
            maskImage: 'radial-gradient(circle, black 34%, transparent 68%)',
            WebkitMaskImage: 'radial-gradient(circle, black 34%, transparent 68%)',
          }}
        />
      )}
      {toppingIds.includes('wijen') && (
        <span
          className="absolute inset-0 rounded-full opacity-95"
          style={{
            backgroundImage:
              'radial-gradient(circle at 38% 44%, #F7E5B8 1.5px, transparent 2.2px), radial-gradient(circle at 54% 34%, #EAD094 1.5px, transparent 2.2px), radial-gradient(circle at 62% 52%, #F7E5B8 1.6px, transparent 2.3px), radial-gradient(circle at 46% 62%, #EAD094 1.5px, transparent 2.2px), radial-gradient(circle at 58% 66%, #F7E5B8 1.4px, transparent 2px)',
          }}
        />
      )}
      {toppingIds.includes('chili-flakes') && (
        <span
          className="absolute inset-0 rounded-full opacity-95"
          style={{
            backgroundImage:
              'radial-gradient(circle at 40% 42%, #B91C1C 2px, transparent 2.8px), radial-gradient(circle at 58% 38%, #DC2626 2.2px, transparent 3px), radial-gradient(circle at 60% 58%, #991B1B 2px, transparent 2.8px), radial-gradient(circle at 44% 62%, #DC2626 2px, transparent 2.8px), radial-gradient(circle at 52% 50%, #B91C1C 1.8px, transparent 2.6px)',
          }}
        />
      )}
    </div>
  );
};

/**
 * REAL STUDIO TAKOYAKI BALL INSIDE FLUTED PAPER CUP (DonatKoe-inspired!)
 * Plain at start, dynamically updates when ANY sauce or topping is clicked!
 */
export const RealTakoyakiBall: React.FC<{
  filling?: BuilderToken;
  sauceIds: string[];
  toppingIds: string[];
  compact?: boolean;
}> = ({ filling, sauceIds, toppingIds, compact = false }) => {
  const badgeSize = compact ? 18 : 22;
  const ballClass = compact ? 'h-10 w-10' : 'h-[56px] w-[56px] sm:h-[60px] sm:w-[60px]';

  return (
    <div className="relative flex flex-col items-center justify-end select-none">
      {filling && (
        <div
          className={`pointer-events-none relative z-30 flex flex-col items-center ${
            compact ? '-mb-2' : '-mb-2.5'
          }`}
        >
          <FillingBadgeIcon token={filling} size={badgeSize} className="border-2 shadow-md" />
          <div className={`w-[2px] rounded-full bg-[#C9A87A] ${compact ? 'h-2' : 'h-2.5'}`} />
        </div>
      )}

      <div className="relative flex items-center justify-center">
        {/* White fluted paper liner cup beneath ball (like DonatKoe!) */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-1 rounded-full border border-dashed border-[#D6C8B4] bg-[#FFFDF8]/95 shadow-sm ${
            compact ? 'h-10 w-10' : 'h-[58px] w-[58px]'
          }`}
        />
        <div className={`relative z-10 overflow-hidden rounded-full shadow-md ${ballClass}`}>
          <img
            src={BUILDER_MEDIA.takoyakiPlain}
            alt={filling ? `Takoyaki ${filling.label}` : 'Takoyaki'}
            className="h-full w-full scale-[1.48] object-cover"
          />
          <RealDishGarnishLayer sauceIds={sauceIds} toppingIds={toppingIds} variant="ball" />
        </div>
      </div>

      {filling && (
        <span className="mt-1 font-mono-receipt text-[7.5px] leading-none font-bold text-[#FFF8E8] drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.85)] uppercase">
          {filling.shortLabel}
        </span>
      )}
    </div>
  );
};

/** Real single Dimsum piece inside Bamboo Steamer */
export const RealDimsumPiece: React.FC<{
  filling: BuilderToken;
  sauceIds: string[];
  toppingIds: string[];
}> = ({ filling, sauceIds, toppingIds }) => (
  <div className="relative flex flex-col items-center select-none">
    <div className="relative flex items-center justify-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1 h-3 w-14 rounded-full bg-[#4A3219]/30 blur-[4px]"
      />
      <div className="relative h-[68px] w-[68px] overflow-hidden rounded-full shadow-[0_6px_12px_rgba(40,22,8,0.22)] sm:h-[74px] sm:w-[74px]">
        <img
          src={filling.imageSrc ?? BUILDER_MEDIA.dimsumAyam}
          alt={filling.label}
          className="h-full w-full scale-[1.18] object-cover"
        />
        <RealDishGarnishLayer sauceIds={sauceIds} toppingIds={toppingIds} variant="ball" />
      </div>
    </div>
    <span className="mt-1.5 font-mono-receipt text-[8.5px] font-bold tracking-wide text-[#5A3921] uppercase">
      {filling.shortLabel}
    </span>
  </div>
);

/** Real cracked Bungeoppang pastry piece inside Kraft Box */
export const RealBungeoppangPiece: React.FC<{ filling: BuilderToken }> = ({ filling }) => {
  const photo =
    filling.id === 'coklat'
      ? BUILDER_MEDIA.bungeoppangCoklat
      : filling.id === 'keju'
        ? BUILDER_MEDIA.bungeoppangKeju
        : BUILDER_MEDIA.bungeoppangRedbean;

  return (
    <div className="relative flex flex-col items-center select-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 h-3.5 w-16 rounded-full bg-[#3A1F0A]/42 blur-[4px]"
      />
      <div className="relative h-[106px] w-[82px] overflow-hidden rounded-2xl shadow-[0_8px_14px_rgba(38,18,6,0.38)]">
        <img src={photo} alt={`Bungeoppang ${filling.label}`} className="h-full w-full object-cover" />
      </div>
      <span className="mt-1.5 font-mono-receipt text-[8.5px] font-bold tracking-wider text-[#FFF8EC] drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)] uppercase">
        {filling.shortLabel}
      </span>
    </div>
  );
};
