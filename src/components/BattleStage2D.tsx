import React, { useEffect, useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Shield, Sparkles } from 'lucide-react';
import { BattleState, BeastDefinition, CostumeSlot } from '../types/game';
import { COSTUME_BY_ID, STARTER_COSTUME_IDS } from '../data/costumes';
import { BEAST_VFX, BeastVfxKind } from '../data/beasts';
import { getEnemyPhaseInfo } from '../data/pve';
import { RARITY_RANK } from '../data/rarities';
import { formatNum } from '../systems/gameLogic';
import { CultivatorAvatar } from './CultivatorAvatar';

interface BattleStage2DProps {
  battle: BattleState;
  playerName: string;
  equippedCostumes?: Partial<Record<CostumeSlot, string>>;
  deployedBeast?: BeastDefinition;
  deployedBeastLevel?: number;
}

const STATUS_LABELS: Record<string, string> = {
  shield: '護盾',
  burn: '灼燒',
  armorBreak: '破甲',
  stun: '震暈',
  heal: '回春',
  reflect: '反傷',
  antiHeal: '禁療',
};

const STAGE_THEMES: Record<
  BattleState['mode'],
  { skyTop: string; skyBottom: string; ridge: string; accent: string; label: string }
> = {
  explore: {
    skyTop: '#eef5ee',
    skyBottom: '#dbe8df',
    ridge: '#53786d',
    accent: '#2d6a62',
    label: '青綠山水秘境',
  },
  tower: {
    skyTop: '#e8e6ec',
    skyBottom: '#cfcbd8',
    ridge: '#454354',
    accent: '#5c4b75',
    label: '妖塔幽暗墨霧',
  },
  heartTower: {
    skyTop: '#F4EFE6',
    skyBottom: '#e5dac7',
    ridge: '#5a4d3f',
    accent: '#b83a2d',
    label: '問心古塔試煉台',
  },
  demonArray: {
    skyTop: '#f5eae4',
    skyBottom: '#e8cfc3',
    ridge: '#6d3f35',
    accent: '#b83a2d',
    label: '上古鎖妖赤陣',
  },
  worldBoss: {
    skyTop: '#f0e5d7',
    skyBottom: '#dec6ae',
    ridge: '#5d3826',
    accent: '#a64d24',
    label: '洪荒雷火焦土',
  },
  tribulation: {
    skyTop: '#ede8f5',
    skyBottom: '#d8cef0',
    ridge: '#4c3a6e',
    accent: '#6f42b5',
    label: '九霄紫雷劫雲',
  },
  outerDemon: {
    skyTop: '#e5e2ee',
    skyBottom: '#cbc3dc',
    ridge: '#3a2e52',
    accent: '#7a2b58',
    label: '域外虛空裂隙',
  },
  ranking: {
    skyTop: '#f7efd9',
    skyBottom: '#ead9af',
    ridge: '#7a6134',
    accent: '#a67c33',
    label: '仙界金雲論道台',
  },
};

/** 靈獸助戰技能專屬特效（從左側修士方向衝向右側敵人） */
const BeastSkillVfx: React.FC<{
  kind: BeastVfxKind;
  primary: string;
  secondary: string;
  glow: string;
}> = ({ kind, primary, secondary, glow }) => {
  const isSupport = kind === 'jade_heal' || kind === 'crane_feather' || kind === 'water_shield';
  return (
    <>
      {/* Elemental screen tint */}
      <div
        className="animate-beast-tint absolute inset-0 opacity-0"
        style={{ background: `radial-gradient(ellipse at ${isSupport ? '22%' : '70%'} 60%, ${glow} 0%, transparent 70%)` }}
      />

      {kind === 'chaos_thunder' && (
        <>
          <svg viewBox="0 0 300 140" className="animate-beast-dash absolute left-[8%] top-[22%] h-32 w-[78%] opacity-0">
            <path d="M10 90 C 70 30, 140 120, 200 60 S 280 40, 292 70" fill="none" stroke={primary} strokeWidth="10" strokeLinecap="round" opacity="0.55" />
            <path d="M10 90 C 70 30, 140 120, 200 60 S 280 40, 292 70" fill="none" stroke={secondary} strokeWidth="3" strokeLinecap="round" />
          </svg>
          {[0, 1, 2].map((i) => (
            <svg
              key={i}
              viewBox="0 0 60 140"
              className="animate-beast-strike absolute top-[6%] h-36 w-14 opacity-0"
              style={{ right: `${10 + i * 9}%`, animationDelay: `${180 + i * 110}ms` }}
            >
              <path d="M34 2 L14 64 L30 64 L20 138 L48 52 L32 52 Z" fill={secondary} stroke={primary} strokeWidth="3" strokeLinejoin="round" />
            </svg>
          ))}
        </>
      )}

      {kind === 'sun_fire' && (
        <>
          <div
            className="animate-beast-projectile absolute left-[22%] top-[38%] h-16 w-16 rounded-full opacity-0"
            style={{ background: `radial-gradient(circle, #fff6d0 0%, ${secondary} 35%, ${primary} 70%, transparent 100%)`, boxShadow: `0 0 36px ${primary}` }}
          />
          <div
            className="animate-beast-impact absolute right-[10%] top-[24%] h-40 w-40 rounded-full opacity-0"
            style={{ background: `radial-gradient(circle, ${secondary} 0%, ${primary} 45%, transparent 75%)` }}
          />
        </>
      )}

      {kind === 'lion_roar' && (
        <>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="animate-beast-roar absolute left-[24%] top-[30%] h-24 w-24 rounded-full border-[5px] opacity-0"
              style={{ borderColor: i === 1 ? secondary : primary, animationDelay: `${i * 140}ms`, boxShadow: `0 0 18px ${primary}` }}
            />
          ))}
          <div
            className="animate-beast-impact absolute right-[8%] top-[22%] h-44 w-44 rounded-full opacity-0"
            style={{ background: `radial-gradient(circle, #ffe7a0 0%, ${primary} 40%, ${secondary} 62%, transparent 78%)`, animationDelay: '260ms' }}
          />
        </>
      )}

      {kind === 'wind_blade' && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <svg
              key={i}
              viewBox="0 0 120 40"
              className="animate-beast-projectile absolute left-[20%] h-10 w-28 opacity-0"
              style={{ top: `${26 + i * 11}%`, animationDelay: `${i * 90}ms` }}
            >
              <path d="M4 30 Q 60 -6 116 18 Q 64 8 10 36 Z" fill={primary} opacity="0.8" />
              <path d="M10 28 Q 60 2 110 18" fill="none" stroke={secondary} strokeWidth="2" />
            </svg>
          ))}
        </>
      )}

      {kind === 'fox_fire' && (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="animate-beast-wisp absolute left-[24%] h-7 w-7 rounded-full opacity-0"
              style={{
                top: `${28 + (i % 3) * 14}%`,
                animationDelay: `${i * 80}ms`,
                background: `radial-gradient(circle, #ffffff 0%, ${i % 2 ? secondary : primary} 55%, transparent 100%)`,
                boxShadow: `0 0 16px ${primary}`,
              }}
            />
          ))}
        </>
      )}

      {kind === 'water_shield' && (
        <>
          <div
            className="animate-beast-shield absolute left-[4%] top-[14%] h-44 w-44 rounded-full border-[3px] opacity-0"
            style={{ borderColor: primary, background: `radial-gradient(circle, transparent 50%, ${glow} 100%)`, boxShadow: `0 0 24px ${glow}` }}
          />
          <svg viewBox="0 0 300 60" className="animate-beast-dash absolute bottom-[16%] left-[10%] h-14 w-[80%] opacity-0">
            <path d="M0 40 Q 25 10 50 40 T 100 40 T 150 40 T 200 40 T 250 40 T 300 40" fill="none" stroke={primary} strokeWidth="6" />
            <path d="M0 40 Q 25 10 50 40 T 100 40 T 150 40 T 200 40 T 250 40 T 300 40" fill="none" stroke={secondary} strokeWidth="2" />
          </svg>
        </>
      )}

      {(kind === 'jade_heal' || kind === 'crane_feather') && (
        <>
          <div
            className="animate-beast-shield absolute left-[6%] top-[18%] h-40 w-40 rounded-full opacity-0"
            style={{ background: `radial-gradient(circle, ${glow} 0%, transparent 70%)` }}
          />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className="animate-beast-rise absolute h-3 w-2 rounded-full opacity-0"
              style={{
                left: `${12 + i * 4}%`,
                bottom: '22%',
                animationDelay: `${i * 90}ms`,
                background: kind === 'crane_feather' ? (i % 2 ? secondary : primary) : i % 2 ? secondary : primary,
                boxShadow: `0 0 8px ${glow}`,
              }}
            />
          ))}
          <div
            className="animate-beast-impact absolute right-[12%] top-[30%] h-24 w-24 rounded-full opacity-0"
            style={{ background: `radial-gradient(circle, ${primary} 0%, transparent 70%)`, animationDelay: '220ms' }}
          />
        </>
      )}
    </>
  );
};

const EnemySprite2D: React.FC<{
  battle: BattleState;
  isAttacking: boolean;
  isHit: boolean;
}> = ({ battle, isAttacking, isHit }) => {
  const { enemy, mode } = battle;
  const isBoss = Boolean(enemy.isBoss);
  const scaleClass = isBoss ? 'scale-110' : 'scale-100';

  const renderShape = () => {
    // 0. 問心塔三大機制首領（玄甲古龜 / 反震傀儡 / 血煞魔修）
    if (enemy.mechanic === 'armoredTortoise') {
      return (
        <g transform="translate(80, 92)">
          <circle cx="0" cy="0" r="50" fill="rgba(47,93,107,0.18)" stroke="#2f5d6b" strokeWidth="1.5" strokeDasharray="6 4" />
          <ellipse cx="0" cy="14" rx="44" ry="26" fill="#294852" stroke="#182b31" strokeWidth="2" />
          <path d="M -30 4 Q 0 -22 30 4 L 22 24 L -22 24 Z" fill="#3a6a78" stroke="#c9a556" strokeWidth="1.8" />
          <line x1="0" y1="-10" x2="0" y2="24" stroke="#c9a556" strokeWidth="1.4" />
          <line x1="-22" y1="10" x2="22" y2="10" stroke="#c9a556" strokeWidth="1.4" />
          <path d="M -40 16 L -54 8 L -52 22 Z" fill="#294852" stroke="#182b31" strokeWidth="1.5" />
          <circle cx="-48" cy="12" r="2.2" fill="#ffd978" />
        </g>
      );
    }
    if (enemy.mechanic === 'thornsPuppet') {
      return (
        <g transform="translate(80, 88)">
          <circle cx="0" cy="0" r="48" fill="rgba(111,59,125,0.18)" stroke="#8b5ca3" strokeWidth="1.8" strokeDasharray="4 4" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <polygon
              key={deg}
              points="0,-54 5,-40 -5,-40"
              fill="#6f3b7d"
              transform={`rotate(${deg})`}
              opacity="0.85"
            />
          ))}
          <rect x="-20" y="-12" width="40" height="48" rx="6" fill="#3a2a42" stroke="#b98bd4" strokeWidth="2" />
          <circle cx="0" cy="-24" r="14" fill="#2a1d30" stroke="#b98bd4" strokeWidth="1.8" />
          <circle cx="-5" cy="-24" r="2.2" fill="#ff94e0" />
          <circle cx="5" cy="-24" r="2.2" fill="#ff94e0" />
        </g>
      );
    }
    if (enemy.mechanic === 'bloodFiend') {
      return (
        <g transform="translate(80, 88)">
          <circle cx="0" cy="0" r="48" fill="rgba(143,41,30,0.22)" />
          <path d="M -28 42 Q -38 0 -18 -20 L 18 -20 Q 38 0 28 42 Z" fill="#461310" stroke="#c83f32" strokeWidth="1.8" />
          <path d="M -16 -20 L -24 -42 L -6 -24 M 16 -20 L 24 -42 L 6 -24" fill="#8f291e" stroke="#2c0b09" strokeWidth="1.3" />
          <circle cx="0" cy="-24" r="13" fill="#2b0d0b" stroke="#e05242" strokeWidth="1.6" />
          <circle cx="-5" cy="-24" r="2.2" fill="#ff6652" />
          <circle cx="5" cy="-24" r="2.2" fill="#ff6652" />
        </g>
      );
    }

    // 1. 赤焰魔猿 / 妖塔妖王
    if (enemy.id.includes('ape') || enemy.mechanic === 'enrage') {
      return (
        <g transform="translate(80, 88)">
          <circle cx="0" cy="0" r="46" fill="rgba(184,58,45,0.16)" />
          {/* Flame mane */}
          <path
            d="M -34 10 Q -48 -24 -20 -42 Q 0 -58 20 -42 Q 48 -24 34 10 Z"
            fill="#5e211b"
            stroke="#d96630"
            strokeWidth="2"
          />
          {/* Broad Ape Torso */}
          <path d="M -28 -6 Q 0 -20 28 -6 L 34 46 L -34 46 Z" fill="#2d1a18" stroke="#8f291e" strokeWidth="1.8" />
          {/* Glowing chest scar */}
          <path d="M -12 8 L 0 24 L 14 4" fill="none" stroke="#ff9666" strokeWidth="2.4" strokeLinecap="round" />
          {/* Fierce Head */}
          <circle cx="0" cy="-20" r="17" fill="#3a201d" stroke="#b83a2d" strokeWidth="1.6" />
          <circle cx="-6" cy="-22" r="2.2" fill="#ffcc66" />
          <circle cx="6" cy="-22" r="2.2" fill="#ffcc66" />
          {/* Giant Fist raised left */}
          <circle cx="-34" cy="14" r="13" fill="#46201a" stroke="#e07443" strokeWidth="1.8" />
        </g>
      );
    }

    // 2. 寒霜蛟龍 / 洪荒巨擘
    if (enemy.id.includes('dragon') || mode === 'worldBoss') {
      const isWorld = mode === 'worldBoss';
      const primary = isWorld ? '#4f2419' : '#1e4652';
      const accent = isWorld ? '#e8b95b' : '#7ec2cf';
      return (
        <g transform="translate(80, 88)">
          <circle cx="0" cy="0" r="48" fill={isWorld ? 'rgba(166,77,36,0.18)' : 'rgba(47,93,107,0.18)'} />
          {/* Coiling Serpent/Taotie Body */}
          <path
            d="M 42 40 C 58 10, 44 -34, 6 -40 C -28 -44, -44 -14, -22 10 C 4 32, 24 26, 20 44"
            fill="none"
            stroke={primary}
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M 42 40 C 58 10, 44 -34, 6 -40 C -28 -44, -44 -14, -22 10"
            fill="none"
            stroke={accent}
            strokeWidth="3"
            strokeDasharray="6 5"
          />
          {/* Horned Dragon / Taotie Head facing left */}
          <g transform="translate(-26, -8)">
            <path d="M 18 -14 L -20 -8 L -14 10 L 14 12 Z" fill={primary} stroke={accent} strokeWidth="1.8" />
            <path d="M 4 -12 L 18 -30 M -4 -10 L 6 -28" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="-8" cy="-2" r="2.4" fill="#ffe69a" />
          </g>
        </g>
      );
    }

    // 3. 九霄天劫 / 域外天魔
    if (mode === 'tribulation' || mode === 'outerDemon') {
      const isDemon = mode === 'outerDemon';
      const strokeCol = isDemon ? '#b83a76' : '#8b63d9';
      const fillCol = isDemon ? '#24182a' : '#2a2242';
      return (
        <g transform="translate(80, 88)">
          <circle cx="0" cy="-4" r="50" fill={isDemon ? 'rgba(122,43,88,0.22)' : 'rgba(111,66,181,0.22)'} />
          {/* Void Wings / Thunder Halo */}
          <path
            d="M -6 -10 C -44 -48, -62 -20, -46 18 C -30 4, -18 4, -6 14 Z"
            fill={fillCol}
            stroke={strokeCol}
            strokeWidth="1.8"
          />
          <path
            d="M 6 -10 C 44 -48, 62 -20, 46 18 C 30 4, 18 4, 6 14 Z"
            fill={fillCol}
            stroke={strokeCol}
            strokeWidth="1.8"
          />
          {/* Floating Armored Entity */}
          <path d="M -20 -18 L 20 -18 L 28 38 L -28 38 Z" fill={fillCol} stroke={strokeCol} strokeWidth="2" />
          <polygon points="0,-46 -12,-24 12,-24" fill={strokeCol} opacity="0.85" />
          <circle cx="0" cy="-22" r="13" fill="#17141f" stroke={strokeCol} strokeWidth="1.6" />
          <circle cx="-5" cy="-22" r="2.2" fill={isDemon ? '#ff6b9e' : '#e0c7ff'} />
          <circle cx="5" cy="-22" r="2.2" fill={isDemon ? '#ff6b9e' : '#e0c7ff'} />
        </g>
      );
    }

    // 4. 仙榜切磋對手 (劍修/體修/法修)
    if (mode === 'ranking') {
      return (
        <g transform="translate(80, 86)">
          <circle cx="0" cy="-4" r="44" fill="rgba(166,124,51,0.16)" stroke="#cfa14b" strokeWidth="1.2" strokeDasharray="5 5" />
          {/* Flowing rival robe facing left */}
          <path d="M -18 14 L 18 14 L 30 56 L -30 56 Z" fill="#2d4f5c" stroke="#cfa14b" strokeWidth="1.6" />
          <path d="M -20 -14 L 18 -14 L 28 20 L -24 20 Z" fill="#2d4f5c" stroke="#1f2421" strokeWidth="1.4" />
          <path d="M -8 -14 L 0 4 L 10 -14" fill="none" stroke="#cfa14b" strokeWidth="2.4" />
          {/* Rival sword pointing left */}
          <line x1="-8" y1="6" x2="-58" y2="-4" stroke="#cfa14b" strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="-24,1 -62,-5 -24,6" fill="#f7f2e7" stroke="#2f5d6b" strokeWidth="1" />
          {/* Head */}
          <circle cx="0" cy="-30" r="12" fill="#f3dcc4" stroke="#362c24" strokeWidth="1.3" />
          <path d="M -11 -32 Q 0 -44 12 -32 Q 16 -18 12 -6 L 4 -18 Z" fill="#202221" />
          <circle cx="-4" cy="-30" r="1.4" fill="#202221" />
        </g>
      );
    }

    // 5. Default Ink Beast / Rogue Cultivator
    return (
      <g transform="translate(80, 88)">
        <circle cx="0" cy="0" r="42" fill="rgba(45,106,98,0.14)" />
        <path d="M -28 36 Q -36 -8 -14 -26 Q 0 -38 18 -24 Q 40 -4 30 36 Z" fill="#2a3531" stroke="#53786d" strokeWidth="1.8" />
        <path d="M -16 -24 L -28 -44 L -6 -28 M 14 -24 L 26 -44 L 4 -28" fill="#465952" stroke="#1f2421" strokeWidth="1.2" />
        <circle cx="-8" cy="-10" r="2.5" fill="#d96630" />
        <circle cx="6" cy="-10" r="2.5" fill="#d96630" />
        <path d="M -12 4 Q -4 10 6 4" fill="none" stroke="#e8e2d2" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    );
  };

  return (
    <div
      className={`relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32 ${scaleClass} ${
        isHit ? 'animate-hit-shake' : ''
      }`}
    >
      <svg
        viewBox="0 0 160 160"
        className={`h-full w-full overflow-visible ${
          isAttacking ? 'animate-enemy-lunge' : 'animate-fighter-float'
        }`}
      >
        {renderShape()}
      </svg>
    </div>
  );
};

export const BattleStage2D: React.FC<BattleStage2DProps> = ({
  battle,
  playerName,
  equippedCostumes,
  deployedBeast,
  deployedBeastLevel,
}) => {
  const [logsExpanded, setLogsExpanded] = useState(false);
  const [flareSeq, setFlareSeq] = useState(0);

  const theme = STAGE_THEMES[battle.mode] ?? STAGE_THEMES.explore;
  const phaseInfo = getEnemyPhaseInfo(battle.enemyHp, battle.enemyMaxHp, battle.enemy.phases ?? 1);
  const ePct = phaseInfo.phasePct;
  const pPct = Math.max(0, Math.min(100, Math.round((battle.playerHp / Math.max(1, battle.playerMaxHp)) * 100)));
  const mpPct = Math.max(0, Math.min(100, Math.round((battle.playerMp / Math.max(1, battle.playerMaxMp)) * 100)));

  const robeDef = COSTUME_BY_ID[equippedCostumes?.robe ?? STARTER_COSTUME_IDS.robe];
  const backDef = COSTUME_BY_ID[equippedCostumes?.back ?? STARTER_COSTUME_IDS.back];
  const maxRank = Math.max(
    RARITY_RANK[robeDef?.rarity ?? 'epic'] ?? 4,
    RARITY_RANK[backDef?.rarity ?? 'epic'] ?? 4
  );
  const isChaosPlus = maxRank >= 9;
  const isDragonBack = backDef?.id === 'back_golden_dragon';

  const vfxSeq = battle.vfxSeq ?? 0;
  const vfxType = battle.vfxType ?? 'none';
  const heroAttacking =
    vfxSeq > 0 && vfxType !== 'none' && vfxType !== 'heal' && battle.lastShake !== 'none';
  const enemyAttacking = vfxSeq > 0 && battle.lastShake === 'player' && battle.phase === 'active';
  const beastAttacking = vfxSeq > 0 && vfxType === 'beast';
  const beastVfx = deployedBeast ? BEAST_VFX[deployedBeast.id] : undefined;
  const [beastImgFailed, setBeastImgFailed] = useState(false);
  useEffect(() => setBeastImgFailed(false), [deployedBeast?.id]);

  useEffect(() => {
    if (
      vfxSeq > 0 &&
      (vfxType === 'skill' || vfxType === 'artifact' || vfxType === 'lightning' || vfxType === 'flame')
    ) {
      setFlareSeq((n) => n + 1);
    }
  }, [vfxSeq, vfxType]);

  return (
    <div className="space-y-2.5">
      {/* 2D Xuan-paper Ink Arena */}
      <div
        data-testid="battle-stage-2d"
        className="relative overflow-hidden rounded-[6px] border border-[#726044]/35 p-3 shadow-inner sm:p-4"
        style={{
          background: `linear-gradient(180deg, ${theme.skyTop} 0%, ${theme.skyBottom} 100%)`,
        }}
      >
        {/* Distant ink mountains & drifting clouds inside stage */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        >
          <path
            d="M0,125 C95,70 180,140 275,92 C370,45 455,135 600,82 L600,180 L0,180 Z"
            fill={theme.ridge}
          />
          <path
            d="M0,150 C140,120 260,162 420,132 C500,118 560,148 600,138 L600,180 L0,180 Z"
            fill={theme.accent}
            opacity="0.45"
          />
        </svg>

        {/* Low HP cinnabar warning border */}
        {pPct < 30 && battle.phase === 'active' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-[6px] border-2 border-[#b83a2d]/50 shadow-[inset_0_0_24px_rgba(184,58,45,0.28)]"
          />
        )}

        {/* Top Arena HUD: Left Player Info vs Right Enemy Info */}
        <div className="relative z-10 grid grid-cols-2 gap-2.5 sm:gap-4">
          {/* Player Status Header */}
          <div className="rounded-[4px] border border-[#2d6a62]/30 bg-[#f7f4eb]/88 p-2 backdrop-blur-[2px]">
            <div className="flex items-center justify-between gap-1 text-[11px]">
              <span className="truncate font-semibold text-[#1e4d47]">{playerName}</span>
              <span className="shrink-0 tabular-nums text-[10px] text-[#3e4641]">
                {formatNum(battle.playerHp)}/{formatNum(battle.playerMaxHp)}
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-[2px] bg-[#c7dad2]">
              <div className="h-full bg-[#2d6a62] transition-all duration-200" style={{ width: `${pPct}%` }} />
            </div>
            <div className="mt-1 flex items-center justify-between gap-1">
              <div className="h-1.5 flex-1 overflow-hidden rounded-[2px] bg-[#d8e0dc]">
                <div className="h-full bg-[#3f7588] transition-all duration-200" style={{ width: `${mpPct}%` }} />
              </div>
              <span className="text-[9px] tabular-nums text-[#3f7588]">靈 {battle.playerMp}</span>
            </div>
            {battle.playerStatuses.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1 text-[9px] text-[#1e4d47]">
                {battle.playerStatuses.map((s, idx) => (
                  <span key={idx} className="rounded-[2px] border border-[#2d6a62]/30 bg-[#e9f4ef] px-1">
                    {STATUS_LABELS[s.type] ?? s.type} {s.turns}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Enemy Status Header */}
          <div className="rounded-[4px] border border-[#b83a2d]/35 bg-[#fbf2ee]/90 p-2 text-right backdrop-blur-[2px]">
            <div className="flex items-center justify-between gap-1 text-[11px]">
              <span className="shrink-0 tabular-nums text-[10px] text-[#525954]">
                {formatNum(battle.enemyHp)}/{formatNum(battle.enemyMaxHp)}
              </span>
              <span className="truncate font-semibold text-[#8f291e]">{battle.enemy.name}</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-[2px] bg-[#e2c6be]">
              <div
                className={`h-full transition-all duration-200 ${
                  battle.enemyEnraged ? 'bg-gradient-to-r from-[#8f291e] to-[#e0522c]' : 'bg-[#b83a2d]'
                }`}
                style={{ width: `${ePct}%` }}
              />
            </div>
            <div className="mt-1 flex flex-wrap items-center justify-end gap-1.5 text-[9px]">
              {battle.enemyEnraged && (
                <span className="rounded-[2px] bg-[#b83a2d] px-1 text-[#faf5ea]">狂暴+40%</span>
              )}
              {(battle.enemyShield ?? 0) > 0 && (
                <span className="inline-flex items-center gap-0.5 rounded-[2px] bg-[#e3eff2] px-1 text-[#1e4652]">
                  <Shield className="h-2.5 w-2.5" />
                  {formatNum(battle.enemyShield)}
                </span>
              )}
              {phaseInfo.totalPhases > 1 && (
                <span className="text-[#8f291e]">
                  第{phaseInfo.currentPhase}/{phaseInfo.totalPhases}階
                </span>
              )}
              <span className="truncate text-[#7b6c52]">{battle.enemy.title}</span>
            </div>
            {battle.enemyStatuses.length > 0 && (
              <div className="mt-1 flex flex-wrap justify-end gap-1 text-[9px] text-[#8f291e]">
                {battle.enemyStatuses.map((s, idx) => (
                  <span key={idx} className="rounded-[2px] border border-[#b83a2d]/30 bg-[#fff5f2] px-1">
                    {STATUS_LABELS[s.type] ?? s.type} {s.turns}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 2D Fighters Arena Row */}
        <div className="relative z-10 mt-2 flex min-h-[156px] items-center justify-between px-1 sm:min-h-[176px] sm:px-4">
          {/* Scene Label subtle watermark */}
          <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 text-[10px] tracking-widest text-[#525954]/65">
            {theme.label}
          </div>

          {/* Left: Dynamic Cultivator + Beast Companion */}
          <div className="relative flex flex-col items-center">
            {/* Deployed spirit beast floating behind-left of the cultivator */}
            {deployedBeast?.imageUrl && !beastImgFailed && (
              <div
                key={`beast-sprite-${beastAttacking ? vfxSeq : 'idle'}`}
                aria-hidden="true"
                className={`pointer-events-none absolute -left-6 -top-4 z-0 h-24 w-24 sm:-left-10 sm:h-28 sm:w-28 ${
                  beastAttacking ? 'animate-beast-lunge' : 'animate-beast-idle'
                }`}
                style={{ filter: `drop-shadow(0 0 10px ${beastVfx?.glow ?? 'rgba(45,106,98,0.4)'})` }}
              >
                <img
                  src={deployedBeast.imageUrl}
                  alt={deployedBeast.name}
                  onError={() => setBeastImgFailed(true)}
                  className="h-full w-full object-contain"
                />
              </div>
            )}
            {/* Floating numbers on player */}
            <div className="pointer-events-none absolute inset-x-0 -top-2 z-30 h-14 overflow-visible">
              {(battle.floats ?? [])
                .filter((f) => f.target === 'player')
                .map((f) => (
                  <span
                    key={f.id}
                    className={`animate-dmg-pop font-calligraphy absolute left-1/2 top-2 whitespace-nowrap text-xl tracking-wide drop-shadow-[0_1px_2px_rgba(255,250,240,0.95)] ${
                      f.tone === 'heal'
                        ? 'text-[#26694a]'
                        : f.tone === 'shield'
                          ? 'text-[#2f5d6b]'
                          : 'text-[#b83a2d]'
                    }`}
                  >
                    {f.text}
                  </span>
                ))}
            </div>

            <CultivatorAvatar
              pose="combat"
              size="md"
              equippedCostumes={equippedCostumes}
              isAttacking={heroAttacking}
              isHit={battle.lastShake === 'player'}
              flareSeq={flareSeq}
              realmAccent={theme.accent}
            />

            {deployedBeast && (
              <div className=" -mt-2 flex items-center gap-1 rounded-[3px] border border-[#2d6a62]/35 bg-[#f7f4eb]/90 px-1.5 py-0.5 text-[10px] text-[#1e4d47] shadow-sm">
                <Sparkles className="h-2.5 w-2.5 text-[#a67c33]" />
                <span>{deployedBeast.name}</span>
                {deployedBeastLevel && <span className="opacity-75">Lv.{deployedBeastLevel}</span>}
              </div>
            )}
          </div>

          {/* Center VFX Layer */}
          {vfxSeq > 0 && vfxType !== 'none' && (
            <div
              key={`stage-vfx-${vfxSeq}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
            >
              {(vfxType === 'slash' || vfxType === 'skill') && (isDragonBack || isChaosPlus) && (
                <svg viewBox="0 0 260 120" className="animate-dragon-swipe h-32 w-56 opacity-0">
                  <path
                    d="M 18 92 C 88 22, 168 18, 242 34 C 176 48, 102 62, 34 102 Z"
                    fill={isChaosPlus ? 'rgba(146,98,219,0.72)' : 'rgba(218,165,56,0.78)'}
                  />
                  <path
                    d="M 28 86 Q 134 26 232 36"
                    fill="none"
                    stroke="#ffeaa3"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              )}

              {vfxType === 'slash' && !isDragonBack && !isChaosPlus && (
                <svg viewBox="0 0 220 96" className="animate-slash-arc h-28 w-44 opacity-0">
                  <path d="M18 82 Q 112 10 206 18 Q 124 38 42 88 Z" fill="rgba(184,58,45,0.75)" />
                  <path d="M28 78 Q 114 16 198 22" fill="none" stroke="#fbf3e6" strokeWidth="3.5" strokeLinecap="round" />
                </svg>
              )}

              {vfxType === 'beast' && beastVfx && <BeastSkillVfx {...beastVfx} />}

              {(vfxType === 'skill' || (vfxType === 'beast' && !beastVfx) || vfxType === 'artifact' || vfxType === 'flame') && (
                <svg viewBox="0 0 160 160" className="animate-lotus-burst h-36 w-36 opacity-0">
                  <circle
                    cx="80"
                    cy="80"
                    r="54"
                    fill="none"
                    stroke={
                      vfxType === 'beast'
                        ? '#2d6a62'
                        : vfxType === 'flame'
                          ? '#d96630'
                          : isChaosPlus
                            ? '#b882f5'
                            : '#cfa14b'
                    }
                    strokeWidth="3.2"
                    strokeDasharray="10 6"
                  />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <ellipse
                      key={deg}
                      cx="80"
                      cy="42"
                      rx="10"
                      ry="24"
                      fill={
                        vfxType === 'beast'
                          ? 'rgba(45,106,98,0.42)'
                          : vfxType === 'flame'
                            ? 'rgba(217,102,48,0.45)'
                            : isChaosPlus
                              ? 'rgba(146,98,219,0.45)'
                              : 'rgba(207,161,75,0.46)'
                      }
                      transform={`rotate(${deg} 80 80)`}
                    />
                  ))}
                </svg>
              )}

              {vfxType === 'lightning' && (
                <div className="animate-thunder absolute inset-0 flex items-center justify-center bg-[#fff4d1]/45 opacity-0">
                  <svg viewBox="0 0 120 120" className="h-28 w-28">
                    <path
                      d="M66 6 L34 62 L58 62 L46 114 L88 50 L62 50 Z"
                      fill="#cfa14b"
                      stroke="#8f291e"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}

              {vfxType === 'heal' && (
                <div className="animate-lotus-burst h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(45,106,98,0.38)_0%,transparent_72%)] opacity-0" />
              )}
            </div>
          )}

          {/* Right: Enemy 2D Silhouette + Floating Damages */}
          <div className="relative flex flex-col items-center">
            <div className="pointer-events-none absolute inset-x-0 -top-2 z-30 h-16 overflow-visible">
              {(battle.floats ?? [])
                .filter((f) => f.target === 'enemy')
                .map((f) => (
                  <span
                    key={f.id}
                    className={`animate-dmg-pop font-calligraphy absolute left-1/2 top-2 whitespace-nowrap tracking-wide drop-shadow-[0_1px_2px_rgba(255,250,240,0.96)] ${
                      f.tone === 'crit'
                        ? 'text-2xl text-[#b83a2d] sm:text-3xl'
                        : f.tone === 'beast'
                          ? 'text-xl text-[#1e4d47]'
                          : f.tone === 'shield'
                            ? 'text-lg text-[#2f5d6b]'
                            : f.tone === 'status'
                              ? 'text-lg text-[#845f1c]'
                              : 'text-2xl text-[#8f291e]'
                    }`}
                  >
                    {f.text}
                  </span>
                ))}
            </div>

            <EnemySprite2D
              battle={battle}
              isAttacking={enemyAttacking}
              isHit={battle.lastShake === 'enemy'}
            />

            {battle.enemy.mechanicLabel && (
              <span className="-mt-1 max-w-[130px] truncate rounded-[3px] border border-[#b83a2d]/30 bg-[#fbf2ee]/90 px-1.5 py-0.5 text-[9px] text-[#7c352d]">
                {battle.enemy.mechanicLabel}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Enemy Intent Telegraph */}
      {battle.phase === 'active' && battle.nextIntent && (
        <div
          className={`flex items-start gap-1.5 rounded-[4px] border px-2.5 py-1.5 text-[11px] leading-snug ${
            battle.nextIntent.tone === 'danger'
              ? 'border-[#b83a2d]/50 bg-[#fdf0e1] text-[#8f291e]'
              : battle.nextIntent.tone === 'reflect'
                ? 'border-[#6f3b7d]/50 bg-[#f2e8f6] text-[#5b2c78]'
                : battle.nextIntent.tone === 'shield'
                  ? 'border-[#2f5d6b]/45 bg-[#ebf3f5] text-[#1e4652]'
                  : 'border-[#726044]/25 bg-[#f7f2e7] text-[#525954]'
          }`}
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <div className="min-w-0">
            <span className="font-semibold">下回合預告【{battle.nextIntent.name}】</span>
            <span className="mx-1">·</span>
            <span>{battle.nextIntent.hint}</span>
          </div>
        </div>
      )}

      {/* Concise Move Banner + Expandable 2-line Combat Log */}
      <div className="rounded-[4px] border border-[#726044]/20 bg-[#faf6ec] px-2.5 py-2 text-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 truncate font-medium text-[#5c400e]">
            {battle.lastMoveBanner || battle.logs[0]?.text || '雙方對峙中...'}
          </div>
          <button
            type="button"
            onClick={() => setLogsExpanded((v) => !v)}
            className="inline-flex shrink-0 items-center gap-0.5 rounded-[3px] border border-[#726044]/25 bg-[#f1e8d6] px-2 py-0.5 text-[10px] text-[#525954] hover:bg-[#e7dcc5]"
          >
            <span>{logsExpanded ? '收起戰報' : '展開戰報'}</span>
            {logsExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>

        <div
          className={`mt-1.5 space-y-0.5 text-[11px] leading-snug ${
            logsExpanded ? 'max-h-28 overflow-y-auto border-t border-[#726044]/15 pt-1.5' : 'max-h-10 overflow-hidden'
          }`}
        >
          {(logsExpanded ? battle.logs : battle.logs.slice(0, 2)).map((line) => (
            <div
              key={line.id}
              className={
                line.tone === 'crit'
                  ? 'font-semibold text-[#b83a2d]'
                  : line.tone === 'beast'
                    ? 'text-[#2d6a62]'
                    : line.tone === 'enemy'
                      ? 'text-[#7c352d]'
                      : line.tone === 'system'
                        ? 'text-[#845f1c]'
                        : 'text-[#1f2421]'
              }
            >
              {line.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
