import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialXianYuanState,
  getXianYuanTotalBonuses,
  isCompanionPathPreferred,
  isCompanionUnlocked,
  sanitizeXianYuanState,
  XIAN_YUAN_BY_ID,
  XIAN_YUAN_COMPANIONS,
} from './xianYuan';
import { createInitialGameState, deriveStats } from '../systems/gameLogic';
import { mergeWithDefaults } from '../systems/storage';

test('XIAN_YUAN_COMPANIONS defines all 5 companions with exact portrait paths, emblems, and realm gates', () => {
  assert.equal(XIAN_YUAN_COMPANIONS.length, 5);
  assert.deepEqual(
    XIAN_YUAN_COMPANIONS.map((c) => [c.name, c.portraitUrl, c.emblemChar, c.unlockRealmIndex]),
    [
      ['林清雪', '/xianyuan/lin_qingxue.png', '雪', 4],
      ['葉孤霜', '/xianyuan/ye_gushuang.png', '霜', 8],
      ['蘇沐瑤', '/xianyuan/su_muyao.png', '瑤', 12],
      ['洛璃', '/xianyuan/luo_li.png', '璃', 16],
      ['雲霓裳', '/xianyuan/yun_nichang.png', '霓', 44],
    ]
  );

  for (const c of XIAN_YUAN_COMPANIONS) {
    assert.ok(c.talkDialogues.length >= 4);
    assert.ok(c.affectionTiers.length >= 3);
    assert.ok(c.dualCultivateExpMult > 1);
  }
});

test('isCompanionPathPreferred matches each companion preferred cultivation path accurately', () => {
  assert.equal(isCompanionPathPreferred(XIAN_YUAN_BY_ID.lin_qingxue, 'magic'), true);
  assert.equal(isCompanionPathPreferred(XIAN_YUAN_BY_ID.lin_qingxue, 'sword'), false);

  assert.equal(isCompanionPathPreferred(XIAN_YUAN_BY_ID.ye_gushuang, 'sword'), true);
  assert.equal(isCompanionPathPreferred(XIAN_YUAN_BY_ID.su_muyao, 'body'), true);
  assert.equal(isCompanionPathPreferred(XIAN_YUAN_BY_ID.su_muyao, 'buddha'), true);
  assert.equal(isCompanionPathPreferred(XIAN_YUAN_BY_ID.su_muyao, 'demon'), false);

  assert.equal(isCompanionPathPreferred(XIAN_YUAN_BY_ID.luo_li, 'demon'), true);
  assert.equal(isCompanionPathPreferred(XIAN_YUAN_BY_ID.yun_nichang, 'magic'), true);
  assert.equal(isCompanionPathPreferred(XIAN_YUAN_BY_ID.yun_nichang, 'sword'), true);
  assert.equal(isCompanionPathPreferred(XIAN_YUAN_BY_ID.yun_nichang, null), true);
});

test('mergeWithDefaults and sanitizeXianYuanState safely migrate legacy saves missing xianYuan', () => {
  const legacySave = mergeWithDefaults({ realmIndex: 14, name: '舊檔道友' } as Record<string, unknown>);
  assert.ok(legacySave.xianYuan);
  assert.equal(legacySave.xianYuan.activeCompanionId, null);
  assert.equal(Object.keys(legacySave.xianYuan.companions).length, 5);
  assert.equal(legacySave.xianYuan.companions.lin_qingxue.affection, 0);
  assert.equal(legacySave.xianYuan.companions.lin_qingxue.isDaoCompanion, false);

  // Invalid activeCompanionId (not a dao companion) is safely cleared
  const badActive = sanitizeXianYuanState({
    activeCompanionId: 'lin_qingxue',
    companions: { lin_qingxue: { affection: 50, isDaoCompanion: false } },
  });
  assert.equal(badActive.activeCompanionId, null);
});

test('getXianYuanTotalBonuses and deriveStats include affection tiers, dual companion qi boost, breakthrough, and lifesteal', () => {
  const state = createInitialGameState();
  state.realmIndex = 44; // 真仙初期 -> unlocks all 5 companions

  const baseline = deriveStats(state);

  const xy = createInitialXianYuanState();
  xy.companions.lin_qingxue = {
    affection: 240,
    isDaoCompanion: true,
    talkedToday: false,
    dualCultivatedToday: false,
    lastDialogueIndex: 0,
  };
  xy.companions.su_muyao = {
    affection: 150,
    isDaoCompanion: false,
    talkedToday: false,
    dualCultivatedToday: false,
    lastDialogueIndex: 0,
  };
  xy.companions.luo_li = {
    affection: 180,
    isDaoCompanion: false,
    talkedToday: false,
    dualCultivatedToday: false,
    lastDialogueIndex: 0,
  };
  xy.activeCompanionId = 'lin_qingxue';

  const boostedState = { ...state, xianYuan: xy };
  const bonuses = getXianYuanTotalBonuses(boostedState);
  assert.equal(bonuses.unlockedCount, 5);
  assert.equal(bonuses.bondedCount, 1);
  assert.equal(bonuses.companionDualQiPct, XIAN_YUAN_BY_ID.lin_qingxue.companionQiBonusPct);
  assert.ok(bonuses.lifestealPct >= 12);
  assert.ok(bonuses.breakthroughBonus >= 0.09);

  const boosted = deriveStats(boostedState);
  assert.ok(boosted.qiPerSec > baseline.qiPerSec, 'XianYuan + active companion should raise qiPerSec');
  assert.ok(boosted.atk > baseline.atk, 'XianYuan bonuses should raise atk');
  assert.ok(boosted.maxHp > baseline.maxHp, 'XianYuan bonuses should raise maxHp');
  assert.equal(boosted.companionLifestealPct, bonuses.lifestealPct);
  assert.ok(boosted.breakthroughRate > baseline.breakthroughRate, '蘇沐瑤 should boost breakthroughRate');
});

test('isCompanionUnlocked enforces realm thresholds unless unlockAllEvents is true', () => {
  assert.equal(isCompanionUnlocked(XIAN_YUAN_BY_ID.lin_qingxue, 0, false), false);
  assert.equal(isCompanionUnlocked(XIAN_YUAN_BY_ID.lin_qingxue, 4, false), true);
  assert.equal(isCompanionUnlocked(XIAN_YUAN_BY_ID.yun_nichang, 43, false), false);
  assert.equal(isCompanionUnlocked(XIAN_YUAN_BY_ID.yun_nichang, 44, false), true);
  assert.equal(isCompanionUnlocked(XIAN_YUAN_BY_ID.yun_nichang, 0, true), true);
});
