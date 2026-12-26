import { CultivationPathId, GameState } from '../types/game';
import {
  DIVINE_POWER_BY_ID,
  DIVINE_POWER_PATH_THEMES,
  getDefaultEquippedSkills,
  getEffectivePath,
  getLinkedGuBaoResonancePct,
} from '../data/divinePowers';

export interface ComboActorStats {
  maxHp: number;
  atk: number;
  def: number;
  crit: number; // decimal 0..1
  critDmg: number; // multiplier e.g. 1.65
}

export interface ComboLogEntry {
  round: number;
  slotIndex: number; // 0, 1, 2
  skillId: string | null;
  skillName: string;
  isCrossPath: boolean;
  damage: number;
  enemyDamage: number;
  isCrit: boolean;
  highlightTags: string[]; // e.g. ['劍印 +2', '引爆真傷', '冰雷共鳴 1.6×']
  playerHpAfter: number;
  playerShieldAfter: number;
  enemyHpAfter: number;
  text: string;
}

export interface SkillComboResult {
  logs: ComboLogEntry[];
  totalDamage: number;
  finalHp: number;
  shieldPeak: number;
  avgCycleMultiplier: number;
  won: boolean;
}

/**
 * 純函式：3 格連招循環模擬引擎（支援 3～6 回合，供木人樁演練及未來歷練/仙榜直接呼叫）
 */
export function simulateSkillCombo(
  playerStats: ComboActorStats,
  enemyStats: { maxHp: number; atk: number; def: number },
  equippedSkillIds: [string | null, string | null, string | null],
  skillLevels: Record<string, number>,
  path: CultivationPathId | null | undefined,
  rounds = 6,
  rng: () => number = Math.random
): SkillComboResult {
  const effectivePath = getEffectivePath(path);
  let pHp = Math.max(1, Math.round(playerStats.maxHp));
  let pShield = 0;
  let shieldPeak = 0;
  let eHp = Math.max(1, Math.round(enemyStats.maxHp));
  let eAtk = Math.max(1, Math.round(enemyStats.atk));
  let eDef = Math.max(0, Math.round(enemyStats.def));
  let enemyAtkDebuff = 0; // max 0.4
  let stacks = 0; // current active path status stacks
  let frostStacks = 0; // tracked separately so cross-path ice+lightning always works
  let nextChargeBonus = 0;
  let invincibleReady = false;
  let totalDamage = 0;
  let totalEffMult = 0;

  const logs: ComboLogEntry[] = [];
  const totalRounds = Math.max(3, Math.min(6, Math.floor(rounds)));

  for (let r = 1; r <= totalRounds; r++) {
    if (eHp <= 0 || pHp <= 0) break;
    const slotIndex = (r - 1) % 3;
    const skillId = equippedSkillIds[slotIndex];
    const def = skillId ? DIVINE_POWER_BY_ID[skillId] : undefined;
    const highlightTags: string[] = [];

    const lvl = def ? Math.max(1, Math.min(10, skillLevels[def.id] ?? 1)) : 1;
    const lvlScale = 1 + (lvl - 1) * 0.08;
    const isCrossPath = Boolean(def && def.path !== effectivePath);
    let skillName = def?.name ?? '基礎吐納平擊';
    let baseMult = def ? def.baseMultiplier * lvlScale : 0.85;

    if (nextChargeBonus > 0) {
      baseMult *= 1 + nextChargeBonus;
      highlightTags.push(`蓄勢 +${Math.round(nextChargeBonus * 100)}%`);
      nextChargeBonus = 0;
    }

    // Add stacks before detonation if skill specifies both (e.g. supreme skills)
    if (def?.addStacks) {
      stacks += def.addStacks;
      if (def.path === 'magic') frostStacks += def.addStacks;
      highlightTags.push(`${def.statusTag} +${def.addStacks}`);
    }

    // Defense steal (demon)
    if (def?.defStealPct) {
      const stolen = Math.round(eDef * def.defStealPct);
      eDef = Math.max(0, eDef - stolen);
      highlightTags.push(`偷防 -${Math.round(def.defStealPct * 100)}%`);
    }

    // Enemy attack debuff
    if (def?.atkDebuffPct) {
      enemyAtkDebuff = Math.min(0.45, enemyAtkDebuff + def.atkDebuffPct);
      highlightTags.push(`降攻 ${Math.round(def.atkDebuffPct * 100)}%`);
    }

    // Shield gain (body / buddha)
    if (def?.shieldPctMaxHp) {
      const gained = Math.round(playerStats.maxHp * def.shieldPctMaxHp * lvlScale);
      pShield += gained;
      if (pShield > shieldPeak) shieldPeak = pShield;
      highlightTags.push(`護盾 +${gained.toLocaleString('en-US')}`);
    }

    // Direct heal (buddha)
    if (def?.healPctMaxHp) {
      const healed = Math.round(playerStats.maxHp * def.healPctMaxHp * lvlScale);
      pHp = Math.min(playerStats.maxHp, pHp + healed);
      highlightTags.push(`回血 +${healed.toLocaleString('en-US')}`);
    }

    // Invincible lock (金身鎖血)
    if (def?.invincibleOnce) {
      invincibleReady = true;
      highlightTags.push('金身鎖血');
    }

    // Core damage calculation
    const defMitigation = 100 / (100 + Math.max(0, eDef) * 0.65);
    let rawDmg = playerStats.atk * baseMult * defMitigation;
    let bonusTrueDmg = 0;

    // Ice + Lightning Resonance (1.6x damage when target has 霜印)
    if (def?.iceLightningResonance && frostStacks > 0) {
      rawDmg *= 1.6;
      highlightTags.push('冰雷共鳴 1.6×');
      frostStacks = 0;
    }

    // Detonate stacks
    if (def?.detonateStacks && stacks > 0) {
      const consumed = stacks;
      stacks = 0;
      const isTranscendent = def.rarity === 'transcendent';
      if (def.path === 'sword') {
        bonusTrueDmg += Math.round(playerStats.atk * (isTranscendent ? 0.45 : 0.35) * consumed * lvlScale);
        highlightTags.push(`引爆${consumed}層劍印真傷`);
      } else if (def.path === 'body') {
        bonusTrueDmg += Math.round(playerStats.atk * (isTranscendent ? 0.35 : 0.25) * consumed * lvlScale);
        highlightTags.push(`震爆${consumed}層罡氣`);
      } else if (def.path === 'demon') {
        bonusTrueDmg += Math.round(playerStats.atk * (isTranscendent ? 0.4 : 0.3) * consumed * lvlScale);
        highlightTags.push(`引爆${consumed}層血煞`);
      } else {
        bonusTrueDmg += Math.round(playerStats.atk * (isTranscendent ? 0.32 : 0.22) * consumed * lvlScale);
        highlightTags.push(`引爆${consumed}層${def.statusTag}`);
      }
    }

    // Shield-to-damage conversion (如來神掌 / 八荒崩體)
    if (def?.shieldToDamageRatio && pShield > 0) {
      const converted = Math.round(pShield * def.shieldToDamageRatio);
      bonusTrueDmg += converted;
      highlightTags.push(`護盾轉傷 +${converted.toLocaleString('en-US')}`);
    }

    // Crit check
    const isCrit = rng() < Math.min(0.95, playerStats.crit);
    if (isCrit) {
      rawDmg *= playerStats.critDmg;
    }

    const damage = Math.max(1, Math.round(rawDmg) + bonusTrueDmg);
    eHp = Math.max(0, eHp - damage);
    totalDamage += damage;
    totalEffMult += damage / Math.max(1, playerStats.atk);

    // Lifesteal
    if (def?.lifestealPct) {
      const steal = Math.round(damage * def.lifestealPct);
      pHp = Math.min(playerStats.maxHp, pHp + steal);
      highlightTags.push(`吸血 +${steal.toLocaleString('en-US')}`);
    }

    // Empower next round
    if (def?.chargeNextMult) {
      nextChargeBonus = def.chargeNextMult;
    }

    // Enemy counter-attack (if still alive)
    let enemyDamage = 0;
    if (eHp > 0) {
      const eRaw = eAtk * (1 - enemyAtkDebuff) * (100 / (100 + Math.max(0, playerStats.def) * 0.7));
      let incoming = Math.max(1, Math.round(eRaw));
      if (pShield > 0) {
        const absorbed = Math.min(pShield, incoming);
        pShield -= absorbed;
        incoming -= absorbed;
      }
      enemyDamage = incoming;
      if (pHp - incoming <= 0 && invincibleReady) {
        invincibleReady = false;
        pHp = 1;
        highlightTags.push('觸發金身鎖血！');
      } else {
        pHp = Math.max(0, pHp - incoming);
      }
    }

    logs.push({
      round: r,
      slotIndex,
      skillId: def?.id ?? null,
      skillName,
      isCrossPath,
      damage,
      enemyDamage,
      isCrit,
      highlightTags,
      playerHpAfter: pHp,
      playerShieldAfter: pShield,
      enemyHpAfter: eHp,
      text: `第 ${r} 回合【${skillName}】${isCrit ? '（暴擊）' : ''} 造成 ${damage.toLocaleString('en-US')} 傷害${
        enemyDamage > 0 ? `，承受反擊 ${enemyDamage.toLocaleString('en-US')}` : ''
      }`,
    });
  }

  return {
    logs,
    totalDamage,
    finalHp: pHp,
    shieldPeak,
    avgCycleMultiplier: Number((totalEffMult / Math.max(1, logs.length)).toFixed(2)),
    won: eHp <= 0 || totalDamage >= enemyStats.maxHp * 0.85,
  };
}

/**
 * 計算目前 3 格配招的綜合期望倍率修正（含等級成長、流派契合與本命古寶共鳴）
 */
export function getSkillComboBonusMultiplier(
  saveData:
    | Partial<
        Pick<
          GameState,
          'equippedSkills' | 'skillLevels' | 'cultivationPath' | 'secondaryPath' | 'gubaoLevels' | 'treasures'
        >
      >
    | null
    | undefined
): {
  multiplier: number; // e.g. 1.85
  synergyLabel: string;
  gubaoResonancePct: number;
  crossPathCount: number;
} {
  const effectivePath = getEffectivePath(saveData?.cultivationPath);
  const equipped = saveData?.equippedSkills ?? getDefaultEquippedSkills(effectivePath);
  const levels = saveData?.skillLevels ?? {};
  const gubaoPct = getLinkedGuBaoResonancePct(effectivePath, saveData);

  let sum = 0;
  let samePathCount = 0;
  let crossPathCount = 0;
  let secondaryPathMatchCount = 0;
  let hasStacker = false;
  let hasDetonator = false;
  const activeSecondary =
    saveData?.secondaryPath && saveData.secondaryPath !== effectivePath
      ? saveData.secondaryPath
      : null;

  for (const id of equipped) {
    if (!id) {
      sum += 0.85;
      continue;
    }
    const def = DIVINE_POWER_BY_ID[id];
    if (!def) {
      sum += 0.85;
      continue;
    }
    const lvl = Math.max(1, Math.min(10, levels[def.id] ?? 1));
    sum += def.baseMultiplier * (1 + (lvl - 1) * 0.08);
    if (def.path === effectivePath) samePathCount += 1;
    else {
      crossPathCount += 1;
      if (activeSecondary && def.path === activeSecondary) secondaryPathMatchCount += 1;
    }
    if (def.addStacks) hasStacker = true;
    if (def.detonateStacks || def.iceLightningResonance || def.shieldToDamageRatio) {
      hasDetonator = true;
    }
  }

  let avg = sum / 3;
  let synergyLabel = '散修基礎';
  if (samePathCount === 3) {
    avg *= 1.12;
    synergyLabel = `${DIVINE_POWER_PATH_THEMES[effectivePath].name}三連純粹 +12%`;
  } else if (hasStacker && hasDetonator) {
    avg *= 1.08;
    synergyLabel = '疊層引爆連攜 +8%';
  } else if (secondaryPathMatchCount > 0 && samePathCount >= 1) {
    avg *= 1.06;
    synergyLabel = '主輔雙修共鳴 +6%';
  } else if (crossPathCount > 0) {
    synergyLabel = '異派輔修調配';
  }

  if (gubaoPct > 0) {
    avg *= 1 + gubaoPct / 100;
  }

  return {
    multiplier: Number(avg.toFixed(2)),
    synergyLabel,
    gubaoResonancePct: gubaoPct,
    crossPathCount,
  };
}
