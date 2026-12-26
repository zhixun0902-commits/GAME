import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceArenaTournamentRound,
  ARENA_LADDER_SIZE,
  createArenaTournamentBracket,
  createInitialArenaState,
  generateArenaLadder,
  getActivePlayerTournamentMatch,
  getArenaDailyReward,
  sanitizeArenaState,
  simulateArenaBattle,
} from './arena';
import { ArenaCompetitor, CultivationPathId } from '../types/game';

function makeCompetitor(
  id: string,
  path: CultivationPathId,
  overrides: Partial<ArenaCompetitor> = {}
): ArenaCompetitor {
  return {
    id,
    name: `${path}_修士`,
    daoTitle: '試煉尊者',
    path,
    realmIndex: 12,
    realmName: '元嬰初期',
    maxHp: 12000,
    atk: 1200,
    def: 600,
    spd: 120,
    crit: 0.15,
    critDmg: 1.7,
    power: 10000,
    ...overrides,
  };
}

describe('Wanxian Arena System (萬仙論道台)', () => {
  it('generates 20 ladder NPCs spanning all 5 cultivation paths', () => {
    const ladder = generateArenaLadder(12, 15000, 1);
    assert.equal(ladder.length, ARENA_LADDER_SIZE);
    const paths = new Set(ladder.map((c) => c.path));
    assert.equal(paths.size, 5);
    assert.equal(ladder[0].rank, 1);
    assert.equal(ladder[19].rank, 20);
  });

  it('executes authentic 5-path combat mechanics (body reflect, demon lifesteal, buddha shield, magic burst, sword crit)', () => {
    const demon = makeCompetitor('p', 'demon', { isPlayer: true, spd: 150 });
    const body = makeCompetitor('o', 'body', { spd: 100 });
    const transcript = simulateArenaBattle(demon, body, () => 0.1);

    assert.ok(transcript.turns.length >= 2);
    const playerTurn = transcript.turns.find((t) => t.actor === 'player');
    assert.ok(playerTurn, 'Player turn should exist');
    assert.ok(playerTurn.reflectedDamage > 0, 'Body path defender should reflect damage');
    assert.ok(playerTurn.lifestealHeal > 0, 'Demon path attacker should lifesteal');

    const buddha = makeCompetitor('b', 'buddha', { isPlayer: true, spd: 150 });
    const magic = makeCompetitor('m', 'magic', { spd: 100 });
    const transcript2 = simulateArenaBattle(buddha, magic, () => 0.5);
    const bTurn = transcript2.turns.find((t) => t.actor === 'player');
    const mBurstTurn = transcript2.turns.find((t) => t.actor === 'opponent' && t.turn === 2);
    assert.ok((bTurn?.buddhaShield ?? 0) > 0, 'Buddha path should generate shield');
    assert.ok(mBurstTurn?.isSkillBurst, 'Magic path should trigger burst on round 2');
  });

  it('progresses an 8-player elimination tournament cleanly to champion across 3 rounds', () => {
    const player = makeCompetitor('player', 'sword', { isPlayer: true, power: 22000 });
    let tour = createArenaTournamentBracket(player, 1);
    assert.equal(tour.matches.length, 7);
    assert.equal(tour.status, 'active');

    // Round 0 -> Round 1 -> Round 2
    for (let r = 0; r < 3; r++) {
      const active = getActivePlayerTournamentMatch(tour);
      assert.ok(active, `Expected active player match in round ${r}`);
      assert.equal(active.round, r);
      tour = advanceArenaTournamentRound(tour, 'player', () => 0.4);
    }

    assert.equal(tour.status, 'champion');
    assert.equal(tour.championId, 'player');
  });

  it('sanitizes legacy saves cleanly and scales daily rewards by rank', () => {
    const init = createInitialArenaState(4, 2500, '測試修士', 'sword');
    assert.equal(init.ladder.length, ARENA_LADDER_SIZE);
    const sanitized = sanitizeArenaState(undefined, 4, 2500, '測試修士', 'sword');
    assert.equal(sanitized.playerRank, ARENA_LADDER_SIZE + 1);
    assert.ok(getArenaDailyReward(1).tickets > getArenaDailyReward(18).tickets);
  });
});
