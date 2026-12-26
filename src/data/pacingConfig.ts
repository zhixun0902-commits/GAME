import { Rarity } from '../types/game';

/**
 * 全域節奏除錯倍率（乘於最終 reqExp）
 * - 正式值：1.0（目標：第 1 天到金丹初、第 7 天飛升真仙）
 * - 測試高境界時可暫改為 0.01 / 0.1
 */
export const GLOBAL_PACE_MULTIPLIER = 1.0;

/**
 * 手動「引靈吐納」最短節流時間（毫秒）與單次掛機秒數倍率
 */
export const TAP_THROTTLE_MS = 350;
export const TAP_QI_SEC_MULT = 1.5;

/**
 * 修為丹縮放比例與單次硬上限（相對於當前小境界 expRequired）
 * - 凡品（common / uncommon）：15%
 * - 靈品（rare / epic）：25%
 * - 地品以上（legendary+）：35%（硬上限 35%，徹底避免低境吃高階丹連跳大境）
 */
export const EXP_PILL_CAP_RATIO = 0.35;

export function getExpPillRatioByRarity(rarity: Rarity): number {
  switch (rarity) {
    case 'common':
    case 'uncommon':
      return 0.15;
    case 'rare':
    case 'epic':
      return 0.25;
    default:
      return EXP_PILL_CAP_RATIO;
  }
}

export function computeScaledPillExpGain(stageExpRequired: number, rarity: Rarity): number {
  const safeReq = Math.max(1, stageExpRequired);
  const ratio = Math.min(EXP_PILL_CAP_RATIO, getExpPillRatioByRarity(rarity));
  return Math.max(1, Math.round(safeReq * ratio));
}

/**
 * 24 個大境界的目標淨掛機秒數（無代金券／無課正常遊玩）
 * - 凡人(0) 180s (3m)
 * - 練氣(1) 2400s (40m)
 * - 築基(2) 28800s (8h) → 累計 8.7h，首日穩到金丹初
 * - 金丹(3) 43200s (12h) → 第 2 天元嬰
 * - 元嬰(4) 57600s (16h) → 第 3 天化神
 * - 化神(5) 72000s (20h) → 第 4 天煉虛
 * - 煉虛(6) 79200s (22h) → 第 5 天合體
 * - 合體(7) 86400s (24h) → 第 6 天大乘
 * - 大乘(8) 86400s (24h) → 第 7 天白天渡劫
 * - 渡劫(9) 36000s (10h) + 飛升(10) 21600s (6h) = 57600s (16h) → 第 7 天晚間飛升真仙
 *   （總淨掛機 513,780 秒 ≈ 142.7 小時，預留約 25 小時給離線與天劫冷卻緩衝）
 * - 真仙(11)以上：長線節奏，自 259,200 秒（3 天）起逐境 ×1.35 遞增
 */
const MORTAL_TARGET_NET_SECONDS: number[] = [
  180, // 0 凡人 (3m)
  2400, // 1 練氣 (40m)
  28800, // 2 築基 (8h)
  43200, // 3 金丹 (12h)
  57600, // 4 元嬰 (16h)
  72000, // 5 化神 (20h)
  79200, // 6 煉虛 (22h)
  86400, // 7 合體 (24h)
  86400, // 8 大乘 (24h)
  36000, // 9 渡劫 (10h)  \__ 合計 57600s (16h)
  21600, // 10 飛升 (6h)  /
];

export const IMMORTAL_BASE_TARGET_SECONDS = 259200; // 3 days
export const IMMORTAL_GROWTH_FACTOR = 1.35;

export function getTargetNetSecondsForMajor(majorIndex: number): number {
  const m = Math.max(0, Math.floor(majorIndex));
  if (m < MORTAL_TARGET_NET_SECONDS.length) {
    return MORTAL_TARGET_NET_SECONDS[m];
  }
  const offset = m - MORTAL_TARGET_NET_SECONDS.length; // 真仙(11) => 0
  return Math.round(IMMORTAL_BASE_TARGET_SECONDS * Math.pow(IMMORTAL_GROWTH_FACTOR, offset));
}

/**
 * 正常（無代金券／無課）玩家在各該大境界的「典型綜合修煉倍率」
 * 反映基礎靈陣、普通功法、裝備與自然仙緣/稱號成長
 */
export function getTypicalF2pQiMultiplier(majorIndex: number): number {
  const table = [
    1.0, // 0 凡人
    1.25, // 1 練氣
    1.5, // 2 築基
    1.8, // 3 金丹
    2.1, // 4 元嬰
    2.5, // 5 化神
    2.9, // 6 煉虛
    3.4, // 7 合體
    4.0, // 8 大乘
    4.6, // 9 渡劫
    5.2, // 10 飛升
  ];
  if (majorIndex < table.length) return table[majorIndex];
  return Number((6.0 + (majorIndex - 11) * 0.5).toFixed(2));
}

/**
 * 小境界權重拆分：w_i = 1.25^i 正規化，確保整境總和精準等於 majorTotalExp
 */
export const MINOR_WEIGHT_BASE = 1.25;

export function splitMajorExpToMinors(majorTotalExp: number, minorCount: number): number[] {
  const safeTotal = Math.max(minorCount, Math.round(majorTotalExp));
  const rawWeights = Array.from({ length: minorCount }, (_, i) =>
    Math.pow(MINOR_WEIGHT_BASE, i)
  );
  const weightSum = rawWeights.reduce((acc, w) => acc + w, 0);
  const result: number[] = [];
  let allocated = 0;

  for (let i = 0; i < minorCount; i++) {
    if (i === minorCount - 1) {
      result.push(Math.max(1, safeTotal - allocated));
    } else {
      const share = Math.max(1, Math.round((safeTotal * rawWeights[i]) / weightSum));
      result.push(share);
      allocated += share;
    }
  }
  return result;
}

/**
 * 計算單一大境界各小段位的時間錨定 reqExp
 * @param majorIndex 大境界索引 (0..23)
 * @param baseQi 大境界基礎 qiPerSec
 * @param minorMultipliers 小境界數值倍率（用以計算境內平均基礎 qiPerSec）
 */
export function computeMajorAnchoredExps(
  majorIndex: number,
  baseQi: number,
  minorMultipliers: number[]
): {
  targetNetSec: number;
  expectedQiPerSec: number;
  majorTotalExp: number;
  minorExps: number[];
} {
  const avgMinorQiFactor =
    minorMultipliers.reduce((acc, mult) => acc + Math.pow(mult, 0.72), 0) /
    Math.max(1, minorMultipliers.length);
  const f2pMult = getTypicalF2pQiMultiplier(majorIndex);
  const expectedQiPerSec = Math.max(1, baseQi * avgMinorQiFactor * f2pMult);
  const targetNetSec = getTargetNetSecondsForMajor(majorIndex);
  const majorTotalExp = Math.max(
    minorMultipliers.length,
    Math.round(targetNetSec * expectedQiPerSec * GLOBAL_PACE_MULTIPLIER)
  );
  const minorExps = splitMajorExpToMinors(majorTotalExp, minorMultipliers.length);

  return { targetNetSec, expectedQiPerSec, majorTotalExp, minorExps };
}

export interface BreakthroughConditionItem {
  id: string;
  label: string;
  current: number;
  required: number;
  met: boolean;
}

export interface BreakthroughConditionStateLike {
  totalTaps?: number;
  combatPower?: number;
}

/**
 * 大境界輕量破境條件（僅跨大境界且練氣→築基起生效；小境界完全不限制）
 * 採安全讀取：若傳入物件缺少對應欄位則視為免檢，絕不報錯或卡死純掛機玩家。
 */
export function getBreakthroughConditions(
  majorRealmIndex: number,
  stateLike: BreakthroughConditionStateLike | null | undefined,
  majorPeakBasePower = 0
): { allMet: boolean; items: BreakthroughConditionItem[] } {
  // 凡人(0) → 練氣：無額外條件
  if (majorRealmIndex <= 0) {
    return { allMet: true, items: [] };
  }

  const items: BreakthroughConditionItem[] = [];

  if (majorRealmIndex === 1) {
    // 練氣(1) → 築基：入門引導條件（吐納 10 次 + 基礎戰力 1000）
    if (typeof stateLike?.totalTaps === 'number') {
      const reqTaps = 10;
      const curTaps = Math.max(0, Math.floor(stateLike.totalTaps));
      items.push({
        id: 'taps',
        label: '引靈吐納',
        current: curTaps,
        required: reqTaps,
        met: curTaps >= reqTaps,
      });
    }
    if (typeof stateLike?.combatPower === 'number') {
      const reqPower = 1000;
      const curPower = Math.max(0, Math.floor(stateLike.combatPower));
      items.push({
        id: 'power',
        label: '道友戰力',
        current: curPower,
        required: reqPower,
        met: curPower >= reqPower,
      });
    }
  } else if (typeof stateLike?.combatPower === 'number' && majorPeakBasePower > 0) {
    // 築基(2) → 金丹以上：輕量戰力門檻（取圓滿基礎戰力 72%，純掛機亦穩健可達）
    const reqPower = Math.max(1200, Math.round(majorPeakBasePower * 0.72));
    const curPower = Math.max(0, Math.floor(stateLike.combatPower));
    items.push({
      id: 'power',
      label: '道友戰力',
      current: curPower,
      required: reqPower,
      met: curPower >= reqPower,
    });
  }

  return {
    allMet: items.every((i) => i.met),
    items,
  };
}
