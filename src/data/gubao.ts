import { CultivationPathId, GameState } from '../types/game';

export type GuBaoGrade = 1 | 2 | 3 | 4 | 5 | 6;
export type GuBaoSeriesId = 'hongmeng' | 'paths' | 'tribulation' | 'alchemy' | 'idle';

export interface GuBaoGradeMeta {
  grade: GuBaoGrade;
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  gradientBorder: string;
  glowShadow: string;
}

export const GUBAO_GRADES: Record<GuBaoGrade, GuBaoGradeMeta> = {
  1: {
    grade: 1,
    name: '凡品',
    color: '#525954',
    bgColor: '#f3ede0',
    borderColor: 'rgba(114,96,68,0.35)',
    gradientBorder: 'linear-gradient(135deg, #c6bfb0 0%, #9b9282 100%)',
    glowShadow: '0 2px 10px rgba(82,89,84,0.12)',
  },
  2: {
    grade: 2,
    name: '靈品',
    color: '#1f645b',
    bgColor: '#e8f2ee',
    borderColor: 'rgba(45,106,98,0.48)',
    gradientBorder: 'linear-gradient(135deg, #4b9b8e 0%, #245c54 100%)',
    glowShadow: '0 2px 14px rgba(45,106,98,0.2)',
  },
  3: {
    grade: 3,
    name: '地品',
    color: '#254a7d',
    bgColor: '#e6edf6',
    borderColor: 'rgba(44,78,126,0.52)',
    gradientBorder: 'linear-gradient(135deg, #5282be 0%, #244572 100%)',
    glowShadow: '0 3px 16px rgba(44,78,126,0.24)',
  },
  4: {
    grade: 4,
    name: '天品',
    color: '#6b337e',
    bgColor: '#f2e8f6',
    borderColor: 'rgba(107,51,126,0.55)',
    gradientBorder: 'linear-gradient(135deg, #a768c2 0%, #5b266d 100%)',
    glowShadow: '0 3px 18px rgba(107,51,126,0.28)',
  },
  5: {
    grade: 5,
    name: '仙品',
    color: '#9b6b18',
    bgColor: '#fdf3da',
    borderColor: 'rgba(196,146,59,0.72)',
    gradientBorder: 'linear-gradient(135deg, #ebd082 0%, #b07a1d 100%)',
    glowShadow: '0 4px 20px rgba(196,146,59,0.34)',
  },
  6: {
    grade: 6,
    name: '神品',
    color: '#8f291e',
    bgColor: '#fbece8',
    borderColor: 'rgba(184,58,45,0.76)',
    gradientBorder: 'linear-gradient(135deg, #f1c676 0%, #c14435 55%, #7c241b 100%)',
    glowShadow: '0 4px 24px rgba(184,58,45,0.36)',
  },
};

export interface GuBaoSpecialEffects {
  allStatPct?: number;
  atkPct?: number;
  hpPct?: number;
  defPct?: number;
  qiPct?: number;
  stoneGainPct?: number;
  offlineCapHoursBonus?: number;
  critPct?: number; // decimal e.g. 0.04 = +4%
  critDmgPct?: number; // % e.g. 12 = +12%
  reflectPct?: number;
  lifestealPct?: number;
  skillDmgPct?: number;
  shieldPct?: number;
  healPct?: number;
  pathBonusPct?: number;
  preferredPath?: CultivationPathId;
  preferredPathBonusPct?: number;
  tribulationDmgReducePct?: number;
  heartDemonDmgReducePct?: number;
  cooldownReducePct?: number;
  failLossReducePct?: number;
  daoFoundationBonusPct?: number;
  craftRatePct?: number;
  alchemyCostReducePct?: number;
  alchemyRefundPct?: number;
  herbDropBonusPct?: number;
  idleQiPct?: number;
  xianYuanGainPct?: number;
}

export interface GuBaoDef {
  id: string;
  name: string;
  grade: GuBaoGrade;
  series: GuBaoSeriesId;
  desc: string;
  obtainHint: string;
  baseStats: {
    atk: number;
    def: number;
    hp: number;
  };
  specialEffects: GuBaoSpecialEffects;
  starMultiplier: number; // per-star growth factor (e.g. 0.3 => 1 + (stars - 1) * 0.3)
  badgeText: string;
  accentColor: string;
  /** 若與現有 ANCIENT_TREASURES_DATA 名稱重複，保留既有定義並以此 ID 互通擁有狀態 */
  existingTreasureId?: string;
}

/**
 * 20 件新擴充古寶（覆蓋鴻蒙鎮世、五宗本命、天道渡劫、丹道靈植、仙途掛機 5 大系列）
 * 注：`造化玉碟` 與 `山河社稷圖` 與既有 ancientTreasures.ts 重複，透過 existingTreasureId 安全沿用既有進度，絕不刪除舊存檔。
 */
export const GUBAO_LIST: GuBaoDef[] = [
  // 一、鴻蒙鎮世系 (hongmeng) - 4 件
  {
    id: 'gb_hundun_qinglian',
    name: '混沌青蓮',
    grade: 6,
    series: 'hongmeng',
    desc: '混沌初開孕育之無上至寶，蓮台垂落玄黃清氣，穩固大道根基。',
    obtainHint: '鴻蒙秘境終極首領／高階尋仙典藏',
    baseStats: { atk: 420, def: 320, hp: 3600 },
    specialEffects: { allStatPct: 12, daoFoundationBonusPct: 10 },
    starMultiplier: 0.35,
    badgeText: '蓮',
    accentColor: '#9b2d22',
  },
  {
    id: 'gb_donghuang_zhong',
    name: '東皇鐘',
    grade: 6,
    series: 'hongmeng',
    desc: '太古鎮世神鐘，鐘波所至萬法俱寂，大幅抬升氣血防禦並凝成護盾。',
    obtainHint: '仙榜魁首賽季結算／太虛仙閣限時大獎',
    baseStats: { atk: 260, def: 520, hp: 5200 },
    specialEffects: { hpPct: 16, defPct: 16, shieldPct: 12 },
    starMultiplier: 0.35,
    badgeText: '鐘',
    accentColor: '#a6741e',
  },
  {
    id: 'gb_zaohua_yudie',
    name: '造化玉碟',
    grade: 5,
    series: 'hongmeng',
    desc: '蘊含三千大道法則之玉碟（與既有古寶「造化玉碟」互通，沿用存檔進度）。',
    obtainHint: '天機尋寶／仙界遺蹟兌換（已沿用既有古寶）',
    baseStats: { atk: 220, def: 190, hp: 2200 },
    specialEffects: { qiPct: 14, pathBonusPct: 6 },
    starMultiplier: 0.3,
    badgeText: '碟',
    accentColor: '#9b6b18',
    existingTreasureId: 'tr_zaohua_jade',
  },
  {
    id: 'gb_shanhe_shejitu',
    name: '山河社稷圖',
    grade: 5,
    series: 'hongmeng',
    desc: '畫卷內蘊萬里靈脈（與既有古寶「山河社稷圖」互通，沿用存檔進度）。',
    obtainHint: '天機尋寶／洞府里程碑（已沿用既有古寶）',
    baseStats: { atk: 180, def: 210, hp: 2400 },
    specialEffects: { stoneGainPct: 18, offlineCapHoursBonus: 4 },
    starMultiplier: 0.3,
    badgeText: '圖',
    accentColor: '#2d6a62',
    existingTreasureId: 'tr_shanhe_scroll',
  },

  // 二、五宗本命系 (paths) - 5 件
  {
    id: 'gb_taibai_jianxia',
    name: '太白劍匣',
    grade: 4,
    series: 'paths',
    desc: '藏納庚金太白劍意之古匣，提升暴擊與暴傷，劍修執之威能更盛。',
    obtainHint: '劍塚尋仙／鎖妖塔高層掉落',
    baseStats: { atk: 340, def: 90, hp: 1100 },
    specialEffects: { critPct: 0.05, critDmgPct: 16, preferredPath: 'sword', preferredPathBonusPct: 12 },
    starMultiplier: 0.28,
    badgeText: '劍',
    accentColor: '#6b337e',
  },
  {
    id: 'gb_longxiang_zhenyubei',
    name: '龍象鎮獄碑',
    grade: 4,
    series: 'paths',
    desc: '銘刻上古神象戰意之石碑，強化體魄與反傷，體修得之如虎添翼。',
    obtainHint: '戰神殿尋仙／域外天魔挑戰',
    baseStats: { atk: 140, def: 260, hp: 2800 },
    specialEffects: { hpPct: 10, reflectPct: 8, preferredPath: 'body', preferredPathBonusPct: 12 },
    starMultiplier: 0.28,
    badgeText: '碑',
    accentColor: '#8f5e16',
  },
  {
    id: 'gb_taiyi_xingyi',
    name: '太乙星儀',
    grade: 4,
    series: 'paths',
    desc: '推演周天星斗之玄儀，神通威能節節攀升，法修執掌更顯圓融。',
    obtainHint: '紫微星宮尋仙／秘境深層機緣',
    baseStats: { atk: 240, def: 140, hp: 1500 },
    specialEffects: { skillDmgPct: 14, qiPct: 8, preferredPath: 'magic', preferredPathBonusPct: 12 },
    starMultiplier: 0.28,
    badgeText: '星',
    accentColor: '#2c4e7e',
  },
  {
    id: 'gb_jiuyou_yehuolian',
    name: '九幽業火蓮',
    grade: 4,
    series: 'paths',
    desc: '燃燒九幽紅蓮業火之詭寶，兼顧吸血與增傷，魔修契合度極高。',
    obtainHint: '煉獄魔淵尋仙／魔煞世界首領',
    baseStats: { atk: 290, def: 110, hp: 1400 },
    specialEffects: { lifestealPct: 6, atkPct: 9, preferredPath: 'demon', preferredPathBonusPct: 12 },
    starMultiplier: 0.28,
    badgeText: '焰',
    accentColor: '#8f291e',
  },
  {
    id: 'gb_budong_mingwangchu',
    name: '不動明王杵',
    grade: 4,
    series: 'paths',
    desc: '須彌禪宗護法金剛杵，厚重護盾與自癒生生不息，佛修至愛。',
    obtainHint: '須彌蓮台尋仙／萬仙論道前 8 名',
    baseStats: { atk: 160, def: 240, hp: 2300 },
    specialEffects: { shieldPct: 12, healPct: 10, preferredPath: 'buddha', preferredPathBonusPct: 12 },
    starMultiplier: 0.28,
    badgeText: '杵',
    accentColor: '#a67c33',
  },

  // 三、天道渡劫系 (tribulation) - 4 件
  {
    id: 'gb_bilei_zijinhu',
    name: '避雷紫金葫',
    grade: 3,
    series: 'tribulation',
    desc: '可吸納九天遊離雷弧之紫金寶葫，顯著削減渡劫雷霆傷害。',
    obtainHint: '雷域秘境探索／渡劫成就贈禮',
    baseStats: { atk: 110, def: 150, hp: 1400 },
    specialEffects: { tribulationDmgReducePct: 8 },
    starMultiplier: 0.25,
    badgeText: '葫',
    accentColor: '#563e82',
  },
  {
    id: 'gb_pojing_xuanjing',
    name: '破境玄鏡',
    grade: 3,
    series: 'tribulation',
    desc: '照見經脈鬱結之玄古銅鏡，縮短渡劫失利後的經脈調息冷卻。',
    obtainHint: '鎮妖塔進階獎勵／仙榜挑戰兌換',
    baseStats: { atk: 120, def: 120, hp: 1300 },
    specialEffects: { cooldownReducePct: 10 },
    starMultiplier: 0.25,
    badgeText: '鏡',
    accentColor: '#2c4e7e',
  },
  {
    id: 'gb_zhenhun_gudeng',
    name: '鎮魂古燈',
    grade: 4,
    series: 'tribulation',
    desc: '燈火長明不滅，護持識海靈台清明，減免心魔反噬並增幅道基。',
    obtainHint: '域外天魔首領／星砂閣限時兌換',
    baseStats: { atk: 180, def: 180, hp: 1900 },
    specialEffects: { heartDemonDmgReducePct: 15, daoFoundationBonusPct: 6 },
    starMultiplier: 0.28,
    badgeText: '燈',
    accentColor: '#9b6b18',
  },
  {
    id: 'gb_humai_yuruyi',
    name: '護脈玉如意',
    grade: 4,
    series: 'tribulation',
    desc: '溫潤玉氣護住周身大脈，手動引雷失敗時大幅降低修為損耗。',
    obtainHint: '高階仙榜里程碑／秘境藏寶圖',
    baseStats: { atk: 150, def: 210, hp: 2200 },
    specialEffects: { failLossReducePct: 14 },
    starMultiplier: 0.28,
    badgeText: '玉',
    accentColor: '#2d6a62',
  },

  // 四、丹道靈植系 (alchemy) - 4 件
  {
    id: 'gb_shennong_baicaoding',
    name: '神農百草鼎',
    grade: 4,
    series: 'alchemy',
    desc: '上古藥聖遺鼎，鼎紋流轉丹霞藥韻，穩步抬升基礎成丹機率。',
    obtainHint: '煉丹宗師成就／丹霞秘境掉落',
    baseStats: { atk: 130, def: 170, hp: 1850 },
    specialEffects: { craftRatePct: 6 },
    starMultiplier: 0.28,
    badgeText: '鼎',
    accentColor: '#2d6a62',
  },
  {
    id: 'gb_sanmei_zhenhuozhan',
    name: '三昧真火盞',
    grade: 3,
    series: 'alchemy',
    desc: '盛裝先天火種之古盞，壓縮煉丹靈石消耗並加速丹成。',
    obtainHint: '洞府丹房等級達成／坊市奇遇',
    baseStats: { atk: 130, def: 100, hp: 1100 },
    specialEffects: { alchemyCostReducePct: 10 },
    starMultiplier: 0.25,
    badgeText: '火',
    accentColor: '#b83a2d',
  },
  {
    id: 'gb_qiankun_yaowanghu',
    name: '乾坤藥王葫',
    grade: 2,
    series: 'alchemy',
    desc: '收聚炸爐藥氣之靈葫，失敗時返還更高比例藥渣靈材。',
    obtainHint: '初期秘境寶箱／每日簽到禮盒',
    baseStats: { atk: 65, def: 75, hp: 800 },
    specialEffects: { alchemyRefundPct: 15 },
    starMultiplier: 0.22,
    badgeText: '藥',
    accentColor: '#2d6a62',
  },
  {
    id: 'gb_qingmu_changchunping',
    name: '青木長春瓶',
    grade: 2,
    series: 'alchemy',
    desc: '凝露滋養靈田仙草，提高高階靈草與稀有煉丹主材獲取率。',
    obtainHint: '靈田豐收成就／雲遊商人奇遇',
    baseStats: { atk: 55, def: 85, hp: 920 },
    specialEffects: { herbDropBonusPct: 12 },
    starMultiplier: 0.22,
    badgeText: '瓶',
    accentColor: '#3a7d5c',
  },

  // 五、仙途掛機系 (idle) - 3 件
  {
    id: 'gb_taixu_julingping',
    name: '太虛聚靈瓶',
    grade: 2,
    series: 'idle',
    desc: '無時無刻自主牽引天地靈氣，顯著提升掛機打坐吐納速度。',
    obtainHint: '修煉里程碑／鎖妖陣首通獎勵',
    baseStats: { atk: 60, def: 70, hp: 760 },
    specialEffects: { idleQiPct: 10 },
    starMultiplier: 0.22,
    badgeText: '靈',
    accentColor: '#2d6a62',
  },
  {
    id: 'gb_guangyin_liushalou',
    name: '光陰流沙漏',
    grade: 3,
    series: 'idle',
    desc: '流轉歲月玄奧之古漏，延長離線閉關可累計的收益上限時間。',
    obtainHint: '七日仙緣簽到／萬仙論道台兌換',
    baseStats: { atk: 90, def: 110, hp: 1150 },
    specialEffects: { offlineCapHoursBonus: 6 },
    starMultiplier: 0.25,
    badgeText: '沙',
    accentColor: '#a67c33',
  },
  {
    id: 'gb_sansheng_hongxianshi',
    name: '三生紅線石',
    grade: 3,
    series: 'idle',
    desc: '系著前世今生緣法之靈石，增進仙緣好感獲取與雙修收益倍率。',
    obtainHint: '仙緣道侶結緣禮／紅線尋仙池',
    baseStats: { atk: 95, def: 95, hp: 1250 },
    specialEffects: { xianYuanGainPct: 12 },
    starMultiplier: 0.25,
    badgeText: '緣',
    accentColor: '#b83a2d',
  },
];

export const GUBAO_BY_ID: Record<string, GuBaoDef> = Object.fromEntries(
  GUBAO_LIST.map((g) => [g.id, g])
);

export const GUBAO_STAR_MAX = 5;
/** 升星消耗碎片：1→2星 1片、2→3星 2片、3→4星 3片、4→5星 5片（0→1星預設 1片） */
export const GUBAO_STAR_COSTS: Record<number, number> = {
  0: 1,
  1: 1,
  2: 2,
  3: 3,
  4: 5,
};

export function getGuBaoStarCost(currentStars: number): number {
  if (currentStars >= GUBAO_STAR_MAX) return 0;
  return GUBAO_STAR_COSTS[Math.max(0, currentStars)] ?? 5;
}

export interface GuBaoResonanceTier {
  threshold: number;
  label: string;
  effects: {
    allStatPct?: number;
    tribulationDmgReducePct?: number;
    combatPowerMultPct?: number;
    currentPathCorePct?: number;
    allPathEffectPct?: number;
    cooldownReducePct?: number;
    craftRatePct?: number;
    highGradeCraftRatePct?: number;
    idleQiPct?: number;
    offlineAndStonePct?: number;
  };
}

export interface GuBaoSeriesMeta {
  id: GuBaoSeriesId;
  name: string;
  shortLabel: string;
  desc: string;
  accentColor: string;
  memberIds: string[];
  tiers: GuBaoResonanceTier[];
}

export const GUBAO_SERIES_LIST: GuBaoSeriesMeta[] = [
  {
    id: 'hongmeng',
    name: '鴻蒙鎮世系',
    shortLabel: '鴻蒙',
    desc: '執掌混沌開天之威，穩固萬法根基。',
    accentColor: '#9b6b18',
    memberIds: ['gb_hundun_qinglian', 'gb_donghuang_zhong', 'gb_zaohua_yudie', 'gb_shanhe_shejitu'],
    tiers: [
      { threshold: 2, label: '2 件：全屬性 +8%', effects: { allStatPct: 8 } },
      {
        threshold: 4,
        label: '4 件：渡劫減傷 +12%、戰力倍率 +15%',
        effects: { tribulationDmgReducePct: 12, combatPowerMultPct: 15 },
      },
    ],
  },
  {
    id: 'paths',
    name: '五宗本命系',
    shortLabel: '流派',
    desc: '匯聚五道本命重寶，激發流派極致戰力。',
    accentColor: '#6b337e',
    memberIds: [
      'gb_taibai_jianxia',
      'gb_longxiang_zhenyubei',
      'gb_taiyi_xingyi',
      'gb_jiuyou_yehuolian',
      'gb_budong_mingwangchu',
    ],
    tiers: [
      { threshold: 2, label: '2 件：當前流派核心屬性 +10%', effects: { currentPathCorePct: 10 } },
      { threshold: 4, label: '4 件：全流派效果 +15%', effects: { allPathEffectPct: 15 } },
    ],
  },
  {
    id: 'tribulation',
    name: '天道渡劫系',
    shortLabel: '渡劫',
    desc: '避雷鎮魂護脈，令九霄天劫化險為夷。',
    accentColor: '#2c4e7e',
    memberIds: ['gb_bilei_zijinhu', 'gb_pojing_xuanjing', 'gb_zhenhun_gudeng', 'gb_humai_yuruyi'],
    tiers: [
      { threshold: 2, label: '2 件：雷劫減傷 +6%', effects: { tribulationDmgReducePct: 6 } },
      { threshold: 4, label: '4 件：調息冷卻 -15%', effects: { cooldownReducePct: 15 } },
    ],
  },
  {
    id: 'alchemy',
    name: '丹道靈植系',
    shortLabel: '丹道',
    desc: '百草歸爐，火候通神，大幅精進煉丹收益。',
    accentColor: '#2d6a62',
    memberIds: [
      'gb_shennong_baicaoding',
      'gb_sanmei_zhenhuozhan',
      'gb_qiankun_yaowanghu',
      'gb_qingmu_changchunping',
    ],
    tiers: [
      { threshold: 2, label: '2 件：成丹率 +4%', effects: { craftRatePct: 4 } },
      { threshold: 4, label: '4 件：地品以上成丹率再 +6%', effects: { highGradeCraftRatePct: 6 } },
    ],
  },
  {
    id: 'idle',
    name: '仙途掛機系',
    shortLabel: '掛機',
    desc: '聚靈鎖時、紅線牽緣，長線收益綿延不絕。',
    accentColor: '#b83a2d',
    memberIds: ['gb_taixu_julingping', 'gb_guangyin_liushalou', 'gb_sansheng_hongxianshi'],
    tiers: [
      { threshold: 2, label: '2 件：掛機修為 +10%', effects: { idleQiPct: 10 } },
      { threshold: 3, label: '3 件：離線與靈石收益再 +12%', effects: { offlineAndStonePct: 12 } },
    ],
  },
];

export interface ActiveGuBaoResonance {
  seriesId: GuBaoSeriesId;
  seriesName: string;
  ownedCount: number;
  totalCount: number;
  activeTiers: GuBaoResonanceTier[];
}

/**
 * 純函式：依據已擁有的不重複古寶 ID 清單計算 5 大系列共鳴啟用狀態
 */
export function getActiveGuBaoResonances(ownedIds: Iterable<string>): ActiveGuBaoResonance[] {
  const uniqueSet = new Set<string>(ownedIds);
  return GUBAO_SERIES_LIST.map((series) => {
    const ownedCount = series.memberIds.filter((id) => uniqueSet.has(id)).length;
    const activeTiers = series.tiers.filter((t) => ownedCount >= t.threshold);
    return {
      seriesId: series.id,
      seriesName: series.name,
      ownedCount,
      totalCount: series.memberIds.length,
      activeTiers,
    };
  });
}

type SaveLike = Partial<
  Pick<GameState, 'treasures' | 'gubaoLevels' | 'gubaoShards' | 'cultivationPath'>
> | null | undefined;

export function getGuBaoOwnedStars(def: GuBaoDef, saveData: SaveLike): number {
  const levels = saveData?.gubaoLevels ?? {};
  const recorded = levels[def.id];
  if (typeof recorded === 'number' && Number.isFinite(recorded) && recorded > 0) {
    return Math.min(GUBAO_STAR_MAX, Math.floor(recorded));
  }
  if (def.existingTreasureId && Array.isArray(saveData?.treasures)) {
    const legacy = saveData.treasures.find((t) => t.id === def.existingTreasureId);
    if (legacy) {
      return Math.min(GUBAO_STAR_MAX, Math.max(1, Math.floor(legacy.stars) + 1));
    }
  }
  if (recorded === 0) return 0;
  return -1; // -1 means not owned
}

export function getGuBaoShardsCount(def: GuBaoDef, saveData: SaveLike): number {
  const rawShards = saveData?.gubaoShards?.[def.id];
  if (typeof rawShards === 'number' && Number.isFinite(rawShards) && rawShards >= 0) {
    return Math.floor(rawShards);
  }
  if (def.existingTreasureId && Array.isArray(saveData?.treasures)) {
    const legacy = saveData.treasures.find((t) => t.id === def.existingTreasureId);
    if (legacy && legacy.shards > 0) return Math.floor(legacy.shards);
  }
  return 0;
}

export function getUnifiedOwnedGuBaoIds(saveData: SaveLike): string[] {
  const ids: string[] = [];
  for (const def of GUBAO_LIST) {
    if (getGuBaoOwnedStars(def, saveData) >= 0) {
      ids.push(def.id);
    }
  }
  return ids;
}

export interface GuBaoTotalBonuses {
  baseAtk: number;
  baseDef: number;
  baseHp: number;
  allStatPct: number;
  atkPct: number;
  defPct: number;
  hpPct: number;
  qiPct: number;
  dropPct: number;
  critPct: number; // decimal e.g. 0.05 = +5%
  critDmgPct: number;
  reflectPct: number;
  lifestealPct: number;
  skillDmgPct: number;
  shieldPct: number;
  healPct: number;
  pathBonusPct: number;
  currentPathCorePct: number;
  allPathEffectPct: number;
  combatPowerMultPct: number;
  tribulationDmgReducePct: number;
  heartDemonDmgReducePct: number;
  cooldownReducePct: number;
  failLossReducePct: number;
  daoFoundationBonusPct: number;
  craftRatePct: number;
  highGradeCraftRatePct: number;
  alchemyCostReducePct: number;
  alchemyRefundPct: number;
  herbDropBonusPct: number;
  idleQiPct: number;
  stoneGainPct: number;
  offlineCapHoursBonus: number;
  xianYuanGainPct: number;
  ownedIds: string[];
  ownedCount: number;
  totalCount: number;
  upgradableCount: number;
  resonances: ActiveGuBaoResonance[];
  activeResonanceCount: number;
}

/**
 * 純函式：匯總 20 件新古寶星級加成 + 5 大系列套裝共鳴
 * （供 deriveStats 直接接入基礎攻防血/百分比/戰力倍率，其餘系統可按需直接讀取此匯出欄位）
 */
export function getGuBaoTotalBonuses(saveData: SaveLike): GuBaoTotalBonuses {
  const result: GuBaoTotalBonuses = {
    baseAtk: 0,
    baseDef: 0,
    baseHp: 0,
    allStatPct: 0,
    atkPct: 0,
    defPct: 0,
    hpPct: 0,
    qiPct: 0,
    dropPct: 0,
    critPct: 0,
    critDmgPct: 0,
    reflectPct: 0,
    lifestealPct: 0,
    skillDmgPct: 0,
    shieldPct: 0,
    healPct: 0,
    pathBonusPct: 0,
    currentPathCorePct: 0,
    allPathEffectPct: 0,
    combatPowerMultPct: 0,
    tribulationDmgReducePct: 0,
    heartDemonDmgReducePct: 0,
    cooldownReducePct: 0,
    failLossReducePct: 0,
    daoFoundationBonusPct: 0,
    craftRatePct: 0,
    highGradeCraftRatePct: 0,
    alchemyCostReducePct: 0,
    alchemyRefundPct: 0,
    herbDropBonusPct: 0,
    idleQiPct: 0,
    stoneGainPct: 0,
    offlineCapHoursBonus: 0,
    xianYuanGainPct: 0,
    ownedIds: [],
    ownedCount: 0,
    totalCount: GUBAO_LIST.length,
    upgradableCount: 0,
    resonances: [],
    activeResonanceCount: 0,
  };

  const activePath = saveData?.cultivationPath ?? null;

  for (const def of GUBAO_LIST) {
    const stars = getGuBaoOwnedStars(def, saveData);
    if (stars < 0) continue;
    result.ownedIds.push(def.id);

    const shards = getGuBaoShardsCount(def, saveData);
    const need = getGuBaoStarCost(stars);
    if (stars < GUBAO_STAR_MAX && shards >= need) {
      result.upgradableCount += 1;
    }

    const mult = 1 + Math.max(0, stars - 1) * def.starMultiplier;
    result.baseAtk += Math.round(def.baseStats.atk * mult);
    result.baseDef += Math.round(def.baseStats.def * mult);
    result.baseHp += Math.round(def.baseStats.hp * mult);

    const fx = def.specialEffects;
    if (fx.allStatPct) result.allStatPct += fx.allStatPct * mult;
    if (fx.atkPct) result.atkPct += fx.atkPct * mult;
    if (fx.hpPct) result.hpPct += fx.hpPct * mult;
    if (fx.defPct) result.defPct += fx.defPct * mult;
    if (fx.qiPct) result.qiPct += fx.qiPct * mult;
    if (fx.stoneGainPct) result.stoneGainPct += fx.stoneGainPct * mult;
    if (fx.offlineCapHoursBonus) result.offlineCapHoursBonus += fx.offlineCapHoursBonus * mult;
    if (fx.critPct) result.critPct += fx.critPct * mult;
    if (fx.critDmgPct) result.critDmgPct += fx.critDmgPct * mult;
    if (fx.reflectPct) result.reflectPct += fx.reflectPct * mult;
    if (fx.lifestealPct) result.lifestealPct += fx.lifestealPct * mult;
    if (fx.skillDmgPct) result.skillDmgPct += fx.skillDmgPct * mult;
    if (fx.shieldPct) result.shieldPct += fx.shieldPct * mult;
    if (fx.healPct) result.healPct += fx.healPct * mult;
    if (fx.pathBonusPct) result.pathBonusPct += fx.pathBonusPct * mult;
    if (fx.preferredPath && activePath === fx.preferredPath && fx.preferredPathBonusPct) {
      result.currentPathCorePct += fx.preferredPathBonusPct * mult;
    }
    if (fx.tribulationDmgReducePct) result.tribulationDmgReducePct += fx.tribulationDmgReducePct * mult;
    if (fx.heartDemonDmgReducePct) result.heartDemonDmgReducePct += fx.heartDemonDmgReducePct * mult;
    if (fx.cooldownReducePct) result.cooldownReducePct += fx.cooldownReducePct * mult;
    if (fx.failLossReducePct) result.failLossReducePct += fx.failLossReducePct * mult;
    if (fx.daoFoundationBonusPct) result.daoFoundationBonusPct += fx.daoFoundationBonusPct * mult;
    if (fx.craftRatePct) result.craftRatePct += fx.craftRatePct * mult;
    if (fx.alchemyCostReducePct) result.alchemyCostReducePct += fx.alchemyCostReducePct * mult;
    if (fx.alchemyRefundPct) result.alchemyRefundPct += fx.alchemyRefundPct * mult;
    if (fx.herbDropBonusPct) result.herbDropBonusPct += fx.herbDropBonusPct * mult;
    if (fx.idleQiPct) result.idleQiPct += fx.idleQiPct * mult;
    if (fx.xianYuanGainPct) result.xianYuanGainPct += fx.xianYuanGainPct * mult;
  }

  result.ownedCount = result.ownedIds.length;
  result.resonances = getActiveGuBaoResonances(result.ownedIds);

  for (const r of result.resonances) {
    result.activeResonanceCount += r.activeTiers.length;
    for (const tier of r.activeTiers) {
      const e = tier.effects;
      if (e.allStatPct) result.allStatPct += e.allStatPct;
      if (e.tribulationDmgReducePct) result.tribulationDmgReducePct += e.tribulationDmgReducePct;
      if (e.combatPowerMultPct) result.combatPowerMultPct += e.combatPowerMultPct;
      if (e.currentPathCorePct) result.currentPathCorePct += e.currentPathCorePct;
      if (e.allPathEffectPct) result.allPathEffectPct += e.allPathEffectPct;
      if (e.cooldownReducePct) result.cooldownReducePct += e.cooldownReducePct;
      if (e.craftRatePct) result.craftRatePct += e.craftRatePct;
      if (e.highGradeCraftRatePct) result.highGradeCraftRatePct += e.highGradeCraftRatePct;
      if (e.idleQiPct) result.idleQiPct += e.idleQiPct;
      if (e.offlineAndStonePct) {
        result.stoneGainPct += e.offlineAndStonePct;
        result.offlineCapHoursBonus += Number((e.offlineAndStonePct / 6).toFixed(1));
      }
    }
  }

  // Round cleanly for stable display & combat math
  const round1 = (n: number) => Math.round(n * 10) / 10;
  result.allStatPct = round1(result.allStatPct);
  result.atkPct = round1(result.atkPct + result.allStatPct);
  result.defPct = round1(result.defPct + result.allStatPct);
  result.hpPct = round1(result.hpPct + result.allStatPct);
  result.qiPct = round1(result.qiPct + result.idleQiPct);
  result.critPct = Number(result.critPct.toFixed(3));
  result.critDmgPct = round1(result.critDmgPct);
  result.reflectPct = round1(result.reflectPct);
  result.lifestealPct = round1(result.lifestealPct);
  result.skillDmgPct = round1(result.skillDmgPct);
  result.shieldPct = round1(result.shieldPct);
  result.healPct = round1(result.healPct);
  result.pathBonusPct = round1(result.pathBonusPct);
  result.currentPathCorePct = round1(result.currentPathCorePct);
  result.allPathEffectPct = round1(result.allPathEffectPct);
  result.tribulationDmgReducePct = round1(result.tribulationDmgReducePct);
  result.heartDemonDmgReducePct = round1(result.heartDemonDmgReducePct);
  result.cooldownReducePct = round1(result.cooldownReducePct);
  result.failLossReducePct = round1(result.failLossReducePct);
  result.daoFoundationBonusPct = round1(result.daoFoundationBonusPct);
  result.craftRatePct = round1(result.craftRatePct);
  result.highGradeCraftRatePct = round1(result.highGradeCraftRatePct);
  result.alchemyCostReducePct = round1(result.alchemyCostReducePct);
  result.alchemyRefundPct = round1(result.alchemyRefundPct);
  result.herbDropBonusPct = round1(result.herbDropBonusPct);
  result.idleQiPct = round1(result.idleQiPct);
  result.stoneGainPct = round1(result.stoneGainPct);
  result.offlineCapHoursBonus = round1(result.offlineCapHoursBonus);
  result.xianYuanGainPct = round1(result.xianYuanGainPct);

  return result;
}

export function formatGuBaoEffectsList(def: GuBaoDef, stars = 1): string[] {
  const mult = 1 + Math.max(0, stars - 1) * def.starMultiplier;
  const r = (n: number) => Math.round(n * mult * 10) / 10;
  const fx = def.specialEffects;
  const lines: string[] = [];
  if (fx.allStatPct) lines.push(`全屬性 +${r(fx.allStatPct)}%`);
  if (fx.atkPct) lines.push(`攻擊 +${r(fx.atkPct)}%`);
  if (fx.hpPct) lines.push(`氣血 +${r(fx.hpPct)}%`);
  if (fx.defPct) lines.push(`防禦 +${r(fx.defPct)}%`);
  if (fx.qiPct) lines.push(`修煉速度 +${r(fx.qiPct)}%`);
  if (fx.critPct) lines.push(`暴擊率 +${r(fx.critPct * 100)}%`);
  if (fx.critDmgPct) lines.push(`暴擊傷害 +${r(fx.critDmgPct)}%`);
  if (fx.reflectPct) lines.push(`反傷 +${r(fx.reflectPct)}%`);
  if (fx.lifestealPct) lines.push(`吸血 +${r(fx.lifestealPct)}%`);
  if (fx.skillDmgPct) lines.push(`神通傷害 +${r(fx.skillDmgPct)}%`);
  if (fx.shieldPct) lines.push(`護盾強度 +${r(fx.shieldPct)}%`);
  if (fx.healPct) lines.push(`回復效果 +${r(fx.healPct)}%`);
  if (fx.pathBonusPct) lines.push(`全流派屬性 +${r(fx.pathBonusPct)}%`);
  if (fx.preferredPath && fx.preferredPathBonusPct) {
    const pName: Record<CultivationPathId, string> = {
      sword: '劍修',
      body: '體修',
      magic: '法修',
      demon: '魔修',
      buddha: '佛修',
    };
    lines.push(`${pName[fx.preferredPath]}額外 +${r(fx.preferredPathBonusPct)}%`);
  }
  if (fx.tribulationDmgReducePct) lines.push(`雷劫減傷 +${r(fx.tribulationDmgReducePct)}%`);
  if (fx.heartDemonDmgReducePct) lines.push(`心魔減傷 +${r(fx.heartDemonDmgReducePct)}%`);
  if (fx.cooldownReducePct) lines.push(`調息冷卻 -${r(fx.cooldownReducePct)}%`);
  if (fx.failLossReducePct) lines.push(`失敗損耗 -${r(fx.failLossReducePct)}%`);
  if (fx.daoFoundationBonusPct) lines.push(`道基加成 +${r(fx.daoFoundationBonusPct)}%`);
  if (fx.craftRatePct) lines.push(`基礎成丹率 +${r(fx.craftRatePct)}%`);
  if (fx.alchemyCostReducePct) lines.push(`煉丹消耗 -${r(fx.alchemyCostReducePct)}%`);
  if (fx.alchemyRefundPct) lines.push(`炸爐返還 +${r(fx.alchemyRefundPct)}%`);
  if (fx.herbDropBonusPct) lines.push(`高階靈草獲取 +${r(fx.herbDropBonusPct)}%`);
  if (fx.idleQiPct) lines.push(`掛機修為 +${r(fx.idleQiPct)}%`);
  if (fx.stoneGainPct) lines.push(`靈石收益 +${r(fx.stoneGainPct)}%`);
  if (fx.offlineCapHoursBonus) lines.push(`離線上限 +${r(fx.offlineCapHoursBonus)} 小時`);
  if (fx.xianYuanGainPct) lines.push(`仙緣與雙修 +${r(fx.xianYuanGainPct)}%`);
  return lines;
}
