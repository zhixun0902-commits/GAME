import { PillDef } from '../types/game';

export const PILL_RESET_LIQUID_COST_VOUCHERS = 28;

export const PILLS_DATA: PillDef[] = [
  // 一、修為丹 (exp) — 設有每日服用上限
  {
    id: 'pill_juqi',
    name: '聚氣丹',
    category: 'exp',
    rarity: 'uncommon',
    tierLabel: '凡界',
    desc: '基礎修煉靈丹，立即獲得大量修為。',
    minRealmIndex: 0,
    expGain: 120,
    expRealmMult: 0.22,
    herbCost: 6,
    stoneCost: 60,
    voucherPrice: 4,
  },
  {
    id: 'pill_jiuzhuan',
    name: '九轉金丹',
    category: 'exp',
    rarity: 'immortal',
    tierLabel: '凡界',
    desc: '九次凝火而成之金丹，大幅推進金丹至飛升修為。',
    minRealmIndex: 12,
    expGain: 8000,
    expRealmMult: 0.42,
    herbCost: 22,
    stoneCost: 600,
    voucherPrice: 12,
  },
  {
    id: 'pill_taiyi',
    name: '太乙仙丹',
    category: 'exp',
    rarity: 'saint',
    tierLabel: '仙界',
    desc: '採九天星露煉製，仙界修士突破核心丹藥。',
    minRealmIndex: 44,
    expGain: 5e11,
    expRealmMult: 0.65,
    herbCost: 60,
    stoneCost: 4500,
    voucherPrice: 24,
  },
  {
    id: 'pill_hongmeng',
    name: '鴻蒙道果',
    category: 'exp',
    rarity: 'primordial',
    tierLabel: '太初',
    desc: '混沌初開孕育之至高道果，服之悟道千里。',
    minRealmIndex: 76,
    expGain: 2e21,
    expRealmMult: 1.0,
    herbCost: 160,
    stoneCost: 25000,
    voucherPrice: 68,
  },

  // 二、悟道增益丹 (buff) — 限時提升修煉速度
  {
    id: 'pill_wudao_1',
    name: '凝神悟道丹',
    category: 'buff',
    rarity: 'rare',
    tierLabel: '凡界',
    desc: '10 分鐘內自動吐納與閉關修煉速度 +50%。',
    minRealmIndex: 0,
    buffDurationSec: 600,
    buffQiPct: 50,
    herbCost: 10,
    stoneCost: 120,
    voucherPrice: 6,
  },
  {
    id: 'pill_wudao_2',
    name: '紫微悟道丹',
    category: 'buff',
    rarity: 'mythic',
    tierLabel: '仙界',
    desc: '10 分鐘內修煉速度 +120%，感悟星辰法則。',
    minRealmIndex: 20,
    buffDurationSec: 600,
    buffQiPct: 120,
    herbCost: 35,
    stoneCost: 1800,
    voucherPrice: 18,
  },
  {
    id: 'pill_wudao_3',
    name: '太初悟道果',
    category: 'buff',
    rarity: 'chaos',
    tierLabel: '太初',
    desc: '10 分鐘內修煉速度 +300%，直指大道本源。',
    minRealmIndex: 52,
    buffDurationSec: 600,
    buffQiPct: 300,
    herbCost: 90,
    stoneCost: 12000,
    voucherPrice: 38,
  },

  // 三、破境丹 (breakthrough) — 提高成功率並降低失敗損耗
  {
    id: 'pill_pojing',
    name: '護脈破境丹',
    category: 'breakthrough',
    rarity: 'rare',
    tierLabel: '凡界',
    desc: '突破成功率 +25%，失敗修為損耗減半。',
    minRealmIndex: 0,
    breakthroughBonus: 0.25,
    failLossReduce: 0.5,
    herbCost: 12,
    stoneCost: 180,
    voucherPrice: 8,
  },
  {
    id: 'pill_tianji',
    name: '天機渡劫丹',
    category: 'breakthrough',
    rarity: 'saint',
    tierLabel: '仙界',
    desc: '突破成功率 +40%，失敗僅損耗 6% 修為。',
    minRealmIndex: 36,
    breakthroughBonus: 0.4,
    failLossReduce: 0.72,
    herbCost: 45,
    stoneCost: 3200,
    voucherPrice: 22,
  },
  {
    id: 'pill_chuangshi',
    name: '創世道源丹',
    category: 'breakthrough',
    rarity: 'primordial',
    tierLabel: '太初',
    desc: '突破成功率 +60%，護持道基幾乎無損。',
    minRealmIndex: 68,
    breakthroughBonus: 0.6,
    failLossReduce: 0.9,
    herbCost: 120,
    stoneCost: 18000,
    voucherPrice: 58,
  },

  // 四、屬性丹 (stat) — 永久增加基礎屬性，隨境界解鎖上限
  {
    id: 'pill_atk_dan',
    name: '淬鋒攻擊丹',
    category: 'stat',
    rarity: 'epic',
    tierLabel: '凡界',
    desc: '永久提升基礎攻擊力（享受全百分比乘區放大！）。',
    minRealmIndex: 0,
    statType: 'atk',
    statValue: 35,
    herbCost: 14,
    stoneCost: 260,
    voucherPrice: 10,
  },
  {
    id: 'pill_hp_dan',
    name: '造化氣血丹',
    category: 'stat',
    rarity: 'epic',
    tierLabel: '凡界',
    desc: '永久提升基礎氣血上限（享受全百分比乘區放大！）。',
    minRealmIndex: 0,
    statType: 'hp',
    statValue: 260,
    herbCost: 14,
    stoneCost: 260,
    voucherPrice: 10,
  },
  {
    id: 'pill_def_dan',
    name: '玄嶽防禦丹',
    category: 'stat',
    rarity: 'epic',
    tierLabel: '凡界',
    desc: '永久提升基礎防禦力（享受全百分比乘區放大！）。',
    minRealmIndex: 0,
    statType: 'def',
    statValue: 22,
    herbCost: 14,
    stoneCost: 260,
    voucherPrice: 10,
  },
];

export const PILL_BY_ID: Record<string, PillDef> = Object.fromEntries(
  PILLS_DATA.map((p) => [p.id, p])
);

export const PILL_CATEGORY_LABELS: Record<PillDef['category'], string> = {
  exp: '修為丹',
  buff: '悟道增益丹',
  breakthrough: '破境丹',
  stat: '屬性丹',
};

export function getDailyExpPillCap(realmIndex: number, vipLevel: number): number {
  const major = Math.floor(Math.max(0, realmIndex) / 4);
  return 20 + Math.floor(major * 1.5) + vipLevel * 2;
}

export function getStatPillCap(realmIndex: number): number {
  const major = Math.floor(Math.max(0, realmIndex) / 4);
  return 10 + major * 8;
}

export const ALCHEMY_PACKS = [
  {
    id: 'ap_daily_exp',
    name: '仙丹百煉禮',
    subtitle: '九轉金丹 ×8 · 聚氣丹 ×15 · 洗髓清丹液 ×1',
    costVouchers: 30,
    rewards: {
      pills: { pill_juqi: 15, pill_jiuzhuan: 8 },
      cleanseLiquid: 1,
      herbs: 60,
    },
  },
  {
    id: 'ap_wudao_bundle',
    name: '太初悟道箱',
    subtitle: '凝神悟道 ×5 · 紫微悟道 ×3 · 太初悟道 ×1',
    costVouchers: 68,
    rewards: {
      pills: { pill_wudao_1: 5, pill_wudao_2: 3, pill_wudao_3: 1 },
      herbs: 100,
    },
  },
  {
    id: 'ap_stat_supreme',
    name: '造化洗髓包',
    subtitle: '攻血防屬性丹各 ×5 · 洗髓清丹液 ×2',
    costVouchers: 98,
    rewards: {
      pills: { pill_atk_dan: 5, pill_hp_dan: 5, pill_def_dan: 5 },
      cleanseLiquid: 2,
    },
  },
  {
    id: 'ap_treasure_hunt',
    name: '天機尋寶令包',
    subtitle: '探寶令 ×15 · 鴻蒙道果 ×1 · 創世道源丹 ×1',
    costVouchers: 128,
    rewards: {
      exploreTokens: 15,
      pills: { pill_hongmeng: 1, pill_chuangshi: 1 },
    },
  },
];

// =========================================================================
// 三系突破丹藥 × 6 品階（品階壓制、丹毒抗藥性、取得門檻）
// =========================================================================

export type PillGrade = 1 | 2 | 3 | 4 | 5 | 6;
export type TribulationPillSeries = 'cooldown' | 'protect' | 'heal';

export interface PillGradeMeta {
  grade: PillGrade;
  name: string;
  craftSuccessRate: number; // 基礎成丹率
  shopPurchasable: boolean; // 僅凡品/靈品允許靈石商店直購
  requiredMaterialHint: string; // 稀缺主材來源提示
  realmRangeLabel: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export const PILL_GRADES: Record<PillGrade, PillGradeMeta> = {
  1: {
    grade: 1,
    name: '凡品',
    craftSuccessRate: 0.85,
    shopPurchasable: true,
    requiredMaterialHint: '靈草與靈石即可煉製，亦可於坊市靈石直購',
    realmRangeLabel: '凡人～築基',
    color: '#525954',
    bgColor: '#f3ede0',
    borderColor: 'rgba(114,96,68,0.35)',
  },
  2: {
    grade: 2,
    name: '靈品',
    craftSuccessRate: 0.65,
    shopPurchasable: true,
    requiredMaterialHint: '靈草淬煉或坊市靈石直購（地品起禁售）',
    realmRangeLabel: '金丹～元嬰',
    color: '#2d6a62',
    bgColor: '#e6f0ec',
    borderColor: 'rgba(45,106,98,0.45)',
  },
  3: {
    grade: 3,
    name: '地品',
    craftSuccessRate: 0.45,
    shopPurchasable: false,
    requiredMaterialHint: '秘境深層掉落主材（禁靈石直購）',
    realmRangeLabel: '化神～煉虛',
    color: '#2c4e7e',
    bgColor: '#e4ebf5',
    borderColor: 'rgba(44,78,126,0.45)',
  },
  4: {
    grade: 4,
    name: '天品',
    craftSuccessRate: 0.25,
    shopPurchasable: false,
    requiredMaterialHint: '論道大會前 4 名 / 鎮妖塔高層限定主材',
    realmRangeLabel: '合體～渡劫',
    color: '#6b337e',
    bgColor: '#f2e8f6',
    borderColor: 'rgba(107,51,126,0.45)',
  },
  5: {
    grade: 5,
    name: '仙品',
    craftSuccessRate: 0.15,
    shopPurchasable: false,
    requiredMaterialHint: '星砂閣每週限兌 1 顆 / 域外天魔首領掉落',
    realmRangeLabel: '飛升～大羅金仙',
    color: '#9b6b18',
    bgColor: '#fdf2d6',
    borderColor: 'rgba(196,146,59,0.65)',
  },
  6: {
    grade: 6,
    name: '神品',
    craftSuccessRate: 0.08,
    shopPurchasable: false,
    requiredMaterialHint: '混沌秘境終極首領 / 論道大會魁首專屬兌換',
    realmRangeLabel: '混元大羅～大道永恆',
    color: '#8f291e',
    bgColor: '#faece8',
    borderColor: 'rgba(184,58,45,0.6)',
  },
};

export const PILL_GRADE_LIST: PillGrade[] = [1, 2, 3, 4, 5, 6];

export const TRIBULATION_SERIES_META: Record<
  TribulationPillSeries,
  { id: TribulationPillSeries; name: string; shortDesc: string }
> = {
  cooldown: {
    id: 'cooldown',
    name: '歸元丹',
    shortDesc: '縮減或清空渡劫冷卻（受品階壓制與丹毒抗藥性影響）',
  },
  protect: {
    id: 'protect',
    name: '護脈丹',
    shortDesc: '手動渡劫失敗時自動消耗 1 顆，基礎抵消 100% 修為損耗',
  },
  heal: {
    id: 'heal',
    name: '渡劫丹',
    shortDesc: '天劫內吞丹調息優先消耗，強化回血並附帶短暫減傷',
  },
};

export interface TribulationPillDef {
  id: string;
  series: TribulationPillSeries;
  grade: PillGrade;
  name: string;
  baseEffect: number; // cooldown: 1.0 (100% clear); protect: 1.0 (100% mitigate); heal: 0.25 extra heal ratio
  craftSuccessRate: number;
  shopPurchasable: boolean;
  requiredMaterialHint: string;
  desc: string;
}

const SERIES_ID_PREFIX: Record<TribulationPillSeries, string> = {
  cooldown: 'pill_guiyuan',
  protect: 'pill_humai',
  heal: 'pill_dujie',
};

const SERIES_BASE_EFFECT: Record<TribulationPillSeries, number> = {
  cooldown: 1.0,
  protect: 1.0,
  heal: 0.25,
};

export const TRIBULATION_PILLS: TribulationPillDef[] = (
  ['cooldown', 'protect', 'heal'] as TribulationPillSeries[]
).flatMap((series) =>
  PILL_GRADE_LIST.map((grade) => {
    const gMeta = PILL_GRADES[grade];
    const sMeta = TRIBULATION_SERIES_META[series];
    return {
      id: `${SERIES_ID_PREFIX[series]}_${grade}`,
      series,
      grade,
      name: `${gMeta.name}・${sMeta.name}`,
      baseEffect: SERIES_BASE_EFFECT[series],
      craftSuccessRate: gMeta.craftSuccessRate,
      shopPurchasable: gMeta.shopPurchasable,
      requiredMaterialHint: gMeta.requiredMaterialHint,
      desc: sMeta.shortDesc,
    };
  })
);

export const TRIBULATION_PILL_BY_ID: Record<string, TribulationPillDef> = Object.fromEntries(
  TRIBULATION_PILLS.map((p) => [p.id, p])
);

export function getTribulationPillsBySeries(series: TribulationPillSeries): TribulationPillDef[] {
  return TRIBULATION_PILLS.filter((p) => p.series === series);
}

/**
 * 將大境界索引（0..23）映射為 1..6 對應丹藥品階
 */
export function getRealmPillTier(majorRealmIndex: number): PillGrade {
  const m = Math.max(0, Math.floor(majorRealmIndex));
  if (m <= 2) return 1; // 凡人、練氣、築基 → 凡品
  if (m <= 4) return 2; // 金丹、元嬰 → 靈品
  if (m <= 6) return 3; // 化神、煉虛 → 地品
  if (m <= 9) return 4; // 合體、大乘、渡劫 → 天品
  if (m <= 14) return 5; // 飛升～大羅金仙 → 仙品
  return 6; // 混元大羅～大道永恆 → 神品
}

/**
 * 品階壓制純函式
 * - pillGrade >= realmTier: 1.0 (100%)
 * - realmTier - pillGrade === 1: 0.5 (50%)
 * - realmTier - pillGrade >= 2: 0.15 (15%)
 */
export function getPillEfficiency(realmTier: number, pillGrade: number): number {
  if (pillGrade >= realmTier) return 1.0;
  const diff = realmTier - pillGrade;
  if (diff === 1) return 0.5;
  return 0.15;
}

export function getPillSuppressionHint(realmTier: number, pillGrade: number): string | null {
  if (realmTier - pillGrade >= 2) return '藥力微薄，難以奏效';
  if (realmTier - pillGrade === 1) return '品階略低，藥效減半';
  return null;
}

/**
 * 歸元丹抗藥性（丹毒）倍率
 * 同大境界前 2 次使用（count < 2）：1.0
 * 第 3 次起（count >= 2）：0.25
 */
export function getPillResistanceMult(pillResistanceCount: number): number {
  return pillResistanceCount >= 2 ? 0.25 : 1.0;
}

export function computeCooldownPillReduction(
  realmTier: number,
  pillGrade: number,
  pillResistanceCount: number
): {
  efficiency: number;
  resistanceMult: number;
  finalRatio: number; // 0..1 fraction of remaining cooldown removed
  suppressionHint: string | null;
  resistanceActive: boolean;
} {
  const efficiency = getPillEfficiency(realmTier, pillGrade);
  const resistanceActive = pillResistanceCount >= 2;
  const resistanceMult = getPillResistanceMult(pillResistanceCount);
  const finalRatio = Math.min(1, efficiency * resistanceMult);
  return {
    efficiency,
    resistanceMult,
    finalRatio,
    suppressionHint: getPillSuppressionHint(realmTier, pillGrade),
    resistanceActive,
  };
}

export function computeProtectPillMitigation(
  realmTier: number,
  pillGrade: number
): {
  efficiency: number;
  mitigationRatio: number; // 0..1 fraction of reqExp loss prevented
  suppressionHint: string | null;
} {
  const efficiency = getPillEfficiency(realmTier, pillGrade);
  return {
    efficiency,
    mitigationRatio: Math.min(1, efficiency),
    suppressionHint: getPillSuppressionHint(realmTier, pillGrade),
  };
}

export function computeHealPillEffect(
  realmTier: number,
  pillGrade: number
): {
  efficiency: number;
  extraHealPct: number; // added on top of base perk.pillHealPct
  damageReduction: number; // brief damage reduction fraction for that wave (0.15 base + 0.25*eff)
  suppressionHint: string | null;
} {
  const efficiency = getPillEfficiency(realmTier, pillGrade);
  return {
    efficiency,
    extraHealPct: Number((0.25 * efficiency).toFixed(3)),
    damageReduction: Number((0.15 + 0.25 * efficiency).toFixed(3)),
    suppressionHint: getPillSuppressionHint(realmTier, pillGrade),
  };
}

/**
 * 安全讀取蘇沐瑤（su_muyao）仙緣好感帶來的成丹率加成
 * 若專案尚未建立或無相關欄位，預設回傳 0，絕不報錯
 */
export function getSuMuyaoCraftBonus(
  stateLike:
    | { xianYuan?: { companions?: Record<string, { affection?: number } | undefined> } }
    | null
    | undefined
): number {
  const affection = stateLike?.xianYuan?.companions?.su_muyao?.affection;
  if (typeof affection !== 'number' || !Number.isFinite(affection) || affection <= 0) {
    return 0;
  }
  return Math.min(0.2, Math.floor(affection / 50) * 0.03);
}

export function getEffectiveCraftSuccessRate(
  grade: PillGrade,
  stateLike?: { xianYuan?: { companions?: Record<string, { affection?: number } | undefined> } } | null
): number {
  const base = PILL_GRADES[grade]?.craftSuccessRate ?? 0.08;
  const bonus = getSuMuyaoCraftBonus(stateLike);
  return Math.min(0.98, Number((base + bonus).toFixed(3)));
}

