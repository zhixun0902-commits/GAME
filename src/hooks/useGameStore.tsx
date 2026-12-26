import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArenaBattleTranscript,
  BattleFloatEffect,
  BattleState,
  BattleVfxType,
  BuildingDefinition,
  CelebrationState,
  CostumeSlot,
  CultivationPathId,
  CustomActivity,
  DerivedStats,
  EquipmentItem,
  EquipSlot,
  GachaBannerId,
  GameState,
  RankingNpc,
  RedeemCodeEntry,
  RotationPresetId,
  RotationSlotEntry,
  TaixuGachaState,
  TaixuPullResult,
  WorldEnemy,
  WorldEventChoice,
} from '../types/game';
import { BEAST_BY_ID, BEASTS_DATA } from '../data/beasts';
import { BUILDINGS_DATA } from '../data/buildings';
import { createEquipment, RARITY_META } from '../data/equipment';
import {
  formatSubLayerLabel,
  getMaxReachableSubLayer,
  getSubLayerCountForRealm,
  MAX_REALM_INDEX,
  REALM_STAGES,
} from '../data/realms';
import {
  getRealmDisplayName,
  PATH_BY_ID,
  SECONDARY_PATH_SWITCH_COST_STONES,
  SECONDARY_PATH_UNLOCK_REALM_INDEX,
} from '../data/paths';
import {
  ACTIVE_TREASURE_BY_ID,
  buildDefaultRotationPresets,
  buildDefaultRotationSlots,
  getRotationEntryCooldown,
  pickNextRotationSlot,
  ROTATION_PRESET_META,
  ROTATION_SLOT_COUNT,
  sanitizeRotationPresets,
  swapRotationSlots,
} from '../data/rotation';
import { getHeartTowerFirstClearRewards } from '../data/heartTower';
import {
  computeTribulationFailureLoss,
  formatCooldownDuration,
  getTribulationCooldownMs,
} from '../data/tribulation';
import {
  computeScaledPillExpGain,
  getBreakthroughConditions,
  TAP_QI_SEC_MULT,
  TAP_THROTTLE_MS,
} from '../data/pacingConfig';
import {
  DAO_FEAST_MILESTONES,
  DAO_FEAST_OFFERINGS,
  DIVINE_POWER_BY_ID,
  DIVINE_POWER_MAX_LEVEL,
  getDefaultEquippedSkills,
  getDivinePowerUpgradeCost,
  getEffectivePath,
  isDivinePowerUnlocked,
  sanitizeDaoFeastState,
} from '../data/divinePowers';
import {
  AUCTION_ITEMS,
  DAILY_SIGN_IN_REWARDS,
  FLASH_SALE_ITEMS,
  GACHA_BANNERS,
  GROWTH_FUND_COST,
  GROWTH_FUND_TIERS,
  LIMITED_GACHA_AURAS,
  LIMITED_GACHA_COSTUMES,
  LIMITED_GACHA_GIFTS,
  RECHARGE_MILESTONES,
  SINGLE_RECHARGE_CHAIN,
  SPECIAL_TIER_PACKS,
  STAR_SAND_SHOP_ITEMS,
  VIP_TIERS,
  VOUCHER_PACKS,
  WHEEL_SLOTS,
  WHEEL_TOKEN_SINGLE_VOUCHERS,
  WHEEL_TOKEN_TEN_VOUCHERS,
} from '../data/shop';
import { SKILL_BY_ID } from '../data/skills';
import { ZONE_BY_ID } from '../data/world';
import {
  DEMON_ARRAY_DAILY_LIMIT,
  getEnemyNextIntent,
  OUTER_DEMON_ACHIEVEMENTS,
  WORLD_BOSS_MILESTONES,
} from '../data/pve';
import { buildNpcBattleEnemy, GENERATED_RANKING_NPCS } from '../data/leaderboardNpcs';
import {
  RANK_DAILY_FREE_CHALLENGES,
  RANK_EVENT_TASKS,
  RANK_EXTRA_CHALLENGE_COST_VOUCHERS,
  RANK_MILESTONES,
  RANK_WORSHIP_REWARD_STONES,
} from '../data/ranking';
import {
  ALCHEMY_PACKS,
  computeCooldownPillReduction,
  computeProtectPillMitigation,
  getDailyExpPillCap,
  getRealmPillTier,
  getStatPillCap,
  PILL_BY_ID,
  PILL_RESET_LIQUID_COST_VOUCHERS,
  PILLS_DATA,
  TRIBULATION_PILL_BY_ID,
} from '../data/pills';
import {
  ANCIENT_TREASURES_DATA,
  getTreasureBonuses,
  pullTreasureGacha,
  TREASURE_BY_ID,
  TREASURE_GACHA_COST_SINGLE_JADE,
  TREASURE_GACHA_COST_TEN_JADE,
  TREASURE_SHARDS_PER_STAR,
} from '../data/ancientTreasures';
import {
  getGuBaoOwnedStars,
  getGuBaoShardsCount,
  getGuBaoStarCost,
  GUBAO_BY_ID,
  GUBAO_LIST,
  GUBAO_STAR_MAX,
} from '../data/gubao';
import { TITLE_DEFS } from '../data/titles';
import {
  COSTUME_BY_ID,
  COSTUME_DUPLICATE_SHARDS,
  COSTUME_GACHA_PITY_LIMIT,
  COSTUME_GACHA_SINGLE_JADE,
  COSTUME_GACHA_TEN_JADE,
  COSTUME_SHARDS_PER_STAR,
  COSTUME_SLOT_LABELS,
  COSTUME_STAR_MAX,
  COSTUMES_DATA,
  ELEGANCE_MILESTONES,
  getCostumeBonuses,
  performCostumeGachaPulls,
} from '../data/costumes';
import {
  isCompanionPathPreferred,
  isCompanionUnlocked,
  sanitizeXianYuanState,
  XIAN_YUAN_BY_ID,
  XIAN_YUAN_COMPANIONS,
  XIAN_YUAN_GIFTS,
  XIAN_YUAN_TALK_AFFECTION_BASE,
} from '../data/xianYuan';
import {
  performTaixuGachaPulls,
  sanitizeTaixuGachaState,
  TAIXU_COST_SINGLE_STONES,
  TAIXU_COST_SINGLE_TICKET,
  TAIXU_COST_TEN_STONES,
  TAIXU_COST_TEN_TICKET,
  TAIXU_POOL,
} from '../data/gacha';
import {
  advanceArenaTournamentRound,
  ARENA_DAILY_FREE_CHALLENGES,
  ARENA_TOURNAMENT_FIRST_TICKETS,
  ARENA_TOURNAMENT_REPEAT_TICKETS,
  ARENA_TOURNAMENT_TITLE,
  ARENA_TOURNAMENT_WIN_STONES,
  buildPlayerArenaCompetitor,
  createArenaTournamentBracket,
  generateArenaLadder,
  getActivePlayerTournamentMatch,
  getArenaDailyReward,
  sanitizeArenaState,
  simulateArenaBattle,
} from '../data/arena';
import {
  calculateDamage,
  calculateOfflineRewards,
  computeAutoEquipPlan,
  createInitialGameState,
  deriveStats,
  formatNum,
  getBuildingUpgradeCost,
  getDecomposeValue,
  getEnhanceCost,
  getTodayKey,
  getVipLevel,
  getWeekKey,
  performGachaPulls,
  resolveBreakthrough,
  spinLuckyWheel,
} from '../systems/gameLogic';
import { clearSavedGame, loadGameState, saveGameState } from '../systems/storage';
import { soundFx } from '../systems/audio';

function isSecondaryTrackActive(gs: GameState): boolean {
  return (
    gs.activeCultivationTrack === 'secondary' &&
    gs.realmIndex >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
    Boolean(gs.cultivationPath) &&
    Boolean(gs.secondaryPath) &&
    gs.secondaryPath !== gs.cultivationPath
  );
}

interface GameContextValue {
  state: GameState;
  stats: DerivedStats;
  loaded: boolean;
  celebration: CelebrationState | null;
  dismissCelebration: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  battle: BattleState | null;
  closeBattle: () => void;
  battleAction: (
    action: 'attack' | 'skill' | 'beast' | 'artifact' | 'heal' | 'flee' | 'rotationStep' | 'rotationSlot',
    skillId?: string,
    slotIndex?: number
  ) => void;
  // Core cultivation
  tapCultivate: () => number;
  deepSeclusion: () => void;
  toggleCultivationTrack: () => void;
  advanceSubLayer: () => number;
  breakthroughSecondaryRealm: () => number;
  attemptBreakthrough: () => void;
  breakthroughMinorFast: () => number;
  safeMajorBreakthrough: () => void;
  completeTribulationBreakthrough: (outcome: {
    success: boolean;
    tierId: 'mortal' | 'earth' | 'heaven';
    tierName: string;
    bonusPct: number;
    thunderBodyGained: number;
    pillsConsumed: number;
    consumedHealPillIds?: string[];
  }) => void;
  consumeCooldownPill: (pillId: string) => boolean;
  toggleProtectPill: () => void;
  selectProtectPill: (pillId: string) => void;
  equipDivinePower: (slotIndex: 0 | 1 | 2, skillId: string) => void;
  upgradeDivinePower: (skillId: string) => void;
  performDaoFeastOffering: (offeringId: 'small' | 'medium' | 'grand') => boolean;
  claimDaoFeastMilestone: (tier: number) => boolean;
  unlockTranscendentDivinePower: (skillId: string) => boolean;
  showPathChoice: boolean;
  openPathChoice: () => void;
  closePathChoice: () => void;
  chooseCultivationPath: (pathId: CultivationPathId) => void;
  showSecondaryPathChoice: boolean;
  openSecondaryPathChoice: () => void;
  closeSecondaryPathChoice: () => void;
  chooseSecondaryPath: (pathId: CultivationPathId | null) => void;
  showRotationEditor: boolean;
  openRotationEditor: () => void;
  closeRotationEditor: () => void;
  setActiveRotationPreset: (presetId: RotationPresetId) => void;
  setRotationSlot: (presetId: RotationPresetId, slotIndex: number, entry: RotationSlotEntry | null) => void;
  swapRotationSlotOrder: (presetId: RotationPresetId, fromIdx: number, toIdx: number) => void;
  resetRotationPresetRecommended: (presetId: RotationPresetId) => void;
  toggleBreakthroughPill: () => void;
  toggleAutoCultivate: () => void;
  toggleMute: () => void;
  useCultivationPill: () => void;
  // Exploration & combat
  startBattle: (mode: BattleState['mode'], enemy: WorldEnemy, zoneId?: string, towerFloor?: number) => void;
  applyEventChoice: (choice: WorldEventChoice) => { ok: boolean; text: string };
  // Cave & progression
  upgradeBuilding: (buildingId: BuildingDefinition['id']) => void;
  upgradeSkill: (skillId: string) => void;
  toggleEquipSkill: (skillId: string) => void;
  hatchBeastEgg: () => void;
  feedBeast: (uid: string) => void;
  evolveBeast: (uid: string) => void;
  deployBeast: (uid: string) => void;
  // Bag / Equipment
  equipItem: (uid: string) => void;
  unequipSlot: (slot: EquipSlot) => void;
  autoEquipBest: () => number;
  enhanceItem: (uid: string) => void;
  starUpItem: (uid: string) => void;
  decomposeItem: (uid: string) => void;
  decomposeCommonItems: () => void;
  // Economy, Gacha, Events
  buyVoucherPack: (packId: string) => void;
  claimVipPack: (level: number) => void;
  pullGacha: (bannerId: GachaBannerId, count: 1 | 10) => void;
  claimGachaMilestone: (bannerId: GachaBannerId, pullsRequired: number) => void;
  exchangeStarSand: (itemId: string) => void;
  claimDailySignIn: () => void;
  claimSevenDay: (day: number) => void;
  buyAuctionItem: (auctionId: string) => void;
  claimCustomActivity: (activityId: string) => void;
  redeemCode: (rawCode: string) => { ok: boolean; message: string };
  // New v3.1 voucher & event systems
  buyGrowthFund: () => void;
  claimGrowthFundTier: (majorRealmIndex: number) => void;
  buyWheelTokens: (count: 1 | 10) => void;
  spinWheel: (count: 1 | 10) => number | null;
  craftMythicFromShards: () => void;
  buySpecialTierPack: (packId: string) => void;
  buyFlashSaleItem: (flashId: string) => void;
  claimSingleChainTier: (tierId: string) => void;
  claimRechargeMilestone: (milestoneId: string) => void;
  equipTitle: (title: string) => void;
  selectDemonArrayBoss: (bossId: 'demon_ape' | 'demon_dragon') => void;
  claimWorldBossMilestone: (milestoneId: string) => void;
  // Ranking & Arena
  challengeRankingNpc: (npc: RankingNpc, rank: number) => void;
  buyExtraRankChallenge: () => void;
  worshipRankLeader: () => void;
  claimRankMilestone: (rankThreshold: number) => void;
  claimRankEventTask: (taskId: string) => void;
  // Pill & Alchemy system v4.0
  craftPill: (pillId: string, count: number) => void;
  consumePill: (pillId: string) => void;
  useCleanseLiquid: () => void;
  buyCleanseLiquid: () => void;
  selectBreakthroughPill: (pillId: string) => void;
  buyAlchemyPack: (packId: string) => void;
  // Ancient Treasures v4.0
  pullTreasure: (count: 1 | 10, useJade?: boolean) => void;
  starUpTreasure: (treasureId: string) => void;
  starUpGuBao: (gubaoId: string) => void;
  starUpAllGuBao: () => number;
  // Costumes v4.1 (霓裳閣)
  equipCostume: (costumeId: string) => void;
  unequipCostume: (slot: CostumeSlot) => void;
  buyCostumeDirect: (costumeId: string) => void;
  pullCostumeBox: (count: 1 | 10) => void;
  starUpCostume: (costumeId: string) => void;
  claimEleganceMilestone: (score: number) => void;
  // XianYuan (仙緣與道侶雙修)
  talkXianYuan: (companionId: string) => { ok: boolean; dialogue?: string; affectionGain?: number; preferred?: boolean };
  giftXianYuan: (companionId: string, giftId: string) => boolean;
  bondXianYuan: (companionId: string) => boolean;
  dualCultivateXianYuan: (companionId: string) => { ok: boolean; expGain?: number; line?: string };
  setActiveCompanion: (companionId: string | null) => void;
  gmMaxXianYuan: () => void;
  // Taixu XianGe (太虛仙閣)
  pullTaixuGacha: (
    count: 1 | 10,
    currency: 'ticket' | 'stones'
  ) => {
    ok: boolean;
    results?: TaixuPullResult[];
    nextState?: TaixuGachaState;
    convertedNotes?: Record<string, string>;
  };
  // Wanxian Arena (萬仙論道台)
  claimArenaDailyReward: () => void;
  refreshArenaLadder: () => void;
  startNewArenaTournament: () => void;
  launchArenaLadderMatch: (npcId: string) => ArenaBattleTranscript | null;
  commitArenaLadderMatch: (opponentRank: number, won: boolean) => void;
  launchArenaTournamentMatch: () => ArenaBattleTranscript | null;
  commitArenaTournamentMatch: (won: boolean) => void;
  // GM v4.0 & v4.1
  gmGrantAllPills: () => void;
  gmResetPillCap: () => void;
  gmUnlockAllTreasures: () => void;
  gmUnlockAllTitles: () => void;
  gmUnlockAllCostumes: () => void;
  gmGrantSilkFragments: (amount?: number) => void;
  // Save management
  manualSave: () => Promise<void>;
  replaceState: (next: GameState) => Promise<void>;
  resetSave: () => Promise<void>;
  // GM actions
  unlockGm: () => void;
  gmGrantVouchers: (amount: number) => void;
  gmQuickGrant: (kind: 'stones' | 'jade' | 'mythicEquip' | 'materials' | 'tickets' | 'eggs' | 'allSkills' | 'allBeasts') => void;
  gmResetPurchaseLimits: () => void;
  gmCreateRedeemCode: (entry: Omit<RedeemCodeEntry, 'createdAt'>) => void;
  gmDeleteRedeemCode: (code: string) => void;
  gmSaveCustomActivity: (activity: Omit<CustomActivity, 'createdAt'>) => void;
  gmDeleteCustomActivity: (id: string) => void;
  gmUpdateCharacter: (patch: { name?: string; realmIndex?: number; cultivationPath?: CultivationPathId | null; exp?: number; atkBonus?: number; hpBonus?: number; defBonus?: number; qiMult?: number }) => void;
  gmUnlockAll: (kind: 'maps' | 'events') => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GameState>(() => createInitialGameState());
  const [loaded, setLoaded] = useState(false);
  const [celebration, setCelebration] = useState<CelebrationState | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [showPathChoice, setShowPathChoice] = useState(false);
  const [showSecondaryPathChoice, setShowSecondaryPathChoice] = useState(false);
  const [showRotationEditor, setShowRotationEditor] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;
  const toastTimerRef = useRef<number | null>(null);
  const lastTapAtRef = useRef<number>(0);

  const stats = useMemo(() => deriveStats(state), [state]);
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
  }, []);

  const addGmLog = useCallback((prev: GameState, action: string, detail: string): GameState['gmLogs'] => {
    return [
      { id: `gm_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, timestamp: Date.now(), action, detail },
      ...prev.gmLogs,
    ].slice(0, 60);
  }, []);

  // Load IndexedDB save & calculate offline rewards once
  useEffect(() => {
    let active = true;
    loadGameState().then(({ state: saved, hasExistingSave }) => {
      if (!active) return;
      if (hasExistingSave) {
        const todayKey = getTodayKey();
        const weekKey = getWeekKey();
        const resetDaily = saved.lastDailyResetKey !== todayKey;
        const resetWeekly = saved.lastWeeklyResetKey !== weekKey;
        const normalized: GameState = {
          ...saved,
          dailySpecialBought: resetDaily ? {} : saved.dailySpecialBought,
          flashSaleBought: resetDaily ? {} : saved.flashSaleBought,
          demonArrayAttemptsUsed: resetDaily ? 0 : saved.demonArrayAttemptsUsed ?? 0,
          rankChallengesUsed: resetDaily ? 0 : saved.rankChallengesUsed ?? 0,
          rankExtraChallengesBought: resetDaily ? 0 : saved.rankExtraChallengesBought ?? 0,
          rankWorshipDate: resetDaily ? '' : saved.rankWorshipDate ?? '',
          dailyExpPillsUsed: resetDaily ? 0 : saved.dailyExpPillsUsed ?? 0,
          lastDailyResetKey: todayKey,
          weeklyPackBought: resetWeekly ? {} : saved.weeklyPackBought,
          lastWeeklyResetKey: weekKey,
          xianYuan: (() => {
            const xy = sanitizeXianYuanState(saved.xianYuan);
            if (!resetDaily) return xy;
            const nextComp = { ...xy.companions };
            for (const key of Object.keys(nextComp)) {
              nextComp[key] = { ...nextComp[key], talkedToday: false, dualCultivatedToday: false };
            }
            return { ...xy, companions: nextComp };
          })(),
          taixuGacha: sanitizeTaixuGachaState(saved.taixuGacha),
          arena: (() => {
            const ar = sanitizeArenaState(
              saved.arena,
              saved.realmIndex,
              deriveStats(saved).combatPower,
              saved.name,
              saved.cultivationPath
            );
            return resetDaily ? { ...ar, dailyChallengesUsed: 0 } : ar;
          })(),
        };
        const nowMs = Date.now();
        const offline = calculateOfflineRewards(normalized, nowMs);
        if (offline.seconds >= 60 && offline.exp > 0) {
          const cdEndAt = normalized.tribulationCooldownEndAt ?? 0;
          const prevLastTime = normalized.lastSavedAt || nowMs;
          const cdBeforeMs = Math.max(0, cdEndAt - prevLastTime);
          const cdAfterMs = Math.max(0, cdEndAt - nowMs);
          const cdReducedSec = Math.max(0, Math.round((cdBeforeMs - cdAfterMs) / 1000));
          const cdRemainingSec = Math.max(0, Math.ceil(cdAfterMs / 1000));

          const isOfflineSecondary = offline.track === 'secondary';
          const nextState: GameState = {
            ...normalized,
            // 保留溢位修為：離線收益直接累加，不鎖死上限
            exp: isOfflineSecondary ? normalized.exp : normalized.exp + offline.exp,
            secondaryExp: isOfflineSecondary
              ? (normalized.secondaryExp ?? 0) + offline.exp
              : normalized.secondaryExp ?? 0,
            resources: {
              ...normalized.resources,
              spiritStones: normalized.resources.spiritStones + offline.stones,
              herbs: normalized.resources.herbs + offline.herbs,
              ores: normalized.resources.ores + offline.ores,
            },
            lastSavedAt: nowMs,
          };
          const capHours = Number((offline.maxSeconds / 3600).toFixed(1));
          const hrs = Math.floor(offline.seconds / 3600);
          const mins = Math.floor((offline.seconds % 3600) / 60);
          const durationLabel = hrs > 0 ? `${hrs} 小時 ${mins} 分鐘` : `${mins} 分鐘`;
          setState(nextState);
          setCelebration({
            type: 'offline',
            title: isOfflineSecondary ? '閉關歸來（輔修）' : '閉關歸來',
            subtitle: `共閉關 ${durationLabel}（離線上限 ${capHours} 小時${offline.capped ? '・已達上限' : ''}）`,
            offlineSeconds: offline.seconds,
            offlineCapSeconds: offline.maxSeconds,
            offlineCapped: offline.capped,
            offlineOverflowRetained: true,
            offlineExp: offline.exp,
            offlineStones: offline.stones,
            offlineHerbs: offline.herbs,
            offlineOres: offline.ores,
            offlineCooldownReducedSec: cdReducedSec,
            offlineCooldownRemainingSec: cdRemainingSec,
          });
        } else {
          setState({ ...normalized, lastSavedAt: nowMs });
        }
      } else {
        setState(saved);
      }
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // 1-second idle cultivation & cave resource tick
  useEffect(() => {
    if (!loaded) return;
    let tickCount = 0;
    const id = window.setInterval(() => {
      tickCount += 1;
      setState((prev) => {
        if (!prev.autoCultivateEnabled) return prev;
        const s = deriveStats(prev);
        const herbsGain = tickCount % 15 === 0 ? Math.max(1, Math.round(s.herbsPerMin / 4)) : 0;
        const oresGain = tickCount % 20 === 0 ? Math.max(1, Math.round(s.oresPerMin / 3)) : 0;
        const secActive = isSecondaryTrackActive(prev);
        const secQi = secActive ? s.secondaryQiPerSec : 0;
        return {
          ...prev,
          exp: secActive ? prev.exp : prev.exp + s.qiPerSec,
          secondaryExp: secActive ? (prev.secondaryExp ?? 0) + secQi : prev.secondaryExp ?? 0,
          resources: {
            ...prev.resources,
            spiritStones: prev.resources.spiritStones + s.stonesPerSec,
            herbs: prev.resources.herbs + herbsGain,
            ores: prev.resources.ores + oresGain,
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [loaded]);

  // Auto-save every 15 seconds & on visibility hidden
  useEffect(() => {
    if (!loaded) return;
    const interval = window.setInterval(() => {
      saveGameState(stateRef.current);
    }, 15000);
    const onHide = () => {
      if (document.visibilityState === 'hidden') {
        saveGameState(stateRef.current);
      }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [loaded]);

  const dismissCelebration = useCallback(() => setCelebration(null), []);

  const tapCultivate = useCallback(() => {
    const now = Date.now();
    if (Math.max(0, now - lastTapAtRef.current) < TAP_THROTTLE_MS) {
      return 0;
    }
    lastTapAtRef.current = now;
    const cur = stateRef.current;
    const curStats = statsRef.current;
    const secActive = isSecondaryTrackActive(cur);
    const effectiveQiPerSec = secActive ? curStats.secondaryQiPerSec : curStats.qiPerSec;
    const isCrit = Math.random() < 0.15;
    const gain = Math.max(
      2,
      Math.round(effectiveQiPerSec * TAP_QI_SEC_MULT * (isCrit ? 1.25 : 1.0))
    );
    soundFx.tapQi(cur.muted);
    setState((prev) => {
      const prevSecActive = isSecondaryTrackActive(prev);
      return {
        ...prev,
        exp: prevSecActive ? prev.exp : prev.exp + gain,
        secondaryExp: prevSecActive ? (prev.secondaryExp ?? 0) + gain : prev.secondaryExp ?? 0,
        totalTaps: prev.totalTaps + 1,
      };
    });
    return gain;
  }, []);

  const deepSeclusion = useCallback(() => {
    const cur = stateRef.current;
    const curStats = statsRef.current;
    const cost = 40 + cur.realmIndex * 25;
    if (cur.resources.spiritStones < cost) {
      showToast(`深度閉關需要 ${formatNum(cost)} 靈石`);
      return;
    }
    const secActive = isSecondaryTrackActive(cur);
    const effectiveQiPerSec = secActive ? curStats.secondaryQiPerSec : curStats.qiPerSec;
    const gain = Math.round(effectiveQiPerSec * 45);
    soundFx.stamp(cur.muted);
    setState((prev) => {
      const prevSecActive = isSecondaryTrackActive(prev);
      return {
        ...prev,
        exp: prevSecActive ? prev.exp : prev.exp + gain,
        secondaryExp: prevSecActive ? (prev.secondaryExp ?? 0) + gain : prev.secondaryExp ?? 0,
        resources: {
          ...prev.resources,
          spiritStones: Math.max(0, prev.resources.spiritStones - cost),
        },
      };
    });
    showToast(
      secActive
        ? `深度閉關完成，輔修修為 +${formatNum(gain)}`
        : `深度閉關完成，獲得修為 +${formatNum(gain)}`
    );
  }, [showToast]);

  const useCultivationPill = useCallback(() => {
    const cur = stateRef.current;
    if (cur.resources.cultivationPills <= 0) {
      showToast('聚氣丹不足');
      return;
    }
    const secActive = isSecondaryTrackActive(cur);
    const targetIdx = secActive
      ? Math.max(0, Math.min(cur.realmIndex, Math.min(MAX_REALM_INDEX, cur.secondaryRealmIndex ?? 0)))
      : Math.min(cur.realmIndex, MAX_REALM_INDEX);
    const gain = computeScaledPillExpGain(REALM_STAGES[targetIdx].expRequired, 'uncommon');
    soundFx.tapQi(cur.muted);
    setState((prev) => {
      const prevSecActive = isSecondaryTrackActive(prev);
      return {
        ...prev,
        exp: prevSecActive ? prev.exp : prev.exp + gain,
        secondaryExp: prevSecActive ? (prev.secondaryExp ?? 0) + gain : prev.secondaryExp ?? 0,
        resources: {
          ...prev.resources,
          cultivationPills: Math.max(0, prev.resources.cultivationPills - 1),
        },
      };
    });
    showToast(
      secActive
        ? `服下聚氣丹，輔修修為 +${formatNum(gain)}`
        : `服下聚氣丹，修為 +${formatNum(gain)}`
    );
  }, [showToast]);

  const toggleCultivationTrack = useCallback(() => {
    const cur = stateRef.current;
    if (cur.realmIndex < SECONDARY_PATH_UNLOCK_REALM_INDEX) {
      showToast('需達化神初期方可開闢輔修');
      return;
    }
    if (!cur.cultivationPath) {
      showToast('請先選定主修流派');
      return;
    }
    if (!cur.secondaryPath || cur.secondaryPath === cur.cultivationPath) {
      setShowSecondaryPathChoice(true);
      showToast('尚未選擇輔修流派，請先開闢輔修道脈');
      return;
    }
    const nextTrack: 'primary' | 'secondary' =
      cur.activeCultivationTrack === 'secondary' ? 'primary' : 'secondary';
    setState((prev) => ({
      ...prev,
      activeCultivationTrack: nextTrack,
    }));
    soundFx.stamp(cur.muted);
    const priName = PATH_BY_ID[cur.cultivationPath]?.name ?? '主修';
    const secName = PATH_BY_ID[cur.secondaryPath]?.name ?? '輔修';
    showToast(
      nextTrack === 'secondary'
        ? `已切換至【輔修・${secName}】修煉（按 Q 可快速切回）`
        : `已切回【主修・${priName}】修煉（按 Q 可切換輔修）`
    );
  }, [showToast]);

  const advanceSubLayer = useCallback((): number => {
    const cur = stateRef.current;
    const secActive = isSecondaryTrackActive(cur);
    const activeRealmIdx = secActive
      ? Math.max(0, Math.min(cur.realmIndex, Math.min(MAX_REALM_INDEX, cur.secondaryRealmIndex ?? 0)))
      : Math.min(cur.realmIndex, MAX_REALM_INDEX);
    const activeExp = secActive ? (cur.secondaryExp ?? 0) : cur.exp;
    const curSubLayer = secActive ? (cur.secondarySubLayer ?? 0) : (cur.realmSubLayer ?? 0);
    const maxSubLayer = getSubLayerCountForRealm(activeRealmIdx) - 1;

    if (activeRealmIdx >= MAX_REALM_INDEX || curSubLayer >= maxSubLayer) {
      showToast('本境重數已達圓滿，請蓄滿修為突破下一境界');
      return 0;
    }
    const reachable = getMaxReachableSubLayer(activeRealmIdx, activeExp);
    if (reachable <= curSubLayer) {
      showToast('修為尚未凝聚至下一重門檻');
      return 0;
    }
    const gained = reachable - curSubLayer;
    setState((prev) => {
      if (isSecondaryTrackActive(prev)) {
        const pIdx = Math.max(0, Math.min(prev.realmIndex, Math.min(MAX_REALM_INDEX, prev.secondaryRealmIndex ?? 0)));
        const pReach = getMaxReachableSubLayer(pIdx, prev.secondaryExp ?? 0);
        return {
          ...prev,
          secondarySubLayer: Math.max(prev.secondarySubLayer ?? 0, pReach),
        };
      }
      const pReach = getMaxReachableSubLayer(prev.realmIndex, prev.exp);
      return {
        ...prev,
        realmSubLayer: Math.max(prev.realmSubLayer ?? 0, pReach),
      };
    });

    soundFx.breakthrough(cur.muted);
    const st = REALM_STAGES[activeRealmIdx];
    const realmLabel = getRealmDisplayName(
      st.majorName,
      st.fullName,
      secActive ? cur.secondaryPath : cur.cultivationPath
    );
    const layerLabel = formatSubLayerLabel(reachable);
    const prefix = secActive ? '輔修凝聚' : '道基凝鍊';
    showToast(
      gained > 1
        ? `${prefix}連破 ${gained} 重！晉升【${realmLabel}・${layerLabel}】（基礎屬性微幅提升）`
        : `${prefix}成功！晉升【${realmLabel}・${layerLabel}】（基礎氣血與攻防略微提升）`
    );
    return gained;
  }, [showToast]);

  const breakthroughSecondaryRealm = useCallback((): number => {
    const cur = stateRef.current;
    if (
      cur.realmIndex < SECONDARY_PATH_UNLOCK_REALM_INDEX ||
      !cur.cultivationPath ||
      !cur.secondaryPath ||
      cur.secondaryPath === cur.cultivationPath
    ) {
      showToast('尚未開闢有效輔修道脈');
      return 0;
    }
    let idx = Math.max(0, Math.min(cur.realmIndex, Math.min(MAX_REALM_INDEX, cur.secondaryRealmIndex ?? 0)));
    if (idx >= cur.realmIndex) {
      showToast('輔修已齊平主修境界，請先提升主修境界');
      return 0;
    }
    let exp = cur.secondaryExp ?? 0;
    let steps = 0;
    while (idx < cur.realmIndex && idx < MAX_REALM_INDEX) {
      const st = REALM_STAGES[idx];
      if (exp < st.expRequired) break;
      exp = Math.max(0, exp - st.expRequired);
      idx += 1;
      steps += 1;
    }
    if (steps === 0) {
      showToast('輔修修為尚未圓滿，無法突破');
      return 0;
    }

    setState((prev) => {
      let pIdx = Math.max(0, Math.min(prev.realmIndex, Math.min(MAX_REALM_INDEX, prev.secondaryRealmIndex ?? 0)));
      let pExp = prev.secondaryExp ?? 0;
      while (pIdx < prev.realmIndex && pIdx < MAX_REALM_INDEX) {
        const st = REALM_STAGES[pIdx];
        if (pExp < st.expRequired) break;
        pExp = Math.max(0, pExp - st.expRequired);
        pIdx += 1;
      }
      return {
        ...prev,
        secondaryRealmIndex: pIdx,
        secondarySubLayer: 0,
        secondaryExp: pExp,
      };
    });

    soundFx.breakthrough(cur.muted);
    const landed = REALM_STAGES[idx];
    const landedName = getRealmDisplayName(landed.majorName, landed.fullName, cur.secondaryPath);
    showToast(
      steps > 1
        ? `輔修道韻圓融，連破 ${steps} 境晉升【${landedName}】！`
        : `輔修突破成功，晉升【${landedName}】！`
    );
    return steps;
  }, [showToast]);

  const executeBreakthrough = useCallback(
    (targetState: GameState, chosenPath?: CultivationPathId) => {
      const res = resolveBreakthrough(targetState);
      setState((prev) => {
        const nextPillInv = { ...(prev.pillInventory ?? {}) };
        let nextLegacyPills = prev.resources.breakthroughPills;
        if (res.usedPill) {
          if (res.usedPillId === 'pill_pojing') {
            nextLegacyPills = Math.max(0, nextLegacyPills - 1);
            nextPillInv.pill_pojing = Math.max(0, (nextPillInv.pill_pojing ?? nextLegacyPills + 1) - 1);
          } else if (res.usedPillId) {
            nextPillInv[res.usedPillId] = Math.max(0, (nextPillInv[res.usedPillId] ?? 0) - 1);
          }
        }
        const prevMajor = REALM_STAGES[Math.min(prev.realmIndex, MAX_REALM_INDEX)].majorIndex;
        const nextMajor = REALM_STAGES[Math.min(res.newRealmIndex, MAX_REALM_INDEX)].majorIndex;
        return {
          ...prev,
          cultivationPath: chosenPath ?? prev.cultivationPath,
          realmIndex: res.newRealmIndex,
          realmSubLayer: res.success ? 0 : (prev.realmSubLayer ?? 0),
          exp: res.newExp,
          pillResistanceCount: res.success && nextMajor > prevMajor ? 0 : (prev.pillResistanceCount ?? 0),
          pillInventory: nextPillInv,
          resources: {
            ...prev.resources,
            breakthroughPills: nextLegacyPills,
          },
        };
      });

      const activePath = chosenPath ?? targetState.cultivationPath;
      if (res.success) {
        soundFx.breakthrough(targetState.muted);
        const nextStage = REALM_STAGES[res.newRealmIndex];
        const nextDisplayName = getRealmDisplayName(nextStage.majorName, nextStage.fullName, activePath);
        const pathDef = chosenPath ? PATH_BY_ID[chosenPath] : undefined;
        setCelebration({
          type: 'breakthrough',
          title: pathDef ? '大道既定・破境凝丹' : '渡劫破境成功',
          subtitle: pathDef
            ? `恭賀晉升【${pathDef.name}】・${nextDisplayName}`
            : `恭賀晉升・${nextDisplayName}`,
          rewards: [
            ...(pathDef ? [`流派加成：${pathDef.perkSummary}`] : []),
            ...(res.newRealmIndex === SECONDARY_PATH_UNLOCK_REALM_INDEX &&
            targetState.realmIndex < SECONDARY_PATH_UNLOCK_REALM_INDEX
              ? ['化神元神已成，已解鎖【輔修】系統！']
              : []),
            '基礎氣血與攻防大幅躍升',
            '靈氣吐納效率提升',
            '道心愈發圓融',
          ],
        });
      } else {
        soundFx.hit(targetState.muted, false);
        showToast(chosenPath ? `已擇定【${PATH_BY_ID[chosenPath].name}】，${res.message}` : res.message);
      }
    },
    [showToast]
  );

  const attemptBreakthrough = useCallback(() => {
    const cur = stateRef.current;
    if (cur.realmIndex >= MAX_REALM_INDEX || cur.exp < REALM_STAGES[cur.realmIndex].expRequired) {
      const res = resolveBreakthrough(cur);
      showToast(res.message);
      return;
    }
    // 築基圓滿 (index 11) 突破金丹 (index 12) 時，若尚未選擇流派，彈出「大道抉擇」選單
    if (cur.realmIndex === 11 && !cur.cultivationPath) {
      setShowPathChoice(true);
      return;
    }
    executeBreakthrough(cur);
  }, [executeBreakthrough, showToast]);

  const breakthroughMinorFast = useCallback(() => {
    const cur = stateRef.current;
    if (cur.realmIndex >= MAX_REALM_INDEX) return 0;
    let idx = cur.realmIndex;
    let exp = cur.exp;
    let steps = 0;

    while (idx < MAX_REALM_INDEX) {
      const stage = REALM_STAGES[idx];
      if (stage.minorIndex >= 3) break; // stop at major bottleneck (圓滿)
      if (exp < stage.expRequired) break;
      exp = Math.max(0, exp - stage.expRequired);
      idx += 1;
      steps += 1;
    }

    if (steps === 0) {
      showToast('修為尚未滿足小境界突破條件');
      return 0;
    }

    setState((prev) => {
      let pIdx = prev.realmIndex;
      let pExp = prev.exp;
      while (pIdx < MAX_REALM_INDEX) {
        const st = REALM_STAGES[pIdx];
        if (st.minorIndex >= 3 || pExp < st.expRequired) break;
        pExp = Math.max(0, pExp - st.expRequired);
        pIdx += 1;
      }
      return {
        ...prev,
        realmIndex: pIdx,
        realmSubLayer: pIdx > prev.realmIndex ? 0 : (prev.realmSubLayer ?? 0),
        exp: pExp,
      };
    });

    soundFx.breakthrough(cur.muted);
    const landed = REALM_STAGES[idx];
    const landedName = getRealmDisplayName(landed.majorName, landed.fullName, cur.cultivationPath);
    showToast(steps > 1 ? `修為豐沛，連破 ${steps} 重晉升【${landedName}】！` : `突破成功，晉升【${landedName}】！`);
    return steps;
  }, [showToast]);

  const safeMajorBreakthrough = useCallback(() => {
    const cur = stateRef.current;
    if (cur.realmIndex >= MAX_REALM_INDEX) return;
    const stage = REALM_STAGES[cur.realmIndex];
    if (cur.exp < stage.expRequired) {
      showToast('修為尚未圓滿，無法渡劫');
      return;
    }
    const bs = stage.baseStats;
    const majorPeakBasePower = Math.round(
      bs.hp * 0.2 + bs.atk * 2.8 + bs.def * 1.9 + bs.spd * 1.4 + bs.crit * 400
    );
    const cond = getBreakthroughConditions(
      stage.majorIndex,
      { totalTaps: cur.totalTaps, combatPower: statsRef.current.combatPower },
      majorPeakBasePower
    );
    if (!cond.allMet) {
      const missing = cond.items
        .filter((i) => !i.met)
        .map((i) => `${i.label} ${formatNum(i.current)}/${formatNum(i.required)}`)
        .join('、');
      showToast(`尚未達成破境條件：還差 ${missing}`);
      return;
    }
    if (cur.realmIndex === 11 && !cur.cultivationPath) {
      setShowPathChoice(true);
      return;
    }
    const nextIdx = Math.min(MAX_REALM_INDEX, cur.realmIndex + 1);
    setState((prev) => {
      const req = REALM_STAGES[Math.min(prev.realmIndex, MAX_REALM_INDEX)].expRequired;
      const targetIdx = Math.min(MAX_REALM_INDEX, prev.realmIndex + 1);
      return {
        ...prev,
        realmIndex: targetIdx,
        realmSubLayer: 0,
        exp: Math.max(0, prev.exp - req), // preserve ALL overflow exp
        pillResistanceCount: 0, // reset 丹毒抗藥性 on crossing major realm
        daoFoundations: [
          ...(prev.daoFoundations ?? []),
          { realmIndex: targetIdx, tier: 'mortal', name: '人道凡基' },
        ],
      };
    });
    soundFx.breakthrough(cur.muted);
    const nextStage = REALM_STAGES[nextIdx];
    const nextName = getRealmDisplayName(nextStage.majorName, nextStage.fullName, cur.cultivationPath);
    const unlockNote =
      nextIdx === SECONDARY_PATH_UNLOCK_REALM_INDEX &&
      cur.realmIndex < SECONDARY_PATH_UNLOCK_REALM_INDEX
        ? '｜化神元神已成，已解鎖【輔修】系統！'
        : '';
    showToast(`安穩渡劫成功，晉升【${nextName}】・人道凡基（溢位修為已完整保留）${unlockNote}`);
  }, [showToast]);

  const completeTribulationBreakthrough = useCallback(
    (outcome: {
      success: boolean;
      tierId: 'mortal' | 'earth' | 'heaven';
      tierName: string;
      bonusPct: number;
      thunderBodyGained: number;
      pillsConsumed: number;
      consumedHealPillIds?: string[];
    }) => {
      const cur = stateRef.current;
      const stage = REALM_STAGES[Math.min(cur.realmIndex, MAX_REALM_INDEX)];
      const majorIndex = stage.majorIndex;
      const realmTier = getRealmPillTier(majorIndex);
      const alreadyFailed = (cur.firstTribulationFailedRealms ?? []).includes(majorIndex);
      const firstFailProtected = !alreadyFailed;
      const cooldownMs = getTribulationCooldownMs(majorIndex);
      const cooldownLabel = formatCooldownDuration(cooldownMs / 1000);

      let protectToastNote = '';
      if (!outcome.success && !firstFailProtected && cur.useProtectPill && outcome.tierId !== 'mortal') {
        const chosenId = cur.selectedProtectPillId || '';
        const chosenDef = TRIBULATION_PILL_BY_ID[chosenId];
        if (chosenDef && chosenDef.series === 'protect' && (cur.pillInventory?.[chosenId] ?? 0) > 0) {
          const mit = computeProtectPillMitigation(realmTier, chosenDef.grade);
          const pct = Math.round(mit.mitigationRatio * 100);
          protectToastNote = `，已消耗【${chosenDef.name}】抵消 ${pct}% 修為損耗`;
        }
      }

      setState((prev) => {
        const prevStage = REALM_STAGES[Math.min(prev.realmIndex, MAX_REALM_INDEX)];
        const prevMajor = prevStage.majorIndex;
        const prevTier = getRealmPillTier(prevMajor);
        const nextPillInv = { ...(prev.pillInventory ?? {}) };
        let nextLegacyPills = prev.resources.breakthroughPills;

        // Consume specific grade 渡劫丹 used inside TribulationModal
        if (outcome.consumedHealPillIds && outcome.consumedHealPillIds.length > 0) {
          for (const hid of outcome.consumedHealPillIds) {
            if ((nextPillInv[hid] ?? 0) > 0) {
              nextPillInv[hid] = Math.max(0, (nextPillInv[hid] ?? 0) - 1);
            }
          }
        }

        // Legacy fallback pill consumption (if any)
        let toConsume = Math.max(0, outcome.pillsConsumed);
        if (toConsume > 0) {
          const usedLegacy = Math.min(nextLegacyPills, toConsume);
          nextLegacyPills = Math.max(0, nextLegacyPills - usedLegacy);
          if (nextPillInv.pill_pojing !== undefined) {
            nextPillInv.pill_pojing = Math.max(0, nextPillInv.pill_pojing - usedLegacy);
          }
          toConsume -= usedLegacy;
        }
        if (toConsume > 0 && nextPillInv.pill_tianji) {
          const used = Math.min(nextPillInv.pill_tianji, toConsume);
          nextPillInv.pill_tianji = Math.max(0, nextPillInv.pill_tianji - used);
          toConsume -= used;
        }

        if (outcome.success) {
          const nextRealmIndex = Math.min(MAX_REALM_INDEX, prev.realmIndex + 1);
          const nextFoundations = [
            ...(prev.daoFoundations ?? []),
            { realmIndex: nextRealmIndex, tier: outcome.tierId, name: outcome.tierName },
          ];
          return {
            ...prev,
            realmIndex: nextRealmIndex,
            realmSubLayer: 0,
            exp: Math.max(0, prev.exp - prevStage.expRequired), // preserve ALL overflow exp
            pillResistanceCount: 0, // reset 丹毒抗藥性 on crossing major realm
            daoFoundationBonus: (prev.daoFoundationBonus ?? 0) + outcome.bonusPct,
            thunderBodyStacks: (prev.thunderBodyStacks ?? 0) + outcome.thunderBodyGained,
            daoFoundations: nextFoundations,
            pillInventory: nextPillInv,
            resources: {
              ...prev.resources,
              breakthroughPills: nextLegacyPills,
            },
          };
        }

        // Manual tribulation failure: calculate penalty strictly from reqExp, honor first-fail protection & 護脈丹, apply realm-scaled cooldown
        const prevFailedList = prev.firstTribulationFailedRealms ?? [];
        const isFirstFail = !prevFailedList.includes(prevMajor);
        const rawRes = computeTribulationFailureLoss(
          prevStage.expRequired,
          prev.exp,
          outcome.tierId,
          isFirstFail
        );

        let finalExp = rawRes.nextExp;
        if (!isFirstFail && rawRes.rawLoss > 0 && prev.useProtectPill) {
          const protectId = prev.selectedProtectPillId || '';
          const protectDef = TRIBULATION_PILL_BY_ID[protectId];
          if (protectDef && protectDef.series === 'protect' && (nextPillInv[protectId] ?? 0) > 0) {
            nextPillInv[protectId] = Math.max(0, (nextPillInv[protectId] ?? 0) - 1);
            const mit = computeProtectPillMitigation(prevTier, protectDef.grade);
            const reducedLoss = Math.floor(rawRes.rawLoss * (1 - mit.mitigationRatio));
            finalExp = Math.max(0, prev.exp - reducedLoss);
          }
        }

        const cdMs = getTribulationCooldownMs(prevMajor);
        return {
          ...prev,
          exp: finalExp,
          firstTribulationFailedRealms: isFirstFail ? [...prevFailedList, prevMajor] : prevFailedList,
          tribulationCooldownEndAt: Date.now() + cdMs,
          pillInventory: nextPillInv,
          resources: {
            ...prev.resources,
            breakthroughPills: nextLegacyPills,
          },
        };
      });

      if (outcome.success) {
        soundFx.breakthrough(cur.muted);
        const nextStage = REALM_STAGES[Math.min(MAX_REALM_INDEX, cur.realmIndex + 1)];
        const nextName = getRealmDisplayName(nextStage.majorName, nextStage.fullName, cur.cultivationPath);
        const unlockNote =
          nextStage.index === SECONDARY_PATH_UNLOCK_REALM_INDEX &&
          cur.realmIndex < SECONDARY_PATH_UNLOCK_REALM_INDEX
            ? '｜化神元神已成，已解鎖【輔修】系統！'
            : '';
        showToast(
          `渡劫成功晉升【${nextName}】・${outcome.tierName}${outcome.thunderBodyGained > 0 ? `（雷體 +${outcome.thunderBodyGained}）` : ''}，溢位修為已保留！${unlockNote}`
        );
      } else {
        soundFx.hit(cur.muted, false);
        showToast(
          firstFailProtected
            ? `初次引雷，殘魂護脈（免扣修為），進入 ${cooldownLabel} 調息冷卻`
            : `引雷受創${protectToastNote}，進入 ${cooldownLabel} 調息冷卻`
        );
      }
    },
    [showToast]
  );

  const consumeCooldownPill = useCallback(
    (pillId: string): boolean => {
      const cur = stateRef.current;
      const def = TRIBULATION_PILL_BY_ID[pillId];
      if (!def || def.series !== 'cooldown') return false;
      const stock = cur.pillInventory?.[pillId] ?? 0;
      if (stock <= 0) {
        showToast(`【${def.name}】庫存不足`);
        return false;
      }
      const now = Date.now();
      const endAt = cur.tribulationCooldownEndAt ?? 0;
      const remainMs = Math.max(0, endAt - now);
      if (remainMs <= 0) {
        showToast('目前不在調息冷卻中，無須服丹');
        return false;
      }
      const stage = REALM_STAGES[Math.min(cur.realmIndex, MAX_REALM_INDEX)];
      const realmTier = getRealmPillTier(stage.majorIndex);
      const resistCount = cur.pillResistanceCount ?? 0;
      const calc = computeCooldownPillReduction(realmTier, def.grade, resistCount);
      const reducedMs = Math.round(remainMs * calc.finalRatio);
      const nextEndAt = calc.finalRatio >= 0.999 ? 0 : Math.max(now, endAt - reducedMs);

      setState((prev) => ({
        ...prev,
        tribulationCooldownEndAt: nextEndAt,
        pillResistanceCount: (prev.pillResistanceCount ?? 0) + 1,
        pillInventory: {
          ...(prev.pillInventory ?? {}),
          [pillId]: Math.max(0, (prev.pillInventory?.[pillId] ?? 0) - 1),
        },
      }));

      soundFx.tapQi(cur.muted);
      const pctText = `${Math.round(calc.finalRatio * 1000) / 10}%`;
      const warnParts: string[] = [];
      if (calc.suppressionHint) warnParts.push(calc.suppressionHint);
      if (calc.resistanceActive) warnParts.push('丹毒已生，藥效驟減');
      showToast(
        nextEndAt === 0
          ? `服下【${def.name}】，冷卻已徹底清除！`
          : `服下【${def.name}】，縮減冷卻 ${pctText}${warnParts.length ? `（${warnParts.join('、')}）` : ''}`
      );
      return true;
    },
    [showToast]
  );

  const toggleProtectPill = useCallback(() => {
    setState((prev) => ({ ...prev, useProtectPill: !prev.useProtectPill }));
  }, []);

  const selectProtectPill = useCallback((pillId: string) => {
    setState((prev) => ({ ...prev, selectedProtectPillId: pillId }));
  }, []);

  const equipDivinePower = useCallback(
    (slotIndex: 0 | 1 | 2, skillId: string) => {
      const cur = stateRef.current;
      const def = DIVINE_POWER_BY_ID[skillId];
      if (!def) return;
      if (!isDivinePowerUnlocked(def, cur)) {
        showToast(`尚未解鎖【${def.name}】：${def.unlockHint}`);
        return;
      }
      const effectivePath = getEffectivePath(cur.cultivationPath);
      const isCross = def.path !== effectivePath;
      if (isCross) {
        if (cur.realmIndex < 12) {
          showToast('凡人～築基期僅能裝配本流派神通，金丹期開放 1 格異派輔修');
          return;
        }
        const isSecondaryMatch =
          cur.realmIndex >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
          Boolean(cur.secondaryPath) &&
          def.path === cur.secondaryPath &&
          def.rarity !== 'transcendent';
        if (!isSecondaryMatch && def.slotType !== 'opener' && def.slotType !== 'link') {
          showToast(
            cur.realmIndex >= SECONDARY_PATH_UNLOCK_REALM_INDEX && cur.secondaryPath
              ? '非聖階輔修爆發技方可跨派裝入，其餘異派限起手／銜接'
              : '異派輔修僅限裝配其他流派的起手或銜接神通'
          );
          return;
        }
      }
      setState((prev) => {
        const effPath = getEffectivePath(prev.cultivationPath);
        const curSlots: [string | null, string | null, string | null] = prev.equippedSkills
          ? [prev.equippedSkills[0], prev.equippedSkills[1], prev.equippedSkills[2]]
          : getDefaultEquippedSkills(effPath);

        // Enforce at most 1 cross-path skill across the 3 slots
        if (def.path !== effPath) {
          for (let i = 0; i < 3; i++) {
            if (i === slotIndex) continue;
            const otherId = curSlots[i];
            const otherDef = otherId ? DIVINE_POWER_BY_ID[otherId] : undefined;
            if (otherDef && otherDef.path !== effPath) {
              curSlots[i] = null; // replace old cross-path slot so limit=1 stays strict
            }
          }
        }

        // Move cleanly if already equipped in another slot
        const existingIdx = curSlots.indexOf(skillId);
        if (existingIdx !== -1 && existingIdx !== slotIndex) {
          curSlots[existingIdx] = null;
        }
        curSlots[slotIndex] = skillId;
        return { ...prev, equippedSkills: curSlots };
      });
      soundFx.tapQi(cur.muted);
      showToast(`已將【${def.name}】裝入連招槽位 ${slotIndex + 1}${isCross ? '（異派輔修）' : ''}`);
    },
    [showToast]
  );

  const upgradeDivinePower = useCallback(
    (skillId: string) => {
      const cur = stateRef.current;
      const def = DIVINE_POWER_BY_ID[skillId];
      if (!def || !isDivinePowerUnlocked(def, cur)) return;
      const curLvl = Math.max(1, cur.skillLevels?.[skillId] ?? 1);
      if (curLvl >= DIVINE_POWER_MAX_LEVEL) {
        showToast('此神通已達 10 級圓滿');
        return;
      }
      const cost = getDivinePowerUpgradeCost(def, curLvl);
      const daoPts = cur.daoPoints ?? 0;
      if (daoPts >= cost.daoPoints) {
        setState((prev) => ({
          ...prev,
          daoPoints: Math.max(0, (prev.daoPoints ?? 0) - cost.daoPoints),
          skillLevels: { ...(prev.skillLevels ?? {}), [skillId]: curLvl + 1 },
        }));
        soundFx.breakthrough(cur.muted);
        showToast(`消耗 ${cost.daoPoints} 悟道點，【${def.name}】升至 Lv.${curLvl + 1}！`);
      } else if (cur.resources.spiritStones >= cost.spiritStones) {
        setState((prev) => ({
          ...prev,
          resources: {
            ...prev.resources,
            spiritStones: Math.max(0, prev.resources.spiritStones - cost.spiritStones),
          },
          skillLevels: { ...(prev.skillLevels ?? {}), [skillId]: curLvl + 1 },
        }));
        soundFx.breakthrough(cur.muted);
        showToast(`消耗 ${formatNum(cost.spiritStones)} 靈石，【${def.name}】升至 Lv.${curLvl + 1}！`);
      } else {
        showToast(`資源不足（需 ${cost.daoPoints} 悟道點或 ${formatNum(cost.spiritStones)} 靈石）`);
      }
    },
    [showToast]
  );

  const performDaoFeastOffering = useCallback(
    (offeringId: 'small' | 'medium' | 'grand'): boolean => {
      const cur = stateRef.current;
      const offering = DAO_FEAST_OFFERINGS.find((o) => o.id === offeringId);
      if (!offering) return false;
      if (cur.resources.vouchers < offering.costVouchers) {
        showToast(`代金券不足！需 ${formatNum(offering.costVouchers)} 代金券方可敬獻【${offering.name}】`);
        return false;
      }
      const prevVip = getVipLevel(cur.totalRecharged);
      const nextRecharge = cur.totalRecharged + offering.costVouchers;
      const nextVip = getVipLevel(nextRecharge);

      setState((prev) => {
        const feast = sanitizeDaoFeastState(prev.daoFeast);
        return {
          ...prev,
          totalRecharged: prev.totalRecharged + offering.costVouchers,
          daoPoints: (prev.daoPoints ?? 0) + offering.daoPointsReward,
          resources: {
            ...prev.resources,
            vouchers: Math.max(0, prev.resources.vouchers - offering.costVouchers),
            immortalJade: prev.resources.immortalJade + offering.jadeReward,
            gachaTickets: prev.resources.gachaTickets + offering.ticketsReward,
          },
          daoFeast: {
            ...feast,
            incense: feast.incense + offering.incenseGain,
            offeringsCount: feast.offeringsCount + 1,
            totalVouchersSpent: feast.totalVouchersSpent + offering.costVouchers,
          },
        };
      });

      soundFx.recharge(cur.muted);
      setCelebration({
        type: 'recharge',
        title: `敬獻【${offering.name}】`,
        subtitle: nextVip > prevVip ? `天道香火 +${formatNum(offering.incenseGain)} · 晉升 VIP ${nextVip}！` : `天道香火 +${formatNum(offering.incenseGain)}`,
        amountText: `${formatNum(offering.costVouchers)} 代金券`,
        rewards: [
          `仙玉 +${formatNum(offering.jadeReward)}`,
          `悟道點 +${offering.daoPointsReward}`,
          `尋仙令 +${offering.ticketsReward}`,
        ],
      });
      return true;
    },
    [showToast]
  );

  const claimDaoFeastMilestone = useCallback(
    (tier: number): boolean => {
      const cur = stateRef.current;
      const ms = DAO_FEAST_MILESTONES.find((m) => m.tier === tier);
      if (!ms) return false;
      const feast = sanitizeDaoFeastState(cur.daoFeast);
      if (feast.claimedMilestones.includes(tier)) {
        showToast('此重獎勵已領取');
        return false;
      }
      if (feast.incense < ms.incenseRequired) {
        showToast(`香火不足，需達 ${formatNum(ms.incenseRequired)} 方可領取`);
        return false;
      }

      setState((prev) => {
        const pf = sanitizeDaoFeastState(prev.daoFeast);
        if (pf.claimedMilestones.includes(tier)) return prev;
        const nextTitles =
          ms.titleReward && !prev.unlockedTitles.includes(ms.titleReward)
            ? [...prev.unlockedTitles, ms.titleReward]
            : prev.unlockedTitles;
        return {
          ...prev,
          daoPoints: (prev.daoPoints ?? 0) + ms.daoPointsReward,
          unlockedTitles: nextTitles,
          resources: {
            ...prev.resources,
            immortalJade: prev.resources.immortalJade + ms.jadeReward,
          },
          daoFeast: {
            ...pf,
            seals: pf.seals + ms.sealReward,
            claimedMilestones: [...pf.claimedMilestones, tier],
          },
        };
      });

      soundFx.breakthrough(cur.muted);
      const rewardList = [
        `太初神通印璽 ×${ms.sealReward}`,
        `悟道點 +${ms.daoPointsReward}`,
        `仙玉 +${formatNum(ms.jadeReward)}`,
      ];
      if (ms.titleReward) rewardList.push(`稱號【${ms.titleReward}】`);
      setCelebration({
        type: 'breakthrough',
        title: ms.name,
        subtitle: '鴻蒙問道・香火圓滿',
        rewards: rewardList,
      });
      return true;
    },
    [showToast]
  );

  const unlockTranscendentDivinePower = useCallback(
    (skillId: string): boolean => {
      const cur = stateRef.current;
      const def = DIVINE_POWER_BY_ID[skillId];
      if (!def || def.slotType !== 'transcendent') return false;
      if (cur.unlockedDivinePowers?.includes(skillId)) {
        showToast(`已掌握【${def.name}】`);
        return false;
      }
      const feast = sanitizeDaoFeastState(cur.daoFeast);
      if (feast.seals < 1) {
        showToast('太初神通印璽不足，請先於「鴻蒙焚香」累計香火領取印璽');
        return false;
      }

      setState((prev) => {
        const pf = sanitizeDaoFeastState(prev.daoFeast);
        if (pf.seals < 1) return prev;
        const owned = prev.unlockedDivinePowers ?? [];
        if (owned.includes(skillId)) return prev;
        return {
          ...prev,
          unlockedDivinePowers: [...owned, skillId],
          daoFeast: {
            ...pf,
            seals: Math.max(0, pf.seals - 1),
          },
        };
      });

      soundFx.breakthrough(cur.muted);
      setCelebration({
        type: 'breakthrough',
        title: `證得聖階神通【${def.name}】`,
        subtitle: '可前往「修煉 → 流派神通」裝入連招槽',
        rewards: [`${def.effectDesc}`],
      });
      return true;
    },
    [showToast]
  );

  const openPathChoice = useCallback(() => setShowPathChoice(true), []);
  const closePathChoice = useCallback(() => setShowPathChoice(false), []);

  const chooseCultivationPath = useCallback(
    (pathId: CultivationPathId) => {
      const cur = stateRef.current;
      const pathDef = PATH_BY_ID[pathId];
      if (!pathDef) return;
      setShowPathChoice(false);

      // Legacy save backfill or post-Golden-Core selection: apply immediately without forcing breakthrough
      if (cur.realmIndex >= 12) {
        setState((prev) => ({
          ...prev,
          cultivationPath: pathId,
          secondaryPath: prev.secondaryPath === pathId ? null : prev.secondaryPath,
          activeCultivationTrack:
            prev.secondaryPath === pathId ? 'primary' : prev.activeCultivationTrack ?? 'primary',
        }));
        soundFx.breakthrough(cur.muted);
        showToast(`已歸入【${pathDef.name}】大道，境界稱謂與屬性加成已生效！`);
        return;
      }

      // Breakthrough from 築基圓滿 -> 金丹
      const readyToBreak = cur.realmIndex === 11 && cur.exp >= REALM_STAGES[11].expRequired;
      if (readyToBreak) {
        executeBreakthrough({ ...cur, cultivationPath: pathId }, pathId);
      } else {
        setState((prev) => ({
          ...prev,
          cultivationPath: pathId,
          secondaryPath: prev.secondaryPath === pathId ? null : prev.secondaryPath,
          activeCultivationTrack:
            prev.secondaryPath === pathId ? 'primary' : prev.activeCultivationTrack ?? 'primary',
        }));
        showToast(`已選定【${pathDef.name}】大道`);
      }
    },
    [executeBreakthrough, showToast]
  );

  const openSecondaryPathChoice = useCallback(() => setShowSecondaryPathChoice(true), []);
  const closeSecondaryPathChoice = useCallback(() => setShowSecondaryPathChoice(false), []);

  const chooseSecondaryPath = useCallback(
    (pathId: CultivationPathId | null) => {
      const cur = stateRef.current;
      if (cur.realmIndex < SECONDARY_PATH_UNLOCK_REALM_INDEX) {
        showToast('需達化神初期方可開闢輔修');
        return;
      }
      if (!cur.cultivationPath) {
        showToast('請先選定主修流派，再擇輔修');
        return;
      }
      if (pathId === null) {
        setState((prev) => ({
          ...prev,
          secondaryPath: null,
          activeCultivationTrack: 'primary',
        }));
        setShowSecondaryPathChoice(false);
        soundFx.stamp(cur.muted);
        showToast('已散去輔修道韻，回歸純粹主修');
        return;
      }
      const pathDef = PATH_BY_ID[pathId];
      if (!pathDef) return;
      if (pathId === cur.cultivationPath) {
        showToast('輔修不可與主修流派重複');
        return;
      }
      if (pathId === cur.secondaryPath) {
        setShowSecondaryPathChoice(false);
        return;
      }
      const isSwitching = Boolean(cur.secondaryPath);
      if (isSwitching && cur.resources.spiritStones < SECONDARY_PATH_SWITCH_COST_STONES) {
        showToast(`轉輔修需消耗 ${formatNum(SECONDARY_PATH_SWITCH_COST_STONES)} 靈石`);
        return;
      }
      setState((prev) => ({
        ...prev,
        secondaryPath: pathId,
        resources: isSwitching
          ? {
              ...prev.resources,
              spiritStones: Math.max(0, prev.resources.spiritStones - SECONDARY_PATH_SWITCH_COST_STONES),
            }
          : prev.resources,
      }));
      setShowSecondaryPathChoice(false);
      soundFx.breakthrough(cur.muted);
      showToast(`已開闢輔修【${pathDef.name}】道脈（25% 屬性＋克制流派機制已生效）`);
    },
    [showToast]
  );

  const toggleBreakthroughPill = useCallback(() => {
    setState((prev) => ({ ...prev, useBreakthroughPill: !prev.useBreakthroughPill }));
  }, []);

  const toggleAutoCultivate = useCallback(() => {
    setState((prev) => ({ ...prev, autoCultivateEnabled: !prev.autoCultivateEnabled }));
  }, []);

  const toggleMute = useCallback(() => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  // 6-slot auto-cast rotation controls
  const openRotationEditor = useCallback(() => setShowRotationEditor(true), []);
  const closeRotationEditor = useCallback(() => setShowRotationEditor(false), []);

  const setActiveRotationPreset = useCallback(
    (presetId: RotationPresetId) => {
      const cur = stateRef.current;
      soundFx.stamp(cur.muted);
      setState((prev) => ({
        ...prev,
        activeRotationPreset: presetId,
        rotationPresets: sanitizeRotationPresets(prev.rotationPresets, prev),
      }));
      showToast(`已切換出手軸預設：【${ROTATION_PRESET_META[presetId].label}】`);
    },
    [showToast]
  );

  const setRotationSlot = useCallback(
    (presetId: RotationPresetId, slotIndex: number, entry: RotationSlotEntry | null) => {
      if (slotIndex < 0 || slotIndex >= ROTATION_SLOT_COUNT) return;
      const cur = stateRef.current;
      soundFx.tapQi(cur.muted);
      setState((prev) => {
        const presets = sanitizeRotationPresets(prev.rotationPresets, prev);
        const slots = presets[presetId].slice(0, ROTATION_SLOT_COUNT);
        while (slots.length < ROTATION_SLOT_COUNT) slots.push(null);
        if (entry) {
          const dupIdx = slots.findIndex((s) => s && s.kind === entry.kind && s.id === entry.id);
          if (dupIdx !== -1 && dupIdx !== slotIndex) {
            const temp = slots[slotIndex];
            slots[slotIndex] = slots[dupIdx];
            slots[dupIdx] = temp;
          } else {
            slots[slotIndex] = entry;
          }
        } else {
          slots[slotIndex] = null;
        }
        return {
          ...prev,
          rotationPresets: {
            ...presets,
            [presetId]: slots,
          },
        };
      });
    },
    []
  );

  const swapRotationSlotOrder = useCallback(
    (presetId: RotationPresetId, fromIdx: number, toIdx: number) => {
      if (fromIdx === toIdx) return;
      const cur = stateRef.current;
      soundFx.tapQi(cur.muted);
      setState((prev) => {
        const presets = sanitizeRotationPresets(prev.rotationPresets, prev);
        return {
          ...prev,
          rotationPresets: {
            ...presets,
            [presetId]: swapRotationSlots(presets[presetId], fromIdx, toIdx),
          },
        };
      });
    },
    []
  );

  const resetRotationPresetRecommended = useCallback(
    (presetId: RotationPresetId) => {
      const cur = stateRef.current;
      soundFx.stamp(cur.muted);
      setState((prev) => {
        const presets = sanitizeRotationPresets(prev.rotationPresets, prev);
        return {
          ...prev,
          rotationPresets: {
            ...presets,
            [presetId]: buildDefaultRotationSlots(presetId, prev),
          },
        };
      });
      showToast(`已套用【${ROTATION_PRESET_META[presetId].label}】推薦出手軸`);
    },
    [showToast]
  );

  // Battle system
  const startBattle = useCallback(
    (mode: BattleState['mode'], enemy: WorldEnemy, zoneId?: string, towerFloor?: number) => {
      const s = statsRef.current;
      const cur = stateRef.current;
      const presets = sanitizeRotationPresets(cur.rotationPresets, cur);
      const activePresetId: RotationPresetId = cur.activeRotationPreset ?? 'burst';
      const rotationSlots = presets[activePresetId] ?? buildDefaultRotationPresets(cur).burst;
      const initialShield = enemy.initialShieldPct ? Math.round(enemy.hp * enemy.initialShieldPct) : 0;
      const initialIntent = getEnemyNextIntent(enemy, 1, enemy.hp, enemy.hp);
      const logs: BattleState['logs'] = [
        { id: `log_0`, text: `遭遇【${enemy.title}・${enemy.name}】，請道友迎戰！`, tone: 'system' },
      ];
      if (initialShield > 0) {
        logs.unshift({
          id: `log_init_sh`,
          text: `${enemy.name} 開場凝聚 ${formatNum(initialShield)} 點厚重玄甲護盾！`,
          tone: 'enemy',
        });
      }
      setBattle({
        mode,
        zoneId,
        enemy: { ...enemy },
        playerHp: s.maxHp,
        playerMaxHp: s.maxHp,
        playerMp: s.maxMp,
        playerMaxMp: s.maxMp,
        playerStatuses: [],
        enemyHp: enemy.hp,
        enemyMaxHp: enemy.hp,
        enemyShield: initialShield,
        enemyEnraged: false,
        totalDamageDealt: 0,
        nextIntent: initialIntent,
        enemyStatuses: [],
        turn: 1,
        busy: false,
        phase: 'active',
        logs,
        lastShake: 'none',
        vfxType: 'none',
        vfxSeq: 0,
        floats: [],
        artifactCooldown: 0,
        lastMoveBanner: `遭遇【${enemy.name}】，準備迎戰！`,
        towerFloor,
        heartTowerFloor: enemy.heartTowerFloor,
        isPractice: enemy.isPractice,
        activePresetId,
        rotationSlots,
        slotCooldowns: new Array(ROTATION_SLOT_COUNT).fill(0),
        rotationCursor: 0,
        lastCastSlotIndex: null,
        lastCastPath: null,
        comboStacks: 0,
        frostStacks: 0,
        chargeNextMult: 0,
        invincibleReady: false,
      });
    },
    []
  );

  const closeBattle = useCallback(() => setBattle(null), []);

  const battleAction = useCallback(
    (
      action: 'attack' | 'skill' | 'beast' | 'artifact' | 'heal' | 'flee' | 'rotationStep' | 'rotationSlot',
      skillId?: string,
      slotIndex?: number
    ) => {
      if (action === 'flee') {
        setBattle(null);
        showToast('你已御風遁離戰場');
        return;
      }

      setBattle((prev) => {
        if (!prev || prev.phase !== 'active' || prev.busy) return prev;
        const curState = stateRef.current;
        const curStats = statsRef.current;
        let pHp = prev.playerHp;
        let pMp = Math.min(prev.playerMaxMp, prev.playerMp + 6 + (curStats.pathTurnMpBonus ?? 0));
        let eHp = prev.enemyHp;
        let eShield = prev.enemyShield ?? 0;
        let eEnraged = prev.enemyEnraged ?? false;
        let totalDealt = prev.totalDamageDealt ?? 0;
        let playerHitDamage = 0;
        let pStatuses = prev.playerStatuses.map((st) => ({ ...st }));
        let eStatuses = prev.enemyStatuses.map((st) => ({ ...st }));
        const logs = [...prev.logs];
        const floats: BattleFloatEffect[] = [];
        let vfxType: BattleVfxType = 'slash';
        let playerMoveLabel = '御劍普攻';
        let nextArtifactCooldown = Math.max(0, (prev.artifactCooldown ?? 0) - 1);
        const rotationSlots = prev.rotationSlots ?? new Array(ROTATION_SLOT_COUNT).fill(null);
        const slotCooldowns = (prev.slotCooldowns ?? new Array(ROTATION_SLOT_COUNT).fill(0)).map((cd) =>
          Math.max(0, cd - 1)
        );
        let rotationCursor = prev.rotationCursor ?? 0;
        let lastCastSlotIndex: number | null = prev.lastCastSlotIndex ?? null;
        let lastCastPath: CultivationPathId | null = prev.lastCastPath ?? null;
        let comboStacks = prev.comboStacks ?? 0;
        let frostStacks = prev.frostStacks ?? 0;
        let chargeNextMult = prev.chargeNextMult ?? 0;
        let invincibleReady = prev.invincibleReady ?? false;
        let skipEnemyReflectThisHit = false;
        let enemyAtkDebuffThisTurn = 0;
        const pushFloat = (
          target: 'enemy' | 'player',
          text: string,
          tone: BattleFloatEffect['tone']
        ) => {
          floats.push({
            id: `fl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            target,
            text,
            tone,
          });
        };
        const pushLog = (text: string, tone: BattleState['logs'][number]['tone']) => {
          logs.unshift({ id: `l_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, text, tone });
        };

        const enemyArmorBroken = eStatuses.some((s) => s.type === 'armorBreak');

        // Helper: apply damage through enemy shield first (armorBreak deals 1.5x, treasures can override)
        const applyDamageToEnemy = (
          rawDmg: number,
          allowLifesteal = true,
          shieldMultOverride?: number,
          canTriggerReflect = true
        ) => {
          let rem = Math.max(0, Math.round(rawDmg));
          const origDmg = rem;
          totalDealt += rem;
          if (allowLifesteal) playerHitDamage += rem;
          if (eShield > 0 && rem > 0) {
            const shieldMult = shieldMultOverride ?? (enemyArmorBroken ? 1.5 : 1.0);
            const effectiveToShield = Math.round(rem * shieldMult);
            const absorbed = Math.min(eShield, effectiveToShield);
            eShield = Math.max(0, eShield - absorbed);
            const dmgUsedOnShield = Math.round(absorbed / shieldMult);
            rem = Math.max(0, rem - dmgUsedOnShield);
            pushFloat('enemy', eShield === 0 ? '破盾！' : `護盾 -${formatNum(absorbed)}`, 'shield');
            pushLog(
              eShield === 0
                ? `擊碎了 ${prev.enemy.name} 的護盾！`
                : `${prev.enemy.name} 護盾吸收了 ${formatNum(absorbed)} 點傷害`,
              'system'
            );
          }
          eHp = Math.max(0, eHp - rem);

          // Thorns Puppet enemy reflect gimmick
          const eReflect = eStatuses.find((s) => s.type === 'reflect' && s.value > 0);
          if (
            canTriggerReflect &&
            !skipEnemyReflectThisHit &&
            eReflect &&
            origDmg > 0 &&
            pHp > 0
          ) {
            let refDmg = Math.max(1, Math.round(origDmg * eReflect.value));
            const pShIdx = pStatuses.findIndex((s) => s.type === 'shield' && s.value > 0);
            if (pShIdx >= 0) {
              const abs = Math.min(pStatuses[pShIdx].value, refDmg);
              pStatuses[pShIdx].value -= abs;
              refDmg -= abs;
              if (abs > 0) pushFloat('player', `護盾擋反 ${formatNum(abs)}`, 'shield');
            }
            if (refDmg > 0) {
              if (pHp - refDmg <= 0 && invincibleReady) {
                invincibleReady = false;
                pHp = 1;
                pushFloat('player', '金身鎖血！', 'shield');
              } else {
                pHp = Math.max(0, pHp - refDmg);
                pushFloat('player', `反傷 -${formatNum(refDmg)}`, 'damage');
              }
            }
            pushLog(
              `${prev.enemy.name}【反震姿態】反彈 ${formatNum(Math.round(origDmg * eReflect.value))} 傷害`,
              'enemy'
            );
          }
          return rem;
        };

        // Tick enemy burn
        const eBurn = eStatuses.find((s) => s.type === 'burn');
        if (eBurn) {
          const burnDmg = Math.max(10, Math.round(eBurn.value));
          applyDamageToEnemy(burnDmg, false, undefined, false);
          pushFloat('enemy', `灼燒 -${formatNum(burnDmg)}`, 'status');
          pushLog(`真火灼燒對 ${prev.enemy.name} 造成 ${formatNum(burnDmg)} 傷害`, 'player');
        }

        // Resolve rotation slot execution helper
        const castRotationEntry = (targetIdx: number): boolean => {
          const entry = rotationSlots[targetIdx];
          if (!entry) return false;
          const baseCd = getRotationEntryCooldown(entry);
          slotCooldowns[targetIdx] = baseCd;
          lastCastSlotIndex = targetIdx;
          rotationCursor = (targetIdx + 1) % ROTATION_SLOT_COUNT;

          if (entry.kind === 'treasure') {
            const tr = ACTIVE_TREASURE_BY_ID[entry.id];
            if (!tr) return false;
            vfxType = 'artifact';
            playerMoveLabel = `法寶【${tr.name}】`;
            if (tr.ignoreReflect) skipEnemyReflectThisHit = true;

            if (tr.cleansePlayer) {
              pStatuses = pStatuses.filter((s) => s.type === 'shield' || s.type === 'heal');
              pushFloat('player', '淨化', 'status');
            }
            if (tr.healPctMaxHp) {
              const healAmt = Math.round(prev.playerMaxHp * tr.healPctMaxHp);
              pHp = Math.min(prev.playerMaxHp, pHp + healAmt);
              pushFloat('player', `回春 +${formatNum(healAmt)}`, 'heal');
            }
            if (tr.shieldPctMaxHp) {
              const shAmt = Math.round(prev.playerMaxHp * tr.shieldPctMaxHp);
              pStatuses.push({ type: 'shield', value: shAmt, turns: 2 });
              pushFloat('player', `護盾 +${formatNum(shAmt)}`, 'shield');
            }
            let brokeShieldByStrip = false;
            if (tr.shieldStripPct && eShield > 0) {
              const stripped = Math.round(eShield * tr.shieldStripPct);
              eShield = Math.max(0, eShield - stripped);
              brokeShieldByStrip = eShield === 0;
              pushFloat('enemy', brokeShieldByStrip ? '破盾！' : `碎盾 -${formatNum(stripped)}`, 'shield');
              pushLog(`【${tr.name}】震碎 ${formatNum(stripped)} 點護盾！`, 'crit');
            }
            if (tr.dmgMult > 0) {
              let mult = tr.dmgMult;
              if (tr.bonusVsBrokenOrUnshielded && (enemyArmorBroken || eShield <= 0)) {
                mult *= 1 + tr.bonusVsBrokenOrUnshielded;
                pushFloat('enemy', '破甲重創', 'crit');
              }
              const { damage, isCrit } = calculateDamage(
                curStats.atk,
                prev.enemy.def,
                mult,
                curStats.crit + 0.1,
                enemyArmorBroken || Boolean(tr.applyArmorBreakTurns),
                Math.random,
                curStats.critDmg
              );
              const prevSh = eShield;
              applyDamageToEnemy(damage, true, tr.shieldDamageMult);
              if (prevSh > 0 && eShield === 0) brokeShieldByStrip = true;
              soundFx.breakthrough(curState.muted);
              pushFloat('enemy', `${tr.shortName} -${formatNum(damage)}`, isCrit ? 'crit' : 'damage');
              pushLog(
                `祭起法寶【${tr.name}】造成 ${formatNum(damage)} ${isCrit ? '暴擊' : ''}傷害${
                  tr.ignoreReflect ? '（免疫反傷）' : ''
                }`,
                'crit'
              );
            } else {
              soundFx.tapQi(curState.muted);
              pushLog(`催動法寶【${tr.name}】施展護道玄機`, 'player');
            }
            if (tr.applyArmorBreakTurns) {
              eStatuses.push({ type: 'armorBreak', value: 0.25, turns: tr.applyArmorBreakTurns });
              pushFloat('enemy', '破甲', 'status');
            }
            if (tr.antiHealTurns) {
              eStatuses.push({ type: 'antiHeal', value: 0.65, turns: tr.antiHealTurns });
              pushFloat('enemy', '禁療', 'status');
              pushLog(`${prev.enemy.name} 陷入【禁療】2 回合，吸血衰減 65%！`, 'system');
            }
            if (tr.atkDebuffPct) {
              enemyAtkDebuffThisTurn = Math.max(enemyAtkDebuffThisTurn, tr.atkDebuffPct);
              pushLog(`【${tr.name}】壓制敵鋒，本回合敵攻下降 ${Math.round(tr.atkDebuffPct * 100)}%`, 'system');
            }
            if (tr.stunOnShieldBreak && (brokeShieldByStrip || Math.random() < (tr.stunChance ?? 0.3))) {
              eStatuses.push({ type: 'stun', value: 1, turns: tr.applyStunTurns ?? 1 });
              pushFloat('enemy', '震暈！', 'status');
              pushLog(`【${tr.name}】鐘聲震魂，${prev.enemy.name} 陷入震暈！`, 'system');
            }
            return true;
          }

          // entry.kind === 'divine'
          const dp = DIVINE_POWER_BY_ID[entry.id];
          if (!dp) return false;
          const lvl = Math.max(1, Math.min(10, curState.skillLevels?.[dp.id] ?? 1));
          const lvlScale = 1 + (lvl - 1) * 0.08;
          let mult = dp.baseMultiplier * lvlScale;
          playerMoveLabel = `《${dp.name}》`;
          vfxType =
            dp.path === 'magic'
              ? 'lightning'
              : dp.path === 'demon'
                ? 'flame'
                : dp.healPctMaxHp && !dp.detonateStacks
                  ? 'heal'
                  : 'skill';

          // Check 主輔雙修共鳴 (switching between main path & secondary path!)
          const hasSecondary =
            curState.realmIndex >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
            Boolean(curState.cultivationPath) &&
            Boolean(curState.secondaryPath) &&
            curState.secondaryPath !== curState.cultivationPath;
          const resonanceTriggered =
            hasSecondary &&
            lastCastPath !== null &&
            lastCastPath !== dp.path &&
            (dp.path === curState.cultivationPath || dp.path === curState.secondaryPath) &&
            (lastCastPath === curState.cultivationPath || lastCastPath === curState.secondaryPath);
          if (resonanceTriggered) {
            mult *= 1.12;
            pushFloat('player', '共鳴觸發', 'crit');
            pushLog(`主輔雙修共鳴觸發！【${dp.name}】威能 +12%！`, 'crit');
          }
          lastCastPath = dp.path;

          if (chargeNextMult > 0) {
            mult *= 1 + chargeNextMult;
            pushFloat('player', `蓄勢 +${Math.round(chargeNextMult * 100)}%`, 'status');
            chargeNextMult = 0;
          }
          if (dp.addStacks) {
            comboStacks += dp.addStacks;
            if (dp.path === 'magic') frostStacks += dp.addStacks;
          }
          if (dp.defStealPct) {
            eStatuses.push({ type: 'armorBreak', value: dp.defStealPct, turns: 2 });
            pushFloat('enemy', '破甲', 'status');
          }
          if (dp.atkDebuffPct) {
            enemyAtkDebuffThisTurn = Math.max(enemyAtkDebuffThisTurn, dp.atkDebuffPct);
          }
          if (dp.shieldPctMaxHp) {
            const extraResShield = resonanceTriggered ? 0.04 : 0;
            const sh = Math.round(prev.playerMaxHp * (dp.shieldPctMaxHp + extraResShield) * lvlScale);
            pStatuses.push({ type: 'shield', value: sh, turns: 2 });
            pushFloat('player', `護盾 +${formatNum(sh)}`, 'shield');
          }
          if (dp.healPctMaxHp) {
            const hl = Math.round(prev.playerMaxHp * dp.healPctMaxHp * lvlScale);
            pHp = Math.min(prev.playerMaxHp, pHp + hl);
            pushFloat('player', `+${formatNum(hl)}`, 'heal');
          }
          if (dp.invincibleOnce) {
            invincibleReady = true;
            pushFloat('player', '金身鎖血', 'shield');
          }
          if (dp.iceLightningResonance && frostStacks > 0) {
            mult *= 1.6;
            frostStacks = 0;
            pushFloat('enemy', '冰雷共鳴 1.6×', 'crit');
            pushLog('霜印引雷，觸發【冰雷共鳴 1.6×】！', 'crit');
          }

          const { damage: rawBase, isCrit } = calculateDamage(
            curStats.atk,
            prev.enemy.def,
            mult,
            curStats.crit + 0.06,
            enemyArmorBroken || Boolean(dp.defStealPct),
            Math.random,
            curStats.critDmg
          );
          let bonusTrueDmg = 0;
          if (dp.detonateStacks && comboStacks > 0) {
            const ratio = dp.path === 'sword' ? 0.35 : dp.path === 'demon' ? 0.3 : 0.25;
            bonusTrueDmg += Math.round(curStats.atk * ratio * comboStacks * lvlScale);
            pushFloat('enemy', `引爆${comboStacks}層${dp.statusTag}`, 'crit');
            comboStacks = 0;
          }
          if (dp.shieldToDamageRatio) {
            const curSh = pStatuses
              .filter((s) => s.type === 'shield' && s.value > 0)
              .reduce((acc, s) => acc + s.value, 0);
            if (curSh > 0) {
              const conv = Math.round(curSh * dp.shieldToDamageRatio);
              bonusTrueDmg += conv;
              pushFloat('enemy', `護盾轉傷 +${formatNum(conv)}`, 'crit');
            }
          }
          const finalDmg = rawBase + bonusTrueDmg;
          applyDamageToEnemy(finalDmg);
          soundFx.hit(curState.muted, isCrit);
          pushFloat('enemy', `${isCrit ? '暴擊 ' : ''}-${formatNum(finalDmg)}`, isCrit ? 'crit' : 'damage');
          pushLog(
            `出手軸【槽${targetIdx + 1}】《${dp.name}》造成 ${formatNum(finalDmg)} ${isCrit ? '暴擊' : ''}傷害`,
            isCrit ? 'crit' : 'player'
          );
          if (dp.lifestealPct && finalDmg > 0 && pHp < prev.playerMaxHp) {
            const ls = Math.max(1, Math.round(finalDmg * dp.lifestealPct));
            pHp = Math.min(prev.playerMaxHp, pHp + ls);
            pushFloat('player', `吸血 +${formatNum(ls)}`, 'heal');
          }
          if (dp.chargeNextMult) {
            chargeNextMult = dp.chargeNextMult;
          }
          return true;
        };

        // Player turn
        if (action === 'rotationStep' || action === 'rotationSlot') {
          const pickedIdx =
            action === 'rotationSlot' && typeof slotIndex === 'number'
              ? slotIndex
              : pickNextRotationSlot(rotationSlots, prev.slotCooldowns ?? [], prev.rotationCursor ?? 0);
          const ready =
            pickedIdx >= 0 &&
            Boolean(rotationSlots[pickedIdx]) &&
            ((prev.slotCooldowns?.[pickedIdx] ?? 0) <= 0);
          if (ready && castRotationEntry(pickedIdx)) {
            // handled cleanly
          } else {
            vfxType = 'slash';
            playerMoveLabel = '御劍普攻';
            const { damage, isCrit } = calculateDamage(
              curStats.atk,
              prev.enemy.def,
              1.0,
              curStats.crit,
              enemyArmorBroken,
              Math.random,
              curStats.critDmg
            );
            applyDamageToEnemy(damage);
            soundFx.hit(curState.muted, isCrit);
            pushFloat('enemy', `${isCrit ? '暴擊 ' : ''}-${formatNum(damage)}`, isCrit ? 'crit' : 'damage');
            pushLog('出手軸暫在調息冷卻，改以御劍普攻', 'system');
          }
        } else if (action === 'attack') {
          vfxType = 'slash';
          playerMoveLabel = '御劍普攻';
          const { damage, isCrit } = calculateDamage(
            curStats.atk,
            prev.enemy.def,
            1.0,
            curStats.crit,
            enemyArmorBroken,
            Math.random,
            curStats.critDmg
          );
          applyDamageToEnemy(damage);
          soundFx.hit(curState.muted, isCrit);
          pushFloat('enemy', `${isCrit ? '暴擊 ' : ''}-${formatNum(damage)}`, isCrit ? 'crit' : 'damage');
          pushLog(
            `${isCrit ? '暴擊！' : ''}御劍普攻對 ${prev.enemy.name} 造成 ${formatNum(damage)} 傷害`,
            isCrit ? 'crit' : 'player'
          );
        } else if (action === 'artifact') {
          if ((prev.artifactCooldown ?? 0) > 0) {
            vfxType = 'slash';
            playerMoveLabel = '御劍普攻';
            const { damage, isCrit } = calculateDamage(
              curStats.atk,
              prev.enemy.def,
              1.0,
              curStats.crit,
              enemyArmorBroken,
              Math.random,
              curStats.critDmg
            );
            applyDamageToEnemy(damage);
            pushFloat('enemy', `-${formatNum(damage)}`, isCrit ? 'crit' : 'damage');
            pushLog('法寶尚在調息冷卻，改以普攻斬敵', 'system');
          } else {
            vfxType = 'artifact';
            nextArtifactCooldown = 2;
            const equippedWeapon = curState.equipped.weapon
              ? curState.inventory.find((i) => i.uid === curState.equipped.weapon)
              : undefined;
            const artName = equippedWeapon?.name ?? '本命靈寶';
            playerMoveLabel = `祭起【${artName}】`;
            const { damage, isCrit } = calculateDamage(
              curStats.atk,
              prev.enemy.def,
              1.95,
              curStats.crit + 0.14,
              true,
              Math.random,
              curStats.critDmg
            );
            applyDamageToEnemy(damage);
            const shieldAmt = Math.round(prev.playerMaxHp * 0.12);
            pStatuses.push({ type: 'shield', value: shieldAmt, turns: 2 });
            eStatuses.push({ type: 'armorBreak', value: 0.2, turns: 2 });
            soundFx.breakthrough(curState.muted);
            pushFloat('enemy', `法寶重創 -${formatNum(damage)}`, 'crit');
            pushFloat('player', `護盾 +${formatNum(shieldAmt)}`, 'shield');
            pushLog(
              `祭起法寶【${artName}】，破甲貫穿造成 ${formatNum(damage)} ${isCrit ? '暴擊' : ''}傷害並凝成真罡護盾！`,
              'crit'
            );
          }
        } else if (action === 'skill' && skillId) {
          const skDef = SKILL_BY_ID[skillId];
          const owned = curState.skills.find((s) => s.id === skillId);
          if (skDef && owned && pMp >= skDef.activeCostMp) {
            pMp -= skDef.activeCostMp;
            playerMoveLabel = `《${skDef.name}》`;
            const lvlBonus = 1 + (owned.level - 1) * 0.14;
            const { damage, isCrit } = calculateDamage(
              curStats.atk,
              prev.enemy.def,
              skDef.activeDmgMult * lvlBonus,
              curStats.crit + 0.08,
              enemyArmorBroken,
              Math.random,
              curStats.critDmg
            );
            if (skDef.activeEffect === 'heal') {
              vfxType = 'heal';
              const healAmt = Math.round(prev.playerMaxHp * (skDef.activeEffectVal ?? 0.25));
              pHp = Math.min(prev.playerMaxHp, pHp + healAmt);
              pushFloat('player', `+${formatNum(healAmt)}`, 'heal');
              pushLog(`施展《${skDef.name}》，回復氣血 ${formatNum(healAmt)}`, 'player');
            } else {
              vfxType = skDef.activeEffect === 'stun' ? 'lightning' : skDef.activeEffect === 'burn' ? 'flame' : 'skill';
              applyDamageToEnemy(damage);
              soundFx.hit(curState.muted, isCrit);
              pushFloat('enemy', `${isCrit ? '暴擊 ' : ''}-${formatNum(damage)}`, isCrit ? 'crit' : 'damage');
              pushLog(
                `${isCrit ? '暴擊！' : ''}施展《${skDef.name}》，對 ${prev.enemy.name} 造成 ${formatNum(damage)} 傷害`,
                isCrit ? 'crit' : 'player'
              );
            }
            if (skDef.activeEffect === 'shield') {
              const sh = Math.round(prev.playerMaxHp * (skDef.activeEffectVal ?? 0.2));
              pStatuses.push({ type: 'shield', value: sh, turns: 2 });
              pushFloat('player', `護盾 +${formatNum(sh)}`, 'shield');
              pushLog(`獲得護體真罡 ${formatNum(sh)}`, 'system');
            } else if (skDef.activeEffect === 'burn') {
              eStatuses.push({ type: 'burn', value: curStats.atk * 0.45, turns: 3 });
              pushFloat('enemy', '灼燒', 'status');
              pushLog(`${prev.enemy.name} 陷入灼燒狀態`, 'system');
            } else if (skDef.activeEffect === 'armorBreak') {
              eStatuses.push({ type: 'armorBreak', value: 0.25, turns: 3 });
              pushFloat('enemy', '破甲', 'status');
              pushLog(`${prev.enemy.name} 護甲破碎！`, 'system');
            } else if (skDef.activeEffect === 'stun') {
              eStatuses.push({ type: 'stun', value: 1, turns: 1 });
              pushFloat('enemy', '震暈', 'status');
              pushLog(`${prev.enemy.name} 被震暈 1 回合，下回合招式將被打斷！`, 'system');
            }
          } else {
            vfxType = 'slash';
            playerMoveLabel = '御劍普攻';
            pushLog('靈力不足，改以普攻出招', 'system');
            const { damage } = calculateDamage(curStats.atk, prev.enemy.def, 1.0, curStats.crit, enemyArmorBroken);
            applyDamageToEnemy(damage);
            pushFloat('enemy', `-${formatNum(damage)}`, 'damage');
            pushLog(`普攻造成 ${formatNum(damage)} 傷害`, 'player');
          }
        } else if (action === 'beast') {
          const deployed = curState.beasts.find((b) => b.deployed);
          const bDef = deployed ? BEAST_BY_ID[deployed.defId] : undefined;
          if (deployed && bDef && pMp >= 15) {
            vfxType = 'beast';
            playerMoveLabel = `靈獸【${bDef.name}】`;
            pMp -= 15;
            const { damage } = calculateDamage(
              curStats.atk * 1.1,
              prev.enemy.def,
              bDef.skillMult,
              curStats.crit,
              enemyArmorBroken
            );
            applyDamageToEnemy(damage);
            soundFx.hit(curState.muted, true);
            pushFloat('enemy', `${bDef.name} -${formatNum(damage)}`, 'beast');
            pushLog(
              `靈獸「${bDef.name}」施展【${bDef.skillName}】，造成 ${formatNum(damage)} 傷害！`,
              'beast'
            );
            if (bDef.skillEffect === 'heal') {
              const healAmt = Math.round(prev.playerMaxHp * 0.22);
              pHp = Math.min(prev.playerMaxHp, pHp + healAmt);
              pushFloat('player', `+${formatNum(healAmt)}`, 'heal');
              pushLog(`靈獸瑞氣為你回復 ${formatNum(healAmt)} 氣血`, 'beast');
            } else if (bDef.skillEffect === 'shield') {
              pStatuses.push({ type: 'shield', value: Math.round(prev.playerMaxHp * 0.26), turns: 2 });
              pushFloat('player', '龜甲護盾', 'shield');
            } else if (bDef.skillEffect === 'burn') {
              eStatuses.push({ type: 'burn', value: curStats.atk * 0.55, turns: 3 });
            } else if (bDef.skillEffect === 'stun') {
              eStatuses.push({ type: 'stun', value: 1, turns: 1 });
            }
          } else {
            playerMoveLabel = '御劍警戒';
            pushLog('靈力不足或無出戰靈獸', 'system');
          }
        } else if (action === 'heal') {
          vfxType = 'heal';
          playerMoveLabel = '調息回氣';
          const healAmt = Math.round(prev.playerMaxHp * 0.28);
          pHp = Math.min(prev.playerMaxHp, pHp + healAmt);
          pMp = Math.min(prev.playerMaxMp, pMp + 20);
          soundFx.tapQi(curState.muted);
          pushFloat('player', `+${formatNum(healAmt)}`, 'heal');
          pushLog(`調息凝神，回復氣血 ${formatNum(healAmt)} 與靈力 20`, 'player');
        }

        // Demon path + XianYuan companion lifesteal (魔修／仙緣吸血)
        const totalLifestealPct = (curStats.pathLifestealPct ?? 0) + (curStats.companionLifestealPct ?? 0);
        if (totalLifestealPct > 0 && playerHitDamage > 0 && pHp < prev.playerMaxHp) {
          const stealAmt = Math.max(1, Math.round((playerHitDamage * totalLifestealPct) / 100));
          pHp = Math.min(prev.playerMaxHp, pHp + stealAmt);
          pushFloat('player', `噬血 +${formatNum(stealAmt)}`, 'heal');
          pushLog(`魔道／幽冥共鳴汲取精元，回復氣血 ${formatNum(stealAmt)}`, 'player');
        }

        // Trigger Enrage transition when crossing 50% HP for enrage/outerDemon bosses
        if (
          !eEnraged &&
          eHp > 0 &&
          (prev.enemy.mechanic === 'enrage' || prev.enemy.mechanic === 'outerDemon') &&
          eHp / Math.max(1, prev.enemyMaxHp) <= 0.5
        ) {
          eEnraged = true;
          pushFloat('enemy', '狂暴！', 'crit');
          pushLog(`⚠ ${prev.enemy.name} 氣血驟降，進入【狂暴】狀態，攻擊提升 40%！`, 'crit');
        }

        // Check enemy defeated
        if (eHp <= 0) {
          const isHeartTower = prev.mode === 'heartTower';
          const htFloor = prev.heartTowerFloor ?? prev.enemy.heartTowerFloor ?? 1;
          const isHtFirstClear =
            isHeartTower &&
            !prev.isPractice &&
            htFloor > (curState.heartTowerFloor ?? 0) &&
            !(curState.heartTowerClaimedFloors ?? []).includes(htFloor);
          const htRewards = isHtFirstClear ? getHeartTowerFirstClearRewards(htFloor) : null;

          const dropEquip = isHeartTower
            ? undefined
            : Math.random() < (prev.enemy.isBoss ? 0.9 : 0.45)
              ? createEquipment(prev.enemy.dropRarity, curState.realmIndex)
              : undefined;
          const isTowerKing = prev.mode === 'tower' && (prev.towerFloor ?? 1) % 10 === 0;
          const jadeReward = isHeartTower
            ? htRewards?.jade ?? 0
            : prev.mode === 'tower'
              ? 40 + (prev.towerFloor ?? 1) * (isTowerKing ? 15 : 6)
              : prev.mode === 'demonArray'
                ? 110
                : prev.mode === 'tribulation'
                  ? 160
                  : prev.mode === 'worldBoss'
                    ? 200
                    : prev.mode === 'outerDemon'
                      ? 380
                      : prev.enemy.isBoss
                        ? 30
                        : 8;
          const pillsReward = isHeartTower
            ? htRewards?.pills ?? 0
            : prev.mode === 'tribulation'
              ? 4
              : isTowerKing
                ? 3
                : prev.enemy.isBoss
                  ? 1
                  : 0;
          const tribulationPillsReward = prev.mode === 'tribulation' ? 2 : 0;
          const starUpStonesReward =
            prev.mode === 'tower'
              ? isTowerKing
                ? 12
                : 2
              : prev.mode === 'demonArray'
                ? 8
                : prev.mode === 'outerDemon'
                  ? 15
                  : 0;
          const skillScrollsReward =
            prev.mode === 'demonArray'
              ? 6
              : prev.mode === 'tribulation'
                ? 8
                : prev.mode === 'outerDemon'
                  ? 12
                  : 0;
          const mythicShardsReward = isHeartTower
            ? htRewards?.mythicShards ?? 0
            : prev.mode === 'outerDemon'
              ? 6
              : prev.mode === 'worldBoss'
                ? 2
                : 0;
          const starSandReward = isHeartTower ? htRewards?.starSand ?? 0 : 0;
          const daoPointsReward = isHeartTower ? htRewards?.daoPoints ?? 0 : 0;
          const htEnhanceStones = isHeartTower ? htRewards?.enhanceStones ?? 0 : 0;
          const isRankingWin = prev.mode === 'ranking';
          const targetRank = prev.rankTargetRank ?? 101;
          const isGiantSlayer = isRankingWin && (prev.rankTargetPower ?? 0) > curStats.combatPower;
          const nextOuterClears =
            prev.mode === 'outerDemon' ? (curState.outerDemonClears ?? 0) + 1 : curState.outerDemonClears ?? 0;
          const newlyUnlockedAch =
            prev.mode === 'outerDemon'
              ? OUTER_DEMON_ACHIEVEMENTS.find(
                  (a) => nextOuterClears >= a.clearsRequired && !curState.achievements.includes(a.id)
                )
              : undefined;

          const rewards: BattleState['rewards'] = {
            exp: isHeartTower ? (isHtFirstClear ? prev.enemy.expReward : 0) : prev.enemy.expReward,
            stones: isHeartTower ? (htRewards?.stones ?? 0) : prev.enemy.stoneReward,
            jade: jadeReward,
            herbs: isHeartTower ? (isHtFirstClear ? prev.enemy.herbReward : 0) : prev.enemy.herbReward,
            ores: isHeartTower ? (isHtFirstClear ? prev.enemy.oreReward : 0) : prev.enemy.oreReward,
            pills: pillsReward,
            tribulationPills: tribulationPillsReward || undefined,
            starUpStones: starUpStonesReward || undefined,
            skillScrolls: skillScrollsReward || undefined,
            mythicShards: mythicShardsReward || undefined,
            starSand: starSandReward || undefined,
            daoPoints: daoPointsReward || undefined,
            isFirstClear: isHeartTower ? isHtFirstClear : undefined,
            achievementUnlocked: newlyUnlockedAch?.name,
            equip: dropEquip,
          };

          setState((gs) => {
            const nextInv = dropEquip ? [dropEquip, ...gs.inventory] : gs.inventory;
            const nextAchievements =
              newlyUnlockedAch && !gs.achievements.includes(newlyUnlockedAch.id)
                ? [...gs.achievements, newlyUnlockedAch.id]
                : gs.achievements;
            const nextTitlesSet = new Set(gs.unlockedTitles);
            if (newlyUnlockedAch) nextTitlesSet.add(newlyUnlockedAch.titleReward);
            const nextBestRank = isRankingWin
              ? Math.min(gs.rankBestPosition ?? 101, targetRank)
              : gs.rankBestPosition ?? 101;
            const nextOverrideRank = isRankingWin
              ? Math.min(gs.rankOverridePosition ?? 101, targetRank)
              : gs.rankOverridePosition ?? 101;
            if (isRankingWin) {
              if (nextBestRank <= 100) nextTitlesSet.add('百強新秀');
              if (nextBestRank <= 10) nextTitlesSet.add('十方劍魁');
              if (nextBestRank === 1) nextTitlesSet.add('獨斷萬古');
              if (isGiantSlayer) nextTitlesSet.add('越階屠神');
            }
            const nextTitles = Array.from(nextTitlesSet);
            const prevHtClaimed = gs.heartTowerClaimedFloors ?? [];
            const nextHtClaimed =
              isHtFirstClear && !prevHtClaimed.includes(htFloor)
                ? [...prevHtClaimed, htFloor]
                : prevHtClaimed;
            return {
              ...gs,
              exp: gs.exp + rewards.exp,
              towerFloor: prev.mode === 'tower' ? gs.towerFloor + 1 : gs.towerFloor,
              heartTowerFloor: isHtFirstClear
                ? Math.max(gs.heartTowerFloor ?? 0, htFloor)
                : gs.heartTowerFloor ?? 0,
              heartTowerClaimedFloors: nextHtClaimed,
              daoPoints: (gs.daoPoints ?? 0) + daoPointsReward,
              tribulationStage: prev.mode === 'tribulation' ? gs.tribulationStage + 1 : gs.tribulationStage,
              demonArrayAttemptsUsed:
                prev.mode === 'demonArray'
                  ? Math.min(DEMON_ARRAY_DAILY_LIMIT, (gs.demonArrayAttemptsUsed ?? 0) + 1)
                  : gs.demonArrayAttemptsUsed ?? 0,
              worldBossDamageToday:
                prev.mode === 'worldBoss'
                  ? gs.worldBossDamageToday + totalDealt
                  : gs.worldBossDamageToday,
              worldBossBestSingleDamage:
                prev.mode === 'worldBoss'
                  ? Math.max(gs.worldBossBestSingleDamage ?? 0, totalDealt)
                  : gs.worldBossBestSingleDamage ?? 0,
              worldBossRemainingHp:
                prev.mode === 'worldBoss'
                  ? Math.max(0, gs.worldBossRemainingHp - totalDealt)
                  : gs.worldBossRemainingHp,
              outerDemonClears:
                prev.mode === 'outerDemon' ? (gs.outerDemonClears ?? 0) + 1 : gs.outerDemonClears ?? 0,
              rankChallengesUsed: isRankingWin
                ? (gs.rankChallengesUsed ?? 0) + 1
                : gs.rankChallengesUsed ?? 0,
              rankChallengesTotal: isRankingWin
                ? (gs.rankChallengesTotal ?? 0) + 1
                : gs.rankChallengesTotal ?? 0,
              rankWinsTotal: isRankingWin ? (gs.rankWinsTotal ?? 0) + 1 : gs.rankWinsTotal ?? 0,
              giantSlayerWins: isGiantSlayer ? (gs.giantSlayerWins ?? 0) + 1 : gs.giantSlayerWins ?? 0,
              rankBestPosition: nextBestRank,
              rankOverridePosition: nextOverrideRank,
              achievements: nextAchievements,
              unlockedTitles: nextTitles,
              activeTitle: newlyUnlockedAch ? newlyUnlockedAch.titleReward : gs.activeTitle,
              inventory: nextInv,
              resources: {
                ...gs.resources,
                spiritStones: gs.resources.spiritStones + rewards.stones,
                immortalJade: gs.resources.immortalJade + rewards.jade,
                herbs: gs.resources.herbs + rewards.herbs,
                ores: gs.resources.ores + rewards.ores,
                breakthroughPills: gs.resources.breakthroughPills + rewards.pills,
                enhanceStones:
                  gs.resources.enhanceStones +
                  (prev.mode === 'tower' ? (isTowerKing ? 18 : 4) : htEnhanceStones),
                starUpStones: (gs.resources.starUpStones ?? 0) + starUpStonesReward,
                skillScrolls: (gs.resources.skillScrolls ?? 0) + skillScrollsReward,
                mythicShards: (gs.resources.mythicShards ?? 0) + mythicShardsReward,
                starSand: (gs.resources.starSand ?? 0) + starSandReward,
                tribulationPills: (gs.resources.tribulationPills ?? 0) + tribulationPillsReward,
                rankTokens: (gs.resources.rankTokens ?? 0) + (isRankingWin ? 1 : 0),
              },
            };
          });
          soundFx.breakthrough(curState.muted);
          pushLog(
            isHeartTower && !isHtFirstClear
              ? `演練擊破【${prev.enemy.name}】（非首通，無重複獎勵）`
              : `戰勝【${prev.enemy.name}】！獲得修為 +${formatNum(rewards.exp)}、靈石 +${formatNum(rewards.stones)}${
                  starSandReward > 0 ? `、星砂 ×${starSandReward}` : ''
                }${newlyUnlockedAch ? ` · 解鎖成就「${newlyUnlockedAch.name}」` : ''}`,
            'system'
          );
          return {
            ...prev,
            playerHp: pHp,
            playerMp: pMp,
            enemyHp: 0,
            enemyShield: 0,
            enemyEnraged: eEnraged,
            totalDamageDealt: totalDealt,
            playerStatuses: pStatuses,
            enemyStatuses: eStatuses,
            phase: 'victory',
            rewards,
            logs: logs.slice(0, 14),
            lastShake: 'enemy',
            vfxType,
            vfxSeq: (prev.vfxSeq ?? 0) + 1,
            floats,
            artifactCooldown: nextArtifactCooldown,
            slotCooldowns,
            rotationCursor,
            lastCastSlotIndex,
            lastCastPath,
            comboStacks,
            frostStacks,
            chargeNextMult,
            invincibleReady,
            lastMoveBanner: `我方 ${playerMoveLabel} · 一擊鎮壓 ${prev.enemy.name}！`,
          };
        }

        // Enemy turn — executes the telegraphed nextIntent!
        const enemyStunned = eStatuses.some((s) => s.type === 'stun');
        let lastShake: BattleState['lastShake'] = 'enemy';
        const intent = prev.nextIntent;
        if (enemyStunned) {
          pushFloat('enemy', '打斷！', 'status');
          pushLog(`${prev.enemy.name} 處於震暈狀態，【${intent.name}】被打斷！`, 'system');
        } else {
          if (intent.effect === 'shield') {
            const pct = prev.enemy.mechanic === 'armoredTortoise' ? 0.3 : 0.16;
            const shieldAmt = Math.round(prev.enemyMaxHp * pct);
            eShield += shieldAmt;
            pushFloat('enemy', `護盾 +${formatNum(shieldAmt)}`, 'shield');
            pushLog(`${prev.enemy.name} 施展【${intent.name}】，凝聚 ${formatNum(shieldAmt)} 點護盾！`, 'enemy');
          }
          if (intent.effect === 'reflect') {
            eStatuses = eStatuses.filter((s) => s.type !== 'reflect');
            eStatuses.push({ type: 'reflect', value: 0.38, turns: 2 });
            pushFloat('enemy', '反傷姿態', 'status');
            pushLog(`${prev.enemy.name} 展開【${intent.name}】，38% 反傷持續 2 回合！`, 'enemy');
          }
          const { damage: rawDmg } = calculateDamage(
            Math.max(1, Math.round(prev.enemy.atk * (1 - enemyAtkDebuffThisTurn))),
            curStats.def,
            intent.mult,
            0.08,
            false
          );
          let remaining = rawDmg;
          let absorbedByPlayerShield = 0;
          const shieldIdx = pStatuses.findIndex((s) => s.type === 'shield' && s.value > 0);
          if (shieldIdx >= 0) {
            const absorbed = Math.min(pStatuses[shieldIdx].value, remaining);
            absorbedByPlayerShield = absorbed;
            pStatuses[shieldIdx].value -= absorbed;
            remaining -= absorbed;
            pushFloat('player', `抵擋 ${formatNum(absorbed)}`, 'shield');
            pushLog(`護體真罡抵擋 ${formatNum(absorbed)} 傷害`, 'system');
          }
          if (pHp - remaining <= 0 && invincibleReady) {
            invincibleReady = false;
            pHp = 1;
            pushFloat('player', '金身鎖血！', 'shield');
            pushLog('觸發金身鎖血，留得一線生機！', 'crit');
          } else {
            pHp = Math.max(0, pHp - remaining);
          }
          if (remaining > 0) pushFloat('player', `-${formatNum(remaining)}`, 'damage');

          // Blood Fiend lifesteal gimmick (blocked by player shield, reduced by antiHeal)
          if (prev.enemy.mechanic === 'bloodFiend' || intent.effect === 'lifesteal') {
            if (absorbedByPlayerShield > 0) {
              pushFloat('enemy', '盾阻噬血', 'shield');
              pushLog(`護盾阻斷了 ${prev.enemy.name} 的噬血恢復！`, 'system');
            } else if (remaining > 0) {
              const antiHeal = eStatuses.find((s) => s.type === 'antiHeal');
              const baseSteal = remaining * 0.55;
              const stealAmt = Math.max(1, Math.round(antiHeal ? baseSteal * (1 - antiHeal.value) : baseSteal));
              eHp = Math.min(prev.enemyMaxHp, eHp + stealAmt);
              pushFloat(
                'enemy',
                antiHeal ? `禁療噬血 +${formatNum(stealAmt)}` : `噬血 +${formatNum(stealAmt)}`,
                antiHeal ? 'status' : 'crit'
              );
              pushLog(
                `${prev.enemy.name} 命中無護盾目標，汲取氣血 +${formatNum(stealAmt)}${
                  antiHeal ? '（受禁療壓制 -65%）' : ''
                }`,
                'enemy'
              );
            }
          }
          if (intent.effect === 'burn' && remaining > 0) {
            pushLog(`${prev.enemy.name} 的灼熱魔焰灼燒你的經脈！`, 'enemy');
          }
          lastShake = 'player';
          pushLog(
            `${prev.enemy.name} 施展【${intent.name}】，造成 ${formatNum(remaining)} 傷害`,
            'enemy'
          );

          // Body path damage reflection (體修反傷)
          if ((curStats.pathReflectPct ?? 0) > 0 && rawDmg > 0 && pHp > 0 && eHp > 1) {
            const reflectDmg = Math.max(1, Math.round((rawDmg * curStats.pathReflectPct) / 100));
            const actualReflect = Math.min(eHp - 1, reflectDmg);
            if (actualReflect > 0) {
              eHp -= actualReflect;
              totalDealt += actualReflect;
              pushFloat('enemy', `反傷 -${formatNum(actualReflect)}`, 'damage');
              pushLog(`荒古霸體反震 ${prev.enemy.name} ${formatNum(actualReflect)} 傷害！`, 'player');
            }
          }
        }

        // Buddha path turn sustain (佛修護盾與佛光回血)
        if (pHp > 0) {
          if ((curStats.pathTurnHealPct ?? 0) > 0 && pHp < prev.playerMaxHp) {
            const bHeal = Math.max(1, Math.round((prev.playerMaxHp * curStats.pathTurnHealPct) / 100));
            pHp = Math.min(prev.playerMaxHp, pHp + bHeal);
            pushFloat('player', `佛光 +${formatNum(bHeal)}`, 'heal');
            pushLog(`佛門慈光沐浴，回復氣血 ${formatNum(bHeal)}`, 'player');
          }
          if ((curStats.pathTurnShieldPct ?? 0) > 0) {
            const bShield = Math.max(1, Math.round((prev.playerMaxHp * curStats.pathTurnShieldPct) / 100));
            pStatuses.push({ type: 'shield', value: bShield, turns: 2 });
            pushFloat('player', `金剛盾 +${formatNum(bShield)}`, 'shield');
          }
        }

        // Decrement status durations
        pStatuses = pStatuses
          .map((s) => ({ ...s, turns: s.turns - 1 }))
          .filter((s) => s.turns > 0 && (s.type !== 'shield' || s.value > 0));
        eStatuses = eStatuses
          .map((s) => ({ ...s, turns: s.turns - 1 }))
          .filter((s) => s.turns > 0);

        const nextTurn = prev.turn + 1;
        const nextIntent = getEnemyNextIntent(prev.enemy, nextTurn, eHp, prev.enemyMaxHp);

        if (pHp <= 0) {
          if (prev.mode === 'worldBoss') {
            const bonusStones = Math.max(400, Math.round(totalDealt * 0.12));
            setState((gs) => ({
              ...gs,
              worldBossDamageToday: gs.worldBossDamageToday + totalDealt,
              worldBossBestSingleDamage: Math.max(gs.worldBossBestSingleDamage ?? 0, totalDealt),
              worldBossRemainingHp: Math.max(0, gs.worldBossRemainingHp - totalDealt),
              resources: {
                ...gs.resources,
                spiritStones: gs.resources.spiritStones + bonusStones,
                immortalJade: gs.resources.immortalJade + 40,
              },
            }));
          } else if (prev.mode === 'demonArray') {
            setState((gs) => ({
              ...gs,
              demonArrayAttemptsUsed: Math.min(DEMON_ARRAY_DAILY_LIMIT, (gs.demonArrayAttemptsUsed ?? 0) + 1),
            }));
          } else if (prev.mode === 'ranking') {
            setState((gs) => ({
              ...gs,
              rankChallengesUsed: (gs.rankChallengesUsed ?? 0) + 1,
              rankChallengesTotal: (gs.rankChallengesTotal ?? 0) + 1,
            }));
          }
          pushLog(`氣血耗盡，本次總傷害 ${formatNum(totalDealt)}，暫且撤回洞府調息。`, 'system');
          return {
            ...prev,
            playerHp: 0,
            playerMp: pMp,
            enemyHp: eHp,
            enemyShield: eShield,
            enemyEnraged: eEnraged,
            totalDamageDealt: totalDealt,
            nextIntent,
            playerStatuses: pStatuses,
            enemyStatuses: eStatuses,
            phase: 'defeat',
            logs: logs.slice(0, 14),
            lastShake: 'player',
            vfxType,
            vfxSeq: (prev.vfxSeq ?? 0) + 1,
            floats,
            artifactCooldown: nextArtifactCooldown,
            lastMoveBanner: `${prev.enemy.name} 施展【${intent.name}】壓境`,
          };
        }

        return {
          ...prev,
          playerHp: pHp,
          playerMp: pMp,
          enemyHp: eHp,
          enemyShield: eShield,
          enemyEnraged: eEnraged,
          totalDamageDealt: totalDealt,
          nextIntent,
          playerStatuses: pStatuses,
          enemyStatuses: eStatuses,
          turn: nextTurn,
          logs: logs.slice(0, 14),
          lastShake,
          vfxType,
          vfxSeq: (prev.vfxSeq ?? 0) + 1,
          floats,
          artifactCooldown: nextArtifactCooldown,
          slotCooldowns,
          rotationCursor,
          lastCastSlotIndex,
          lastCastPath,
          comboStacks,
          frostStacks,
          chargeNextMult,
          invincibleReady,
          lastMoveBanner: `我方 ${playerMoveLabel} · ${
            enemyStunned ? `${prev.enemy.name} 被震暈` : `${prev.enemy.name}【${intent.name}】`
          }`,
        };
      });
    },
    [showToast]
  );

  const applyEventChoice = useCallback((choice: WorldEventChoice) => {
    const cur = stateRef.current;
    if (choice.costStones && cur.resources.spiritStones < choice.costStones) {
      return { ok: false, text: `靈石不足，需 ${formatNum(choice.costStones)} 靈石。` };
    }
    if (choice.costJade && cur.resources.immortalJade < choice.costJade) {
      return { ok: false, text: `仙玉不足，需 ${formatNum(choice.costJade)} 仙玉。` };
    }
    const drop = choice.reward.equipRarity
      ? createEquipment(choice.reward.equipRarity, cur.realmIndex)
      : undefined;
    setState((prev) => ({
      ...prev,
      exp: prev.exp + (choice.reward.exp ?? 0),
      inventory: drop ? [drop, ...prev.inventory] : prev.inventory,
      resources: {
        ...prev.resources,
        spiritStones: Math.max(0, prev.resources.spiritStones - (choice.costStones ?? 0)) + (choice.reward.stones ?? 0),
        immortalJade: Math.max(0, prev.resources.immortalJade - (choice.costJade ?? 0)) + (choice.reward.jade ?? 0),
        breakthroughPills: prev.resources.breakthroughPills + (choice.reward.pills ?? 0),
        herbs: prev.resources.herbs + (choice.reward.herbs ?? 0),
        ores: prev.resources.ores + (choice.reward.ores ?? 0),
        beastEggs: prev.resources.beastEggs + (choice.reward.beastEggs ?? 0),
      },
    }));
    soundFx.tapQi(cur.muted);
    return {
      ok: true,
      text: `${choice.outcomeText}${drop ? ` 獲得【${RARITY_META[drop.rarity].label}・${drop.name}】！` : ''}`,
    };
  }, []);

  // Cave & Building upgrades
  const upgradeBuilding = useCallback(
    (buildingId: BuildingDefinition['id']) => {
      const cur = stateRef.current;
      const def = BUILDINGS_DATA.find((b) => b.id === buildingId);
      if (!def) return;
      const level = cur.buildings[buildingId] ?? 1;
      if (level >= def.maxLevel) {
        showToast(`${def.name} 已達滿級`);
        return;
      }
      const cost = getBuildingUpgradeCost(buildingId, level);
      if (cur.resources.spiritStones < cost) {
        showToast(`靈石不足，升級需 ${formatNum(cost)}`);
        return;
      }
      soundFx.stamp(cur.muted);
      setState((prev) => ({
        ...prev,
        buildings: { ...prev.buildings, [buildingId]: level + 1 },
        resources: { ...prev.resources, spiritStones: prev.resources.spiritStones - cost },
      }));
      showToast(`${def.name} 升至 Lv.${level + 1}`);
    },
    [showToast]
  );

  const upgradeSkill = useCallback(
    (skillId: string) => {
      const cur = stateRef.current;
      const def = SKILL_BY_ID[skillId];
      const owned = cur.skills.find((s) => s.id === skillId);
      if (!def || !owned) return;
      const cost = Math.round(def.upgradeCostBase * Math.pow(1.45, owned.level - 1));
      if (cur.resources.spiritStones < cost) {
        showToast(`靈石不足，參悟需 ${formatNum(cost)}`);
        return;
      }
      soundFx.tapQi(cur.muted);
      setState((prev) => ({
        ...prev,
        resources: { ...prev.resources, spiritStones: prev.resources.spiritStones - cost },
        skills: prev.skills.map((s) => (s.id === skillId ? { ...s, level: s.level + 1 } : s)),
      }));
      showToast(`《${def.name}》參悟至 Lv.${owned.level + 1}`);
    },
    [showToast]
  );

  const toggleEquipSkill = useCallback(
    (skillId: string) => {
      setState((prev) => {
        const target = prev.skills.find((s) => s.id === skillId);
        if (!target) return prev;
        if (!target.equipped && prev.skills.filter((s) => s.equipped).length >= 3) {
          showToast('戰鬥中最多同時裝備 3 門功法');
          return prev;
        }
        return {
          ...prev,
          skills: prev.skills.map((s) => (s.id === skillId ? { ...s, equipped: !s.equipped } : s)),
        };
      });
    },
    [showToast]
  );

  const hatchBeastEgg = useCallback(() => {
    const cur = stateRef.current;
    if (cur.resources.beastEggs <= 0) {
      showToast('暫無靈獸蛋');
      return;
    }
    const r = Math.random();
    const chosen =
      r < 0.08
        ? BEASTS_DATA[Math.floor(Math.random() * 3)]
        : r < 0.3
          ? BEAST_BY_ID['beast_baize']
          : r < 0.6
            ? BEAST_BY_ID['beast_qingluan']
            : BEAST_BY_ID['beast_xuanhu'];
    const nextBeast = {
      uid: `beast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      defId: chosen.id,
      level: 1,
      exp: 0,
      evolvedTier: 0,
      deployed: cur.beasts.every((b) => !b.deployed),
    };
    soundFx.breakthrough(cur.muted);
    setState((prev) => ({
      ...prev,
      beasts: [nextBeast, ...prev.beasts],
      resources: { ...prev.resources, beastEggs: Math.max(0, prev.resources.beastEggs - 1) },
    }));
    showToast(`靈蛋孵化成功！獲得【${RARITY_META[chosen.rarity].label}・${chosen.name}】`);
  }, [showToast]);

  const feedBeast = useCallback(
    (uid: string) => {
      const cur = stateRef.current;
      if (cur.resources.beastFeed < 10) {
        showToast('靈獸口糧不足（需 10 份）');
        return;
      }
      soundFx.tapQi(cur.muted);
      setState((prev) => ({
        ...prev,
        resources: { ...prev.resources, beastFeed: prev.resources.beastFeed - 10 },
        beasts: prev.beasts.map((b) => {
          if (b.uid !== uid) return b;
          const nextExp = b.exp + 40;
          const need = b.level * 50;
          if (nextExp >= need) {
            return { ...b, level: b.level + 1, exp: nextExp - need };
          }
          return { ...b, exp: nextExp };
        }),
      }));
      showToast('靈獸進食欣喜，親密與道行精進');
    },
    [showToast]
  );

  const evolveBeast = useCallback(
    (uid: string) => {
      const cur = stateRef.current;
      const target = cur.beasts.find((b) => b.uid === uid);
      if (!target) return;
      if (target.evolvedTier >= 3) {
        showToast('靈獸已達最高進化階段');
        return;
      }
      const needStones = 1500 * (target.evolvedTier + 1);
      if (cur.resources.spiritStones < needStones) {
        showToast(`進化需 ${formatNum(needStones)} 靈石`);
        return;
      }
      soundFx.breakthrough(cur.muted);
      setState((prev) => ({
        ...prev,
        resources: { ...prev.resources, spiritStones: prev.resources.spiritStones - needStones },
        beasts: prev.beasts.map((b) => (b.uid === uid ? { ...b, evolvedTier: b.evolvedTier + 1 } : b)),
      }));
      showToast('神獸血脈覺醒，成功進階！');
    },
    [showToast]
  );

  const deployBeast = useCallback((uid: string) => {
    soundFx.stamp(stateRef.current.muted);
    setState((prev) => ({
      ...prev,
      beasts: prev.beasts.map((b) => ({ ...b, deployed: b.uid === uid })),
    }));
    showToast('已更換出戰靈獸');
  }, [showToast]);

  // Bag / Equipment
  const equipItem = useCallback((uid: string) => {
    const cur = stateRef.current;
    const item = cur.inventory.find((i) => i.uid === uid);
    if (!item) return;
    soundFx.stamp(cur.muted);
    setState((prev) => ({
      ...prev,
      equipped: { ...prev.equipped, [item.slot]: item.uid },
    }));
    showToast(`已裝備【${item.name}】`);
  }, [showToast]);

  const unequipSlot = useCallback((slot: EquipSlot) => {
    setState((prev) => {
      const next = { ...prev.equipped };
      delete next[slot];
      return { ...prev, equipped: next };
    });
  }, []);

  const autoEquipBest = useCallback(() => {
    const cur = stateRef.current;
    const plan = computeAutoEquipPlan(cur);
    if (plan.changedCount === 0) {
      soundFx.stamp(cur.muted);
      showToast('當前已為最佳裝備');
      return 0;
    }
    soundFx.stamp(cur.muted);
    const savedAt = Date.now();
    const nextSaved: GameState = {
      ...cur,
      equipped: plan.nextEquipped,
      lastSavedAt: savedAt,
    };
    setState((prev) => {
      const latestPlan = computeAutoEquipPlan(prev);
      if (latestPlan.changedCount === 0) return prev;
      return {
        ...prev,
        equipped: latestPlan.nextEquipped,
        lastSavedAt: Date.now(),
      };
    });
    void saveGameState(nextSaved);
    showToast(`已自動更換 ${plan.changedCount} 件更強裝備`);
    return plan.changedCount;
  }, [showToast]);

  const enhanceItem = useCallback((uid: string) => {
    const cur = stateRef.current;
    const item = cur.inventory.find((i) => i.uid === uid);
    if (!item) return;
    const cost = getEnhanceCost(item);
    if (cur.resources.spiritStones < cost.stones || cur.resources.enhanceStones < cost.enhanceStones) {
      showToast(`強化需 ${formatNum(cost.stones)} 靈石與 ${cost.enhanceStones} 淬煉石`);
      return;
    }
    soundFx.hit(cur.muted, false);
    setState((prev) => ({
      ...prev,
      resources: {
        ...prev.resources,
        spiritStones: prev.resources.spiritStones - cost.stones,
        enhanceStones: prev.resources.enhanceStones - cost.enhanceStones,
      },
      inventory: prev.inventory.map((i) => (i.uid === uid ? { ...i, level: i.level + 1 } : i)),
    }));
    showToast(`${item.name} 強化至 +${item.level + 1}`);
  }, [showToast]);

  const starUpItem = useCallback((uid: string) => {
    const cur = stateRef.current;
    const item = cur.inventory.find((i) => i.uid === uid);
    if (!item) return;
    if (item.stars >= 5) {
      showToast('已達五星圓滿');
      return;
    }
    const needOres = 8 * (item.stars + 1);
    if (cur.resources.ores < needOres) {
      showToast(`升星需 ${needOres} 玄鐵靈礦`);
      return;
    }
    soundFx.breakthrough(cur.muted);
    setState((prev) => ({
      ...prev,
      resources: { ...prev.resources, ores: prev.resources.ores - needOres },
      inventory: prev.inventory.map((i) => (i.uid === uid ? { ...i, stars: i.stars + 1 } : i)),
    }));
    showToast(`${item.name} 升至 ${item.stars + 1} 星！`);
  }, [showToast]);

  const decomposeItem = useCallback((uid: string) => {
    const cur = stateRef.current;
    const isEquipped = Object.values(cur.equipped).includes(uid);
    if (isEquipped) {
      showToast('請先卸下已裝備法寶');
      return;
    }
    const item = cur.inventory.find((i) => i.uid === uid);
    if (!item) return;
    const stones = getDecomposeValue(item);
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((i) => i.uid !== uid),
      resources: {
        ...prev.resources,
        spiritStones: prev.resources.spiritStones + stones,
        enhanceStones: prev.resources.enhanceStones + 2,
      },
    }));
    showToast(`分解獲得靈石 +${formatNum(stones)}、淬煉石 +2`);
  }, [showToast]);

  const decomposeCommonItems = useCallback(() => {
    const cur = stateRef.current;
    const equippedSet = new Set(Object.values(cur.equipped));
    const toRemove = cur.inventory.filter(
      (i) => !equippedSet.has(i.uid) && (i.rarity === 'common' || i.rarity === 'uncommon')
    );
    if (toRemove.length === 0) {
      showToast('無可分解的普通/精良閒置法寶');
      return;
    }
    const stones = toRemove.reduce((sum, i) => sum + getDecomposeValue(i), 0);
    const removeIds = new Set(toRemove.map((i) => i.uid));
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((i) => !removeIds.has(i.uid)),
      resources: {
        ...prev.resources,
        spiritStones: prev.resources.spiritStones + stones,
        enhanceStones: prev.resources.enhanceStones + toRemove.length * 2,
      },
    }));
    showToast(`已一鍵分解 ${toRemove.length} 件法寶，獲得靈石 +${formatNum(stones)}`);
  }, [showToast]);

  // Voucher Shop & VIP
  const buyVoucherPack = useCallback(
    (packId: string) => {
      const cur = stateRef.current;
      const pack = VOUCHER_PACKS.find((p) => p.id === packId);
      if (!pack) return;
      if (pack.limitType === 'once' && cur.firstChargeUsed[pack.id]) {
        showToast('此首充禮包已領取');
        return;
      }
      if (pack.id === 'card_monthly' && cur.monthlyCardActive) {
        showToast('清風月卡已啟用');
        return;
      }
      if (pack.id === 'card_lifetime' && cur.lifetimeCardActive) {
        showToast('九霄終身卡已永久啟用');
        return;
      }
      if (pack.id === 'pass_xiantu' && cur.battlePassActive) {
        showToast('仙途戰令已解鎖');
        return;
      }
      if (cur.resources.vouchers < pack.costVouchers) {
        showToast('代金券不足，可點右上角「天道」免費發放');
        return;
      }

      const isFirstDouble = pack.category === 'direct' && !cur.doubleDirectUsed[pack.id];
      const bonusJade = isFirstDouble ? pack.bonusJade ?? 0 : 0;
      const totalJade = pack.jadeReward + bonusJade;
      const equipDrop = pack.equipRarity ? createEquipment(pack.equipRarity, cur.realmIndex) : undefined;
      const prevVip = getVipLevel(cur.totalRecharged);
      const nextRecharge = cur.totalRecharged + pack.costVouchers;
      const nextVip = getVipLevel(nextRecharge);

      setState((prev) => ({
        ...prev,
        totalRecharged: nextRecharge,
        maxSingleRecharge: Math.max(prev.maxSingleRecharge ?? 0, pack.costVouchers),
        monthlyCardActive: pack.id === 'card_monthly' ? true : prev.monthlyCardActive,
        lifetimeCardActive: pack.id === 'card_lifetime' ? true : prev.lifetimeCardActive,
        battlePassActive: pack.id === 'pass_xiantu' ? true : prev.battlePassActive,
        firstChargeUsed: pack.limitType === 'once' ? { ...prev.firstChargeUsed, [pack.id]: true } : prev.firstChargeUsed,
        doubleDirectUsed: isFirstDouble ? { ...prev.doubleDirectUsed, [pack.id]: true } : prev.doubleDirectUsed,
        purchasedPacks: { ...prev.purchasedPacks, [pack.id]: (prev.purchasedPacks[pack.id] ?? 0) + 1 },
        inventory: equipDrop ? [equipDrop, ...prev.inventory] : prev.inventory,
        resources: {
          ...prev.resources,
          vouchers: prev.resources.vouchers - pack.costVouchers,
          immortalJade: prev.resources.immortalJade + totalJade,
          spiritStones: prev.resources.spiritStones + (pack.stonesReward ?? 0),
          breakthroughPills: prev.resources.breakthroughPills + (pack.pillsReward ?? 0),
          gachaTickets: prev.resources.gachaTickets + (pack.gachaTicketsReward ?? 0),
          beastEggs: prev.resources.beastEggs + (pack.beastEggsReward ?? 0),
        },
      }));

      soundFx.recharge(cur.muted);
      const rewardList = [
        `仙玉 +${formatNum(totalJade)}${bonusJade > 0 ? '（首購雙倍）' : ''}`,
        pack.stonesReward ? `靈石 +${formatNum(pack.stonesReward)}` : '',
        pack.gachaTicketsReward ? `尋仙令 ×${pack.gachaTicketsReward}` : '',
        pack.pillsReward ? `護脈破境丹 ×${pack.pillsReward}` : '',
        pack.beastEggsReward ? `靈獸蛋 ×${pack.beastEggsReward}` : '',
        equipDrop ? `${RARITY_META[equipDrop.rarity].label}・${equipDrop.name}` : '',
        nextVip > prevVip ? `尊享晉升 VIP${nextVip}` : '',
      ].filter(Boolean);

      setCelebration({
        type: 'recharge',
        title: '仙緣儲值成功',
        subtitle: pack.name,
        amountText: `累充 +${pack.costVouchers} · VIP 經驗 +${pack.costVouchers}`,
        rewards: rewardList,
      });
    },
    [showToast]
  );

  const claimVipPack = useCallback(
    (level: number) => {
      const cur = stateRef.current;
      const vipLevel = getVipLevel(cur.totalRecharged);
      if (vipLevel < level) {
        showToast(`需達 VIP${level} 方可領取`);
        return;
      }
      if (cur.vipClaimedLevels.includes(level)) {
        showToast('此階 VIP 禮包已領取');
        return;
      }
      const tier = VIP_TIERS[level];
      const equipDrop = tier.packRewards.equipRarity
        ? createEquipment(tier.packRewards.equipRarity, cur.realmIndex)
        : undefined;
      const newBeast = tier.packRewards.beastDefId
        ? {
            uid: `beast_vip_${level}_${Date.now()}`,
            defId: tier.packRewards.beastDefId,
            level: 1,
            exp: 0,
            evolvedTier: 0,
            deployed: false,
          }
        : undefined;

      setState((prev) => ({
        ...prev,
        vipClaimedLevels: [...prev.vipClaimedLevels, level],
        inventory: equipDrop ? [equipDrop, ...prev.inventory] : prev.inventory,
        beasts: newBeast ? [newBeast, ...prev.beasts] : prev.beasts,
        resources: {
          ...prev.resources,
          immortalJade: prev.resources.immortalJade + tier.packRewards.jade,
          spiritStones: prev.resources.spiritStones + tier.packRewards.stones,
          breakthroughPills: prev.resources.breakthroughPills + tier.packRewards.pills,
          gachaTickets: prev.resources.gachaTickets + tier.packRewards.gachaTickets,
        },
      }));
      soundFx.recharge(cur.muted);
      showToast(`已領取 VIP${level}【${tier.title}】專屬豪禮！`);
    },
    [showToast]
  );

  const pullGacha = useCallback(
    (bannerId: GachaBannerId, count: 1 | 10) => {
      const cur = stateRef.current;
      const banner = GACHA_BANNERS.find((b) => b.id === bannerId);
      if (!banner) return;

      const useTickets = cur.resources.gachaTickets >= count;
      const jadeCost = count === 10 ? banner.costTenJade : banner.costSingleJade;
      if (!useTickets && cur.resources.immortalJade < jadeCost) {
        showToast(`尋仙令或仙玉不足（需尋仙令 ×${count} 或 ${jadeCost} 仙玉）`);
        return;
      }

      const bState = cur.gachaState[bannerId] ?? { pulls: 0, pity: banner.pityLimit, claimedMilestones: [] };
      const { results, nextPity } = performGachaPulls(bannerId, count, bState.pity, cur.realmIndex);

      const displayNotes: Record<number, string> = {};
      let previewBonusJade = 0;

      setState((prev) => {
        const addedEquips = results.filter((r) => r.equip).map((r) => r.equip!);
        let nextSkills = [...prev.skills];
        let nextBeasts = [...prev.beasts];
        let nextTitles = [...(prev.unlockedTitles ?? [])];
        let nextAuras = [...(prev.unlockedAuras ?? [])];
        let nextGifts = { ...(prev.gachaGifts ?? {}) };
        let nextLimitedCostumes = [...(prev.unlockedLimitedCostumes ?? [])];
        let bonusJade = 0;

        results.forEach((r, idx) => {
          if (r.skillId) {
            const exists = nextSkills.find((s) => s.id === r.skillId);
            if (exists) {
              nextSkills = nextSkills.map((s) => (s.id === r.skillId ? { ...s, level: s.level + 1 } : s));
            } else {
              nextSkills.push({ id: r.skillId, level: 1, equipped: false });
            }
          }
          if (r.beastDefId) {
            const existing = nextBeasts.find((b) => b.defId === r.beastDefId);
            if (r.type === 'spiritBeast' && existing) {
              nextBeasts = nextBeasts.map((b) =>
                b.uid === existing.uid ? { ...b, level: b.level + 1 } : b
              );
              bonusJade += 180;
              displayNotes[idx] = '（重複靈獸升階＋180仙玉）';
            } else {
              nextBeasts = [
                {
                  uid: `beast_g_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
                  defId: r.beastDefId,
                  level: 1,
                  exp: 0,
                  evolvedTier: 0,
                  deployed: false,
                },
                ...nextBeasts,
              ];
            }
          }
          if (r.titleName) {
            if (nextTitles.includes(r.titleName)) {
              bonusJade += 200;
              displayNotes[idx] = '（重複稱號補償 200 仙玉）';
            } else {
              nextTitles.push(r.titleName);
            }
          }
          if (r.auraId) {
            if (nextAuras.includes(r.auraId)) {
              bonusJade += 200;
              displayNotes[idx] = '（重複異象補償 200 仙玉）';
            } else {
              nextAuras.push(r.auraId);
              const def = LIMITED_GACHA_AURAS[r.auraId];
              if (def) displayNotes[idx] = '（永久異象加成已啟用）';
            }
          }
          if (r.costumeId) {
            const cDef = LIMITED_GACHA_COSTUMES[r.costumeId];
            const dupComp = cDef?.dupJade ?? 380;
            if (nextLimitedCostumes.includes(r.costumeId)) {
              bonusJade += dupComp;
              displayNotes[idx] = `（重複補償 ${dupComp} 仙玉）`;
            } else {
              nextLimitedCostumes.push(r.costumeId);
            }
          }
          if (r.giftId) {
            nextGifts[r.giftId] = (nextGifts[r.giftId] ?? 0) + 1;
            const gDef = LIMITED_GACHA_GIFTS[r.giftId];
            if (gDef) displayNotes[idx] = '（信物已入囊・永久加成）';
          }
        });

        previewBonusJade = bonusJade;
        const extraStones = results.reduce((sum, r) => sum + (r.stones ?? 0), 0);
        const extraPills = results.reduce((sum, r) => sum + (r.pills ?? 0), 0);
        const prevBannerState = prev.gachaState[bannerId] ?? {
          pulls: 0,
          pity: banner.pityLimit,
          claimedMilestones: [],
        };

        return {
          ...prev,
          inventory: [...addedEquips, ...prev.inventory],
          skills: nextSkills,
          beasts: nextBeasts,
          unlockedTitles: nextTitles,
          unlockedAuras: nextAuras,
          gachaGifts: nextGifts,
          unlockedLimitedCostumes: nextLimitedCostumes,
          resources: {
            ...prev.resources,
            gachaTickets: useTickets ? prev.resources.gachaTickets - count : prev.resources.gachaTickets,
            immortalJade:
              (useTickets ? prev.resources.immortalJade : prev.resources.immortalJade - jadeCost) + bonusJade,
            spiritStones: prev.resources.spiritStones + extraStones,
            breakthroughPills: prev.resources.breakthroughPills + extraPills,
            starSand: (prev.resources.starSand ?? 0) + count,
          },
          gachaState: {
            ...prev.gachaState,
            [bannerId]: {
              ...prevBannerState,
              pulls: prevBannerState.pulls + count,
              pity: nextPity,
            },
          },
        };
      });

      const hasHigh = results.some((r) =>
        ['mythic', 'saint', 'chaos', 'primordial', 'immortal'].includes(r.rarity)
      );
      if (hasHigh) soundFx.breakthrough(cur.muted);
      else soundFx.recharge(cur.muted);

      setCelebration({
        type: 'gacha',
        title: banner.name,
        subtitle: `本次尋仙 ${count} 抽 · 星砂 +${count}${previewBonusJade > 0 ? ` · 補償仙玉 +${previewBonusJade}` : ''} · 距保底剩 ${nextPity} 抽`,
        gachaResults: results.map((r, idx) => ({
          name: `${r.name}${displayNotes[idx] ?? ''}`,
          rarity: r.rarity,
          typeLabel: r.typeLabel,
          isUp: r.isUp,
        })),
      });
    },
    [showToast]
  );

  const claimGachaMilestone = useCallback(
    (bannerId: GachaBannerId, pullsRequired: number) => {
      const cur = stateRef.current;
      const banner = GACHA_BANNERS.find((b) => b.id === bannerId);
      const bState = cur.gachaState[bannerId] ?? { pulls: 0, pity: 50, claimedMilestones: [] };
      if (!banner || bState.pulls < pullsRequired || bState.claimedMilestones.includes(pullsRequired)) {
        return;
      }
      const m = banner.milestones.find((x) => x.pulls === pullsRequired);
      if (!m) return;
      const drop = m.reward.mythicEquip
        ? createEquipment('mythic', cur.realmIndex, m.reward.mythicTemplateId ?? 'eq_qinglian_sword')
        : undefined;
      const upBeast = m.reward.upBeastId
        ? {
            uid: `beast_ms_${Date.now()}`,
            defId: m.reward.upBeastId,
            level: 1,
            exp: 0,
            evolvedTier: 0,
            deployed: false,
          }
        : undefined;

      setState((prev) => {
        const prevBannerState = prev.gachaState[bannerId] ?? {
          pulls: 0,
          pity: banner.pityLimit,
          claimedMilestones: [],
        };
        const nextGifts = { ...(prev.gachaGifts ?? {}) };
        if (m.reward.giftId) {
          nextGifts[m.reward.giftId] = (nextGifts[m.reward.giftId] ?? 0) + 1;
        }
        return {
          ...prev,
          inventory: drop ? [drop, ...prev.inventory] : prev.inventory,
          beasts: upBeast ? [upBeast, ...prev.beasts] : prev.beasts,
          gachaGifts: nextGifts,
          resources: {
            ...prev.resources,
            immortalJade: prev.resources.immortalJade + (m.reward.jade ?? 0),
            gachaTickets: prev.resources.gachaTickets + (m.reward.tickets ?? 0),
            breakthroughPills: prev.resources.breakthroughPills + (m.reward.pills ?? 0),
            spiritStones: prev.resources.spiritStones + (m.reward.stones ?? 0),
            starSand: (prev.resources.starSand ?? 0) + (m.reward.starSand ?? 0),
          },
          gachaState: {
            ...prev.gachaState,
            [bannerId]: {
              ...prevBannerState,
              claimedMilestones: [...prevBannerState.claimedMilestones, pullsRequired],
            },
          },
        };
      });
      soundFx.recharge(cur.muted);
      showToast(`已領取 ${banner.name} ${pullsRequired} 抽累抽大獎！`);
    },
    [showToast]
  );

  const exchangeStarSand = useCallback(
    (itemId: string) => {
      const cur = stateRef.current;
      const item = STAR_SAND_SHOP_ITEMS.find((x) => x.id === itemId);
      if (!item) return;
      const currentSand = cur.resources.starSand ?? 0;
      if (currentSand < item.cost) {
        showToast(`尋仙星砂不足（需 ${item.cost} 顆）`);
        return;
      }
      const createdEquip = item.reward.equipTemplateId
        ? createEquipment('mythic', cur.realmIndex, item.reward.equipTemplateId)
        : undefined;
      setState((prev) => {
        const nextGifts = { ...(prev.gachaGifts ?? {}) };
        if (item.reward.giftId) {
          nextGifts[item.reward.giftId] = (nextGifts[item.reward.giftId] ?? 0) + 1;
        }
        return {
          ...prev,
          inventory: createdEquip ? [createdEquip, ...prev.inventory] : prev.inventory,
          gachaGifts: nextGifts,
          resources: {
            ...prev.resources,
            starSand: Math.max(0, (prev.resources.starSand ?? 0) - item.cost),
            gachaTickets: prev.resources.gachaTickets + (item.reward.tickets ?? 0),
            breakthroughPills: prev.resources.breakthroughPills + (item.reward.pills ?? 0),
            immortalJade: prev.resources.immortalJade + (item.reward.jade ?? 0),
          },
        };
      });
      soundFx.recharge(cur.muted);
      showToast(`星砂兌換成功：獲得【${item.name}】`);
    },
    [showToast]
  );

  const claimDailySignIn = useCallback(() => {
    const cur = stateRef.current;
    const today = getTodayKey();
    if (cur.lastSignInDate === today) {
      showToast('今日已完成簽到');
      return;
    }
    const idx = cur.signInDay % DAILY_SIGN_IN_REWARDS.length;
    const r = DAILY_SIGN_IN_REWARDS[idx];
    setState((prev) => ({
      ...prev,
      signInDay: prev.signInDay + 1,
      lastSignInDate: today,
      resources: {
        ...prev.resources,
        immortalJade: prev.resources.immortalJade + r.jade,
        spiritStones: prev.resources.spiritStones + r.stones,
        breakthroughPills: prev.resources.breakthroughPills + r.pills,
        gachaTickets: prev.resources.gachaTickets + r.tickets,
        beastEggs: prev.resources.beastEggs + (r.beastEgg ?? 0),
      },
    }));
    soundFx.recharge(cur.muted);
    showToast(`簽到第 ${idx + 1} 日成功！獲得 ${r.label}`);
  }, [showToast]);

  const claimSevenDay = useCallback(
    (day: number) => {
      const cur = stateRef.current;
      if (cur.sevenDayClaimed.includes(day)) return;
      if (!cur.unlockAllEvents && cur.signInDay < day && day > 1) {
        showToast(`累積簽到滿 ${day} 日可領取`);
        return;
      }
      const r = DAILY_SIGN_IN_REWARDS[Math.min(day - 1, DAILY_SIGN_IN_REWARDS.length - 1)];
      setState((prev) => ({
        ...prev,
        sevenDayClaimed: [...prev.sevenDayClaimed, day],
        resources: {
          ...prev.resources,
          immortalJade: prev.resources.immortalJade + r.jade,
          spiritStones: prev.resources.spiritStones + r.stones,
          breakthroughPills: prev.resources.breakthroughPills + r.pills,
          gachaTickets: prev.resources.gachaTickets + r.tickets,
        },
      }));
      soundFx.tapQi(cur.muted);
      showToast(`已領取七日修仙第 ${day} 日獎勵！`);
    },
    [showToast]
  );

  const buyAuctionItem = useCallback(
    (auctionId: string) => {
      const cur = stateRef.current;
      const item = AUCTION_ITEMS.find((a) => a.id === auctionId);
      if (!item) return;
      if (cur.auctionBoughtIds.includes(auctionId)) {
        showToast('已競拍購得此珍寶');
        return;
      }
      if (cur.resources.immortalJade < item.priceJade) {
        showToast('仙玉不足');
        return;
      }
      const drop = item.reward.equipRarity ? createEquipment(item.reward.equipRarity, cur.realmIndex) : undefined;
      setState((prev) => ({
        ...prev,
        auctionBoughtIds: [...prev.auctionBoughtIds, auctionId],
        inventory: drop ? [drop, ...prev.inventory] : prev.inventory,
        resources: {
          ...prev.resources,
          immortalJade: prev.resources.immortalJade - item.priceJade,
          spiritStones: prev.resources.spiritStones + (item.reward.stones ?? 0),
          breakthroughPills: prev.resources.breakthroughPills + (item.reward.pills ?? 0),
          cultivationPills: prev.resources.cultivationPills + (item.reward.cultPills ?? 0),
          gachaTickets: prev.resources.gachaTickets + (item.reward.tickets ?? 0),
          beastEggs: prev.resources.beastEggs + (item.reward.beastEggs ?? 0),
          beastFeed: prev.resources.beastFeed + (item.reward.beastFeed ?? 0),
        },
      }));
      soundFx.recharge(cur.muted);
      showToast(`成功拍得【${item.name}】！`);
    },
    [showToast]
  );

  const claimCustomActivity = useCallback(
    (activityId: string) => {
      const cur = stateRef.current;
      const act = cur.customActivities.find((a) => a.id === activityId);
      if (!act) return;
      if (cur.claimedCustomActivities[activityId]) {
        showToast('此活動獎勵已領取');
        return;
      }
      if (act.costVouchers > 0 && cur.resources.vouchers < act.costVouchers) {
        showToast('代金券不足');
        return;
      }
      setState((prev) => ({
        ...prev,
        claimedCustomActivities: { ...prev.claimedCustomActivities, [activityId]: true },
        totalRecharged: prev.totalRecharged + act.costVouchers,
        resources: {
          ...prev.resources,
          vouchers: prev.resources.vouchers - act.costVouchers + act.rewardVouchers,
          immortalJade: prev.resources.immortalJade + act.rewardJade,
          spiritStones: prev.resources.spiritStones + act.rewardStones,
          breakthroughPills: prev.resources.breakthroughPills + act.rewardPills,
        },
      }));
      soundFx.recharge(cur.muted);
      setCelebration({
        type: 'recharge',
        title: act.costVouchers > 0 ? '仙緣儲值成功' : '盛典獎勵領取',
        subtitle: act.title,
        rewards: [
          act.rewardVouchers ? `代金券 +${formatNum(act.rewardVouchers)}` : '',
          act.rewardJade ? `仙玉 +${formatNum(act.rewardJade)}` : '',
          act.rewardStones ? `靈石 +${formatNum(act.rewardStones)}` : '',
          act.rewardPills ? `破境丹 ×${act.rewardPills}` : '',
        ].filter(Boolean),
      });
    },
    [showToast]
  );

  const redeemCode = useCallback((rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return { ok: false, message: '請輸入兌換碼' };
    const cur = stateRef.current;
    const entry = cur.redeemCodes.find((c) => c.code.toUpperCase() === code);
    if (!entry) return { ok: false, message: '查無此兌換碼或已失效' };
    const used = cur.redeemedCodeHistory[entry.code.toUpperCase()] ?? 0;
    if (entry.maxUses > 0 && used >= entry.maxUses) {
      return { ok: false, message: '此兌換碼已達領取上限' };
    }

    setState((prev) => ({
      ...prev,
      redeemedCodeHistory: {
        ...prev.redeemedCodeHistory,
        [entry.code.toUpperCase()]: used + 1,
      },
      resources: {
        ...prev.resources,
        vouchers: prev.resources.vouchers + entry.vouchers,
        immortalJade: prev.resources.immortalJade + entry.jade,
        spiritStones: prev.resources.spiritStones + entry.stones,
        breakthroughPills: prev.resources.breakthroughPills + entry.pills,
        gachaTickets: prev.resources.gachaTickets + entry.gachaTickets,
      },
    }));
    soundFx.recharge(cur.muted);
    setCelebration({
      type: 'recharge',
      title: '兌換豪禮入帳',
      subtitle: entry.title,
      rewards: [
        entry.vouchers ? `代金券 +${formatNum(entry.vouchers)}` : '',
        entry.jade ? `仙玉 +${formatNum(entry.jade)}` : '',
        entry.stones ? `靈石 +${formatNum(entry.stones)}` : '',
        entry.gachaTickets ? `尋仙令 ×${entry.gachaTickets}` : '',
        entry.pills ? `破境丹 ×${entry.pills}` : '',
      ].filter(Boolean),
    });
    return { ok: true, message: `成功兌換【${entry.title}】！` };
  }, []);

  // Save management
  const manualSave = useCallback(async () => {
    await saveGameState(stateRef.current);
    setState((prev) => ({ ...prev, lastSavedAt: Date.now() }));
    showToast('已保存進度至本地玉簡（IndexedDB）');
  }, [showToast]);

  const replaceState = useCallback(async (next: GameState) => {
    setState({ ...next, lastSavedAt: Date.now() });
    await saveGameState(next);
    showToast('已成功匯入存檔！');
  }, [showToast]);

  const resetSave = useCallback(async () => {
    await clearSavedGame();
    const fresh = createInitialGameState();
    setState(fresh);
    await saveGameState(fresh);
    showToast('已重置存檔，重踏仙途');
  }, [showToast]);

  // GM actions
  const unlockGm = useCallback(() => {
    setState((prev) => ({
      ...prev,
      gmUnlocked: true,
      gmLogs: addGmLog(prev, '天道感應', '免密開啟天道 GM 權限'),
    }));
    soundFx.stamp(stateRef.current.muted);
  }, [addGmLog]);

  const gmGrantVouchers = useCallback(
    (amount: number) => {
      setState((prev) => ({
        ...prev,
        resources: { ...prev.resources, vouchers: prev.resources.vouchers + amount },
        gmLogs: addGmLog(prev, '發放代金券', `直接入帳 +${formatNum(amount)} 代金券`),
      }));
      soundFx.recharge(stateRef.current.muted);
      showToast(`天道賜福：代金券 +${formatNum(amount)}`);
    },
    [addGmLog, showToast]
  );

  const gmQuickGrant = useCallback(
    (kind: 'stones' | 'jade' | 'mythicEquip' | 'materials' | 'tickets' | 'eggs' | 'allSkills' | 'allBeasts') => {
      setState((prev) => {
        if (kind === 'stones') {
          return {
            ...prev,
            resources: { ...prev.resources, spiritStones: prev.resources.spiritStones + 1_000_000 },
            gmLogs: addGmLog(prev, '發放靈石', '靈石 +1,000,000'),
          };
        }
        if (kind === 'jade') {
          return {
            ...prev,
            resources: { ...prev.resources, immortalJade: prev.resources.immortalJade + 100_000 },
            gmLogs: addGmLog(prev, '發放仙玉', '仙玉 +100,000'),
          };
        }
        if (kind === 'mythicEquip') {
          const item = createEquipment('mythic', prev.realmIndex);
          return {
            ...prev,
            inventory: [item, ...prev.inventory],
            gmLogs: addGmLog(prev, '賜予神品法寶', `獲得神品【${item.name}】`),
          };
        }
        if (kind === 'materials') {
          return {
            ...prev,
            resources: {
              ...prev.resources,
              breakthroughPills: prev.resources.breakthroughPills + 99,
              cultivationPills: prev.resources.cultivationPills + 99,
              herbs: prev.resources.herbs + 9999,
              ores: prev.resources.ores + 9999,
              enhanceStones: prev.resources.enhanceStones + 999,
              beastFeed: prev.resources.beastFeed + 999,
              wheelTokens: (prev.resources.wheelTokens ?? 0) + 50,
              mythicShards: (prev.resources.mythicShards ?? 0) + 20,
              starUpStones: (prev.resources.starUpStones ?? 0) + 99,
              skillScrolls: (prev.resources.skillScrolls ?? 0) + 99,
              beastAdvancePills: (prev.resources.beastAdvancePills ?? 0) + 50,
            },
            gmLogs: addGmLog(prev, '發放滿級材料', '丹藥/升星石/殘卷 +99、轉盤仙令 +50、神品碎片 +20'),
          };
        }
        if (kind === 'tickets') {
          return {
            ...prev,
            resources: { ...prev.resources, gachaTickets: prev.resources.gachaTickets + 100 },
            gmLogs: addGmLog(prev, '發放尋仙令', '尋仙令 +100'),
          };
        }
        if (kind === 'eggs') {
          return {
            ...prev,
            resources: { ...prev.resources, beastEggs: prev.resources.beastEggs + 10 },
            gmLogs: addGmLog(prev, '發放靈獸蛋', '靈獸蛋 +10'),
          };
        }
        if (kind === 'allSkills') {
          const allIds = Object.keys(SKILL_BY_ID);
          const merged = allIds.map((id) => {
            const ex = prev.skills.find((s) => s.id === id);
            return ex ? { ...ex, level: Math.max(ex.level, 5) } : { id, level: 5, equipped: false };
          });
          return {
            ...prev,
            skills: merged,
            gmLogs: addGmLog(prev, '解鎖全功法', '全 6 大流派功法直達 Lv.5'),
          };
        }
        const existingDefs = new Set(prev.beasts.map((b) => b.defId));
        const extra = BEASTS_DATA.filter((b) => !existingDefs.has(b.id)).map((b) => ({
          uid: `beast_gm_${b.id}_${Date.now()}`,
          defId: b.id,
          level: 10,
          exp: 0,
          evolvedTier: 1,
          deployed: false,
        }));
        return {
          ...prev,
          beasts: [...extra, ...prev.beasts],
          gmLogs: addGmLog(prev, '解鎖全神獸', `新增 ${extra.length} 隻靈獸至靈獸園`),
        };
      });
      soundFx.recharge(stateRef.current.muted);
      showToast('天道恩澤已發放');
    },
    [addGmLog, showToast]
  );

  const gmCreateRedeemCode = useCallback(
    (entry: Omit<RedeemCodeEntry, 'createdAt'>) => {
      const codeUpper = entry.code.trim().toUpperCase();
      if (!codeUpper) return;
      setState((prev) => ({
        ...prev,
        redeemCodes: [
          { ...entry, code: codeUpper, createdAt: Date.now() },
          ...prev.redeemCodes.filter((c) => c.code.toUpperCase() !== codeUpper),
        ],
        gmLogs: addGmLog(prev, '建立兌換碼', `${codeUpper}（代金券 ${formatNum(entry.vouchers)}）`),
      }));
      showToast(`已生成兌換碼：${codeUpper}`);
    },
    [addGmLog, showToast]
  );

  const gmDeleteRedeemCode = useCallback(
    (code: string) => {
      setState((prev) => ({
        ...prev,
        redeemCodes: prev.redeemCodes.filter((c) => c.code !== code),
        gmLogs: addGmLog(prev, '移除兌換碼', code),
      }));
    },
    [addGmLog]
  );

  const gmSaveCustomActivity = useCallback(
    (activity: Omit<CustomActivity, 'createdAt'>) => {
      setState((prev) => {
        const exists = prev.customActivities.some((a) => a.id === activity.id);
        const nextList = exists
          ? prev.customActivities.map((a) => (a.id === activity.id ? { ...a, ...activity } : a))
          : [{ ...activity, createdAt: Date.now() }, ...prev.customActivities];
        return {
          ...prev,
          customActivities: nextList,
          gmLogs: addGmLog(prev, exists ? '編輯盛典活動' : '發布盛典活動', activity.title),
        };
      });
      showToast(`活動「${activity.title}」已同步至盛典大廳`);
    },
    [addGmLog, showToast]
  );

  const gmDeleteCustomActivity = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        customActivities: prev.customActivities.filter((a) => a.id !== id),
        gmLogs: addGmLog(prev, '刪除活動', id),
      }));
    },
    [addGmLog]
  );

  const gmUpdateCharacter = useCallback(
    (patch: {
      name?: string;
      realmIndex?: number;
      cultivationPath?: CultivationPathId | null;
      exp?: number;
      atkBonus?: number;
      hpBonus?: number;
      defBonus?: number;
      qiMult?: number;
    }) => {
      setState((prev) => {
        const nextRealm =
          patch.realmIndex !== undefined
            ? Math.max(0, Math.min(MAX_REALM_INDEX, patch.realmIndex))
            : prev.realmIndex;
        const clampedSecRealm = Math.min(nextRealm, prev.secondaryRealmIndex ?? 0);
        return {
          ...prev,
          name: patch.name !== undefined ? patch.name : prev.name,
          realmIndex: nextRealm,
          realmSubLayer: patch.realmIndex !== undefined ? 0 : (prev.realmSubLayer ?? 0),
          secondaryRealmIndex: clampedSecRealm,
          secondarySubLayer:
            clampedSecRealm < (prev.secondaryRealmIndex ?? 0) ? 0 : (prev.secondarySubLayer ?? 0),
          cultivationPath:
            patch.cultivationPath !== undefined ? patch.cultivationPath : prev.cultivationPath,
          exp: patch.exp !== undefined ? Math.max(0, patch.exp) : prev.exp,
          statBonus: {
            atk: patch.atkBonus !== undefined ? patch.atkBonus : prev.statBonus.atk,
            hp: patch.hpBonus !== undefined ? patch.hpBonus : prev.statBonus.hp,
            def: patch.defBonus !== undefined ? patch.defBonus : prev.statBonus.def,
            qiMult: patch.qiMult !== undefined ? Math.max(1, patch.qiMult) : prev.statBonus.qiMult,
          },
          gmLogs: addGmLog(prev, '調整角色數值', JSON.stringify(patch)),
        };
      });
      showToast('已套用天道數值調整');
    },
    [addGmLog, showToast]
  );

  const gmUnlockAll = useCallback(
    (kind: 'maps' | 'events') => {
      setState((prev) => ({
        ...prev,
        unlockAllMaps: kind === 'maps' ? true : prev.unlockAllMaps,
        unlockAllEvents: kind === 'events' ? true : prev.unlockAllEvents,
        gmLogs: addGmLog(prev, '一鍵解鎖', kind === 'maps' ? '已解鎖全部 8 大世界地圖' : '已解鎖全部活動與簽到'),
      }));
      showToast(kind === 'maps' ? '全部 8 大世界地圖已解鎖' : '全部活動條件已解鎖');
    },
    [addGmLog, showToast]
  );

  // === v3.1 New Voucher & Activity Handlers ===
  const buyGrowthFund = useCallback(() => {
    const cur = stateRef.current;
    if (cur.growthFundActive) {
      showToast('境界成長基金已開通');
      return;
    }
    if (cur.resources.vouchers < GROWTH_FUND_COST) {
      showToast(`代金券不足（需 ${GROWTH_FUND_COST} 代金券）`);
      return;
    }
    const nextRecharge = cur.totalRecharged + GROWTH_FUND_COST;
    setState((prev) => ({
      ...prev,
      growthFundActive: true,
      totalRecharged: nextRecharge,
      maxSingleRecharge: Math.max(prev.maxSingleRecharge ?? 0, GROWTH_FUND_COST),
      resources: { ...prev.resources, vouchers: prev.resources.vouchers - GROWTH_FUND_COST },
    }));
    soundFx.recharge(cur.muted);
    setCelebration({
      type: 'recharge',
      title: '仙緣儲值成功',
      subtitle: '境界成長基金已開通',
      amountText: `累充 +${GROWTH_FUND_COST} · VIP 經驗 +${GROWTH_FUND_COST}`,
      rewards: ['每突破一大境即可領取海量仙玉', '總回報超過 57,000 仙玉與大量破境丹'],
    });
  }, [showToast]);

  const claimGrowthFundTier = useCallback(
    (majorRealmIndex: number) => {
      const cur = stateRef.current;
      if (!cur.growthFundActive) {
        showToast('請先花費 98 代金券開通成長基金');
        return;
      }
      const tier = GROWTH_FUND_TIERS.find((t) => t.majorRealmIndex === majorRealmIndex);
      if (!tier) return;
      const curMajor = Math.floor(cur.realmIndex / 4);
      if (curMajor < majorRealmIndex) {
        showToast(`需突破至「${tier.realmName}」境界方可領取`);
        return;
      }
      if (cur.growthFundClaimed.includes(majorRealmIndex)) return;
      setState((prev) => ({
        ...prev,
        growthFundClaimed: [...prev.growthFundClaimed, majorRealmIndex],
        resources: {
          ...prev.resources,
          immortalJade: prev.resources.immortalJade + tier.jadeReward,
          breakthroughPills: prev.resources.breakthroughPills + tier.pillsReward,
          spiritStones: prev.resources.spiritStones + tier.stonesReward,
        },
      }));
      soundFx.recharge(cur.muted);
      showToast(`已領取【${tier.realmName}】基金：仙玉 +${formatNum(tier.jadeReward)}`);
    },
    [showToast]
  );

  const buyWheelTokens = useCallback(
    (count: 1 | 10) => {
      const cur = stateRef.current;
      const cost = count === 10 ? WHEEL_TOKEN_TEN_VOUCHERS : WHEEL_TOKEN_SINGLE_VOUCHERS;
      if (cur.resources.vouchers < cost) {
        showToast(`代金券不足（需 ${cost} 代金券）`);
        return;
      }
      const nextRecharge = cur.totalRecharged + cost;
      setState((prev) => ({
        ...prev,
        totalRecharged: nextRecharge,
        maxSingleRecharge: Math.max(prev.maxSingleRecharge ?? 0, cost),
        resources: {
          ...prev.resources,
          vouchers: prev.resources.vouchers - cost,
          wheelTokens: (prev.resources.wheelTokens ?? 0) + count,
        },
      }));
      soundFx.recharge(cur.muted);
      showToast(`已購得轉盤仙令 ×${count}（累充 +${cost}）`);
    },
    [showToast]
  );

  const spinWheel = useCallback(
    (count: 1 | 10): number | null => {
      const cur = stateRef.current;
      if ((cur.resources.wheelTokens ?? 0) < count) {
        showToast(`轉盤仙令不足，請先購買（需 ×${count}）`);
        return null;
      }
      const { results, nextLuck } = spinLuckyWheel(count, cur.wheelLuck ?? 0);
      const lastIdx = results[results.length - 1]?.slotIndex ?? 0;

      setState((prev) => {
        let jade = 0;
        let stones = 0;
        let pills = 0;
        let tickets = 0;
        let mythicShards = 0;
        let beastEggs = 0;
        let starUpStones = 0;
        let skillScrolls = 0;
        let beastAdvancePills = 0;
        const addedEquips: EquipmentItem[] = [];

        for (const r of results) {
          const slot = WHEEL_SLOTS[r.slotIndex];
          jade += slot.reward.jade ?? 0;
          stones += slot.reward.stones ?? 0;
          pills += slot.reward.pills ?? 0;
          tickets += slot.reward.tickets ?? 0;
          mythicShards += slot.reward.mythicShards ?? 0;
          beastEggs += slot.reward.beastEggs ?? 0;
          starUpStones += slot.reward.starUpStones ?? 0;
          skillScrolls += slot.reward.skillScrolls ?? 0;
          beastAdvancePills += slot.reward.beastAdvancePills ?? 0;
          if (slot.reward.mythicEquip) {
            addedEquips.push(createEquipment('mythic', prev.realmIndex));
          }
        }

        return {
          ...prev,
          wheelLuck: nextLuck,
          wheelSpinsTotal: (prev.wheelSpinsTotal ?? 0) + count,
          lastWheelIndex: lastIdx,
          inventory: [...addedEquips, ...prev.inventory],
          resources: {
            ...prev.resources,
            wheelTokens: Math.max(0, (prev.resources.wheelTokens ?? 0) - count),
            immortalJade: prev.resources.immortalJade + jade,
            spiritStones: prev.resources.spiritStones + stones,
            breakthroughPills: prev.resources.breakthroughPills + pills,
            gachaTickets: prev.resources.gachaTickets + tickets,
            mythicShards: (prev.resources.mythicShards ?? 0) + mythicShards,
            beastEggs: prev.resources.beastEggs + beastEggs,
            starUpStones: (prev.resources.starUpStones ?? 0) + starUpStones,
            skillScrolls: (prev.resources.skillScrolls ?? 0) + skillScrolls,
            beastAdvancePills: (prev.resources.beastAdvancePills ?? 0) + beastAdvancePills,
          },
        };
      });

      const hasGrand = results.some((r) => r.isGrand);
      if (hasGrand) soundFx.breakthrough(cur.muted);
      else soundFx.recharge(cur.muted);

      window.setTimeout(() => {
        setCelebration({
          type: 'gacha',
          title: '仙緣大轉盤',
          subtitle: `幸運值：${nextLuck}/100（滿 100 必得特等神品）`,
          gachaResults: results.map((r) => ({
            name: `${r.wasLuckyGuaranteed ? '【幸運保底】' : ''}${r.label}`,
            rarity: r.rarity,
            typeLabel: r.isGrand ? '特等大獎' : '轉盤好禮',
            isUp: r.isGrand,
          })),
        });
      }, 650);

      return lastIdx;
    },
    [showToast]
  );

  const craftMythicFromShards = useCallback(() => {
    const cur = stateRef.current;
    if ((cur.resources.mythicShards ?? 0) < 10) {
      showToast('需集齊 10 枚神品法寶碎片');
      return;
    }
    const item = createEquipment('mythic', cur.realmIndex);
    setState((prev) => ({
      ...prev,
      inventory: [item, ...prev.inventory],
      resources: { ...prev.resources, mythicShards: prev.resources.mythicShards - 10 },
    }));
    soundFx.breakthrough(cur.muted);
    showToast(`碎片融煉成功！獲得神品【${item.name}】`);
  }, [showToast]);

  const buySpecialTierPack = useCallback(
    (packId: string) => {
      const cur = stateRef.current;
      const pack = SPECIAL_TIER_PACKS.find((p) => p.id === packId);
      if (!pack) return;
      const map = pack.cycle === 'daily' ? cur.dailySpecialBought : cur.weeklyPackBought;
      const bought = map[packId] ?? 0;
      if (bought >= pack.limit) {
        showToast(pack.cycle === 'daily' ? '今日限購已滿（可於 GM 重置）' : '本週限購已滿（可於 GM 重置）');
        return;
      }
      if (cur.resources.vouchers < pack.costVouchers) {
        showToast(`代金券不足（需 ${pack.costVouchers}）`);
        return;
      }
      const equipDrop = pack.rewards.equipRarity
        ? createEquipment(pack.rewards.equipRarity, cur.realmIndex)
        : undefined;
      const nextRecharge = cur.totalRecharged + pack.costVouchers;
      setState((prev) => ({
        ...prev,
        totalRecharged: nextRecharge,
        maxSingleRecharge: Math.max(prev.maxSingleRecharge ?? 0, pack.costVouchers),
        dailySpecialBought:
          pack.cycle === 'daily'
            ? { ...prev.dailySpecialBought, [packId]: bought + 1 }
            : prev.dailySpecialBought,
        weeklyPackBought:
          pack.cycle === 'weekly'
            ? { ...prev.weeklyPackBought, [packId]: bought + 1 }
            : prev.weeklyPackBought,
        inventory: equipDrop ? [equipDrop, ...prev.inventory] : prev.inventory,
        resources: {
          ...prev.resources,
          vouchers: prev.resources.vouchers - pack.costVouchers,
          immortalJade: prev.resources.immortalJade + pack.rewards.jade,
          spiritStones: prev.resources.spiritStones + (pack.rewards.stones ?? 0),
          breakthroughPills: prev.resources.breakthroughPills + (pack.rewards.pills ?? 0),
          gachaTickets: prev.resources.gachaTickets + (pack.rewards.tickets ?? 0),
          wheelTokens: (prev.resources.wheelTokens ?? 0) + (pack.rewards.wheelTokens ?? 0),
          starUpStones: (prev.resources.starUpStones ?? 0) + (pack.rewards.starUpStones ?? 0),
          skillScrolls: (prev.resources.skillScrolls ?? 0) + (pack.rewards.skillScrolls ?? 0),
          beastAdvancePills: (prev.resources.beastAdvancePills ?? 0) + (pack.rewards.beastAdvancePills ?? 0),
          beastEggs: prev.resources.beastEggs + (pack.rewards.beastEggs ?? 0),
        },
      }));
      soundFx.recharge(cur.muted);
      setCelebration({
        type: 'recharge',
        title: '仙緣儲值成功',
        subtitle: pack.name,
        amountText: `累充 +${pack.costVouchers} · VIP 經驗 +${pack.costVouchers}`,
        rewards: [
          `仙玉 +${formatNum(pack.rewards.jade)}`,
          pack.rewards.starUpStones ? `法寶升星石 ×${pack.rewards.starUpStones}` : '',
          pack.rewards.skillScrolls ? `功法殘卷 ×${pack.rewards.skillScrolls}` : '',
          pack.rewards.beastAdvancePills ? `靈獸進階丹 ×${pack.rewards.beastAdvancePills}` : '',
          pack.rewards.wheelTokens ? `轉盤仙令 ×${pack.rewards.wheelTokens}` : '',
          pack.rewards.tickets ? `尋仙令 ×${pack.rewards.tickets}` : '',
          equipDrop ? `${RARITY_META[equipDrop.rarity].label}・${equipDrop.name}` : '',
        ].filter(Boolean),
      });
    },
    [showToast]
  );

  const buyFlashSaleItem = useCallback(
    (flashId: string) => {
      const cur = stateRef.current;
      const item = FLASH_SALE_ITEMS.find((f) => f.id === flashId);
      if (!item) return;
      const bought = cur.flashSaleBought[flashId] ?? 0;
      if (bought >= item.personalLimit) {
        showToast('個人限購已滿（可於 GM 重置）');
        return;
      }
      if (cur.resources.vouchers < item.costVouchers) {
        showToast(`代金券不足（需 ${item.costVouchers}）`);
        return;
      }
      const nextRecharge = cur.totalRecharged + item.costVouchers;
      setState((prev) => ({
        ...prev,
        totalRecharged: nextRecharge,
        maxSingleRecharge: Math.max(prev.maxSingleRecharge ?? 0, item.costVouchers),
        flashSaleBought: { ...prev.flashSaleBought, [flashId]: bought + 1 },
        resources: {
          ...prev.resources,
          vouchers: prev.resources.vouchers - item.costVouchers,
          immortalJade: prev.resources.immortalJade + (item.rewards.jade ?? 0),
          wheelTokens: (prev.resources.wheelTokens ?? 0) + (item.rewards.wheelTokens ?? 0),
          mythicShards: (prev.resources.mythicShards ?? 0) + (item.rewards.mythicShards ?? 0),
          beastEggs: prev.resources.beastEggs + (item.rewards.beastEggs ?? 0),
          starUpStones: (prev.resources.starUpStones ?? 0) + (item.rewards.starUpStones ?? 0),
          skillScrolls: (prev.resources.skillScrolls ?? 0) + (item.rewards.skillScrolls ?? 0),
          beastAdvancePills: (prev.resources.beastAdvancePills ?? 0) + (item.rewards.beastAdvancePills ?? 0),
          breakthroughPills: prev.resources.breakthroughPills + (item.rewards.pills ?? 0),
        },
      }));
      soundFx.recharge(cur.muted);
      setCelebration({
        type: 'recharge',
        title: '閃購搶奪成功',
        subtitle: item.name,
        amountText: `累充 +${item.costVouchers} · VIP 經驗 +${item.costVouchers}`,
        rewards: [item.subtitle],
      });
    },
    [showToast]
  );

  const claimSingleChainTier = useCallback(
    (tierId: string) => {
      const cur = stateRef.current;
      const tier = SINGLE_RECHARGE_CHAIN.find((t) => t.id === tierId);
      if (!tier || cur.singleChainClaimed.includes(tierId)) return;
      if ((cur.maxSingleRecharge ?? 0) < tier.minAmount) {
        showToast(`需單筆消費滿 ${tier.minAmount} 代金券`);
        return;
      }
      setState((prev) => ({
        ...prev,
        singleChainClaimed: [...prev.singleChainClaimed, tierId],
        resources: {
          ...prev.resources,
          immortalJade: prev.resources.immortalJade + tier.rewards.jade,
          gachaTickets: prev.resources.gachaTickets + (tier.rewards.tickets ?? 0),
          wheelTokens: (prev.resources.wheelTokens ?? 0) + (tier.rewards.wheelTokens ?? 0),
          starUpStones: (prev.resources.starUpStones ?? 0) + (tier.rewards.starUpStones ?? 0),
          skillScrolls: (prev.resources.skillScrolls ?? 0) + (tier.rewards.skillScrolls ?? 0),
          beastAdvancePills: (prev.resources.beastAdvancePills ?? 0) + (tier.rewards.beastAdvancePills ?? 0),
          mythicShards: (prev.resources.mythicShards ?? 0) + (tier.rewards.mythicShards ?? 0),
        },
      }));
      soundFx.recharge(cur.muted);
      showToast(`已領取【${tier.name}】連環禮！`);
    },
    [showToast]
  );

  const claimRechargeMilestone = useCallback(
    (milestoneId: string) => {
      const cur = stateRef.current;
      const ms = RECHARGE_MILESTONES.find((m) => m.id === milestoneId);
      if (!ms || cur.rechargeMilestoneClaimed.includes(milestoneId)) return;
      if (cur.totalRecharged < ms.amount) {
        showToast(`需累充滿 ${formatNum(ms.amount)} 代金券`);
        return;
      }
      const equipDrop = ms.rewards.equipRarity
        ? createEquipment(ms.rewards.equipRarity, cur.realmIndex)
        : undefined;
      setState((prev) => ({
        ...prev,
        rechargeMilestoneClaimed: [...prev.rechargeMilestoneClaimed, milestoneId],
        unlockedTitles:
          ms.rewardTitle && !prev.unlockedTitles.includes(ms.rewardTitle)
            ? [...prev.unlockedTitles, ms.rewardTitle]
            : prev.unlockedTitles,
        activeTitle: ms.rewardTitle ? ms.rewardTitle : prev.activeTitle,
        inventory: equipDrop ? [equipDrop, ...prev.inventory] : prev.inventory,
        resources: {
          ...prev.resources,
          immortalJade: prev.resources.immortalJade + ms.rewards.jade,
          spiritStones: prev.resources.spiritStones + (ms.rewards.stones ?? 0),
          breakthroughPills: prev.resources.breakthroughPills + (ms.rewards.pills ?? 0),
          gachaTickets: prev.resources.gachaTickets + (ms.rewards.tickets ?? 0),
          wheelTokens: (prev.resources.wheelTokens ?? 0) + (ms.rewards.wheelTokens ?? 0),
          mythicShards: (prev.resources.mythicShards ?? 0) + (ms.rewards.mythicShards ?? 0),
          beastEggs: prev.resources.beastEggs + (ms.rewards.beastEggs ?? 0),
        },
      }));
      soundFx.breakthrough(cur.muted);
      showToast(
        `已領取累充【${ms.title}】${ms.rewardTitle ? `，並佩戴稱號「${ms.rewardTitle}」` : ''}`
      );
    },
    [showToast]
  );

  const equipTitle = useCallback((title: string) => {
    setState((prev) => ({ ...prev, activeTitle: title }));
    showToast(`已佩戴稱號：${title}`);
  }, [showToast]);

  const selectDemonArrayBoss = useCallback((bossId: 'demon_ape' | 'demon_dragon') => {
    setState((prev) => ({ ...prev, demonArrayBossId: bossId }));
  }, []);

  const claimWorldBossMilestone = useCallback(
    (milestoneId: string) => {
      const cur = stateRef.current;
      const ms = WORLD_BOSS_MILESTONES.find((m) => m.id === milestoneId);
      if (!ms || cur.worldBossMilestonesClaimed.includes(milestoneId)) return;
      if ((cur.worldBossBestSingleDamage ?? 0) < ms.damage) {
        showToast(`需單場傷害達 ${formatNum(ms.damage)}`);
        return;
      }
      const equipDrop = ms.rewards.equipRarity
        ? createEquipment(ms.rewards.equipRarity, cur.realmIndex)
        : undefined;
      setState((prev) => ({
        ...prev,
        worldBossMilestonesClaimed: [...prev.worldBossMilestonesClaimed, milestoneId],
        inventory: equipDrop ? [equipDrop, ...prev.inventory] : prev.inventory,
        resources: {
          ...prev.resources,
          immortalJade: prev.resources.immortalJade + ms.rewards.jade,
          spiritStones: prev.resources.spiritStones + (ms.rewards.stones ?? 0),
          gachaTickets: prev.resources.gachaTickets + (ms.rewards.tickets ?? 0),
          starUpStones: (prev.resources.starUpStones ?? 0) + (ms.rewards.starUpStones ?? 0),
          skillScrolls: (prev.resources.skillScrolls ?? 0) + (ms.rewards.skillScrolls ?? 0),
          mythicShards: (prev.resources.mythicShards ?? 0) + (ms.rewards.mythicShards ?? 0),
        },
      }));
      soundFx.breakthrough(cur.muted);
      showToast(`已領取洪荒巨擘里程碑【${ms.label}】！`);
    },
    [showToast]
  );

  // Auto-unlock eligible titles across all events, gacha, treasures, wheel, auction, festival, PVE, ranking, realms & wealth
  useEffect(() => {
    if (!loaded) return;
    const needed: string[] = ['初入凡塵'];
    // Realms
    if (state.realmIndex >= 4) needed.push('練氣引靈');
    if (state.realmIndex >= 12) needed.push('金丹大道');
    if (state.realmIndex >= 36) needed.push('渡劫真仙');
    if (state.realmIndex >= 44) needed.push('真仙問道');
    if (state.realmIndex >= 64) needed.push('仙尊降世');
    if (state.realmIndex >= 68) needed.push('九天仙帝');
    if (state.realmIndex >= 72) needed.push('萬道之祖');
    if (state.realmIndex >= 92) needed.push('大道永恆');

    // Limited gacha banners
    if ((state.gachaState?.swordTomb?.pulls ?? 0) >= 20) needed.push('一劍破萬法');
    if ((state.gachaState?.divineBeasts?.pulls ?? 0) >= 20) needed.push('萬獸之主');

    // Ancient treasures & sets
    if ((state.treasurePulls ?? 0) >= 10) needed.push('尋寶天師');
    const trBonus = getTreasureBonuses(state.treasures);
    if (trBonus.activeSetIds.includes('set_zhuxian')) needed.push('太古藏鋒');
    if (trBonus.activeSetIds.includes('set_four_spirits')) needed.push('四靈護道');

    // Wheel, Auction, Festival & 7-day
    if ((state.wheelSpinsTotal ?? 0) >= 10) needed.push('天命歐皇');
    if (
      (state.auctionBoughtIds ?? []).some(
        (id) => id === 'auc_mythic_box' || id === 'auc_dragon_egg'
      )
    ) {
      needed.push('一擲千金');
    }
    if ((state.signInDay ?? 0) >= 3) needed.push('初露鋒芒');
    if (Object.values(state.claimedCustomActivities ?? {}).some(Boolean)) {
      needed.push('煙火人間仙');
    }
    if ((state.signInDay ?? 0) >= 7 || (state.sevenDayClaimed?.length ?? 0) >= 7) {
      needed.push('問道長存');
    }

    // Alchemy
    const totalOwnedPills = Object.values(state.pillInventory ?? {}).reduce(
      (sum, c) => sum + (Number(c) || 0),
      0
    );
    if ((state.dailyExpPillsUsed ?? 0) >= 1 || totalOwnedPills >= 20) {
      needed.push('丹道宗師');
    }

    // PVE & Tower & World Boss
    if (state.towerFloor > 20) needed.push('鎮塔真君');
    if (state.towerFloor > 50) needed.push('妖塔絕巔');
    if ((state.worldBossMilestonesClaimed?.length ?? 0) > 0) needed.push('斬龍尊者');
    if ((state.tribulationStage ?? 0) >= 1) needed.push('逆天渡劫人');
    if ((state.outerDemonClears ?? 0) >= 1) {
      needed.push('域外伏魔尊');
      needed.push('斬魔真君');
    }
    if ((state.outerDemonClears ?? 0) >= 3) needed.push('萬界鎮魔尊');
    if ((state.outerDemonClears ?? 0) >= 5) needed.push('天魔破滅道祖');

    // Ranking
    if ((state.rankBestPosition ?? 101) <= 100) needed.push('百強新秀');
    if ((state.rankBestPosition ?? 101) <= 50) needed.push('仙榜英傑');
    if ((state.rankWinsTotal ?? 0) >= 5) needed.push('論道宗師');
    if ((state.rankBestPosition ?? 101) <= 10) needed.push('十方劍魁');
    if ((state.rankBestPosition ?? 101) === 1) needed.push('獨斷萬古');
    if ((state.giantSlayerWins ?? 0) >= 1) needed.push('越階屠神');

    // Wealth / VIP
    if (state.totalRecharged >= 98) needed.push('雲海仙客');
    if (state.totalRecharged >= 648) needed.push('紫氣真君');
    if (state.totalRecharged >= 2880) needed.push('太古道尊');
    if (state.totalRecharged >= 10888) needed.push('萬界財神');
    if (state.totalRecharged >= (GENERATED_RANKING_NPCS[0]?.recharged ?? 188888)) {
      needed.push('萬界首富');
    }
    if (getVipLevel(state.totalRecharged) >= 15) needed.push('天道眷顧');

    // Elegance Resonance Titles (霓裳風華)
    const costumeElegance = getCostumeBonuses(state.ownedCostumes ?? []).eleganceScore;
    if (costumeElegance >= 100) needed.push('衣冠勝雪');
    if (costumeElegance >= 500) needed.push('絕代風華');
    if (costumeElegance >= 1500) needed.push('仙姿絕世');
    if (costumeElegance >= 5000) needed.push('萬古霓裳尊');

    // Honor Costumes auto-unlocks
    const neededCostumes: string[] = [];
    if (state.realmIndex >= 40) neededCostumes.push('aura_ascend_cloud');
    if (state.towerFloor > 25) neededCostumes.push('aura_crimson_lotus');
    if ((state.rankBestPosition ?? 101) <= 1) neededCostumes.push('back_rank_supreme');
    if (state.realmIndex >= 68) neededCostumes.push('aura_emperor_seal');
    if (state.totalRecharged >= 6480) neededCostumes.push('robe_taichu');
    if (state.totalRecharged >= 10888) neededCostumes.push('back_chaos_yinyang');
    if (state.realmIndex >= 92) neededCostumes.push('aura_eternal_dao');

    const ownedCostumeSet = new Set((state.ownedCostumes ?? []).map((c) => c.id));
    const missingCostumes = neededCostumes.filter((id) => !ownedCostumeSet.has(id));
    const missing = needed.filter((t) => !state.unlockedTitles.includes(t));

    if (missing.length > 0 || missingCostumes.length > 0) {
      setState((prev) => ({
        ...prev,
        unlockedTitles:
          missing.length > 0 ? Array.from(new Set([...prev.unlockedTitles, ...missing])) : prev.unlockedTitles,
        ownedCostumes:
          missingCostumes.length > 0
            ? [
                ...(prev.ownedCostumes ?? []),
                ...missingCostumes.map((id) => ({ id, stars: 0 })),
              ]
            : prev.ownedCostumes,
      }));
    }
  }, [
    loaded,
    state.realmIndex,
    state.gachaState,
    state.treasurePulls,
    state.treasures,
    state.wheelSpinsTotal,
    state.auctionBoughtIds,
    state.signInDay,
    state.claimedCustomActivities,
    state.sevenDayClaimed,
    state.pillInventory,
    state.dailyExpPillsUsed,
    state.towerFloor,
    state.worldBossMilestonesClaimed,
    state.tribulationStage,
    state.outerDemonClears,
    state.rankBestPosition,
    state.rankWinsTotal,
    state.giantSlayerWins,
    state.totalRecharged,
    state.unlockedTitles,
    state.ownedCostumes,
  ]);

  const challengeRankingNpc = useCallback(
    (npc: RankingNpc, rank: number) => {
      const cur = stateRef.current;
      const totalAllowed = RANK_DAILY_FREE_CHALLENGES + (cur.rankExtraChallengesBought ?? 0);
      const used = cur.rankChallengesUsed ?? 0;
      if (used >= totalAllowed) {
        showToast(`今日挑戰次數已用盡（可花費 ${RANK_EXTRA_CHALLENGE_COST_VOUCHERS} 代金券加購）`);
        return;
      }
      const enemy = buildNpcBattleEnemy(npc, rank);
      const s = statsRef.current;
      const presets = sanitizeRotationPresets(cur.rotationPresets, cur);
      const activePresetId: RotationPresetId = cur.activeRotationPreset ?? 'burst';
      const rotationSlots = presets[activePresetId] ?? buildDefaultRotationPresets(cur).burst;
      const initialIntent = getEnemyNextIntent(enemy, 1, enemy.hp, enemy.hp);
      setBattle({
        mode: 'ranking',
        enemy,
        playerHp: s.maxHp,
        playerMaxHp: s.maxHp,
        playerMp: s.maxMp,
        playerMaxMp: s.maxMp,
        playerStatuses: [],
        enemyHp: enemy.hp,
        enemyMaxHp: enemy.hp,
        enemyShield: 0,
        enemyEnraged: false,
        totalDamageDealt: 0,
        nextIntent: initialIntent,
        enemyStatuses: [],
        turn: 1,
        busy: false,
        phase: 'active',
        logs: [
          {
            id: `log_0`,
            text: `仙榜論道！挑戰第 ${rank} 名【${npc.name}・${npc.style}】（戰力 ${formatNum(npc.power)}）`,
            tone: 'system',
          },
        ],
        lastShake: 'none',
        vfxType: 'none',
        vfxSeq: 0,
        floats: [],
        artifactCooldown: 0,
        lastMoveBanner: `仙榜論道：迎戰第 ${rank} 名【${npc.name}】`,
        rankTargetNpcId: npc.id,
        rankTargetRank: rank,
        rankTargetPower: npc.power,
        activePresetId,
        rotationSlots,
        slotCooldowns: new Array(ROTATION_SLOT_COUNT).fill(0),
        rotationCursor: 0,
        lastCastSlotIndex: null,
        lastCastPath: null,
        comboStacks: 0,
        frostStacks: 0,
        chargeNextMult: 0,
        invincibleReady: false,
      });
    },
    [showToast]
  );

  const buyExtraRankChallenge = useCallback(() => {
    const cur = stateRef.current;
    if (cur.resources.vouchers < RANK_EXTRA_CHALLENGE_COST_VOUCHERS) {
      showToast(`代金券不足，需 ${RANK_EXTRA_CHALLENGE_COST_VOUCHERS} 代金券`);
      return;
    }
    setState((prev) => ({
      ...prev,
      totalRecharged: prev.totalRecharged + RANK_EXTRA_CHALLENGE_COST_VOUCHERS,
      rankExtraChallengesBought: (prev.rankExtraChallengesBought ?? 0) + 1,
      resources: {
        ...prev.resources,
        vouchers: prev.resources.vouchers - RANK_EXTRA_CHALLENGE_COST_VOUCHERS,
      },
    }));
    soundFx.stamp(cur.muted);
    showToast('已購得額外 1 次仙榜論道機會（計入 VIP 與累充）');
  }, [showToast]);

  const worshipRankLeader = useCallback(() => {
    const cur = stateRef.current;
    const today = getTodayKey();
    if (cur.rankWorshipDate === today) {
      showToast('今日已膜拜過榜首，明日再來');
      return;
    }
    setState((prev) => ({
      ...prev,
      rankWorshipDate: today,
      resources: {
        ...prev.resources,
        spiritStones: prev.resources.spiritStones + RANK_WORSHIP_REWARD_STONES,
      },
    }));
    soundFx.breakthrough(cur.muted);
    showToast(`虔誠膜拜仙榜魁首，獲得靈石 +${formatNum(RANK_WORSHIP_REWARD_STONES)}`);
  }, [showToast]);

  const claimRankMilestone = useCallback(
    (rankThreshold: number) => {
      const cur = stateRef.current;
      const ms = RANK_MILESTONES.find((m) => m.rank === rankThreshold);
      if (!ms) return;
      if ((cur.rankMilestonesClaimed ?? []).includes(rankThreshold)) return;
      if ((cur.rankBestPosition ?? 101) > rankThreshold) {
        showToast(`需戰力榜歷史最佳達第 ${rankThreshold} 名內`);
        return;
      }
      setState((prev) => {
        const nextTitles =
          ms.titleReward && !prev.unlockedTitles.includes(ms.titleReward)
            ? [...prev.unlockedTitles, ms.titleReward]
            : prev.unlockedTitles;
        return {
          ...prev,
          rankMilestonesClaimed: [...(prev.rankMilestonesClaimed ?? []), rankThreshold],
          unlockedTitles: nextTitles,
          activeTitle: ms.titleReward ?? prev.activeTitle,
          resources: {
            ...prev.resources,
            immortalJade: prev.resources.immortalJade + ms.rewards.jade,
            rankTokens: (prev.resources.rankTokens ?? 0) + ms.rewards.rankTokens,
            starUpStones: (prev.resources.starUpStones ?? 0) + (ms.rewards.starUpStones ?? 0),
            skillScrolls: (prev.resources.skillScrolls ?? 0) + (ms.rewards.skillScrolls ?? 0),
            mythicShards: (prev.resources.mythicShards ?? 0) + (ms.rewards.mythicShards ?? 0),
          },
        };
      });
      soundFx.breakthrough(cur.muted);
      showToast(`已領取奪榜里程碑【${ms.label}】${ms.titleReward ? `，獲得稱號「${ms.titleReward}」` : ''}`);
    },
    [showToast]
  );

  const claimRankEventTask = useCallback(
    (taskId: string) => {
      const cur = stateRef.current;
      const task = RANK_EVENT_TASKS.find((t) => t.id === taskId);
      if (!task || (cur.rankEventClaimed ?? []).includes(taskId)) return;
      const done =
        task.kind === 'challenges'
          ? (cur.rankChallengesTotal ?? 0) >= task.target
          : task.kind === 'wins'
            ? (cur.rankWinsTotal ?? 0) >= task.target
            : task.kind === 'bestRank'
              ? (cur.rankBestPosition ?? 101) <= task.target
              : (cur.giantSlayerWins ?? 0) >= task.target;
      if (!done) {
        showToast('尚未達成此奪榜任務條件');
        return;
      }
      setState((prev) => {
        const nextTitles =
          task.titleReward && !prev.unlockedTitles.includes(task.titleReward)
            ? [...prev.unlockedTitles, task.titleReward]
            : prev.unlockedTitles;
        return {
          ...prev,
          rankEventClaimed: [...(prev.rankEventClaimed ?? []), taskId],
          unlockedTitles: nextTitles,
          activeTitle: task.titleReward ?? prev.activeTitle,
          resources: {
            ...prev.resources,
            immortalJade: prev.resources.immortalJade + task.rewards.jade,
            skillScrolls: (prev.resources.skillScrolls ?? 0) + task.rewards.skillScrolls,
            rankTokens: (prev.resources.rankTokens ?? 0) + (task.rewards.rankTokens ?? 0),
            mythicShards: (prev.resources.mythicShards ?? 0) + (task.rewards.mythicShards ?? 0),
          },
        };
      });
      soundFx.breakthrough(cur.muted);
      showToast(`已領取奪榜任務【${task.title}】${task.titleReward ? `，獲得稱號「${task.titleReward}」` : ''}`);
    },
    [showToast]
  );

  const craftPill = useCallback(
    (pillId: string, count: number) => {
      const cur = stateRef.current;
      const def = PILL_BY_ID[pillId];
      if (!def || count <= 0) return;
      const alchemyLvl = cur.buildings.alchemyRoom ?? 1;
      const discount = Math.max(0.65, 1 - (alchemyLvl - 1) * 0.03);
      const totalHerbs = Math.round(def.herbCost * count * discount);
      const totalStones = Math.round(def.stoneCost * count * discount);
      if (cur.resources.herbs < totalHerbs || cur.resources.spiritStones < totalStones) {
        showToast(`材料不足（需靈草 ${formatNum(totalHerbs)}、靈石 ${formatNum(totalStones)}）`);
        return;
      }
      const critChance = Math.min(0.45, 0.12 + (alchemyLvl - 1) * 0.025);
      let produced = 0;
      let crits = 0;
      for (let i = 0; i < count; i++) {
        if (Math.random() < critChance) {
          produced += 2;
          crits += 1;
        } else {
          produced += 1;
        }
      }
      setState((prev) => ({
        ...prev,
        pillInventory: {
          ...(prev.pillInventory ?? {}),
          [pillId]: ((prev.pillInventory ?? {})[pillId] ?? 0) + produced,
        },
        resources: {
          ...prev.resources,
          herbs: prev.resources.herbs - totalHerbs,
          spiritStones: prev.resources.spiritStones - totalStones,
          breakthroughPills:
            pillId === 'pill_pojing'
              ? prev.resources.breakthroughPills + produced
              : prev.resources.breakthroughPills,
          cultivationPills:
            pillId === 'pill_juqi'
              ? prev.resources.cultivationPills + produced
              : prev.resources.cultivationPills,
        },
      }));
      soundFx.breakthrough(cur.muted);
      showToast(
        crits > 0
          ? `丹成極品！煉製【${def.name}】×${produced}（觸發 ${crits} 次雙倍）`
          : `煉丹成功！獲得【${def.name}】×${produced}`
      );
    },
    [showToast]
  );

  const consumePill = useCallback(
    (pillId: string) => {
      const cur = stateRef.current;
      const def = PILL_BY_ID[pillId];
      if (!def) return;
      const invCount =
        pillId === 'pill_juqi'
          ? Math.max(cur.pillInventory?.pill_juqi ?? 0, cur.resources.cultivationPills ?? 0)
          : pillId === 'pill_pojing'
            ? Math.max(cur.pillInventory?.pill_pojing ?? 0, cur.resources.breakthroughPills ?? 0)
            : cur.pillInventory?.[pillId] ?? 0;
      if (invCount <= 0) {
        showToast(`【${def.name}】數量不足，可於煉丹房煉製`);
        return;
      }

      if (def.category === 'exp') {
        const vipLvl = getVipLevel(cur.totalRecharged);
        const cap = getDailyExpPillCap(cur.realmIndex, vipLvl);
        if ((cur.dailyExpPillsUsed ?? 0) >= cap) {
          showToast(`今日修為丹已達上限（${cap} 顆），可使用洗髓清丹液重置`);
          return;
        }
        const secActive = isSecondaryTrackActive(cur);
        const targetRealmIdx = secActive
          ? Math.max(0, Math.min(cur.realmIndex, Math.min(MAX_REALM_INDEX, cur.secondaryRealmIndex ?? 0)))
          : Math.min(cur.realmIndex, MAX_REALM_INDEX);
        const stage = REALM_STAGES[targetRealmIdx];
        const gain = computeScaledPillExpGain(stage.expRequired, def.rarity);
        setState((prev) => {
          const prevSecActive = isSecondaryTrackActive(prev);
          const nextInv = { ...(prev.pillInventory ?? {}) };
          nextInv[pillId] = Math.max(0, (pillId === 'pill_juqi' ? invCount : nextInv[pillId] ?? 0) - 1);
          return {
            ...prev,
            exp: prevSecActive ? prev.exp : prev.exp + gain,
            secondaryExp: prevSecActive ? (prev.secondaryExp ?? 0) + gain : prev.secondaryExp ?? 0,
            dailyExpPillsUsed: (prev.dailyExpPillsUsed ?? 0) + 1,
            pillInventory: nextInv,
            resources: {
              ...prev.resources,
              cultivationPills:
                pillId === 'pill_juqi'
                  ? Math.max(0, nextInv[pillId])
                  : prev.resources.cultivationPills,
            },
          };
        });
        soundFx.tapQi(cur.muted);
        showToast(
          secActive
            ? `服下【${def.name}】，輔修修為 +${formatNum(gain)}`
            : `服下【${def.name}】，修為 +${formatNum(gain)}`
        );
        return;
      }

      if (def.category === 'buff') {
        const now = Date.now();
        const durMs = (def.buffDurationSec ?? 600) * 1000;
        setState((prev) => {
          const baseEnd = prev.qiBuffUntil > now && prev.qiBuffPct === def.buffQiPct ? prev.qiBuffUntil : now;
          return {
            ...prev,
            qiBuffUntil: baseEnd + durMs,
            qiBuffPct: def.buffQiPct ?? 50,
            qiBuffName: def.name,
            pillInventory: {
              ...(prev.pillInventory ?? {}),
              [pillId]: Math.max(0, ((prev.pillInventory ?? {})[pillId] ?? 0) - 1),
            },
          };
        });
        soundFx.breakthrough(cur.muted);
        showToast(`服下【${def.name}】，修煉速度 +${def.buffQiPct}%（10 分鐘）`);
        return;
      }

      if (def.category === 'stat' && def.statType && def.statValue) {
        const cap = getStatPillCap(cur.realmIndex);
        const used = (cur.statPillsUsed ?? {})[pillId] ?? 0;
        if (used >= cap) {
          showToast(`當前境界【${def.name}】已達服用上限（${cap} 顆），突破後解鎖更多`);
          return;
        }
        const realmScale = Math.max(1, Math.pow(1.22, cur.realmIndex * 0.65));
        const val = Math.round(def.statValue * realmScale);
        setState((prev) => ({
          ...prev,
          statPillsUsed: {
            ...(prev.statPillsUsed ?? {}),
            [pillId]: used + 1,
          },
          statBonus: {
            ...prev.statBonus,
            [def.statType!]: (prev.statBonus[def.statType!] ?? 0) + val,
          },
          pillInventory: {
            ...(prev.pillInventory ?? {}),
            [pillId]: Math.max(0, ((prev.pillInventory ?? {})[pillId] ?? 0) - 1),
          },
        }));
        soundFx.stamp(cur.muted);
        showToast(
          `服下【${def.name}】，永久基礎${def.statType === 'atk' ? '攻擊' : def.statType === 'hp' ? '氣血' : '防禦'} +${formatNum(val)}`
        );
        return;
      }

      if (def.category === 'breakthrough') {
        setState((prev) => ({ ...prev, selectedBreakthroughPillId: pillId, useBreakthroughPill: true }));
        showToast(`已選定破境丹：【${def.name}】`);
      }
    },
    [showToast]
  );

  const selectBreakthroughPill = useCallback((pillId: string) => {
    setState((prev) => ({ ...prev, selectedBreakthroughPillId: pillId, useBreakthroughPill: true }));
  }, []);

  const useCleanseLiquid = useCallback(() => {
    const cur = stateRef.current;
    if ((cur.resources.cleanseLiquid ?? 0) <= 0) {
      showToast('洗髓清丹液不足');
      return;
    }
    setState((prev) => ({
      ...prev,
      dailyExpPillsUsed: 0,
      resources: {
        ...prev.resources,
        cleanseLiquid: Math.max(0, (prev.resources.cleanseLiquid ?? 0) - 1),
      },
    }));
    soundFx.breakthrough(cur.muted);
    showToast('已飲用【洗髓清丹液】，今日修為丹服用上限已重置歸零！');
  }, [showToast]);

  const buyCleanseLiquid = useCallback(() => {
    const cur = stateRef.current;
    if (cur.resources.vouchers < PILL_RESET_LIQUID_COST_VOUCHERS) {
      showToast(`代金券不足，需 ${PILL_RESET_LIQUID_COST_VOUCHERS} 代金券`);
      return;
    }
    setState((prev) => ({
      ...prev,
      totalRecharged: prev.totalRecharged + PILL_RESET_LIQUID_COST_VOUCHERS,
      dailyExpPillsUsed: 0,
      resources: {
        ...prev.resources,
        vouchers: prev.resources.vouchers - PILL_RESET_LIQUID_COST_VOUCHERS,
      },
    }));
    soundFx.breakthrough(cur.muted);
    showToast('已購買並飲用【洗髓清丹液】，今日吃丹上限已重置！（計入 VIP 與累充）');
  }, [showToast]);

  const buyAlchemyPack = useCallback(
    (packId: string) => {
      const cur = stateRef.current;
      const pack = ALCHEMY_PACKS.find((p) => p.id === packId);
      if (!pack) return;
      if (cur.resources.vouchers < pack.costVouchers) {
        showToast(`代金券不足，需 ${pack.costVouchers} 代金券`);
        return;
      }
      setState((prev) => {
        const nextPills = { ...(prev.pillInventory ?? {}) };
        if (pack.rewards.pills) {
          for (const [pid, qty] of Object.entries(pack.rewards.pills)) {
            nextPills[pid] = (nextPills[pid] ?? 0) + qty;
          }
        }
        return {
          ...prev,
          totalRecharged: prev.totalRecharged + pack.costVouchers,
          pillInventory: nextPills,
          resources: {
            ...prev.resources,
            vouchers: prev.resources.vouchers - pack.costVouchers,
            herbs: prev.resources.herbs + (pack.rewards.herbs ?? 0),
            cleanseLiquid: (prev.resources.cleanseLiquid ?? 0) + (pack.rewards.cleanseLiquid ?? 0),
            exploreTokens: (prev.resources.exploreTokens ?? 0) + (pack.rewards.exploreTokens ?? 0),
            cultivationPills:
              prev.resources.cultivationPills + (pack.rewards.pills?.pill_juqi ?? 0),
          },
        };
      });
      soundFx.breakthrough(cur.muted);
      showToast(`已購得【${pack.name}】（計入 VIP 與累充）`);
    },
    [showToast]
  );

  const pullTreasure = useCallback(
    (count: 1 | 10, useJade = false) => {
      const cur = stateRef.current;
      const tokens = cur.resources.exploreTokens ?? 0;
      const jadeCost = count === 1 ? TREASURE_GACHA_COST_SINGLE_JADE : TREASURE_GACHA_COST_TEN_JADE;
      const spendTokens = !useJade && tokens >= count;

      if (!spendTokens && cur.resources.immortalJade < jadeCost) {
        showToast(`探寶令不足（需 ${count} 枚）且仙玉不足（需 ${formatNum(jadeCost)}）`);
        return;
      }

      const { results, nextPity } = pullTreasureGacha(count, cur.treasurePity ?? 40);
      setState((prev) => {
        const list = (prev.treasures ?? []).map((t) => ({ ...t }));
        for (const r of results) {
          const idx = list.findIndex((t) => t.id === r.treasureId);
          if (idx >= 0) {
            list[idx].shards += 1;
          } else {
            list.push({ id: r.treasureId, stars: 0, shards: 0 });
          }
        }
        return {
          ...prev,
          treasures: list,
          treasurePulls: (prev.treasurePulls ?? 0) + count,
          treasurePity: nextPity,
          resources: {
            ...prev.resources,
            exploreTokens: spendTokens ? tokens - count : prev.resources.exploreTokens ?? 0,
            immortalJade: spendTokens ? prev.resources.immortalJade : prev.resources.immortalJade - jadeCost,
          },
        };
      });
      soundFx.breakthrough(cur.muted);
      setCelebration({
        type: 'gacha',
        title: count === 10 ? '天機尋寶・十連得寶' : '天機尋寶',
        subtitle: `保底剩餘 ${nextPity} 抽必出神品以上古寶`,
        gachaResults: results.map((r) => ({
          name: r.name,
          rarity: r.rarity,
          typeLabel: '上古遺寶',
        })),
      });
    },
    []
  );

  const starUpTreasure = useCallback(
    (treasureId: string) => {
      const cur = stateRef.current;
      const def = TREASURE_BY_ID[treasureId];
      const owned = (cur.treasures ?? []).find((t) => t.id === treasureId);
      if (!def || !owned) return;
      if (owned.stars >= 5) {
        showToast('此古寶已臻五星圓滿');
        return;
      }
      const need = TREASURE_SHARDS_PER_STAR[owned.stars] ?? 5;
      if (owned.shards < need) {
        showToast(`碎片不足（需 ${need} 片，當前 ${owned.shards} 片）`);
        return;
      }
      setState((prev) => ({
        ...prev,
        treasures: (prev.treasures ?? []).map((t) =>
          t.id === treasureId ? { ...t, stars: t.stars + 1, shards: t.shards - need } : t
        ),
      }));
      soundFx.breakthrough(cur.muted);
      showToast(`【${def.name}】升至 ${owned.stars + 1} 星！全隊百分比加成大幅躍升`);
    },
    [showToast]
  );

  const starUpGuBao = useCallback(
    (gubaoId: string) => {
      const cur = stateRef.current;
      const def = GUBAO_BY_ID[gubaoId];
      if (!def) return;
      const stars = getGuBaoOwnedStars(def, cur);
      if (stars < 0) return;
      if (stars >= GUBAO_STAR_MAX) {
        showToast('此古寶已臻五星圓滿');
        return;
      }
      const shards = getGuBaoShardsCount(def, cur);
      const need = getGuBaoStarCost(stars);
      if (shards < need) {
        showToast(`碎片不足（需 ${need} 片，當前 ${shards} 片）`);
        return;
      }
      setState((prev) => {
        const nextLevels = { ...(prev.gubaoLevels ?? {}) };
        const nextShards = { ...(prev.gubaoShards ?? {}) };
        let nextTreasures = prev.treasures ?? [];
        const curStars = getGuBaoOwnedStars(def, prev);
        const curShards = getGuBaoShardsCount(def, prev);
        const cost = getGuBaoStarCost(curStars);
        if (curStars < 0 || curStars >= GUBAO_STAR_MAX || curShards < cost) return prev;
        nextLevels[def.id] = curStars + 1;
        nextShards[def.id] = curShards - cost;
        // If synced with a legacy treasure ID, keep legacy shard balance aligned
        if (def.existingTreasureId && !(def.id in (prev.gubaoShards ?? {}))) {
          nextTreasures = nextTreasures.map((t) =>
            t.id === def.existingTreasureId ? { ...t, shards: Math.max(0, t.shards - cost) } : t
          );
        }
        return {
          ...prev,
          gubaoLevels: nextLevels,
          gubaoShards: nextShards,
          treasures: nextTreasures,
        };
      });
      soundFx.breakthrough(cur.muted);
      showToast(`【${def.name}】升至 ${stars + 1} 星！古寶效果與基礎屬性提升`);
    },
    [showToast]
  );

  const starUpAllGuBao = useCallback((): number => {
    const cur = stateRef.current;
    let totalUpgrades = 0;

    setState((prev) => {
      const nextLevels = { ...(prev.gubaoLevels ?? {}) };
      const nextShards = { ...(prev.gubaoShards ?? {}) };
      const nextTreasures = [...(prev.treasures ?? [])];
      let upgrades = 0;

      // 1) Upgrade all 20 extended GuBao entries
      for (const def of GUBAO_LIST) {
        let stars = getGuBaoOwnedStars(def, {
          treasures: nextTreasures,
          gubaoLevels: nextLevels,
          gubaoShards: nextShards,
        });
        if (stars < 0 || stars >= GUBAO_STAR_MAX) continue;
        let shards = getGuBaoShardsCount(def, {
          treasures: nextTreasures,
          gubaoLevels: nextLevels,
          gubaoShards: nextShards,
        });
        let changed = false;
        while (stars < GUBAO_STAR_MAX) {
          const need = getGuBaoStarCost(stars);
          if (shards < need) break;
          shards -= need;
          stars += 1;
          upgrades += 1;
          changed = true;
        }
        if (changed) {
          nextLevels[def.id] = stars;
          nextShards[def.id] = shards;
        }
      }

      // 2) Upgrade all legacy treasures in state.treasures
      for (let i = 0; i < nextTreasures.length; i++) {
        const t = nextTreasures[i];
        let stars = t.stars;
        let shards = t.shards;
        let changed = false;
        while (stars < 5) {
          const need = TREASURE_SHARDS_PER_STAR[stars] ?? 5;
          if (shards < need) break;
          shards -= need;
          stars += 1;
          upgrades += 1;
          changed = true;
        }
        if (changed) {
          nextTreasures[i] = { ...t, stars, shards };
        }
      }

      totalUpgrades = upgrades;
      if (upgrades === 0) return prev;
      return {
        ...prev,
        gubaoLevels: nextLevels,
        gubaoShards: nextShards,
        treasures: nextTreasures,
      };
    });

    if (totalUpgrades > 0) {
      soundFx.breakthrough(cur.muted);
      showToast(`一鍵升星完成，共提升 ${totalUpgrades} 顆古寶星級！`);
    } else {
      showToast('目前沒有碎片足夠的古寶可升星');
    }
    return totalUpgrades;
  }, [showToast]);

  const gmGrantAllPills = useCallback(() => {
    setState((prev) => {
      const nextPills = { ...(prev.pillInventory ?? {}) };
      for (const p of PILLS_DATA) {
        nextPills[p.id] = (nextPills[p.id] ?? 0) + 50;
      }
      return {
        ...prev,
        pillInventory: nextPills,
        resources: {
          ...prev.resources,
          cultivationPills: prev.resources.cultivationPills + 50,
          breakthroughPills: prev.resources.breakthroughPills + 50,
          cleanseLiquid: (prev.resources.cleanseLiquid ?? 0) + 10,
          exploreTokens: (prev.resources.exploreTokens ?? 0) + 50,
        },
        gmLogs: addGmLog(prev, '發放神丹與探寶令', '各階丹藥 ×50、洗髓清丹液 ×10、探寶令 ×50'),
      };
    });
    soundFx.breakthrough(stateRef.current.muted);
    showToast('已發放各階神丹 ×50、洗髓清丹液 ×10、探寶令 ×50');
  }, [addGmLog, showToast]);

  const gmResetPillCap = useCallback(() => {
    setState((prev) => ({
      ...prev,
      dailyExpPillsUsed: 0,
      statPillsUsed: {},
      gmLogs: addGmLog(prev, '重置吃丹上限', '已清空今日修為丹與屬性丹服用紀錄'),
    }));
    soundFx.stamp(stateRef.current.muted);
    showToast('已重置今日修為丹與屬性丹服用上限');
  }, [addGmLog, showToast]);

  const gmUnlockAllTreasures = useCallback(() => {
    setState((prev) => ({
      ...prev,
      treasures: ANCIENT_TREASURES_DATA.map((t) => ({
        id: t.id,
        stars: 5,
        shards: 99,
      })),
      gmLogs: addGmLog(prev, '解鎖全古寶', `已解鎖全部 ${ANCIENT_TREASURES_DATA.length} 件古寶並滿星補滿碎片`),
    }));
    soundFx.breakthrough(stateRef.current.muted);
    showToast(`已一鍵解鎖全部 ${ANCIENT_TREASURES_DATA.length} 件古寶並升滿 5 星！`);
  }, [addGmLog, showToast]);

  const gmUnlockAllTitles = useCallback(() => {
    const allNames = TITLE_DEFS.map((t) => t.name);
    setState((prev) => ({
      ...prev,
      unlockedTitles: Array.from(new Set([...prev.unlockedTitles, ...allNames])),
      activeTitle: '大道永恆',
      gmLogs: addGmLog(prev, '解鎖全稱號', `已解鎖全部 ${allNames.length} 款稱號並佩帶鴻蒙《大道永恆》`),
    }));
    soundFx.breakthrough(stateRef.current.muted);
    showToast(`已一鍵解鎖全部 ${allNames.length} 款稱號，五維百分比加成已全數疊加！`);
  }, [addGmLog, showToast]);

  // === v4.1 Costume System (霓裳閣) ===
  const equipCostume = useCallback(
    (costumeId: string) => {
      const cur = stateRef.current;
      const def = COSTUME_BY_ID[costumeId];
      if (!def) return;
      const owned = (cur.ownedCostumes ?? []).some((c) => c.id === costumeId);
      if (!owned) {
        showToast('尚未獲得此時裝');
        return;
      }
      soundFx.stamp(cur.muted);
      setState((prev) => ({
        ...prev,
        equippedCostumes: {
          ...prev.equippedCostumes,
          [def.slot]: costumeId,
        },
      }));
      showToast(`已幻化穿戴【${def.name}】`);
    },
    [showToast]
  );

  const unequipCostume = useCallback(
    (slot: CostumeSlot) => {
      const cur = stateRef.current;
      const currentId = cur.equippedCostumes?.[slot];
      if (!currentId) return;
      const def = COSTUME_BY_ID[currentId];
      soundFx.stamp(cur.muted);
      setState((prev) => ({
        ...prev,
        equippedCostumes: {
          ...prev.equippedCostumes,
          [slot]: '',
        },
      }));
      showToast(def ? `已卸下【${def.name}】，恢復基礎造型` : '已卸下該部位外觀');
    },
    [showToast]
  );

  const buyCostumeDirect = useCallback(
    (costumeId: string) => {
      const cur = stateRef.current;
      const def = COSTUME_BY_ID[costumeId];
      if (!def || def.sourceType !== 'shop' || !def.costVouchers) return;
      const alreadyOwned = (cur.ownedCostumes ?? []).some((c) => c.id === costumeId);
      if (alreadyOwned) {
        showToast(`已擁有【${def.name}】`);
        return;
      }
      if (cur.resources.vouchers < def.costVouchers) {
        showToast(`代金券不足（需 ${def.costVouchers} 代金券）`);
        return;
      }
      const prevVip = getVipLevel(cur.totalRecharged);
      const nextRecharge = cur.totalRecharged + def.costVouchers;
      const nextVip = getVipLevel(nextRecharge);

      setState((prev) => ({
        ...prev,
        totalRecharged: nextRecharge,
        maxSingleRecharge: Math.max(prev.maxSingleRecharge ?? 0, def.costVouchers!),
        ownedCostumes: [...(prev.ownedCostumes ?? []), { id: costumeId, stars: 0 }],
        equippedCostumes: {
          ...prev.equippedCostumes,
          [def.slot]: costumeId,
        },
        resources: {
          ...prev.resources,
          vouchers: prev.resources.vouchers - def.costVouchers!,
        },
      }));
      soundFx.recharge(cur.muted);
      setCelebration({
        type: 'recharge',
        title: '霓裳華服入手',
        subtitle: `已購得並穿戴【${def.name}】`,
        amountText: `累充 +${def.costVouchers} · VIP 經驗 +${def.costVouchers}`,
        rewards: [
          `部位：${COSTUME_SLOT_LABELS[def.slot]}`,
          `風華值 +${def.elegance}（永久五維百分比疊加）`,
          nextVip > prevVip ? `尊享晉升 VIP${nextVip}` : '',
        ].filter(Boolean),
      });
    },
    [showToast]
  );

  const pullCostumeBox = useCallback(
    (count: 1 | 10) => {
      const cur = stateRef.current;
      const jadeCost = count === 10 ? COSTUME_GACHA_TEN_JADE : COSTUME_GACHA_SINGLE_JADE;
      if (cur.resources.immortalJade < jadeCost) {
        showToast(`仙玉不足（需 ${formatNum(jadeCost)} 仙玉）`);
        return;
      }
      const ownedSet = new Set((cur.ownedCostumes ?? []).map((c) => c.id));
      const { results, nextPity } = performCostumeGachaPulls(
        count,
        cur.costumeGachaPity ?? COSTUME_GACHA_PITY_LIMIT,
        ownedSet
      );

      setState((prev) => {
        const nextOwned = [...(prev.ownedCostumes ?? [])];
        const nextSet = new Set(nextOwned.map((c) => c.id));
        const nextEquipped = { ...prev.equippedCostumes };
        let silkAdded = 0;

        for (const r of results) {
          silkAdded += r.silkGained;
          if (r.kind === 'costume' && r.costumeId && !nextSet.has(r.costumeId)) {
            nextSet.add(r.costumeId);
            nextOwned.push({ id: r.costumeId, stars: 0 });
            const def = COSTUME_BY_ID[r.costumeId];
            if (def && !nextEquipped[def.slot]) {
              nextEquipped[def.slot] = def.id;
            }
          }
        }

        return {
          ...prev,
          ownedCostumes: nextOwned,
          equippedCostumes: nextEquipped,
          costumeGachaPulls: (prev.costumeGachaPulls ?? 0) + count,
          costumeGachaPity: nextPity,
          resources: {
            ...prev.resources,
            immortalJade: prev.resources.immortalJade - jadeCost,
            silkFragments: (prev.resources.silkFragments ?? 0) + silkAdded,
          },
        };
      });

      const hasHigh = results.some(
        (r) => r.rarity === 'saint' || r.rarity === 'chaos' || r.rarity === 'primordial'
      );
      if (hasHigh) soundFx.breakthrough(cur.muted);
      else soundFx.recharge(cur.muted);

      setCelebration({
        type: 'gacha',
        title: '霓裳秘匣・時裝尋寶',
        subtitle: `開啟 ${count} 匣 · 距聖品/鴻蒙保底還差 ${nextPity} 抽`,
        gachaResults: results.map((r) => ({
          name: r.name,
          rarity: r.rarity,
          typeLabel: r.typeLabel,
          isUp: r.isUp,
        })),
      });
    },
    [showToast]
  );

  const starUpCostume = useCallback(
    (costumeId: string) => {
      const cur = stateRef.current;
      const def = COSTUME_BY_ID[costumeId];
      const owned = (cur.ownedCostumes ?? []).find((c) => c.id === costumeId);
      if (!def || !owned) return;
      if (owned.stars >= COSTUME_STAR_MAX) {
        showToast('此時裝已臻五星極境');
        return;
      }
      const need = COSTUME_SHARDS_PER_STAR[owned.stars] ?? 240;
      if ((cur.resources.silkFragments ?? 0) < need) {
        showToast(`霓裳錦緞不足（需 ${need}，當前 ${cur.resources.silkFragments ?? 0}）`);
        return;
      }
      setState((prev) => ({
        ...prev,
        ownedCostumes: (prev.ownedCostumes ?? []).map((c) =>
          c.id === costumeId ? { ...c, stars: c.stars + 1 } : c
        ),
        resources: {
          ...prev.resources,
          silkFragments: Math.max(0, (prev.resources.silkFragments ?? 0) - need),
        },
      }));
      soundFx.breakthrough(cur.muted);
      showToast(`【${def.name}】升星至 ${owned.stars + 1} 星！風華值與被動百分比大幅躍升`);
    },
    [showToast]
  );

  const claimEleganceMilestone = useCallback(
    (score: number) => {
      const cur = stateRef.current;
      const ms = ELEGANCE_MILESTONES.find((m) => m.score === score);
      if (!ms || (cur.eleganceClaimed ?? []).includes(score)) return;
      const curEle = getCostumeBonuses(cur.ownedCostumes ?? []).eleganceScore;
      if (curEle < score) {
        showToast(`需風華值達 ${score} 方可領取`);
        return;
      }
      setState((prev) => ({
        ...prev,
        eleganceClaimed: [...(prev.eleganceClaimed ?? []), score],
        unlockedTitles: prev.unlockedTitles.includes(ms.titleName)
          ? prev.unlockedTitles
          : [...prev.unlockedTitles, ms.titleName],
        activeTitle: ms.titleName,
        resources: {
          ...prev.resources,
          immortalJade: prev.resources.immortalJade + ms.rewardJade,
          silkFragments: (prev.resources.silkFragments ?? 0) + ms.rewardSilk,
        },
      }));
      soundFx.breakthrough(cur.muted);
      showToast(`風華共鳴達成【${ms.label}】，獲得稱號《${ms.titleName}》與仙玉 +${ms.rewardJade}！`);
    },
    [showToast]
  );

  const gmUnlockAllCostumes = useCallback(() => {
    setState((prev) => ({
      ...prev,
      ownedCostumes: COSTUMES_DATA.map((c) => ({ id: c.id, stars: 5 })),
      equippedCostumes: {
        robe: 'robe_hongmeng',
        back: 'back_chaos_yinyang',
        aura: 'aura_hongmeng_astrolabe',
      },
      gmLogs: addGmLog(prev, '解鎖全時裝', `已解鎖全部 ${COSTUMES_DATA.length} 件霓裳並升滿 5 星，預設幻化鴻蒙套裝`),
    }));
    soundFx.breakthrough(stateRef.current.muted);
    showToast(`已一鍵解鎖全部 ${COSTUMES_DATA.length} 件時裝並升滿 5 星！`);
  }, [addGmLog, showToast]);

  const gmGrantSilkFragments = useCallback(
    (amount = 9999) => {
      setState((prev) => ({
        ...prev,
        resources: {
          ...prev.resources,
          silkFragments: (prev.resources.silkFragments ?? 0) + amount,
        },
        gmLogs: addGmLog(prev, '發放霓裳錦緞', `霓裳錦緞 +${formatNum(amount)}`),
      }));
      soundFx.recharge(stateRef.current.muted);
      showToast(`天道賜福：霓裳錦緞 +${formatNum(amount)}`);
    },
    [addGmLog, showToast]
  );

  const talkXianYuan = useCallback(
    (companionId: string) => {
      const cur = stateRef.current;
      const def = XIAN_YUAN_BY_ID[companionId];
      if (!def) return { ok: false };
      if (!isCompanionUnlocked(def, cur.realmIndex, cur.unlockAllEvents)) {
        showToast(`需達「${def.unlockRealmLabel}」方能結識 ${def.name}`);
        return { ok: false };
      }
      const xy = sanitizeXianYuanState(cur.xianYuan);
      const prog = xy.companions[companionId];
      if (prog.talkedToday) {
        showToast(`今日已與 ${def.name} 論道，明日再來吧`);
        return { ok: false };
      }
      const preferred = isCompanionPathPreferred(def, cur.cultivationPath);
      const affectionGain = preferred ? XIAN_YUAN_TALK_AFFECTION_BASE * 2 : XIAN_YUAN_TALK_AFFECTION_BASE;
      const nextIdx = (prog.lastDialogueIndex + 1) % def.talkDialogues.length;
      const dialogue = def.talkDialogues[nextIdx] ?? def.talkDialogues[0];

      soundFx.tapQi(cur.muted);
      setState((prev) => {
        const prevXy = sanitizeXianYuanState(prev.xianYuan);
        const prevProg = prevXy.companions[companionId];
        return {
          ...prev,
          xianYuan: {
            ...prevXy,
            companions: {
              ...prevXy.companions,
              [companionId]: {
                ...prevProg,
                affection: prevProg.affection + affectionGain,
                talkedToday: true,
                lastDialogueIndex: nextIdx,
              },
            },
          },
        };
      });
      showToast(
        preferred
          ? `與 ${def.name} 道心相契（流派加成雙倍）！好感 +${affectionGain}`
          : `與 ${def.name} 論道清談，好感 +${affectionGain}`
      );
      return { ok: true, dialogue, affectionGain, preferred };
    },
    [showToast]
  );

  const giftXianYuan = useCallback(
    (companionId: string, giftId: string) => {
      const cur = stateRef.current;
      const def = XIAN_YUAN_BY_ID[companionId];
      const gift = XIAN_YUAN_GIFTS.find((g) => g.id === giftId);
      if (!def || !gift) return false;
      if (!isCompanionUnlocked(def, cur.realmIndex, cur.unlockAllEvents)) {
        showToast(`需達「${def.unlockRealmLabel}」後方可贈禮`);
        return false;
      }
      if (cur.resources.spiritStones < gift.stoneCost) {
        showToast(`靈石不足（需 ${formatNum(gift.stoneCost)} 靈石）`);
        return false;
      }
      const preferred = isCompanionPathPreferred(def, cur.cultivationPath);
      const gain = preferred ? Math.round(gift.affectionGain * 1.5) : gift.affectionGain;
      soundFx.stamp(cur.muted);
      setState((prev) => {
        const prevXy = sanitizeXianYuanState(prev.xianYuan);
        const prevProg = prevXy.companions[companionId];
        return {
          ...prev,
          resources: {
            ...prev.resources,
            spiritStones: Math.max(0, prev.resources.spiritStones - gift.stoneCost),
          },
          xianYuan: {
            ...prevXy,
            companions: {
              ...prevXy.companions,
              [companionId]: {
                ...prevProg,
                affection: prevProg.affection + gain,
              },
            },
          },
        };
      });
      showToast(
        preferred
          ? `贈予 ${def.name}【${gift.name}】（流派親和 1.5 倍），好感 +${gain}！`
          : `贈予 ${def.name}【${gift.name}】，好感 +${gain}！`
      );
      return true;
    },
    [showToast]
  );

  const bondXianYuan = useCallback(
    (companionId: string) => {
      const cur = stateRef.current;
      const def = XIAN_YUAN_BY_ID[companionId];
      if (!def) return false;
      if (!isCompanionUnlocked(def, cur.realmIndex, cur.unlockAllEvents)) {
        showToast(`需達「${def.unlockRealmLabel}」後方可結緣`);
        return false;
      }
      const xy = sanitizeXianYuanState(cur.xianYuan);
      const prog = xy.companions[companionId];
      if (prog.isDaoCompanion) {
        showToast(`已與 ${def.name} 結為道侶`);
        return false;
      }
      if (prog.affection < def.daoBondAffectionReq) {
        showToast(`好感需達 ${def.daoBondAffectionReq} 方可與 ${def.name} 結為道侶`);
        return false;
      }
      soundFx.breakthrough(cur.muted);
      setState((prev) => {
        const prevXy = sanitizeXianYuanState(prev.xianYuan);
        const prevProg = prevXy.companions[companionId];
        return {
          ...prev,
          xianYuan: {
            companions: {
              ...prevXy.companions,
              [companionId]: {
                ...prevProg,
                isDaoCompanion: true,
              },
            },
            activeCompanionId: prevXy.activeCompanionId ?? companionId,
          },
        };
      });
      setCelebration({
        type: 'breakthrough',
        title: `三生有幸・${def.bondTitle}`,
        subtitle: `與 ${def.name}（${def.title}）正式結為仙途道侶！`,
        rewards: [
          `解鎖【每日雙修】（${def.dualCultivateExpMult}x 修為爆發）`,
          `設為同修道侶常駐修煉 +${def.companionQiBonusPct}%`,
        ],
      });
      return true;
    },
    [showToast]
  );

  const dualCultivateXianYuan = useCallback(
    (companionId: string) => {
      const cur = stateRef.current;
      const curStats = statsRef.current;
      const def = XIAN_YUAN_BY_ID[companionId];
      if (!def) return { ok: false };
      if (!isCompanionUnlocked(def, cur.realmIndex, cur.unlockAllEvents)) {
        showToast(`需達「${def.unlockRealmLabel}」後方可雙修`);
        return { ok: false };
      }
      const xy = sanitizeXianYuanState(cur.xianYuan);
      const prog = xy.companions[companionId];
      if (!prog.isDaoCompanion) {
        showToast(`需先與 ${def.name} 結為道侶方可雙修`);
        return { ok: false };
      }
      if (prog.dualCultivatedToday) {
        showToast(`今日已與 ${def.name} 共修完畢，明日再行雙修`);
        return { ok: false };
      }
      const stage = REALM_STAGES[Math.min(cur.realmIndex, MAX_REALM_INDEX)];
      const baseBurst = Math.max(curStats.qiPerSec * 120, Math.round(stage.expRequired * 0.22));
      const expGain = Math.max(120, Math.round(baseBurst * def.dualCultivateExpMult));
      const line =
        def.dualCultivateLines[Math.floor(Math.random() * def.dualCultivateLines.length)] ??
        def.dualCultivateLines[0];

      soundFx.breakthrough(cur.muted);
      setState((prev) => {
        const prevXy = sanitizeXianYuanState(prev.xianYuan);
        const prevProg = prevXy.companions[companionId];
        return {
          ...prev,
          exp: prev.exp + expGain,
          xianYuan: {
            ...prevXy,
            companions: {
              ...prevXy.companions,
              [companionId]: {
                ...prevProg,
                affection: prevProg.affection + 15,
                dualCultivatedToday: true,
              },
            },
          },
        };
      });
      showToast(`與 ${def.name} 雙修圓滿！修為 +${formatNum(expGain)}，好感 +15`);
      return { ok: true, expGain, line };
    },
    [showToast]
  );

  const setActiveCompanion = useCallback(
    (companionId: string | null) => {
      const cur = stateRef.current;
      const xy = sanitizeXianYuanState(cur.xianYuan);
      if (companionId === null) {
        setState((prev) => ({
          ...prev,
          xianYuan: { ...sanitizeXianYuanState(prev.xianYuan), activeCompanionId: null },
        }));
        showToast('已暫停同行雙修道侶');
        return;
      }
      const def = XIAN_YUAN_BY_ID[companionId];
      const prog = xy.companions[companionId];
      if (!def || !prog?.isDaoCompanion) {
        showToast('需先結為道侶方可設為同修道侶');
        return;
      }
      soundFx.stamp(cur.muted);
      setState((prev) => ({
        ...prev,
        xianYuan: {
          ...sanitizeXianYuanState(prev.xianYuan),
          activeCompanionId: companionId,
        },
      }));
      showToast(`已設 ${def.name} 為同修道侶，常駐修煉 +${def.companionQiBonusPct}%！`);
    },
    [showToast]
  );

  const gmMaxXianYuan = useCallback(() => {
    setState((prev) => {
      const nextComp: Record<string, typeof prev.xianYuan.companions[string]> = {};
      for (const c of XIAN_YUAN_COMPANIONS) {
        nextComp[c.id] = {
          affection: 500,
          isDaoCompanion: true,
          talkedToday: false,
          dualCultivatedToday: false,
          lastDialogueIndex: 0,
        };
      }
      return {
        ...prev,
        unlockAllEvents: true,
        xianYuan: {
          companions: nextComp,
          activeCompanionId: prev.xianYuan?.activeCompanionId ?? XIAN_YUAN_COMPANIONS[0].id,
        },
        gmLogs: addGmLog(prev, '解鎖全仙緣道侶', '已解鎖並結緣全部 5 位仙友（好感 500）'),
      };
    });
    soundFx.breakthrough(stateRef.current.muted);
    showToast('已一鍵解鎖並結緣全部 5 位仙友（好感 500）！');
  }, [addGmLog, showToast]);

  // === Taixu XianGe (太虛仙閣限時抽獎) ===
  const pullTaixuGacha = useCallback(
    (count: 1 | 10, currency: 'ticket' | 'stones') => {
      const cur = stateRef.current;
      const ticketCost = count === 10 ? TAIXU_COST_TEN_TICKET : TAIXU_COST_SINGLE_TICKET;
      const stonesCost = count === 10 ? TAIXU_COST_TEN_STONES : TAIXU_COST_SINGLE_STONES;

      if (currency === 'ticket' && cur.resources.gachaTickets < ticketCost) {
        showToast(`尋仙令不足（需 ${ticketCost} 枚）`);
        return { ok: false };
      }
      if (currency === 'stones' && cur.resources.spiritStones < stonesCost) {
        showToast(`靈石不足（需 ${formatNum(stonesCost)} 靈石）`);
        return { ok: false };
      }

      const currentTaixu = sanitizeTaixuGachaState(cur.taixuGacha);
      const { results, nextState } = performTaixuGachaPulls(count, currentTaixu);

      // Track conversions sequentially so duplicate drops in the same 10-pull convert cleanly
      const simCostumes = new Set((cur.ownedCostumes ?? []).map((c) => c.id));
      const simTreasures = new Set((cur.treasures ?? []).map((t) => t.id));
      const convertedNotes: Record<string, string> = {};

      for (const r of results) {
        const def = TAIXU_POOL.find((p) => p.id === r.itemId);
        if (!def) continue;
        if (def.kind === 'costume' && def.costumeId) {
          if (simCostumes.has(def.costumeId)) {
            const cDef = COSTUME_BY_ID[def.costumeId];
            const silk = COSTUME_DUPLICATE_SHARDS[cDef?.rarity ?? def.rarity] ?? 42;
            convertedNotes[r.uid] = `已有華服 → 轉化霓裳錦緞 ×${silk}`;
          } else {
            simCostumes.add(def.costumeId);
          }
        } else if (def.kind === 'treasure' && def.treasureId) {
          if (simTreasures.has(def.treasureId)) {
            convertedNotes[r.uid] = '已有古寶 → 轉化升星碎片 +1';
          } else {
            simTreasures.add(def.treasureId);
          }
        }
      }

      setState((prev) => {
        const nextOwnedCostumes = [...(prev.ownedCostumes ?? [])];
        const ownedCostumeIds = new Set(nextOwnedCostumes.map((c) => c.id));
        const nextTreasures = [...(prev.treasures ?? [])];
        const nextPillInventory = { ...(prev.pillInventory ?? {}) };
        const prevXy = sanitizeXianYuanState(prev.xianYuan);
        const nextCompanions = { ...prevXy.companions };

        let silkAdded = 0;
        let stonesAdded = 0;
        let tribulationPillsAdded = 0;
        let breakthroughPillsAdded = 0;

        // Pick active or first unlocked companion for XianYuan gift drops
        const unlockedComp = XIAN_YUAN_COMPANIONS.find((c) =>
          isCompanionUnlocked(c, prev.realmIndex, prev.unlockAllEvents)
        );
        const giftTargetId =
          prevXy.activeCompanionId && nextCompanions[prevXy.activeCompanionId]
            ? prevXy.activeCompanionId
            : unlockedComp?.id ?? XIAN_YUAN_COMPANIONS[0].id;

        for (const r of results) {
          const def = TAIXU_POOL.find((p) => p.id === r.itemId);
          if (!def) continue;

          if (def.kind === 'costume' && def.costumeId) {
            if (ownedCostumeIds.has(def.costumeId)) {
              const cDef = COSTUME_BY_ID[def.costumeId];
              silkAdded += COSTUME_DUPLICATE_SHARDS[cDef?.rarity ?? def.rarity] ?? 42;
            } else {
              ownedCostumeIds.add(def.costumeId);
              nextOwnedCostumes.push({ id: def.costumeId, stars: 0 });
            }
          } else if (def.kind === 'treasure' && def.treasureId) {
            const idx = nextTreasures.findIndex((t) => t.id === def.treasureId);
            if (idx >= 0) {
              nextTreasures[idx] = {
                ...nextTreasures[idx],
                shards: nextTreasures[idx].shards + 1,
              };
            } else {
              nextTreasures.push({ id: def.treasureId, stars: 0, shards: 0 });
            }
          } else if (def.kind === 'tribulationPill') {
            if (def.pillId) {
              const amt = def.amount ?? 1;
              nextPillInventory[def.pillId] = (nextPillInventory[def.pillId] ?? 0) + amt;
              if (def.pillId === 'pill_pojing') {
                breakthroughPillsAdded += amt;
              }
            }
            tribulationPillsAdded += def.bonusTribulationPills ?? 0;
          } else if (def.kind === 'expPill' && def.pillId) {
            const amt = def.amount ?? 1;
            nextPillInventory[def.pillId] = (nextPillInventory[def.pillId] ?? 0) + amt;
          } else if (def.kind === 'xianYuanGift') {
            const curComp = nextCompanions[giftTargetId];
            if (curComp) {
              nextCompanions[giftTargetId] = {
                ...curComp,
                affection: curComp.affection + (def.affectionGain ?? 16),
              };
            }
            stonesAdded += def.amount ?? 0;
          } else if (def.kind === 'spiritStones') {
            stonesAdded += def.amount ?? 0;
          }
        }

        return {
          ...prev,
          ownedCostumes: nextOwnedCostumes,
          treasures: nextTreasures,
          pillInventory: nextPillInventory,
          xianYuan: { ...prevXy, companions: nextCompanions },
          taixuGacha: nextState,
          resources: {
            ...prev.resources,
            gachaTickets:
              prev.resources.gachaTickets - (currency === 'ticket' ? ticketCost : 0),
            spiritStones:
              prev.resources.spiritStones -
              (currency === 'stones' ? stonesCost : 0) +
              stonesAdded,
            silkFragments: (prev.resources.silkFragments ?? 0) + silkAdded,
            tribulationPills:
              (prev.resources.tribulationPills ?? 0) + tribulationPillsAdded,
            breakthroughPills:
              prev.resources.breakthroughPills + breakthroughPillsAdded,
          },
        };
      });

      const hasRedGold = results.some((r) => r.tier === 'redGold');
      if (hasRedGold) soundFx.breakthrough(cur.muted);
      else soundFx.recharge(cur.muted);

      return { ok: true, results, nextState, convertedNotes };
    },
    [showToast]
  );

  // === Wanxian Arena (萬仙論道台：登仙榜排位賽 + 8 強淘汰賽) ===
  const claimArenaDailyReward = useCallback(() => {
    const cur = stateRef.current;
    const curStats = statsRef.current;
    const ar = sanitizeArenaState(
      cur.arena,
      cur.realmIndex,
      curStats.combatPower,
      cur.name,
      cur.cultivationPath
    );
    const todayKey = getTodayKey();
    if (ar.dailyRewardClaimedDate === todayKey) {
      showToast('今日排行獎勵已領取');
      return;
    }
    const reward = getArenaDailyReward(ar.playerRank);
    setState((prev) => ({
      ...prev,
      arena: { ...ar, dailyRewardClaimedDate: todayKey },
      resources: {
        ...prev.resources,
        spiritStones: prev.resources.spiritStones + reward.stones,
        gachaTickets: prev.resources.gachaTickets + reward.tickets,
      },
    }));
    soundFx.recharge(cur.muted);
    showToast(
      `已領取【${reward.label}】：靈石 +${formatNum(reward.stones)}、尋仙令 ×${reward.tickets}`
    );
  }, [showToast]);

  const refreshArenaLadder = useCallback(() => {
    const cur = stateRef.current;
    const curStats = statsRef.current;
    const ar = sanitizeArenaState(
      cur.arena,
      cur.realmIndex,
      curStats.combatPower,
      cur.name,
      cur.cultivationPath
    );
    const seedOffset = (Math.floor(Date.now() / 1000) % 97) + 1;
    const nextLadder = generateArenaLadder(cur.realmIndex, curStats.combatPower, seedOffset);
    setState((prev) => ({
      ...prev,
      arena: {
        ...ar,
        ladder: nextLadder,
        ladderRealmSeed: cur.realmIndex,
      },
    }));
    soundFx.stamp(cur.muted);
    showToast('已重新感應登仙榜二十強修士！');
  }, [showToast]);

  const startNewArenaTournament = useCallback(() => {
    const cur = stateRef.current;
    const curStats = statsRef.current;
    const ar = sanitizeArenaState(
      cur.arena,
      cur.realmIndex,
      curStats.combatPower,
      cur.name,
      cur.cultivationPath
    );
    const playerComp = buildPlayerArenaCompetitor(cur, curStats, ar.playerRank);
    const nextSeason = (ar.tournament?.season ?? 1) + 1;
    const bracket = createArenaTournamentBracket(playerComp, nextSeason);
    setState((prev) => ({
      ...prev,
      arena: {
        ...ar,
        tournament: bracket,
      },
    }));
    soundFx.stamp(cur.muted);
    showToast(`第 ${nextSeason} 屆萬仙論道大會已開鑼！`);
  }, [showToast]);

  const launchArenaLadderMatch = useCallback(
    (npcId: string): ArenaBattleTranscript | null => {
      const cur = stateRef.current;
      const curStats = statsRef.current;
      const ar = sanitizeArenaState(
        cur.arena,
        cur.realmIndex,
        curStats.combatPower,
        cur.name,
        cur.cultivationPath
      );
      if (ar.dailyChallengesUsed >= ARENA_DAILY_FREE_CHALLENGES) {
        showToast(`今日 ${ARENA_DAILY_FREE_CHALLENGES} 次免費排位戰已用盡，請明日再戰`);
        return null;
      }
      const opp = ar.ladder.find((c) => c.id === npcId);
      if (!opp) {
        showToast('未找到該席位對手');
        return null;
      }
      const playerComp = buildPlayerArenaCompetitor(cur, curStats, ar.playerRank);
      soundFx.hit(cur.muted, false);
      return simulateArenaBattle(playerComp, opp);
    },
    [showToast]
  );

  const commitArenaLadderMatch = useCallback(
    (opponentRank: number, won: boolean) => {
      const cur = stateRef.current;
      const curStats = statsRef.current;
      const ar = sanitizeArenaState(
        cur.arena,
        cur.realmIndex,
        curStats.combatPower,
        cur.name,
        cur.cultivationPath
      );
      const nextRank = won ? Math.min(ar.playerRank, opponentRank) : ar.playerRank;
      const promoted = won && nextRank < ar.playerRank;
      const stonesReward = won ? 1800 : 400;

      setState((prev) => ({
        ...prev,
        arena: {
          ...ar,
          playerRank: nextRank,
          dailyChallengesUsed: ar.dailyChallengesUsed + 1,
          winsTotal: ar.winsTotal + (won ? 1 : 0),
        },
        resources: {
          ...prev.resources,
          spiritStones: prev.resources.spiritStones + stonesReward,
        },
      }));

      if (won) {
        soundFx.breakthrough(cur.muted);
        showToast(
          promoted
            ? `登仙榜切磋獲勝！名次躍升至第 ${nextRank} 名（靈石 +${stonesReward}）`
            : `登仙榜切磋獲勝！靈石 +${stonesReward}`
        );
      } else {
        showToast(`惜敗收場，累積對戰心得（靈石 +${stonesReward}）`);
      }
    },
    [showToast]
  );

  const launchArenaTournamentMatch = useCallback((): ArenaBattleTranscript | null => {
    const cur = stateRef.current;
    const curStats = statsRef.current;
    const ar = sanitizeArenaState(
      cur.arena,
      cur.realmIndex,
      curStats.combatPower,
      cur.name,
      cur.cultivationPath
    );
    const activeMatch = getActivePlayerTournamentMatch(ar.tournament);
    if (!activeMatch || !activeMatch.competitorA || !activeMatch.competitorB) {
      showToast('本屆賽事已結束，請開啟新一屆大會');
      return null;
    }
    const opp =
      activeMatch.competitorA.id === 'player'
        ? activeMatch.competitorB
        : activeMatch.competitorA;
    const playerComp = buildPlayerArenaCompetitor(cur, curStats, ar.playerRank);
    soundFx.hit(cur.muted, false);
    return simulateArenaBattle(playerComp, opp);
  }, [showToast]);

  const commitArenaTournamentMatch = useCallback(
    (won: boolean) => {
      const cur = stateRef.current;
      const curStats = statsRef.current;
      const ar = sanitizeArenaState(
        cur.arena,
        cur.realmIndex,
        curStats.combatPower,
        cur.name,
        cur.cultivationPath
      );
      const nextTournament = advanceArenaTournamentRound(
        ar.tournament,
        won ? 'player' : 'opponent'
      );
      const crownedChampion = nextTournament.status === 'champion';
      const isFirstTitle = (ar.tournamentTitlesClaimed ?? 0) === 0;
      const ticketsGain = crownedChampion
        ? isFirstTitle
          ? ARENA_TOURNAMENT_FIRST_TICKETS
          : ARENA_TOURNAMENT_REPEAT_TICKETS
        : 0;
      const stonesGain = crownedChampion
        ? ARENA_TOURNAMENT_WIN_STONES
        : won
          ? 2400
          : 600;

      setState((prev) => {
        const shouldUnlockTitle =
          crownedChampion && !prev.unlockedTitles.includes(ARENA_TOURNAMENT_TITLE);
        return {
          ...prev,
          unlockedTitles: shouldUnlockTitle
            ? [...prev.unlockedTitles, ARENA_TOURNAMENT_TITLE]
            : prev.unlockedTitles,
          activeTitle: crownedChampion ? ARENA_TOURNAMENT_TITLE : prev.activeTitle,
          arena: {
            ...ar,
            winsTotal: ar.winsTotal + (won ? 1 : 0),
            tournament: nextTournament,
            tournamentTitlesClaimed:
              (ar.tournamentTitlesClaimed ?? 0) + (crownedChampion ? 1 : 0),
          },
          resources: {
            ...prev.resources,
            spiritStones: prev.resources.spiritStones + stonesGain,
            gachaTickets: prev.resources.gachaTickets + ticketsGain,
          },
        };
      });

      if (crownedChampion) {
        soundFx.breakthrough(cur.muted);
        showToast(
          `問鼎論道大會魁首！獲稱號《${ARENA_TOURNAMENT_TITLE}》、尋仙令 ×${ticketsGain} 與靈石 +${formatNum(stonesGain)}！`
        );
      } else if (won) {
        soundFx.recharge(cur.muted);
        showToast(`晉級成功！獲得靈石 +${formatNum(stonesGain)}`);
      } else {
        showToast(`止步本輪，靜待下屆論道大會再戰！（靈石 +${stonesGain}）`);
      }
    },
    [showToast]
  );

  const gmResetPurchaseLimits = useCallback(() => {
    setState((prev) => {
      const prevXy = sanitizeXianYuanState(prev.xianYuan);
      const resetComp: typeof prevXy.companions = {};
      for (const k of Object.keys(prevXy.companions)) {
        resetComp[k] = { ...prevXy.companions[k], talkedToday: false, dualCultivatedToday: false };
      }
      const prevArena = sanitizeArenaState(
        prev.arena,
        prev.realmIndex,
        1200,
        prev.name,
        prev.cultivationPath
      );
      return {
        ...prev,
        dailySpecialBought: {},
        weeklyPackBought: {},
        flashSaleBought: {},
        auctionBoughtIds: [],
        purchasedPacks: {},
        demonArrayAttemptsUsed: 0,
        rankChallengesUsed: 0,
        rankExtraChallengesBought: 0,
        rankWorshipDate: '',
        dailyExpPillsUsed: 0,
        lastDailyResetKey: getTodayKey(),
        lastWeeklyResetKey: getWeekKey(),
        xianYuan: { ...prevXy, companions: resetComp },
        arena: {
          ...prevArena,
          dailyChallengesUsed: 0,
          dailyRewardClaimedDate: '',
        },
        gmLogs: addGmLog(prev, '重置限購與副本次數', '已清空每日/每週特惠、限時閃購、拍賣會、鎖妖陣、仙榜、論道台、吃丹與仙緣每日次數'),
      };
    });
    soundFx.stamp(stateRef.current.muted);
    showToast('已一鍵重置每日、每週、閃購、鎖妖陣、仙榜、論道台、吃丹與仙緣次數');
  }, [addGmLog, showToast]);

  // Also ensure ZONE_BY_ID import doesn't warn unused
  void ZONE_BY_ID;

  return (
    <GameContext.Provider
      value={{
        state,
        stats,
        loaded,
        celebration,
        dismissCelebration,
        toastMessage,
        showToast,
        battle,
        closeBattle,
        battleAction,
        tapCultivate,
        deepSeclusion,
        toggleCultivationTrack,
        advanceSubLayer,
        breakthroughSecondaryRealm,
        attemptBreakthrough,
        breakthroughMinorFast,
        safeMajorBreakthrough,
        completeTribulationBreakthrough,
        consumeCooldownPill,
        toggleProtectPill,
        selectProtectPill,
        equipDivinePower,
        upgradeDivinePower,
        performDaoFeastOffering,
        claimDaoFeastMilestone,
        unlockTranscendentDivinePower,
        showPathChoice,
        openPathChoice,
        closePathChoice,
        chooseCultivationPath,
        showSecondaryPathChoice,
        openSecondaryPathChoice,
        closeSecondaryPathChoice,
        chooseSecondaryPath,
        showRotationEditor,
        openRotationEditor,
        closeRotationEditor,
        setActiveRotationPreset,
        setRotationSlot,
        swapRotationSlotOrder,
        resetRotationPresetRecommended,
        toggleBreakthroughPill,
        toggleAutoCultivate,
        toggleMute,
        useCultivationPill,
        startBattle,
        applyEventChoice,
        upgradeBuilding,
        upgradeSkill,
        toggleEquipSkill,
        hatchBeastEgg,
        feedBeast,
        evolveBeast,
        deployBeast,
        equipItem,
        unequipSlot,
        autoEquipBest,
        enhanceItem,
        starUpItem,
        decomposeItem,
        decomposeCommonItems,
        buyVoucherPack,
        claimVipPack,
        pullGacha,
        claimGachaMilestone,
        exchangeStarSand,
        claimDailySignIn,
        claimSevenDay,
        buyAuctionItem,
        claimCustomActivity,
        redeemCode,
        buyGrowthFund,
        claimGrowthFundTier,
        buyWheelTokens,
        spinWheel,
        craftMythicFromShards,
        buySpecialTierPack,
        buyFlashSaleItem,
        claimSingleChainTier,
        claimRechargeMilestone,
        equipTitle,
        selectDemonArrayBoss,
        claimWorldBossMilestone,
        challengeRankingNpc,
        buyExtraRankChallenge,
        worshipRankLeader,
        claimRankMilestone,
        claimRankEventTask,
        craftPill,
        consumePill,
        useCleanseLiquid,
        buyCleanseLiquid,
        selectBreakthroughPill,
        buyAlchemyPack,
        pullTreasure,
        starUpTreasure,
        starUpGuBao,
        starUpAllGuBao,
        equipCostume,
        unequipCostume,
        buyCostumeDirect,
        pullCostumeBox,
        starUpCostume,
        claimEleganceMilestone,
        talkXianYuan,
        giftXianYuan,
        bondXianYuan,
        dualCultivateXianYuan,
        setActiveCompanion,
        gmMaxXianYuan,
        pullTaixuGacha,
        claimArenaDailyReward,
        refreshArenaLadder,
        startNewArenaTournament,
        launchArenaLadderMatch,
        commitArenaLadderMatch,
        launchArenaTournamentMatch,
        commitArenaTournamentMatch,
        gmGrantAllPills,
        gmResetPillCap,
        gmUnlockAllTreasures,
        gmUnlockAllTitles,
        gmUnlockAllCostumes,
        gmGrantSilkFragments,
        manualSave,
        replaceState,
        resetSave,
        unlockGm,
        gmGrantVouchers,
        gmQuickGrant,
        gmResetPurchaseLimits,
        gmCreateRedeemCode,
        gmDeleteRedeemCode,
        gmSaveCustomActivity,
        gmDeleteCustomActivity,
        gmUpdateCharacter,
        gmUnlockAll,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
