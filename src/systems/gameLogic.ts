import {
  CultivationPathId,
  DerivedStats,
  EquipmentItem,
  EquipSlot,
  GachaBannerId,
  GachaRewardType,
  GameState,
  OwnedBeast,
  Rarity,
} from '../types/game';
import { getTreasureBonuses, TREASURE_PITY_LIMIT } from '../data/ancientTreasures';
import { getGuBaoTotalBonuses } from '../data/gubao';
import { BEAST_BY_ID, BEASTS_DATA } from '../data/beasts';
import { BUILDINGS_DATA } from '../data/buildings';
import { createEquipment } from '../data/equipment';
import { getDailyExpPillCap, getStatPillCap, PILL_BY_ID } from '../data/pills';
import { RARITY_META, RARITY_ORDER } from '../data/rarities';
import { MAX_REALM_INDEX, REALM_STAGES } from '../data/realms';
import { getPathBonuses, getRealmDisplayName, SECONDARY_PATH_UNLOCK_REALM_INDEX } from '../data/paths';
import {
  DEFAULT_CUSTOM_ACTIVITIES,
  DEFAULT_REDEEM_CODES,
  GACHA_BANNERS,
  LIMITED_GACHA_AURAS,
  LIMITED_GACHA_COSTUMES,
  LIMITED_GACHA_GIFTS,
  VIP_TIERS,
  WHEEL_SLOTS,
} from '../data/shop';
import { SKILL_BY_ID, SKILLS_DATA } from '../data/skills';
import { getTitleStackedBonus } from '../data/titles';
import {
  COSTUME_GACHA_PITY_LIMIT,
  getCostumeBonuses,
  STARTER_COSTUME_IDS,
} from '../data/costumes';
import { createInitialXianYuanState, getXianYuanTotalBonuses } from '../data/xianYuan';
import { createInitialTaixuGachaState } from '../data/gacha';
import { createInitialArenaState } from '../data/arena';
import { aggregateStats, getOfflineCapSeconds } from '../utils/statAggregator';
import { buildDefaultRotationPresets } from '../data/rotation';

// Chinese big-number units up to 秭 (10^24) so supreme realm numbers stay crisp and never break layout or show NaN
const BIG_UNITS: { threshold: number; label: string }[] = [
  { threshold: 1e24, label: '秭' },
  { threshold: 1e20, label: '垓' },
  { threshold: 1e16, label: '京' },
  { threshold: 1e12, label: '兆' },
  { threshold: 1e8, label: '億' },
  { threshold: 1e4, label: '萬' },
];

export function formatNum(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  if (abs < 100000) {
    return `${sign}${Math.floor(abs).toLocaleString('en-US')}`;
  }
  for (const unit of BIG_UNITS) {
    if (abs >= unit.threshold) {
      const val = abs / unit.threshold;
      const str = val >= 100 ? val.toFixed(0) : val >= 10 ? val.toFixed(1) : val.toFixed(2);
      return `${sign}${str.replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}${unit.label}`;
    }
  }
  return `${sign}${Math.floor(abs).toLocaleString('en-US')}`;
}

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getWeekKey(): string {
  const d = new Date();
  const jan1 = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - jan1.getTime()) / 86400000 + jan1.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function createInitialGameState(): GameState {
  const starterWeapon = createEquipment('common', 0, 'eq_wood_sword');
  const starterRobe = createEquipment('common', 0, 'eq_linen_robe');
  const now = Date.now();
  return {
    version: '4.0.0',
    name: '青嵐散修',
    realmIndex: 0,
    realmSubLayer: 0,
    cultivationPath: null,
    secondaryPath: null,
    activeCultivationTrack: 'primary',
    secondaryRealmIndex: 0,
    secondarySubLayer: 0,
    secondaryExp: 0,
    exp: 0,
    resources: {
      spiritStones: 680,
      immortalJade: 380,
      vouchers: 168,
      breakthroughPills: 3,
      cultivationPills: 5,
      herbs: 40,
      ores: 15,
      beastFeed: 60,
      beastEggs: 1,
      gachaTickets: 10,
      enhanceStones: 30,
      wheelTokens: 3,
      mythicShards: 0,
      starUpStones: 12,
      skillScrolls: 6,
      beastAdvancePills: 2,
      tribulationPills: 0,
      rankTokens: 2,
      exploreTokens: 5,
      cleanseLiquid: 1,
      silkFragments: 60,
      starSand: 0,
    },
    buildings: {
      spiritArray: 1,
      alchemyRoom: 1,
      forgeRoom: 1,
      spiritField: 1,
      library: 1,
      beastGarden: 1,
      mountainFormation: 1,
    },
    skills: [
      { id: 'sword_basic', level: 1, equipped: true },
      { id: 'body_tiegu', level: 1, equipped: true },
    ],
    inventory: [starterWeapon, starterRobe],
    equipped: {
      weapon: starterWeapon.uid,
      armor: starterRobe.uid,
    },
    beasts: [
      {
        uid: 'beast_init_1',
        defId: 'beast_qingzhu',
        level: 1,
        exp: 0,
        evolvedTier: 0,
        deployed: true,
      },
    ],
    towerFloor: 1,
    heartTowerFloor: 0,
    heartTowerClaimedFloors: [],
    activeRotationPreset: 'burst',
    rotationPresets: buildDefaultRotationPresets({
      realmIndex: 0,
      cultivationPath: null,
      secondaryPath: null,
      treasures: [],
    }),
    tribulationStage: 1,
    worldBossDamageToday: 0,
    worldBossRemainingHp: 250000,
    worldBossMaxHp: 250000,
    totalRecharged: 0,
    vipClaimedLevels: [],
    purchasedPacks: {},
    monthlyCardActive: false,
    lifetimeCardActive: false,
    battlePassActive: false,
    battlePassClaimed: [],
    firstChargeUsed: {},
    doubleDirectUsed: {},
    signInDay: 0,
    lastSignInDate: '',
    sevenDayClaimed: [],
    gachaState: {
      swordTomb: { pulls: 0, pity: 50, claimedMilestones: [] },
      divineBeasts: { pulls: 0, pity: 50, claimedMilestones: [] },
      warGodHall: { pulls: 0, pity: 50, claimedMilestones: [] },
      demonAbyss: { pulls: 0, pity: 50, claimedMilestones: [] },
      buddhaLotus: { pulls: 0, pity: 50, claimedMilestones: [] },
      starPalace: { pulls: 0, pity: 50, claimedMilestones: [] },
      redThread: { pulls: 0, pity: 50, claimedMilestones: [] },
    },
    unlockedAuras: [],
    gachaGifts: {},
    unlockedLimitedCostumes: [],
    daoFoundationBonus: 0,
    thunderBodyStacks: 0,
    daoFoundations: [],
    firstTribulationFailedRealms: [],
    tribulationCooldownEndAt: 0,
    pillResistanceCount: 0,
    useProtectPill: false,
    selectedProtectPillId: 'pill_humai_1',
    customActivities: DEFAULT_CUSTOM_ACTIVITIES.map((a) => ({ ...a })),
    claimedCustomActivities: {},
    redeemCodes: DEFAULT_REDEEM_CODES.map((c) => ({ ...c })),
    redeemedCodeHistory: {},
    auctionBoughtIds: [],
    activeTitle: '初入凡塵',
    unlockedTitles: ['初入凡塵'],
    growthFundActive: false,
    growthFundClaimed: [],
    wheelLuck: 0,
    wheelSpinsTotal: 0,
    lastWheelIndex: 0,
    dailySpecialBought: {},
    weeklyPackBought: {},
    flashSaleBought: {},
    lastDailyResetKey: getTodayKey(),
    lastWeeklyResetKey: getWeekKey(),
    maxSingleRecharge: 0,
    singleChainClaimed: [],
    rechargeMilestoneClaimed: [],
    demonArrayAttemptsUsed: 0,
    demonArrayBossId: 'demon_ape',
    worldBossBestSingleDamage: 0,
    worldBossMilestonesClaimed: [],
    outerDemonClears: 0,
    achievements: [],
    rankWorshipDate: '',
    rankChallengesUsed: 0,
    rankExtraChallengesBought: 0,
    rankChallengesTotal: 0,
    rankWinsTotal: 0,
    giantSlayerWins: 0,
    rankBestPosition: 101,
    rankOverridePosition: null,
    rankMilestonesClaimed: [],
    rankEventClaimed: [],
    // Pill system v4.0
    pillInventory: {
      pill_juqi: 5,
      pill_wudao_1: 1,
      pill_pojing: 3,
      pill_atk_dan: 1,
      pill_hp_dan: 1,
      pill_def_dan: 1,
      pill_guiyuan_1: 1,
      pill_humai_1: 1,
      pill_dujie_1: 1,
    },
    dailyExpPillsUsed: 0,
    statPillsUsed: {},
    qiBuffUntil: 0,
    qiBuffPct: 0,
    qiBuffName: '',
    selectedBreakthroughPillId: 'pill_pojing',
    // Ancient treasures v4.0
    treasures: [],
    treasurePulls: 0,
    treasurePity: TREASURE_PITY_LIMIT,
    gubaoLevels: {},
    gubaoShards: {},
    // Costumes v4.1
    ownedCostumes: [
      { id: STARTER_COSTUME_IDS.robe, stars: 0 },
      { id: STARTER_COSTUME_IDS.back, stars: 0 },
      { id: STARTER_COSTUME_IDS.aura, stars: 0 },
    ],
    equippedCostumes: { robe: '', back: '', aura: '' },
    eleganceClaimed: [],
    costumeGachaPulls: 0,
    costumeGachaPity: COSTUME_GACHA_PITY_LIMIT,
    // XianYuan (仙緣與道侶雙修)
    xianYuan: createInitialXianYuanState(),
    // Taixu Gacha & Arena (太虛仙閣 & 萬仙論道台)
    taixuGacha: createInitialTaixuGachaState(),
    arena: createInitialArenaState(0, 1200, '青嵐散修', null),
    useBreakthroughPill: true,
    autoCultivateEnabled: true,
    muted: false,
    unlockAllMaps: false,
    unlockAllEvents: false,
    totalTaps: 0,
    lastSavedAt: now,
    createdAt: now,
    gmUnlocked: false,
    gmLogs: [
      {
        id: 'gm_init',
        timestamp: now,
        action: '創世錄入',
        detail: '凡塵問道長線架構已開啟：96 階境界、十階品質、丹藥系統與古寶共鳴全面上線。',
      },
    ],
    statBonus: { atk: 0, hp: 0, def: 0, qiMult: 1 },
  };
}

export function getVipLevel(totalRecharged: number): number {
  let lvl = 0;
  for (const tier of VIP_TIERS) {
    if (totalRecharged >= tier.requiredRecharge) {
      lvl = tier.level;
    } else {
      break;
    }
  }
  return lvl;
}

export function getEquipEffectiveStats(item: EquipmentItem) {
  const lvlMult = 1 + (item.level - 1) * 0.16;
  const starMult = 1 + item.stars * 0.28;
  const total = lvlMult * starMult;
  return {
    atk: Math.round(item.atk * total),
    def: Math.round(item.def * total),
    hp: Math.round(item.hp * total),
    crit: Number((item.crit + item.stars * 0.008).toFixed(3)),
    spd: Math.round(item.spd + (item.level - 1) * 0.5 + item.stars * 3),
    atkPct: Math.round((item.atkPct ?? 0) * (1 + item.stars * 0.18)),
    hpPct: Math.round((item.hpPct ?? 0) * (1 + item.stars * 0.18)),
    defPct: Math.round((item.defPct ?? 0) * (1 + item.stars * 0.18)),
    qiPct: Math.round((item.qiPct ?? 0) * (1 + item.stars * 0.15)),
    critDmgPct: Math.round((item.critDmgPct ?? 0) * (1 + item.stars * 0.12)),
  };
}

export const EQUIP_SLOTS: EquipSlot[] = ['weapon', 'armor', 'ring', 'talisman', 'treasure'];

export interface EquipScoreWeights {
  atk: number;
  def: number;
  hp: number;
  spd: number;
  crit: number;
  atkPct: number;
  hpPct: number;
  defPct: number;
  qiPct: number;
  critDmgPct: number;
}

export const DEFAULT_EQUIP_SCORE_WEIGHTS: EquipScoreWeights = {
  atk: 2.8,
  def: 1.9,
  hp: 0.2,
  spd: 1.4,
  crit: 450,
  atkPct: 18,
  hpPct: 14,
  defPct: 14,
  qiPct: 12,
  critDmgPct: 8,
};

export const PATH_EQUIP_SCORE_WEIGHTS: Record<CultivationPathId, EquipScoreWeights> = {
  sword: { atk: 3.4, def: 1.6, hp: 0.18, spd: 1.5, crit: 600, atkPct: 24, hpPct: 12, defPct: 11, qiPct: 12, critDmgPct: 13 },
  body: { atk: 2.3, def: 2.6, hp: 0.32, spd: 1.2, crit: 380, atkPct: 14, hpPct: 24, defPct: 22, qiPct: 12, critDmgPct: 6 },
  magic: { atk: 2.8, def: 1.9, hp: 0.2, spd: 1.5, crit: 450, atkPct: 19, hpPct: 14, defPct: 14, qiPct: 20, critDmgPct: 9 },
  demon: { atk: 3.3, def: 1.5, hp: 0.2, spd: 1.6, crit: 560, atkPct: 23, hpPct: 13, defPct: 10, qiPct: 12, critDmgPct: 12 },
  buddha: { atk: 2.3, def: 2.5, hp: 0.28, spd: 1.3, crit: 380, atkPct: 14, hpPct: 21, defPct: 23, qiPct: 16, critDmgPct: 7 },
};

export function getEquipScoreWeights(cultivationPath: CultivationPathId | null = null): EquipScoreWeights {
  if (cultivationPath && PATH_EQUIP_SCORE_WEIGHTS[cultivationPath]) {
    return PATH_EQUIP_SCORE_WEIGHTS[cultivationPath];
  }
  return DEFAULT_EQUIP_SCORE_WEIGHTS;
}

export function scoreEquipmentItem(
  item: EquipmentItem,
  cultivationPath: CultivationPathId | null = null
): number {
  const eff = getEquipEffectiveStats(item);
  const w = getEquipScoreWeights(cultivationPath);
  const raw =
    eff.atk * w.atk +
    eff.def * w.def +
    eff.hp * w.hp +
    eff.spd * w.spd +
    eff.crit * w.crit +
    eff.atkPct * w.atkPct +
    eff.hpPct * w.hpPct +
    eff.defPct * w.defPct +
    eff.qiPct * w.qiPct +
    eff.critDmgPct * w.critDmgPct;
  return Number(raw.toFixed(2));
}

export interface AutoEquipChange {
  slot: EquipSlot;
  fromUid?: string;
  toUid: string;
  fromScore: number;
  toScore: number;
}

export interface AutoEquipPlan {
  nextEquipped: Partial<Record<EquipSlot, string>>;
  changedCount: number;
  changes: AutoEquipChange[];
}

export function computeAutoEquipPlan(state: GameState): AutoEquipPlan {
  const nextEquipped: Partial<Record<EquipSlot, string>> = { ...state.equipped };
  const changes: AutoEquipChange[] = [];

  for (const slot of EQUIP_SLOTS) {
    const currentUid = state.equipped[slot];
    const currentItem = currentUid ? state.inventory.find((i) => i.uid === currentUid) : undefined;
    const currentScore = currentItem
      ? scoreEquipmentItem(currentItem, state.cultivationPath)
      : -1;

    let bestItem: EquipmentItem | undefined;
    let bestScore = -1;

    for (const candidate of state.inventory) {
      if (candidate.slot !== slot) continue;
      const candScore = scoreEquipmentItem(candidate, state.cultivationPath);
      if (candScore > bestScore) {
        bestScore = candScore;
        bestItem = candidate;
      }
    }

    if (bestItem && bestScore > currentScore && bestItem.uid !== currentUid) {
      nextEquipped[slot] = bestItem.uid;
      changes.push({
        slot,
        fromUid: currentItem?.uid,
        toUid: bestItem.uid,
        fromScore: currentScore,
        toScore: bestScore,
      });
    }
  }

  return {
    nextEquipped,
    changedCount: changes.length,
    changes,
  };
}

export function getBeastEffectiveStats(beast: OwnedBeast, beastGardenLevel = 1) {
  const def = BEAST_BY_ID[beast.defId];
  if (!def) return { atk: 0, hp: 0, def: 0, atkPct: 0, hpPct: 0, defPct: 0, qiPct: 0 };
  const lvlMult = 1 + (beast.level - 1) * 0.18;
  const evolveMult = 1 + beast.evolvedTier * 0.55;
  const gardenMult = 1 + Math.max(0, beastGardenLevel - 1) * 0.08;
  const mult = lvlMult * evolveMult * gardenMult;
  const pctMult = 1 + beast.evolvedTier * 0.4 + Math.min(2.5, (beast.level - 1) * 0.04);
  return {
    atk: Math.round(def.baseAtk * mult),
    hp: Math.round(def.baseHp * mult),
    def: Math.round(def.baseDef * mult),
    atkPct: Math.round((def.passiveAtkPct ?? 0) * pctMult),
    hpPct: Math.round((def.passiveHpPct ?? 0) * pctMult),
    defPct: Math.round((def.passiveDefPct ?? 0) * pctMult),
    qiPct: Math.round((def.passiveQiPct ?? 0) * pctMult),
  };
}

/**
 * Long-term Xianxia formula:
 * Total = (Realm Base + Fixed Pill/Equip/Beast stats) × (1 + Equip% + Skill% + Treasure% + SetResonance% + Title% + Beast% + Building%)
 */
export function deriveStats(state: GameState, nowMs = Date.now()): DerivedStats {
  const stage = REALM_STAGES[Math.min(state.realmIndex, MAX_REALM_INDEX)];
  const agg = aggregateStats(state, nowMs);
  const { atk, maxHp, def, spd, crit, critDmg, qiPerSec, secondaryQiPerSec, combatPower } = agg.final;
  const vipLevel = agg.extra.vipLevel;
  const dropBonusPct = agg.pctMult.dropPct;
  const activeQiBuffPct = agg.pctMult.activeQiBuffPct;

  const stonesMult = state.lifetimeCardActive ? 2 : 1;
  const stonesPerSec = Math.round(
    (2 + state.realmIndex * 3 + (state.buildings.library ?? 1) * 3) * stonesMult
  );
  const herbsPerMin = Math.round(3 + (state.buildings.spiritField ?? 1) * 5);
  const oresPerMin = Math.round(1 + (state.buildings.forgeRoom ?? 1) * 2);

  // Breakthrough pill bonus
  const selectedPillId = state.selectedBreakthroughPillId || 'pill_pojing';
  const pillDef = PILL_BY_ID[selectedPillId];
  const pillCount =
    selectedPillId === 'pill_pojing'
      ? Math.max(state.resources.breakthroughPills ?? 0, state.pillInventory?.pill_pojing ?? 0)
      : state.pillInventory?.[selectedPillId] ?? 0;
  const pillBonus = state.useBreakthroughPill && pillCount > 0 ? pillDef?.breakthroughBonus ?? 0.25 : 0;
  const alchemyBonus = Math.max(0, (state.buildings.alchemyRoom ?? 1) - 1) * 0.012;
  const breakthroughRate = Math.min(
    0.99,
    Number((stage.baseSuccessRate + pillBonus + alchemyBonus + agg.extra.xianYuanBreakthroughBonus).toFixed(2))
  );

  return {
    maxHp,
    maxMp: 100 + state.realmIndex * 10,
    atk,
    def,
    spd,
    crit,
    critDmg,
    qiPerSec,
    secondaryQiPerSec,
    stonesPerSec,
    herbsPerMin,
    oresPerMin,
    combatPower,
    vipLevel,
    breakthroughRate,
    dropBonusPct: Math.round(dropBonusPct),
    dailyExpPillCap: getDailyExpPillCap(state.realmIndex, vipLevel),
    statPillCap: getStatPillCap(state.realmIndex),
    activeQiBuffPct,
    eleganceScore: agg.extra.eleganceScore,
    pathReflectPct: agg.extra.pathReflectPct,
    pathLifestealPct: agg.extra.pathLifestealPct,
    pathTurnShieldPct: agg.extra.pathTurnShieldPct,
    pathTurnHealPct: agg.extra.pathTurnHealPct,
    pathTurnMpBonus: agg.extra.pathTurnMpBonus,
    companionLifestealPct: agg.extra.companionLifestealPct,
    xianYuanBreakthroughBonus: agg.extra.xianYuanBreakthroughBonus,
    pctBreakdown: {
      atkPct: Math.round(agg.pctMult.atkPct),
      hpPct: Math.round(agg.pctMult.hpPct),
      defPct: Math.round(agg.pctMult.defPct),
      qiPct: Math.round(agg.pctMult.qiPct),
      critDmgPct: Math.round(agg.pctMult.critDmgPct),
      treasureAtkPct: agg.extra.treasureAtkPct,
      treasureHpPct: agg.extra.treasureHpPct,
      treasureQiPct: agg.extra.treasureQiPct,
      costumeAtkPct: agg.extra.costumeAtkPct,
      costumeHpPct: agg.extra.costumeHpPct,
      costumeDefPct: agg.extra.costumeDefPct,
      costumeQiPct: agg.extra.costumeQiPct,
      costumeCritDmgPct: agg.extra.costumeCritDmgPct,
      eleganceAllPct: agg.extra.eleganceAllPct,
      xianYuanQiPct: agg.extra.xianYuanQiPct,
      companionDualQiPct: agg.extra.companionDualQiPct,
    },
  };
}

export function getBuildingUpgradeCost(
  buildingId: GameState['buildings'] extends Record<infer K, number> ? K : never,
  level: number
): number {
  const def = BUILDINGS_DATA.find((b) => b.id === buildingId);
  if (!def) return 999999;
  return Math.round(def.baseCostStones * Math.pow(def.costMultiplier, Math.max(0, level - 1)));
}

export function calculateOfflineRewards(
  state: GameState,
  nowMs: number,
  maxSeconds?: number
): {
  track: 'primary' | 'secondary';
  seconds: number;
  rawElapsedSec: number;
  maxSeconds: number;
  capped: boolean;
  exp: number;
  stones: number;
  herbs: number;
  ores: number;
} {
  const isSecondaryTrack =
    state.activeCultivationTrack === 'secondary' &&
    state.realmIndex >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
    Boolean(state.cultivationPath) &&
    Boolean(state.secondaryPath) &&
    state.secondaryPath !== state.cultivationPath;
  const track: 'primary' | 'secondary' = isSecondaryTrack ? 'secondary' : 'primary';
  const effectiveCap =
    typeof maxSeconds === 'number' && Number.isFinite(maxSeconds) && maxSeconds > 0
      ? Math.round(maxSeconds)
      : getOfflineCapSeconds(state);
  const lastTime =
    typeof state.lastSavedAt === 'number' && Number.isFinite(state.lastSavedAt)
      ? state.lastSavedAt
      : nowMs;
  // 防設備時鐘回撥：嚴格確保離線時間差 >= 0
  const rawElapsedSec = Math.max(0, Math.floor((nowMs - lastTime) / 1000));
  const elapsedSec = Math.min(effectiveCap, rawElapsedSec);
  const capped = rawElapsedSec > effectiveCap;
  if (elapsedSec < 30) {
    return {
      track,
      seconds: elapsedSec,
      rawElapsedSec,
      maxSeconds: effectiveCap,
      capped: false,
      exp: 0,
      stones: 0,
      herbs: 0,
      ores: 0,
    };
  }
  const stats = deriveStats(state, nowMs);
  const effectiveQiPerSec = isSecondaryTrack ? stats.secondaryQiPerSec : stats.qiPerSec;
  const efficiency = state.monthlyCardActive || state.lifetimeCardActive ? 0.85 : 0.65;
  return {
    track,
    seconds: elapsedSec,
    rawElapsedSec,
    maxSeconds: effectiveCap,
    capped,
    exp: Math.round(effectiveQiPerSec * elapsedSec * efficiency),
    stones: Math.round(stats.stonesPerSec * elapsedSec * efficiency * 0.5),
    herbs: Math.round((stats.herbsPerMin / 60) * elapsedSec * efficiency),
    ores: Math.round((stats.oresPerMin / 60) * elapsedSec * efficiency),
  };
}

export function resolveBreakthrough(
  state: GameState,
  randomRoll = Math.random()
): {
  success: boolean;
  newRealmIndex: number;
  newExp: number;
  usedPill: boolean;
  usedPillId: string;
  rate: number;
  message: string;
} {
  const stage = REALM_STAGES[Math.min(state.realmIndex, MAX_REALM_INDEX)];
  if (state.realmIndex >= MAX_REALM_INDEX) {
    return {
      success: false,
      newRealmIndex: state.realmIndex,
      newExp: state.exp,
      usedPill: false,
      usedPillId: '',
      rate: 0,
      message: '已臻大道永恆圓滿之境，超脫萬古輪迴！',
    };
  }
  if (state.exp < stage.expRequired) {
    return {
      success: false,
      newRealmIndex: state.realmIndex,
      newExp: state.exp,
      usedPill: false,
      usedPillId: '',
      rate: deriveStats(state).breakthroughRate,
      message: '修為尚未圓滿，請再積聚靈氣或服用修為丹。',
    };
  }

  const stats = deriveStats(state);
  const pillId = state.selectedBreakthroughPillId || 'pill_pojing';
  const pillDef = PILL_BY_ID[pillId];
  const pillCount =
    pillId === 'pill_pojing'
      ? Math.max(state.resources.breakthroughPills ?? 0, state.pillInventory?.pill_pojing ?? 0)
      : state.pillInventory?.[pillId] ?? 0;
  const usedPill = state.useBreakthroughPill && pillCount > 0;
  const success = randomRoll <= stats.breakthroughRate;

  if (success) {
    const next = REALM_STAGES[state.realmIndex + 1];
    const nextName = getRealmDisplayName(next.majorName, next.fullName, state.cultivationPath);
    return {
      success: true,
      newRealmIndex: state.realmIndex + 1,
      newExp: Math.max(0, state.exp - stage.expRequired),
      usedPill,
      usedPillId: usedPill ? pillId : '',
      rate: stats.breakthroughRate,
      message: `天雷淬體，紫氣東來！成功晉升「${nextName}」！`,
    };
  }

  const baseLoss = 0.24;
  const lossReduce = usedPill ? pillDef?.failLossReduce ?? 0.5 : 0;
  const retainRatio = 1 - baseLoss * (1 - lossReduce);

  return {
    success: false,
    newRealmIndex: state.realmIndex,
    newExp: Math.round(stage.expRequired * retainRatio),
    usedPill,
    usedPillId: usedPill ? pillId : '',
    rate: stats.breakthroughRate,
    message: usedPill
      ? `破境受阻，幸有【${pillDef?.name ?? '破境丹'}】護持道基，修為僅損耗 ${Math.round((1 - retainRatio) * 100)}%。`
      : '心魔擾動，破境受阻，幸而根基未損。',
  };
}

export interface GachaOutcome {
  name: string;
  rarity: Rarity;
  type: GachaRewardType;
  typeLabel: string;
  isUp?: boolean;
  equip?: EquipmentItem;
  skillId?: string;
  beastDefId?: string;
  titleName?: string;
  auraId?: string;
  giftId?: string;
  costumeId?: string;
  stones?: number;
  pills?: number;
}

export function performGachaPulls(
  bannerId: GachaBannerId,
  count: number,
  currentPity: number,
  realmIndex: number,
  rng = Math.random
): { results: GachaOutcome[]; nextPity: number } {
  const results: GachaOutcome[] = [];
  const banner = GACHA_BANNERS.find((b) => b.id === bannerId);
  let pity = currentPity;

  for (let i = 0; i < count; i++) {
    pity -= 1;
    const roll = rng();
    const forceMythic = pity <= 0;

    if (forceMythic || roll < 0.035) {
      pity = banner?.pityLimit ?? 50;
      if (bannerId === 'swordTomb') {
        const upPick = rng();
        if (upPick < 0.42) {
          const eq = createEquipment('mythic', realmIndex, 'eq_qinglian_sword');
          results.push({ name: eq.name, rarity: 'mythic', type: 'equip', typeLabel: '神品兵刃', isUp: true, equip: eq });
        } else if (upPick < 0.74) {
          results.push({ name: '青蓮劍訣', rarity: 'mythic', type: 'skill', typeLabel: '神品功法', isUp: true, skillId: 'sword_qinglian' });
        } else {
          results.push({ name: '太初鴻蒙經', rarity: 'mythic', type: 'skill', typeLabel: '上古傳承', isUp: true, skillId: 'ancient_taichu' });
        }
      } else if (bannerId === 'divineBeasts') {
        const upIds = ['beast_azure_dragon', 'beast_jinwu', 'beast_xuanwu'];
        const chosenId = upIds[Math.floor(rng() * upIds.length)];
        const bDef = BEAST_BY_ID[chosenId];
        results.push({
          name: bDef.name,
          rarity: 'mythic',
          type: 'beast',
          typeLabel: '洪荒神獸',
          isUp: true,
          beastDefId: chosenId,
        });
      } else if (banner && banner.upItems.length > 0) {
        const up = banner.upItems[Math.floor(rng() * banner.upItems.length)];
        if (up.type === 'equip') {
          const eq = createEquipment('mythic', realmIndex, up.id);
          results.push({
            name: eq.name,
            rarity: up.rarity,
            type: 'equip',
            typeLabel: up.typeLabel ?? '神品神兵',
            isUp: true,
            equip: eq,
          });
        } else if (up.type === 'skill') {
          results.push({
            name: up.name,
            rarity: up.rarity,
            type: 'skill',
            typeLabel: up.typeLabel ?? '神品功法',
            isUp: true,
            skillId: up.id,
          });
        } else if (up.type === 'spiritBeast' || up.type === 'beast') {
          results.push({
            name: up.name,
            rarity: up.rarity,
            type: up.type,
            typeLabel: up.typeLabel ?? '神品靈獸',
            isUp: true,
            beastDefId: up.id,
          });
        } else if (up.type === 'title') {
          results.push({
            name: up.name,
            rarity: up.rarity,
            type: 'title',
            typeLabel: up.typeLabel ?? '限定稱號',
            isUp: true,
            titleName: up.name,
          });
        } else if (up.type === 'aura') {
          results.push({
            name: up.name,
            rarity: up.rarity,
            type: 'aura',
            typeLabel: up.typeLabel ?? '限定異象',
            isUp: true,
            auraId: up.id,
          });
        } else if (up.type === 'costume') {
          results.push({
            name: up.name,
            rarity: up.rarity,
            type: 'costume',
            typeLabel: up.typeLabel ?? '限定時裝',
            isUp: true,
            costumeId: up.id,
          });
        } else if (up.type === 'gift') {
          results.push({
            name: up.name,
            rarity: up.rarity,
            type: 'gift',
            typeLabel: up.typeLabel ?? '仙緣信物',
            isUp: true,
            giftId: up.id,
          });
        }
      }
      continue;
    }

    if (roll < 0.14) {
      if (bannerId === 'divineBeasts') {
        const pool = BEASTS_DATA.filter((b) => b.rarity === 'immortal' || b.rarity === 'legendary');
        const b = pool[Math.floor(rng() * pool.length)];
        results.push({ name: b.name, rarity: b.rarity, type: 'beast', typeLabel: '珍稀靈獸', beastDefId: b.id });
      } else {
        const pool = SKILLS_DATA.filter((s) => s.rarity === 'immortal' || s.rarity === 'legendary');
        if (rng() < 0.5 && pool.length > 0) {
          const sk = pool[Math.floor(rng() * pool.length)];
          results.push({ name: sk.name, rarity: sk.rarity, type: 'skill', typeLabel: '功法秘籍', skillId: sk.id });
        } else {
          const eq = createEquipment('immortal', realmIndex);
          results.push({ name: eq.name, rarity: eq.rarity, type: 'equip', typeLabel: '仙品法寶', equip: eq });
        }
      }
      continue;
    }

    if (roll < 0.45) {
      const rarity: Rarity = rng() < 0.4 ? 'epic' : 'rare';
      const eq = createEquipment(rarity, realmIndex);
      results.push({ name: eq.name, rarity, type: 'equip', typeLabel: '法寶', equip: eq });
      continue;
    }

    if (roll < 0.72) {
      const pills = 1 + Math.floor(rng() * 3);
      results.push({
        name: `護脈破境丹 ×${pills}`,
        rarity: 'uncommon',
        type: 'resource',
        typeLabel: '丹藥',
        pills,
      });
    } else {
      const stones = 800 + Math.floor(rng() * 1400);
      results.push({
        name: `靈石 ×${formatNum(stones)}`,
        rarity: 'common',
        type: 'resource',
        typeLabel: '靈石',
        stones,
      });
    }
  }

  return { results, nextPity: pity };
}

export function getEnhanceCost(item: EquipmentItem) {
  return {
    stones: Math.round(
      80 * item.level * (1 + Math.max(0, RARITY_ORDER.indexOf(item.rarity)) * 0.45)
    ),
    enhanceStones: Math.max(1, Math.floor(item.level / 2) + 1),
  };
}

export function getDecomposeValue(item: EquipmentItem): number {
  const meta = RARITY_META[item.rarity] ?? RARITY_META.common;
  return Math.round(meta.sellStones * (1 + (item.level - 1) * 0.4 + item.stars * 0.8));
}

export function calculateDamage(
  atk: number,
  def: number,
  mult: number,
  critChance: number,
  armorBroken: boolean,
  rng = Math.random,
  critDmgMult = 1.65
): { damage: number; isCrit: boolean } {
  const effectiveDef = armorBroken ? def * 0.6 : def;
  const mitigation = Math.max(0.2, 100 / (100 + effectiveDef * 0.55));
  const variance = 0.92 + rng() * 0.16;
  const isCrit = rng() < critChance;
  const raw = Math.max(atk * 0.28, atk * mult * mitigation * variance);
  return {
    damage: Math.max(1, Math.round(raw * (isCrit ? critDmgMult : 1))),
    isCrit,
  };
}

export interface WheelSpinResult {
  slotIndex: number;
  slotId: string;
  label: string;
  shortLabel: string;
  rarity: Rarity;
  isGrand: boolean;
  wasLuckyGuaranteed: boolean;
}

export function spinLuckyWheel(
  count: number,
  currentLuck: number,
  rng = Math.random
): { results: WheelSpinResult[]; nextLuck: number } {
  const results: WheelSpinResult[] = [];
  let luck = Math.max(0, Math.min(100, currentLuck));
  const totalWeight = WHEEL_SLOTS.reduce((sum, s) => sum + s.weight, 0);

  for (let i = 0; i < count; i++) {
    if (luck >= 100) {
      const grandIdx = 0;
      const slot = WHEEL_SLOTS[grandIdx];
      luck = 0;
      results.push({
        slotIndex: grandIdx,
        slotId: slot.id,
        label: slot.label,
        shortLabel: slot.shortLabel,
        rarity: slot.rarity,
        isGrand: true,
        wasLuckyGuaranteed: true,
      });
      continue;
    }

    let pick = rng() * totalWeight;
    let chosenIdx = WHEEL_SLOTS.length - 1;
    for (let j = 0; j < WHEEL_SLOTS.length; j++) {
      pick -= WHEEL_SLOTS[j].weight;
      if (pick <= 0) {
        chosenIdx = j;
        break;
      }
    }
    const slot = WHEEL_SLOTS[chosenIdx];
    if (slot.id === 'w_grand_mythic') {
      luck = 0;
    } else {
      luck = Math.min(100, luck + 10);
    }
    results.push({
      slotIndex: chosenIdx,
      slotId: slot.id,
      label: slot.label,
      shortLabel: slot.shortLabel,
      rarity: slot.rarity,
      isGrand: Boolean(slot.isGrand),
      wasLuckyGuaranteed: false,
    });
  }

  return { results, nextLuck: luck };
}
