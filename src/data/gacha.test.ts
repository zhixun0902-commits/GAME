import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialTaixuGachaState,
  performTaixuGachaPulls,
  sanitizeTaixuGachaState,
  TAIXU_IMMORTAL_PITY_LIMIT,
  TAIXU_POOL,
  TAIXU_PURPLE_PITY_LIMIT,
} from './gacha';

describe('Taixu Gacha System (太虛仙閣)', () => {
  it('guarantees at least one purple-or-higher reward within 10 pulls', () => {
    const init = createInitialTaixuGachaState();
    // Always roll 0.99 so natural rolls fall into qing tier, forcing pity at pull 10
    const { results, nextState } = performTaixuGachaPulls(10, init, () => 0.99);

    assert.equal(results.length, 10);
    assert.equal(nextState.pulls, 10);
    assert.ok(
      results.some((r) => r.tier === 'purple' || r.tier === 'redGold'),
      'Expected purple or redGold reward within 10 pulls'
    );
    const tenth = results[9];
    assert.equal(tenth.tier, 'purple');
    assert.equal(tenth.wasPity, true);
    assert.equal(nextState.pityPurple, TAIXU_PURPLE_PITY_LIMIT);
    assert.equal(nextState.pityImmortal, TAIXU_IMMORTAL_PITY_LIMIT - 10);
  });

  it('guarantees redGold grand prize at pull 50 and resets pity counters', () => {
    let state = createInitialTaixuGachaState();
    // Pull 49 times with non-lucky roll 0.99
    const first49 = performTaixuGachaPulls(49, state, () => 0.99);
    state = first49.nextState;
    assert.equal(state.pityImmortal, 1);
    assert.equal(state.grandWins, 0);

    // 50th pull triggers redGold pity
    const fiftieth = performTaixuGachaPulls(1, state, () => 0.99);
    assert.equal(fiftieth.results[0].tier, 'redGold');
    assert.equal(fiftieth.results[0].wasPity, true);
    assert.equal(fiftieth.results[0].isGrand, true);
    assert.equal(fiftieth.nextState.pityImmortal, TAIXU_IMMORTAL_PITY_LIMIT);
    assert.equal(fiftieth.nextState.pityPurple, TAIXU_PURPLE_PITY_LIMIT);
    assert.equal(fiftieth.nextState.grandWins, 1);
  });

  it('links pool rewards cleanly across costumes, treasures, pills, and xianYuan gifts', () => {
    const kinds = new Set(TAIXU_POOL.map((i) => i.kind));
    assert.ok(kinds.has('costume'));
    assert.ok(kinds.has('treasure'));
    assert.ok(kinds.has('tribulationPill'));
    assert.ok(kinds.has('expPill'));
    assert.ok(kinds.has('xianYuanGift'));
  });

  it('migrates legacy undefined saves cleanly via sanitizeTaixuGachaState', () => {
    const sanitized = sanitizeTaixuGachaState(undefined);
    assert.equal(sanitized.pulls, 0);
    assert.equal(sanitized.pityPurple, TAIXU_PURPLE_PITY_LIMIT);
    assert.equal(sanitized.pityImmortal, TAIXU_IMMORTAL_PITY_LIMIT);
    assert.deepEqual(sanitized.history, []);
  });
});
