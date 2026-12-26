import React, { useEffect, useState } from 'react';
import { XianYuanCompanionDef } from '../types/game';

interface XianYuanPortraitProps {
  companion: XianYuanCompanionDef;
  variant?: 'avatar' | 'full' | 'medallion';
  locked?: boolean;
  floating?: boolean;
  burstSeq?: number;
  className?: string;
  forceFallback?: boolean;
}

export const XianYuanPortrait: React.FC<XianYuanPortraitProps> = ({
  companion,
  variant = 'avatar',
  locked = false,
  floating = false,
  burstSeq = 0,
  className = '',
  forceFallback = false,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [companion.portraitUrl]);

  const useFallback = forceFallback || imgError || !companion.portraitUrl;

  const isCircle = variant === 'avatar' || variant === 'medallion';
  const charSizeClass =
    variant === 'full'
      ? 'text-7xl sm:text-8xl'
      : variant === 'medallion'
        ? 'text-xl'
        : 'text-3xl';

  return (
    <div
      className={`relative overflow-hidden select-none ${
        isCircle ? 'rounded-full' : 'rounded-[6px]'
      } ${floating && !locked ? 'animate-cultivate-float' : ''} ${className}`}
      style={{
        background: locked
          ? 'linear-gradient(155deg, #d7d2c8 0%, #bfb8aa 100%)'
          : companion.themePalette.bgGradient,
        boxShadow:
          variant === 'full' && !locked
            ? `0 10px 32px ${companion.themePalette.glowRgba}`
            : undefined,
      }}
    >
      {/* Subtle Xuan-paper radial backlight for full portrait */}
      {variant === 'full' && !locked && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 38%, ${companion.themePalette.glowRgba} 0%, transparent 68%)`,
          }}
        />
      )}

      {!useFallback ? (
        <>
          <img
            src={companion.portraitUrl}
            alt={locked ? `未解鎖仙友・${companion.title}` : `${companion.name}・${companion.title}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover object-top transition-all duration-300 ${
              locked ? 'brightness-0 opacity-40' : ''
            }`}
          />
          {locked && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(247,242,231,0.16),rgba(31,36,33,0.22))]"
            >
              <span className="pointer-events-none absolute h-[74%] w-[74%] rounded-full border border-dashed border-[#f7f2e7]/40" />
              <span className={`font-calligraphy relative z-10 leading-none text-[#f7f2e7]/65 drop-shadow-sm ${charSizeClass}`}>
                {companion.emblemChar}
              </span>
              {variant === 'full' && (
                <span className="mt-2 rounded-[2px] border border-[#f7f2e7]/35 bg-[#1f2421]/35 px-2 py-0.5 text-[10px] tracking-[0.22em] text-[#f7f2e7]/80">
                  仙緣未啟
                </span>
              )}
            </div>
          )}
        </>
      ) : (
        <div
          data-portrait-fallback="true"
          aria-label={locked ? `未解鎖仙友・${companion.title}` : `${companion.name} 水墨立繪`}
          className={`relative flex h-full w-full flex-col items-center justify-center ${
            locked ? 'opacity-45 grayscale' : ''
          }`}
        >
          {/* Decorative ink halo circle behind surname emblem */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute h-[74%] w-[74%] rounded-full border border-dashed"
            style={{
              borderColor: locked ? 'rgba(31,36,33,0.35)' : companion.themePalette.borderColor,
            }}
          />
          <span
            className={`font-calligraphy relative z-10 leading-none ${charSizeClass}`}
            style={{
              color: locked ? '#1f2421' : companion.themeColor,
              textShadow: locked ? 'none' : '0 2px 10px rgba(255,255,255,0.8)',
            }}
          >
            {companion.emblemChar}
          </span>
          {variant === 'full' && !locked && (
            <span
              className="mt-2 rounded-[2px] border px-2 py-0.5 text-[11px] tracking-[0.2em]"
              style={{
                borderColor: companion.themePalette.borderColor,
                color: companion.themeColor,
                backgroundColor: 'rgba(255,252,245,0.72)',
              }}
            >
              {companion.name}
            </span>
          )}
        </div>
      )}

      {/* Spirit-light resonance burst on Talk / Dual Cultivate */}
      {burstSeq > 0 && !locked && (
        <span
          key={burstSeq}
          aria-hidden="true"
          className="animate-tap-ripple pointer-events-none absolute inset-2 z-20 rounded-full border-2"
          style={{
            borderColor: companion.themeColor,
            boxShadow: `0 0 22px ${companion.themePalette.glowRgba}`,
          }}
        />
      )}
    </div>
  );
};
