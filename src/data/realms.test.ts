import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatSubLayerLabel,
  getMaxReachableSubLayer,
  getSecondaryQiPerSec,
  getSubLayerBaseStats,
  getSubLayerCountForRealm,
  getSubLayerThresholds,
  MAX_REALM_INDEX,
  REALM_STAGES,
} from './realms';
import { CULTIVATION_PATHS, SECONDARY_PATH_UNLOCK_REALM_INDEX } from './paths';
import { createInitialGameState, deriveStats } from '../systems/gameLogic';
import { mergeWithDefaults } from '../systems/storage';

test('getSubLayerCountForRealm assigns 3 / 5 / 9 sub-layers by realm tier', () => {
  // 凡人 (major 0) & 練氣 (major 1) -> 3 重
  assert.equal(getSubLayerCountForRealm(0), 3);
  assert.equal(getSubLayerCountForRealm(7), 3);
  // 築基 (major 2), 金丹 (major 3), 元嬰 (major 4) -> 5 重
  assert.equal(getSubLayerCountForRealm(8), 5);
  assert.equal(getSubLayerCountForRealm(12), 5);
  assert.equal(getSubLayerCountForRealm(19), 5);
  // 化神 (major 5) 及以上 -> 9 重
  assert.equal(getSubLayerCountForRealm(20), 9);
  assert.equal(getSubLayerCountForRealm(40), 9);
  assert.equal(getSubLayerCountForRealm(MAX_REALM_INDEX), 9);

  assert.equal(formatSubLayerLabel(0), '一重');
  assert.equal(formatSubLayerLabel(8), '九重');
});

test('getSubLayerThresholds strictly increases to expRequired and getMaxReachableSubLayer aligns', () => {
  for (const idx of [0, 7, 12, 20, 45, 72]) {
    const stage = REALM_STAGES[idx];
    const n = getSubLayerCountForRealm(idx);
    const thresholds = getSubLayerThresholds(idx);
    assert.equal(thresholds.length, n + 1);
    assert.equal(thresholds[0], 0);
    assert.equal(thresholds[n], Math.round(stage.expRequired));
    for (let i = 1; i < thresholds.length; i++) {
      assert.ok(thresholds[i] > thresholds[i - 1], `realm ${idx} threshold ${i} must increase`);
    }
    assert.equal(getMaxReachableSubLayer(idx, 0), 0);
    assert.equal(getMaxReachableSubLayer(idx, Math.floor(thresholds[1] * 0.99)), 0);
    assert.equal(getMaxReachableSubLayer(idx, thresholds[1]), 1);
    assert.equal(getMaxReachableSubLayer(idx, thresholds[n - 1]), n - 1);
    assert.equal(getMaxReachableSubLayer(idx, stage.expRequired * 2), n - 1);
  }
});

test('getSubLayerBaseStats preserves subLayer 0 exactly and strictly increases across all 96 stages', () => {
  for (let idx = 0; idx <= MAX_REALM_INDEX; idx++) {
    const stage = REALM_STAGES[idx];
    const n = getSubLayerCountForRealm(idx);

    assert.deepEqual(getSubLayerBaseStats(idx, 0), stage.baseStats);

    let prev = getSubLayerBaseStats(idx, 0);
    for (let layer = 1; layer < n; layer++) {
      const cur = getSubLayerBaseStats(idx, layer);
      assert.ok(cur.hp > prev.hp, `hp must increase at realm ${idx} (${stage.fullName}) layer ${layer}`);
      assert.ok(cur.atk > prev.atk, `atk must increase at realm ${idx} (${stage.fullName}) layer ${layer}`);
      assert.ok(cur.def > prev.def, `def must increase at realm ${idx} (${stage.fullName}) layer ${layer}`);
      if (stage.minorIndex < 3 && idx < MAX_REALM_INDEX) {
        const next = REALM_STAGES[idx + 1];
        assert.ok(cur.hp < next.baseStats.hp, `hp must stay below next minor stage at realm ${idx} layer ${layer}`);
        assert.ok(cur.atk < next.baseStats.atk, `atk must stay below next minor stage at realm ${idx} layer ${layer}`);
        assert.ok(cur.def < next.baseStats.def, `def must stay below next minor stage at realm ${idx} layer ${layer}`);
      }
      prev = cur;
    }
  }
});

test('deriveStats boosts attributes on sub-layer breakthroughs while keeping dual-path CP strictly balanced', () => {
  const base = createInitialGameState();
  base.realmIndex = SECONDARY_PATH_UNLOCK_REALM_INDEX; // 化神初期
  base.cultivationPath = 'sword';
  base.realmSubLayer = 0;

  const statsL0 = deriveStats(base);
  const statsL4 = deriveStats({ ...base, realmSubLayer: 4 });
  const statsL8 = deriveStats({ ...base, realmSubLayer: 8 });
  const statsNext = deriveStats({ ...base, realmIndex: SECONDARY_PATH_UNLOCK_REALM_INDEX + 1, realmSubLayer: 0 });

  assert.ok(statsL4.atk > statsL0.atk && statsL4.maxHp > statsL0.maxHp);
  assert.ok(statsL8.combatPower > statsL4.combatPower);
  assert.ok(statsL8.combatPower < statsNext.combatPower, 'sub-layer 9 should remain strictly below next minor realm');

  // Verify ALL 20 (primary, secondary) combos at same realm & full sub-layer (九重) hit ~50% primary strength bonus
  const pathIds = CULTIVATION_PATHS.map((p) => p.id);
  const fullSubBase = { ...base, realmSubLayer: 8 };
  for (const primary of pathIds) {
    const singleStats = deriveStats({
      ...fullSubBase,
      cultivationPath: primary,
      secondaryPath: null,
      secondaryRealmIndex: 0,
      secondarySubLayer: 0,
    });
    for (const secondary of pathIds) {
      if (secondary === primary) continue;
      const dualStats = deriveStats({
        ...fullSubBase,
        cultivationPath: primary,
        secondaryPath: secondary,
        secondaryRealmIndex: SECONDARY_PATH_UNLOCK_REALM_INDEX,
        secondarySubLayer: 8,
      });
      const ratio = dualStats.combatPower / singleStats.combatPower;
      assert.ok(
        ratio >= 1.48 && ratio <= 1.62,
        `Combo ${primary}+${secondary} same-realm full-sub CP ratio ${ratio.toFixed(4)} out of [1.48, 1.62]`
      );
    }
  }

  // Secondary realm progression strictly increases combatPower across major milestones (0 -> 8 -> 12 -> 16 -> 20)
  const milestoneIndices = [0, 8, 12, 16, 20];
  let prevPower = 0;
  for (const secIdx of milestoneIndices) {
    const s = deriveStats({
      ...base,
      cultivationPath: 'sword',
      secondaryPath: 'body',
      secondaryRealmIndex: secIdx,
      secondarySubLayer: 0,
    });
    assert.ok(s.combatPower > prevPower, `secondaryRealmIndex ${secIdx} should raise CP`);
    prevPower = s.combatPower;
  }
});

test('mergeWithDefaults safely migrates old saves for sub-layer and secondary track fields', () => {
  const legacyRaw = {
    name: '老存檔道友',
    realmIndex: 14,
    exp: 987654,
    cultivationPath: 'magic' as const,
  };
  const migrated = mergeWithDefaults(legacyRaw);
  assert.equal(migrated.realmIndex, 14);
  assert.equal(migrated.exp, 987654);
  assert.equal(migrated.realmSubLayer, 0);
  assert.equal(migrated.activeCultivationTrack, 'primary');
  assert.equal(migrated.secondaryRealmIndex, 0);
  assert.equal(migrated.secondarySubLayer, 0);
  assert.equal(migrated.secondaryExp, 0);

  // Invalid secondary track when no secondaryPath is unlocked falls back to primary
  const invalidTrack = mergeWithDefaults({
    realmIndex: 20,
    cultivationPath: 'sword',
    secondaryPath: null,
    activeCultivationTrack: 'secondary',
    secondaryRealmIndex: 35,
  });
  assert.equal(invalidTrack.activeCultivationTrack, 'primary');
  assert.equal(invalidTrack.secondaryRealmIndex, 20);
});

test('getSecondaryQiPerSec uses secondary realm normal speed +40% (1.4x)', () => {
  assert.equal(getSecondaryQiPerSec(0, 1), Math.round(REALM_STAGES[0].qiPerSec * 1.4));
  assert.equal(getSecondaryQiPerSec(5, 2.5), Math.round(REALM_STAGES[5].qiPerSec * 2.5 * 1.4));

  const base = createInitialGameState();
  base.realmIndex = SECONDARY_PATH_UNLOCK_REALM_INDEX; // 化神初期
  base.cultivationPath = 'sword';
  base.secondaryPath = 'magic';

  // 輔修在凡人初期：遠低於主修化神期速度，且為凡人正常速度 * 1.4
  const lowSec = deriveStats({ ...base, secondaryRealmIndex: 0 });
  const totalMultLow = lowSec.qiPerSec / REALM_STAGES[SECONDARY_PATH_UNLOCK_REALM_INDEX].qiPerSec;
  assert.ok(lowSec.secondaryQiPerSec < lowSec.qiPerSec * 0.05);
  assert.ok(
    Math.abs(lowSec.secondaryQiPerSec - Math.round(REALM_STAGES[0].qiPerSec * totalMultLow * 1.4)) <= 2
  );

  // 輔修修至與主修同境（化神初期）：精準為該境正常速度 +40%
  const sameSec = deriveStats({ ...base, secondaryRealmIndex: SECONDARY_PATH_UNLOCK_REALM_INDEX });
  assert.ok(
    Math.abs(sameSec.secondaryQiPerSec - Math.round(sameSec.qiPerSec * 1.4)) <= 2,
    `Expected same-realm secondaryQiPerSec (${sameSec.secondaryQiPerSec}) ≈ ${Math.round(sameSec.qiPerSec * 1.4)}`
  );
});
