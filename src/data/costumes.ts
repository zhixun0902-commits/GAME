import {
  CostumeDef,
  CostumeSlot,
  EleganceMilestoneDef,
  OwnedCostume,
  Rarity,
} from '../types/game';

export const COSTUME_SLOT_LABELS: Record<CostumeSlot, string> = {
  robe: '道袍／法衣',
  back: '法相／背飾',
  aura: '靈陣／腳下光環',
};

export const STARTER_COSTUME_IDS: Record<CostumeSlot, string> = {
  robe: 'robe_qingshan',
  back: 'back_ink_moon',
  aura: 'aura_starter_ink',
};

export const COSTUME_STAR_MAX = 5;
export const COSTUME_SHARDS_PER_STAR = [30, 60, 100, 160, 240];

export const COSTUME_DUPLICATE_SHARDS: Record<Rarity, number> = {
  common: 8,
  uncommon: 10,
  rare: 12,
  epic: 18,
  legendary: 28,
  immortal: 42,
  mythic: 65,
  saint: 95,
  chaos: 145,
  primordial: 220,
};

export const COSTUME_GACHA_SINGLE_JADE = 180;
export const COSTUME_GACHA_TEN_JADE = 1680;
export const COSTUME_GACHA_PITY_LIMIT = 30;

export const ELEGANCE_MILESTONES: EleganceMilestoneDef[] = [
  {
    score: 100,
    titleName: '衣冠勝雪',
    label: '初顯風雅',
    allStatPct: 8,
    qiPct: 12,
    rewardJade: 380,
    rewardSilk: 30,
  },
  {
    score: 500,
    titleName: '絕代風華',
    label: '仙姿逸塵',
    allStatPct: 18,
    qiPct: 26,
    rewardJade: 880,
    rewardSilk: 60,
  },
  {
    score: 1500,
    titleName: '仙姿絕世',
    label: '萬宗矚目',
    allStatPct: 35,
    qiPct: 48,
    rewardJade: 1880,
    rewardSilk: 120,
  },
  {
    score: 5000,
    titleName: '萬古霓裳尊',
    label: '霓裳極境',
    allStatPct: 68,
    qiPct: 95,
    rewardJade: 4880,
    rewardSilk: 260,
  },
];

export const COSTUMES_DATA: CostumeDef[] = [
  // ==================== 一、道袍／法衣（8 件） ====================
  {
    id: 'robe_qingshan',
    name: '素白青衫',
    slot: 'robe',
    rarity: 'epic',
    styleTag: '初入山門',
    desc: '剪裁素雅的宣紙白麻青衫，衣襟繡有淡墨青竹紋，清風吹拂間自有一股出塵之意。',
    visualKey: 'robe_qingshan',
    elegance: 40,
    palette: { primary: '#eef2ee', secondary: '#3b6b62', accent: '#2d6a62', glow: 'rgba(45,106,98,0.22)' },
    passiveBonus: { atkPct: 4, hpPct: 5, defPct: 4, qiPct: 6, critDmgPct: 3 },
    sourceType: 'starter',
    sourceDesc: '踏入仙途・初始贈送',
  },
  {
    id: 'robe_qinglian',
    name: '青蓮劍袍',
    slot: 'robe',
    rarity: 'legendary',
    styleTag: '劍修儒雅',
    desc: '青蓮劍宗內門真傳劍袍，袖口繪青蓮水墨暗紋，舉劍間劍氣如清蓮綻放。',
    visualKey: 'robe_qinglian',
    elegance: 120,
    palette: { primary: '#d9eae3', secondary: '#1e5b52', accent: '#cfa14b', glow: 'rgba(45,106,98,0.38)' },
    passiveBonus: { atkPct: 12, hpPct: 10, defPct: 9, qiPct: 14, critDmgPct: 14 },
    sourceType: 'shop',
    costVouchers: 68,
    sourceDesc: '霓裳閣 68 代金券直購',
  },
  {
    id: 'robe_yuyi',
    name: '霓裳羽衣',
    slot: 'robe',
    rarity: 'immortal',
    styleTag: '仙袂飄颻',
    desc: '採九天月華織就的漸層金紋仙衣，肩繞流動仙帶，行止之間花瓣與金箔微粒緩緩飄落。',
    visualKey: 'robe_yuyi',
    elegance: 240,
    palette: { primary: '#fbf3e4', secondary: '#c7893b', accent: '#e8b95b', glow: 'rgba(207,161,75,0.45)' },
    passiveBonus: { atkPct: 16, hpPct: 20, defPct: 16, qiPct: 26, critDmgPct: 18 },
    sourceType: 'gacha',
    sourceDesc: '「霓裳秘匣」限定尋寶抽取',
  },
  {
    id: 'robe_demon_armor',
    name: '玄黑魔尊甲',
    slot: 'robe',
    rarity: 'mythic',
    styleTag: '霸道魔威',
    desc: '以玄鐵墨金鑄就的重甲法袍，玄黑袍身流淌赤紅煞氣，出招伴隨熾烈墨焰與火星飛濺。',
    visualKey: 'robe_demon_armor',
    elegance: 360,
    palette: { primary: '#221f24', secondary: '#8f291e', accent: '#d98a4a', glow: 'rgba(184,58,45,0.52)' },
    passiveBonus: { atkPct: 30, hpPct: 22, defPct: 26, qiPct: 24, critDmgPct: 32 },
    sourceType: 'shop',
    costVouchers: 128,
    sourceDesc: '霓裳閣 128 代金券直購',
  },
  {
    id: 'robe_honglian',
    name: '紅蓮業火衣',
    slot: 'robe',
    rarity: 'saint',
    styleTag: '熾蓮聖威',
    desc: '蘊含紅蓮淨火本源的聖品法袍，朱砂衣袂垂落如火雲，呼吸間散發熾金神聖勾邊與蓮華劍意。',
    visualKey: 'robe_honglian',
    elegance: 580,
    palette: { primary: '#8f241c', secondary: '#cfa14b', accent: '#ffcf70', glow: 'rgba(217,102,48,0.58)' },
    passiveBonus: { atkPct: 44, hpPct: 38, defPct: 32, qiPct: 42, critDmgPct: 48 },
    sourceType: 'gacha',
    sourceDesc: '「霓裳秘匣」聖品尋寶抽取',
  },
  {
    id: 'robe_zijin_di',
    name: '紫金仙帝袍',
    slot: 'robe',
    rarity: 'chaos',
    styleTag: '紫霄帝臨',
    desc: '九天仙帝御極之服，紫金流雲與星河紋路遍布長袍，頭頂浮現帝冕冕旒，萬仙敬畏。',
    visualKey: 'robe_zijin_di',
    elegance: 920,
    palette: { primary: '#3d225c', secondary: '#cfa14b', accent: '#b78ef0', glow: 'rgba(146,98,219,0.62)' },
    passiveBonus: { atkPct: 68, hpPct: 64, defPct: 58, qiPct: 72, critDmgPct: 68 },
    sourceType: 'shop',
    costVouchers: 328,
    sourceDesc: '霓裳閣 328 代金券直購',
  },
  {
    id: 'robe_taichu',
    name: '太初創世袍',
    slot: 'robe',
    rarity: 'primordial',
    styleTag: '創世鴻蒙',
    desc: '太初開天時一縷先天道韻凝成的至高法衣，墨金道紋流轉不息，頭懸創世道環，舉手投足引動紫金雷紋。',
    visualKey: 'robe_taichu',
    elegance: 1480,
    palette: { primary: '#1e1915', secondary: '#dca93c', accent: '#b882f5', glow: 'rgba(218,165,56,0.72)' },
    passiveBonus: { atkPct: 108, hpPct: 102, defPct: 92, qiPct: 120, critDmgPct: 110 },
    sourceType: 'honor',
    sourceDesc: '累積儲值達 6,480 代金券免費解鎖',
    honorRule: {
      type: 'recharge',
      threshold: 6480,
      targetTab: 'events',
      targetEventTab: 'shop',
      targetLabel: '前往豪禮',
    },
  },
  {
    id: 'robe_hongmeng',
    name: '鴻蒙星河道衣',
    slot: 'robe',
    rarity: 'primordial',
    styleTag: '星河永恆',
    desc: '以三千混沌星海裁成的外袍，衣擺流動墨金星瀑與紫金電弧，展現超越時間長河的鴻蒙尊威。',
    visualKey: 'robe_hongmeng',
    elegance: 1580,
    palette: { primary: '#251a3b', secondary: '#e4b84d', accent: '#d6a8ff', glow: 'rgba(182,130,245,0.74)' },
    passiveBonus: { atkPct: 115, hpPct: 112, defPct: 96, qiPct: 130, critDmgPct: 118 },
    sourceType: 'shop',
    costVouchers: 648,
    sourceDesc: '霓裳閣 648 代金券至臻直購',
  },

  // ==================== 二、法相／背飾（8 件） ====================
  {
    id: 'back_ink_moon',
    name: '水墨殘月輪',
    slot: 'back',
    rarity: 'epic',
    styleTag: '山月清輝',
    desc: '一輪淡墨鉤勒的清輝新月懸於身後，隨吐納微微起伏，寧靜致遠。',
    visualKey: 'back_ink_moon',
    elegance: 40,
    palette: { primary: '#d7dfd7', secondary: '#556b64', accent: '#a67c33', glow: 'rgba(85,107,100,0.22)' },
    passiveBonus: { atkPct: 4, hpPct: 4, defPct: 4, qiPct: 8, critDmgPct: 4 },
    sourceType: 'starter',
    sourceDesc: '踏入仙途・初始贈送',
  },
  {
    id: 'back_qinglian_wheel',
    name: '旋轉青蓮法輪',
    slot: 'back',
    rarity: 'immortal',
    styleTag: '雙環法相',
    desc: '八瓣碧玉青蓮凝聚於雙層道紋環中緩緩轉動，肩畔隱現翠綠靈光，護持百脈生機。',
    visualKey: 'back_qinglian_wheel',
    elegance: 220,
    palette: { primary: '#2d6a62', secondary: '#cfa14b', accent: '#75b8aa', glow: 'rgba(45,106,98,0.45)' },
    passiveBonus: { atkPct: 16, hpPct: 18, defPct: 18, qiPct: 24, critDmgPct: 16 },
    sourceType: 'gacha',
    sourceDesc: '「霓裳秘匣」仙品尋寶抽取',
  },
  {
    id: 'back_jade_wings',
    name: '九天青鸞仙翼',
    slot: 'back',
    rarity: 'mythic',
    styleTag: '神鳥雙翼',
    desc: '青鸞神禽真羽所化的光影雙翼，羽梢點金，身法飄逸且戰鬥間有金色羽塵飄飛。',
    visualKey: 'back_jade_wings',
    elegance: 360,
    palette: { primary: '#24665d', secondary: '#d8ab4c', accent: '#f3d889', glow: 'rgba(216,171,76,0.48)' },
    passiveBonus: { atkPct: 26, hpPct: 24, defPct: 22, qiPct: 30, critDmgPct: 28 },
    sourceType: 'shop',
    costVouchers: 128,
    sourceDesc: '霓裳閣 128 代金券直購',
  },
  {
    id: 'back_thousand_swords',
    name: '萬劍歸宗劍陣',
    slot: 'back',
    rarity: 'saint',
    styleTag: '八劍環侍',
    desc: '身後凌空排列八柄墨金飛劍成環陣輪轉，出招時八劍齊鳴震顫，劍意縱橫三千界。',
    visualKey: 'back_thousand_swords',
    elegance: 620,
    palette: { primary: '#1e4d47', secondary: '#cfa14b', accent: '#b83a2d', glow: 'rgba(207,161,75,0.56)' },
    passiveBonus: { atkPct: 52, hpPct: 30, defPct: 28, qiPct: 40, critDmgPct: 56 },
    sourceType: 'gacha',
    sourceDesc: '「霓裳秘匣」聖品尋寶抽取',
  },
  {
    id: 'back_rank_supreme',
    name: '獨斷萬古神環',
    slot: 'back',
    rarity: 'saint',
    styleTag: '仙榜魁首',
    desc: '唯戰力榜登頂第一方可得證的九重天罡金輪，雙向逆旋，象徵一劍鎮壓當世諸天。',
    visualKey: 'back_rank_supreme',
    elegance: 720,
    palette: { primary: '#a3261d', secondary: '#e4b84d', accent: '#fff0c4', glow: 'rgba(217,138,74,0.62)' },
    passiveBonus: { atkPct: 58, hpPct: 44, defPct: 40, qiPct: 52, critDmgPct: 60 },
    sourceType: 'honor',
    sourceDesc: '仙界戰力榜登頂第 1 名解鎖',
    honorRule: {
      type: 'rank',
      threshold: 1,
      targetTab: 'ranking',
      targetLabel: '前往仙榜',
    },
  },
  {
    id: 'back_golden_dragon',
    name: '盤繞水墨金龍',
    slot: 'back',
    rarity: 'chaos',
    styleTag: '真龍法相',
    desc: '一條威武水墨金龍盤繞身後吐納星輝，施展神通時金龍騰躍揮爪，震懾九霄妖魔。',
    visualKey: 'back_golden_dragon',
    elegance: 960,
    palette: { primary: '#9e7018', secondary: '#261e12', accent: '#f7d87c', glow: 'rgba(218,166,48,0.68)' },
    passiveBonus: { atkPct: 74, hpPct: 68, defPct: 62, qiPct: 74, critDmgPct: 76 },
    sourceType: 'shop',
    costVouchers: 328,
    sourceDesc: '霓裳閣 328 代金券直購',
  },
  {
    id: 'back_chaos_yinyang',
    name: '混沌陰陽大道輪',
    slot: 'back',
    rarity: 'chaos',
    styleTag: '陰陽太極',
    desc: '龐大混沌陰陽大道輪懸於背脊之後，紫金星軌與水墨雙魚逆向運轉，道音轟鳴迴盪天地。',
    visualKey: 'back_chaos_yinyang',
    elegance: 1180,
    palette: { primary: '#3d225c', secondary: '#e4b84d', accent: '#c9a0ff', glow: 'rgba(138,76,166,0.7)' },
    passiveBonus: { atkPct: 86, hpPct: 84, defPct: 78, qiPct: 92, critDmgPct: 88 },
    sourceType: 'honor',
    sourceDesc: '累積儲值達 10,888 代金券免費解鎖',
    honorRule: {
      type: 'recharge',
      threshold: 10888,
      targetTab: 'events',
      targetEventTab: 'shop',
      targetLabel: '前往豪禮',
    },
  },
  {
    id: 'back_jiupin_lotus',
    name: '九品創世金蓮',
    slot: 'back',
    rarity: 'primordial',
    styleTag: '鴻蒙造化',
    desc: '混沌青蓮演化而來的九品創世金蓮虛影，層層花瓣綻放金墨祥瑞與先天道紋，萬劫不侵。',
    visualKey: 'back_jiupin_lotus',
    elegance: 1520,
    palette: { primary: '#c99b32', secondary: '#2b2416', accent: '#ffe69a', glow: 'rgba(220,169,60,0.76)' },
    passiveBonus: { atkPct: 112, hpPct: 116, defPct: 104, qiPct: 135, critDmgPct: 112 },
    sourceType: 'gacha',
    sourceDesc: '「霓裳秘匣」鴻蒙頭獎抽取',
  },

  // ==================== 三、靈陣／腳下光環（8 件） ====================
  {
    id: 'aura_starter_ink',
    name: '素蓮聚氣紋',
    slot: 'aura',
    rarity: 'epic',
    styleTag: '靈脈初聚',
    desc: '以靈石粉勾畫的基礎聚靈蓮紋，旋轉間引導周邊微弱靈氣緩緩匯聚於腳下。',
    visualKey: 'aura_starter_ink',
    elegance: 40,
    palette: { primary: '#2d6a62', secondary: '#a67c33', accent: '#62a197', glow: 'rgba(45,106,98,0.22)' },
    passiveBonus: { atkPct: 3, hpPct: 5, defPct: 5, qiPct: 8, critDmgPct: 2 },
    sourceType: 'starter',
    sourceDesc: '踏入仙途・初始贈送',
  },
  {
    id: 'aura_bagua',
    name: '八卦聚靈陣',
    slot: 'aura',
    rarity: 'legendary',
    styleTag: '太極八卦',
    desc: '先天乾坤八卦符印環繞腳下，打坐吐納時自動吸附天地玄黃二氣入體。',
    visualKey: 'aura_bagua',
    elegance: 120,
    palette: { primary: '#2f5d6b', secondary: '#cfa14b', accent: '#8fc2cf', glow: 'rgba(47,93,107,0.4)' },
    passiveBonus: { atkPct: 10, hpPct: 12, defPct: 12, qiPct: 18, critDmgPct: 10 },
    sourceType: 'shop',
    costVouchers: 68,
    sourceDesc: '霓裳閣 68 代金券直購',
  },
  {
    id: 'aura_ascend_cloud',
    name: '飛升玉清蓮陣',
    slot: 'aura',
    rarity: 'immortal',
    styleTag: '飛升仙韻',
    desc: '跨入飛升仙關時應運而生的雲海蓮台陣紋，踏足其上宛若乘雲御風。',
    visualKey: 'aura_ascend_cloud',
    elegance: 240,
    palette: { primary: '#24665d', secondary: '#e4b84d', accent: '#a8ded2', glow: 'rgba(36,102,93,0.46)' },
    passiveBonus: { atkPct: 18, hpPct: 20, defPct: 18, qiPct: 28, critDmgPct: 18 },
    sourceType: 'honor',
    sourceDesc: '突破【飛升初期】境界免費解鎖',
    honorRule: {
      type: 'realm',
      threshold: 40,
      targetTab: 'cultivate',
      targetLabel: '前往破境',
    },
  },
  {
    id: 'aura_crimson_lotus',
    name: '紅蓮業火陣',
    slot: 'aura',
    rarity: 'mythic',
    styleTag: '妖塔煉心',
    desc: '無盡妖塔二十五層鎮妖大陣遺韻，赤金火焰符篆環繞雙足，燃盡一切邪祟迷霧。',
    visualKey: 'aura_crimson_lotus',
    elegance: 380,
    palette: { primary: '#b83a2d', secondary: '#cfa14b', accent: '#ff9666', glow: 'rgba(184,58,45,0.52)' },
    passiveBonus: { atkPct: 32, hpPct: 26, defPct: 24, qiPct: 32, critDmgPct: 34 },
    sourceType: 'honor',
    sourceDesc: '無盡妖塔通關達第 25 層解鎖',
    honorRule: {
      type: 'tower',
      threshold: 25,
      targetTab: 'explore',
      targetLabel: '前往妖塔',
    },
  },
  {
    id: 'aura_taigu_compass',
    name: '太古星辰羅盤',
    slot: 'aura',
    rarity: 'chaos',
    styleTag: '周天星斗',
    desc: '上古星辰天師遺落的周天羅盤光影，三重星軌交錯旋轉，落筆成陣引動太古星力。',
    visualKey: 'aura_taigu_compass',
    elegance: 880,
    palette: { primary: '#4f2d80', secondary: '#dca93c', accent: '#b78ef0', glow: 'rgba(128,90,204,0.62)' },
    passiveBonus: { atkPct: 62, hpPct: 62, defPct: 56, qiPct: 78, critDmgPct: 64 },
    sourceType: 'gacha',
    sourceDesc: '「霓裳秘匣」混沌尋寶抽取',
  },
  {
    id: 'aura_emperor_seal',
    name: '仙帝九霄大陣',
    slot: 'aura',
    rarity: 'chaos',
    styleTag: '帝陣鎮世',
    desc: '證道仙帝方能駕馭的九霄帝璽大陣，紫金神雷與古篆敕令環繞周身。',
    visualKey: 'aura_emperor_seal',
    elegance: 1080,
    palette: { primary: '#56297a', secondary: '#e4b84d', accent: '#f3d0ff', glow: 'rgba(146,98,219,0.68)' },
    passiveBonus: { atkPct: 76, hpPct: 76, defPct: 70, qiPct: 92, critDmgPct: 76 },
    sourceType: 'honor',
    sourceDesc: '突破【仙帝初期】境界免費解鎖',
    honorRule: {
      type: 'realm',
      threshold: 68,
      targetTab: 'cultivate',
      targetLabel: '前往破境',
    },
  },
  {
    id: 'aura_eternal_dao',
    name: '大道永恆太極陣',
    slot: 'aura',
    rarity: 'primordial',
    styleTag: '至高大道',
    desc: '大道永恆圓滿之印化為腳下無極天盤，萬法歸一、諸天共振，不死不滅。',
    visualKey: 'aura_eternal_dao',
    elegance: 1620,
    palette: { primary: '#261e12', secondary: '#e4b84d', accent: '#b882f5', glow: 'rgba(220,169,60,0.78)' },
    passiveBonus: { atkPct: 120, hpPct: 120, defPct: 108, qiPct: 150, critDmgPct: 120 },
    sourceType: 'honor',
    sourceDesc: '登臨至高【大道永恆】境界解鎖',
    honorRule: {
      type: 'realm',
      threshold: 92,
      targetTab: 'cultivate',
      targetLabel: '前往破境',
    },
  },
  {
    id: 'aura_hongmeng_astrolabe',
    name: '鴻蒙創世星盤',
    slot: 'aura',
    rarity: 'primordial',
    styleTag: '鴻蒙星海',
    desc: '凝聚鴻蒙初判之星海天象於足下，旋轉間迸發紫金星塵與先天雷光，氣場震撼乾坤。',
    visualKey: 'aura_hongmeng_astrolabe',
    elegance: 1560,
    palette: { primary: '#2a1b47', secondary: '#dca93c', accent: '#e7c6ff', glow: 'rgba(184,130,245,0.76)' },
    passiveBonus: { atkPct: 112, hpPct: 112, defPct: 102, qiPct: 140, critDmgPct: 116 },
    sourceType: 'shop',
    costVouchers: 648,
    sourceDesc: '霓裳閣 648 代金券至臻直購',
  },
];

export const COSTUME_BY_ID: Record<string, CostumeDef> = Object.fromEntries(
  COSTUMES_DATA.map((c) => [c.id, c])
);

export const COSTUME_GACHA_POOL: CostumeDef[] = COSTUMES_DATA.filter((c) => c.sourceType === 'gacha');

export function getCostumeElegance(owned: OwnedCostume[]): number {
  let score = 0;
  for (const item of owned) {
    const def = COSTUME_BY_ID[item.id];
    if (!def) continue;
    const starMult = 1 + Math.max(0, item.stars) * 0.3;
    score += Math.round(def.elegance * starMult);
  }
  return score;
}

export function getEleganceMilestoneBonus(eleganceScore: number): {
  allStatPct: number;
  qiPct: number;
  reachedMilestones: EleganceMilestoneDef[];
} {
  let allStatPct = 0;
  let qiPct = 0;
  const reachedMilestones: EleganceMilestoneDef[] = [];
  for (const ms of ELEGANCE_MILESTONES) {
    if (eleganceScore >= ms.score) {
      allStatPct += ms.allStatPct;
      qiPct += ms.qiPct;
      reachedMilestones.push(ms);
    }
  }
  return { allStatPct, qiPct, reachedMilestones };
}

export function getCostumeBonuses(owned: OwnedCostume[]): {
  atkPct: number;
  hpPct: number;
  defPct: number;
  qiPct: number;
  critDmgPct: number;
  eleganceScore: number;
  eleganceAllPct: number;
  eleganceQiPct: number;
} {
  let atkPct = 0;
  let hpPct = 0;
  let defPct = 0;
  let qiPct = 0;
  let critDmgPct = 0;
  let eleganceScore = 0;
  const seen = new Set<string>();

  for (const item of owned) {
    if (seen.has(item.id)) continue;
    const def = COSTUME_BY_ID[item.id];
    if (!def) continue;
    seen.add(item.id);
    const stars = Math.max(0, Math.min(COSTUME_STAR_MAX, item.stars));
    const statMult = 1 + stars * 0.35;
    const eleMult = 1 + stars * 0.3;

    atkPct += Math.round(def.passiveBonus.atkPct * statMult);
    hpPct += Math.round(def.passiveBonus.hpPct * statMult);
    defPct += Math.round(def.passiveBonus.defPct * statMult);
    qiPct += Math.round(def.passiveBonus.qiPct * statMult);
    critDmgPct += Math.round(def.passiveBonus.critDmgPct * statMult);
    eleganceScore += Math.round(def.elegance * eleMult);
  }

  const eleBonus = getEleganceMilestoneBonus(eleganceScore);

  return {
    atkPct: atkPct + eleBonus.allStatPct,
    hpPct: hpPct + eleBonus.allStatPct,
    defPct: defPct + eleBonus.allStatPct,
    qiPct: qiPct + eleBonus.qiPct,
    critDmgPct,
    eleganceScore,
    eleganceAllPct: eleBonus.allStatPct,
    eleganceQiPct: eleBonus.qiPct,
  };
}

export interface CostumeGachaOutcome {
  kind: 'costume' | 'duplicate' | 'silk';
  costumeId?: string;
  name: string;
  rarity: Rarity;
  typeLabel: string;
  isUp?: boolean;
  silkGained: number;
}

export function performCostumeGachaPulls(
  count: number,
  currentPity: number,
  ownedIds: Set<string>,
  rng = Math.random
): { results: CostumeGachaOutcome[]; nextPity: number } {
  const highPool = COSTUME_GACHA_POOL.filter(
    (c) => c.rarity === 'saint' || c.rarity === 'chaos' || c.rarity === 'primordial'
  );
  const midPool = COSTUME_GACHA_POOL.filter(
    (c) => c.rarity === 'immortal' || c.rarity === 'mythic' || c.rarity === 'legendary'
  );

  const results: CostumeGachaOutcome[] = [];
  let pity = Math.max(1, currentPity);
  const localOwned = new Set(ownedIds);

  for (let i = 0; i < count; i++) {
    pity -= 1;
    const roll = rng();
    const forceHigh = pity <= 0;

    if (forceHigh || roll < 0.08) {
      pity = COSTUME_GACHA_PITY_LIMIT;
      // Pick weighted toward saint/chaos/primordial
      const pickRoll = rng();
      const primordial = highPool.find((c) => c.rarity === 'primordial');
      const chaos = highPool.find((c) => c.rarity === 'chaos');
      const saints = highPool.filter((c) => c.rarity === 'saint');
      let chosen: CostumeDef;
      if (pickRoll < 0.16 && primordial) {
        chosen = primordial;
      } else if (pickRoll < 0.42 && chaos) {
        chosen = chaos;
      } else {
        chosen = saints[Math.floor(rng() * saints.length)] ?? highPool[0] ?? COSTUME_GACHA_POOL[0];
      }

      if (localOwned.has(chosen.id)) {
        const shards = COSTUME_DUPLICATE_SHARDS[chosen.rarity] ?? 90;
        results.push({
          kind: 'duplicate',
          costumeId: chosen.id,
          name: `${chosen.name}（轉化錦緞 ×${shards}）`,
          rarity: chosen.rarity,
          typeLabel: '聖品重覆轉化',
          isUp: true,
          silkGained: shards,
        });
      } else {
        localOwned.add(chosen.id);
        results.push({
          kind: 'costume',
          costumeId: chosen.id,
          name: chosen.name,
          rarity: chosen.rarity,
          typeLabel: COSTUME_SLOT_LABELS[chosen.slot],
          isUp: true,
          silkGained: 0,
        });
      }
      continue;
    }

    if (roll < 0.36 && midPool.length > 0) {
      const chosen = midPool[Math.floor(rng() * midPool.length)];
      if (localOwned.has(chosen.id)) {
        const shards = COSTUME_DUPLICATE_SHARDS[chosen.rarity] ?? 42;
        results.push({
          kind: 'duplicate',
          costumeId: chosen.id,
          name: `${chosen.name}（轉化錦緞 ×${shards}）`,
          rarity: chosen.rarity,
          typeLabel: '重覆轉化',
          silkGained: shards,
        });
      } else {
        localOwned.add(chosen.id);
        results.push({
          kind: 'costume',
          costumeId: chosen.id,
          name: chosen.name,
          rarity: chosen.rarity,
          typeLabel: COSTUME_SLOT_LABELS[chosen.slot],
          silkGained: 0,
        });
      }
      continue;
    }

    // Silk fragments pack
    const isRichSilk = roll < 0.58;
    const silk = isRichSilk ? 32 : 18;
    results.push({
      kind: 'silk',
      name: `霓裳錦緞 ×${silk}`,
      rarity: isRichSilk ? 'legendary' : 'epic',
      typeLabel: '升星錦緞',
      silkGained: silk,
    });
  }

  return { results, nextPity: pity };
}
