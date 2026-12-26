import { CultivationPathId } from '../types/game';

export interface CultivationPathBonuses {
  qiPct: number;
  atkPct: number;
  hpPct: number;
  defPct: number;
  critPct: number; // decimal e.g. 0.12 = +12%
  critDmgPct: number;
  reflectPct: number; // % of incoming hit damage reflected back to enemy
  lifestealPct: number; // % of player attack/skill damage healed back
  turnShieldPct: number; // % of maxHp gained as shield at start/end of turn
  turnHealPct: number; // % of maxHp healed each turn
  turnMpBonus: number; // extra MP recovered per turn
}

export interface CultivationPathDef {
  id: CultivationPathId;
  name: string;
  sealText: string;
  title: string;
  tagline: string;
  description: string;
  perkSummary: string;
  accentColor: string;
  bgTint: string;
  borderTint: string;
  bonuses: CultivationPathBonuses;
  realmNames: Record<string, string>;
}

const MAJOR_REALM_ORDER = [
  '凡人',
  '練氣',
  '築基',
  '金丹',
  '元嬰',
  '化神',
  '煉虛',
  '合體',
  '大乘',
  '渡劫',
  '飛升',
  '真仙',
  '金仙',
  '太乙金仙',
  '大羅金仙',
  '混元大羅',
  '仙尊',
  '仙帝',
  '道祖',
  '混元無極',
  '鴻蒙聖尊',
  '太初主宰',
  '混沌創世',
  '大道永恆',
] as const;

export const CULTIVATION_PATHS: CultivationPathDef[] = [
  {
    id: 'magic',
    name: '法修',
    sealText: '法',
    title: '玄法通靈',
    tagline: '天地靈氣吐納最速，攻守兼備、靈力綿長',
    description: '感悟天地五行脈絡，承正統仙道築基凝丹。修煉進境遠超同階，招式消耗更為從容。',
    perkSummary: '修煉 +25% · 攻 +10% · 血防 +8% · 每回合額外回靈 +4',
    accentColor: '#2d6a62',
    bgTint: '#e9f2ee',
    borderTint: 'rgba(45, 106, 98, 0.45)',
    bonuses: {
      qiPct: 25,
      atkPct: 10,
      hpPct: 8,
      defPct: 8,
      critPct: 0.03,
      critDmgPct: 10,
      reflectPct: 0,
      lifestealPct: 0,
      turnShieldPct: 0,
      turnHealPct: 0,
      turnMpBonus: 4,
    },
    // 法修沿用遊戲原本預設境界名稱
    realmNames: {},
  },
  {
    id: 'sword',
    name: '劍修',
    sealText: '劍',
    title: '青蓮劍骨',
    tagline: '一劍破萬法，極致攻伐與暴擊斬殺',
    description: '以劍意取代傳統金丹，凝成無雙劍丹。捨去繁雜護身術，追求一擊貫穿蒼穹的極致鋒芒。',
    perkSummary: '攻擊 +28% · 暴擊率 +12% · 暴擊傷害 +35%',
    accentColor: '#9e2b20',
    bgTint: '#fbeee8',
    borderTint: 'rgba(184, 58, 45, 0.45)',
    bonuses: {
      qiPct: 6,
      atkPct: 28,
      hpPct: 0,
      defPct: 0,
      critPct: 0.12,
      critDmgPct: 35,
      reflectPct: 0,
      lifestealPct: 0,
      turnShieldPct: 0,
      turnHealPct: 0,
      turnMpBonus: 0,
    },
    realmNames: {
      金丹: '劍丹',
      元嬰: '劍胎',
      化神: '劍意',
      合體: '劍域',
      大乘: '通天劍尊',
      渡劫: '通天劍尊',
      真仙: '純陽劍仙',
      混元無極: '混元劍祖',
      鴻蒙聖尊: '鴻蒙劍尊',
      太初主宰: '太初劍主',
      混沌創世: '開天劍神',
      大道永恆: '永恆劍道',
    },
  },
  {
    id: 'body',
    name: '體修',
    sealText: '體',
    title: '荒古霸體',
    tagline: '肉身成聖，銅皮金骨反震來敵',
    description: '不假外物丹藥，以天地煞氣與靈力淬鍊筋骨血脈。血厚防堅，凡傷我者必受勁力反震。',
    perkSummary: '氣血 +30% · 防禦 +28% · 受到攻擊反彈 18% 傷害',
    accentColor: '#8c5d12',
    bgTint: '#faf1df',
    borderTint: 'rgba(166, 124, 51, 0.48)',
    bonuses: {
      qiPct: 5,
      atkPct: 8,
      hpPct: 30,
      defPct: 28,
      critPct: 0,
      critDmgPct: 0,
      reflectPct: 18,
      lifestealPct: 0,
      turnShieldPct: 0,
      turnHealPct: 0,
      turnMpBonus: 0,
    },
    realmNames: {
      金丹: '銅皮',
      元嬰: '金骨',
      化神: '龍象',
      合體: '不滅',
      大乘: '荒古聖體',
      渡劫: '荒古聖體',
      真仙: '不朽武仙',
      混元無極: '太初聖皇',
      鴻蒙聖尊: '鴻蒙戰聖',
      太初主宰: '太初武帝',
      混沌創世: '力破混沌',
      大道永恆: '萬古不滅',
    },
  },
  {
    id: 'demon',
    name: '魔修',
    sealText: '魔',
    title: '九幽魔胎',
    tagline: '煞氣噬敵，高爆發並以戰養戰吸血',
    description: '納九幽玄煞入體，凝結狂暴煞丹。出手凌厲狠絕，每次斬擊皆可汲取敵方精血回復己身。',
    perkSummary: '攻擊 +22% · 暴擊傷害 +22% · 造成傷害吸血 18%',
    accentColor: '#6b337e',
    bgTint: '#f2e8f6',
    borderTint: 'rgba(111, 59, 125, 0.45)',
    bonuses: {
      qiPct: 8,
      atkPct: 22,
      hpPct: 4,
      defPct: 0,
      critPct: 0.06,
      critDmgPct: 22,
      reflectPct: 0,
      lifestealPct: 18,
      turnShieldPct: 0,
      turnHealPct: 0,
      turnMpBonus: 0,
    },
    realmNames: {
      金丹: '煞丹',
      元嬰: '魔嬰',
      化神: '血海',
      合體: '修羅',
      大乘: '九幽魔主',
      渡劫: '九幽魔主',
      真仙: '天魔真君',
      混元無極: '永夜魔祖',
      鴻蒙聖尊: '鴻蒙魔尊',
      太初主宰: '太初魔主',
      混沌創世: '滅世天魔',
      大道永恆: '終焉魔道',
    },
  },
  {
    id: 'buddha',
    name: '佛修',
    sealText: '佛',
    title: '須彌金身',
    tagline: '凝結菩提舍利，護盾厚重與佛光回血',
    description: '修持無上禪定與大慈悲願力，結成無垢舍利。身環金剛護盾，每回合梵音自癒生生不息。',
    perkSummary: '防禦 +30% · 氣血 +20% · 每回合凝盾 8% 並回血 6%',
    accentColor: '#a46f0e',
    bgTint: '#fcf6e2',
    borderTint: 'rgba(207, 161, 75, 0.52)',
    bonuses: {
      qiPct: 10,
      atkPct: 4,
      hpPct: 20,
      defPct: 30,
      critPct: 0,
      critDmgPct: 0,
      reflectPct: 0,
      lifestealPct: 0,
      turnShieldPct: 8,
      turnHealPct: 6,
      turnMpBonus: 2,
    },
    realmNames: {
      金丹: '舍利',
      元嬰: '金身',
      化神: '羅漢',
      合體: '菩薩',
      大乘: '無量古佛',
      渡劫: '無量古佛',
      真仙: '淨土世尊',
      混元無極: '大覺佛祖',
      鴻蒙聖尊: '鴻蒙聖佛',
      太初主宰: '太初法王',
      混沌創世: '創界如來',
      大道永恆: '涅槃永恆',
    },
  },
];

export const PATH_BY_ID: Record<CultivationPathId, CultivationPathDef> = CULTIVATION_PATHS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CultivationPathId, CultivationPathDef>
);

const ZERO_PATH_BONUSES: CultivationPathBonuses = {
  qiPct: 0,
  atkPct: 0,
  hpPct: 0,
  defPct: 0,
  critPct: 0,
  critDmgPct: 0,
  reflectPct: 0,
  lifestealPct: 0,
  turnShieldPct: 0,
  turnHealPct: 0,
  turnMpBonus: 0,
};

/** 輔修解鎖門檻：化神初期（MAJOR_REALMS[5] * 4 = 20） */
export const SECONDARY_PATH_UNLOCK_REALM_INDEX = 20;

/** 輔修基礎屬性折減倍率（50%，修至同境可達主修一半強度） */
export const SECONDARY_PATH_STAT_RATIO = 0.5;

/** 輔修流派機制折減倍率（50%） */
export const SECONDARY_PATH_PERK_RATIO = 0.5;

/** 輔修境界基礎氣血／攻擊／防禦／身法成長貢獻比例（50%） */
export const SECONDARY_REALM_STAT_RATIO = 0.5;

/** 轉輔修消耗靈石（初次開闢免費） */
export const SECONDARY_PATH_SWITCH_COST_STONES = 5000;

/** 主＋輔雙修硬上限（容納主修 100% + 輔修 50% 之合法組合） */
export const DUAL_PATH_BONUS_CAPS: CultivationPathBonuses = {
  qiPct: 38,
  atkPct: 42,
  hpPct: 42,
  defPct: 45,
  critPct: 0.18,
  critDmgPct: 50,
  reflectPct: 20,
  lifestealPct: 20,
  turnShieldPct: 10,
  turnHealPct: 8,
  turnMpBonus: 6,
};

export function isValidCultivationPath(value: unknown): value is CultivationPathId {
  return (
    value === 'magic' ||
    value === 'sword' ||
    value === 'body' ||
    value === 'demon' ||
    value === 'buddha'
  );
}

export function getPathBonuses(path: CultivationPathId | null | undefined): CultivationPathBonuses {
  if (!path || !PATH_BY_ID[path]) return ZERO_PATH_BONUSES;
  return PATH_BY_ID[path].bonuses;
}

/** 計算輔修流派（折減後）的屬性與機制加成 */
export function getSecondaryPathBonuses(path: CultivationPathId | null | undefined): CultivationPathBonuses {
  if (!path || !PATH_BY_ID[path]) return ZERO_PATH_BONUSES;
  const b = PATH_BY_ID[path].bonuses;
  return {
    qiPct: Math.round(b.qiPct * SECONDARY_PATH_STAT_RATIO),
    atkPct: Math.round(b.atkPct * SECONDARY_PATH_STAT_RATIO),
    hpPct: Math.round(b.hpPct * SECONDARY_PATH_STAT_RATIO),
    defPct: Math.round(b.defPct * SECONDARY_PATH_STAT_RATIO),
    critPct: Number((b.critPct * SECONDARY_PATH_STAT_RATIO).toFixed(3)),
    critDmgPct: Math.round(b.critDmgPct * SECONDARY_PATH_STAT_RATIO),
    reflectPct: Math.round(b.reflectPct * SECONDARY_PATH_PERK_RATIO),
    lifestealPct: Math.round(b.lifestealPct * SECONDARY_PATH_PERK_RATIO),
    turnShieldPct: Math.round(b.turnShieldPct * SECONDARY_PATH_PERK_RATIO),
    turnHealPct: Math.round(b.turnHealPct * SECONDARY_PATH_PERK_RATIO),
    turnMpBonus: b.turnMpBonus > 0 ? Math.max(1, Math.round(b.turnMpBonus * SECONDARY_PATH_PERK_RATIO)) : 0,
  };
}

/** 合併主修與輔修加成，並嚴格套用雙修硬上限 */
export function getCombinedPathBonuses(
  primary: CultivationPathId | null | undefined,
  secondary: CultivationPathId | null | undefined
): CultivationPathBonuses {
  const p = getPathBonuses(primary);
  if (!primary || !secondary || !isValidCultivationPath(secondary) || secondary === primary) {
    return p;
  }
  const s = getSecondaryPathBonuses(secondary);
  return {
    qiPct: Math.min(DUAL_PATH_BONUS_CAPS.qiPct, p.qiPct + s.qiPct),
    atkPct: Math.min(DUAL_PATH_BONUS_CAPS.atkPct, p.atkPct + s.atkPct),
    hpPct: Math.min(DUAL_PATH_BONUS_CAPS.hpPct, p.hpPct + s.hpPct),
    defPct: Math.min(DUAL_PATH_BONUS_CAPS.defPct, p.defPct + s.defPct),
    critPct: Math.min(DUAL_PATH_BONUS_CAPS.critPct, Number((p.critPct + s.critPct).toFixed(3))),
    critDmgPct: Math.min(DUAL_PATH_BONUS_CAPS.critDmgPct, p.critDmgPct + s.critDmgPct),
    reflectPct: Math.min(DUAL_PATH_BONUS_CAPS.reflectPct, p.reflectPct + s.reflectPct),
    lifestealPct: Math.min(DUAL_PATH_BONUS_CAPS.lifestealPct, p.lifestealPct + s.lifestealPct),
    turnShieldPct: Math.min(DUAL_PATH_BONUS_CAPS.turnShieldPct, p.turnShieldPct + s.turnShieldPct),
    turnHealPct: Math.min(DUAL_PATH_BONUS_CAPS.turnHealPct, p.turnHealPct + s.turnHealPct),
    turnMpBonus: Math.min(DUAL_PATH_BONUS_CAPS.turnMpBonus, p.turnMpBonus + s.turnMpBonus),
  };
}

/** 將輔修流派的非零屬性／機制組合成繁體中文單行摘要 */
export function formatSecondaryPerkSummary(pathId: CultivationPathId): string {
  const b = getSecondaryPathBonuses(pathId);
  const parts: string[] = [];
  if (b.qiPct > 0) parts.push(`修煉 +${b.qiPct}%`);
  if (b.atkPct > 0) parts.push(`攻 +${b.atkPct}%`);
  if (b.hpPct > 0) parts.push(`血 +${b.hpPct}%`);
  if (b.defPct > 0) parts.push(`防 +${b.defPct}%`);
  if (b.critPct > 0) parts.push(`暴擊 +${Number((b.critPct * 100).toFixed(1))}%`);
  if (b.critDmgPct > 0) parts.push(`暴傷 +${b.critDmgPct}%`);
  if (b.reflectPct > 0) parts.push(`反傷 ${b.reflectPct}%`);
  if (b.lifestealPct > 0) parts.push(`吸血 ${b.lifestealPct}%`);
  if (b.turnShieldPct > 0) parts.push(`每回合凝盾 ${b.turnShieldPct}%`);
  if (b.turnHealPct > 0) parts.push(`自癒 ${b.turnHealPct}%`);
  if (b.turnMpBonus > 0) parts.push(`回靈 +${b.turnMpBonus}`);
  return parts.join(' · ');
}

export function npcStyleToPath(style: string | undefined): CultivationPathId | null {
  if (style === '劍修') return 'sword';
  if (style === '體修') return 'body';
  if (style === '法修') return 'magic';
  if (style === '魔修') return 'demon';
  if (style === '佛修') return 'buddha';
  return null;
}

function resolveMajorKey(baseRealmId: string | number): string | null {
  if (typeof baseRealmId === 'number') {
    if (baseRealmId >= 0 && baseRealmId < MAJOR_REALM_ORDER.length) {
      return MAJOR_REALM_ORDER[baseRealmId];
    }
    return null;
  }
  const trimmed = baseRealmId.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('major_')) {
    const idx = Number(trimmed.slice(6));
    if (Number.isInteger(idx) && idx >= 0 && idx < MAJOR_REALM_ORDER.length) {
      return MAJOR_REALM_ORDER[idx];
    }
  }
  if ((MAJOR_REALM_ORDER as readonly string[]).includes(trimmed)) {
    return trimmed;
  }
  // Match longest major realm prefix (handles e.g. '混元無極初期' or '大羅金仙圓滿')
  let bestMatch: string | null = null;
  for (const major of MAJOR_REALM_ORDER) {
    if (trimmed.startsWith(major) && (!bestMatch || major.length > bestMatch.length)) {
      bestMatch = major;
    }
  }
  return bestMatch;
}

/**
 * Look up the display name for a realm under a given cultivation path.
 * When `path` is null/undefined or `'magic'`, returns `defaultName` unchanged.
 * Preserves minor stage suffixes (e.g. '金丹初期' -> '劍丹初期').
 */
export function getRealmDisplayName(
  baseRealmId: string | number,
  defaultName: string,
  path: CultivationPathId | null | undefined
): string {
  if (!path || path === 'magic') return defaultName;
  const def = PATH_BY_ID[path];
  if (!def) return defaultName;
  const majorKey = resolveMajorKey(baseRealmId);
  if (!majorKey) return defaultName;
  const overrideMajor = def.realmNames[majorKey];
  if (!overrideMajor) return defaultName;
  if (defaultName === majorKey) return overrideMajor;
  if (defaultName.startsWith(majorKey)) {
    return `${overrideMajor}${defaultName.slice(majorKey.length)}`;
  }
  return overrideMajor;
}
