import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Layers, Sparkles, Star } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import {
  ANCIENT_TREASURES_DATA,
  getTreasureBonuses,
  TREASURE_BY_ID,
  TREASURE_GACHA_COST_SINGLE_JADE,
  TREASURE_GACHA_COST_TEN_JADE,
  TREASURE_PITY_LIMIT,
  TREASURE_SETS,
  TREASURE_SHARDS_PER_STAR,
} from '../data/ancientTreasures';
import {
  formatGuBaoEffectsList,
  getGuBaoOwnedStars,
  getGuBaoShardsCount,
  getGuBaoStarCost,
  getGuBaoTotalBonuses,
  GUBAO_BY_ID,
  GUBAO_GRADES,
  GUBAO_LIST,
  GUBAO_SERIES_LIST,
  GUBAO_STAR_MAX,
  GuBaoSeriesId,
} from '../data/gubao';
import { RARITY_META, RARITY_ORDER } from '../data/rarities';
import { formatNum } from '../systems/gameLogic';
import { Rarity } from '../types/game';
import { SealStamp } from '../components/SealStamp';

type TreasureSubTab = 'gallery' | 'sets' | 'hunt';
type SeriesFilter = 'all' | GuBaoSeriesId;
type SortMode = 'grade' | 'owned';

export const TreasuresPage: React.FC = () => {
  const { state, pullTreasure, starUpTreasure, starUpGuBao, starUpAllGuBao } = useGame();
  const [subTab, setSubTab] = useState<TreasureSubTab>('gallery');
  const [seriesFilter, setSeriesFilter] = useState<SeriesFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('owned');
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'all'>('all');
  const [resonanceExpanded, setResonanceExpanded] = useState(true);

  const ownedMap = useMemo(
    () => Object.fromEntries((state.treasures ?? []).map((t) => [t.id, t])),
    [state.treasures]
  );
  const bonuses = useMemo(() => getTreasureBonuses(state.treasures), [state.treasures]);
  const gubaoBonuses = useMemo(() => getGuBaoTotalBonuses(state), [state]);

  // Count upgradable items across both new 20 GuBao and legacy treasures
  const legacyUpgradableCount = useMemo(() => {
    let count = 0;
    for (const t of state.treasures ?? []) {
      if (t.stars < 5 && t.shards >= (TREASURE_SHARDS_PER_STAR[t.stars] ?? 5)) {
        count += 1;
      }
    }
    return count;
  }, [state.treasures]);
  const totalUpgradable = gubaoBonuses.upgradableCount + legacyUpgradableCount;

  // Unique collection count: existing 28 + 18 non-overlapping new GuBao = 46
  const linkedLegacyIds = useMemo(
    () => new Set(GUBAO_LIST.map((g) => g.existingTreasureId).filter(Boolean) as string[]),
    []
  );
  const unlinkedLegacyTreasures = useMemo(
    () => ANCIENT_TREASURES_DATA.filter((t) => !linkedLegacyIds.has(t.id)),
    [linkedLegacyIds]
  );
  const totalCollectionCount = GUBAO_LIST.length + unlinkedLegacyTreasures.length;
  const ownedCollectionCount =
    gubaoBonuses.ownedCount + unlinkedLegacyTreasures.filter((t) => Boolean(ownedMap[t.id])).length;

  const totalActiveResonances = bonuses.activeSetIds.length + gubaoBonuses.activeResonanceCount;

  const filterRarities: ('all' | Rarity)[] = [
    'all',
    ...RARITY_ORDER.filter((r) => RARITY_META[r].rank >= 4), // 地品..鴻蒙
  ];

  const sortedGuBaoList = useMemo(() => {
    return GUBAO_LIST.filter((g) => seriesFilter === 'all' || g.series === seriesFilter).sort(
      (a, b) => {
        if (sortMode === 'owned') {
          const ao = getGuBaoOwnedStars(a, state) >= 0 ? 1 : 0;
          const bo = getGuBaoOwnedStars(b, state) >= 0 ? 1 : 0;
          if (ao !== bo) return bo - ao;
        }
        return b.grade - a.grade;
      }
    );
  }, [seriesFilter, sortMode, state]);

  const sortedLegacyList = useMemo(() => {
    if (seriesFilter !== 'all') return [];
    return unlinkedLegacyTreasures
      .filter((t) => rarityFilter === 'all' || t.rarity === rarityFilter)
      .sort((a, b) => {
        if (sortMode === 'owned') {
          const ao = ownedMap[a.id] ? 1 : 0;
          const bo = ownedMap[b.id] ? 1 : 0;
          if (ao !== bo) return bo - ao;
        }
        return RARITY_META[b.rarity].rank - RARITY_META[a.rarity].rank;
      });
  }, [seriesFilter, unlinkedLegacyTreasures, rarityFilter, sortMode, ownedMap]);

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 pb-24 pt-3 sm:px-5 lg:pt-5">
      {/* Header summary & Top stats bar */}
      <section className="scroll-panel-gold rounded-[6px] p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <SealStamp text="古寶" variant="gold" size="sm" />
              <h2 className="font-calligraphy text-2xl text-[#5c400e]">
                太古遺寶閣
              </h2>
              <span className="rounded-[3px] border border-[#a67c33]/40 bg-[#faf1da] px-2 py-0.5 text-xs font-semibold tabular-nums text-[#6d4e15]">
                圖鑑 {ownedCollectionCount} / {totalCollectionCount}
              </span>
              <span className="rounded-[3px] border border-[#2d6a62]/40 bg-[#e6f0ec] px-2 py-0.5 text-xs font-medium tabular-nums text-[#1e4d47]">
                共鳴 {totalActiveResonances} 組啟用
              </span>
              {totalUpgradable > 0 && (
                <span className="rounded-[3px] border border-[#b83a2d]/45 bg-[#faece8] px-2 py-0.5 text-xs font-semibold tabular-nums text-[#8f291e]">
                  可升星 ×{totalUpgradable}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#6e5628]">
              收集即永久生效全隊屬性與機制加成，重複獲得自動轉為碎片升星，集齊套裝更可啟動逆天共鳴。
            </p>
          </div>

          <button
            type="button"
            onClick={starUpAllGuBao}
            disabled={totalUpgradable === 0}
            className={`relative min-h-[38px] shrink-0 rounded-[4px] border px-3.5 py-1.5 text-xs font-semibold transition-all ${
              totalUpgradable > 0
                ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] shadow-sm hover:bg-[#9c2f23]'
                : 'cursor-not-allowed border-[#726044]/25 bg-[#e6decb] text-[#7b8079]'
            }`}
          >
            <span>一鍵升星</span>
            {totalUpgradable > 0 && (
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border border-[#faf5ea] bg-[#ff5a45]" />
            )}
          </button>
        </div>

        {/* Combined bonuses preview */}
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#a67c33]/20 pt-2.5 text-[11px] tabular-nums">
          <span className="rounded-[3px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-2 py-0.5 text-[#8f291e]">
            攻 +{Math.round(bonuses.atkPct + gubaoBonuses.atkPct)}%
          </span>
          <span className="rounded-[3px] border border-[#2d6a62]/35 bg-[#e6f0ec] px-2 py-0.5 text-[#1e4d47]">
            血 +{Math.round(bonuses.hpPct + gubaoBonuses.hpPct)}%
          </span>
          <span className="rounded-[3px] border border-[#2c4e7e]/35 bg-[#e4ebf5] px-2 py-0.5 text-[#2c4e7e]">
            防 +{Math.round(bonuses.defPct + gubaoBonuses.defPct)}%
          </span>
          <span className="rounded-[3px] border border-[#a67c33]/40 bg-[#fbf2dd] px-2 py-0.5 text-[#6d4e15]">
            修煉 +{Math.round(bonuses.qiPct + gubaoBonuses.qiPct)}%
          </span>
          <span className="rounded-[3px] border border-[#6f3b7d]/35 bg-[#f0e6f3] px-2 py-0.5 text-[#6f3b7d]">
            掉落 +{bonuses.dropPct}%
          </span>
          {gubaoBonuses.combatPowerMultPct > 0 && (
            <span className="rounded-[3px] border border-[#b37e1c]/45 bg-[#fdf2d6] px-2 py-0.5 font-semibold text-[#8a5d10]">
              戰力倍率 +{gubaoBonuses.combatPowerMultPct}%
            </span>
          )}
          {gubaoBonuses.tribulationDmgReducePct > 0 && (
            <span className="rounded-[3px] border border-[#2c4e7e]/35 bg-[#e4ebf5] px-2 py-0.5 text-[#2c4e7e]">
              雷劫減傷 +{gubaoBonuses.tribulationDmgReducePct}%
            </span>
          )}
          {gubaoBonuses.cooldownReducePct > 0 && (
            <span className="rounded-[3px] border border-[#2c4e7e]/35 bg-[#e4ebf5] px-2 py-0.5 text-[#2c4e7e]">
              調息冷卻 -{gubaoBonuses.cooldownReducePct}%
            </span>
          )}
          {gubaoBonuses.craftRatePct > 0 && (
            <span className="rounded-[3px] border border-[#2d6a62]/35 bg-[#e6f0ec] px-2 py-0.5 text-[#1e4d47]">
              成丹率 +{gubaoBonuses.craftRatePct}%
            </span>
          )}
        </div>
      </section>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-[4px] border border-[#726044]/25 bg-[#ebe2cf] p-1">
          {[
            { id: 'gallery' as const, label: '古寶圖鑑', icon: Sparkles },
            {
              id: 'sets' as const,
              label: `套裝共鳴 (${totalActiveResonances})`,
              icon: Layers,
            },
            { id: 'hunt' as const, label: '天機尋寶', icon: Compass },
          ].map(({ id, label, icon: Icon }) => {
            const active = subTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className={`flex min-h-[38px] items-center gap-1.5 rounded-[3px] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active ? 'bg-[#faf5ea] text-[#8f291e] shadow-sm' : 'text-[#525954] hover:text-[#1f2421]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs tabular-nums">
          <span className="rounded-[3px] border border-[#a67c33]/35 bg-[#fbf2dd] px-2.5 py-1 text-[#6d4e15]">
            探寶令：<strong className="text-[#8f291e]">{state.resources.exploreTokens ?? 0}</strong>
          </span>
          <span className="rounded-[3px] border border-[#2d6a62]/35 bg-[#e6f0ec] px-2.5 py-1 text-[#1e4d47]">
            仙玉：{formatNum(state.resources.immortalJade)}
          </span>
        </div>
      </div>

      {/* 1. Gallery */}
      {subTab === 'gallery' && (
        <div className="space-y-3">
          {/* Collapsible 5-series resonance preview strip */}
          <div className="scroll-panel overflow-hidden rounded-[6px]">
            <button
              type="button"
              onClick={() => setResonanceExpanded((v) => !v)}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs transition-colors hover:bg-[#efe6d3]"
            >
              <div className="flex items-center gap-2 font-semibold text-[#5c400e]">
                <Layers className="h-3.5 w-3.5 text-[#a67c33]" />
                <span>五大古寶系列共鳴進度（已啟用 {gubaoBonuses.activeResonanceCount} 條）</span>
              </div>
              {resonanceExpanded ? (
                <ChevronUp className="h-4 w-4 text-[#726044]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#726044]" />
              )}
            </button>
            {resonanceExpanded && (
              <div className="grid grid-cols-1 gap-2 border-t border-[#726044]/15 p-3 sm:grid-cols-2 lg:grid-cols-5">
                {GUBAO_SERIES_LIST.map((series) => {
                  const res = gubaoBonuses.resonances.find((r) => r.seriesId === series.id);
                  const ownedCount = res?.ownedCount ?? 0;
                  const activeCount = res?.activeTiers.length ?? 0;
                  const missingNames = series.memberIds
                    .filter((id) => !gubaoBonuses.ownedIds.includes(id))
                    .map((id) => GUBAO_BY_ID[id]?.name)
                    .filter(Boolean);
                  return (
                    <button
                      key={series.id}
                      type="button"
                      onClick={() => setSeriesFilter(seriesFilter === series.id ? 'all' : series.id)}
                      className={`rounded-[4px] border p-2.5 text-left transition-all ${
                        seriesFilter === series.id
                          ? 'ring-1 ring-[#8f291e]'
                          : 'hover:border-[#a67c33]/60'
                      }`}
                      style={{
                        backgroundColor: activeCount > 0 ? '#fdf6e6' : '#f4eee2',
                        borderColor: activeCount > 0 ? 'rgba(196,146,59,0.55)' : 'rgba(114,96,68,0.22)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-1 text-xs">
                        <span className="font-semibold" style={{ color: series.accentColor }}>
                          {series.name}
                        </span>
                        <span className="tabular-nums text-[10px] font-semibold text-[#525954]">
                          {ownedCount}/{series.memberIds.length}
                        </span>
                      </div>
                      <div className="mt-1 space-y-0.5 text-[10px]">
                        {series.tiers.map((t) => {
                          const unlocked = ownedCount >= t.threshold;
                          return (
                            <div
                              key={t.threshold}
                              className={unlocked ? 'font-medium text-[#1e4d47]' : 'text-[#7b8079]'}
                            >
                              {unlocked ? '● ' : '○ '}
                              {t.label}
                            </div>
                          );
                        })}
                      </div>
                      {missingNames.length > 0 && (
                        <div className="mt-1 truncate text-[10px] text-[#8f6c3e]">
                          尚缺：{missingNames.slice(0, 2).join('、')}
                          {missingNames.length > 2 ? '…' : ''}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Series filter tabs + Sort toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all' as const, label: '全部' },
                ...GUBAO_SERIES_LIST.map((s) => ({ id: s.id, label: s.shortLabel })),
              ].map((tab) => {
                const active = seriesFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSeriesFilter(tab.id)}
                    className={`min-h-[32px] rounded-[3px] border px-2.5 py-1 text-xs transition-colors ${
                      active
                        ? 'border-[#8f291e] bg-[#b83a2d] font-medium text-[#faf5ea]'
                        : 'border-[#726044]/25 bg-[#f7f2e7] text-[#3e4641] hover:bg-[#ece4d2]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex rounded-[3px] border border-[#726044]/25 bg-[#f3ede0] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setSortMode('owned')}
                className={`rounded-[2px] px-2.5 py-1 ${
                  sortMode === 'owned' ? 'bg-[#faf5ea] font-semibold text-[#8f291e] shadow-sm' : 'text-[#525954]'
                }`}
              >
                已擁有優先
              </button>
              <button
                type="button"
                onClick={() => setSortMode('grade')}
                className={`rounded-[2px] px-2.5 py-1 ${
                  sortMode === 'grade' ? 'bg-[#faf5ea] font-semibold text-[#8f291e] shadow-sm' : 'text-[#525954]'
                }`}
              >
                品階優先
              </button>
            </div>
          </div>

          {/* 20 New Extended GuBao Cards (Mineral gradient border + seal badge CSS cards) */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sortedGuBaoList.map((def) => {
              const stars = getGuBaoOwnedStars(def, state);
              const isOwned = stars >= 0;
              const shards = getGuBaoShardsCount(def, state);
              const needShards = isOwned ? getGuBaoStarCost(stars) : 0;
              const canStar = isOwned && stars < GUBAO_STAR_MAX && shards >= needShards;
              const gMeta = GUBAO_GRADES[def.grade];
              const sMeta = GUBAO_SERIES_LIST.find((s) => s.id === def.series);
              const mult = isOwned ? 1 + Math.max(0, stars - 1) * def.starMultiplier : 1;
              const effects = formatGuBaoEffectsList(def, isOwned ? Math.max(1, stars) : 1);

              return (
                <div
                  key={def.id}
                  className="rounded-[7px] p-[1.5px] transition-transform hover:-translate-y-0.5"
                  style={{
                    background: isOwned ? gMeta.gradientBorder : 'rgba(130,126,118,0.32)',
                    boxShadow: isOwned ? gMeta.glowShadow : 'none',
                  }}
                >
                  <div
                    className={`flex h-full flex-col justify-between rounded-[6px] p-3.5 ${
                      isOwned ? '' : 'grayscale-[0.85] opacity-82'
                    }`}
                    style={{ backgroundColor: isOwned ? gMeta.bgColor : '#e8e4dc' }}
                  >
                    <div>
                      <div className="flex items-start gap-2.5">
                        {/* Mineral CSS seal badge icon */}
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border font-calligraphy text-2xl shadow-inner"
                          style={{
                            borderColor: isOwned ? gMeta.borderColor : 'rgba(100,100,100,0.28)',
                            background: isOwned
                              ? `radial-gradient(circle at 30% 25%, #fff9ee 0%, ${gMeta.bgColor} 70%)`
                              : '#d9d6cf',
                            color: isOwned ? def.accentColor : '#6e6d68',
                          }}
                        >
                          {def.badgeText}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span
                              className="font-calligraphy text-xl leading-tight"
                              style={{ color: isOwned ? gMeta.color : '#52524e' }}
                            >
                              {def.name}
                            </span>
                            {isOwned ? (
                              <span className="flex items-center gap-0.5 text-[11px] font-semibold tabular-nums text-[#a67c33]">
                                {stars}
                                <Star className="h-3 w-3 fill-current" />
                              </span>
                            ) : (
                              <span className="rounded-[2px] bg-[#d5d1c8] px-1.5 py-0.5 text-[10px] text-[#5c5a55]">
                                未擁有
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                            <span
                              className="rounded-[2px] border px-1.5 py-0 font-medium"
                              style={{
                                color: isOwned ? gMeta.color : '#5c5a55',
                                borderColor: isOwned ? gMeta.borderColor : 'rgba(100,100,100,0.3)',
                              }}
                            >
                              {gMeta.name}
                            </span>
                            {sMeta && (
                              <span className="text-[#6d4e15]">{sMeta.name}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="mt-2 text-[11px] leading-relaxed text-[#525954]">{def.desc}</p>

                      <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] tabular-nums text-[#1f2421]">
                        <span>攻 +{formatNum(Math.round(def.baseStats.atk * mult))}</span>
                        <span>防 +{formatNum(Math.round(def.baseStats.def * mult))}</span>
                        <span>血 +{formatNum(Math.round(def.baseStats.hp * mult))}</span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {effects.map((line) => (
                          <span
                            key={line}
                            className="rounded-[2px] border border-[#726044]/20 bg-white/60 px-1.5 py-0.5 text-[10px] text-[#1e4d47]"
                          >
                            {line}
                          </span>
                        ))}
                      </div>
                    </div>

                    {isOwned ? (
                      <div className="mt-3 flex items-center justify-between border-t border-[#726044]/15 pt-2.5 text-[11px]">
                        <span className="tabular-nums text-[#525954]">
                          {stars >= GUBAO_STAR_MAX
                            ? '五星圓滿'
                            : `碎片 ${shards} / ${needShards}`}
                        </span>
                        <button
                          type="button"
                          disabled={!canStar}
                          onClick={() => starUpGuBao(def.id)}
                          className={`relative min-h-[32px] rounded-[3px] border px-3 py-1 font-medium transition-colors ${
                            canStar
                              ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                              : 'cursor-not-allowed border-[#726044]/20 bg-[#e3dccb] text-[#7b8079]'
                          }`}
                        >
                          {stars >= GUBAO_STAR_MAX ? '已滿星' : '升星'}
                          {canStar && (
                            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border border-[#faf5ea] bg-[#ff5a45]" />
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="mt-3 border-t border-[#726044]/18 pt-2 text-[10px] text-[#5e5c57]">
                        獲取途徑：{def.obtainHint}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legacy Ancient Treasures section (preserved intact when viewing 全部) */}
          {seriesFilter === 'all' && unlinkedLegacyTreasures.length > 0 && (
            <div className="space-y-2.5 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#726044]/20 pt-3">
                <span className="font-calligraphy text-lg text-[#5c400e]">
                  傳世古寶典藏（既有圖鑑 {unlinkedLegacyTreasures.filter((t) => Boolean(ownedMap[t.id])).length}/{unlinkedLegacyTreasures.length}）
                </span>
                <div className="flex flex-wrap gap-1">
                  {filterRarities.map((r) => {
                    const active = rarityFilter === r;
                    const label = r === 'all' ? '全部' : RARITY_META[r].label;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRarityFilter(r)}
                        className={`min-h-[28px] rounded-[3px] border px-2 py-0.5 text-[11px] transition-colors ${
                          active
                            ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea]'
                            : 'border-[#726044]/25 bg-[#f7f2e7] text-[#3e4641]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {sortedLegacyList.map((def) => {
                  const owned = ownedMap[def.id];
                  const rMeta = RARITY_META[def.rarity];
                  const starMult = owned ? 1 + owned.stars * 0.45 : 1;
                  const needShards = owned && owned.stars < 5 ? TREASURE_SHARDS_PER_STAR[owned.stars] ?? 5 : 0;
                  const canStar = Boolean(owned && owned.stars < 5 && owned.shards >= needShards);
                  const setDef = def.setId ? TREASURE_SETS.find((s) => s.id === def.setId) : undefined;

                  return (
                    <div
                      key={def.id}
                      className={`flex flex-col justify-between rounded-[6px] border p-3.5 transition-colors ${
                        owned ? rMeta.glowClass ?? '' : 'grayscale-[0.65] opacity-75'
                      }`}
                      style={{
                        backgroundColor: owned ? rMeta.bg : '#ebe5d8',
                        borderColor: owned ? rMeta.border : 'rgba(114,96,68,0.22)',
                      }}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-calligraphy text-xl" style={{ color: rMeta.color }}>
                                {def.name}
                              </span>
                              <span
                                className="rounded-[2px] border px-1.5 py-0 text-[10px]"
                                style={{ color: rMeta.color, borderColor: rMeta.border }}
                              >
                                {rMeta.label}
                              </span>
                            </div>
                            {setDef && (
                              <div className="mt-0.5 text-[10px] text-[#6d4e15]">套裝：{setDef.name}</div>
                            )}
                          </div>
                          <span className="text-[10px] text-[#525954]">
                            {owned ? (
                              <span className="flex items-center gap-0.5 text-[#a67c33]">
                                {owned.stars}
                                <Star className="h-3 w-3 fill-current" />
                              </span>
                            ) : (
                              '未獲得'
                            )}
                          </span>
                        </div>

                        <p className="mt-1.5 text-[11px] leading-relaxed text-[#525954]">{def.lore}</p>

                        <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] tabular-nums text-[#2d6a62]">
                          <span>攻 +{Math.round(def.atkPct * starMult)}%</span>
                          <span>血 +{Math.round(def.hpPct * starMult)}%</span>
                          <span>防 +{Math.round(def.defPct * starMult)}%</span>
                          <span>修煉 +{Math.round(def.qiPct * starMult)}%</span>
                          <span>掉落 +{Math.round(def.dropPct * starMult)}%</span>
                        </div>
                      </div>

                      {owned ? (
                        <div className="mt-3 flex items-center justify-between border-t border-[#726044]/15 pt-2.5 text-[11px]">
                          <span className="tabular-nums text-[#525954]">
                            {owned.stars >= 5 ? '五星圓滿' : `碎片 ${owned.shards} / ${needShards}`}
                          </span>
                          <button
                            type="button"
                            disabled={!canStar}
                            onClick={() => starUpTreasure(def.id)}
                            className={`relative min-h-[32px] rounded-[3px] border px-3 py-1 font-medium transition-colors ${
                              canStar
                                ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                                : 'cursor-not-allowed border-[#726044]/20 bg-[#e3dccb] text-[#7b8079]'
                            }`}
                          >
                            {owned.stars >= 5 ? '已滿星' : '升星注靈'}
                            {canStar && (
                              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border border-[#faf5ea] bg-[#ff5a45]" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <div className="mt-3 border-t border-[#726044]/15 pt-2 text-[11px] text-[#7b8079]">
                          獲取途徑：天機尋寶
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Resonance Sets (5 new series + 6 existing sets) */}
      {subTab === 'sets' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {GUBAO_SERIES_LIST.map((series) => {
              const res = gubaoBonuses.resonances.find((r) => r.seriesId === series.id);
              const ownedCount = res?.ownedCount ?? 0;
              const isAnyActive = (res?.activeTiers.length ?? 0) > 0;
              return (
                <div
                  key={series.id}
                  className={`rounded-[6px] border p-4 ${
                    isAnyActive ? 'scroll-panel-gold' : 'scroll-panel'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-calligraphy text-2xl" style={{ color: series.accentColor }}>
                        【{series.name}】
                      </h3>
                      <p className="text-xs text-[#6e5628]">{series.desc}</p>
                    </div>
                    <SealStamp
                      text={`${ownedCount}/${series.memberIds.length}`}
                      variant={isAnyActive ? 'solid' : 'outline'}
                      size="xs"
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-1.5">
                    {series.memberIds.map((id) => {
                      const def = GUBAO_BY_ID[id];
                      if (!def) return null;
                      const has = gubaoBonuses.ownedIds.includes(id);
                      const gMeta = GUBAO_GRADES[def.grade];
                      return (
                        <div
                          key={id}
                          className={`rounded-[3px] border px-2 py-1 text-[11px] ${
                            has ? 'font-medium' : 'opacity-55'
                          }`}
                          style={{
                            borderColor: has ? gMeta.borderColor : 'rgba(114,96,68,0.2)',
                            backgroundColor: has ? gMeta.bgColor : '#ebe5d8',
                            color: has ? gMeta.color : '#6a6760',
                          }}
                        >
                          {has ? '✓ ' : ''}
                          {def.name}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 space-y-1 border-t border-[#726044]/15 pt-2.5 text-xs">
                    {series.tiers.map((t) => {
                      const active = ownedCount >= t.threshold;
                      return (
                        <div
                          key={t.threshold}
                          className={active ? 'font-semibold text-[#1e4d47]' : 'text-[#7b8079]'}
                        >
                          {active ? '已啟用 · ' : '未啟用 · '}
                          {t.label}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="font-calligraphy pt-2 text-xl text-[#5c400e]">既有上古套裝共鳴</div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {TREASURE_SETS.map((setDef) => {
              const ownedCount = setDef.memberIds.filter((id) => Boolean(ownedMap[id])).length;
              const active = ownedCount >= setDef.memberIds.length;
              return (
                <div
                  key={setDef.id}
                  className={`rounded-[6px] border p-4 ${
                    active ? 'scroll-panel-gold rarity-glow-primordial' : 'scroll-panel'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-calligraphy text-2xl text-[#5c400e]">【{setDef.name}】</h3>
                      <p className="text-xs text-[#6e5628]">{setDef.desc}</p>
                    </div>
                    <SealStamp
                      text={active ? '共鳴' : `${ownedCount}/${setDef.memberIds.length}`}
                      variant={active ? 'solid' : 'outline'}
                      size="xs"
                    />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-1.5">
                    {setDef.memberIds.map((id) => {
                      const def = TREASURE_BY_ID[id];
                      if (!def) return null;
                      const has = Boolean(ownedMap[id]);
                      const rMeta = RARITY_META[def.rarity];
                      return (
                        <div
                          key={id}
                          className={`rounded-[3px] border px-2 py-1 text-[11px] ${
                            has ? 'font-medium' : 'opacity-50'
                          }`}
                          style={{
                            borderColor: has ? rMeta.border : 'rgba(114,96,68,0.2)',
                            backgroundColor: has ? rMeta.bg : '#ebe5d8',
                            color: has ? rMeta.color : '#6a6760',
                          }}
                        >
                          {has ? '✓ ' : ''}
                          {def.name}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-[#726044]/15 pt-2.5 text-xs tabular-nums text-[#8f291e]">
                    <span>攻擊 +{setDef.bonus.atkPct}%</span>
                    <span>氣血 +{setDef.bonus.hpPct}%</span>
                    <span>防禦 +{setDef.bonus.defPct}%</span>
                    <span>修煉 +{setDef.bonus.qiPct}%</span>
                    <span>掉落 +{setDef.bonus.dropPct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Treasure Hunt Gacha */}
      {subTab === 'hunt' && (
        <section className="scroll-panel-gold rounded-[6px] p-5 text-center">
          <SealStamp text="天機" variant="gold" size="sm" className="mx-auto" />
          <h3 className="font-calligraphy mt-2 text-3xl text-[#5c400e]">天機聚寶盆・上古尋寶</h3>
          <p className="mt-1 text-xs text-[#6e5628]">
            涵蓋地品至鴻蒙級共 {ANCIENT_TREASURES_DATA.length} 件上古遺寶；重複獲得自動轉化碎片升星！
          </p>

          <div className="mx-auto mt-4 max-w-md rounded-[4px] border border-[#a67c33]/35 bg-[#faf4e4] p-3 text-xs">
            <div className="flex items-center justify-between text-[#6e5628]">
              <span>累計尋寶：{state.treasurePulls ?? 0} 抽</span>
              <span className="font-semibold text-[#8f291e]">
                保底剩餘：{state.treasurePity ?? TREASURE_PITY_LIMIT} 抽必出神品+
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-[2px] bg-[#dfd0af]">
              <div
                className="h-full bg-gradient-to-r from-[#2d6a62] to-[#b83a2d] transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round(
                      ((TREASURE_PITY_LIMIT - (state.treasurePity ?? TREASURE_PITY_LIMIT)) /
                        TREASURE_PITY_LIMIT) *
                        100
                    )
                  )}%`,
                }}
              />
            </div>
          </div>

          <div className="mx-auto mt-5 grid max-w-md grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => pullTreasure(1)}
              className="min-h-[48px] rounded-[4px] border border-[#2d6a62] bg-[#e6f0ec] px-4 py-2 text-xs font-semibold text-[#1e4d47] hover:bg-[#d6e6e0]"
            >
              {(state.resources.exploreTokens ?? 0) >= 1
                ? '尋寶 1 次（耗 1 探寶令）'
                : `尋寶 1 次（${TREASURE_GACHA_COST_SINGLE_JADE} 仙玉）`}
            </button>
            <button
              type="button"
              onClick={() => pullTreasure(10)}
              className="min-h-[48px] rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-4 py-2 text-xs font-semibold text-[#faf5ea] hover:bg-[#9c2f23]"
            >
              {(state.resources.exploreTokens ?? 0) >= 10
                ? '十連尋寶（耗 10 探寶令）'
                : `十連尋寶（${formatNum(TREASURE_GACHA_COST_TEN_JADE)} 仙玉）`}
            </button>
          </div>
          <p className="mt-3 text-[11px] text-[#7b6c52]">
            亦可於「盛典 → 代金券豪禮 → 丹道與探寶禮包」購入探寶令，或於「天道 GM 後台」測試一鍵解鎖全古寶。
          </p>
        </section>
      )}
    </div>
  );
};
