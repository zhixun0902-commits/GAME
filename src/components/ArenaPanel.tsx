import React, { useState } from 'react';
import { Award, Crown, Gift, RefreshCw, Swords, Trophy } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import {
  ARENA_DAILY_FREE_CHALLENGES,
  ARENA_LADDER_SIZE,
  ARENA_TOURNAMENT_FIRST_TICKETS,
  ARENA_TOURNAMENT_TITLE,
  ARENA_TOURNAMENT_WIN_STONES,
  getActivePlayerTournamentMatch,
  getArenaDailyReward,
  getPathMetaInfo,
  sanitizeArenaState,
} from '../data/arena';
import { formatNum, getTodayKey } from '../systems/gameLogic';
import { ArenaBattleTranscript, ArenaCompetitor, ArenaTournamentMatch } from '../types/game';
import { ArenaBattleModal } from './ArenaBattleModal';
import { SealStamp } from './SealStamp';
import { TitleBadge } from './TitleBadge';

type ActiveBattleSession =
  | { kind: 'ladder'; opponentRank: number; transcript: ArenaBattleTranscript }
  | { kind: 'tournament'; transcript: ArenaBattleTranscript };

function renderMatchSlot(
  competitor: ArenaCompetitor | null,
  winnerId: string | null,
  isResolved: boolean
) {
  if (!competitor) {
    return (
      <div className="flex items-center justify-between rounded-[3px] border border-dashed border-[#726044]/30 bg-[#f6f1e4] px-2.5 py-1.5 text-[11px] text-[#8a867c]">
        <span>待晉級修士</span>
        <span>—</span>
      </div>
    );
  }
  const pathMeta = getPathMetaInfo(competitor.path);
  const isWinner = isResolved && winnerId === competitor.id;
  const isLost = isResolved && winnerId !== null && winnerId !== competitor.id;

  return (
    <div
      className={`flex items-center justify-between gap-2 rounded-[3px] border px-2.5 py-1.5 text-[11px] transition-colors ${
        competitor.isPlayer
          ? isWinner
            ? 'border-[#a67c33] bg-[#fdf1cf] font-semibold text-[#6b440e]'
            : 'border-[#2d6a62]/55 bg-[#e6f0ec] font-semibold text-[#1e4d47]'
          : isWinner
            ? 'border-[#a67c33]/60 bg-[#fbf3de] font-medium text-[#5c400e]'
            : isLost
              ? 'border-[#726044]/15 bg-[#ece6d8] text-[#8a867c] line-through'
              : 'border-[#726044]/25 bg-[#faf6ec] text-[#1f2421]'
      }`}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        <span
          className="shrink-0 rounded-[2px] px-1 py-0.5 text-[9px] font-semibold"
          style={{
            color: pathMeta.accentColor,
            backgroundColor: `${pathMeta.accentColor}18`,
          }}
        >
          {pathMeta.name}
        </span>
        <span className="truncate">{competitor.name}</span>
      </div>
      <span className="shrink-0 tabular-nums text-[10px] opacity-85">
        {formatNum(competitor.power)}
      </span>
    </div>
  );
}

export const ArenaPanel: React.FC = () => {
  const {
    state,
    stats,
    claimArenaDailyReward,
    refreshArenaLadder,
    startNewArenaTournament,
    launchArenaLadderMatch,
    commitArenaLadderMatch,
    launchArenaTournamentMatch,
    commitArenaTournamentMatch,
  } = useGame();

  const [mode, setMode] = useState<'ladder' | 'tournament'>('ladder');
  const [session, setSession] = useState<ActiveBattleSession | null>(null);

  const arena = sanitizeArenaState(
    state.arena,
    state.realmIndex,
    stats.combatPower,
    state.name,
    state.cultivationPath
  );

  const todayKey = getTodayKey();
  const dailyClaimed = arena.dailyRewardClaimedDate === todayKey;
  const remainingChallenges = Math.max(0, ARENA_DAILY_FREE_CHALLENGES - arena.dailyChallengesUsed);
  const dailyReward = getArenaDailyReward(arena.playerRank);

  const activeTournamentMatch = getActivePlayerTournamentMatch(arena.tournament);
  const roundMatches = (r: 0 | 1 | 2): ArenaTournamentMatch[] =>
    arena.tournament.matches.filter((m) => m.round === r);

  const handleLadderChallenge = (npc: ArenaCompetitor) => {
    const transcript = launchArenaLadderMatch(npc.id);
    if (!transcript) return;
    setSession({
      kind: 'ladder',
      opponentRank: npc.rank ?? ARENA_LADDER_SIZE,
      transcript,
    });
  };

  const handleTournamentFight = () => {
    const transcript = launchArenaTournamentMatch();
    if (!transcript) return;
    setSession({
      kind: 'tournament',
      transcript,
    });
  };

  const handleBattleConfirm = (won: boolean) => {
    if (!session) return;
    if (session.kind === 'ladder') {
      commitArenaLadderMatch(session.opponentRank, won);
    } else {
      commitArenaTournamentMatch(won);
    }
    setSession(null);
  };

  return (
    <div className="space-y-4">
      {/* Top Arena Banner & Mode Switch */}
      <section className="scroll-panel-gold rounded-[6px] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <SealStamp text="論道台" variant="solid" size="sm" />
              <h2 className="font-calligraphy text-3xl text-[#4f2d0b]">萬仙論道台</h2>
              <TitleBadge title={ARENA_TOURNAMENT_TITLE} size="xs" />
            </div>
            <p className="mt-1 text-xs text-[#6e5628]">
              五大流派（劍爆、體反、法破、魔吸、佛盾）實戰交鋒！登頂排位賽每日領靈石與尋仙令，奪下八強論道大會魁首即贈絕世稱號。
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs">
            <div className="rounded-[4px] border border-[#a67c33]/40 bg-[#faf5e6] px-3 py-1.5 tabular-nums">
              <span className="text-[#6e5628]">登仙席位：</span>
              <strong className="text-[#8f291e]">
                {arena.playerRank <= ARENA_LADDER_SIZE ? `第 ${arena.playerRank} 名` : '榜外散修'}
              </strong>
            </div>
            <div className="rounded-[4px] border border-[#2d6a62]/35 bg-[#eef5f1] px-3 py-1.5 tabular-nums">
              <span className="text-[#2d6a62]">總勝場：</span>
              <strong className="text-[#1e4d47]">{arena.winsTotal}</strong>
            </div>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#a67c33]/25 pt-3">
          <button
            type="button"
            onClick={() => setMode('ladder')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] border px-4 text-xs font-semibold transition-colors ${
              mode === 'ladder'
                ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea]'
                : 'border-[#726044]/30 bg-[#faf5e6] text-[#525954] hover:text-[#1f2421]'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>登仙榜（排位賽）</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('tournament')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] border px-4 text-xs font-semibold transition-colors ${
              mode === 'tournament'
                ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea]'
                : 'border-[#726044]/30 bg-[#faf5e6] text-[#525954] hover:text-[#1f2421]'
            }`}
          >
            <Crown className="h-3.5 w-3.5" />
            <span>論道大會（8 強淘汰賽）</span>
          </button>
        </div>
      </section>

      {/* Mode 1: Ladder Ranked Mode */}
      {mode === 'ladder' && (
        <div className="space-y-4">
          {/* Player Rank & Daily Claim Bar */}
          <div className="scroll-panel flex flex-col gap-3 rounded-[6px] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#1f2421]">
                  今日免費論道次數：<strong className="tabular-nums text-[#8f291e]">{remainingChallenges} / {ARENA_DAILY_FREE_CHALLENGES}</strong>
                </span>
                <span className="rounded-[3px] border border-[#a67c33]/35 bg-[#fbf2dd] px-2 py-0.5 text-[11px] text-[#6d4e15]">
                  當前可領：{dailyReward.label}（靈石 {formatNum(dailyReward.stones)} + 尋仙令 ×{dailyReward.tickets}）
                </span>
              </div>
              <p className="text-[11px] text-[#525954]">
                擊敗高排名修士即可直接取而代之；每次對決皆可獲得靈石參戰獎勵。
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={refreshArenaLadder}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-[4px] border border-[#726044]/35 bg-[#faf5e6] px-3 text-xs font-medium text-[#3e4641] hover:bg-[#ebe2cf]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>重整榜單</span>
              </button>
              <button
                type="button"
                disabled={dailyClaimed}
                onClick={claimArenaDailyReward}
                className={`inline-flex min-h-[38px] items-center gap-1 rounded-[4px] border px-4 text-xs font-semibold ${
                  dailyClaimed
                    ? 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                    : 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2e23]'
                }`}
              >
                <Gift className="h-3.5 w-3.5" />
                <span>{dailyClaimed ? '今日已領賞' : '領取每日獎勵'}</span>
              </button>
            </div>
          </div>

          {/* 20-Rank Ladder Grid */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {arena.ladder.map((npc) => {
              const pMeta = getPathMetaInfo(npc.path);
              const isPlayerSeat = npc.rank === arena.playerRank;
              const rankNum = npc.rank ?? 20;
              return (
                <div
                  key={npc.id}
                  className={`flex flex-col justify-between rounded-[6px] border p-3.5 ${
                    isPlayerSeat
                      ? 'border-[#2d6a62] bg-[#edf6f2]'
                      : rankNum <= 3
                        ? 'scroll-panel-gold'
                        : 'scroll-panel'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`rounded-[3px] px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                          rankNum <= 3
                            ? 'bg-[#b83a2d] text-[#faf5ea]'
                            : 'bg-[#ebe2cf] text-[#5c400e]'
                        }`}
                      >
                        第 {rankNum} 席
                      </span>
                      <span
                        className="rounded-[2px] border px-1.5 py-0.5 text-[10px] font-medium"
                        style={{
                          color: pMeta.accentColor,
                          borderColor: `${pMeta.accentColor}55`,
                          backgroundColor: `${pMeta.accentColor}14`,
                        }}
                      >
                        {pMeta.name}
                      </span>
                    </div>

                    <div className="mt-2 font-calligraphy text-xl text-[#1f2421]">{npc.name}</div>
                    <div className="text-[11px] text-[#6e5628]">
                      {npc.daoTitle} · {npc.realmName}
                    </div>
                    <div className="mt-1.5 text-xs font-semibold tabular-nums text-[#2d6a62]">
                      戰力：{formatNum(npc.power)}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={remainingChallenges <= 0 || isPlayerSeat}
                    onClick={() => handleLadderChallenge(npc)}
                    className={`mt-3 inline-flex min-h-[38px] w-full items-center justify-center gap-1 rounded-[4px] border text-xs font-semibold transition-colors ${
                      isPlayerSeat
                        ? 'cursor-default border-[#2d6a62]/45 bg-[#d9ebe3] text-[#1e4d47]'
                        : remainingChallenges <= 0
                          ? 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                          : 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2e23]'
                    }`}
                  >
                    <Swords className="h-3.5 w-3.5" />
                    <span>{isPlayerSeat ? '閣下當前席位' : '切磋奪席'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode 2: 8-Player Single Elimination Tournament Bracket */}
      {mode === 'tournament' && (
        <div className="space-y-4">
          <div className="scroll-panel flex flex-col gap-3 rounded-[6px] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Award className="h-4 w-4 text-[#a67c33]" />
                <span className="font-calligraphy text-2xl text-[#1f2421]">
                  第 {arena.tournament.season} 屆萬仙論道大會
                </span>
                <span
                  className={`rounded-[3px] px-2 py-0.5 text-[11px] font-semibold ${
                    arena.tournament.status === 'champion'
                      ? 'bg-[#b83a2d] text-[#faf5ea]'
                      : arena.tournament.status === 'eliminated'
                        ? 'bg-[#e6decb] text-[#6d6a62]'
                        : 'bg-[#e6f0ec] text-[#1e4d47]'
                  }`}
                >
                  {arena.tournament.status === 'champion'
                    ? '閣下榮登魁首！'
                    : arena.tournament.status === 'eliminated'
                      ? '本屆已止步'
                      : '激戰進行中'}
                </span>
              </div>
              <p className="text-xs text-[#525954]">
                連勝八強、四強、決賽三輪即可奪冠！魁首大賞：稱號《{ARENA_TOURNAMENT_TITLE}》、尋仙令 ×{ARENA_TOURNAMENT_FIRST_TICKETS}、靈石 {formatNum(ARENA_TOURNAMENT_WIN_STONES)}。
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              {arena.tournament.status === 'active' && activeTournamentMatch ? (
                <button
                  type="button"
                  onClick={handleTournamentFight}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-5 text-xs font-semibold text-[#faf5ea] shadow-sm hover:bg-[#9c2e23]"
                >
                  <Swords className="h-4 w-4" />
                  <span>
                    出戰{activeTournamentMatch.round === 0 ? '八強戰' : activeTournamentMatch.round === 1 ? '四強戰' : '巔峰決賽'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startNewArenaTournament}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[4px] border border-[#2d6a62] bg-[#2d6a62] px-5 text-xs font-semibold text-[#faf5ea] hover:bg-[#21514b]"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>開啟新一屆大會</span>
                </button>
              )}
            </div>
          </div>

          {/* Visual 3-Round Elimination Bracket Tree */}
          <div className="scroll-panel overflow-x-auto rounded-[6px] p-4">
            <div className="grid min-w-[680px] grid-cols-3 gap-5">
              {/* Round 0: Quarterfinals */}
              <div className="space-y-3">
                <div className="border-b border-[#726044]/20 pb-1.5 text-center font-calligraphy text-xl text-[#5c400e]">
                  八強爭鋒
                </div>
                <div className="space-y-3">
                  {roundMatches(0).map((m, idx) => (
                    <div
                      key={m.id}
                      className={`space-y-1.5 rounded-[5px] border p-2.5 ${
                        activeTournamentMatch?.id === m.id
                          ? 'border-[#b83a2d] bg-[#fdf1e2]'
                          : 'border-[#726044]/20 bg-[#f8f3e6]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-[#7b6c52]">
                        <span>第 {idx + 1} 組</span>
                        {activeTournamentMatch?.id === m.id && (
                          <span className="font-semibold text-[#b83a2d]">待出戰</span>
                        )}
                      </div>
                      {renderMatchSlot(m.competitorA, m.winnerId, m.winnerId !== null)}
                      {renderMatchSlot(m.competitorB, m.winnerId, m.winnerId !== null)}
                    </div>
                  ))}
                </div>
              </div>

              {/* Round 1: Semifinals */}
              <div className="flex flex-col justify-between">
                <div className="border-b border-[#726044]/20 pb-1.5 text-center font-calligraphy text-xl text-[#5c400e]">
                  四強演武
                </div>
                <div className="my-auto space-y-10">
                  {roundMatches(1).map((m, idx) => (
                    <div
                      key={m.id}
                      className={`space-y-1.5 rounded-[5px] border p-3 ${
                        activeTournamentMatch?.id === m.id
                          ? 'border-[#b83a2d] bg-[#fdf1e2]'
                          : 'border-[#726044]/20 bg-[#f8f3e6]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-[#7b6c52]">
                        <span>半決賽 {idx + 1}</span>
                        {activeTournamentMatch?.id === m.id && (
                          <span className="font-semibold text-[#b83a2d]">待出戰</span>
                        )}
                      </div>
                      {renderMatchSlot(m.competitorA, m.winnerId, m.winnerId !== null)}
                      {renderMatchSlot(m.competitorB, m.winnerId, m.winnerId !== null)}
                    </div>
                  ))}
                </div>
                <div />
              </div>

              {/* Round 2: Grand Final + Champion */}
              <div className="flex flex-col justify-between">
                <div className="border-b border-[#726044]/20 pb-1.5 text-center font-calligraphy text-xl text-[#8f291e]">
                  決戰魁首
                </div>
                <div className="my-auto space-y-4">
                  {roundMatches(2).map((m) => {
                    const champ =
                      m.winnerId && m.competitorA?.id === m.winnerId
                        ? m.competitorA
                        : m.winnerId && m.competitorB?.id === m.winnerId
                          ? m.competitorB
                          : null;
                    return (
                      <div key={m.id} className="space-y-4">
                        <div
                          className={`space-y-2 rounded-[6px] border p-3.5 ${
                            activeTournamentMatch?.id === m.id
                              ? 'border-[#b83a2d] bg-[#fdf1e2]'
                              : 'border-[#a67c33]/40 bg-[#faf5e6]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] text-[#7b6c52]">
                            <span>總決賽</span>
                            {activeTournamentMatch?.id === m.id && (
                              <span className="font-semibold text-[#b83a2d]">待出戰</span>
                            )}
                          </div>
                          {renderMatchSlot(m.competitorA, m.winnerId, m.winnerId !== null)}
                          {renderMatchSlot(m.competitorB, m.winnerId, m.winnerId !== null)}
                        </div>

                        <div className="scroll-panel-gold rounded-[6px] p-3.5 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#8f291e]">
                            <Crown className="h-4 w-4 text-[#a67c33]" />
                            <span>本屆萬仙魁首</span>
                          </div>
                          {champ ? (
                            <div className="mt-1.5">
                              <div className="font-calligraphy text-2xl text-[#5c400e]">{champ.name}</div>
                              <div className="text-[11px] text-[#6e5628]">
                                {getPathMetaInfo(champ.path).name} · 戰力 {formatNum(champ.power)}
                              </div>
                            </div>
                          ) : (
                            <div className="mt-1.5 text-xs text-[#7b6c52]">虛位以待，勝者加冕</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fast-Paced Auto Turn-Based Battle Modal */}
      {session && (
        <ArenaBattleModal
          transcript={session.transcript}
          modeLabel={
            session.kind === 'ladder'
              ? `登仙榜爭鋒・挑戰第 ${session.opponentRank} 席`
              : `第 ${arena.tournament.season} 屆論道大會`
          }
          onConfirmResult={handleBattleConfirm}
        />
      )}
    </div>
  );
};
