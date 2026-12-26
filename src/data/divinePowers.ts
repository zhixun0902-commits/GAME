import { CultivationPathId, DaoFeastState, GameState } from '../types/game';

export type DivinePowerSlotType = 'opener' | 'link' | 'finisher' | 'supreme' | 'transcendent';

export type DivinePowerRarity = 'common' | 'rare' | 'epic' | 'mythic' | 'transcendent';

export interface DivinePowerDef {
  id: string;
  name: string;
  path: CultivationPathId;
  slotType: DivinePowerSlotType;
  rarity: DivinePowerRarity;
  statusTag: string; // e.g. 劍印 / 罡氣 / 霜印 / 血煞 / 梵印
  baseMultiplier: number; // e.g. 1.25 = 125% ATK
  effectDesc: string;
  unlockHint: string;
  upgradeCostBase: number; // base daoPoints (or spiritStones = daoPoints * 120)
  sealChar: string;
  // Mechanics flags read by pure skillEngine
  addStacks?: number;
  detonateStacks?: boolean;
  shieldPctMaxHp?: number;
  healPctMaxHp?: number;
  lifestealPct?: number;
  atkDebuffPct?: number;
  defStealPct?: number;
  iceLightningResonance?: boolean; // 1.6x when enemy has 霜印
  shieldToDamageRatio?: number; // converts current player shield into bonus burst
  chargeNextMult?: number; // empowers next round damage
  invincibleOnce?: boolean; // 金身鎖血
  supremeRefId?: string; // safe reference to existing skill / aura ID
}

export interface DivinePowerPathTheme {
  id: CultivationPathId;
  name: string;
  statusName: string;
  sealChar: string;
  color: string;
  bgGradient: string;
  borderColor: string;
  badgeBg: string;
  linkedGuBaoId: string;
  linkedGuBaoName: string;
}

export const DIVINE_POWER_PATH_THEMES: Record<CultivationPathId, DivinePowerPathTheme> = {
  sword: {
    id: 'sword',
    name: '劍修',
    statusName: '劍印',
    sealChar: '劍',
    color: '#5b2c78',
    bgGradient: 'linear-gradient(145deg, #fbf7ff 0%, #ede3f6 100%)',
    borderColor: 'rgba(107, 51, 126, 0.45)',
    badgeBg: '#f1e7f9',
    linkedGuBaoId: 'gb_taibai_jianxia',
    linkedGuBaoName: '太白劍匣',
  },
  body: {
    id: 'body',
    name: '體修',
    statusName: '罡氣',
    sealChar: '體',
    color: '#8f5514',
    bgGradient: 'linear-gradient(145deg, #fdf8ee 0%, #f3e4c7 100%)',
    borderColor: 'rgba(166, 114, 30, 0.48)',
    badgeBg: '#f8ecd4',
    linkedGuBaoId: 'gb_longxiang_zhenyubei',
    linkedGuBaoName: '龍象鎮獄碑',
  },
  magic: {
    id: 'magic',
    name: '法修',
    statusName: '霜印',
    sealChar: '法',
    color: '#1e4d7a',
    bgGradient: 'linear-gradient(145deg, #f2f8fd 0%, #dceaf7 100%)',
    borderColor: 'rgba(44, 78, 126, 0.45)',
    badgeBg: '#e4eef8',
    linkedGuBaoId: 'gb_taiyi_xingyi',
    linkedGuBaoName: '太乙星儀',
  },
  demon: {
    id: 'demon',
    name: '魔修',
    statusName: '血煞',
    sealChar: '魔',
    color: '#8f291e',
    bgGradient: 'linear-gradient(145deg, #fcf3f1 0%, #f2d8d3 100%)',
    borderColor: 'rgba(163, 47, 36, 0.48)',
    badgeBg: '#f7e4e0',
    linkedGuBaoId: 'gb_jiuyou_yehuolian',
    linkedGuBaoName: '九幽業火蓮',
  },
  buddha: {
    id: 'buddha',
    name: '佛修',
    statusName: '梵印',
    sealChar: '佛',
    color: '#9b6b18',
    bgGradient: 'linear-gradient(145deg, #fefaf0 0%, #f4e6c1 100%)',
    borderColor: 'rgba(196, 146, 59, 0.52)',
    badgeBg: '#faf0d4',
    linkedGuBaoId: 'gb_budong_mingwangchu',
    linkedGuBaoName: '不動明王杵',
  },
};

export const DIVINE_POWER_SLOT_LABELS: Record<DivinePowerSlotType, string> = {
  opener: '起手式',
  link: '銜接技',
  finisher: '爆發終結',
  supreme: '神品絕學',
  transcendent: '鴻蒙聖階',
};

export const DIVINE_POWER_MAX_LEVEL = 10;

export const DIVINE_POWERS_LIST: DivinePowerDef[] = [
  // 一、劍修（劍印）
  {
    id: 'dp_sword_liuyun',
    name: '流雲問劍',
    path: 'sword',
    slotType: 'opener',
    rarity: 'common',
    statusTag: '劍印',
    baseMultiplier: 1.25,
    effectDesc: '輕靈起手劍氣，附加 1 層【劍印】。',
    unlockHint: '初始解鎖',
    upgradeCostBase: 10,
    sealChar: '雲',
    addStacks: 1,
  },
  {
    id: 'dp_sword_yujian',
    name: '御劍歸一',
    path: 'sword',
    slotType: 'link',
    rarity: 'rare',
    statusTag: '劍印',
    baseMultiplier: 1.65,
    effectDesc: '飛劍合流，再疊 2 層【劍印】並提升下招傷害 20%。',
    unlockHint: '築基初期解鎖',
    upgradeCostBase: 18,
    sealChar: '御',
    addStacks: 2,
    chargeNextMult: 0.2,
  },
  {
    id: 'dp_sword_wanjian',
    name: '萬劍朝宗',
    path: 'sword',
    slotType: 'finisher',
    rarity: 'epic',
    statusTag: '劍印',
    baseMultiplier: 2.35,
    effectDesc: '引爆全部【劍印】，每層追加無視防禦真傷（+35% ATK）。',
    unlockHint: '金丹初期解鎖',
    upgradeCostBase: 28,
    sealChar: '萬',
    detonateStacks: true,
  },
  {
    id: 'dp_sword_qinglian',
    name: '青蓮劍訣',
    path: 'sword',
    slotType: 'supreme',
    rarity: 'mythic',
    statusTag: '劍印',
    baseMultiplier: 3.05,
    effectDesc: '絕學劍陣，先疊 2 層【劍印】並立刻引爆所有劍印造成巨額真傷。',
    unlockHint: '尋仙卡池取得《青蓮劍訣》或高階參悟解鎖',
    upgradeCostBase: 45,
    sealChar: '蓮',
    addStacks: 2,
    detonateStacks: true,
    supremeRefId: 'sword_qinglian',
  },

  // 二、體修（罡氣）
  {
    id: 'dp_body_tieshan',
    name: '鐵山震脈',
    path: 'body',
    slotType: 'opener',
    rarity: 'common',
    statusTag: '罡氣',
    baseMultiplier: 1.2,
    effectDesc: '重拳震盪敵脈，凝聚 1 層【罡氣】並獲得 12% 氣血護盾。',
    unlockHint: '初始解鎖',
    upgradeCostBase: 10,
    sealChar: '山',
    addStacks: 1,
    shieldPctMaxHp: 0.12,
  },
  {
    id: 'dp_body_longxiang',
    name: '龍象鎮嶽',
    path: 'body',
    slotType: 'link',
    rarity: 'rare',
    statusTag: '罡氣',
    baseMultiplier: 1.55,
    effectDesc: '鎮嶽巨力壓制敵鋒，疊 2 層【罡氣】、獲 16% 護盾並降敵攻擊 15%。',
    unlockHint: '築基初期解鎖',
    upgradeCostBase: 18,
    sealChar: '象',
    addStacks: 2,
    shieldPctMaxHp: 0.16,
    atkDebuffPct: 0.15,
  },
  {
    id: 'dp_body_bahuang',
    name: '八荒崩體',
    path: 'body',
    slotType: 'finisher',
    rarity: 'epic',
    statusTag: '罡氣',
    baseMultiplier: 2.25,
    effectDesc: '釋放體內【罡氣】轟擊敵身，每層追加重創並轉化 35% 護盾傷害。',
    unlockHint: '金丹初期解鎖',
    upgradeCostBase: 28,
    sealChar: '崩',
    detonateStacks: true,
    shieldToDamageRatio: 0.35,
  },
  {
    id: 'dp_body_jiuzhuan',
    name: '九轉玄功',
    path: 'body',
    slotType: 'supreme',
    rarity: 'mythic',
    statusTag: '罡氣',
    baseMultiplier: 2.85,
    effectDesc: '不滅神體，獲 24% 護盾並啟動一次「金身鎖血（致命留 1 血）」。',
    unlockHint: '尋仙卡池取得《九轉玄功》或高階參悟解鎖',
    upgradeCostBase: 45,
    sealChar: '玄',
    addStacks: 2,
    shieldPctMaxHp: 0.24,
    invincibleOnce: true,
    supremeRefId: 'body_jiuzhuan',
  },

  // 三、法修（霜印）
  {
    id: 'dp_magic_xuanbing',
    name: '玄冰落星',
    path: 'magic',
    slotType: 'opener',
    rarity: 'common',
    statusTag: '霜印',
    baseMultiplier: 1.3,
    effectDesc: '寒霜墜落侵蝕，附加 1 層【霜印】並微降敵攻 10%。',
    unlockHint: '初始解鎖',
    upgradeCostBase: 10,
    sealChar: '冰',
    addStacks: 1,
    atkDebuffPct: 0.1,
  },
  {
    id: 'dp_magic_sanyuan',
    name: '三元歸位',
    path: 'magic',
    slotType: 'link',
    rarity: 'rare',
    statusTag: '霜印',
    baseMultiplier: 1.6,
    effectDesc: '五行靈元蓄勢，再疊 2 層【霜印】並增幅下招傷害 30%。',
    unlockHint: '築基初期解鎖',
    upgradeCostBase: 18,
    sealChar: '元',
    addStacks: 2,
    chargeNextMult: 0.3,
  },
  {
    id: 'dp_magic_jiutian',
    name: '九天引雷',
    path: 'magic',
    slotType: 'finisher',
    rarity: 'epic',
    statusTag: '霜印',
    baseMultiplier: 2.2,
    effectDesc: '目標若帶【霜印】，觸發「冰雷共鳴」造成 1.6 倍毀滅傷害！',
    unlockHint: '金丹初期解鎖',
    upgradeCostBase: 28,
    sealChar: '雷',
    iceLightningResonance: true,
    detonateStacks: true,
  },
  {
    id: 'dp_magic_zhoutian',
    name: '周天星斗陣',
    path: 'magic',
    slotType: 'supreme',
    rarity: 'mythic',
    statusTag: '霜印',
    baseMultiplier: 3.1,
    effectDesc: '引動星河壓境，疊 2 層【霜印】並直接觸發 1.6 倍冰雷共鳴。',
    unlockHint: '尋仙卡池取得《周天星斗陣》異象或高階參悟解鎖',
    upgradeCostBase: 45,
    sealChar: '星',
    addStacks: 2,
    iceLightningResonance: true,
    supremeRefId: 'aura_star_array',
  },

  // 四、魔修（血煞）
  {
    id: 'dp_demon_xuezhao',
    name: '幽冥血爪',
    path: 'demon',
    slotType: 'opener',
    rarity: 'common',
    statusTag: '血煞',
    baseMultiplier: 1.32,
    effectDesc: '煞氣裂甲，附加 1 層【血煞】、偷取敵防 12% 並吸血 12%。',
    unlockHint: '初始解鎖',
    upgradeCostBase: 10,
    sealChar: '爪',
    addStacks: 1,
    defStealPct: 0.12,
    lifestealPct: 0.12,
  },
  {
    id: 'dp_demon_shixin',
    name: '噬心煉魂',
    path: 'demon',
    slotType: 'link',
    rarity: 'rare',
    statusTag: '血煞',
    baseMultiplier: 1.7,
    effectDesc: '噬魂奪魄，再疊 2 層【血煞】並偷取敵防 18%、吸血 16%。',
    unlockHint: '築基初期解鎖',
    upgradeCostBase: 18,
    sealChar: '噬',
    addStacks: 2,
    defStealPct: 0.18,
    lifestealPct: 0.16,
  },
  {
    id: 'dp_demon_wanmo',
    name: '萬魔噬天',
    path: 'demon',
    slotType: 'finisher',
    rarity: 'epic',
    statusTag: '血煞',
    baseMultiplier: 2.4,
    effectDesc: '引爆所有【血煞】重創敵身並吸血 25%。',
    unlockHint: '金丹初期解鎖',
    upgradeCostBase: 28,
    sealChar: '魔',
    detonateStacks: true,
    lifestealPct: 0.25,
  },
  {
    id: 'dp_demon_huaxue',
    name: '化血神典',
    path: 'demon',
    slotType: 'supreme',
    rarity: 'mythic',
    statusTag: '血煞',
    baseMultiplier: 3.15,
    effectDesc: '魔祖真傳，疊 2 層【血煞】、偷防 25%、吸血 30% 並引爆煞印。',
    unlockHint: '尋仙卡池取得《化血神典》或高階參悟解鎖',
    upgradeCostBase: 45,
    sealChar: '血',
    addStacks: 2,
    defStealPct: 0.25,
    lifestealPct: 0.3,
    detonateStacks: true,
    supremeRefId: 'demon_huaxue',
  },

  // 五、佛修（梵印）
  {
    id: 'dp_buddha_jingang',
    name: '金剛降魔',
    path: 'buddha',
    slotType: 'opener',
    rarity: 'common',
    statusTag: '梵印',
    baseMultiplier: 1.18,
    effectDesc: '伏魔梵音，附加 1 層【梵印】並凝聚 14% 佛光護盾。',
    unlockHint: '初始解鎖',
    upgradeCostBase: 10,
    sealChar: '剛',
    addStacks: 1,
    shieldPctMaxHp: 0.14,
  },
  {
    id: 'dp_buddha_daci',
    name: '大慈渡厄',
    path: 'buddha',
    slotType: 'link',
    rarity: 'rare',
    statusTag: '梵印',
    baseMultiplier: 1.48,
    effectDesc: '禪光普照，疊 2 層【梵印】、回復 14% 氣血並獲 16% 護盾。',
    unlockHint: '築基初期解鎖',
    upgradeCostBase: 18,
    sealChar: '慈',
    addStacks: 2,
    healPctMaxHp: 0.14,
    shieldPctMaxHp: 0.16,
  },
  {
    id: 'dp_buddha_rulaizhang',
    name: '如來神掌',
    path: 'buddha',
    slotType: 'finisher',
    rarity: 'epic',
    statusTag: '梵印',
    baseMultiplier: 2.1,
    effectDesc: '佛掌鎮天，將當前護盾值的 85% 轉化為額外金光爆發傷害。',
    unlockHint: '金丹初期解鎖',
    upgradeCostBase: 28,
    sealChar: '掌',
    shieldToDamageRatio: 0.85,
  },
  {
    id: 'dp_buddha_dayuan',
    name: '如來大願經',
    path: 'buddha',
    slotType: 'supreme',
    rarity: 'mythic',
    statusTag: '梵印',
    baseMultiplier: 2.8,
    effectDesc: '大願圓滿，獲 22% 護盾與 18% 回血，並將護盾轉化 100% 傷害且金身鎖血一次。',
    unlockHint: '尋仙卡池取得《如來大願經》或高階參悟解鎖',
    upgradeCostBase: 45,
    sealChar: '佛',
    addStacks: 2,
    shieldPctMaxHp: 0.22,
    healPctMaxHp: 0.18,
    shieldToDamageRatio: 1.0,
    invincibleOnce: true,
    supremeRefId: 'buddha_rulai',
  },

  // 六、鴻蒙聖階（五大流派各 1 門 — 須完成「鴻蒙問道・萬券焚香大典」獲得太初神通印璽方可解鎖）
  {
    id: 'dp_sword_taichu',
    name: '太初斬道劍',
    path: 'sword',
    slotType: 'transcendent',
    rarity: 'transcendent',
    statusTag: '劍印',
    baseMultiplier: 4.15,
    effectDesc: '太初一劍斷因果，先疊 3 層【劍印】、無視防禦引爆全數劍印真傷（每層額外 +45% ATK），並蓄勢下招傷害 +35%。',
    unlockHint: '於「盛典 → 鴻蒙焚香」累計焚香達標，以【太初神通印璽】解鎖',
    upgradeCostBase: 85,
    sealChar: '道',
    addStacks: 3,
    detonateStacks: true,
    chargeNextMult: 0.35,
  },
  {
    id: 'dp_body_pangu',
    name: '盤古開天體',
    path: 'body',
    slotType: 'transcendent',
    rarity: 'transcendent',
    statusTag: '罡氣',
    baseMultiplier: 3.85,
    effectDesc: '肉身證道撼乾坤，疊 3 層【罡氣】、獲 35% 護盾、護盾 60% 轉化重傷、降敵攻 25%，並觸發金身鎖血一次。',
    unlockHint: '於「盛典 → 鴻蒙焚香」累計焚香達標，以【太初神通印璽】解鎖',
    upgradeCostBase: 85,
    sealChar: '古',
    addStacks: 3,
    shieldPctMaxHp: 0.35,
    shieldToDamageRatio: 0.6,
    atkDebuffPct: 0.25,
    invincibleOnce: true,
  },
  {
    id: 'dp_magic_hundun',
    name: '混沌太清雷',
    path: 'magic',
    slotType: 'transcendent',
    rarity: 'transcendent',
    statusTag: '霜印',
    baseMultiplier: 4.25,
    effectDesc: '混沌紫霄滅世雷，先疊 3 層【霜印】並強制觸發「冰雷共鳴 1.6×」再引爆全數霜印，且降敵攻 20%。',
    unlockHint: '於「盛典 → 鴻蒙焚香」累計焚香達標，以【太初神通印璽】解鎖',
    upgradeCostBase: 85,
    sealChar: '沌',
    addStacks: 3,
    iceLightningResonance: true,
    detonateStacks: true,
    atkDebuffPct: 0.2,
  },
  {
    id: 'dp_demon_zhongyan',
    name: '終焉噬界魔功',
    path: 'demon',
    slotType: 'transcendent',
    rarity: 'transcendent',
    statusTag: '血煞',
    baseMultiplier: 4.35,
    effectDesc: '萬界歸墟吞萬法，疊 3 層【血煞】、偷取敵防 35%、吸血 38% 並引爆全數煞印造成毀滅打擊。',
    unlockHint: '於「盛典 → 鴻蒙焚香」累計焚香達標，以【太初神通印璽】解鎖',
    upgradeCostBase: 85,
    sealChar: '焉',
    addStacks: 3,
    defStealPct: 0.35,
    lifestealPct: 0.38,
    detonateStacks: true,
  },
  {
    id: 'dp_buddha_dari',
    name: '大日如來真身',
    path: 'buddha',
    slotType: 'transcendent',
    rarity: 'transcendent',
    statusTag: '梵印',
    baseMultiplier: 3.8,
    effectDesc: '萬丈金身淨世劫，疊 3 層【梵印】、獲 32% 護盾與 26% 回血，將護盾 125% 轉化爆發傷害並附帶金身鎖血一次。',
    unlockHint: '於「盛典 → 鴻蒙焚香」累計焚香達標，以【太初神通印璽】解鎖',
    upgradeCostBase: 85,
    sealChar: '日',
    addStacks: 3,
    shieldPctMaxHp: 0.32,
    healPctMaxHp: 0.26,
    shieldToDamageRatio: 1.25,
    invincibleOnce: true,
  },
];

export const DIVINE_POWER_BY_ID: Record<string, DivinePowerDef> = Object.fromEntries(
  DIVINE_POWERS_LIST.map((d) => [d.id, d])
);

export function getEffectivePath(path: CultivationPathId | null | undefined): CultivationPathId {
  if (path && path in DIVINE_POWER_PATH_THEMES) return path;
  return 'sword'; // safe fallback when path not yet selected
}

export function getDefaultEquippedSkills(path?: CultivationPathId | null): [string | null, string | null, string | null] {
  const effective = getEffectivePath(path);
  const opener = DIVINE_POWERS_LIST.find((d) => d.path === effective && d.slotType === 'opener');
  return [opener?.id ?? 'dp_sword_liuyun', null, null];
}

export function getDivinePowerUpgradeCost(
  def: DivinePowerDef,
  currentLevel: number
): { daoPoints: number; spiritStones: number } {
  const lvl = Math.max(1, currentLevel);
  const daoPoints = Math.round(def.upgradeCostBase * Math.pow(1.35, lvl - 1));
  const spiritStones = daoPoints * 120;
  return { daoPoints, spiritStones };
}

type SaveCheckLike = Partial<
  Pick<GameState, 'realmIndex' | 'skills' | 'unlockedAuras' | 'treasures' | 'gubaoLevels' | 'unlockedDivinePowers'>
> | null | undefined;

export function isDivinePowerUnlocked(def: DivinePowerDef, saveData: SaveCheckLike): boolean {
  if (Array.isArray(saveData?.unlockedDivinePowers) && saveData.unlockedDivinePowers.includes(def.id)) {
    return true;
  }
  const realmIndex = saveData?.realmIndex ?? 0;
  if (def.slotType === 'opener') return true;
  if (def.slotType === 'link') return realmIndex >= 8; // 築基初期
  if (def.slotType === 'finisher') return realmIndex >= 12; // 金丹初期
  if (def.slotType === 'transcendent') return false; // 須完成「鴻蒙焚香」活動以印璽解鎖
  // supreme: safe check against existing skills / unlockedAuras
  if (def.supremeRefId) {
    if (Array.isArray(saveData?.skills) && saveData.skills.some((s) => s.id === def.supremeRefId)) {
      return true;
    }
    if (Array.isArray(saveData?.unlockedAuras) && saveData.unlockedAuras.includes(def.supremeRefId)) {
      return true;
    }
  }
  return false;
}

/**
 * 安全讀取各流派本命古寶是否已持有（若缺少欄位回傳 0，絕不報錯）
 */
export function getLinkedGuBaoResonancePct(path: CultivationPathId, saveData: SaveCheckLike): number {
  const theme = DIVINE_POWER_PATH_THEMES[path];
  if (!theme) return 0;
  const gubaoStars = saveData?.gubaoLevels?.[theme.linkedGuBaoId];
  if (typeof gubaoStars === 'number' && gubaoStars >= 0) {
    return 12 + Math.max(0, gubaoStars - 1) * 4;
  }
  return 0;
}

// ==================== 鴻蒙問道・萬券焚香大典（高難度代金券限定活動） ====================

export interface DaoFeastOfferingDef {
  id: 'small' | 'medium' | 'grand';
  name: string;
  subtitle: string;
  sealChar: string;
  costVouchers: number;
  incenseGain: number;
  jadeReward: number;
  daoPointsReward: number;
  ticketsReward: number;
  badge?: string;
}

export const DAO_FEAST_OFFERINGS: DaoFeastOfferingDef[] = [
  {
    id: 'small',
    name: '清香一炷',
    subtitle: '小祭祈道',
    sealChar: '香',
    costVouchers: 1888,
    incenseGain: 1888,
    jadeReward: 18880,
    daoPointsReward: 20,
    ticketsReward: 10,
  },
  {
    id: 'medium',
    name: '九品沉香',
    subtitle: '中祭叩天',
    sealChar: '沉',
    costVouchers: 6480,
    incenseGain: 6480,
    jadeReward: 64800,
    daoPointsReward: 75,
    ticketsReward: 36,
    badge: '主推',
  },
  {
    id: 'grand',
    name: '鴻蒙紫檀',
    subtitle: '大祭證道',
    sealChar: '檀',
    costVouchers: 18888,
    incenseGain: 18888,
    jadeReward: 188880,
    daoPointsReward: 240,
    ticketsReward: 110,
    badge: '直破一重',
  },
];

export interface DaoFeastMilestoneDef {
  tier: number;
  incenseRequired: number;
  name: string;
  sealReward: number;
  daoPointsReward: number;
  jadeReward: number;
  titleReward?: string;
}

export const DAO_FEAST_MILESTONES: DaoFeastMilestoneDef[] = [
  {
    tier: 1,
    incenseRequired: 18888,
    name: '第一重・開天聞道',
    sealReward: 1,
    daoPointsReward: 120,
    jadeReward: 38888,
  },
  {
    tier: 2,
    incenseRequired: 48888,
    name: '第二重・乾坤法相',
    sealReward: 1,
    daoPointsReward: 240,
    jadeReward: 88888,
  },
  {
    tier: 3,
    incenseRequired: 88888,
    name: '第三重・混沌歸元',
    sealReward: 1,
    daoPointsReward: 380,
    jadeReward: 158888,
  },
  {
    tier: 4,
    incenseRequired: 148888,
    name: '第四重・太初顯聖',
    sealReward: 1,
    daoPointsReward: 550,
    jadeReward: 248888,
  },
  {
    tier: 5,
    incenseRequired: 228888,
    name: '第五重・五絕同宗',
    sealReward: 1,
    daoPointsReward: 888,
    jadeReward: 388888,
    titleReward: '鴻蒙五絕道祖',
  },
];

export const TRANSCENDENT_DIVINE_POWERS: DivinePowerDef[] = DIVINE_POWERS_LIST.filter(
  (d) => d.slotType === 'transcendent'
);

export function createDefaultDaoFeastState(): DaoFeastState {
  return {
    incense: 0,
    offeringsCount: 0,
    claimedMilestones: [],
    seals: 0,
    totalVouchersSpent: 0,
  };
}

export function sanitizeDaoFeastState(raw: Partial<DaoFeastState> | null | undefined): DaoFeastState {
  if (!raw || typeof raw !== 'object') return createDefaultDaoFeastState();
  return {
    incense:
      typeof raw.incense === 'number' && Number.isFinite(raw.incense)
        ? Math.max(0, Math.floor(raw.incense))
        : 0,
    offeringsCount:
      typeof raw.offeringsCount === 'number' && Number.isFinite(raw.offeringsCount)
        ? Math.max(0, Math.floor(raw.offeringsCount))
        : 0,
    claimedMilestones: Array.isArray(raw.claimedMilestones)
      ? raw.claimedMilestones.filter((n): n is number => typeof n === 'number' && Number.isFinite(n))
      : [],
    seals:
      typeof raw.seals === 'number' && Number.isFinite(raw.seals)
        ? Math.max(0, Math.floor(raw.seals))
        : 0,
    totalVouchersSpent:
      typeof raw.totalVouchersSpent === 'number' && Number.isFinite(raw.totalVouchersSpent)
        ? Math.max(0, Math.floor(raw.totalVouchersSpent))
        : 0,
  };
}
