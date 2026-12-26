import {
  ArenaBattleTranscript,
  ArenaCompetitor,
  ArenaState,
  ArenaTournamentMatch,
  ArenaTournamentState,
  ArenaTurnEvent,
  CultivationPathId,
  DerivedStats,
  GameState,
} from '../types/game';
import { getRealmDisplayName, PATH_BY_ID } from './paths';
import { MAX_REALM_INDEX, REALM_STAGES } from './realms';

export const ARENA_DAILY_FREE_CHALLENGES = 5;
export const ARENA_LADDER_SIZE = 20;
export const ARENA_TOURNAMENT_TITLE = '萬仙論道魁首';
export const ARENA_TOURNAMENT_FIRST_TICKETS = 15;
export const ARENA_TOURNAMENT_REPEAT_TICKETS = 10;
export const ARENA_TOURNAMENT_WIN_STONES = 28000;

const ALL_PATHS: CultivationPathId[] = ['sword', 'body', 'magic', 'demon', 'buddha'];

const PATH_SURNAME_POOL: Record<CultivationPathId, { names: string[]; titles: string[] }> = {
  sword: {
    names: ['劍孤雲', '謝青蓮', '凌寒霜', '白無塵', '許問劍', '顧長風'],
    titles: ['青蓮劍子', '太白劍尊', '斷水劍客', '御風劍仙'],
  },
  body: {
    names: ['石破天', '蠻山君', '韓金骨', '岳鎮海', '雷開山', '鐵蒼狼'],
    titles: ['荒古戰體', '搬山力士', '金身武聖', '鎮嶽尊者'],
  },
  magic: {
    names: ['清虛子', '司徒星', '沈微塵', '蘇衍法', '周玄機', '慕容霽'],
    titles: ['太虛真人', '星羅法尊', '九霄天師', '萬法歸一'],
  },
  demon: {
    names: ['夜幽冥', '血無涯', '姬煞月', '陸玄煞', '墨千劫', '陰九幽'],
    titles: ['九幽魔君', '噬魂魔子', '永夜煞尊', '血海羅剎'],
  },
  buddha: {
    names: ['玄奘行', '悟淨禪', '慧明尊', '法海沙', '覺空大師', '蓮生佛子'],
    titles: ['須彌苦行僧', '菩提羅漢', '金剛世尊', '無垢佛子'],
  },
};

export function getArenaDailyReward(rank: number): { stones: number; tickets: number; label: string } {
  if (rank <= 1) return { stones: 38000, tickets: 12, label: '榜首至尊賞' };
  if (rank <= 3) return { stones: 24000, tickets: 8, label: '前三甲榮耀賞' };
  if (rank <= 10) return { stones: 15000, tickets: 5, label: '十強天驕賞' };
  if (rank <= ARENA_LADDER_SIZE) return { stones: 9000, tickets: 3, label: '登仙榜參與賞' };
  return { stones: 5000, tickets: 2, label: '論道勉勵賞' };
}

export function buildPlayerArenaCompetitor(
  state: GameState,
  stats: DerivedStats,
  rank?: number
): ArenaCompetitor {
  const path: CultivationPathId = state.cultivationPath ?? 'magic';
  const stage = REALM_STAGES[Math.min(state.realmIndex, MAX_REALM_INDEX)];
  const realmName = getRealmDisplayName(stage.majorName, stage.fullName, state.cultivationPath);
  return {
    id: 'player',
    name: state.name,
    daoTitle: state.activeTitle || '問道修士',
    path,
    realmIndex: state.realmIndex,
    realmName,
    maxHp: Math.max(200, stats.maxHp),
    atk: Math.max(20, stats.atk),
    def: Math.max(10, stats.def),
    spd: Math.max(10, stats.spd),
    crit: stats.crit,
    critDmg: stats.critDmg,
    power: stats.combatPower,
    rank,
    isPlayer: true,
  };
}

function makeCompetitorForPath(
  id: string,
  idx: number,
  path: CultivationPathId,
  baseRealm: number,
  basePower: number,
  powerFactor: number,
  rank?: number
): ArenaCompetitor {
  const pool = PATH_SURNAME_POOL[path];
  const name = pool.names[idx % pool.names.length];
  const daoTitle = pool.titles[(idx + Math.floor(baseRealm / 4)) % pool.titles.length];
  const realmOffset = rank !== undefined ? Math.max(-2, Math.min(4, Math.round((12 - rank) / 4))) : 0;
  const realmIndex = Math.max(0, Math.min(MAX_REALM_INDEX, baseRealm + realmOffset));
  const stage = REALM_STAGES[realmIndex];
  const realmName = getRealmDisplayName(stage.majorName, stage.fullName, path);

  const safePower = Math.max(800, basePower * powerFactor);
  // Distribute stats cleanly according to the 5 path identities
  const hpBias = path === 'body' ? 1.32 : path === 'buddha' ? 1.22 : path === 'sword' ? 0.86 : 1.0;
  const atkBias = path === 'sword' ? 1.28 : path === 'demon' ? 1.22 : path === 'magic' ? 1.12 : 0.88;
  const defBias = path === 'buddha' ? 1.34 : path === 'body' ? 1.28 : path === 'sword' ? 0.82 : 0.96;

  const maxHp = Math.round(safePower * 1.35 * hpBias);
  const atk = Math.round(safePower * 0.145 * atkBias);
  const def = Math.round(safePower * 0.088 * defBias);
  const spd = Math.round(stage.baseStats.spd * (path === 'sword' ? 1.14 : 1.0));
  const crit = path === 'sword' ? 0.24 : path === 'demon' ? 0.16 : path === 'magic' ? 0.12 : 0.08;
  const critDmg = path === 'sword' ? 1.95 : path === 'demon' ? 1.82 : 1.65;
  const power = Math.round(maxHp * 0.2 + atk * 2.8 + def * 1.9 + spd * 1.4 + crit * 400);

  return {
    id,
    name,
    daoTitle,
    path,
    realmIndex,
    realmName,
    maxHp,
    atk,
    def,
    spd,
    crit,
    critDmg,
    power,
    rank,
  };
}

export function generateArenaLadder(
  playerRealmIndex: number,
  playerPower: number,
  seedOffset = 0
): ArenaCompetitor[] {
  const list: ArenaCompetitor[] = [];
  for (let r = 1; r <= ARENA_LADDER_SIZE; r++) {
    const path = ALL_PATHS[(r + seedOffset) % ALL_PATHS.length];
    // Rank 20 is slightly below/near player (~0.72x), Rank 1 is ~1.35x player power
    const factor = 0.7 + ((ARENA_LADDER_SIZE - r) / (ARENA_LADDER_SIZE - 1)) * 0.66;
    list.push(
      makeCompetitorForPath(
        `arena_npc_${r}_${seedOffset}`,
        r + seedOffset,
        path,
        playerRealmIndex,
        playerPower,
        factor,
        r
      )
    );
  }
  return list;
}

export function createArenaTournamentBracket(
  player: ArenaCompetitor,
  season = 1
): ArenaTournamentState {
  const participants: ArenaCompetitor[] = [{ ...player, id: 'player', isPlayer: true }];
  const factors = [0.76, 0.84, 0.91, 0.96, 1.02, 1.08, 1.16];
  for (let i = 0; i < 7; i++) {
    const path = ALL_PATHS[(i + season) % ALL_PATHS.length];
    participants.push(
      makeCompetitorForPath(
        `tour_npc_${season}_${i}`,
        i + season * 3,
        path,
        player.realmIndex,
        player.power,
        factors[i]
      )
    );
  }

  // Pairings: Q0 (Player vs #1), Q1 (#2 vs #3), Q2 (#4 vs #5), Q3 (#6 vs #7)
  const matches: ArenaTournamentMatch[] = [
    { id: 'r0_m0', round: 0, slotIndex: 0, competitorA: participants[0], competitorB: participants[1], winnerId: null },
    { id: 'r0_m1', round: 0, slotIndex: 1, competitorA: participants[2], competitorB: participants[3], winnerId: null },
    { id: 'r0_m2', round: 0, slotIndex: 2, competitorA: participants[4], competitorB: participants[5], winnerId: null },
    { id: 'r0_m3', round: 0, slotIndex: 3, competitorA: participants[6], competitorB: participants[7], winnerId: null },
    { id: 'r1_m0', round: 1, slotIndex: 0, competitorA: null, competitorB: null, winnerId: null },
    { id: 'r1_m1', round: 1, slotIndex: 1, competitorA: null, competitorB: null, winnerId: null },
    { id: 'r2_m0', round: 2, slotIndex: 0, competitorA: null, competitorB: null, winnerId: null },
  ];

  return {
    season,
    matches,
    status: 'active',
    championId: null,
  };
}

function getPathSkillName(path: CultivationPathId, burst: boolean): string {
  if (path === 'sword') return burst ? '青蓮斬天劍訣' : '流雲御劍';
  if (path === 'body') return burst ? '荒古鎮嶽崩拳' : '金骨重擊';
  if (path === 'magic') return burst ? '太虛九霄天雷破' : '五行靈彈';
  if (path === 'demon') return burst ? '九幽噬魂血斬' : '幽冥魔爪';
  return burst ? '須彌大悲金剛印' : '菩提禪掌';
}

export function simulateArenaBattle(
  player: ArenaCompetitor,
  opponent: ArenaCompetitor,
  rng: () => number = Math.random
): ArenaBattleTranscript {
  let pHp = player.maxHp;
  let oHp = opponent.maxHp;
  let pShield = player.path === 'buddha' ? Math.round(player.maxHp * 0.08) : 0;
  let oShield = opponent.path === 'buddha' ? Math.round(opponent.maxHp * 0.08) : 0;
  const turns: ArenaTurnEvent[] = [];

  const playerFirst = player.spd >= opponent.spd;
  const maxRounds = 30;

  const executeStrike = (
    turnNum: number,
    actorSide: 'player' | 'opponent',
    attacker: ArenaCompetitor,
    defender: ArenaCompetitor,
    isBurstTurn: boolean
  ) => {
    const isMagicBurst = attacker.path === 'magic' && isBurstTurn;
    const rawMult = isMagicBurst ? 1.65 : isBurstTurn ? 1.24 : 1.0;

    // Sword path: elevated crit chance + crit dmg
    const effCrit = Math.min(
      0.85,
      attacker.crit + (attacker.path === 'sword' ? 0.14 : 0)
    );
    const effCritDmg = attacker.critDmg + (attacker.path === 'sword' ? 0.35 : 0);
    const isCrit = rng() < effCrit;

    // Magic burst pierces 35% defense
    const effDef = isMagicBurst ? defender.def * 0.65 : defender.def;
    const mitigation = Math.max(0.22, 100 / (100 + effDef * 0.52));
    const variance = 0.92 + rng() * 0.16;
    let dmg = Math.max(
      Math.round(attacker.atk * 0.25),
      Math.round(attacker.atk * rawMult * mitigation * variance * (isCrit ? effCritDmg : 1))
    );

    // Body path: 18% damage reduction + 22% damage reflection
    let reflectedDamage = 0;
    if (defender.path === 'body') {
      dmg = Math.max(1, Math.round(dmg * 0.82));
      reflectedDamage = Math.max(1, Math.round(dmg * 0.22));
    }

    // Apply damage through defender shield first
    let remainingDmg = dmg;
    if (actorSide === 'player') {
      if (oShield > 0) {
        const absorbed = Math.min(oShield, remainingDmg);
        oShield -= absorbed;
        remainingDmg -= absorbed;
      }
      oHp = Math.max(0, oHp - remainingDmg);
    } else {
      if (pShield > 0) {
        const absorbed = Math.min(pShield, remainingDmg);
        pShield -= absorbed;
        remainingDmg -= absorbed;
      }
      pHp = Math.max(0, pHp - remainingDmg);
    }

    // Reflect damage back to attacker (cannot reduce below 0 unless lethal)
    if (reflectedDamage > 0) {
      if (actorSide === 'player') {
        pHp = Math.max(0, pHp - reflectedDamage);
      } else {
        oHp = Math.max(0, oHp - reflectedDamage);
      }
    }

    // Demon path: 22% lifesteal
    let lifestealHeal = 0;
    if (attacker.path === 'demon' && dmg > 0) {
      lifestealHeal = Math.max(1, Math.round(dmg * 0.22));
      if (actorSide === 'player' && pHp > 0) {
        pHp = Math.min(player.maxHp, pHp + lifestealHeal);
      } else if (actorSide === 'opponent' && oHp > 0) {
        oHp = Math.min(opponent.maxHp, oHp + lifestealHeal);
      }
    }

    // Buddha path: self-sustain shield (8% maxHp) + heal (6% maxHp) on actor's turn
    let buddhaHeal = 0;
    let buddhaShield = 0;
    if (attacker.path === 'buddha') {
      buddhaHeal = Math.max(1, Math.round(attacker.maxHp * 0.06));
      buddhaShield = Math.max(1, Math.round(attacker.maxHp * 0.08));
      if (actorSide === 'player' && pHp > 0) {
        pHp = Math.min(player.maxHp, pHp + buddhaHeal);
        pShield = Math.min(Math.round(player.maxHp * 0.35), pShield + buddhaShield);
      } else if (actorSide === 'opponent' && oHp > 0) {
        oHp = Math.min(opponent.maxHp, oHp + buddhaHeal);
        oShield = Math.min(Math.round(opponent.maxHp * 0.35), oShield + buddhaShield);
      }
    }

    const actionName = getPathSkillName(attacker.path, isBurstTurn);
    const parts: string[] = [
      `【${attacker.name}】施展「${actionName}」，造成 ${dmg.toLocaleString()} ${isCrit ? '暴擊' : ''}傷害`,
    ];
    let highlightTag: string | undefined;
    if (isCrit && attacker.path === 'sword') highlightTag = '劍意暴擊';
    if (isMagicBurst) {
      parts.push('（法修靈爆貫穿）');
      highlightTag = '玄法爆發';
    }
    if (reflectedDamage > 0) {
      parts.push(`；${defender.name}體修霸體反震 ${reflectedDamage.toLocaleString()} 傷`);
      highlightTag = highlightTag ?? '金骨反傷';
    }
    if (lifestealHeal > 0) {
      parts.push(`，九幽噬血回復 ${lifestealHeal.toLocaleString()}`);
      highlightTag = highlightTag ?? '魔道吸血';
    }
    if (buddhaHeal > 0) {
      parts.push(`，佛光回血 ${buddhaHeal.toLocaleString()} 並凝金剛盾 ${buddhaShield.toLocaleString()}`);
      highlightTag = highlightTag ?? '佛光護盾';
    }

    turns.push({
      turn: turnNum,
      actor: actorSide,
      actorName: attacker.name,
      actionName,
      damage: dmg,
      isCrit,
      isSkillBurst: isMagicBurst,
      reflectedDamage,
      lifestealHeal,
      buddhaHeal,
      buddhaShield,
      playerHpAfter: pHp,
      playerShieldAfter: pShield,
      opponentHpAfter: oHp,
      opponentShieldAfter: oShield,
      logText: parts.join(''),
      highlightTag,
    });
  };

  for (let round = 1; round <= maxRounds; round++) {
    const isBurst = round % 2 === 0;
    if (playerFirst) {
      executeStrike(round, 'player', player, opponent, isBurst);
      if (oHp <= 0 || pHp <= 0) break;
      executeStrike(round, 'opponent', opponent, player, isBurst);
      if (pHp <= 0 || oHp <= 0) break;
    } else {
      executeStrike(round, 'opponent', opponent, player, isBurst);
      if (pHp <= 0 || oHp <= 0) break;
      executeStrike(round, 'player', player, opponent, isBurst);
      if (oHp <= 0 || pHp <= 0) break;
    }
  }

  const playerPct = pHp / Math.max(1, player.maxHp);
  const oppPct = oHp / Math.max(1, opponent.maxHp);
  const winner: 'player' | 'opponent' =
    oHp <= 0 ? 'player' : pHp <= 0 ? 'opponent' : playerPct >= oppPct ? 'player' : 'opponent';

  return {
    player,
    opponent,
    turns,
    winner,
    totalTurns: Math.max(1, turns.length > 0 ? turns[turns.length - 1].turn : 1),
  };
}

export function getActivePlayerTournamentMatch(
  tournament: ArenaTournamentState
): ArenaTournamentMatch | null {
  if (tournament.status !== 'active') return null;
  for (const m of tournament.matches) {
    if (
      !m.winnerId &&
      m.competitorA &&
      m.competitorB &&
      (m.competitorA.id === 'player' || m.competitorB.id === 'player')
    ) {
      return m;
    }
  }
  return null;
}

export function advanceArenaTournamentRound(
  tournament: ArenaTournamentState,
  playerMatchWinner: 'player' | 'opponent',
  rng: () => number = Math.random
): ArenaTournamentState {
  const playerMatch = getActivePlayerTournamentMatch(tournament);
  if (!playerMatch) return tournament;

  const currentRound = playerMatch.round;
  const matches = tournament.matches.map((m) => ({ ...m }));

  // Resolve all unresolved matches in currentRound
  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    if (m.round !== currentRound || m.winnerId || !m.competitorA || !m.competitorB) continue;

    let winner: ArenaCompetitor;
    if (m.id === playerMatch.id) {
      const playerIsA = m.competitorA.id === 'player';
      winner =
        playerMatchWinner === 'player'
          ? playerIsA
            ? m.competitorA
            : m.competitorB
          : playerIsA
            ? m.competitorB
            : m.competitorA;
    } else {
      const sim = simulateArenaBattle(m.competitorA, m.competitorB, rng);
      winner = sim.winner === 'player' ? m.competitorA : m.competitorB;
    }
    matches[i].winnerId = winner.id;

    // Feed into next round if round < 2
    if (currentRound < 2) {
      const nextRound = (currentRound + 1) as 1 | 2;
      const nextSlot = Math.floor(m.slotIndex / 2);
      const isSlotA = m.slotIndex % 2 === 0;
      const targetIdx = matches.findIndex(
        (nm) => nm.round === nextRound && nm.slotIndex === nextSlot
      );
      if (targetIdx >= 0) {
        if (isSlotA) matches[targetIdx].competitorA = winner;
        else matches[targetIdx].competitorB = winner;
      }
    }
  }

  // If final resolved, mark champion; if player lost earlier, simulate remaining rounds or mark eliminated
  if (playerMatchWinner === 'opponent') {
    // Auto-resolve remaining matches so the bracket visually shows a full champion
    for (let r = currentRound + 1; r <= 2; r++) {
      for (let i = 0; i < matches.length; i++) {
        const m = matches[i];
        if (m.round !== r || m.winnerId || !m.competitorA || !m.competitorB) continue;
        const sim = simulateArenaBattle(m.competitorA, m.competitorB, rng);
        const winner = sim.winner === 'player' ? m.competitorA : m.competitorB;
        matches[i].winnerId = winner.id;
        if (r < 2) {
          const nextRound = (r + 1) as 1 | 2;
          const nextSlot = Math.floor(m.slotIndex / 2);
          const isSlotA = m.slotIndex % 2 === 0;
          const targetIdx = matches.findIndex(
            (nm) => nm.round === nextRound && nm.slotIndex === nextSlot
          );
          if (targetIdx >= 0) {
            if (isSlotA) matches[targetIdx].competitorA = winner;
            else matches[targetIdx].competitorB = winner;
          }
        }
      }
    }
    const finalMatch = matches.find((m) => m.round === 2);
    return {
      ...tournament,
      matches,
      status: 'eliminated',
      championId: finalMatch?.winnerId ?? null,
    };
  }

  if (currentRound === 2) {
    return {
      ...tournament,
      matches,
      status: 'champion',
      championId: 'player',
    };
  }

  return {
    ...tournament,
    matches,
    status: 'active',
  };
}

export function createInitialArenaState(
  playerRealmIndex = 0,
  playerPower = 1200,
  playerName = '青嵐散修',
  playerPath: CultivationPathId | null = null
): ArenaState {
  const stage = REALM_STAGES[Math.min(playerRealmIndex, MAX_REALM_INDEX)];
  const playerDummy: ArenaCompetitor = {
    id: 'player',
    name: playerName,
    daoTitle: '問道修士',
    path: playerPath ?? 'magic',
    realmIndex: playerRealmIndex,
    realmName: getRealmDisplayName(stage.majorName, stage.fullName, playerPath),
    maxHp: Math.max(800, Math.round(playerPower * 1.3)),
    atk: Math.max(80, Math.round(playerPower * 0.14)),
    def: Math.max(50, Math.round(playerPower * 0.08)),
    spd: stage.baseStats.spd,
    crit: 0.1,
    critDmg: 1.65,
    power: Math.max(800, playerPower),
    isPlayer: true,
  };
  return {
    playerRank: ARENA_LADDER_SIZE + 1,
    dailyChallengesUsed: 0,
    dailyRewardClaimedDate: '',
    winsTotal: 0,
    ladder: generateArenaLadder(playerRealmIndex, playerPower, 1),
    ladderRealmSeed: playerRealmIndex,
    tournament: createArenaTournamentBracket(playerDummy, 1),
    tournamentTitlesClaimed: 0,
  };
}

export function sanitizeArenaState(
  raw: Partial<ArenaState> | null | undefined,
  playerRealmIndex = 0,
  playerPower = 1200,
  playerName = '青嵐散修',
  playerPath: CultivationPathId | null = null
): ArenaState {
  const base = createInitialArenaState(playerRealmIndex, playerPower, playerName, playerPath);
  if (!raw || typeof raw !== 'object') return base;
  return {
    playerRank:
      typeof raw.playerRank === 'number' && Number.isFinite(raw.playerRank)
        ? Math.max(1, Math.min(ARENA_LADDER_SIZE + 1, Math.round(raw.playerRank)))
        : base.playerRank,
    dailyChallengesUsed:
      typeof raw.dailyChallengesUsed === 'number' && Number.isFinite(raw.dailyChallengesUsed)
        ? Math.max(0, Math.round(raw.dailyChallengesUsed))
        : 0,
    dailyRewardClaimedDate:
      typeof raw.dailyRewardClaimedDate === 'string' ? raw.dailyRewardClaimedDate : '',
    winsTotal:
      typeof raw.winsTotal === 'number' && Number.isFinite(raw.winsTotal)
        ? Math.max(0, Math.round(raw.winsTotal))
        : 0,
    ladder: Array.isArray(raw.ladder) && raw.ladder.length === ARENA_LADDER_SIZE ? raw.ladder : base.ladder,
    ladderRealmSeed:
      typeof raw.ladderRealmSeed === 'number' ? raw.ladderRealmSeed : base.ladderRealmSeed,
    tournament:
      raw.tournament && Array.isArray(raw.tournament.matches) && raw.tournament.matches.length === 7
        ? raw.tournament
        : base.tournament,
    tournamentTitlesClaimed:
      typeof raw.tournamentTitlesClaimed === 'number' ? raw.tournamentTitlesClaimed : 0,
  };
}

export function getPathMetaInfo(path: CultivationPathId) {
  return PATH_BY_ID[path] ?? PATH_BY_ID.magic;
}
