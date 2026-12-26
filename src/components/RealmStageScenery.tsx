import React from 'react';
import { RealmVisualStageConfig } from '../data/realmVisuals';

interface RealmStageSceneryProps {
  stage: RealmVisualStageConfig;
  resonanceSeq?: number;
}

const CHAOS_RUNES = [
  { glyph: '道', x: 16, y: 66, delay: '0s', drift: '8px' },
  { glyph: '玄', x: 82, y: 60, delay: '1.1s', drift: '-10px' },
  { glyph: '太', x: 24, y: 36, delay: '2.2s', drift: '6px' },
  { glyph: '極', x: 76, y: 32, delay: '0.6s', drift: '-8px' },
  { glyph: '鴻', x: 12, y: 48, delay: '3.1s', drift: '10px' },
  { glyph: '蒙', x: 88, y: 46, delay: '1.8s', drift: '-6px' },
];

const STAR_POINTS = [
  { x: 12, y: 14, r: 1.5, delay: '0s' },
  { x: 24, y: 26, r: 1.1, delay: '0.7s' },
  { x: 38, y: 12, r: 1.7, delay: '1.3s' },
  { x: 52, y: 19, r: 1.2, delay: '2.1s' },
  { x: 67, y: 11, r: 1.8, delay: '0.4s' },
  { x: 78, y: 24, r: 1.3, delay: '1.6s' },
  { x: 89, y: 16, r: 1.6, delay: '2.6s' },
  { x: 18, y: 42, r: 1.0, delay: '1.9s' },
  { x: 84, y: 40, r: 1.2, delay: '0.9s' },
  { x: 31, y: 34, r: 1.1, delay: '2.4s' },
  { x: 71, y: 33, r: 1.4, delay: '1.1s' },
];

export const RealmStageScenery: React.FC<RealmStageSceneryProps> = ({
  stage,
  resonanceSeq = 0,
}) => {
  const b = stage.backdrop;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden transition-colors duration-700"
      style={{
        background: `linear-gradient(180deg, ${b.skyTop} 0%, ${b.skyMid} 52%, ${b.skyBottom} 100%)`,
      }}
    >
      {/* Celestial Sun / Moon / Dusk Halo */}
      <div
        className="absolute left-1/2 top-[12%] h-52 w-52 -translate-x-1/2 rounded-full transition-all duration-700 sm:h-64 sm:w-64"
        style={{
          background: `radial-gradient(circle, ${b.sunOrMoonGlow} 0%, transparent 72%)`,
        }}
      />

      {/* STAGE 1: Mortal Ink Bamboo Silhouette & Soft Paper Fog */}
      {stage.id === 'mortal_ink' && (
        <>
          <svg
            viewBox="0 0 640 320"
            preserveAspectRatio="none"
            className="animate-ribbon-sway absolute left-0 top-0 h-full w-40 opacity-32"
          >
            <g stroke="#2d3b34" strokeLinecap="round" fill="none">
              <path d="M 28 320 Q 34 210 26 90 Q 24 45 32 10" strokeWidth="3.2" />
              <path d="M 48 320 Q 52 225 46 120 Q 44 70 54 32" strokeWidth="2.2" />
              <path d="M 27 140 L 58 122 M 28 96 L 62 76 M 47 175 L 76 158" strokeWidth="1.6" />
              <ellipse cx="64" cy="119" rx="12" ry="2.6" transform="rotate(-18 64 119)" fill="#2d3b34" />
              <ellipse cx="68" cy="73" rx="11" ry="2.4" transform="rotate(-22 68 73)" fill="#2d3b34" />
              <ellipse cx="80" cy="156" rx="10" ry="2.2" transform="rotate(-14 80 156)" fill="#2d3b34" />
            </g>
          </svg>
          <svg
            viewBox="0 0 640 320"
            preserveAspectRatio="none"
            className="animate-ribbon-sway absolute right-0 top-0 h-full w-36 opacity-20"
            style={{ animationDelay: '1.2s' }}
          >
            <g stroke="#2d3b34" strokeLinecap="round" fill="none">
              <path d="M 604 320 Q 598 205 606 88 Q 608 42 598 14" strokeWidth="2.8" />
              <path d="M 605 128 L 574 110 M 604 82 L 572 64" strokeWidth="1.5" />
              <ellipse cx="568" cy="107" rx="11" ry="2.4" transform="rotate(18 568 107)" fill="#2d3b34" />
              <ellipse cx="566" cy="62" rx="10" ry="2.2" transform="rotate(20 566 62)" fill="#2d3b34" />
            </g>
          </svg>
        </>
      )}

      {/* STAGE 2: Spirit Dusk Amber Setting Sun + Rising Mist Sea */}
      {stage.id === 'spirit_dusk' && (
        <div
          className="absolute right-[18%] top-[18%] h-24 w-24 rounded-full opacity-75 blur-[1px]"
          style={{
            background: 'radial-gradient(circle, #ffe8b8 0%, #eba649 52%, rgba(235,166,73,0) 76%)',
          }}
        />
      )}

      {/* STAGE 3: Star Dao Night Sky + Twinkling Stars */}
      {stage.id === 'star_dao' && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 opacity-65"
            style={{
              background:
                'radial-gradient(ellipse at 28% 24%, rgba(124, 174, 214, 0.24) 0%, transparent 52%), radial-gradient(ellipse at 74% 32%, rgba(154, 126, 224, 0.22) 0%, transparent 56%)',
            }}
          />
          {STAR_POINTS.map((st, idx) => (
            <span
              key={idx}
              className="animate-star-twinkle absolute rounded-full bg-[#fff7dc]"
              style={{
                left: `${st.x}%`,
                top: `${st.y}%`,
                width: `${st.r * 2.2}px`,
                height: `${st.r * 2.2}px`,
                animationDelay: st.delay,
                boxShadow: '0 0 6px rgba(188, 232, 245, 0.85)',
              }}
            />
          ))}
        </div>
      )}

      {/* STAGE 4: Tribulation Cloud Churning Thunderclouds & Sky Lightning */}
      {stage.id === 'tribulation_cloud' && (
        <div className="absolute inset-0">
          {/* Heavy top storm clouds */}
          <svg
            viewBox="0 0 640 160"
            preserveAspectRatio="none"
            className="animate-cloud-slow absolute -left-[8%] top-0 h-32 w-[116%] opacity-80"
          >
            <path
              d="M0,0 L640,0 L640,68 C570,95 495,55 415,88 C335,118 245,62 155,90 C85,112 35,76 0,88 Z"
              fill="#110d16"
            />
            <path
              d="M0,0 L640,0 L640,46 C550,74 460,42 360,68 C265,92 175,46 80,70 C40,80 15,62 0,66 Z"
              fill="#2e2336"
              opacity="0.72"
            />
          </svg>
          {/* Distant sky lightning flash overlay + bolts */}
          <div
            className="animate-sky-lightning absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 72% 24%, rgba(255, 226, 134, 0.36) 0%, rgba(186, 146, 255, 0.16) 40%, transparent 70%)',
            }}
          />
          <svg
            viewBox="0 0 640 320"
            preserveAspectRatio="none"
            className="animate-sky-lightning absolute inset-0 h-full w-full"
          >
            <path
              d="M 485 12 L 462 72 L 484 78 L 448 148 L 466 152 L 434 214"
              fill="none"
              stroke="#ffe794"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M 142 18 L 158 66 L 140 72 L 166 132"
              fill="none"
              stroke="#cfb2ff"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}

      {/* STAGE 5: Immortal Realm (真仙以上) — God Rays, Floating Islands, Cloud Palace, Iridescent Clouds */}
      {stage.isImmortalRealm && (
        <div className="absolute inset-0">
          {/* Golden God Rays streaming down */}
          <div
            className="animate-god-ray absolute -top-8 left-[16%] h-[120%] w-24 opacity-45"
            style={{
              background:
                'linear-gradient(180deg, rgba(255, 232, 152, 0.56) 0%, rgba(255, 240, 194, 0.18) 55%, transparent 90%)',
            }}
          />
          <div
            className="animate-god-ray absolute -top-8 left-[46%] h-[120%] w-32 opacity-50"
            style={{
              animationDelay: '1.8s',
              background:
                'linear-gradient(180deg, rgba(255, 236, 168, 0.62) 0%, rgba(255, 244, 210, 0.22) 60%, transparent 92%)',
            }}
          />
          <div
            className="animate-god-ray absolute -top-8 right-[14%] h-[120%] w-20 opacity-40"
            style={{
              animationDelay: '3.2s',
              background:
                'linear-gradient(180deg, rgba(162, 232, 218, 0.38) 0%, rgba(255, 236, 178, 0.16) 55%, transparent 90%)',
            }}
          />

          {/* Distant Golden-Roofed Cloud Palaces & Floating Immortal Islands flanking the cultivator */}
          <svg
            viewBox="0 0 640 280"
            preserveAspectRatio="none"
            className="absolute inset-x-0 top-[14%] h-40 w-full opacity-75"
          >
            {/* Left Floating Immortal Island with Golden Cloud Pavilion */}
            <g className="animate-island-hover" style={{ transformOrigin: '108px 98px' }}>
              <path
                d="M 48 102 Q 108 78 168 102 L 138 152 Q 108 165 78 152 Z"
                fill="#80aca0"
                opacity="0.86"
              />
              <g fill="#cfa03e" opacity="0.9">
                <path d="M 76 96 L 108 74 L 140 96 Q 108 90 76 96 Z" />
                <path d="M 86 108 L 108 90 L 130 108 Q 108 104 86 108 Z" />
                <rect x="94" y="106" width="28" height="14" opacity="0.8" />
                <rect x="106" y="64" width="4" height="12" />
              </g>
              <path d="M 110 112 L 110 162" stroke="#fffdf7" strokeWidth="2.6" strokeDasharray="6 4" opacity="0.88" />
            </g>
            {/* Right Floating Immortal Island with Immortal Spire */}
            <g className="animate-island-hover" style={{ animationDelay: '2.2s', transformOrigin: '532px 90px' }}>
              <path
                d="M 474 92 Q 532 70 590 92 L 560 138 Q 532 150 504 138 Z"
                fill="#76a397"
                opacity="0.84"
              />
              <g fill="#cfa03e" opacity="0.88">
                <path d="M 504 86 L 532 66 L 560 86 Q 532 82 504 86 Z" />
                <rect x="520" y="85" width="24" height="14" opacity="0.78" />
                <rect x="530" y="56" width="4" height="11" />
              </g>
              <path d="M 520 102 L 520 144" stroke="#fffdf7" strokeWidth="2" strokeDasharray="5 4" opacity="0.82" />
            </g>
            {/* Distant high-altitude heavenly gate silhouette */}
            <g transform="translate(424, 18)" fill="#d6ad56" opacity="0.52">
              <path d="M 0 28 L 28 10 L 56 28 Z" />
              <rect x="16" y="28" width="24" height="14" />
            </g>
          </svg>

          {/* Iridescent Auspicious Mist Band */}
          <div
            className="animate-cloud-slow absolute inset-x-0 bottom-[22%] h-24 opacity-55"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,222,188,0.45) 0%, rgba(164,232,216,0.42) 38%, rgba(255,242,186,0.52) 72%, rgba(242,202,226,0.38) 100%)',
              filter: 'blur(12px)',
            }}
          />
        </div>
      )}

      {/* STAGE 6: Chaos Primordial (混元無極以上) — Void Cosmos, Hongmeng Purple Nebula, Giant Taiji Silhouette & Dao Runes */}
      {stage.isChaosRealm && (
        <div
          key={`chaos-res-${resonanceSeq > 0 ? resonanceSeq : 0}`}
          className={`absolute inset-0 ${resonanceSeq > 0 ? 'animate-dao-resonance' : ''}`}
        >
          {/* Swirling Hongmeng Purple-Gold Cosmic Nebulae */}
          <div
            className="animate-cloud-slow absolute -inset-x-10 top-0 h-full opacity-75"
            style={{
              background:
                'radial-gradient(ellipse at 30% 35%, rgba(168, 98, 248, 0.28) 0%, transparent 55%), radial-gradient(ellipse at 72% 62%, rgba(242, 192, 78, 0.22) 0%, transparent 56%)',
            }}
          />

          {/* Semi-transparent Galaxy Spiral Vortex */}
          <svg
            viewBox="0 0 400 400"
            className="animate-chaos-vortex absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 opacity-34 sm:h-[420px] sm:w-[420px]"
            style={{
              animationDuration: resonanceSeq > 0 ? '26s' : '38s',
            }}
          >
            <defs>
              <linearGradient id="chaosSpiralGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#d79eff" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#ffd772" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#5c2d9e" stopOpacity="0.1" />
              </linearGradient>
            </defs>
            <g fill="none" stroke="url(#chaosSpiralGrad)" strokeLinecap="round">
              <path d="M 200 200 C 235 160, 295 190, 285 245 C 272 315, 165 325, 125 255 C 80 175, 155 75, 255 92 C 350 108, 378 235, 315 315" strokeWidth="3.2" />
              <path d="M 200 200 C 165 240, 105 210, 115 155 C 128 85, 235 75, 275 145 C 320 225, 245 325, 145 308 C 50 292, 22 165, 85 85" strokeWidth="2.8" />
            </g>
          </svg>

          {/* Faint Giant Taiji / Wuji Yin-Yang Silhouette rotating serenely in cosmic center */}
          <svg
            viewBox="0 0 240 240"
            className="animate-spin-reverse-slow absolute left-1/2 top-1/2 h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2 opacity-22 sm:h-[340px] sm:w-[340px]"
            style={{
              animationDuration: resonanceSeq > 0 ? '20s' : '32s',
            }}
          >
            <circle cx="120" cy="120" r="108" fill="none" stroke="#f5cb5c" strokeWidth="1.8" strokeDasharray="8 6" />
            <circle cx="120" cy="120" r="88" fill="#1b112c" stroke="#cf95ff" strokeWidth="2" opacity="0.65" />
            <path
              d="M 120 32 A 88 88 0 0 1 120 208 A 44 44 0 0 1 120 120 A 44 44 0 0 0 120 32 Z"
              fill="#e8bc58"
              opacity="0.52"
            />
            <circle cx="120" cy="76" r="10" fill="#e8bc58" opacity="0.72" />
            <circle cx="120" cy="164" r="10" fill="#1b112c" opacity="0.85" />
          </svg>

          {/* Starfield & Cosmic Sparks */}
          {STAR_POINTS.map((st, idx) => (
            <span
              key={`chaos-star-${idx}`}
              className="animate-star-twinkle absolute rounded-full"
              style={{
                left: `${st.x}%`,
                top: `${st.y}%`,
                width: `${st.r * 2.4}px`,
                height: `${st.r * 2.4}px`,
                animationDelay: st.delay,
                backgroundColor: idx % 2 === 0 ? '#ffd876' : '#dab0ff',
                boxShadow: '0 0 8px rgba(218, 176, 255, 0.85)',
              }}
            />
          ))}

          {/* Floating Fracturing & Reforming Dao Runes */}
          {CHAOS_RUNES.map((rn, idx) => (
            <span
              key={`rune-${idx}`}
              className="animate-rune-reform font-calligraphy absolute text-base select-none sm:text-lg"
              style={
                {
                  left: `${rn.x}%`,
                  top: `${rn.y}%`,
                  animationDelay: rn.delay,
                  '--drift-x': rn.drift,
                  color: idx % 2 === 0 ? '#ffd978' : '#d59eff',
                  textShadow: '0 0 10px rgba(208, 146, 255, 0.72)',
                } as React.CSSProperties
              }
            >
              {rn.glyph}
            </span>
          ))}
        </div>
      )}

      {/* Layered Ink-Wash Mountain Silhouettes */}
      <svg
        viewBox="0 0 640 240"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-44 w-full opacity-42 transition-all duration-700"
      >
        <path
          d="M0,152 C110,92 215,172 340,104 C465,36 555,134 640,94 L640,240 L0,240 Z"
          fill={b.mountainFar}
        />
        <path
          d="M0,185 C140,136 270,202 420,148 C525,112 585,168 640,150 L640,240 L0,240 Z"
          fill={b.mountainMid}
        />
        <path
          d="M0,214 C160,186 320,228 490,196 C570,182 612,212 640,205 L640,240 L0,240 Z"
          fill={b.mountainNear}
          opacity="0.55"
        />
      </svg>

      {/* Flowing Cloud Sea Strip */}
      <svg
        viewBox="0 0 720 120"
        preserveAspectRatio="none"
        className="animate-cloud-slow absolute -left-[12%] bottom-2 h-24 w-[124%] opacity-72"
      >
        <path
          d="M0,66 C110,22 225,88 355,44 C485,4 595,78 720,38 L720,120 L0,120 Z"
          fill={b.cloudFill}
        />
      </svg>

      {/* Soft Foreground Mist Veil blending bottom horizon */}
      <div
        className="absolute inset-x-0 bottom-0 h-20 transition-colors duration-700"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${b.mistTint} 100%)`,
        }}
      />
    </div>
  );
};
