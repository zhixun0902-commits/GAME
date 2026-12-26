import { RealmStage, RealmThemeId } from '../types/game';
import { computeMajorAnchoredExps } from './pacingConfig';

interface MajorRealmSpec {
  name: string;
  section: '凡界' | '仙界' | '太初至高';
  theme: RealmThemeId;
  baseExp: number;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  baseCrit: number;
  baseQi: number;
  rate: number;
}

// 24 major realms × 4 minor stages = 96 total stages (0..95)
// Slow long-term cultivation curve: low initial Qi/s, steep exponential exp after 金丹 up to 大道永恆 (秭級)
const MAJOR_REALMS: MajorRealmSpec[] = [
  // 凡界篇 (0..10)
  { name: '凡人', section: '凡界', theme: 'sumo', baseExp: 90, baseHp: 220, baseAtk: 28, baseDef: 14, baseSpd: 100, baseCrit: 0.06, baseQi: 2, rate: 0.96 },
  { name: '練氣', section: '凡界', theme: 'sumo', baseExp: 420, baseHp: 520, baseAtk: 64, baseDef: 32, baseSpd: 108, baseCrit: 0.08, baseQi: 6, rate: 0.9 },
  { name: '築基', section: '凡界', theme: 'qinglan', baseExp: 2400, baseHp: 1250, baseAtk: 152, baseDef: 76, baseSpd: 118, baseCrit: 0.1, baseQi: 16, rate: 0.82 },
  { name: '金丹', section: '凡界', theme: 'qinglan', baseExp: 18000, baseHp: 3200, baseAtk: 390, baseDef: 195, baseSpd: 132, baseCrit: 0.12, baseQi: 45, rate: 0.72 },
  { name: '元嬰', section: '凡界', theme: 'jinxia', baseExp: 140000, baseHp: 8800, baseAtk: 1060, baseDef: 530, baseSpd: 148, baseCrit: 0.15, baseQi: 140, rate: 0.62 },
  { name: '化神', section: '凡界', theme: 'jinxia', baseExp: 1150000, baseHp: 24500, baseAtk: 2950, baseDef: 1480, baseSpd: 166, baseCrit: 0.18, baseQi: 460, rate: 0.54 },
  { name: '煉虛', section: '凡界', theme: 'ziqi', baseExp: 9800000, baseHp: 72000, baseAtk: 8600, baseDef: 4300, baseSpd: 186, baseCrit: 0.21, baseQi: 1550, rate: 0.46 },
  { name: '合體', section: '凡界', theme: 'ziqi', baseExp: 88000000, baseHp: 220000, baseAtk: 26500, baseDef: 13200, baseSpd: 210, baseCrit: 0.24, baseQi: 5600, rate: 0.4 },
  { name: '大乘', section: '凡界', theme: 'xianyun', baseExp: 820000000, baseHp: 680000, baseAtk: 82000, baseDef: 41000, baseSpd: 238, baseCrit: 0.27, baseQi: 21000, rate: 0.34 },
  { name: '渡劫', section: '凡界', theme: 'xianyun', baseExp: 7800000000, baseHp: 2150000, baseAtk: 260000, baseDef: 130000, baseSpd: 270, baseCrit: 0.31, baseQi: 82000, rate: 0.28 },
  { name: '飛升', section: '凡界', theme: 'xianyun', baseExp: 76000000000, baseHp: 7200000, baseAtk: 860000, baseDef: 430000, baseSpd: 310, baseCrit: 0.35, baseQi: 340000, rate: 0.24 },

  // 仙界篇 (11..18)
  { name: '真仙', section: '仙界', theme: 'zijin', baseExp: 9.2e11, baseHp: 2.6e7, baseAtk: 3.1e6, baseDef: 1.55e6, baseSpd: 360, baseCrit: 0.38, baseQi: 1.6e6, rate: 0.21 },
  { name: '金仙', section: '仙界', theme: 'zijin', baseExp: 1.2e13, baseHp: 9.8e7, baseAtk: 1.18e7, baseDef: 5.9e6, baseSpd: 420, baseCrit: 0.41, baseQi: 8.2e6, rate: 0.19 },
  { name: '太乙金仙', section: '仙界', theme: 'zijin', baseExp: 1.7e14, baseHp: 3.9e8, baseAtk: 4.7e7, baseDef: 2.35e7, baseSpd: 490, baseCrit: 0.44, baseQi: 4.6e7, rate: 0.17 },
  { name: '大羅金仙', section: '仙界', theme: 'zijin', baseExp: 2.6e15, baseHp: 1.6e9, baseAtk: 1.95e8, baseDef: 9.8e7, baseSpd: 570, baseCrit: 0.47, baseQi: 2.8e8, rate: 0.16 },
  { name: '混元大羅', section: '仙界', theme: 'xinghe', baseExp: 4.4e16, baseHp: 7.2e9, baseAtk: 8.6e8, baseDef: 4.3e8, baseSpd: 660, baseCrit: 0.5, baseQi: 1.9e9, rate: 0.15 },
  { name: '仙尊', section: '仙界', theme: 'xinghe', baseExp: 8.2e17, baseHp: 3.4e10, baseAtk: 4.1e9, baseDef: 2.05e9, baseSpd: 760, baseCrit: 0.53, baseQi: 1.4e10, rate: 0.14 },
  { name: '仙帝', section: '仙界', theme: 'xinghe', baseExp: 1.7e19, baseHp: 1.7e11, baseAtk: 2.05e10, baseDef: 1.02e10, baseSpd: 880, baseCrit: 0.56, baseQi: 1.1e11, rate: 0.13 },
  { name: '道祖', section: '仙界', theme: 'xinghe', baseExp: 3.9e20, baseHp: 9.2e11, baseAtk: 1.1e11, baseDef: 5.5e10, baseSpd: 1020, baseCrit: 0.59, baseQi: 9.5e11, rate: 0.12 },

  // 太初至高篇 (19..23)
  { name: '混元無極', section: '太初至高', theme: 'xinghe', baseExp: 9.8e21, baseHp: 5.5e12, baseAtk: 6.6e11, baseDef: 3.3e11, baseSpd: 1200, baseCrit: 0.62, baseQi: 9.2e12, rate: 0.11 },
  { name: '鴻蒙聖尊', section: '太初至高', theme: 'taichu', baseExp: 2.7e23, baseHp: 3.6e13, baseAtk: 4.3e12, baseDef: 2.15e12, baseSpd: 1420, baseCrit: 0.65, baseQi: 9.8e13, rate: 0.1 },
  { name: '太初主宰', section: '太初至高', theme: 'taichu', baseExp: 8.2e24, baseHp: 2.5e14, baseAtk: 3.0e13, baseDef: 1.5e13, baseSpd: 1680, baseCrit: 0.68, baseQi: 1.15e15, rate: 0.09 },
  { name: '混沌創世', section: '太初至高', theme: 'taichu', baseExp: 2.8e26, baseHp: 1.9e15, baseAtk: 2.25e14, baseDef: 1.12e14, baseSpd: 2000, baseCrit: 0.72, baseQi: 1.5e16, rate: 0.08 },
  { name: '大道永恆', section: '太初至高', theme: 'taichu', baseExp: 1.2e28, baseHp: 1.6e16, baseAtk: 1.9e15, baseDef: 9.5e14, baseSpd: 2400, baseCrit: 0.76, baseQi: 2.2e17, rate: 0.07 },
];

const MINOR_NAMES = ['初期', '中期', '後期', '圓滿'];
const MINOR_MULTS = [1, 1.55, 2.35, 3.6];

export const REALM_STAGES: RealmStage[] = [];

MAJOR_REALMS.forEach((major, majorIndex) => {
  const { minorExps } = computeMajorAnchoredExps(majorIndex, major.baseQi, MINOR_MULTS);
  MINOR_NAMES.forEach((minorName, minorIndex) => {
    const mult = MINOR_MULTS[minorIndex];
    const index = majorIndex * 4 + minorIndex;
    REALM_STAGES.push({
      index,
      majorIndex,
      majorName: major.name,
      minorIndex,
      minorName,
      fullName: `${major.name}${minorName}`,
      expRequired: minorExps[minorIndex],
      baseSuccessRate: Math.max(0.06, Number((major.rate - minorIndex * 0.015).toFixed(2))),
      baseStats: {
        hp: Math.round(major.baseHp * mult),
        atk: Math.round(major.baseAtk * mult),
        def: Math.round(major.baseDef * mult),
        spd: Math.round(major.baseSpd + minorIndex * (majorIndex >= 11 ? 18 : 4)),
        crit: Number(Math.min(0.82, major.baseCrit + minorIndex * 0.005).toFixed(3)),
      },
      qiPerSec: Math.max(1, Math.round(major.baseQi * Math.pow(mult, 0.72))),
      theme: major.theme,
      section: major.section,
    });
  });
});

export const MAX_REALM_INDEX = REALM_STAGES.length - 1;

export function getRealmSectionLabel(realmIndex: number): '凡界' | '仙界' | '太初至高' {
  const stage = REALM_STAGES[Math.max(0, Math.min(MAX_REALM_INDEX, realmIndex))];
  return stage?.section ?? '凡界';
}

export const REALM_THEME_META: Record<
  RealmThemeId,
  {
    name: string;
    skyTop: string;
    skyBottom: string;
    mountainFar: string;
    mountainMid: string;
    mountainNear: string;
    cloudFill: string;
    accent: string;
    sunColor: string;
  }
> = {
  sumo: {
    name: '素墨',
    skyTop: '#f5f0e5',
    skyBottom: '#e9e1cf',
    mountainFar: '#b8b6ac',
    mountainMid: '#8a8d84',
    mountainNear: '#515751',
    cloudFill: '#faf6ec',
    accent: '#2d6a62',
    sunColor: 'rgba(184, 58, 45, 0.16)',
  },
  qinglan: {
    name: '青嵐',
    skyTop: '#eef3ee',
    skyBottom: '#dde7df',
    mountainFar: '#93b2a9',
    mountainMid: '#588279',
    mountainNear: '#2d574f',
    cloudFill: '#f4f8f4',
    accent: '#24665d',
    sunColor: 'rgba(45, 106, 98, 0.18)',
  },
  jinxia: {
    name: '金霞',
    skyTop: '#f7efe0',
    skyBottom: '#ebd9b8',
    mountainFar: '#bfa989',
    mountainMid: '#8e7450',
    mountainNear: '#594731',
    cloudFill: '#fcf5e6',
    accent: '#a67c33',
    sunColor: 'rgba(207, 161, 75, 0.28)',
  },
  ziqi: {
    name: '紫氣',
    skyTop: '#f1ecf2',
    skyBottom: '#dfd5e3',
    mountainFar: '#a69ab0',
    mountainMid: '#6f617c',
    mountainNear: '#41384d',
    cloudFill: '#f7f3f8',
    accent: '#684c7c',
    sunColor: 'rgba(130, 92, 156, 0.2)',
  },
  xianyun: {
    name: '仙界金雲',
    skyTop: '#faf3e1',
    skyBottom: '#e8d8b0',
    mountainFar: '#c3b28c',
    mountainMid: '#8f7d55',
    mountainNear: '#4f4632',
    cloudFill: '#fff9eb',
    accent: '#a67c33',
    sunColor: 'rgba(218, 173, 76, 0.34)',
  },
  zijin: {
    name: '紫金仙雲',
    skyTop: '#f2ebf6',
    skyBottom: '#e5d2ba',
    mountainFar: '#a590b8',
    mountainMid: '#6b4e86',
    mountainNear: '#3d2a4d',
    cloudFill: '#fbf4ea',
    accent: '#8a4ca6',
    sunColor: 'rgba(196, 138, 72, 0.32)',
  },
  xinghe: {
    name: '星河混沌',
    skyTop: '#e7e8f1',
    skyBottom: '#d0cde0',
    mountainFar: '#868aa8',
    mountainMid: '#515278',
    mountainNear: '#2b2945',
    cloudFill: '#f1f0f7',
    accent: '#4a3d8c',
    sunColor: 'rgba(122, 102, 198, 0.28)',
  },
  taichu: {
    name: '太初金墨',
    skyTop: '#f4ecd8',
    skyBottom: '#d8c49a',
    mountainFar: '#b59c6b',
    mountainMid: '#6b5632',
    mountainNear: '#261e12',
    cloudFill: '#fdf7e6',
    accent: '#9c7216',
    sunColor: 'rgba(216, 166, 48, 0.4)',
  },
};

export const SUB_LAYER_CN_NUMS = ['一', '二', '三', '四', '五', '六', '七', '八', '九'] as const;

/**
 * 模仿《一念逍遙》：每個小境界內細分為多「重」
 * - 凡人 / 練氣：3 重（一重～三重）
 * - 築基 / 金丹 / 元嬰：5 重（一重～五重）
 * - 化神以上（含仙界與太初）：9 重（一重～九重）
 */
export function getSubLayerCountForRealm(realmIndex: number): number {
  const safe = Math.max(0, Math.min(MAX_REALM_INDEX, Math.floor(realmIndex)));
  const major = REALM_STAGES[safe]?.majorIndex ?? 0;
  if (major <= 1) return 3;
  if (major <= 4) return 5;
  return 9;
}

export function formatSubLayerLabel(subLayer: number): string {
  const idx = Math.max(0, Math.min(SUB_LAYER_CN_NUMS.length - 1, Math.floor(subLayer)));
  return `${SUB_LAYER_CN_NUMS[idx]}重`;
}

/**
 * 將單一小境界總需修為（stage.expRequired）以微增權重 1.06^i 切分為 N 段累計門檻：
 * - thresholds[0] = 0
 * - thresholds[1..N-1] = 凝聚第 2..N 重所需累計修為（嚴格遞增且小於 expRequired）
 * - thresholds[N] = stage.expRequired（突破下一小／大境界門檻）
 */
export function getSubLayerThresholds(realmIndex: number): number[] {
  const safe = Math.max(0, Math.min(MAX_REALM_INDEX, Math.floor(realmIndex)));
  const stage = REALM_STAGES[safe] ?? REALM_STAGES[0];
  const n = getSubLayerCountForRealm(safe);
  const total = Math.max(n, Math.round(stage.expRequired));
  const weights = Array.from({ length: n }, (_, i) => Math.pow(1.06, i));
  const weightSum = weights.reduce((a, b) => a + b, 0);

  const thresholds: number[] = [0];
  let acc = 0;
  for (let i = 0; i < n; i++) {
    if (i === n - 1) {
      thresholds.push(total);
    } else {
      acc += (total * weights[i]) / weightSum;
      const prev = thresholds[thresholds.length - 1];
      const maxAllowed = total - (n - 1 - i);
      const val = Math.min(maxAllowed, Math.max(prev + 1, Math.round(acc)));
      thresholds.push(val);
    }
  }
  return thresholds;
}

/** 依當前累計修為回傳可凝聚的最高重數索引（0 .. N-1） */
export function getMaxReachableSubLayer(realmIndex: number, exp: number): number {
  const safeExp = Math.max(0, Number.isFinite(exp) ? exp : 0);
  const thresholds = getSubLayerThresholds(realmIndex);
  const maxLayer = thresholds.length - 2; // 0 .. N-1
  let reachable = 0;
  for (let k = 1; k <= maxLayer; k++) {
    if (safeExp >= thresholds[k]) {
      reachable = k;
    } else {
      break;
    }
  }
  return reachable;
}

/**
 * 突破重數時的基礎屬性微幅成長：
 * - subLayer = 0（一重）完全沿用 stage.baseStats，與既有數值零誤差。
 * - subLayer > 0 時以正向比例微幅提升氣血／攻擊／防禦（最高約 +12%～+16%），
 *   保證所有 96 境（含大境圓滿與大道永恆）突破重數皆穩定正向成長，且遠低於跨小境躍升（+51%~+55%）。
 */
export function getSubLayerBaseStats(
  realmIndex: number,
  subLayer: number
): { hp: number; atk: number; def: number; spd: number; crit: number } {
  const safe = Math.max(0, Math.min(MAX_REALM_INDEX, Math.floor(realmIndex)));
  const stage = REALM_STAGES[safe] ?? REALM_STAGES[0];
  const n = getSubLayerCountForRealm(safe);
  const clamped = Math.max(0, Math.min(n - 1, Math.floor(Number.isFinite(subLayer) ? subLayer : 0)));
  if (clamped <= 0) {
    return stage.baseStats;
  }
  const growthMult = 1 + (clamped / n) * 0.18;
  return {
    hp: Math.max(stage.baseStats.hp + clamped, Math.round(stage.baseStats.hp * growthMult)),
    atk: Math.max(stage.baseStats.atk + clamped, Math.round(stage.baseStats.atk * growthMult)),
    def: Math.max(stage.baseStats.def + clamped, Math.round(stage.baseStats.def * growthMult)),
    spd: stage.baseStats.spd,
    crit: stage.baseStats.crit,
  };
}

export const SECONDARY_QI_SPEED_BONUS_PCT = 40;
export const SECONDARY_QI_SPEED_MULT = 1.4;

/**
 * 輔修修煉吐納效率：以輔修當前所處境界正常吐納速度再額外 +40%（1.4 倍），
 * 搭配同境 50% 強度補償，讓輔修追趕節奏合理且具價值。
 */
export function getSecondaryQiPerSec(
  secondaryRealmIndex: number,
  totalQiMultiplier = 1
): number {
  const safe = Math.max(0, Math.min(MAX_REALM_INDEX, Math.floor(secondaryRealmIndex)));
  const baseQi = REALM_STAGES[safe]?.qiPerSec ?? REALM_STAGES[0].qiPerSec;
  const safeMult =
    Number.isFinite(totalQiMultiplier) && totalQiMultiplier > 0 ? totalQiMultiplier : 1;
  return Math.max(1, Math.round(baseQi * safeMult * SECONDARY_QI_SPEED_MULT));
}
