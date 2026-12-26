import { GameState } from '../types/game';
import { isValidCultivationPath, SECONDARY_PATH_UNLOCK_REALM_INDEX } from '../data/paths';
import { getSubLayerCountForRealm } from '../data/realms';
import { sanitizeXianYuanState } from '../data/xianYuan';
import { sanitizeTaixuGachaState } from '../data/gacha';
import { sanitizeArenaState } from '../data/arena';
import { isValidRotationPresetId, sanitizeRotationPresets } from '../data/rotation';
import { createInitialGameState } from './gameLogic';
import { getDefaultEquippedSkills, sanitizeDaoFeastState } from '../data/divinePowers';

const DB_NAME = 'FanChenWenDaoDB';
const DB_VERSION = 1;
const STORE_NAME = 'saves';
const SAVE_KEY = 'primary_v3';
const LS_FALLBACK_KEY = 'fanchen_wendao_v3_save';
export const CURRENT_SAVE_VERSION = 2;

function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      resolve(null);
      return;
    }
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function mergeWithDefaults(raw: Partial<GameState> | null | undefined): GameState {
  const base = createInitialGameState();
  if (!raw || typeof raw !== 'object') return { ...base, saveVersion: CURRENT_SAVE_VERSION };
  const safePath = isValidCultivationPath(raw.cultivationPath) ? raw.cultivationPath : null;
  const safeRealm =
    typeof raw.realmIndex === 'number' && Number.isFinite(raw.realmIndex)
      ? Math.max(0, Math.floor(raw.realmIndex))
      : 0;
  const safeSecondaryPath =
    safeRealm >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
    safePath !== null &&
    isValidCultivationPath(raw.secondaryPath) &&
    raw.secondaryPath !== safePath
      ? raw.secondaryPath
      : null;
  const safeExp =
    typeof raw.exp === 'number' && Number.isFinite(raw.exp) && raw.exp >= 0 ? raw.exp : base.exp;
  const safeLastSavedAt =
    typeof raw.lastSavedAt === 'number' && Number.isFinite(raw.lastSavedAt) && raw.lastSavedAt > 0
      ? raw.lastSavedAt
      : base.lastSavedAt;
  const safeName = typeof raw.name === 'string' && raw.name.trim() ? raw.name : base.name;
  const safeRealmSubLayer =
    typeof raw.realmSubLayer === 'number' && Number.isFinite(raw.realmSubLayer)
      ? Math.max(0, Math.min(getSubLayerCountForRealm(safeRealm) - 1, Math.floor(raw.realmSubLayer)))
      : 0;
  const safeSecondaryRealm =
    typeof raw.secondaryRealmIndex === 'number' && Number.isFinite(raw.secondaryRealmIndex)
      ? Math.max(0, Math.min(safeRealm, Math.floor(raw.secondaryRealmIndex)))
      : 0;
  const safeSecondarySubLayer =
    typeof raw.secondarySubLayer === 'number' && Number.isFinite(raw.secondarySubLayer)
      ? Math.max(
          0,
          Math.min(getSubLayerCountForRealm(safeSecondaryRealm) - 1, Math.floor(raw.secondarySubLayer))
        )
      : 0;
  const safeSecondaryExp =
    typeof raw.secondaryExp === 'number' && Number.isFinite(raw.secondaryExp) && raw.secondaryExp >= 0
      ? raw.secondaryExp
      : 0;
  const safeActiveTrack: 'primary' | 'secondary' =
    safeSecondaryPath !== null && raw.activeCultivationTrack === 'secondary'
      ? 'secondary'
      : 'primary';
  const safeHeartTowerFloor =
    typeof raw.heartTowerFloor === 'number' && Number.isFinite(raw.heartTowerFloor)
      ? Math.max(0, Math.floor(raw.heartTowerFloor))
      : 0;
  const safeHeartTowerClaimed = Array.isArray(raw.heartTowerClaimedFloors)
    ? Array.from(
        new Set(
          raw.heartTowerClaimedFloors
            .filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0)
            .map((n) => Math.floor(n))
        )
      )
    : [];
  const safeRotationContext = {
    ...raw,
    realmIndex: safeRealm,
    cultivationPath: safePath,
    secondaryPath: safeSecondaryPath,
    treasures: Array.isArray(raw.treasures) ? raw.treasures : base.treasures,
  };
  const safeActivePreset = isValidRotationPresetId(raw.activeRotationPreset)
    ? raw.activeRotationPreset
    : 'burst';
  const safeRotationPresets = sanitizeRotationPresets(raw.rotationPresets, safeRotationContext);
  return {
    ...base,
    ...raw,
    saveVersion: CURRENT_SAVE_VERSION,
    realmIndex: safeRealm,
    realmSubLayer: safeRealmSubLayer,
    exp: safeExp,
    lastSavedAt: safeLastSavedAt,
    cultivationPath: safePath,
    secondaryPath: safeSecondaryPath,
    activeCultivationTrack: safeActiveTrack,
    secondaryRealmIndex: safeSecondaryRealm,
    secondarySubLayer: safeSecondarySubLayer,
    secondaryExp: safeSecondaryExp,
    heartTowerFloor: safeHeartTowerFloor,
    heartTowerClaimedFloors: safeHeartTowerClaimed,
    activeRotationPreset: safeActivePreset,
    rotationPresets: safeRotationPresets,
    resources: { ...base.resources, ...(raw.resources ?? {}), starSand: raw.resources?.starSand ?? 0 },
    buildings: { ...base.buildings, ...(raw.buildings ?? {}) },
    equipped: { ...base.equipped, ...(raw.equipped ?? {}) },
    gachaState: {
      ...base.gachaState,
      ...(raw.gachaState ?? {}),
      swordTomb: { ...base.gachaState.swordTomb, ...(raw.gachaState?.swordTomb ?? {}) },
      divineBeasts: { ...base.gachaState.divineBeasts, ...(raw.gachaState?.divineBeasts ?? {}) },
      warGodHall: { ...base.gachaState.warGodHall, ...(raw.gachaState?.warGodHall ?? {}) },
      demonAbyss: { ...base.gachaState.demonAbyss, ...(raw.gachaState?.demonAbyss ?? {}) },
      buddhaLotus: { ...base.gachaState.buddhaLotus, ...(raw.gachaState?.buddhaLotus ?? {}) },
      starPalace: { ...base.gachaState.starPalace, ...(raw.gachaState?.starPalace ?? {}) },
      redThread: { ...base.gachaState.redThread, ...(raw.gachaState?.redThread ?? {}) },
    },
    unlockedAuras: Array.isArray(raw.unlockedAuras) ? raw.unlockedAuras : [],
    gachaGifts: raw.gachaGifts && typeof raw.gachaGifts === 'object' ? { ...raw.gachaGifts } : {},
    unlockedLimitedCostumes: Array.isArray(raw.unlockedLimitedCostumes) ? raw.unlockedLimitedCostumes : [],
    daoFoundationBonus:
      typeof raw.daoFoundationBonus === 'number' && Number.isFinite(raw.daoFoundationBonus)
        ? raw.daoFoundationBonus
        : 0,
    thunderBodyStacks:
      typeof raw.thunderBodyStacks === 'number' && Number.isFinite(raw.thunderBodyStacks)
        ? raw.thunderBodyStacks
        : 0,
    daoFoundations: Array.isArray(raw.daoFoundations) ? raw.daoFoundations : [],
    firstTribulationFailedRealms: Array.isArray(raw.firstTribulationFailedRealms)
      ? raw.firstTribulationFailedRealms
      : [],
    tribulationCooldownEndAt:
      typeof raw.tribulationCooldownEndAt === 'number' && Number.isFinite(raw.tribulationCooldownEndAt)
        ? raw.tribulationCooldownEndAt
        : 0,
    pillResistanceCount:
      typeof raw.pillResistanceCount === 'number' && Number.isFinite(raw.pillResistanceCount)
        ? Math.max(0, Math.floor(raw.pillResistanceCount))
        : 0,
    useProtectPill: Boolean(raw.useProtectPill),
    selectedProtectPillId:
      typeof raw.selectedProtectPillId === 'string' ? raw.selectedProtectPillId : '',
    equippedSkills:
      Array.isArray(raw.equippedSkills) && raw.equippedSkills.length === 3
        ? [raw.equippedSkills[0] ?? null, raw.equippedSkills[1] ?? null, raw.equippedSkills[2] ?? null]
        : getDefaultEquippedSkills(safePath),
    skillLevels:
      raw.skillLevels && typeof raw.skillLevels === 'object' ? { ...raw.skillLevels } : {},
    daoPoints:
      typeof raw.daoPoints === 'number' && Number.isFinite(raw.daoPoints)
        ? Math.max(0, Math.floor(raw.daoPoints))
        : 30,
    unlockedDivinePowers: Array.isArray(raw.unlockedDivinePowers)
      ? raw.unlockedDivinePowers.filter((id): id is string => typeof id === 'string')
      : [],
    daoFeast: sanitizeDaoFeastState(raw.daoFeast),
    statBonus: { ...base.statBonus, ...(raw.statBonus ?? {}) },
    skills: Array.isArray(raw.skills) && raw.skills.length > 0 ? raw.skills : base.skills,
    inventory: Array.isArray(raw.inventory) ? raw.inventory : base.inventory,
    beasts: Array.isArray(raw.beasts) ? raw.beasts : base.beasts,
    customActivities: Array.isArray(raw.customActivities) ? raw.customActivities : base.customActivities,
    redeemCodes: Array.isArray(raw.redeemCodes) ? raw.redeemCodes : base.redeemCodes,
    gmLogs: Array.isArray(raw.gmLogs) ? raw.gmLogs : base.gmLogs,
    vipClaimedLevels: Array.isArray(raw.vipClaimedLevels) ? raw.vipClaimedLevels : base.vipClaimedLevels,
    battlePassClaimed: Array.isArray(raw.battlePassClaimed) ? raw.battlePassClaimed : base.battlePassClaimed,
    sevenDayClaimed: Array.isArray(raw.sevenDayClaimed) ? raw.sevenDayClaimed : base.sevenDayClaimed,
    auctionBoughtIds: Array.isArray(raw.auctionBoughtIds) ? raw.auctionBoughtIds : base.auctionBoughtIds,
    unlockedTitles: Array.isArray(raw.unlockedTitles) ? raw.unlockedTitles : base.unlockedTitles,
    growthFundClaimed: Array.isArray(raw.growthFundClaimed) ? raw.growthFundClaimed : base.growthFundClaimed,
    singleChainClaimed: Array.isArray(raw.singleChainClaimed) ? raw.singleChainClaimed : base.singleChainClaimed,
    rechargeMilestoneClaimed: Array.isArray(raw.rechargeMilestoneClaimed)
      ? raw.rechargeMilestoneClaimed
      : base.rechargeMilestoneClaimed,
    dailySpecialBought: raw.dailySpecialBought ? { ...raw.dailySpecialBought } : base.dailySpecialBought,
    weeklyPackBought: raw.weeklyPackBought ? { ...raw.weeklyPackBought } : base.weeklyPackBought,
    flashSaleBought: raw.flashSaleBought ? { ...raw.flashSaleBought } : base.flashSaleBought,
    worldBossMilestonesClaimed: Array.isArray(raw.worldBossMilestonesClaimed)
      ? raw.worldBossMilestonesClaimed
      : base.worldBossMilestonesClaimed,
    achievements: Array.isArray(raw.achievements) ? raw.achievements : base.achievements,
    rankMilestonesClaimed: Array.isArray(raw.rankMilestonesClaimed)
      ? raw.rankMilestonesClaimed
      : base.rankMilestonesClaimed,
    rankEventClaimed: Array.isArray(raw.rankEventClaimed) ? raw.rankEventClaimed : base.rankEventClaimed,
    pillInventory: {
      ...base.pillInventory,
      ...(raw.pillInventory ?? {}),
    },
    statPillsUsed: raw.statPillsUsed ? { ...raw.statPillsUsed } : base.statPillsUsed,
    treasures: Array.isArray(raw.treasures) ? raw.treasures : base.treasures,
    gubaoLevels:
      raw.gubaoLevels && typeof raw.gubaoLevels === 'object' ? { ...raw.gubaoLevels } : {},
    gubaoShards:
      raw.gubaoShards && typeof raw.gubaoShards === 'object' ? { ...raw.gubaoShards } : {},
    ownedCostumes: (() => {
      const incoming = Array.isArray(raw.ownedCostumes) ? raw.ownedCostumes : [];
      const merged = [...incoming];
      for (const starter of base.ownedCostumes) {
        if (!merged.some((c) => c.id === starter.id)) {
          merged.push(starter);
        }
      }
      return merged;
    })(),
    equippedCostumes: {
      ...base.equippedCostumes,
      ...(raw.equippedCostumes ?? {}),
    },
    eleganceClaimed: Array.isArray(raw.eleganceClaimed) ? raw.eleganceClaimed : base.eleganceClaimed,
    xianYuan: sanitizeXianYuanState(raw.xianYuan),
    taixuGacha: sanitizeTaixuGachaState(raw.taixuGacha),
    arena: sanitizeArenaState(raw.arena, safeRealm, 1200, safeName, safePath),
  };
}

/**
 * 存檔版本自動遷移：補齊新欄位預設值，嚴格保留既有境界（realmIndex）與溢位修為（exp）。
 */
export function migrateSaveState(raw: Partial<GameState> | null | undefined): GameState {
  if (!raw || typeof raw !== 'object') {
    return { ...createInitialGameState(), saveVersion: CURRENT_SAVE_VERSION };
  }
  const incomingVersion =
    typeof raw.saveVersion === 'number' && Number.isFinite(raw.saveVersion)
      ? Math.floor(raw.saveVersion)
      : 1;
  const preservedRealm =
    typeof raw.realmIndex === 'number' && Number.isFinite(raw.realmIndex)
      ? Math.max(0, Math.floor(raw.realmIndex))
      : 0;
  const preservedExp =
    typeof raw.exp === 'number' && Number.isFinite(raw.exp) && raw.exp >= 0 ? raw.exp : 0;

  let working: Partial<GameState> = { ...raw };

  // v1 -> v2：補齊神通連招與渡劫調息欄位預設值，不倒退境界、不清空溢位修為
  if (incomingVersion < 2) {
    working = {
      ...working,
      daoFoundationBonus:
        typeof working.daoFoundationBonus === 'number' && Number.isFinite(working.daoFoundationBonus)
          ? working.daoFoundationBonus
          : 0,
      thunderBodyStacks:
        typeof working.thunderBodyStacks === 'number' && Number.isFinite(working.thunderBodyStacks)
          ? working.thunderBodyStacks
          : 0,
      pillResistanceCount:
        typeof working.pillResistanceCount === 'number' && Number.isFinite(working.pillResistanceCount)
          ? Math.max(0, Math.floor(working.pillResistanceCount))
          : 0,
      tribulationCooldownEndAt:
        typeof working.tribulationCooldownEndAt === 'number' &&
        Number.isFinite(working.tribulationCooldownEndAt)
          ? working.tribulationCooldownEndAt
          : 0,
    };
  }

  const merged = mergeWithDefaults(working);
  return {
    ...merged,
    saveVersion: CURRENT_SAVE_VERSION,
    realmIndex: Math.max(merged.realmIndex, preservedRealm),
    exp: Math.max(merged.exp, preservedExp),
  };
}

export async function saveGameState(state: GameState): Promise<boolean> {
  const payload: GameState = {
    ...state,
    saveVersion: CURRENT_SAVE_VERSION,
    lastSavedAt: Date.now(),
  };
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors on fallback
  }
  const db = await openDB();
  if (!db) return true;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(payload, SAVE_KEY);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
      tx.oncomplete = () => db.close();
    } catch {
      resolve(false);
    }
  });
}

export async function loadGameState(): Promise<{ state: GameState; hasExistingSave: boolean }> {
  const db = await openDB();
  if (db) {
    const idbData = await new Promise<Partial<GameState> | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(SAVE_KEY);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => resolve(null);
        tx.oncomplete = () => db.close();
      } catch {
        resolve(null);
      }
    });
    if (idbData && typeof idbData === 'object') {
      return { state: migrateSaveState(idbData), hasExistingSave: true };
    }
  }

  try {
    const lsRaw = localStorage.getItem(LS_FALLBACK_KEY);
    if (lsRaw) {
      const parsed = JSON.parse(lsRaw) as Partial<GameState>;
      return { state: migrateSaveState(parsed), hasExistingSave: true };
    }
  } catch {
    // corrupted localStorage
  }

  return { state: createInitialGameState(), hasExistingSave: false };
}

export async function clearSavedGame(): Promise<void> {
  try {
    localStorage.removeItem(LS_FALLBACK_KEY);
  } catch {
    // ignore
  }
  const db = await openDB();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(SAVE_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function validateSaveObject(parsed: unknown): { ok: true; data: Partial<GameState> } | { ok: false; error: string } {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: '存檔格式不正確：內容必須為物件。' };
  }
  const obj = parsed as Partial<GameState>;
  if (typeof obj.realmIndex !== 'number' || !Number.isFinite(obj.realmIndex) || obj.realmIndex < 0) {
    return { ok: false, error: '存檔驗證失敗：缺少有效的境界欄位（realmIndex）。' };
  }
  if (obj.exp !== undefined && (typeof obj.exp !== 'number' || !Number.isFinite(obj.exp) || obj.exp < 0)) {
    return { ok: false, error: '存檔驗證失敗：修為欄位（exp）格式異常。' };
  }
  if (obj.resources !== undefined && (typeof obj.resources !== 'object' || obj.resources === null)) {
    return { ok: false, error: '存檔驗證失敗：資源欄位（resources）格式異常。' };
  }
  return { ok: true, data: obj };
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUtf8(b64: string): string {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function exportSaveJson(state: GameState): string {
  return JSON.stringify({ ...state, saveVersion: CURRENT_SAVE_VERSION }, null, 2);
}

export function importSaveJson(rawText: string): { ok: true; state: GameState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawText);
    const check = validateSaveObject(parsed);
    if (!check.ok) return check;
    return { ok: true, state: migrateSaveState(check.data) };
  } catch {
    return { ok: false, error: 'JSON 解析失敗，請檢查內容是否完整。' };
  }
}

export function exportSaveBase64(state: GameState): string {
  const json = JSON.stringify({ ...state, saveVersion: CURRENT_SAVE_VERSION });
  return utf8ToBase64(json);
}

export function importSaveBase64(rawText: string): { ok: true; state: GameState } | { ok: false; error: string } {
  const cleaned = rawText.trim().replace(/\s+/g, '');
  if (!cleaned) {
    return { ok: false, error: '請先貼上 Base64 存檔字串。' };
  }
  if (!/^[A-Za-z0-9+/=]+$/.test(cleaned)) {
    return { ok: false, error: 'Base64 格式不合法，請確認未混入多餘字元。' };
  }
  try {
    const jsonText = base64ToUtf8(cleaned);
    const parsed = JSON.parse(jsonText);
    const check = validateSaveObject(parsed);
    if (!check.ok) return check;
    return { ok: true, state: migrateSaveState(check.data) };
  } catch {
    return { ok: false, error: '存檔字串解碼或 JSON 解析失敗，原存檔未受影響。' };
  }
}
