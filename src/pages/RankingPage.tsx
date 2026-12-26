import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Award, Check, Compass, Crown, Flame, LocateFixed, Sparkles, Swords, Trophy, X } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import { GENERATED_RANKING_NPCS } from '../data/leaderboardNpcs';
import { getRealmDisplayName, npcStyleToPath, PATH_BY_ID } from '../data/paths';
import { RARITY_META } from '../data/rarities';
import { REALM_STAGES } from '../data/realms';
import {
  RANK_DAILY_FREE_CHALLENGES,
  RANK_EXTRA_CHALLENGE_COST_VOUCHERS,
  RANK_MILESTONES,
  RANK_WORSHIP_REWARD_STONES,
} from '../data/ranking';
import { getTitleStackedBonus, TITLE_CATEGORY_LABELS, TITLE_DEFS } from '../data/titles';
import { formatNum, getTodayKey } from '../systems/gameLogic';
import { RankingNpc, TabId, TitleCategory, TitleDef, TitleEventSubTab } from '../types/game';
import { SealStamp } from '../components/SealStamp';
import { TitleBadge } from '../components/TitleBadge';
import { CultivatorAvatar } from '../components/CultivatorAvatar';

type MainView = 'board' | 'titles';
type BoardType = 'power' | 'realm' | 'tower' | 'wealth';

interface BoardEntry {
  id: string;
  isPlayer: boolean;
  name: string;
  sect: string;
  style: string;
  realmIndex: number;
  power: number;
  towerFloor: number;
  recharged: number;
  title?: string;
  npc?: RankingNpc;
  rank: number;
}

const BOARD_TABS: {
  id: BoardType;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'power', label: '戰力榜', shortLabel: '戰力', icon: Swords },
  { id: 'realm', label: '境界榜', shortLabel: '境界', icon: Flame },
  { id: 'tower', label: '無盡妖塔榜', shortLabel: '妖塔', icon: Compass },
  { id: 'wealth', label: '仙緣富豪榜', shortLabel: '富豪', icon: Crown },
];

interface RankingPageProps {
  onNavigate?: (tab: TabId, eventTab?: TitleEventSubTab) => void;
}

const TITLE_CAT_ORDER: TitleCategory[] = ['event', 'ranking', 'realm', 'wealth'];

export const RankingPage: React.FC<RankingPageProps> = ({ onNavigate }) => {
  const {
    state,
    stats,
    challengeRankingNpc,
    buyExtraRankChallenge,
    worshipRankLeader,
    claimRankMilestone,
    equipTitle,
  } = useGame();

  const [view, setView] = useState<MainView>('board');
  const [board, setBoard] = useState<BoardType>('power');
  const [titleFilter, setTitleFilter] = useState<TitleCategory | 'all'>('all');
  const [selectedTitle, setSelectedTitle] = useState<TitleDef | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const playerRowRef = useRef<HTMLDivElement | null>(null);

  const playerEntryBase: Omit<BoardEntry, 'rank'> = useMemo(
    () => ({
      id: '__player__',
      isPlayer: true,
      name: state.name,
      sect: '凡塵散修',
      style: state.cultivationPath ? PATH_BY_ID[state.cultivationPath].name : '散修',
      realmIndex: state.realmIndex,
      power: stats.combatPower,
      towerFloor: Math.max(0, state.towerFloor - 1),
      recharged: state.totalRecharged,
      title: state.activeTitle || undefined,
    }),
    [state.name, state.cultivationPath, state.realmIndex, stats.combatPower, state.towerFloor, state.totalRecharged, state.activeTitle]
  );

  const rows: BoardEntry[] = useMemo(() => {
    const npcRows: Omit<BoardEntry, 'rank'>[] = GENERATED_RANKING_NPCS.map((npc) => ({
      id: npc.id,
      isPlayer: false,
      name: npc.name,
      sect: npc.sect,
      style: npc.style,
      realmIndex: npc.realmIndex,
      power: npc.power,
      towerFloor: npc.towerFloor,
      recharged: npc.recharged,
      title: npc.title,
      npc,
    }));

    if (board === 'power') {
      npcRows.sort((a, b) => b.power - a.power);
      const overridePos = state.rankOverridePosition ?? 101;
      const naturalIdx = npcRows.findIndex((n) => playerEntryBase.power > n.power);
      const naturalRank = naturalIdx === -1 ? npcRows.length + 1 : naturalIdx + 1;
      const finalRank = Math.min(overridePos, naturalRank);
      const merged = [...npcRows];
      merged.splice(Math.max(0, Math.min(merged.length, finalRank - 1)), 0, playerEntryBase);
      return merged.map((item, idx) => ({ ...item, rank: idx + 1 }));
    }

    const combined = [...npcRows, playerEntryBase];
    if (board === 'realm') {
      combined.sort((a, b) => b.realmIndex - a.realmIndex || b.power - a.power);
    } else if (board === 'tower') {
      combined.sort((a, b) => b.towerFloor - a.towerFloor || b.power - a.power);
    } else {
      combined.sort((a, b) => b.recharged - a.recharged || b.power - a.power);
    }
    return combined.map((item, idx) => ({ ...item, rank: idx + 1 }));
  }, [board, playerEntryBase, state.rankOverridePosition]);

  const playerRow = rows.find((r) => r.isPlayer);
  const worshipDone = state.rankWorshipDate === getTodayKey();
  const totalChallenges = RANK_DAILY_FREE_CHALLENGES + (state.rankExtraChallengesBought ?? 0);
  const remainingChallenges = Math.max(0, totalChallenges - (state.rankChallengesUsed ?? 0));
  const bestRank = state.rankBestPosition ?? 101;
  const stackedBonus = useMemo(() => getTitleStackedBonus(state.unlockedTitles), [state.unlockedTitles]);

  const handleLocateSelf = () => {
    const container = listRef.current;
    const target = playerRowRef.current;
    if (container && target) {
      const cRect = container.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const targetTop =
        container.scrollTop + (tRect.top - cRect.top) - container.clientHeight / 2 + tRect.height / 2;
      container.scrollTo({ top: Math.max(0, targetTop), behavior: 'auto' });
    }
  };

  const renderMetric = (entry: BoardEntry) => {
    if (board === 'power') {
      return (
        <div className="text-right">
          <div className="text-[10px] text-[#7b6c52]">戰力</div>
          <div className="font-semibold tabular-nums text-[#8f291e]">{formatNum(entry.power)}</div>
        </div>
      );
    }
    if (board === 'realm') {
      const stage = REALM_STAGES[Math.min(REALM_STAGES.length - 1, entry.realmIndex)];
      const entryPath = entry.isPlayer ? state.cultivationPath : npcStyleToPath(entry.style);
      return (
        <div className="text-right">
          <div className="text-[10px] text-[#7b6c52]">境界</div>
          <div className="font-calligraphy text-[15px] text-[#2d6a62]">
            {getRealmDisplayName(stage.majorName, stage.fullName, entryPath)}
          </div>
        </div>
      );
    }
    if (board === 'tower') {
      return (
        <div className="text-right">
          <div className="text-[10px] text-[#7b6c52]">通關</div>
          <div className="font-semibold tabular-nums text-[#1e4d47]">第 {entry.towerFloor} 層</div>
        </div>
      );
    }
    return (
      <div className="text-right">
        <div className="text-[10px] text-[#7b6c52]">累充</div>
        <div className="font-semibold tabular-nums text-[#7a5410]">{formatNum(entry.recharged)} 券</div>
      </div>
    );
  };

  const unlockedCount = useMemo(
    () => TITLE_DEFS.filter((t) => state.unlockedTitles.includes(t.name)).length,
    [state.unlockedTitles]
  );

  const visibleTitleGroups =
    titleFilter === 'all' ? TITLE_CAT_ORDER : [titleFilter];

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 pb-24 pt-3 sm:px-5 lg:pt-5">
      {/* Main sub-view switch */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-[4px] border border-[#726044]/25 bg-[#ebe2cf] p-1">
          <button
            type="button"
            onClick={() => setView('board')}
            className={`flex min-h-[38px] items-center gap-1.5 rounded-[3px] px-3.5 py-1.5 text-xs font-medium transition-colors ${
              view === 'board' ? 'bg-[#faf5ea] text-[#8f291e] shadow-sm' : 'text-[#525954] hover:text-[#1f2421]'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>百人仙界排行榜</span>
          </button>
          <button
            type="button"
            onClick={() => setView('titles')}
            className={`flex min-h-[38px] items-center gap-1.5 rounded-[3px] px-3.5 py-1.5 text-xs font-medium transition-colors ${
              view === 'titles' ? 'bg-[#faf5ea] text-[#8f291e] shadow-sm' : 'text-[#525954] hover:text-[#1f2421]'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            <span>稱號閣（{unlockedCount}/{TITLE_DEFS.length}）</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#525954]">
          <span className="rounded-[3px] border border-[#a67c33]/35 bg-[#fbf2dd] px-2.5 py-1 tabular-nums text-[#6d4e15]">
            奪榜令：<strong className="font-semibold text-[#8f291e]">{state.resources.rankTokens ?? 0}</strong>
          </span>
        </div>
      </div>

      {view === 'board' ? (
        <div className="space-y-4">
          {/* Player Rank Summary & Daily Interactions */}
          <section className="scroll-panel-gold rounded-[6px] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="shrink-0 overflow-hidden rounded-[6px] border border-[#a67c33]/40 bg-[#faf5ea] p-0.5 shadow-sm">
                  <CultivatorAvatar
                    pose="portrait"
                    size="sm"
                    equippedCostumes={state.equippedCostumes}
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <SealStamp text="仙榜" variant="gold" size="sm" />
                    <h2 className="font-calligraphy text-2xl text-[#5c400e]">
                      本尊當前第 <span className="tabular-nums text-[#b83a2d]">{playerRow?.rank ?? 101}</span> 名
                    </h2>
                    {state.activeTitle && <TitleBadge title={state.activeTitle} size="xs" />}
                  </div>
                  <p className="text-xs text-[#6e5628]">
                    戰力榜歷史最佳：{bestRank <= 100 ? `第 ${bestRank} 名` : '百強之外'} · 挑戰剩餘{' '}
                    <strong className="tabular-nums text-[#8f291e]">
                      {remainingChallenges}/{totalChallenges}
                    </strong>{' '}
                    次 · 勝場 <strong className="tabular-nums">{state.rankWinsTotal ?? 0}</strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleLocateSelf}
                  className="flex min-h-[38px] items-center gap-1 rounded-[4px] border border-[#2d6a62]/45 bg-[#e6f0ec] px-3 py-1.5 text-xs font-medium text-[#1e4d47] hover:bg-[#d8e7e1]"
                >
                  <LocateFixed className="h-3.5 w-3.5" />
                  <span>快速定位到自己</span>
                </button>
                <button
                  type="button"
                  disabled={worshipDone}
                  onClick={worshipRankLeader}
                  className={`flex min-h-[38px] items-center gap-1 rounded-[4px] border px-3 py-1.5 text-xs font-medium ${
                    worshipDone
                      ? 'cursor-not-allowed border-[#726044]/20 bg-[#ebe4d4] text-[#7b8079]'
                      : 'border-[#a67c33] bg-[#faf0d3] text-[#6d4e15] hover:bg-[#f2e2b4]'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{worshipDone ? '今日已膜拜榜首' : `每日膜拜榜首 +${formatNum(RANK_WORSHIP_REWARD_STONES)} 靈石`}</span>
                </button>
                <button
                  type="button"
                  onClick={buyExtraRankChallenge}
                  className="flex min-h-[38px] items-center gap-1 rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-3 py-1.5 text-xs font-medium text-[#faf5ea] hover:bg-[#9f2f23]"
                >
                  <span>加購 +1 次（{RANK_EXTRA_CHALLENGE_COST_VOUCHERS} 代金券）</span>
                </button>
              </div>
            </div>

            {/* First-time Rank Milestones Horizontal Strip */}
            <div className="mt-3.5 border-t border-[#a67c33]/25 pt-3">
              <div className="mb-2 flex flex-col gap-0.5 text-[11px] text-[#6e5628] sm:flex-row sm:items-center sm:justify-between">
                <span className="font-semibold">歷史最高排名突破獎勵（一次性）</span>
                <span className="opacity-85">突破前 80 / 50 / 30 / 10 / 3 / 1 名即可領取</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {RANK_MILESTONES.map((ms) => {
                  const claimed = (state.rankMilestonesClaimed ?? []).includes(ms.rank);
                  const reached = bestRank <= ms.rank;
                  return (
                    <button
                      key={ms.rank}
                      type="button"
                      disabled={claimed || !reached}
                      onClick={() => claimRankMilestone(ms.rank)}
                      className={`flex min-w-[116px] shrink-0 flex-col items-start rounded-[4px] border p-2 text-left text-[11px] transition-colors ${
                        claimed
                          ? 'border-[#726044]/15 bg-[#ebe4d4] text-[#7b8079]'
                          : reached
                            ? 'border-[#b83a2d] bg-[#fdf0e1] text-[#8f291e] hover:bg-[#f7e1c4]'
                            : 'border-[#726044]/20 bg-[#f8f3e6] text-[#6a6760]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between font-semibold">
                        <span>{ms.label}</span>
                        <span className="text-[10px]">
                          {claimed ? '已領' : reached ? '領取' : '未達'}
                        </span>
                      </div>
                      <div className="mt-1 tabular-nums text-[10px] opacity-90">
                        仙玉 {formatNum(ms.rewards.jade)} · 奪榜令 {ms.rewards.rankTokens}
                      </div>
                      {ms.titleReward && (
                        <div className="mt-0.5 text-[10px] font-semibold text-[#785314]">
                          稱號「{ms.titleReward}」
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4 Leaderboard Tabs */}
          <div className="grid grid-cols-4 gap-1 rounded-[4px] border border-[#726044]/25 bg-[#ebe2cf] p-1 sm:flex sm:w-fit">
            {BOARD_TABS.map(({ id, label, shortLabel, icon: Icon }) => {
              const active = board === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setBoard(id)}
                  className={`flex min-h-[38px] items-center justify-center gap-1 rounded-[3px] px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:px-3.5 sm:gap-1.5 ${
                    active ? 'bg-[#faf5ea] text-[#8f291e] shadow-sm' : 'text-[#525954] hover:text-[#1f2421]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden">{shortLabel}</span>
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>

          {/* 101-Row Scrollable Ancient Scroll Leaderboard */}
          <div
            ref={listRef}
            className="scroll-panel relative max-h-[62vh] space-y-2 overflow-y-auto rounded-[6px] p-2.5 sm:p-3.5"
          >
            {rows.map((entry) => {
              const isTop3 = entry.rank <= 3;
              const topSeal = entry.rank === 1 ? '魁首' : entry.rank === 2 ? '亞魁' : '探花';
              const stage = REALM_STAGES[Math.min(REALM_STAGES.length - 1, entry.realmIndex)];
              const isStronger = !entry.isPlayer && entry.power > stats.combatPower;

              return (
                <div
                  key={entry.id}
                  ref={entry.isPlayer ? playerRowRef : undefined}
                  className={`flex items-center justify-between gap-2 rounded-[5px] border px-3 py-2.5 transition-colors sm:gap-3 sm:px-3.5 ${
                    entry.isPlayer
                      ? 'border-[#a67c33] bg-gradient-to-r from-[#fbf1d3] via-[#f7e7bb] to-[#fbf1d3] shadow-sm'
                      : entry.rank === 1
                        ? 'rarity-glow-primordial border-[#c98b1c] bg-gradient-to-r from-[#fef5d6] via-[#f8e3a8] to-[#fef5d6]'
                        : isTop3
                          ? 'border-[#c59a45]/75 bg-gradient-to-r from-[#fdf6e2] to-[#f5ead0]'
                          : 'border-[#726044]/18 bg-[#faf6ec]/90 hover:bg-[#f4eddc]'
                  }`}
                >
                  {/* Rank & Identity */}
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                    <div className="flex w-10 shrink-0 flex-col items-center justify-center">
                      {isTop3 ? (
                        <SealStamp
                          text={topSeal}
                          variant={entry.rank === 1 ? 'solid' : 'gold'}
                          size="xs"
                        />
                      ) : (
                        <span
                          className={`font-calligraphy text-xl tabular-nums ${
                            entry.rank <= 10 ? 'text-[#8f291e]' : entry.rank <= 30 ? 'text-[#6e4f16]' : 'text-[#525954]'
                          }`}
                        >
                          {entry.rank}
                        </span>
                      )}
                    </div>

                    {entry.isPlayer && (
                      <div className="shrink-0 overflow-hidden rounded-[4px] border border-[#a67c33]/45 bg-[#fdf8eb]">
                        <CultivatorAvatar
                          pose="portrait"
                          size="xs"
                          equippedCostumes={state.equippedCostumes}
                        />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`truncate text-sm font-semibold ${
                            entry.isPlayer ? 'text-[#6e4910]' : isTop3 ? 'text-[#5c400e]' : 'text-[#1f2421]'
                          }`}
                        >
                          {entry.name}
                        </span>
                        {entry.isPlayer && (
                          <span className="rounded-[2px] bg-[#b83a2d] px-1.5 py-0 text-[10px] text-[#faf5ea]">
                            本尊
                          </span>
                        )}
                        {entry.title && <TitleBadge title={entry.title} size="xs" />}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-[#525954]">
                        <span>{entry.sect}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#2d6a62]">{entry.style}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {getRealmDisplayName(
                            stage.majorName,
                            stage.fullName,
                            entry.isPlayer ? state.cultivationPath : npcStyleToPath(entry.style)
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Metric + Challenge Action */}
                  <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <div className="text-xs">{renderMetric(entry)}</div>
                    {board === 'power' && !entry.isPlayer && entry.npc && (
                      <button
                        type="button"
                        onClick={() => challengeRankingNpc(entry.npc!, entry.rank)}
                        className={`flex min-h-[34px] shrink-0 flex-col items-center justify-center rounded-[4px] border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          isStronger
                            ? 'border-[#b83a2d]/55 bg-[#fdf0e1] text-[#8f291e] hover:bg-[#f6dbc0]'
                            : 'border-[#2d6a62] bg-[#2d6a62] text-[#faf5ea] hover:bg-[#23544e]'
                        }`}
                      >
                        <span className="whitespace-nowrap">切磋／挑戰</span>
                        {isStronger && <span className="text-[9px] leading-none opacity-85">越階</span>}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Title Pavilion (稱號閣) */
        <div className="space-y-4">
          <section className="scroll-panel-gold rounded-[6px] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <SealStamp text="稱號" variant="gold" size="sm" />
                  <h2 className="font-calligraphy text-2xl text-[#5c400e]">仙界稱號圖鑑・五維百分比永久疊加</h2>
                </div>
                <p className="mt-1 text-xs text-[#6e5628]">
                  已收集 <strong className="tabular-nums">{unlockedCount}</strong> / {TITLE_DEFS.length}{' '}
                  款稱號，不論是否佩帶皆永久疊加五維百分比；點擊稱號卡可查閱詳細典故與來源。
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs tabular-nums">
                <span className="rounded-[4px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-2.5 py-1 font-semibold text-[#8f291e]">
                  攻擊 +{stackedBonus.atkPct}%
                </span>
                <span className="rounded-[4px] border border-[#2d6a62]/35 bg-[#e6f0ec] px-2.5 py-1 font-semibold text-[#1e4d47]">
                  氣血 +{stackedBonus.hpPct}%
                </span>
                <span className="rounded-[4px] border border-[#336080]/35 bg-[#e3edf5] px-2.5 py-1 font-semibold text-[#1f4561]">
                  防禦 +{stackedBonus.defPct}%
                </span>
                <span className="rounded-[4px] border border-[#a67c33]/40 bg-[#fbf2dd] px-2.5 py-1 font-semibold text-[#6d4e15]">
                  修煉 +{stackedBonus.qiPct}%
                </span>
                <span className="rounded-[4px] border border-[#6d4587]/35 bg-[#f0e6f5] px-2.5 py-1 font-semibold text-[#4a2662]">
                  暴傷 +{stackedBonus.critDmgPct}%
                </span>
              </div>
            </div>

            {state.activeTitle && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#a67c33]/25 pt-2.5 text-xs text-[#6e5628]">
                <span>當前佩帶：</span>
                <TitleBadge title={state.activeTitle} size="md" />
              </div>
            )}
          </section>

          {/* 4-Category Filter Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(['all', ...TITLE_CAT_ORDER] as const).map((cat) => {
              const active = titleFilter === cat;
              const label = cat === 'all' ? `全部 (${TITLE_DEFS.length})` : `${TITLE_CATEGORY_LABELS[cat]} (${TITLE_DEFS.filter((t) => t.category === cat).length})`;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTitleFilter(cat)}
                  className={`min-h-[36px] rounded-[4px] border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea]'
                      : 'border-[#726044]/25 bg-[#f7f2e7] text-[#3e4641] hover:bg-[#ebe2cf]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {visibleTitleGroups.map((cat) => {
            const list = TITLE_DEFS.filter((t) => t.category === cat);
            return (
              <section key={cat} className="space-y-2.5">
                <h3 className="font-calligraphy text-xl text-[#1f2421]">{TITLE_CATEGORY_LABELS[cat]}</h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((def) => {
                    const unlocked = state.unlockedTitles.includes(def.name);
                    const equipped = state.activeTitle === def.name;
                    const rMeta = RARITY_META[def.rarity];
                    return (
                      <div
                        key={def.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedTitle(def)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedTitle(def);
                          }
                        }}
                        className={`flex cursor-pointer flex-col justify-between rounded-[6px] border p-3.5 text-left transition-all hover:shadow-md ${
                          unlocked
                            ? `${rMeta.glowClass ?? ''} ${equipped ? 'bg-[#fdf5de]' : 'scroll-panel'}`
                            : 'bg-[#ebe4d4]/75 opacity-85 hover:opacity-100'
                        }`}
                        style={{
                          borderColor: equipped ? '#a67c33' : unlocked ? rMeta.border : 'rgba(114,96,68,0.22)',
                        }}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <TitleBadge title={def.name} size="sm" />
                            <div className="flex shrink-0 items-center gap-1.5 text-[10px]">
                              <span
                                className="rounded-[2px] border px-1.5 py-0.5 font-medium"
                                style={{
                                  color: rMeta.color,
                                  borderColor: rMeta.border,
                                  backgroundColor: rMeta.bg,
                                }}
                              >
                                {rMeta.label}
                              </span>
                              <span className="text-[#7b6c52]">
                                {equipped ? '佩帶中' : unlocked ? '已擁有' : '未解鎖'}
                              </span>
                            </div>
                          </div>
                          <p className="mt-2 text-xs text-[#525954]">{def.sourceDesc}</p>
                          <div className="mt-1.5 flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] tabular-nums text-[#2d6a62]">
                            <span>攻+{def.passiveBonus.atkPct}%</span>
                            <span>血+{def.passiveBonus.hpPct}%</span>
                            <span>防+{def.passiveBonus.defPct}%</span>
                            <span>修煉+{def.passiveBonus.qiPct}%</span>
                            <span className="text-[#6d4587]">暴傷+{def.passiveBonus.critDmgPct}%</span>
                          </div>
                        </div>

                        <div
                          className="mt-3 flex gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {unlocked ? (
                            <button
                              type="button"
                              disabled={equipped}
                              onClick={() => equipTitle(def.name)}
                              className={`flex min-h-[36px] w-full items-center justify-center gap-1 rounded-[4px] border text-xs font-medium transition-colors ${
                                equipped
                                  ? 'cursor-default border-[#a67c33]/40 bg-[#f1e1b6] text-[#6d4e15]'
                                  : 'border-[#2d6a62] bg-[#e6f0ec] text-[#1e4d47] hover:bg-[#d5e6df]'
                              }`}
                            >
                              {equipped ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>當前佩帶</span>
                                </>
                              ) : (
                                <span>佩帶此稱號</span>
                              )}
                            </button>
                          ) : def.targetTab && onNavigate ? (
                            <button
                              type="button"
                              onClick={() => onNavigate(def.targetTab!, def.targetEventTab)}
                              className="flex min-h-[36px] w-full items-center justify-center gap-1 rounded-[4px] border border-[#b83a2d]/50 bg-[#fdf0e1] text-xs font-medium text-[#8f291e] hover:bg-[#f6dbc0]"
                            >
                              <span>{def.targetLabel ?? '前往活動'}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <div className="flex min-h-[36px] w-full items-center justify-center rounded-[4px] border border-[#726044]/20 bg-[#e2dac8] text-xs text-[#7b8079]">
                              尚未達成條件
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {/* Title Detail Modal */}
          {selectedTitle && (() => {
            const unlocked = state.unlockedTitles.includes(selectedTitle.name);
            const equipped = state.activeTitle === selectedTitle.name;
            const rMeta = RARITY_META[selectedTitle.rarity];
            return (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={`${selectedTitle.name} 稱號詳情`}
                className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2421]/65 p-4"
                onClick={() => setSelectedTitle(null)}
              >
                <div
                  className={`animate-sheet-up w-full max-w-md rounded-[8px] border bg-[#f7f2e7] p-5 shadow-2xl ${rMeta.glowClass ?? ''}`}
                  style={{ borderColor: rMeta.border }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1.5">
                      <TitleBadge title={selectedTitle.name} size="md" />
                      <div className="flex items-center gap-2 text-xs">
                        <span style={{ color: rMeta.color }} className="font-semibold">
                          {rMeta.label}
                        </span>
                        <span className="text-[#7b8079]">·</span>
                        <span className="text-[#525954]">{TITLE_CATEGORY_LABELS[selectedTitle.category]}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedTitle(null)}
                      aria-label="關閉詳情"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#525954] hover:bg-[#1f2421]/10"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {selectedTitle.flavor && (
                    <p className="mt-3 rounded-[4px] border border-[#a67c33]/25 bg-[#fbf5e6] px-3 py-2 font-serif-tc text-xs italic leading-relaxed text-[#6e5628]">
                      「{selectedTitle.flavor}」
                    </p>
                  )}

                  <div className="mt-3 space-y-1 text-xs text-[#3e4641]">
                    <div className="font-semibold text-[#1f2421]">獲取來源</div>
                    <p className="text-[#525954]">{selectedTitle.sourceDesc}</p>
                  </div>

                  <div className="mt-3 grid grid-cols-5 gap-1.5 rounded-[4px] border border-[#726044]/15 bg-[#f2ead9] p-2.5 text-center text-[11px] tabular-nums">
                    <div>
                      <div className="text-[10px] text-[#7b6c52]">攻擊</div>
                      <div className="font-semibold text-[#8f291e]">+{selectedTitle.passiveBonus.atkPct}%</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#7b6c52]">氣血</div>
                      <div className="font-semibold text-[#1e4d47]">+{selectedTitle.passiveBonus.hpPct}%</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#7b6c52]">防禦</div>
                      <div className="font-semibold text-[#1f4561]">+{selectedTitle.passiveBonus.defPct}%</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#7b6c52]">修煉</div>
                      <div className="font-semibold text-[#6d4e15]">+{selectedTitle.passiveBonus.qiPct}%</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#7b6c52]">暴傷</div>
                      <div className="font-semibold text-[#4a2662]">+{selectedTitle.passiveBonus.critDmgPct}%</div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    {unlocked ? (
                      <button
                        type="button"
                        disabled={equipped}
                        onClick={() => {
                          equipTitle(selectedTitle.name);
                          setSelectedTitle(null);
                        }}
                        className={`min-h-[42px] flex-1 rounded-[4px] border text-xs font-medium ${
                          equipped
                            ? 'cursor-default border-[#a67c33]/40 bg-[#f1e1b6] text-[#6d4e15]'
                            : 'border-[#2d6a62] bg-[#2d6a62] text-[#faf5ea] hover:bg-[#22524c]'
                        }`}
                      >
                        {equipped ? '已佩帶此稱號' : '佩帶此稱號'}
                      </button>
                    ) : selectedTitle.targetTab && onNavigate ? (
                      <button
                        type="button"
                        onClick={() => {
                          const targetTab = selectedTitle.targetTab!;
                          const targetEvent = selectedTitle.targetEventTab;
                          setSelectedTitle(null);
                          onNavigate(targetTab, targetEvent);
                        }}
                        className="flex min-h-[42px] flex-1 items-center justify-center gap-1 rounded-[4px] border border-[#8f291e] bg-[#b83a2d] text-xs font-medium text-[#faf5ea] hover:bg-[#9c2f23]"
                      >
                        <span>{selectedTitle.targetLabel ?? '前往活動'}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedTitle(null)}
                        className="min-h-[42px] flex-1 rounded-[4px] border border-[#726044]/30 bg-[#ebe2cf] text-xs text-[#3e4641]"
                      >
                        知道了
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
