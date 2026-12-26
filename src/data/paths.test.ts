import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CULTIVATION_PATHS,
  DUAL_PATH_BONUS_CAPS,
  getCombinedPathBonuses,
  getPathBonuses,
  getRealmDisplayName,
  getSecondaryPathBonuses,
  isValidCultivationPath,
  SECONDARY_PATH_UNLOCK_REALM_INDEX,
} from './paths';
import { REALM_STAGES } from './realms';
import { createInitialGameState, deriveStats, resolveBreakthrough } from '../systems/gameLogic';
import { mergeWithDefaults } from '../systems/storage';
import { aggregateStats } from '../utils/statAggregator';
import { CultivationPathId } from '../types/game';

const EXPECTED_OVERRIDES: Record<Exclude<CultivationPathId, 'magic'>, Record<string, string>> = {
  sword: {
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
  body: {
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
  demon: {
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
  buddha: {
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
};

test('CULTIVATION_PATHS defines all 5 paths and magic keeps default realm names untouched', () => {
  assert.deepEqual(
    CULTIVATION_PATHS.map((p) => p.id),
    ['magic', 'sword', 'body', 'demon', 'buddha']
  );

  for (const stage of REALM_STAGES) {
    assert.equal(getRealmDisplayName(stage.majorName, stage.fullName, null), stage.fullName);
    assert.equal(getRealmDisplayName(stage.majorName, stage.fullName, undefined), stage.fullName);
    assert.equal(getRealmDisplayName(stage.majorName, stage.fullName, 'magic'), stage.fullName);
  }
});

test('getRealmDisplayName maps all 4 override paths accurately and preserves minor suffixes', () => {
  (Object.keys(EXPECTED_OVERRIDES) as Array<Exclude<CultivationPathId, 'magic'>>).forEach((pathId) => {
    const map = EXPECTED_OVERRIDES[pathId];
    for (const [major, expected] of Object.entries(map)) {
      assert.equal(getRealmDisplayName(major, major, pathId), expected);
      assert.equal(getRealmDisplayName(major, `${major}初期`, pathId), `${expected}初期`);
      assert.equal(getRealmDisplayName(`${major}圓滿`, `${major}圓滿`, pathId), `${expected}圓滿`);
    }

    // Numeric & major_N lookups work as well
    assert.equal(getRealmDisplayName(3, '金丹中期', pathId), `${map['金丹']}中期`);
    assert.equal(getRealmDisplayName('major_11', '真仙後期', pathId), `${map['真仙']}後期`);

    // Unlisted realms gracefully fall back to defaultName
    assert.equal(getRealmDisplayName('煉虛', '煉虛初期', pathId), '煉虛初期');
    assert.equal(getRealmDisplayName('飛升', '飛升圓滿', pathId), '飛升圓滿');
    assert.equal(getRealmDisplayName('金仙', '金仙初期', pathId), '金仙初期');
    assert.equal(getRealmDisplayName('道祖', '道祖後期', pathId), '道祖後期');
  });
});

test('mergeWithDefaults safely handles legacy saves missing cultivationPath or with invalid values', () => {
  const legacySave = mergeWithDefaults({ realmIndex: 20 } as unknown as Record<string, unknown>);
  assert.equal(legacySave.realmIndex, 20);
  assert.equal(legacySave.cultivationPath, null);

  const corruptedSave = mergeWithDefaults({
    realmIndex: 14,
    cultivationPath: 'unknown_path' as CultivationPathId,
  });
  assert.equal(corruptedSave.cultivationPath, null);

  const validSave = mergeWithDefaults({
    realmIndex: 14,
    cultivationPath: 'buddha',
  });
  assert.equal(validSave.cultivationPath, 'buddha');
  assert.equal(isValidCultivationPath('demon'), true);
  assert.equal(isValidCultivationPath('invalid'), false);
});

test('deriveStats applies distinct path stat multipliers and combat perks', () => {
  const base = createInitialGameState();
  base.realmIndex = 12;

  const neutral = deriveStats({ ...base, cultivationPath: null });
  const magic = deriveStats({ ...base, cultivationPath: 'magic' });
  const sword = deriveStats({ ...base, cultivationPath: 'sword' });
  const body = deriveStats({ ...base, cultivationPath: 'body' });
  const demon = deriveStats({ ...base, cultivationPath: 'demon' });
  const buddha = deriveStats({ ...base, cultivationPath: 'buddha' });

  assert.ok(magic.qiPerSec > sword.qiPerSec, 'magic should have highest qi cultivation bonus');
  assert.equal(magic.pathTurnMpBonus, 4);

  assert.ok(sword.atk > neutral.atk, 'sword should boost ATK significantly');
  assert.ok(sword.crit > neutral.crit, 'sword should boost crit rate');

  assert.ok(body.maxHp > neutral.maxHp && body.def > neutral.def, 'body should boost HP and DEF');
  assert.equal(body.pathReflectPct, 18);

  assert.ok(demon.atk > neutral.atk);
  assert.equal(demon.pathLifestealPct, 18);

  assert.ok(buddha.def > neutral.def && buddha.maxHp > neutral.maxHp);
  assert.equal(buddha.pathTurnShieldPct, 8);
  assert.equal(buddha.pathTurnHealPct, 6);
});

test('resolveBreakthrough outputs overridden realm name when breaking into Golden Core with a path', () => {
  const state = createInitialGameState();
  state.realmIndex = 11; // 築基圓滿
  state.exp = REALM_STAGES[11].expRequired;
  state.cultivationPath = 'sword';

  const res = resolveBreakthrough(state, 0.01);
  assert.equal(res.success, true);
  assert.equal(res.newRealmIndex, 12);
  assert.ok(res.message.includes('劍丹初期'), `Expected 劍丹初期 in message, got: ${res.message}`);
});

test('getSecondaryPathBonuses applies 50% scaling for stats and perks', () => {
  assert.equal(SECONDARY_PATH_UNLOCK_REALM_INDEX, 20);
  const swordSec = getSecondaryPathBonuses('sword');
  assert.equal(swordSec.atkPct, 14);
  assert.equal(swordSec.critPct, 0.06);
  assert.equal(swordSec.critDmgPct, 18);

  const bodySec = getSecondaryPathBonuses('body');
  assert.equal(bodySec.reflectPct, 9);
  assert.equal(bodySec.hpPct, 15);
  assert.equal(bodySec.defPct, 14);

  const demonSec = getSecondaryPathBonuses('demon');
  assert.equal(demonSec.lifestealPct, 9);

  const buddhaSec = getSecondaryPathBonuses('buddha');
  assert.equal(buddhaSec.turnShieldPct, 4);
  assert.equal(buddhaSec.turnHealPct, 3);
  assert.equal(buddhaSec.turnMpBonus, 1);

  const magicSec = getSecondaryPathBonuses('magic');
  assert.equal(magicSec.turnMpBonus, 2);
});

test('getCombinedPathBonuses enforces hard caps across all 20 primary/secondary combinations and ignores duplicates', () => {
  for (const primary of CULTIVATION_PATHS) {
    assert.deepEqual(
      getCombinedPathBonuses(primary.id, primary.id),
      getPathBonuses(primary.id),
      `duplicate secondary ${primary.id} must be ignored`
    );
    assert.deepEqual(
      getCombinedPathBonuses(primary.id, null),
      getPathBonuses(primary.id)
    );

    for (const secondary of CULTIVATION_PATHS) {
      if (primary.id === secondary.id) continue;
      const c = getCombinedPathBonuses(primary.id, secondary.id);
      assert.ok(c.qiPct <= DUAL_PATH_BONUS_CAPS.qiPct);
      assert.ok(c.atkPct <= DUAL_PATH_BONUS_CAPS.atkPct);
      assert.ok(c.hpPct <= DUAL_PATH_BONUS_CAPS.hpPct);
      assert.ok(c.defPct <= DUAL_PATH_BONUS_CAPS.defPct);
      assert.ok(c.critPct <= DUAL_PATH_BONUS_CAPS.critPct);
      assert.ok(c.critDmgPct <= DUAL_PATH_BONUS_CAPS.critDmgPct);
      assert.ok(c.reflectPct <= DUAL_PATH_BONUS_CAPS.reflectPct);
      assert.ok(c.lifestealPct <= DUAL_PATH_BONUS_CAPS.lifestealPct);
      assert.ok(c.turnShieldPct <= DUAL_PATH_BONUS_CAPS.turnShieldPct);
      assert.ok(c.turnHealPct <= DUAL_PATH_BONUS_CAPS.turnHealPct);
      assert.ok(c.turnMpBonus <= DUAL_PATH_BONUS_CAPS.turnMpBonus);
    }
  }
});

test('secondary path yields mild gain at 凡人 and ~50% primary strength when trained to same realm across all 20 combos', () => {
  const base = createInitialGameState();
  base.realmIndex = SECONDARY_PATH_UNLOCK_REALM_INDEX;
  base.realmSubLayer = 0;

  for (const primary of CULTIVATION_PATHS) {
    const primaryOnly = deriveStats({
      ...base,
      cultivationPath: primary.id,
      secondaryPath: null,
      secondaryRealmIndex: 0,
      secondarySubLayer: 0,
    });
    for (const secondary of CULTIVATION_PATHS) {
      if (primary.id === secondary.id) continue;
      // 剛開闢輔修（凡人初期）增幅溫和
      const earlyDual = deriveStats({
        ...base,
        cultivationPath: primary.id,
        secondaryPath: secondary.id,
        secondaryRealmIndex: 0,
        secondarySubLayer: 0,
      });
      const earlyRatio = earlyDual.combatPower / primaryOnly.combatPower;
      assert.ok(
        earlyRatio > 1.0 && earlyRatio <= 1.12,
        `${primary.id}+${secondary.id} early secondary CP ratio ${earlyRatio.toFixed(4)} out of (1.0, 1.12]`
      );

      // 輔修修至與主修同境界：戰力達主修約一半補償（1.48 ~ 1.62）
      const sameRealmState = {
        ...base,
        cultivationPath: primary.id,
        secondaryPath: secondary.id,
        secondaryRealmIndex: SECONDARY_PATH_UNLOCK_REALM_INDEX,
        secondarySubLayer: 0,
      };
      const sameDual = deriveStats(sameRealmState);
      const sameRatio = sameDual.combatPower / primaryOnly.combatPower;
      assert.ok(
        sameRatio >= 1.48 && sameRatio <= 1.62,
        `${primary.id}+${secondary.id} same-realm CP ratio ${sameRatio.toFixed(4)} out of [1.48, 1.62]`
      );

      const agg = aggregateStats(sameRealmState);
      const primaryBase = REALM_STAGES[SECONDARY_PATH_UNLOCK_REALM_INDEX].baseStats;
      assert.equal(agg.sources.secondaryRealm.baseAtk, Math.round(primaryBase.atk * 0.5));
      assert.equal(agg.sources.secondaryRealm.baseHp, Math.round(primaryBase.hp * 0.5));
      assert.equal(agg.sources.secondaryRealm.baseDef, Math.round(primaryBase.def * 0.5));
    }
  }
});

test('mergeWithDefaults sanitizes secondaryPath without touching realmIndex or overflow exp', () => {
  const preUnlock = mergeWithDefaults({
    realmIndex: 19,
    exp: 999999,
    cultivationPath: 'sword',
    secondaryPath: 'body',
  });
  assert.equal(preUnlock.realmIndex, 19);
  assert.equal(preUnlock.exp, 999999);
  assert.equal(preUnlock.secondaryPath, null);

  const duplicate = mergeWithDefaults({
    realmIndex: 20,
    exp: 123456,
    cultivationPath: 'sword',
    secondaryPath: 'sword',
  });
  assert.equal(duplicate.realmIndex, 20);
  assert.equal(duplicate.exp, 123456);
  assert.equal(duplicate.secondaryPath, null);

  const valid = mergeWithDefaults({
    realmIndex: 20,
    exp: 543210,
    cultivationPath: 'sword',
    secondaryPath: 'buddha',
  });
  assert.equal(valid.realmIndex, 20);
  assert.equal(valid.exp, 543210);
  assert.equal(valid.secondaryPath, 'buddha');
});
