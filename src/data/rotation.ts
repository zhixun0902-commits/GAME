import {
  CultivationPathId,
  GameState,
  RotationPresetId,
  RotationSlotEntry,
} from '../types/game';
import {
  DIVINE_POWER_BY_ID,
  DIVINE_POWER_PATH_THEMES,
  DIVINE_POWERS_LIST,
  DivinePowerDef,
  getEffectivePath,
  isDivinePowerUnlocked,
} from './divinePowers';
import { SECONDARY_PATH_UNLOCK_REALM_INDEX } from './paths';

export const ROTATION_SLOT_COUNT = 6;

export const ROTATION_PRESET_ORDER: RotationPresetId[] = ['burst', 'sustain', 'break'];

export const ROTATION_PRESET_META: Record<
  RotationPresetId,
  { id: RotationPresetId; label: string; shortDesc: string; sealChar: string }
> = {
  burst: {
    id: 'burst',
    label: '爆發',
    shortDesc: '疊印蓄勢後接終結爆發，適合速通與搶傷害。',
    sealChar: '爆',
  },
  sustain: {
    id: 'sustain',
    label: '續航',
    shortDesc: '護盾與回春禁療前置，穩守反打血煞與反震。',
    sealChar: '守',
  },
  break: {
    id: 'break',
    label: '破盾',
    shortDesc: '破邪鐘與破甲法寶前置，專剋玄甲古龜厚盾。',
    sealChar: '破',
  },
};

export interface ActiveTreasureDef {
  id: string;
  name: string;
  shortName: string;
  sealChar: string;
  tag: string;
  desc: string;
  cooldown: number;
  dmgMult: number;
  unlockHint: string;
  minRealmIndex: number;
  linkedTreasureIds?: string[];
  // Tactical flags read by battleAction
  shieldDamageMult?: number; // extra multiplier against enemy shield (e.g. 2.2x)
  shieldStripPct?: number; // strips fraction of enemy shield before damage (e.g. 0.55)
  applyArmorBreakTurns?: number;
  applyStunTurns?: number;
  stunOnShieldBreak?: boolean;
  stunChance?: number;
  shieldPctMaxHp?: number;
  healPctMaxHp?: number;
  cleansePlayer?: boolean;
  antiHealTurns?: number;
  atkDebuffPct?: number;
  bonusVsBrokenOrUnshielded?: number; // extra dmg % (e.g. 0.25 = +25%)
  ignoreReflect?: boolean;
}

export const ACTIVE_TREASURES_LIST: ActiveTreasureDef[] = [
  {
    id: 'art_benming',
    name: '本命靈寶',
    shortName: '本命寶',
    sealChar: '寶',
    tag: '破盾／破甲',
    desc: '1.85× 傷害，對護盾 2.2× 破盾威能，附加破甲 2 回合並獲 10% 氣血護盾。',
    cooldown: 3,
    dmgMult: 1.85,
    unlockHint: '初始解鎖',
    minRealmIndex: 0,
    shieldDamageMult: 2.2,
    applyArmorBreakTurns: 2,
    shieldPctMaxHp: 0.1,
  },
  {
    id: 'art_xuanyuan_shield',
    name: '玄冥護心鏡',
    shortName: '護心鏡',
    sealChar: '鏡',
    tag: '厚盾護身',
    desc: '0.85× 傷害，凝聚 24% 最大氣血護盾（2 回合）並淨化負面狀態。',
    cooldown: 3,
    dmgMult: 0.85,
    unlockHint: '初始解鎖',
    minRealmIndex: 0,
    shieldPctMaxHp: 0.24,
    cleansePlayer: true,
  },
  {
    id: 'art_poxie_bell',
    name: '鎮魂破邪鐘',
    shortName: '破邪鐘',
    sealChar: '鐘',
    tag: '驅盾震暈',
    desc: '先震碎敵方 55% 護盾，造成 1.35× 傷害；若成功破盾必震暈 1 回合（否則 35% 機率）。',
    cooldown: 4,
    dmgMult: 1.35,
    unlockHint: '練氣期或持有任一古寶解鎖',
    minRealmIndex: 4,
    shieldStripPct: 0.55,
    shieldDamageMult: 1.6,
    stunOnShieldBreak: true,
    stunChance: 0.35,
    applyStunTurns: 1,
  },
  {
    id: 'art_jiumai_censer',
    name: '九脈回春爐',
    shortName: '回春爐',
    sealChar: '爐',
    tag: '回春禁療',
    desc: '回復 22% 氣血，並施加敵方【禁療】2 回合（吸血與回血衰減 65%）。',
    cooldown: 3,
    dmgMult: 0,
    unlockHint: '築基期或持有任一丹道古寶解鎖',
    minRealmIndex: 8,
    linkedTreasureIds: ['tr_bagua_furnace', 'tr_qinglian_lamp', 'tr_puti_branch', 'tr_shennong_ding'],
    healPctMaxHp: 0.22,
    antiHealTurns: 2,
  },
  {
    id: 'art_zhuxian_blade',
    name: '太古誅仙劍意',
    shortName: '誅仙劍',
    sealChar: '誅',
    tag: '破甲收割',
    desc: '2.35× 傷害；敵方處於破甲或無護盾時額外提升 25% 傷害。',
    cooldown: 4,
    dmgMult: 2.35,
    unlockHint: '金丹期或持有任一古劍解鎖',
    minRealmIndex: 12,
    linkedTreasureIds: ['tr_zhuxian_sword', 'tr_luxian_sword', 'tr_xianxian_sword', 'tr_juexian_sword'],
    bonusVsBrokenOrUnshielded: 0.25,
  },
  {
    id: 'art_hunyuan_mirror',
    name: '乾坤化煞盤',
    shortName: '化煞盤',
    sealChar: '盤',
    tag: '免反降攻',
    desc: '1.10× 傷害，獲 18% 護盾、降敵攻 20%（2 回合），且本次攻擊不觸發反傷。',
    cooldown: 4,
    dmgMult: 1.1,
    unlockHint: '元嬰期或持有任一山河／太極古寶解鎖',
    minRealmIndex: 16,
    linkedTreasureIds: ['tr_shanhe_scroll', 'tr_kunlun_mirror', 'tr_taiji_diagram', 'tr_hetu_luoshu'],
    shieldPctMaxHp: 0.18,
    atkDebuffPct: 0.2,
    ignoreReflect: true,
  },
];

export const ACTIVE_TREASURE_BY_ID: Record<string, ActiveTreasureDef> = Object.fromEntries(
  ACTIVE_TREASURES_LIST.map((t) => [t.id, t])
);

export function isActiveTreasureUnlocked(
  def: ActiveTreasureDef,
  state: Partial<Pick<GameState, 'realmIndex' | 'treasures'>>
): boolean {
  if ((state.realmIndex ?? 0) >= def.minRealmIndex) return true;
  if (def.linkedTreasureIds && Array.isArray(state.treasures)) {
    const owned = new Set(state.treasures.map((t) => t.id));
    if (def.linkedTreasureIds.some((id) => owned.has(id))) return true;
  }
  if (def.id === 'art_poxie_bell' && Array.isArray(state.treasures) && state.treasures.length > 0) {
    return true;
  }
  return false;
}

export function getDivinePowerCooldown(def: DivinePowerDef): number {
  if (def.slotType === 'opener' || def.slotType === 'link') return 2;
  if (def.slotType === 'finisher') return 3;
  return 4; // supreme / transcendent
}

export function getRotationEntryCooldown(entry: RotationSlotEntry | null | undefined): number {
  if (!entry) return 0;
  if (entry.kind === 'treasure') {
    return ACTIVE_TREASURE_BY_ID[entry.id]?.cooldown ?? 3;
  }
  const def = DIVINE_POWER_BY_ID[entry.id];
  return def ? getDivinePowerCooldown(def) : 2;
}

export interface RotationEntryMeta {
  kind: 'divine' | 'treasure';
  id: string;
  name: string;
  shortName: string;
  sealChar: string;
  tag: string;
  cooldown: number;
  color: string;
  bgTint: string;
  borderColor: string;
  path?: CultivationPathId;
}

export function getRotationEntryMeta(entry: RotationSlotEntry | null | undefined): RotationEntryMeta | null {
  if (!entry) return null;
  if (entry.kind === 'treasure') {
    const tr = ACTIVE_TREASURE_BY_ID[entry.id];
    if (!tr) return null;
    return {
      kind: 'treasure',
      id: tr.id,
      name: tr.name,
      shortName: tr.shortName,
      sealChar: tr.sealChar,
      tag: tr.tag,
      cooldown: tr.cooldown,
      color: '#8f6514',
      bgTint: '#fbf1d7',
      borderColor: 'rgba(166, 124, 51, 0.55)',
    };
  }
  const dp = DIVINE_POWER_BY_ID[entry.id];
  if (!dp) return null;
  const theme = DIVINE_POWER_PATH_THEMES[dp.path];
  return {
    kind: 'divine',
    id: dp.id,
    name: dp.name,
    shortName: dp.name.slice(0, 3),
    sealChar: dp.sealChar,
    tag: dp.statusTag,
    cooldown: getDivinePowerCooldown(dp),
    color: theme.color,
    bgTint: theme.badgeBg,
    borderColor: theme.borderColor,
    path: dp.path,
  };
}

export function isValidRotationPresetId(value: unknown): value is RotationPresetId {
  return value === 'burst' || value === 'sustain' || value === 'break';
}

function getUnlockedPathPowers(
  pathId: CultivationPathId,
  state: Partial<GameState>
): DivinePowerDef[] {
  return DIVINE_POWERS_LIST.filter(
    (d) => d.path === pathId && isDivinePowerUnlocked(d, state)
  );
}

function pickBySlot(
  list: DivinePowerDef[],
  slotType: DivinePowerDef['slotType']
): DivinePowerDef | undefined {
  return list.find((d) => d.slotType === slotType);
}

export function isRotationEntryAllowed(
  entry: RotationSlotEntry | null | undefined,
  state: Partial<GameState>
): boolean {
  if (!entry) return false;
  if (entry.kind === 'treasure') {
    const tr = ACTIVE_TREASURE_BY_ID[entry.id];
    return Boolean(tr && isActiveTreasureUnlocked(tr, state));
  }
  if (entry.kind === 'divine') {
    const dp = DIVINE_POWER_BY_ID[entry.id];
    if (!dp || !isDivinePowerUnlocked(dp, state)) return false;
    const effMain = getEffectivePath(state.cultivationPath);
    if (dp.path === effMain) return true;
    // Sub-path unlocked at 化神初期
    if (
      (state.realmIndex ?? 0) >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
      state.secondaryPath &&
      dp.path === state.secondaryPath &&
      dp.rarity !== 'transcendent'
    ) {
      return true;
    }
    // 金丹期+ allows non-burst cross-path utility skills
    if ((state.realmIndex ?? 0) >= 12 && (dp.slotType === 'opener' || dp.slotType === 'link')) {
      return true;
    }
    return false;
  }
  return false;
}

export function buildDefaultRotationSlots(
  presetId: RotationPresetId,
  state: Partial<GameState>
): (RotationSlotEntry | null)[] {
  const mainPath = getEffectivePath(state.cultivationPath);
  const mainSkills = getUnlockedPathPowers(mainPath, state);
  const opener = pickBySlot(mainSkills, 'opener') ?? mainSkills[0];
  const link = pickBySlot(mainSkills, 'link');
  const finisher = pickBySlot(mainSkills, 'finisher');
  const supreme = pickBySlot(mainSkills, 'supreme');

  const secondaryPath =
    (state.realmIndex ?? 0) >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
    state.cultivationPath &&
    state.secondaryPath &&
    state.secondaryPath !== state.cultivationPath
      ? state.secondaryPath
      : null;
  const subSkills = secondaryPath
    ? getUnlockedPathPowers(secondaryPath, state).filter((d) => d.rarity !== 'transcendent')
    : [];
  const subPick = pickBySlot(subSkills, 'link') ?? pickBySlot(subSkills, 'opener') ?? subSkills[0];

  const unlockedTreasures = ACTIVE_TREASURES_LIST.filter((t) => isActiveTreasureUnlocked(t, state));
  const hasTr = (id: string) => unlockedTreasures.some((t) => t.id === id);
  const trEntry = (id: string): RotationSlotEntry | null =>
    hasTr(id) ? { kind: 'treasure', id } : null;
  const dpEntry = (d?: DivinePowerDef): RotationSlotEntry | null =>
    d ? { kind: 'divine', id: d.id } : null;

  let raw: (RotationSlotEntry | null)[];
  if (presetId === 'sustain') {
    raw = [
      trEntry('art_xuanyuan_shield'),
      dpEntry(subPick ?? opener),
      trEntry('art_jiumai_censer') ?? dpEntry(opener),
      trEntry('art_hunyuan_mirror') ?? dpEntry(link),
      trEntry('art_benming'),
      dpEntry(supreme ?? finisher ?? link),
    ];
  } else if (presetId === 'break') {
    raw = [
      trEntry('art_poxie_bell') ?? trEntry('art_benming'),
      trEntry('art_benming'),
      dpEntry(opener),
      trEntry('art_zhuxian_blade') ?? dpEntry(finisher ?? link),
      dpEntry(supreme ?? finisher ?? subPick),
      trEntry('art_xuanyuan_shield'),
    ];
  } else {
    // burst
    raw = [
      dpEntry(opener),
      dpEntry(link ?? subPick),
      trEntry('art_benming'),
      dpEntry(supreme ?? finisher),
      dpEntry(subPick ?? finisher) ?? trEntry('art_zhuxian_blade'),
      trEntry('art_xuanyuan_shield'),
    ];
  }

  // Deduplicate entries while keeping 6 fixed slots
  const used = new Set<string>();
  const deduped: (RotationSlotEntry | null)[] = raw.map((e) => {
    if (!e || !isRotationEntryAllowed(e, state)) return null;
    const key = `${e.kind}:${e.id}`;
    if (used.has(key)) return null;
    used.add(key);
    return e;
  });

  // Fill empty slots with remaining unlocked main/sub skills or treasures (no duplicates)
  const fallbackPool: RotationSlotEntry[] = [
    ...mainSkills.map((d) => ({ kind: 'divine' as const, id: d.id })),
    ...subSkills.map((d) => ({ kind: 'divine' as const, id: d.id })),
    ...unlockedTreasures.map((t) => ({ kind: 'treasure' as const, id: t.id })),
  ];
  for (let i = 0; i < ROTATION_SLOT_COUNT; i++) {
    if (deduped[i]) continue;
    const next = fallbackPool.find(
      (cand) => !used.has(`${cand.kind}:${cand.id}`) && isRotationEntryAllowed(cand, state)
    );
    if (next) {
      used.add(`${next.kind}:${next.id}`);
      deduped[i] = next;
    }
  }

  return deduped.slice(0, ROTATION_SLOT_COUNT);
}

export function buildDefaultRotationPresets(
  state: Partial<GameState>
): Record<RotationPresetId, (RotationSlotEntry | null)[]> {
  return {
    burst: buildDefaultRotationSlots('burst', state),
    sustain: buildDefaultRotationSlots('sustain', state),
    break: buildDefaultRotationSlots('break', state),
  };
}

export function sanitizeRotationPresets(
  rawPresets: Partial<Record<RotationPresetId, (RotationSlotEntry | null)[]>> | undefined,
  state: Partial<GameState>
): Record<RotationPresetId, (RotationSlotEntry | null)[]> {
  const defaults = buildDefaultRotationPresets(state);
  const result = { ...defaults };
  if (!rawPresets || typeof rawPresets !== 'object') return result;

  for (const presetId of ROTATION_PRESET_ORDER) {
    const incoming = rawPresets[presetId];
    if (!Array.isArray(incoming) || incoming.length === 0) continue;
    const used = new Set<string>();
    const cleaned: (RotationSlotEntry | null)[] = [];
    for (let i = 0; i < ROTATION_SLOT_COUNT; i++) {
      const item = incoming[i];
      if (
        item &&
        typeof item === 'object' &&
        (item.kind === 'divine' || item.kind === 'treasure') &&
        typeof item.id === 'string' &&
        isRotationEntryAllowed(item, state)
      ) {
        const key = `${item.kind}:${item.id}`;
        if (!used.has(key)) {
          used.add(key);
          cleaned.push({ kind: item.kind, id: item.id });
          continue;
        }
      }
      cleaned.push(null);
    }
    // Keep user's explicit layout if at least 1 valid entry exists; otherwise fall back to defaults
    if (cleaned.some(Boolean)) {
      result[presetId] = cleaned;
    }
  }
  return result;
}

/**
 * 純函式：從 cursor 起依序搜尋 1..6（取模循環）第一個非空且冷卻完畢（<= 0）的格位。
 * 若全數冷卻或為空，回傳 -1（退回普攻）。
 */
export function pickNextRotationSlot(
  slots: (RotationSlotEntry | null)[] | undefined,
  cooldowns: number[] | undefined,
  cursor: number
): number {
  if (!Array.isArray(slots) || slots.length === 0) return -1;
  const len = Math.min(ROTATION_SLOT_COUNT, slots.length);
  const start = ((cursor % len) + len) % len;
  for (let offset = 0; offset < len; offset++) {
    const idx = (start + offset) % len;
    const entry = slots[idx];
    const cd = cooldowns?.[idx] ?? 0;
    if (entry && cd <= 0) {
      return idx;
    }
  }
  return -1;
}

/** 純函式：對調出手軸的兩格位置 */
export function swapRotationSlots(
  slots: (RotationSlotEntry | null)[],
  fromIdx: number,
  toIdx: number
): (RotationSlotEntry | null)[] {
  const next = slots.slice(0, ROTATION_SLOT_COUNT);
  while (next.length < ROTATION_SLOT_COUNT) next.push(null);
  if (
    fromIdx < 0 ||
    fromIdx >= ROTATION_SLOT_COUNT ||
    toIdx < 0 ||
    toIdx >= ROTATION_SLOT_COUNT ||
    fromIdx === toIdx
  ) {
    return next;
  }
  const tmp = next[fromIdx];
  next[fromIdx] = next[toIdx];
  next[toIdx] = tmp;
  return next;
}
