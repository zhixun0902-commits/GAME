import React, { useState } from 'react';
import { BookOpen, Egg, FlaskConical, Home, PawPrint } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import { BUILDINGS_DATA } from '../data/buildings';
import { BEAST_BY_ID } from '../data/beasts';
import { RARITY_META } from '../data/rarities';
import {
  PILL_CATEGORY_LABELS,
  PILL_RESET_LIQUID_COST_VOUCHERS,
  PILLS_DATA,
} from '../data/pills';
import { SCHOOL_LABELS, SKILL_BY_ID, SKILLS_DATA } from '../data/skills';
import { formatNum, getBeastEffectiveStats, getBuildingUpgradeCost } from '../systems/gameLogic';
import { PillCategory, SkillSchool } from '../types/game';
import { SealStamp } from '../components/SealStamp';

type CaveSubTab = 'buildings' | 'alchemy' | 'skills' | 'beasts';

export const CavePage: React.FC = () => {
  const {
    state,
    stats,
    upgradeBuilding,
    upgradeSkill,
    toggleEquipSkill,
    hatchBeastEgg,
    feedBeast,
    evolveBeast,
    deployBeast,
    craftPill,
    consumePill,
    useCleanseLiquid,
    buyCleanseLiquid,
    selectBreakthroughPill,
  } = useGame();

  const [subTab, setSubTab] = useState<CaveSubTab>('buildings');
  const [schoolFilter, setSchoolFilter] = useState<SkillSchool | 'all'>('all');
  const [pillCat, setPillCat] = useState<PillCategory | 'all'>('all');

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 pb-24 pt-3 sm:px-5 lg:pt-5">
      {/* Sub-navigation segmented tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex max-w-full overflow-x-auto rounded-[4px] border border-[#726044]/25 bg-[#ebe2cf] p-1">
          {[
            { id: 'buildings' as const, label: '七大洞府', icon: Home },
            { id: 'alchemy' as const, label: '丹房煉丹', icon: FlaskConical },
            { id: 'skills' as const, label: '六派功法', icon: BookOpen },
            { id: 'beasts' as const, label: '靈獸園', icon: PawPrint },
          ].map(({ id, label, icon: Icon }) => {
            const active = subTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className={`flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[3px] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active ? 'bg-[#faf5ea] text-[#8f291e] shadow-sm' : 'text-[#525954] hover:text-[#1f2421]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
        <div className="hidden text-xs tabular-nums text-[#525954] sm:block">
          靈石 {formatNum(state.resources.spiritStones)} · 靈草 {formatNum(state.resources.herbs)} · 玄鐵 {formatNum(state.resources.ores)}
        </div>
      </div>

      {/* 7 Cave Mansion Buildings */}
      {subTab === 'buildings' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BUILDINGS_DATA.map((b) => {
            const level = state.buildings[b.id] ?? 1;
            const cost = getBuildingUpgradeCost(b.id, level);
            const isMax = level >= b.maxLevel;
            const canAfford = state.resources.spiritStones >= cost;

            return (
              <div key={b.id} className="scroll-panel flex flex-col justify-between rounded-[6px] p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-calligraphy text-2xl text-[#1f2421]">{b.name}</h3>
                      <div className="text-xs text-[#2d6a62]">{b.effectLabel}</div>
                    </div>
                    <SealStamp text={`Lv.${level}`} variant="jade" size="sm" />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#525954]">{b.shortDesc}</p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#726044]/15 pt-3">
                  <span className="text-xs tabular-nums text-[#525954]">
                    {isMax ? '已臻圓滿' : `消耗 ${formatNum(cost)} 靈石`}
                  </span>
                  <button
                    type="button"
                    onClick={() => upgradeBuilding(b.id)}
                    disabled={isMax || !canAfford}
                    className={`min-h-[38px] rounded-[4px] border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      !isMax && canAfford
                        ? 'border-[#2d6a62] bg-[#2d6a62] text-[#faf5ea] hover:bg-[#23544d]'
                        : 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                    }`}
                  >
                    {isMax ? '滿級' : '擴建'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Alchemy Room (丹房煉丹) */}
      {subTab === 'alchemy' && (
        <div className="space-y-4">
          <div className="scroll-panel-gold flex flex-wrap items-center justify-between gap-3 rounded-[6px] p-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <SealStamp text={`丹房 Lv.${state.buildings.alchemyRoom ?? 1}`} variant="gold" size="sm" />
                <h2 className="font-calligraphy text-2xl text-[#5c400e]">煉丹房・開爐凝丹</h2>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs tabular-nums text-[#6e5628]">
                <span>靈草 <strong>{formatNum(state.resources.herbs)}</strong></span>
                <span>靈石 <strong>{formatNum(state.resources.spiritStones)}</strong></span>
                <span>暴擊雙產率 <strong>{Math.min(45, 8 + (state.buildings.alchemyRoom ?? 1) * 3)}%</strong></span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-[4px] border border-[#a67c33]/40 bg-[#faf4e4] px-2.5 py-1.5 tabular-nums text-[#5c400e]">
                今日已服：<strong className="text-[#8f291e]">{state.dailyExpPillsUsed ?? 0}</strong> / {stats.dailyExpPillCap} 顆
              </span>
              {(state.resources.cleanseLiquid ?? 0) > 0 ? (
                <button
                  type="button"
                  onClick={useCleanseLiquid}
                  className="min-h-[36px] rounded-[4px] border border-[#2d6a62] bg-[#2d6a62] px-3 py-1 text-xs font-medium text-[#faf5ea] hover:bg-[#23544d]"
                >
                  洗髓清丹液重置（{state.resources.cleanseLiquid}）
                </button>
              ) : (
                <button
                  type="button"
                  onClick={buyCleanseLiquid}
                  className="min-h-[36px] rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-3 py-1 text-xs font-medium text-[#faf5ea] hover:bg-[#9c2f23]"
                >
                  購洗髓液（{PILL_RESET_LIQUID_COST_VOUCHERS}券）
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['all', 'exp', 'buff', 'breakthrough', 'stat'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPillCat(cat)}
                className={`min-h-[34px] rounded-[3px] border px-3 py-1 text-xs transition-colors ${
                  pillCat === cat
                    ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea]'
                    : 'border-[#726044]/25 bg-[#f7f2e7] text-[#3e4641] hover:bg-[#ebe2cf]'
                }`}
              >
                {cat === 'all' ? '全部丹方' : PILL_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {PILLS_DATA.filter((p) => pillCat === 'all' || p.category === pillCat).map((pill) => {
              const rMeta = RARITY_META[pill.rarity];
              const owned =
                pill.id === 'pill_pojing'
                  ? (state.pillInventory?.[pill.id] ?? state.resources.breakthroughPills)
                  : pill.id === 'pill_juqi'
                    ? (state.pillInventory?.[pill.id] ?? state.resources.cultivationPills)
                    : (state.pillInventory?.[pill.id] ?? 0);
              const statUsed = pill.category === 'stat' ? (state.statPillsUsed?.[pill.id] ?? 0) : 0;
              const isSelectedBt = pill.category === 'breakthrough' && (state.selectedBreakthroughPillId ?? 'pill_pojing') === pill.id;
              const canCraft1 = state.resources.herbs >= pill.herbCost && state.resources.spiritStones >= pill.stoneCost;
              const canCraft5 = state.resources.herbs >= pill.herbCost * 5 && state.resources.spiritStones >= pill.stoneCost * 5;
              const canCraft10 = state.resources.herbs >= pill.herbCost * 10 && state.resources.spiritStones >= pill.stoneCost * 10;

              return (
                <div
                  key={pill.id}
                  className={`scroll-panel flex flex-col justify-between rounded-[6px] p-4 ${rMeta.glowClass ?? ''}`}
                  style={{ borderColor: rMeta.border }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-calligraphy text-2xl" style={{ color: rMeta.color }}>
                            {pill.name}
                          </span>
                          <span className="rounded-[2px] border border-[#726044]/25 bg-[#f4ede0] px-1.5 py-0.5 text-[10px] text-[#5c5040]">
                            {pill.tierLabel}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#525954]">
                          {rMeta.label} · {PILL_CATEGORY_LABELS[pill.category]}
                        </div>
                      </div>
                      <div className="text-right text-[11px] tabular-nums">
                        <div className="font-semibold text-[#1f2421]">擁有 {owned}</div>
                        {pill.category === 'stat' && (
                          <div className="text-[#2d6a62]">已服 {statUsed}/{stats.statPillCap}</div>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#525954]">{pill.desc}</p>
                    <div className="mt-2 text-[11px] tabular-nums text-[#6e5628]">
                      單爐耗材：靈草 {pill.herbCost} · 靈石 {formatNum(pill.stoneCost)}
                    </div>
                  </div>

                  <div className="mt-3 space-y-2 border-t border-[#726044]/15 pt-2.5">
                    <div className="grid grid-cols-3 gap-1.5">
                      {([1, 5, 10] as const).map((cnt) => {
                        const ok = cnt === 1 ? canCraft1 : cnt === 5 ? canCraft5 : canCraft10;
                        return (
                          <button
                            key={cnt}
                            type="button"
                            disabled={!ok}
                            onClick={() => craftPill(pill.id, cnt)}
                            className={`min-h-[34px] rounded-[3px] border text-[11px] font-medium transition-colors ${
                              ok
                                ? 'border-[#2d6a62]/55 bg-[#e6f0ec] text-[#1e4d47] hover:bg-[#d5e5de]'
                                : 'cursor-not-allowed border-[#726044]/20 bg-[#ebe4d4] text-[#7b8079]'
                            }`}
                          >
                            煉製 ×{cnt}
                          </button>
                        );
                      })}
                    </div>

                    {pill.category === 'breakthrough' ? (
                      <button
                        type="button"
                        onClick={() => selectBreakthroughPill(pill.id)}
                        className={`min-h-[36px] w-full rounded-[4px] border text-xs font-medium ${
                          isSelectedBt
                            ? 'border-[#a67c33] bg-[#fbf2dd] text-[#6d4e15]'
                            : 'border-[#726044]/30 bg-[#f7f2e7] text-[#3e4641] hover:bg-[#ebe2cf]'
                        }`}
                      >
                        {isSelectedBt ? '已設為突破默認丹藥' : '設為突破默認丹藥'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={owned <= 0}
                        onClick={() => consumePill(pill.id)}
                        className={`min-h-[36px] w-full rounded-[4px] border text-xs font-medium ${
                          owned > 0
                            ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                            : 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                        }`}
                      >
                        服用 1 顆
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6 Schools Skills */}
      {subTab === 'skills' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'sword', 'body', 'magic', 'alchemy', 'talisman', 'ancient'] as const).map((sch) => (
              <button
                key={sch}
                type="button"
                onClick={() => setSchoolFilter(sch)}
                className={`min-h-[34px] rounded-[3px] border px-3 py-1 text-xs transition-colors ${
                  schoolFilter === sch
                    ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea]'
                    : 'border-[#726044]/25 bg-[#f7f2e7] text-[#3e4641] hover:bg-[#ebe2cf]'
                }`}
              >
                {sch === 'all' ? '全部流派' : SCHOOL_LABELS[sch]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {SKILLS_DATA.filter((sk) => schoolFilter === 'all' || sk.school === schoolFilter).map((sk) => {
              const owned = state.skills.find((o) => o.id === sk.id);
              const rMeta = RARITY_META[sk.rarity];
              const upCost = owned ? Math.round(sk.upgradeCostBase * Math.pow(1.45, owned.level - 1)) : 0;

              return (
                <div
                  key={sk.id}
                  className={`scroll-panel flex flex-col justify-between rounded-[6px] p-4 ${
                    !owned ? 'opacity-72' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-calligraphy text-2xl text-[#1f2421]">{sk.name}</span>
                          <span className="text-xs" style={{ color: rMeta.color }}>
                            {rMeta.label} · {sk.schoolName}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#525954]">{sk.desc}</p>
                      </div>
                      {owned && (
                        <SealStamp
                          text={owned.equipped ? '已裝備' : `Lv.${owned.level}`}
                          variant={owned.equipped ? 'solid' : 'outline'}
                          size="xs"
                        />
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#3e4641]">
                      {sk.passiveAtkPct > 0 && <span>攻擊 +{sk.passiveAtkPct}%</span>}
                      {sk.passiveHpPct > 0 && <span>氣血 +{sk.passiveHpPct}%</span>}
                      {sk.passiveDefPct > 0 && <span>防禦 +{sk.passiveDefPct}%</span>}
                      <span>吐納 +{sk.passiveQiPct}%</span>
                      <span className="text-[#8f291e]">消耗靈力 {sk.activeCostMp}</span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-end gap-2 border-t border-[#726044]/15 pt-3">
                    {owned ? (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleEquipSkill(sk.id)}
                          className={`min-h-[36px] rounded-[4px] border px-3 py-1 text-xs font-medium ${
                            owned.equipped
                              ? 'border-[#726044]/35 bg-[#ebe2cf] text-[#3e4641]'
                              : 'border-[#2d6a62]/50 bg-[#e6f0ec] text-[#1e4d47]'
                          }`}
                        >
                          {owned.equipped ? '卸下' : '上陣'}
                        </button>
                        <button
                          type="button"
                          onClick={() => upgradeSkill(sk.id)}
                          className="min-h-[36px] rounded-[4px] border border-[#a67c33] bg-[#a67c33] px-3 py-1 text-xs font-medium text-[#faf5ea] hover:bg-[#8f6826]"
                        >
                          參悟（{formatNum(upCost)} 靈石）
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-[#7b8079]">可於劍塚尋仙或天道 GM 獲得</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="text-xs text-[#525954]">
            目前上陣功法：{state.skills.filter((s) => s.equipped).map((s) => SKILL_BY_ID[s.id]?.name).join('、') || '無'}（最多 3 門）
          </div>
        </div>
      )}

      {/* Spirit Beast Garden */}
      {subTab === 'beasts' && (
        <div className="space-y-4">
          <div className="scroll-panel-gold flex flex-wrap items-center justify-between gap-3 rounded-[6px] p-4">
            <div className="flex items-center gap-3">
              <Egg className="h-7 w-7 text-[#8f6514]" />
              <div>
                <div className="font-calligraphy text-2xl text-[#5d4211]">靈獸孵化池</div>
                <div className="text-xs text-[#6f5a33]">
                  靈獸蛋餘 <strong className="tabular-nums">{state.resources.beastEggs}</strong> 枚 · 口糧餘{' '}
                  <strong className="tabular-nums">{state.resources.beastFeed}</strong> 份
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={hatchBeastEgg}
              className="min-h-[42px] rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-4 py-2 text-xs font-medium text-[#faf5ea] hover:bg-[#9c2f23]"
            >
              孵化靈獸蛋
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {state.beasts.map((b) => {
              const def = BEAST_BY_ID[b.defId];
              if (!def) return null;
              const rMeta = RARITY_META[def.rarity];
              const bs = getBeastEffectiveStats(b, state.buildings.beastGarden ?? 1);
              return (
                <div key={b.uid} className="scroll-panel flex flex-col justify-between rounded-[6px] p-4">
                  <div className="flex gap-3">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-[#726044]/25 bg-[#f3ede0]">
                      {def.imageUrl ? (
                        <img
                          src={def.imageUrl}
                          alt={def.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain p-0.5"
                        />
                      ) : (
                        <span className="font-calligraphy text-3xl" style={{ color: rMeta.color }}>
                          {def.element}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-calligraphy text-2xl text-[#1f2421]">
                            {b.evolvedTier > 0 && def.evolveName ? def.evolveName : def.name}
                          </div>
                          <div className="text-xs" style={{ color: rMeta.color }}>
                            {rMeta.label} · {def.element}系 · Lv.{b.level} · {b.evolvedTier} 階
                          </div>
                        </div>
                        {b.deployed && <SealStamp text="出戰" size="xs" />}
                      </div>
                      <p className="mt-1 text-xs text-[#525954]">{def.skillName}：{def.skillDesc}</p>
                      <div className="mt-1.5 flex gap-3 text-[11px] tabular-nums text-[#3e4641]">
                        <span>攻 {formatNum(bs.atk)}</span>
                        <span>血 {formatNum(bs.hp)}</span>
                        <span>防 {formatNum(bs.def)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-[#726044]/15 pt-3">
                    <button
                      type="button"
                      onClick={() => feedBeast(b.uid)}
                      className="min-h-[36px] rounded-[4px] border border-[#726044]/30 bg-[#f7f2e7] px-3 py-1 text-xs text-[#3e4641] hover:bg-[#ebe2cf]"
                    >
                      餵養（10 口糧）
                    </button>
                    <button
                      type="button"
                      onClick={() => evolveBeast(b.uid)}
                      className="min-h-[36px] rounded-[4px] border border-[#a67c33]/50 bg-[#fbf2dd] px-3 py-1 text-xs text-[#845f1c] hover:bg-[#f2e2b4]"
                    >
                      進化（{formatNum(1500 * (b.evolvedTier + 1))}）
                    </button>
                    {!b.deployed && (
                      <button
                        type="button"
                        onClick={() => deployBeast(b.uid)}
                        className="min-h-[36px] rounded-[4px] border border-[#2d6a62] bg-[#2d6a62] px-3 py-1 text-xs text-[#faf5ea] hover:bg-[#23544d]"
                      >
                        出戰
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
