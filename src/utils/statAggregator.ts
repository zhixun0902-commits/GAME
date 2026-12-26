import { GameState, OwnedBeast, EquipmentItem } from '../types/game';
import {
  getSecondaryQiPerSec,
  getSubLayerBaseStats,
  getSubLayerCountForRealm,
  MAX_REALM_INDEX,
  REALM_STAGES,
} from '../data/realms';
import { BEAST_BY_ID } from '../data/beasts';
import { SKILL_BY_ID } from '../data/skills';
import { getTreasureBonuses } from '../data/ancientTreasures';
import { getGuBaoTotalBonuses } from '../data/gubao';
import { getTitleStackedBonus } from '../data/titles';
import { getCostumeBonuses } from '../data/costumes';
import {
  getCombinedPathBonuses,
  SECONDARY_PATH_UNLOCK_REALM_INDEX,
  SECONDARY_REALM_STAT_RATIO,
} from '../data/paths';
import { getXianYuanTotalBonuses } from '../data/xianYuan';
import { VIP_TIERS, LIMITED_GACHA_AURAS, LIMITED_GACHA_COSTUMES, LIMITED_GACHA_GIFTS } from '../data/shop';
import { getSkillComboBonusMultiplier } from './skillEngine';

export interface StatAdditiveBucket {
  atk: number;
  hp: number;
  def: number;
  spd: number;
  crit: number; // 小數 0..1
  critDmgPct: number; // 暴傷加成 %（基礎 65 代表 165%）
}

export interface StatMultiplierBucket {
  atkPct: number;
  hpPct: number;
  defPct: number;
  qiPct: number;
  dropPct: number;
  critDmgPct: number;
  qiMult: number; // 乘算係數，預設 1
  activeQiBuffPct: number;
  skillComboMultiplier: number; // 神通 3 格連招綜合期望倍率，預設 1
  combatPowerMultPct: number;
  offlineCapHoursBonus: number;
}

export interface StatSourceSlice {
  atkPct: number;
  hpPct: number;
  defPct: number;
  qiPct: number;
  critPct: number;
  critDmgPct: number;
}

export interface AggregatedStats {
  baseAdd: StatAdditiveBucket;
  pctMult: StatMultiplierBucket;
  sources: {
    daoFoundation: StatSourceSlice;
    thunderBody: StatSourceSlice;
    path: StatSourceSlice;
    secondaryRealm: {
      realmIndex: number;
      subLayer: number;
      baseAtk: number;
      baseHp: number;
      baseDef: number;
      baseSpd: number;
    };
    gubaoAndTreasures: StatSourceSlice & {
      baseAtk: number;
      baseHp: number;
      baseDef: number;
      dropPct: number;
      combatPowerMultPct: number;
      offlineCapHoursBonus: number;
    };
    skillCombo: {
      multiplier: number;
      synergyLabel: string;
      gubaoResonancePct: number;
      crossPathCount: number;
    };
    beasts: StatSourceSlice & { baseAtk: number; baseHp: number; baseDef: number };
    costumes: StatSourceSlice & { eleganceScore: number; eleganceAllPct: number };
    titles: StatSourceSlice;
    xianYuan: StatSourceSlice & {
      companionDualQiPct: number;
      lifestealPct: number;
      breakthroughBonus: number;
    };
    buildings: StatSourceSlice;
    equipment: StatSourceSlice & {
      baseAtk: number;
      baseHp: number;
      baseDef: number;
      baseSpd: number;
      baseCrit: number;
    };
    skills: StatSourceSlice;
    gacha: StatSourceSlice;
    vipAndCards: { qiPct: number; dropPct: number; vipLevel: number };
  };
  final: {
    atk: number;
    maxHp: number;
    def: number;
    spd: number;
    crit: number;
    critDmg: number;
    qiPerSec: number;
    secondaryQiPerSec: number;
    combatPower: number;
  };
  extra: {
    vipLevel: number;
    treasureAtkPct: number;
    treasureHpPct: number;
    treasureQiPct: number;
    costumeAtkPct: number;
    costumeHpPct: number;
    costumeDefPct: number;
    costumeQiPct: number;
    costumeCritDmgPct: number;
    eleganceScore: number;
    eleganceAllPct: number;
    xianYuanQiPct: number;
    companionDualQiPct: number;
    companionLifestealPct: number;
    xianYuanBreakthroughBonus: number;
    pathReflectPct: number;
    pathLifestealPct: number;
    pathTurnShieldPct: number;
    pathTurnHealPct: number;
    pathTurnMpBonus: number;
  };
}

export const DEFAULT_OFFLINE_CAP_HOURS = 12;
export const MAX_OFFLINE_CAP_HOURS = 24;

function zeroSlice(): StatSourceSlice {
  return { atkPct: 0, hpPct: 0, defPct: 0, qiPct: 0, critPct: 0, critDmgPct: 0 };
}

function safeNum(val: unknown, fallback = 0): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function calcVipLevel(totalRecharged: number): number {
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

function calcEquipEffective(item: EquipmentItem) {
  const lvlMult = 1 + ((item.level ?? 1) - 1) * 0.16;
  const starMult = 1 + (item.stars ?? 0) * 0.28;
  const total = lvlMult * starMult;
  return {
    atk: Math.round((item.atk ?? 0) * total),
    def: Math.round((item.def ?? 0) * total),
    hp: Math.round((item.hp ?? 0) * total),
    crit: Number(((item.crit ?? 0) + (item.stars ?? 0) * 0.008).toFixed(3)),
    spd: Math.round((item.spd ?? 0) + ((item.level ?? 1) - 1) * 0.5 + (item.stars ?? 0) * 3),
    atkPct: Math.round((item.atkPct ?? 0) * (1 + (item.stars ?? 0) * 0.18)),
    hpPct: Math.round((item.hpPct ?? 0) * (1 + (item.stars ?? 0) * 0.18)),
    defPct: Math.round((item.defPct ?? 0) * (1 + (item.stars ?? 0) * 0.18)),
    qiPct: Math.round((item.qiPct ?? 0) * (1 + (item.stars ?? 0) * 0.15)),
    critDmgPct: Math.round((item.critDmgPct ?? 0) * (1 + (item.stars ?? 0) * 0.12)),
  };
}

function calcBeastEffective(beast: OwnedBeast, beastGardenLevel = 1) {
  const def = BEAST_BY_ID[beast.defId];
  if (!def) return { atk: 0, hp: 0, def: 0, atkPct: 0, hpPct: 0, defPct: 0, qiPct: 0 };
  const lvlMult = 1 + Math.max(0, (beast.level ?? 1) - 1) * 0.18;
  const evolveMult = 1 + Math.max(0, beast.evolvedTier ?? 0) * 0.55;
  const gardenMult = 1 + Math.max(0, beastGardenLevel - 1) * 0.08;
  const mult = lvlMult * evolveMult * gardenMult;
  const pctMult =
    1 + Math.max(0, beast.evolvedTier ?? 0) * 0.4 + Math.min(2.5, Math.max(0, (beast.level ?? 1) - 1) * 0.04);
  return {
    atk: Math.round((def.baseAtk ?? 0) * mult),
    hp: Math.round((def.baseHp ?? 0) * mult),
    def: Math.round((def.baseDef ?? 0) * mult),
    atkPct: Math.round((def.passiveAtkPct ?? 0) * pctMult),
    hpPct: Math.round((def.passiveHpPct ?? 0) * pctMult),
    defPct: Math.round((def.passiveDefPct ?? 0) * pctMult),
    qiPct: Math.round((def.passiveQiPct ?? 0) * pctMult),
  };
}

/**
 * 統一加成總管（純函式）：
 * 彙整「道基、雷體、流派、古寶與套裝共鳴、神通連招、靈獸、時裝、稱號」與既有系統加成，
 * 明確區分「基礎加算區（baseAdd）」與「百分比乘算區（pctMult）」。
 * 所有選用欄位缺失時皆安全預設為 0 / 1，不拋錯。
 */
export function aggregateStats(
  rawState: Partial<GameState> | null | undefined,
  nowMs = Date.now()
): AggregatedStats {
  const state = (rawState ?? {}) as Partial<GameState>;
  const safeRealm = Math.max(0, Math.min(MAX_REALM_INDEX, Math.floor(safeNum(state.realmIndex, 0))));
  const stage = REALM_STAGES[safeRealm] ?? REALM_STAGES[0];
  const vipLevel = calcVipLevel(safeNum(state.totalRecharged, 0));
  const vipTier = VIP_TIERS[vipLevel] ?? VIP_TIERS[0];

  // === 1. 基礎加算區（Base Additive，含境內重數微幅成長） ===
  const safeSubLayer = Math.max(
    0,
    Math.min(getSubLayerCountForRealm(safeRealm) - 1, Math.floor(safeNum(state.realmSubLayer, 0)))
  );
  const subLayerBase = getSubLayerBaseStats(safeRealm, safeSubLayer);
  const baseAdd: StatAdditiveBucket = {
    atk: subLayerBase.atk + safeNum(state.statBonus?.atk, 0),
    hp: subLayerBase.hp + safeNum(state.statBonus?.hp, 0),
    def: subLayerBase.def + safeNum(state.statBonus?.def, 0),
    spd: subLayerBase.spd,
    crit: subLayerBase.crit,
    critDmgPct: 65,
  };

  // === 2. 各來源拆解 ===
  const buildings = zeroSlice();
  buildings.atkPct = Math.max(0, safeNum(state.buildings?.forgeRoom, 1) - 1) * 8;
  buildings.hpPct = Math.max(0, safeNum(state.buildings?.mountainFormation, 1) - 1) * 9;
  buildings.defPct = Math.max(0, safeNum(state.buildings?.mountainFormation, 1) - 1) * 9;
  buildings.qiPct = Math.max(0, safeNum(state.buildings?.spiritArray, 1) - 1) * 20;

  const vipAndCards = {
    vipLevel,
    qiPct:
      vipTier.qiBonusPct +
      (state.monthlyCardActive ? 25 : 0) +
      (state.lifetimeCardActive ? 50 : 0),
    dropPct: vipTier.dropBonusPct,
  };

  // 裝備
  const equipment = {
    ...zeroSlice(),
    baseAtk: 0,
    baseHp: 0,
    baseDef: 0,
    baseSpd: 0,
    baseCrit: 0,
  };
  const inventory = Array.isArray(state.inventory) ? state.inventory : [];
  Object.values(state.equipped ?? {}).forEach((uid) => {
    if (!uid) return;
    const item = inventory.find((i) => i.uid === uid);
    if (!item) return;
    const s = calcEquipEffective(item);
    equipment.baseAtk += s.atk;
    equipment.baseHp += s.hp;
    equipment.baseDef += s.def;
    equipment.baseSpd += s.spd;
    equipment.baseCrit += s.crit;
    equipment.atkPct += s.atkPct;
    equipment.hpPct += s.hpPct;
    equipment.defPct += s.defPct;
    equipment.qiPct += s.qiPct;
    equipment.critDmgPct += s.critDmgPct;
  });

  // 靈獸（上陣 + 蒐集被動）
  const beasts = { ...zeroSlice(), baseAtk: 0, baseHp: 0, baseDef: 0 };
  const beastList = Array.isArray(state.beasts) ? state.beasts : [];
  const deployedBeast = beastList.find((b) => b.deployed);
  if (deployedBeast) {
    const bs = calcBeastEffective(deployedBeast, safeNum(state.buildings?.beastGarden, 1));
    beasts.baseAtk += bs.atk;
    beasts.baseHp += bs.hp;
    beasts.baseDef += bs.def;
    beasts.atkPct += bs.atkPct;
    beasts.hpPct += bs.hpPct;
    beasts.defPct += bs.defPct;
    beasts.qiPct += bs.qiPct;
  }
  const hasSuanni = beastList.some((b) => b.defId === 'beast_suanni' && !b.deployed);
  if (hasSuanni) {
    const suanniDef = BEAST_BY_ID['beast_suanni'];
    if (suanniDef) {
      beasts.atkPct += suanniDef.passiveAtkPct ?? 0;
      beasts.hpPct += suanniDef.passiveHpPct ?? 0;
      beasts.defPct += suanniDef.passiveDefPct ?? 0;
      beasts.qiPct += suanniDef.passiveQiPct ?? 0;
    }
  }

  // 功法（被動 %）
  const skills = zeroSlice();
  (Array.isArray(state.skills) ? state.skills : []).forEach((owned) => {
    const s = SKILL_BY_ID[owned.id];
    if (!s) return;
    const lvlMult = 1 + Math.max(0, (owned.level ?? 1) - 1) * 0.28;
    skills.atkPct += s.passiveAtkPct * lvlMult;
    skills.hpPct += s.passiveHpPct * lvlMult;
    skills.defPct += s.passiveDefPct * lvlMult;
    skills.qiPct += s.passiveQiPct * lvlMult;
  });

  // 古寶與套裝共鳴
  const treasureBonus = getTreasureBonuses(Array.isArray(state.treasures) ? state.treasures : []);
  const gubaoBonus = getGuBaoTotalBonuses({
    gubaoLevels: state.gubaoLevels,
    gubaoShards: state.gubaoShards,
  });
  const gubaoAndTreasures = {
    baseAtk: safeNum(gubaoBonus.baseAtk, 0),
    baseHp: safeNum(gubaoBonus.baseHp, 0),
    baseDef: safeNum(gubaoBonus.baseDef, 0),
    atkPct: safeNum(treasureBonus.atkPct, 0) + safeNum(gubaoBonus.atkPct, 0),
    hpPct: safeNum(treasureBonus.hpPct, 0) + safeNum(gubaoBonus.hpPct, 0),
    defPct: safeNum(treasureBonus.defPct, 0) + safeNum(gubaoBonus.defPct, 0),
    qiPct: safeNum(treasureBonus.qiPct, 0) + safeNum(gubaoBonus.qiPct, 0),
    critPct: safeNum(gubaoBonus.critPct, 0),
    critDmgPct: safeNum(gubaoBonus.critDmgPct, 0),
    dropPct: safeNum(treasureBonus.dropPct, 0),
    combatPowerMultPct: safeNum(gubaoBonus.combatPowerMultPct, 0),
    offlineCapHoursBonus: safeNum(gubaoBonus.offlineCapHoursBonus, 0),
  };

  // 稱號（永久疊加）
  const titleBonus = getTitleStackedBonus(Array.isArray(state.unlockedTitles) ? state.unlockedTitles : []);
  const titles: StatSourceSlice = {
    atkPct: safeNum(titleBonus.atkPct, 0),
    hpPct: safeNum(titleBonus.hpPct, 0),
    defPct: safeNum(titleBonus.defPct, 0),
    qiPct: safeNum(titleBonus.qiPct, 0),
    critPct: 0,
    critDmgPct: safeNum(titleBonus.critDmgPct, 0),
  };

  // 時裝與風雅共鳴（永久疊加）
  const costumeBonus = getCostumeBonuses(Array.isArray(state.ownedCostumes) ? state.ownedCostumes : []);
  const costumes = {
    atkPct: safeNum(costumeBonus.atkPct, 0),
    hpPct: safeNum(costumeBonus.hpPct, 0),
    defPct: safeNum(costumeBonus.defPct, 0),
    qiPct: safeNum(costumeBonus.qiPct, 0),
    critPct: 0,
    critDmgPct: safeNum(costumeBonus.critDmgPct, 0),
    eleganceScore: safeNum(costumeBonus.eleganceScore, 0),
    eleganceAllPct: safeNum(costumeBonus.eleganceAllPct, 0),
  };

  // 流派（劍/體/法/魔/佛）＋化神後輔修（折減且套用雙修上限）
  const effectiveSecondaryPath =
    safeRealm >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
    state.cultivationPath &&
    state.secondaryPath &&
    state.secondaryPath !== state.cultivationPath
      ? state.secondaryPath
      : null;
  const pathBonuses = getCombinedPathBonuses(
    state.cultivationPath ?? null,
    effectiveSecondaryPath
  );
  // 輔修境界基礎屬性（承繼輔修本境 50% 基礎氣血／攻擊／防禦／身法成長，修至同境可達主修一半戰力）
  const safeSecRealm = effectiveSecondaryPath
    ? Math.max(0, Math.min(safeRealm, Math.floor(safeNum(state.secondaryRealmIndex, 0))))
    : 0;
  const safeSecSub = effectiveSecondaryPath
    ? Math.max(
        0,
        Math.min(
          getSubLayerCountForRealm(safeSecRealm) - 1,
          Math.floor(safeNum(state.secondarySubLayer, 0))
        )
      )
    : 0;
  const secSubLayerBase = effectiveSecondaryPath
    ? getSubLayerBaseStats(safeSecRealm, safeSecSub)
    : null;
  const secondaryRealm = secSubLayerBase
    ? {
        realmIndex: safeSecRealm,
        subLayer: safeSecSub,
        baseAtk: Math.round(secSubLayerBase.atk * SECONDARY_REALM_STAT_RATIO),
        baseHp: Math.round(secSubLayerBase.hp * SECONDARY_REALM_STAT_RATIO),
        baseDef: Math.round(secSubLayerBase.def * SECONDARY_REALM_STAT_RATIO),
        baseSpd: Math.round(
          Math.max(0, secSubLayerBase.spd - REALM_STAGES[0].baseStats.spd) *
            SECONDARY_REALM_STAT_RATIO
        ),
      }
    : {
        realmIndex: 0,
        subLayer: 0,
        baseAtk: 0,
        baseHp: 0,
        baseDef: 0,
        baseSpd: 0,
      };
  const path: StatSourceSlice = {
    atkPct: safeNum(pathBonuses.atkPct, 0),
    hpPct: safeNum(pathBonuses.hpPct, 0),
    defPct: safeNum(pathBonuses.defPct, 0),
    qiPct: safeNum(pathBonuses.qiPct, 0),
    critPct: safeNum(pathBonuses.critPct, 0),
    critDmgPct: safeNum(pathBonuses.critDmgPct, 0),
  };

  // 仙緣道侶加成
  const xianYuanBonus = state.xianYuan
    ? getXianYuanTotalBonuses(state as GameState)
    : {
        atkPct: 0,
        hpPct: 0,
        defPct: 0,
        qiPct: 0,
        critPct: 0,
        critDmgPct: 0,
        lifestealPct: 0,
        breakthroughBonus: 0,
        companionDualQiPct: 0,
      };
  const xianYuan = {
    atkPct: safeNum(xianYuanBonus.atkPct, 0),
    hpPct: safeNum(xianYuanBonus.hpPct, 0),
    defPct: safeNum(xianYuanBonus.defPct, 0),
    qiPct: safeNum(xianYuanBonus.qiPct, 0),
    critPct: safeNum(xianYuanBonus.critPct, 0),
    critDmgPct: safeNum(xianYuanBonus.critDmgPct, 0),
    companionDualQiPct: safeNum(xianYuanBonus.companionDualQiPct, 0),
    lifestealPct: safeNum(xianYuanBonus.lifestealPct, 0),
    breakthroughBonus: safeNum(xianYuanBonus.breakthroughBonus, 0),
  };

  // 限定尋仙永久加成（光環 / 信物 / 限定時裝）
  const gacha = zeroSlice();
  for (const auraId of Array.isArray(state.unlockedAuras) ? state.unlockedAuras : []) {
    const aura = LIMITED_GACHA_AURAS[auraId];
    if (!aura) continue;
    gacha.atkPct += aura.atkPct;
    gacha.hpPct += aura.hpPct;
    gacha.defPct += aura.defPct;
    gacha.qiPct += aura.qiPct;
    gacha.critDmgPct += aura.critDmgPct;
  }
  for (const [giftId, qty] of Object.entries(state.gachaGifts ?? {})) {
    if (!qty || qty <= 0) continue;
    const gift = LIMITED_GACHA_GIFTS[giftId];
    if (!gift) continue;
    gacha.atkPct += gift.atkPct * qty;
    gacha.hpPct += gift.hpPct * qty;
    gacha.defPct += gift.defPct * qty;
    gacha.qiPct += gift.qiPct * qty;
  }
  for (const lcId of Array.isArray(state.unlockedLimitedCostumes) ? state.unlockedLimitedCostumes : []) {
    const lc = LIMITED_GACHA_COSTUMES[lcId];
    if (!lc) continue;
    gacha.atkPct += lc.atkPct;
    gacha.hpPct += lc.hpPct;
    gacha.defPct += lc.defPct;
    gacha.qiPct += lc.qiPct;
    gacha.critDmgPct += lc.critDmgPct;
  }

  // 道基加成
  const foundationBonus = Math.max(0, safeNum(state.daoFoundationBonus, 0));
  const daoFoundation: StatSourceSlice = {
    atkPct: foundationBonus,
    hpPct: foundationBonus,
    defPct: foundationBonus,
    qiPct: 0,
    critPct: 0,
    critDmgPct: 0,
  };

  // 雷體層數
  const thunderStacks = Math.max(0, safeNum(state.thunderBodyStacks, 0));
  const perThunderStack = state.cultivationPath === 'body' ? 2.2 : 1.5;
  const thunderBody: StatSourceSlice = {
    atkPct: 0,
    hpPct: thunderStacks * perThunderStack,
    defPct: thunderStacks * perThunderStack,
    qiPct: 0,
    critPct: 0,
    critDmgPct: 0,
  };

  // 神通 3 格連招綜合期望倍率
  const skillCombo = getSkillComboBonusMultiplier(state);

  // 合併基礎加算區
  baseAdd.atk += secondaryRealm.baseAtk + equipment.baseAtk + beasts.baseAtk + gubaoAndTreasures.baseAtk;
  baseAdd.hp += secondaryRealm.baseHp + equipment.baseHp + beasts.baseHp + gubaoAndTreasures.baseHp;
  baseAdd.def += secondaryRealm.baseDef + equipment.baseDef + beasts.baseDef + gubaoAndTreasures.baseDef;
  baseAdd.spd += secondaryRealm.baseSpd + equipment.baseSpd;
  baseAdd.crit +=
    equipment.baseCrit +
    gubaoAndTreasures.critPct +
    path.critPct +
    xianYuan.critPct;

  // === 3. 百分比乘算區（Percentage Multipliers） ===
  const activeQiBuffPct =
    safeNum(state.qiBuffUntil, 0) > nowMs ? Math.max(0, safeNum(state.qiBuffPct, 0)) : 0;

  const pctMult: StatMultiplierBucket = {
    atkPct:
      buildings.atkPct +
      equipment.atkPct +
      beasts.atkPct +
      skills.atkPct +
      gubaoAndTreasures.atkPct +
      titles.atkPct +
      costumes.atkPct +
      path.atkPct +
      xianYuan.atkPct +
      gacha.atkPct +
      daoFoundation.atkPct +
      thunderBody.atkPct,
    hpPct:
      buildings.hpPct +
      equipment.hpPct +
      beasts.hpPct +
      skills.hpPct +
      gubaoAndTreasures.hpPct +
      titles.hpPct +
      costumes.hpPct +
      path.hpPct +
      xianYuan.hpPct +
      gacha.hpPct +
      daoFoundation.hpPct +
      thunderBody.hpPct,
    defPct:
      buildings.defPct +
      equipment.defPct +
      beasts.defPct +
      skills.defPct +
      gubaoAndTreasures.defPct +
      titles.defPct +
      costumes.defPct +
      path.defPct +
      xianYuan.defPct +
      gacha.defPct +
      daoFoundation.defPct +
      thunderBody.defPct,
    qiPct:
      buildings.qiPct +
      vipAndCards.qiPct +
      equipment.qiPct +
      beasts.qiPct +
      skills.qiPct +
      gubaoAndTreasures.qiPct +
      titles.qiPct +
      costumes.qiPct +
      path.qiPct +
      xianYuan.qiPct +
      gacha.qiPct,
    dropPct: vipAndCards.dropPct + gubaoAndTreasures.dropPct,
    critDmgPct:
      equipment.critDmgPct +
      gubaoAndTreasures.critDmgPct +
      titles.critDmgPct +
      costumes.critDmgPct +
      path.critDmgPct +
      xianYuan.critDmgPct +
      gacha.critDmgPct,
    qiMult: safeNum(state.statBonus?.qiMult, 1) > 0 ? safeNum(state.statBonus?.qiMult, 1) : 1,
    activeQiBuffPct,
    skillComboMultiplier: safeNum(skillCombo.multiplier, 1) > 0 ? safeNum(skillCombo.multiplier, 1) : 1,
    combatPowerMultPct: gubaoAndTreasures.combatPowerMultPct,
    offlineCapHoursBonus: gubaoAndTreasures.offlineCapHoursBonus,
  };

  // === 4. 最終數值 ===
  const atk = Math.round(baseAdd.atk * (1 + pctMult.atkPct / 100));
  const maxHp = Math.round(baseAdd.hp * (1 + pctMult.hpPct / 100));
  const def = Math.round(baseAdd.def * (1 + pctMult.defPct / 100));
  const crit = Math.min(0.9, Number(baseAdd.crit.toFixed(3)));
  const totalCritDmgPct = baseAdd.critDmgPct + pctMult.critDmgPct;
  const critDmg = Number((1 + totalCritDmgPct / 100).toFixed(2));
  const totalQiMultiplier =
    (1 + pctMult.qiPct / 100) *
    (1 + pctMult.activeQiBuffPct / 100) *
    pctMult.qiMult;
  const qiPerSec = Math.max(1, Math.round(stage.qiPerSec * totalQiMultiplier));
  const secondaryQiPerSec = getSecondaryQiPerSec(safeSecRealm, totalQiMultiplier);
  const combatPower = Math.round(
    (maxHp * 0.2 + atk * 2.8 + def * 1.9 + baseAdd.spd * 1.4 + crit * 400) *
      (1 + pctMult.combatPowerMultPct / 100)
  );

  return {
    baseAdd: { ...baseAdd, critDmgPct: totalCritDmgPct },
    pctMult,
    sources: {
      daoFoundation,
      thunderBody,
      path,
      secondaryRealm,
      gubaoAndTreasures,
      skillCombo,
      beasts,
      costumes,
      titles,
      xianYuan,
      buildings,
      equipment,
      skills,
      gacha,
      vipAndCards,
    },
    final: {
      atk,
      maxHp,
      def,
      spd: baseAdd.spd,
      crit,
      critDmg,
      qiPerSec,
      secondaryQiPerSec,
      combatPower,
    },
    extra: {
      vipLevel,
      treasureAtkPct: safeNum(treasureBonus.atkPct, 0),
      treasureHpPct: safeNum(treasureBonus.hpPct, 0),
      treasureQiPct: safeNum(treasureBonus.qiPct, 0),
      costumeAtkPct: costumes.atkPct,
      costumeHpPct: costumes.hpPct,
      costumeDefPct: costumes.defPct,
      costumeQiPct: costumes.qiPct,
      costumeCritDmgPct: costumes.critDmgPct,
      eleganceScore: costumes.eleganceScore,
      eleganceAllPct: costumes.eleganceAllPct,
      xianYuanQiPct: xianYuan.qiPct,
      companionDualQiPct: xianYuan.companionDualQiPct,
      companionLifestealPct: xianYuan.lifestealPct,
      xianYuanBreakthroughBonus: xianYuan.breakthroughBonus,
      pathReflectPct: pathBonuses.reflectPct,
      pathLifestealPct: pathBonuses.lifestealPct,
      pathTurnShieldPct: pathBonuses.turnShieldPct,
      pathTurnHealPct: pathBonuses.turnHealPct,
      pathTurnMpBonus: pathBonuses.turnMpBonus,
    },
  };
}

/**
 * 取得離線掛機上限（秒）：預設 12 小時，可透過古寶共鳴延長至最高 24 小時。
 */
export function getOfflineCapSeconds(rawState: Partial<GameState> | null | undefined): number {
  const gubao = getGuBaoTotalBonuses({
    gubaoLevels: rawState?.gubaoLevels,
    gubaoShards: rawState?.gubaoShards,
  });
  const totalHours = Math.min(
    MAX_OFFLINE_CAP_HOURS,
    Math.max(DEFAULT_OFFLINE_CAP_HOURS, DEFAULT_OFFLINE_CAP_HOURS + safeNum(gubao.offlineCapHoursBonus, 0))
  );
  return Math.round(totalHours * 3600);
}

/**
 * 供角色屬性展示面板使用的精簡彙整摘要。
 */
export function getAggregatedPowerSummary(
  rawState: Partial<GameState> | null | undefined,
  nowMs = Date.now()
) {
  const agg = aggregateStats(rawState, nowMs);
  return {
    combatPower: agg.final.combatPower,
    qiPerSec: agg.final.qiPerSec,
    atkPct: Math.round(agg.pctMult.atkPct),
    hpPct: Math.round(agg.pctMult.hpPct),
    defPct: Math.round(agg.pctMult.defPct),
    qiPct: Math.round(agg.pctMult.qiPct),
    skillComboMultiplier: agg.pctMult.skillComboMultiplier,
    skillComboLabel: agg.sources.skillCombo.synergyLabel,
    offlineCapHours: Number((getOfflineCapSeconds(rawState) / 3600).toFixed(1)),
  };
}
