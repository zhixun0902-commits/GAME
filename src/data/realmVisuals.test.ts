import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getRealmVisualStage,
  getRealmVisualStageById,
  REALM_VISUAL_STAGES,
} from './realmVisuals';
import { MAX_REALM_INDEX, REALM_STAGES } from './realms';

test('REALM_VISUAL_STAGES defines all 6 evolutionary stages in ascending order', () => {
  assert.equal(REALM_VISUAL_STAGES.length, 6);
  assert.deepEqual(
    REALM_VISUAL_STAGES.map((s) => s.id),
    [
      'mortal_ink',
      'spirit_dusk',
      'star_dao',
      'tribulation_cloud',
      'immortal_realm',
      'chaos_primordial',
    ]
  );

  for (let i = 1; i < REALM_VISUAL_STAGES.length; i++) {
    assert.ok(
      REALM_VISUAL_STAGES[i].avatarEffects.hoverAmplitudePx >
        REALM_VISUAL_STAGES[i - 1].avatarEffects.hoverAmplitudePx,
      'hover amplitude should increase with realm evolution'
    );
  }
});

test('getRealmVisualStage maps all 96 realm indices continuously across the 6 stages', () => {
  // 凡人～練氣 (0..7)
  assert.equal(getRealmVisualStage(0).id, 'mortal_ink');
  assert.equal(getRealmVisualStage(7).id, 'mortal_ink');

  // 築基～金丹 (8..15)
  assert.equal(getRealmVisualStage(8).id, 'spirit_dusk');
  assert.equal(getRealmVisualStage(15).id, 'spirit_dusk');

  // 元嬰～煉虛 (16..27)
  assert.equal(getRealmVisualStage(16).id, 'star_dao');
  assert.equal(getRealmVisualStage(23).id, 'star_dao');
  assert.equal(getRealmVisualStage(27).id, 'star_dao');

  // 合體～飛升 (28..43)
  assert.equal(getRealmVisualStage(28).id, 'tribulation_cloud');
  assert.equal(getRealmVisualStage(43).id, 'tribulation_cloud');

  // 真仙～道祖 (44..75)
  const trueImmortal = REALM_STAGES.find((r) => r.majorName === '真仙');
  const daoAncestor = REALM_STAGES.find((r) => r.majorName === '道祖');
  assert.ok(trueImmortal && daoAncestor, '真仙 and 道祖 realms should exist');
  assert.equal(getRealmVisualStage(trueImmortal.index).id, 'immortal_realm');
  assert.equal(getRealmVisualStage(daoAncestor.index + 3).id, 'immortal_realm');
  assert.equal(getRealmVisualStage(trueImmortal.index).isImmortalRealm, true);

  // 混元無極以上 (76..95)
  const hunyuanWuji = REALM_STAGES.find((r) => r.majorName === '混元無極');
  assert.ok(hunyuanWuji, '混元無極 realm should exist');
  assert.equal(getRealmVisualStage(hunyuanWuji.index).id, 'chaos_primordial');
  assert.equal(getRealmVisualStage(hunyuanWuji.index).isChaosRealm, true);
  assert.equal(getRealmVisualStage(MAX_REALM_INDEX).id, 'chaos_primordial');
});

test('getRealmVisualStage clamps out-of-range inputs and getRealmVisualStageById falls back safely', () => {
  assert.equal(getRealmVisualStage(-5).id, 'mortal_ink');
  assert.equal(getRealmVisualStage(9999).id, 'chaos_primordial');
  assert.equal(getRealmVisualStageById('immortal_realm').sceneTitle, '仙界．祥雲仙闕');
  assert.equal(getRealmVisualStageById('chaos_primordial').sceneTitle, '鴻蒙．大道');
});
