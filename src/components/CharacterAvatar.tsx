import React, { useEffect, useId, useState } from 'react';
import { CostumeSlot, Rarity } from '../types/game';
import { COSTUME_BY_ID, STARTER_COSTUME_IDS } from '../data/costumes';
import { RARITY_RANK } from '../data/rarities';
import {
  getRealmVisualStage,
  getRealmVisualStageById,
  RealmVisualStageId,
} from '../data/realmVisuals';

// Static registry of transparent WebP character/costume assets in /public/assets/characters/*.webp.
// Served directly from public/ (no duplicate hashed copies in dist/) with safe onError fallback.
const BASE_MEDITATE_SRC = '/assets/characters/base_meditate.webp';

const AVAILABLE_CHARACTER_WEBP_IDS = new Set([
  'base_meditate',
  // Robes (道袍／法衣)
  'robe_qingshan',
  'robe_qinglian',
  'robe_yuyi',
  'robe_demon_armor',
  'robe_honglian',
  'robe_zijin_di',
  'robe_taichu',
  'robe_hongmeng',
  // Back aspects (法相／背飾)
  'back_ink_moon',
  'back_qinglian_wheel',
  'back_jade_wings',
  'back_thousand_swords',
  'back_rank_supreme',
  'back_golden_dragon',
  'back_chaos_yinyang',
  'back_jiupin_lotus',
  // Ground auras (靈陣／腳下光環)
  'aura_starter_ink',
  'aura_bagua',
  'aura_ascend_cloud',
  'aura_crimson_lotus',
  'aura_taigu_compass',
  'aura_emperor_seal',
  'aura_eternal_dao',
  'aura_hongmeng_astrolabe',
]);

const SPINNING_BACK_IDS = new Set([
  'back_qinglian_wheel',
  'back_thousand_swords',
  'back_rank_supreme',
  'back_chaos_yinyang',
  'back_jiupin_lotus',
]);

export interface CharacterAvatarProps {
  equippedCostumes?: Partial<Record<CostumeSlot, string>>;
  realmIndex?: number;
  visualStageOverride?: RealmVisualStageId | null;
  pose?: 'meditate' | 'combat' | 'portrait';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isAttacking?: boolean;
  isHit?: boolean;
  flareSeq?: number;
  pulseSeq?: number;
  realmAccent?: string;
  avatarSrc?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CharacterAvatarProps['size']>, string> = {
  xs: 'h-10 w-10',
  sm: 'h-16 w-16',
  md: 'h-32 w-32',
  lg: 'h-48 w-48 sm:h-56 sm:w-56',
  xl: 'h-64 w-64 sm:h-[300px] sm:w-[300px]',
};

function getTierRank(rarity?: Rarity): number {
  return rarity ? RARITY_RANK[rarity] ?? 4 : 4;
}

const TAP_ABSORB_VECTORS = [
  { bx: '-76px', by: '-44px', delay: '0ms' },
  { bx: '78px', by: '-40px', delay: '30ms' },
  { bx: '-88px', by: '22px', delay: '45ms' },
  { bx: '86px', by: '26px', delay: '15ms' },
  { bx: '-36px', by: '-84px', delay: '35ms' },
  { bx: '42px', by: '-80px', delay: '50ms' },
  { bx: '-44px', by: '68px', delay: '20ms' },
  { bx: '46px', by: '66px', delay: '40ms' },
];

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  equippedCostumes,
  realmIndex = 0,
  visualStageOverride = null,
  pose = 'meditate',
  size = 'lg',
  isAttacking = false,
  isHit = false,
  flareSeq = 0,
  pulseSeq = 0,
  realmAccent,
  avatarSrc,
  className = '',
}) => {
  const rawUid = useId();
  const uid = rawUid.replace(/:/g, '_');

  const robeId = equippedCostumes?.robe ?? '';
  const backId = equippedCostumes?.back ?? '';
  const auraId = equippedCostumes?.aura ?? '';

  const equippedRobe = robeId ? COSTUME_BY_ID[robeId] : undefined;
  const equippedBack = backId ? COSTUME_BY_ID[backId] : undefined;
  const equippedAura = auraId ? COSTUME_BY_ID[auraId] : undefined;

  // Fallback costume defs for palette/SVG safety when a slot is unequipped
  const robe = equippedRobe ?? COSTUME_BY_ID[STARTER_COSTUME_IDS.robe];
  const back = equippedBack ?? COSTUME_BY_ID[STARTER_COSTUME_IDS.back];
  const aura = equippedAura ?? COSTUME_BY_ID[STARTER_COSTUME_IDS.aura];

  const visualStage = visualStageOverride
    ? getRealmVisualStageById(visualStageOverride)
    : getRealmVisualStage(realmIndex);
  const fx = visualStage.avatarEffects;

  const robeRank = equippedRobe ? getTierRank(equippedRobe.rarity) : 4;
  const backRank = equippedBack ? getTierRank(equippedBack.rarity) : 4;
  const auraRank = equippedAura ? getTierRank(equippedAura.rarity) : 4;
  const maxRank = Math.max(robeRank, backRank, auraRank);

  const isImmortalPlus = maxRank >= 6 || visualStage.order >= 5;
  const isSaintPlus = maxRank >= 8 || visualStage.order >= 4;
  const isChaosPlus = maxRank >= 9 || Boolean(visualStage.isChaosRealm);
  const isPrimordial = maxRank >= 10 || visualStage.isImmortalRealm || Boolean(visualStage.isChaosRealm);

  const showPetals = robeRank >= 6 || backRank >= 6 || visualStage.order >= 5;
  const showCrown = robeRank >= 9 || visualStage.order >= 5;
  const showRibbons = robeRank >= 6 || fx.qiRibbons;
  const showArmorPauldrons =
    equippedRobe?.id === 'robe_demon_armor' ||
    equippedRobe?.id === 'robe_zijin_di' ||
    equippedRobe?.id === 'robe_taichu';

  const isPortrait = pose === 'portrait';
  const isCombat = pose === 'combat';
  const isMeditate = pose === 'meditate';

  // Asset resolution:
  // - Robe: explicit avatarSrc > equipped robe WebP > base_meditate.webp (default look when no robe worn)
  // - Back: equipped back WebP only when a back costume is worn
  // - Aura: equipped aura WebP only when an aura costume is worn (non-portrait)
  const candidatePortraitSrc =
    avatarSrc ??
    (equippedRobe && AVAILABLE_CHARACTER_WEBP_IDS.has(equippedRobe.id)
      ? `/assets/characters/${equippedRobe.id}.webp`
      : BASE_MEDITATE_SRC);
  const candidateBackSrc =
    equippedBack && AVAILABLE_CHARACTER_WEBP_IDS.has(equippedBack.id)
      ? `/assets/characters/${equippedBack.id}.webp`
      : undefined;
  const candidateAuraSrc =
    equippedAura && AVAILABLE_CHARACTER_WEBP_IDS.has(equippedAura.id)
      ? `/assets/characters/${equippedAura.id}.webp`
      : undefined;

  const [portraitFailed, setPortraitFailed] = useState(false);
  const [baseFallbackFailed, setBaseFallbackFailed] = useState(false);
  const [backImgFailed, setBackImgFailed] = useState(false);
  const [auraImgFailed, setAuraImgFailed] = useState(false);

  useEffect(() => {
    setPortraitFailed(false);
    setBaseFallbackFailed(false);
  }, [candidatePortraitSrc]);
  useEffect(() => {
    setBackImgFailed(false);
  }, [candidateBackSrc]);
  useEffect(() => {
    setAuraImgFailed(false);
  }, [candidateAuraSrc]);

  const effectivePortraitSrc =
    portraitFailed && candidatePortraitSrc !== BASE_MEDITATE_SRC
      ? BASE_MEDITATE_SRC
      : candidatePortraitSrc;
  const useWebpPortrait =
    Boolean(effectivePortraitSrc) &&
    !(portraitFailed && candidatePortraitSrc === BASE_MEDITATE_SRC) &&
    !baseFallbackFailed;
  const useBackWebp = Boolean(candidateBackSrc && !backImgFailed);
  const useAuraWebp = Boolean(candidateAuraSrc && !auraImgFailed && !isPortrait);
  const showSvgBackAspect = Boolean(equippedBack && !useBackWebp);

  const glowColor = visualStage.isChaosRealm
    ? 'rgba(202, 138, 255, 0.56)'
    : visualStage.isImmortalRealm
      ? 'rgba(245, 198, 78, 0.56)'
      : isPrimordial
        ? 'rgba(220, 169, 60, 0.55)'
        : isChaosPlus
          ? 'rgba(146, 98, 219, 0.48)'
          : fx.haloColor || robe.palette.glow;

  const viewBox = isPortrait ? '35 28 130 120' : '0 0 200 230';
  const floatAmp = isPortrait ? 0 : isCombat ? 5 : fx.hoverAmplitudePx;
  const baseLift = isPortrait || isCombat ? 0 : fx.baseLiftPx;

  // -------------------- LAYER 1: BACK LAYER (Pedestal + Dharma Wheel + Costume Back) --------------------
  const renderRealmPedestal = () => {
    if (isPortrait) return null;
    const cy = isCombat ? 194 : 192;
    const primary = aura.palette.primary;
    const sec = aura.palette.secondary;
    const acc = aura.palette.accent;

    return (
      <g transform={`translate(100, ${cy})`} aria-hidden="true">
        {/* Stage-specific base cushion or glowing formation */}
        {fx.pedestalType === 'stone_mat' && !isCombat && (
          <g>
            {/* Cyan-ink meditation rock + woven straw cushion (青石與蒲團) */}
            <ellipse cx="0" cy="8" rx="48" ry="12" fill="#8b948e" opacity="0.34" />
            <path
              d="M -42 6 Q -48 -2 -30 -5 L 30 -5 Q 48 -2 42 6 Q 0 14 -42 6 Z"
              fill="#6f7a73"
              stroke="#3b433e"
              strokeWidth="1.2"
              opacity="0.88"
            />
            <ellipse cx="0" cy="-2" rx="28" ry="7" fill="#c7b286" stroke="#78633a" strokeWidth="1.1" />
            <ellipse cx="0" cy="-2" rx="20" ry="4.5" fill="none" stroke="#9d8350" strokeWidth="0.9" strokeDasharray="3 2" />
            {/* Single faint white-jade spirit qi ring */}
            <g transform="scale(1, 0.34)">
              <circle
                cx="0"
                cy="0"
                r="58"
                fill="none"
                stroke="#dce8e2"
                strokeWidth="1.6"
                strokeDasharray="10 8"
                opacity="0.82"
              />
            </g>
          </g>
        )}

        {/* Stage 2+: Rotating Perspective Spirit Array Disc */}
        {(fx.pedestalType !== 'stone_mat' || isCombat || auraRank >= 5) && (
          <>
            <ellipse
              cx="0"
              cy="0"
              rx={visualStage.order >= 4 || auraRank >= 9 ? 80 : 66}
              ry={visualStage.order >= 4 || auraRank >= 9 ? 23 : 18}
              fill={visualStage.order >= 4 ? fx.haloColor : aura.palette.glow}
              opacity={visualStage.order >= 4 ? 0.52 : 0.4}
            />

            <g transform="scale(1, 0.34)">
              {/* Outer primary ring */}
              <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }}>
                <circle
                  cx="0"
                  cy="0"
                  r={visualStage.order >= 3 ? 72 : 64}
                  fill="none"
                  stroke={visualStage.order >= 3 ? '#f3c55c' : primary}
                  strokeWidth={visualStage.order >= 3 ? '2.6' : '2.2'}
                  opacity="0.88"
                />
                <circle
                  cx="0"
                  cy="0"
                  r={visualStage.order >= 3 ? 60 : 53}
                  fill="none"
                  stroke={visualStage.order === 2 ? '#59c2b2' : sec}
                  strokeWidth="1.6"
                  strokeDasharray={fx.pedestalType === 'bagua_jade' || aura.id === 'aura_bagua' ? '10 5' : '6 4'}
                  opacity="0.88"
                />
                {/* Bagua / Rune ticks */}
                {Array.from({ length: visualStage.order >= 3 ? 12 : 8 }).map((_, i) => {
                  const angle = i * (visualStage.order >= 3 ? 30 : 45);
                  return (
                    <g key={i} transform={`rotate(${angle})`}>
                      <line
                        x1="0"
                        y1={visualStage.order >= 3 ? -60 : -53}
                        x2="0"
                        y2={visualStage.order >= 3 ? -72 : -64}
                        stroke={visualStage.order >= 3 ? '#ffe28f' : acc}
                        strokeWidth="2"
                        opacity="0.9"
                      />
                      {visualStage.order >= 2 && (
                        <circle
                          cx="0"
                          cy={visualStage.order >= 3 ? -66 : -58.5}
                          r="2.4"
                          fill={visualStage.order === 2 ? '#f4c76b' : '#fff0b8'}
                        />
                      )}
                    </g>
                  );
                })}
              </g>

              {/* Layer 2: Counter-rotating Bagua / Star Polygon (Stage 2+) */}
              {(visualStage.order >= 2 || auraRank >= 5) && (
                <g className="animate-spin-reverse-slow" style={{ transformOrigin: '0px 0px' }}>
                  <polygon
                    points="0,-50 43,25 -43,25"
                    fill="none"
                    stroke={visualStage.order >= 3 ? '#ffdc78' : '#4ab8a6'}
                    strokeWidth="1.8"
                    opacity="0.84"
                  />
                  <polygon
                    points="0,50 43,-25 -43,-25"
                    fill="none"
                    stroke={visualStage.order >= 3 ? '#d49a34' : sec}
                    strokeWidth="1.8"
                    opacity="0.84"
                  />
                </g>
              )}

              {/* Layer 3: Inner Intricate Gold Rune Ring (Stage 3+: 元嬰～仙界) */}
              {visualStage.order >= 3 && (
                <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }}>
                  <circle
                    cx="0"
                    cy="0"
                    r="34"
                    fill="none"
                    stroke={fx.pedestalType === 'thunder_array' ? '#c699ff' : '#ffe38e'}
                    strokeWidth="2.1"
                    strokeDasharray="4 4"
                    opacity="0.92"
                  />
                  <rect
                    x="-22"
                    y="-22"
                    width="44"
                    height="44"
                    fill="none"
                    stroke="#f0be58"
                    strokeWidth="1.4"
                    opacity="0.72"
                  />
                </g>
              )}
            </g>
          </>
        )}

        {/* Stage 5 (真仙以上): Blooming Glowing Golden Lotus & Auspicious Cloud Pedestal */}
        {fx.pedestalType === 'golden_lotus_cloud' && !isCombat && (
          <g transform="translate(0, -10)">
            {/* Soft auspicious cloud puffs cradling lotus */}
            <path
              d="M -62 12 C -58 2, -40 -2, -28 6 C -18 -4, 18 -4, 28 6 C 40 -2, 58 2, 62 12 C 44 20, -44 20, -62 12 Z"
              fill="#fff9eb"
              stroke="#e6be63"
              strokeWidth="1.4"
              opacity="0.94"
            />
            {/* Back Lotus Petals */}
            {[-42, -22, 0, 22, 42].map((dx, i) => (
              <path
                key={i}
                d={`M ${dx - 11} 5 Q ${dx} -20 ${dx + 11} 5 Z`}
                fill={`url(#goldLotusGrad-${uid})`}
                stroke="#fff2c2"
                strokeWidth="1.1"
                opacity="0.9"
              />
            ))}
            {/* Front Radiant Lotus Petals */}
            {[-30, -12, 12, 30].map((dx, i) => (
              <path
                key={i}
                d={`M ${dx - 12} 9 Q ${dx} -12 ${dx + 12} 9 Q ${dx} 14 ${dx - 12} 9 Z`}
                fill="#ffe9a3"
                stroke="#c98e27"
                strokeWidth="1.1"
                opacity="0.96"
              />
            ))}
            {/* Center Lotus Throne Glow */}
            <ellipse cx="0" cy="4" rx="28" ry="6" fill="#fff4cc" opacity="0.88" />
          </g>
        )}

        {/* Stage 6 (混元無極以上): Rotating Taiji Chaos Jade-Gold Lotus & Cosmic Astrolabe */}
        {fx.pedestalType === 'chaos_lotus_astrolabe' && !isCombat && (
          <g transform="translate(0, -8)">
            {/* Cosmic Star Astrolabe Outer Perspective Ring */}
            <g transform="scale(1, 0.36)">
              <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }}>
                <circle
                  cx="0"
                  cy="0"
                  r="82"
                  fill="none"
                  stroke="#cf94ff"
                  strokeWidth="2.4"
                  strokeDasharray="14 6"
                  opacity="0.85"
                />
                <circle cx="0" cy="0" r="68" fill="none" stroke="#ffd978" strokeWidth="1.8" opacity="0.9" />
                {Array.from({ length: 8 }).map((_, i) => (
                  <g key={i} transform={`rotate(${i * 45})`}>
                    <circle cx="0" cy="-82" r="3.4" fill="#ffd978" />
                    <circle cx="0" cy="-68" r="2.2" fill="#e5b8ff" />
                  </g>
                ))}
              </g>
              {/* Counter-rotating Miniature Taiji Core */}
              <g className="animate-spin-reverse-slow" style={{ transformOrigin: '0px 0px' }} opacity="0.9">
                <circle cx="0" cy="0" r="28" fill="#1b102c" stroke="#ffd978" strokeWidth="2.2" />
                <path
                  d="M 0 -28 A 28 28 0 0 1 0 28 A 14 14 0 0 1 0 0 A 14 14 0 0 0 0 -28 Z"
                  fill="#f3c55c"
                />
                <circle cx="0" cy="-14" r="3.4" fill="#1b102c" />
                <circle cx="0" cy="14" r="3.4" fill="#f3c55c" />
              </g>
            </g>

            {/* Chaos Jade-Gold Lotus Petals */}
            {[-44, -22, 0, 22, 44].map((dx, i) => (
              <path
                key={`chaos-back-petal-${i}`}
                d={`M ${dx - 11} 4 Q ${dx} -20 ${dx + 11} 4 Z`}
                fill={`url(#chaosLotusGrad-${uid})`}
                stroke="#f8d878"
                strokeWidth="1.1"
                opacity="0.92"
              />
            ))}
            {[-32, -12, 12, 32].map((dx, i) => (
              <path
                key={`chaos-front-petal-${i}`}
                d={`M ${dx - 12} 8 Q ${dx} -11 ${dx + 12} 8 Q ${dx} 13 ${dx - 12} 8 Z`}
                fill="#7de5cb"
                stroke="#ffd978"
                strokeWidth="1.15"
                opacity="0.94"
              />
            ))}
            <ellipse cx="0" cy="4" rx="34" ry="7" fill="rgba(207, 148, 255, 0.38)" />
          </g>
        )}
      </g>
    );
  };

  const renderRealmBackHalo = () => {
    const cx = isCombat ? 86 : 100;
    const cy = isPortrait ? 86 : isCombat ? 96 : 90 - baseLift * 0.5;
    const scale = isPortrait ? 0.62 : 1;

    if (fx.haloType === 'none') return null;

    return (
      <g
        transform={`translate(${cx}, ${cy}) scale(${scale})`}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
        aria-hidden="true"
      >
        {fx.haloType === 'jade_glow' && (
          <circle cx="0" cy="0" r="54" fill={`url(#jadeAuraGrad-${uid})`} opacity="0.65" />
        )}

        {fx.haloType === 'dharma_wheel' && (
          <g opacity="0.82">
            <circle cx="0" cy="0" r="64" fill={fx.haloColor} opacity="0.34" />
            <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }}>
              <circle cx="0" cy="0" r="56" fill="none" stroke="#ffd87d" strokeWidth="2.2" opacity="0.85" />
              <circle cx="0" cy="0" r="46" fill="none" stroke="#9be2d6" strokeWidth="1.4" strokeDasharray="8 5" />
              {Array.from({ length: 8 }).map((_, i) => (
                <path
                  key={i}
                  d="M -6 -42 Q 0 -62 6 -42 Z"
                  fill="#ffe394"
                  opacity="0.55"
                  transform={`rotate(${i * 45})`}
                />
              ))}
            </g>
          </g>
        )}

        {fx.haloType === 'golden_wheel_lightning' && (
          <g>
            <circle cx="0" cy="0" r="72" fill={fx.haloColor} opacity="0.45" />
            <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }}>
              <circle cx="0" cy="0" r="64" fill="none" stroke={`url(#goldGrad-${uid})`} strokeWidth="3.2" />
              <circle cx="0" cy="0" r="52" fill="none" stroke="#d5b2ff" strokeWidth="1.6" strokeDasharray="7 4" />
              {Array.from({ length: 12 }).map((_, i) => (
                <polygon
                  key={i}
                  points="0,-72 4,-60 -4,-60"
                  fill={i % 2 === 0 ? '#ffe596' : '#d5b2ff'}
                  transform={`rotate(${i * 30})`}
                />
              ))}
            </g>
          </g>
        )}

        {fx.haloType === 'ninefold_immortal_wings' && (
          <g>
            {/* Radiant Celestial Light Wings */}
            <g className="animate-ribbon-sway" style={{ transformOrigin: '0px 0px' }}>
              {[-1, 1].map((dir) => (
                <g key={dir} transform={`scale(${dir}, 1)`}>
                  <path
                    d="M 12 -4 C 40 -48, 84 -54, 92 -24 C 74 -14, 54 -10, 38 4 C 62 0, 82 10, 84 26 C 60 22, 42 16, 18 14 Z"
                    fill={`url(#immortalWingGrad-${uid})`}
                    stroke="#fff3c4"
                    strokeWidth="1.2"
                    opacity="0.72"
                  />
                  <path
                    d="M 16 -2 C 44 -34, 68 -36, 78 -16"
                    fill="none"
                    stroke="#fff8db"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                </g>
              ))}
            </g>
            {/* Nine-Fold Golden Immortal Wheel */}
            <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }}>
              <circle cx="0" cy="0" r="68" fill="none" stroke={`url(#goldGrad-${uid})`} strokeWidth="3.4" opacity="0.92" />
              <circle cx="0" cy="0" r="57" fill="none" stroke="#fff3c2" strokeWidth="1.6" strokeDasharray="10 4" />
              <circle cx="0" cy="0" r="46" fill="none" stroke="#7de0d0" strokeWidth="1.4" opacity="0.75" />
              {Array.from({ length: 9 }).map((_, i) => (
                <path
                  key={i}
                  d="M -6 -50 Q 0 -76 6 -50 Z"
                  fill="#ffe89c"
                  opacity="0.82"
                  stroke="#c98b22"
                  strokeWidth="0.8"
                  transform={`rotate(${i * 40})`}
                />
              ))}
            </g>
          </g>
        )}

        {fx.haloType === 'dao_law_wheel' && (
          <g>
            {/* 9 Radiating Hongmeng Purple-Gold Light Pillars (九道鴻蒙紫氣光柱) */}
            <g opacity="0.82">
              {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((slot) => {
                const xPos = slot * 16;
                const width = slot === 0 ? 14 : Math.abs(slot) <= 2 ? 9 : 6;
                const halfH = slot === 0 ? 115 : Math.abs(slot) <= 2 ? 98 : 82;
                return (
                  <rect
                    key={`pillar-${slot}`}
                    x={xPos - width / 2}
                    y={-halfH}
                    width={width}
                    height={halfH * 2}
                    rx={width / 2}
                    fill={`url(#hongmengPillarGrad-${uid})`}
                    opacity={slot === 0 ? 0.52 : Math.abs(slot) <= 2 ? 0.36 : 0.24}
                  />
                );
              })}
            </g>

            {/* Translucent Yin-Yang Fish Silhouette behind shoulders */}
            <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }} opacity="0.34">
              <circle cx="0" cy="0" r="46" fill="#2b1749" stroke="#ffd978" strokeWidth="1.8" />
              <path
                d="M 0 -46 A 46 46 0 0 1 0 46 A 23 23 0 0 1 0 0 A 23 23 0 0 0 0 -46 Z"
                fill="#f5cb5c"
              />
              <circle cx="0" cy="-23" r="5" fill="#2b1749" />
              <circle cx="0" cy="23" r="5" fill="#f5cb5c" />
            </g>

            {/* Outer Counter-Rotating Xuan-Gold Dao Pattern Ring */}
            <g className="animate-spin-reverse-slow" style={{ transformOrigin: '0px 0px' }}>
              <circle cx="0" cy="0" r="76" fill="none" stroke={`url(#purpleGold-${uid})`} strokeWidth="3.2" opacity="0.94" />
              <circle cx="0" cy="0" r="68" fill="none" stroke="#ffd978" strokeWidth="1.3" strokeDasharray="8 5" opacity="0.88" />
              {Array.from({ length: 12 }).map((_, i) => (
                <g key={`dao-tick-${i}`} transform={`rotate(${i * 30})`}>
                  <line x1="0" y1="-68" x2="0" y2="-79" stroke="#ffeaab" strokeWidth="2" />
                  <circle cx="0" cy="-82" r="2.2" fill={i % 2 === 0 ? '#ffd978' : '#cf94ff'} />
                </g>
              ))}
            </g>

            {/* Middle Clockwise Octagonal Dao Seal Ring */}
            <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }}>
              <rect
                x="-44"
                y="-44"
                width="88"
                height="88"
                fill="none"
                stroke="#ffd978"
                strokeWidth="1.6"
                opacity="0.72"
              />
              <rect
                x="-44"
                y="-44"
                width="88"
                height="88"
                fill="none"
                stroke="#cf94ff"
                strokeWidth="1.6"
                opacity="0.72"
                transform="rotate(45)"
              />
              <circle cx="0" cy="0" r="55" fill="none" stroke="#ffeaab" strokeWidth="1.4" strokeDasharray="5 5" opacity="0.8" />
            </g>

            {/* Inner Counter-Rotating Fine Dao Sigil Circle */}
            <g className="animate-spin-reverse-slow" style={{ transformOrigin: '0px 0px' }}>
              <circle cx="0" cy="0" r="38" fill="none" stroke="#e2b4ff" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.86" />
            </g>
          </g>
        )}
      </g>
    );
  };

  const renderCostumeBackAspect = () => {
    const cx = isCombat ? 86 : 100;
    const cy = isPortrait ? 86 : isCombat ? 96 : 90 - baseLift * 0.5;
    const scale = isPortrait ? 0.62 : 1;
    const p = back.palette;

    return (
      <g
        key={`flare-${flareSeq}`}
        transform={`translate(${cx}, ${cy}) scale(${scale})`}
        className={flareSeq > 0 ? 'animate-aspect-flare' : undefined}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
        aria-hidden="true"
      >
        <circle cx="0" cy="0" r={backRank >= 9 ? 74 : 56} fill={p.glow} opacity={backRank >= 8 ? 0.42 : 0.24} />

        {back.id === 'back_ink_moon' && (
          <g opacity="0.82">
            <path
              d="M -26 -42 A 44 44 0 1 0 36 28 A 35 35 0 1 1 -26 -42 Z"
              fill={p.primary}
              stroke={p.secondary}
              strokeWidth="1.8"
            />
            <circle cx="0" cy="0" r="46" fill="none" stroke={p.secondary} strokeWidth="0.9" strokeDasharray="4 6" opacity="0.55" />
          </g>
        )}

        {back.id === 'back_qinglian_wheel' && (
          <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }}>
            <circle cx="0" cy="0" r="52" fill="none" stroke={p.primary} strokeWidth="2.8" />
            <circle cx="0" cy="0" r="42" fill="none" stroke={p.secondary} strokeWidth="1.5" strokeDasharray="7 4" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <path d="M -5 -40 Q 0 -58 5 -40 Z" fill={p.accent} opacity="0.72" stroke={p.primary} strokeWidth="0.8" />
              </g>
            ))}
          </g>
        )}

        {back.id === 'back_jade_wings' && (
          <g className="animate-ribbon-sway" style={{ transformOrigin: '0px 0px' }}>
            {[-1, 1].map((dir) => (
              <g key={dir} transform={`scale(${dir}, 1)`}>
                <path
                  d="M 8 6 C 32 -32, 68 -44, 80 -18 C 66 -6, 48 -4, 34 8 C 54 6, 70 14, 72 28 C 52 24, 36 20, 16 18 Z"
                  fill={p.primary}
                  opacity="0.84"
                  stroke={p.secondary}
                  strokeWidth="1.6"
                />
              </g>
            ))}
          </g>
        )}

        {back.id === 'back_thousand_swords' && (
          <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }}>
            <circle cx="0" cy="0" r="46" fill="none" stroke={p.secondary} strokeWidth="1.5" strokeDasharray="5 5" opacity="0.75" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <g key={deg} transform={`rotate(${deg}) translate(0, -56)`}>
                <polygon points="0,-16 3.5,4 0,10 -3.5,4" fill={p.accent} stroke={p.primary} strokeWidth="0.9" />
                <line x1="-5" y1="5" x2="5" y2="5" stroke={p.secondary} strokeWidth="1.8" />
              </g>
            ))}
          </g>
        )}

        {back.id === 'back_rank_supreme' && (
          <g>
            <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }}>
              <circle cx="0" cy="0" r="58" fill="none" stroke={p.secondary} strokeWidth="3" />
              <circle cx="0" cy="0" r="50" fill="none" stroke={p.primary} strokeWidth="2" strokeDasharray="10 5" />
              {[0, 90, 180, 270].map((deg) => (
                <polygon key={deg} points="0,-64 5,-54 -5,-54" fill={p.accent} transform={`rotate(${deg})`} />
              ))}
            </g>
          </g>
        )}

        {back.id === 'back_golden_dragon' && (
          <g>
            <path
              d="M -46 34 C -72 4, -56 -48, -14 -56 C 28 -64, 62 -36, 54 6 C 46 38, 12 46, -14 34"
              fill="none"
              stroke={`url(#goldGrad-${uid})`}
              strokeWidth="10"
              strokeLinecap="round"
            />
            <g transform="translate(50, -30) rotate(22)">
              <path d="M -8 -6 L 14 -10 L 18 0 L 10 8 L -8 6 Z" fill={p.primary} stroke={p.accent} strokeWidth="1.5" />
              <path d="M -4 -6 L -12 -18 M 2 -7 L -2 -18" stroke={p.accent} strokeWidth="2" strokeLinecap="round" />
              <circle cx="8" cy="-2" r="2" fill="#ffdf7a" />
            </g>
          </g>
        )}

        {back.id === 'back_chaos_yinyang' && (
          <g>
            <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }}>
              <circle cx="0" cy="0" r="64" fill="none" stroke={`url(#purpleGold-${uid})`} strokeWidth="4" />
              <circle cx="0" cy="0" r="54" fill="none" stroke={p.secondary} strokeWidth="1.8" strokeDasharray="8 4" />
            </g>
            <g className="animate-spin-reverse-slow" style={{ transformOrigin: '0px 0px' }} opacity="0.84">
              <circle cx="0" cy="0" r="36" fill={p.primary} stroke={p.secondary} strokeWidth="2" />
              <path d="M 0 -36 A 36 36 0 0 1 0 36 A 18 18 0 0 1 0 0 A 18 18 0 0 0 0 -36 Z" fill={p.secondary} opacity="0.86" />
              <circle cx="0" cy="-18" r="4.2" fill={p.secondary} />
              <circle cx="0" cy="18" r="4.2" fill={p.primary} />
            </g>
          </g>
        )}

        {back.id === 'back_jiupin_lotus' && (
          <g>
            <g className="animate-spin-slow" style={{ transformOrigin: '0px 0px' }}>
              <circle cx="0" cy="0" r="64" fill="none" stroke={`url(#goldGrad-${uid})`} strokeWidth="2.6" strokeDasharray="12 4" />
              {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg) => (
                <path
                  key={deg}
                  d="M -9 -22 Q 0 -66 9 -22 Z"
                  fill={`url(#goldGrad-${uid})`}
                  opacity="0.72"
                  stroke={p.secondary}
                  strokeWidth="1"
                  transform={`rotate(${deg})`}
                />
              ))}
            </g>
          </g>
        )}
      </g>
    );
  };

  // -------------------- LAYER 2: MIDGROUND LAYER (PNG Portrait or SVG Cultivator) --------------------
  const renderCrown = (headX: number, headY: number) => {
    if (!showCrown) return null;
    return (
      <g transform={`translate(${headX}, ${headY})`} aria-hidden="true">
        {isPrimordial ? (
          <>
            <ellipse cx="0" cy="-12" rx="18" ry="5" fill="none" stroke="#f5d57a" strokeWidth="2.2" />
            <path d="M -8 -11 L -4 -20 L 0 -14 L 4 -20 L 8 -11 Z" fill="#dca93c" stroke="#2b2416" strokeWidth="1" />
          </>
        ) : (
          <path d="M -8 -10 L -5 -19 L 0 -13 L 5 -19 L 8 -10 Z" fill="#cfa14b" stroke="#4f2d80" strokeWidth="1" />
        )}
      </g>
    );
  };

  const renderMeditateSvgBody = () => {
    const p = robe.palette;
    return (
      <g transform={`translate(0, ${-baseLift})`}>
        <g
          className={isPortrait || floatAmp === 0 ? undefined : 'animate-avatar-float'}
          style={{
            transformOrigin: '100px 110px',
            '--float-amp': `-${floatAmp}px`,
          } as React.CSSProperties}
        >
          {/* Flowing Celestial Ribbons */}
          {showRibbons && !isPortrait && (
            <g className="animate-ribbon-sway" style={{ transformOrigin: '100px 96px' }}>
              <path
                d="M 76 82 C 46 92, 34 126, 48 158 C 58 144, 62 120, 76 106"
                fill="none"
                stroke={
                  visualStage.isChaosRealm
                    ? `url(#purpleGold-${uid})`
                    : visualStage.isImmortalRealm
                      ? '#f5cf6e'
                      : p.secondary
                }
                strokeWidth="4.4"
                strokeLinecap="round"
                opacity="0.88"
              />
              <path
                d="M 124 82 C 154 92, 166 126, 152 158 C 142 144, 138 120, 124 106"
                fill="none"
                stroke={
                  visualStage.isChaosRealm
                    ? `url(#purpleGold-${uid})`
                    : visualStage.isImmortalRealm
                      ? '#f5cf6e'
                      : p.secondary
                }
                strokeWidth="4.4"
                strokeLinecap="round"
                opacity="0.88"
              />
            </g>
          )}

          {/* Robe Lower Skirt / Cross-Legged Silhouette */}
          {!isPortrait && (
            <g>
              <path
                d="M 62 148 Q 52 172 72 176 L 128 176 Q 148 172 138 148 Q 124 134 100 134 Q 76 134 62 148 Z"
                fill={`url(#robeGrad-${uid})`}
                stroke={isSaintPlus ? p.accent : '#232825'}
                strokeWidth={isSaintPlus ? '2' : '1.6'}
              />
              <path d="M 66 168 Q 100 175 134 168" fill="none" stroke={p.secondary} strokeWidth="2.2" opacity="0.88" />
            </g>
          )}

          {/* Torso & Wide Sleeves */}
          <path
            d="M 76 84 L 54 122 L 72 132 L 80 110 L 82 142 L 118 142 L 120 110 L 128 132 L 146 122 L 124 84 Q 100 76 76 84 Z"
            fill={`url(#robeGrad-${uid})`}
            stroke={isSaintPlus ? p.accent : '#232825'}
            strokeWidth={isSaintPlus ? '1.9' : '1.5'}
            strokeLinejoin="round"
          />

          {/* Crossed Collar & Sash */}
          <path d="M 88 82 L 100 104 L 112 82" fill="none" stroke={p.secondary} strokeWidth="3" strokeLinecap="round" />
          <rect x="83" y="118" width="34" height="7" rx="2" fill={p.secondary} />

          {/* Armored Pauldrons */}
          {showArmorPauldrons && (
            <>
              <path d="M 69 86 Q 76 76 86 84 L 78 96 Z" fill={p.secondary} stroke="#1f1b18" strokeWidth="1" />
              <path d="M 131 86 Q 124 76 114 84 L 122 96 Z" fill={p.secondary} stroke="#1f1b18" strokeWidth="1" />
            </>
          )}

          {/* Meditating Hands / Mudra */}
          {!isPortrait && (
            <circle cx="100" cy="132" r="6" fill="#f3dcc4" stroke="#5b4634" strokeWidth="1.2" />
          )}

          {/* Head & Ink Hair */}
          <g transform="translate(100, 62)">
            <path d="M -11 0 Q -16 20 -10 34 L 10 34 Q 16 20 11 0 Z" fill="#202221" />
            <circle cx="0" cy="2" r="12.5" fill="#f5e1cc" stroke="#362c24" strokeWidth="1.3" />
            <path d="M -12 -2 Q -6 -12 0 -10 Q 6 -12 12 -2 Q 8 -14 0 -14 Q -8 -14 -12 -2 Z" fill="#202221" />
            <path d="M -5 2 Q -3 3.5 -1 2 M 1 2 Q 3 3.5 5 2" fill="none" stroke="#362c24" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="0" cy="-14" r="5" fill="#202221" />
            <line x1="-8" y1="-15" x2="8" y2="-15" stroke={p.secondary} strokeWidth="1.8" strokeLinecap="round" />
            {renderCrown(0, -10)}
          </g>
        </g>
      </g>
    );
  };

  const renderCombatSvgBody = (isGhost = false) => {
    const p = robe.palette;
    return (
      <g
        className={isGhost ? undefined : 'animate-fighter-float'}
        style={{ transformOrigin: '100px 115px' }}
        opacity={isGhost ? 0.36 : 1}
      >
        {showRibbons && (
          <g className="animate-ribbon-sway" style={{ transformOrigin: '88px 94px' }}>
            <path
              d="M 80 86 C 48 80, 26 98, 22 128 C 36 112, 54 104, 76 104"
              fill="none"
              stroke={p.secondary}
              strokeWidth="4.2"
              strokeLinecap="round"
              opacity="0.86"
            />
          </g>
        )}

        <path
          d="M 78 122 L 54 174 L 94 172 L 106 146 L 122 174 L 138 168 L 116 118 Z"
          fill={isGhost ? p.glow : `url(#robeGrad-${uid})`}
          stroke={isGhost ? 'none' : isSaintPlus ? p.accent : '#232825'}
          strokeWidth={isSaintPlus ? '2' : '1.6'}
          strokeLinejoin="round"
        />

        <path
          d="M 78 82 L 56 108 L 70 118 L 82 102 L 80 132 L 116 128 L 138 106 L 134 94 L 112 82 Z"
          fill={isGhost ? p.glow : `url(#robeGrad-${uid})`}
          stroke={isGhost ? 'none' : isSaintPlus ? p.accent : '#232825'}
          strokeWidth={isSaintPlus ? '1.9' : '1.5'}
          strokeLinejoin="round"
        />

        {!isGhost && (
          <>
            <path d="M 92 84 L 106 104 L 114 86" fill="none" stroke={p.secondary} strokeWidth="2.8" strokeLinecap="round" />
            <rect x="82" y="114" width="32" height="6.5" rx="2" fill={p.secondary} transform="rotate(-6 98 117)" />
          </>
        )}

        {showArmorPauldrons && !isGhost && (
          <path d="M 76 84 Q 84 74 96 82 L 86 94 Z" fill={p.secondary} stroke="#1f1b18" strokeWidth="1" />
        )}

        <g transform="translate(136, 98) rotate(-8)">
          <circle cx="0" cy="0" r="4.8" fill={isGhost ? p.glow : '#f3dcc4'} stroke={isGhost ? 'none' : '#4a3a2b'} strokeWidth="1.2" />
          <line x1="-10" y1="0" x2="54" y2="0" stroke={p.secondary} strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="10,-3 58,0 10,3" fill={isPrimordial ? '#ffe794' : isChaosPlus ? '#d8b4ff' : '#f7f3e8'} stroke={p.primary} strokeWidth="1.1" />
          <line x1="10" y1="-8" x2="10" y2="8" stroke={p.secondary} strokeWidth="2.8" strokeLinecap="round" />
        </g>

        {!isGhost && <circle cx="64" cy="112" r="4.2" fill="#f3dcc4" stroke="#4a3a2b" strokeWidth="1.1" />}

        <g transform="translate(100, 62)">
          <path d="M -14 0 Q -24 14 -20 30 L -6 22 Z" fill="#202221" />
          <circle cx="2" cy="2" r="12" fill={isGhost ? p.glow : '#f5e1cc'} stroke={isGhost ? 'none' : '#362c24'} strokeWidth="1.3" />
          {!isGhost && (
            <>
              <path d="M -10 -2 Q -2 -12 10 -6 Q 12 -14 0 -14 Q -10 -14 -10 -2 Z" fill="#202221" />
              <circle cx="6" cy="2" r="1.4" fill="#202221" />
              <circle cx="-1" cy="-14" r="4.8" fill="#202221" />
              <line x1="-9" y1="-15" x2="7" y2="-15" stroke={p.secondary} strokeWidth="1.8" strokeLinecap="round" />
              {renderCrown(1, -10)}
            </>
          )}
        </g>
      </g>
    );
  };

  // -------------------- LAYER 3: FOREGROUND LAYER (Shield Dome, Lightning, Rising Motes, Tap Burst) --------------------
  const renderForegroundVfx = () => {
    if (isPortrait) return null;
    const cyCenter = 104 - baseLift;

    return (
      <g aria-hidden="true">
        {/* Stage 4: Guardian Spirit Shield Dome (護體靈光罩) */}
        {fx.shieldDome && (
          <g transform={`translate(100, ${cyCenter})`}>
            <ellipse
              cx="0"
              cy="6"
              rx="64"
              ry="78"
              fill={`url(#shieldDomeGrad-${uid})`}
              stroke="#ffd86b"
              strokeWidth="1.6"
              strokeDasharray="10 5"
              opacity="0.68"
            />
          </g>
        )}

        {/* Stage 4 or Chaos+ Electric Arcs */}
        {(fx.electricArcs || isChaosPlus) && (
          <g transform={`translate(0, ${-baseLift})`} className="animate-lightning-arc">
            <path
              d="M 30 98 L 44 82 L 36 78 L 50 56"
              fill="none"
              stroke={fx.electricArcs ? '#ffe382' : isPrimordial ? '#f7d87c' : '#c699ff'}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M 170 90 L 154 74 L 162 70 L 148 50"
              fill="none"
              stroke={fx.electricArcs ? '#c8a3ff' : isPrimordial ? '#e8b95b' : '#b78ef0'}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            {fx.electricArcs && (
              <path
                d="M 52 146 L 62 132 L 56 128 L 68 112"
                fill="none"
                stroke="#ffe382"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            )}
          </g>
        )}

        {/* Stage 6: Swirling Purple-Gold Divine Light & Golden Seal-Script Rune Particles */}
        {fx.particleMode === 'chaos_runes' && (
          <g transform={`translate(0, ${-baseLift})`}>
            {/* Swirling Cosmic Galaxy Light Ribbons */}
            <path
              d="M 38 142 C 26 98, 56 58, 100 50 C 144 42, 174 82, 162 132"
              fill="none"
              stroke={`url(#purpleGold-${uid})`}
              strokeWidth="2.2"
              strokeDasharray="16 8"
              opacity="0.62"
            />
            <path
              d="M 46 66 C 68 38, 134 38, 156 70"
              fill="none"
              stroke="#ffd978"
              strokeWidth="1.4"
              strokeDasharray="10 10"
              opacity="0.54"
            />
            {/* Floating Golden Seal-Script Runes & Star Sparks positioned cleanly in flanking margins */}
            {[
              { glyph: '道', x: 22, y: 128 },
              { glyph: '玄', x: 172, y: 124 },
              { glyph: '太', x: 34, y: 78 },
              { glyph: '極', x: 162, y: 72 },
              { glyph: '鴻', x: 18, y: 102 },
              { glyph: '蒙', x: 176, y: 98 },
              { glyph: '初', x: 42, y: 52 },
              { glyph: '無', x: 152, y: 54 },
            ].map((item, i) => {
              const delay = `${(i * 0.55).toFixed(2)}s`;
              const driftX = `${(i % 2 === 0 ? -1 : 1) * (4 + (i % 5))}px`;
              return (
                <text
                  key={`chaos-rune-${i}`}
                  x={item.x}
                  y={item.y}
                  fontSize={i % 3 === 0 ? '11' : '9.5'}
                  fontFamily="serif"
                  fill={i % 2 === 0 ? '#ffd978' : '#d8a6ff'}
                  className="animate-rune-reform"
                  style={{ animationDelay: delay, '--drift-x': driftX } as React.CSSProperties}
                >
                  {item.glyph}
                </text>
              );
            })}
          </g>
        )}

        {/* Stage-Evolving Ambient Particles (Motes, Stardust, Sparks, Immortal Petals) */}
        {Array.from({ length: Math.min(12, Math.ceil(fx.particleCount / 1.6)) }).map((_, i) => {
          const x = 32 + ((i * 37) % 136);
          const y = 148 - ((i * 19) % 72);
          const delay = `${(i * 0.42).toFixed(2)}s`;
          const driftX = `${(i % 2 === 0 ? 1 : -1) * (6 + (i % 10))}px`;
          const color = i % 2 === 0 ? fx.particlePrimary : fx.particleSecondary;

          if (fx.particleMode === 'immortal_petals' || (showPetals && fx.particleMode !== 'chaos_runes')) {
            return (
              <ellipse
                key={`fg-mote-${i}`}
                cx={x}
                cy={y}
                rx={visualStage.isImmortalRealm ? 3.4 : 2.6}
                ry={visualStage.isImmortalRealm ? 1.8 : 1.5}
                fill={color}
                className="animate-mote-rise"
                style={{ animationDelay: delay, '--drift-x': driftX } as React.CSSProperties}
              />
            );
          }

          return (
            <circle
              key={`fg-mote-${i}`}
              cx={x}
              cy={y}
              r={fx.particleMode === 'sparse_motes' ? 1.8 : 2.3}
              fill={color}
              className="animate-mote-rise"
              style={{ animationDelay: delay, '--drift-x': driftX } as React.CSSProperties}
            />
          );
        })}
      </g>
    );
  };

  return (
    <div
      className={`relative inline-flex select-none items-center justify-center ${SIZE_CLASSES[size]} ${
        isHit ? 'animate-hit-shake' : ''
      } ${className}`}
      data-robe={equippedRobe?.id ?? 'base_meditate'}
      data-back={equippedBack?.id ?? 'none'}
      data-aura={equippedAura?.id ?? 'none'}
      data-pose={pose}
      data-visual-stage={visualStage.id}
    >
      {/* LAYER 1: Ambient Radial Aura behind everything (z-[1]) */}
      {!isPortrait && (
        <div
          aria-hidden="true"
          className="animate-aura-pulse pointer-events-none absolute inset-1 z-[1] rounded-full"
          style={{
            background: `radial-gradient(circle, ${glowColor} 0%, ${
              realmAccent ? `${realmAccent}22` : 'transparent'
            } 54%, transparent 76%)`,
          }}
        />
      )}

      {/* LAYER 1 SVG: Pedestal, Back Halo & Costume Back Aspect (z-[2]) */}
      <svg
        viewBox={viewBox}
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`jadeAuraGrad-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6ce0cc" stopOpacity="0.48" />
            <stop offset="65%" stopColor="#2d6a62" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#2d6a62" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`goldGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffe794" />
            <stop offset="50%" stopColor="#d49e32" />
            <stop offset="100%" stopColor="#855a10" />
          </linearGradient>
          <linearGradient id={`goldLotusGrad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff3b8" />
            <stop offset="60%" stopColor="#f0bd4d" />
            <stop offset="100%" stopColor="#b07616" />
          </linearGradient>
          <linearGradient id={`immortalWingGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff9df" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#f5d16b" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#72d6c4" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id={`purpleGold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b882f5" />
            <stop offset="50%" stopColor="#e4b84d" />
            <stop offset="100%" stopColor="#4f2d80" />
          </linearGradient>
          <linearGradient id={`chaosLotusGrad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a6f5e0" />
            <stop offset="55%" stopColor="#3cb598" />
            <stop offset="100%" stopColor="#1b4d46" />
          </linearGradient>
          <linearGradient id={`hongmengPillarGrad-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#c988ff" stopOpacity="0" />
            <stop offset="28%" stopColor="#c988ff" stopOpacity="0.42" />
            <stop offset="52%" stopColor="#ffd978" stopOpacity="0.46" />
            <stop offset="76%" stopColor="#c988ff" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#c988ff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {!useAuraWebp && renderRealmPedestal()}
        {renderRealmBackHalo()}
        {showSvgBackAspect && renderCostumeBackAspect()}
      </svg>

      {/* LAYER 1B: WebP Ground Aura Formation (z-[3]) */}
      {useAuraWebp && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] flex items-center justify-center"
          style={{ transform: 'translate3d(0, 34%, 0) scaleY(0.36)' }}
        >
          <img
            src={candidateAuraSrc}
            alt=""
            onError={() => setAuraImgFailed(true)}
            className="animate-spin-slow h-[88%] w-[88%] max-w-none object-contain opacity-95 drop-shadow-[0_0_12px_rgba(207,161,75,0.4)]"
            style={{ transformOrigin: 'center center' }}
          />
        </div>
      )}

      {/* LAYER 1C: WebP Back Aspect / Wings / Dharma Wheel (z-[4]) */}
      {useBackWebp && equippedBack && (
        <div
          key={`back-webp-${flareSeq}-${equippedBack.id}`}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[4] flex items-center justify-center ${
            flareSeq > 0 ? 'animate-aspect-flare' : ''
          }`}
          style={{
            transform: isPortrait
              ? 'translate3d(0, -4%, 0) scale(0.95)'
              : `translate3d(0, ${-7 - baseLift * 0.35}%, 0)`,
          }}
        >
          <img
            src={candidateBackSrc}
            alt=""
            onError={() => setBackImgFailed(true)}
            className={`${
              isPortrait ? 'h-[86%] w-[86%]' : 'h-[88%] w-[88%]'
            } object-contain opacity-95 drop-shadow-[0_4px_14px_rgba(31,36,33,0.22)] ${
              SPINNING_BACK_IDS.has(equippedBack.id) ? 'animate-spin-slow' : 'animate-ribbon-sway'
            }`}
            style={{ transformOrigin: 'center center' }}
          />
        </div>
      )}

      {/* LAYER 2: Character Midground Portrait (WebP costume or base_meditate.webp, SVG fallback) (z-10) */}
      {useWebpPortrait ? (
        <div
          className={`relative z-10 flex h-full w-full items-center justify-center ${
            isCombat && isAttacking
              ? 'animate-hero-lunge'
              : floatAmp > 0 && !isPortrait
                ? 'animate-avatar-float'
                : ''
          }`}
          style={{
            transform: !isPortrait && baseLift > 0 ? `translate3d(0, -${baseLift}px, 0)` : undefined,
            '--float-amp': `-${floatAmp}px`,
          } as React.CSSProperties}
        >
          <img
            src={effectivePortraitSrc}
            alt={equippedRobe?.name ?? '打坐修士'}
            referrerPolicy="no-referrer"
            onError={() => {
              if (!portraitFailed && candidatePortraitSrc !== BASE_MEDITATE_SRC) {
                setPortraitFailed(true);
              } else {
                setBaseFallbackFailed(true);
              }
            }}
            className={
              isPortrait
                ? 'h-full w-full object-cover object-top drop-shadow-[0_4px_10px_rgba(31,36,33,0.18)]'
                : 'h-[92%] w-[92%] object-contain object-bottom drop-shadow-[0_8px_18px_rgba(31,36,33,0.25)]'
            }
          />
        </div>
      ) : (
        <svg
          viewBox={viewBox}
          className={`relative z-10 h-full w-full overflow-visible transition-transform duration-200 ${
            isCombat && isAttacking ? 'animate-hero-lunge' : ''
          }`}
        >
          <defs>
            <linearGradient id={`robeGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={robe.palette.primary} />
              <stop offset="55%" stopColor={robe.palette.primary} />
              <stop
                offset="100%"
                stopColor={isImmortalPlus ? robe.palette.secondary : robe.palette.primary}
                stopOpacity={isImmortalPlus ? 0.92 : 1}
              />
            </linearGradient>
            <linearGradient id={`goldGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffe794" />
              <stop offset="50%" stopColor="#d49e32" />
              <stop offset="100%" stopColor="#855a10" />
            </linearGradient>
          </defs>

          {isCombat && isAttacking && renderCombatSvgBody(true)}
          {isCombat ? renderCombatSvgBody(false) : renderMeditateSvgBody()}
        </svg>
      )}

      {/* LAYER 3: Foreground Qi Ribbons, Shield Dome, Lightning, Particles & Tap Absorption Burst (z-20) */}
      <svg
        viewBox={viewBox}
        className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`shieldDomeGrad-${uid}`} cx="50%" cy="45%" r="52%">
            <stop offset="0%" stopColor="#ffe58c" stopOpacity="0.02" />
            <stop offset="72%" stopColor="#d49e32" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#ffe58c" stopOpacity="0.34" />
          </radialGradient>
        </defs>
        {renderForegroundVfx()}
      </svg>

      {/* LAYER 3B: Interactive Tap-Cultivate Ripple + Burst Absorption (z-30) */}
      {isMeditate && pulseSeq > 0 && (
        <div
          key={`tap-pulse-${pulseSeq}`}
          aria-hidden="true"
          data-testid="avatar-tap-burst"
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
        >
          {/* Expanding qi ripple wave centered on cultivator (Purple-Gold Dao Ripples in Stage 6) */}
          <span
            className={`animate-tap-ripple absolute rounded-full border-2 ${
              visualStage.isChaosRealm ? 'h-32 w-32' : 'h-28 w-28'
            }`}
            style={{
              borderColor: visualStage.isChaosRealm ? '#ffd978' : visualStage.backdrop.accent,
              boxShadow: visualStage.isChaosRealm
                ? '0 0 22px rgba(202, 138, 255, 0.78), 0 0 10px rgba(255, 217, 120, 0.65)'
                : `0 0 14px ${fx.haloColor}`,
            }}
          />
          <span
            className="animate-tap-ripple absolute h-20 w-20 rounded-full border"
            style={{
              animationDelay: '70ms',
              borderColor: visualStage.isChaosRealm ? '#c988ff' : fx.particleSecondary,
              boxShadow: visualStage.isChaosRealm ? '0 0 14px rgba(201, 136, 255, 0.65)' : undefined,
            }}
          />
          {visualStage.isChaosRealm && (
            <span
              className="animate-tap-ripple absolute h-24 w-24 rounded-full border border-dashed"
              style={{
                animationDelay: '120ms',
                borderColor: '#ffeaab',
              }}
            />
          )}
          {/* Burst of glowing motes converging inward into the cultivator */}
          {TAP_ABSORB_VECTORS.map((v, idx) => (
            <span
              key={idx}
              className="animate-tap-absorb absolute h-2 w-2 rounded-full"
              style={
                {
                  '--bx': v.bx,
                  '--by': v.by,
                  animationDelay: v.delay,
                  backgroundColor: idx % 2 === 0 ? fx.particlePrimary : fx.particleSecondary,
                  boxShadow: `0 0 6px ${fx.particlePrimary}`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};
