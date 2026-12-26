import React, { useMemo, useState } from 'react';
import { ArrowRight, Lock, Play, Sparkles, Swords, X } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import {
  DIVINE_POWER_BY_ID,
  DIVINE_POWER_MAX_LEVEL,
  DIVINE_POWER_PATH_THEMES,
  DIVINE_POWER_SLOT_LABELS,
  DIVINE_POWERS_LIST,
  getDefaultEquippedSkills,
  getDivinePowerUpgradeCost,
  getEffectivePath,
  getLinkedGuBaoResonancePct,
  isDivinePowerUnlocked,
  sanitizeDaoFeastState,
} from '../data/divinePowers';
import {
  getSkillComboBonusMultiplier,
  simulateSkillCombo,
  SkillComboResult,
} from '../utils/skillEngine';
import { REALM_STAGES } from '../data/realms';
import { SECONDARY_PATH_UNLOCK_REALM_INDEX } from '../data/paths';
import { formatNum } from '../systems/gameLogic';

interface DivinePowerPanelProps {
  onClose: () => void;
  onGoDaoFeast?: () => void;
}

const SLOT_TITLES = ['起手式', '銜接技', '爆發終結'];

export const DivinePowerPanel: React.FC<DivinePowerPanelProps> = ({ onClose, onGoDaoFeast }) => {
  const { state, stats, equipDivinePower, upgradeDivinePower } = useGame();
  const effectivePath = getEffectivePath(state.cultivationPath);
  const pathTheme = DIVINE_POWER_PATH_THEMES[effectivePath];
  const equipped = state.equippedSkills ?? getDefaultEquippedSkills(effectivePath);
  const skillLevels = state.skillLevels ?? {};
  const daoPoints = state.daoPoints ?? 0;
  const feast = sanitizeDaoFeastState(state.daoFeast);
  const canCrossPath = state.realmIndex >= 12; // 金丹期起開放 1 格異派輔修
  const activeSecondaryPath =
    state.realmIndex >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
    state.cultivationPath &&
    state.secondaryPath &&
    state.secondaryPath !== state.cultivationPath
      ? state.secondaryPath
      : null;
  const secondaryTheme = activeSecondaryPath
    ? DIVINE_POWER_PATH_THEMES[activeSecondaryPath]
    : null;

  const [filterMode, setFilterMode] = useState<'own' | 'all'>('own');
  const [selectedSlot, setSelectedSlot] = useState<0 | 1 | 2>(0);
  const [dummyResult, setDummyResult] = useState<SkillComboResult | null>(null);

  const comboSummary = useMemo(() => getSkillComboBonusMultiplier(state), [state]);
  const gubaoResonancePct = getLinkedGuBaoResonancePct(effectivePath, state);

  const visibleSkills = useMemo(() => {
    const list =
      filterMode === 'own'
        ? DIVINE_POWERS_LIST.filter((d) => d.path === effectivePath)
        : DIVINE_POWERS_LIST;
    return list;
  }, [filterMode, effectivePath]);

  const handleRunDummy = () => {
    const stage = REALM_STAGES[state.realmIndex] ?? REALM_STAGES[0];
    const dummyEnemy = {
      maxHp: Math.round(stats.maxHp * 1.45),
      atk: Math.round(stage.baseStats.atk * 0.9),
      def: Math.round(stage.baseStats.def * 0.85),
    };
    const res = simulateSkillCombo(
      {
        maxHp: stats.maxHp,
        atk: stats.atk,
        def: stats.def,
        crit: stats.crit,
        critDmg: stats.critDmg,
      },
      dummyEnemy,
      equipped,
      skillLevels,
      effectivePath,
      6
    );
    setDummyResult(res);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18161a]/70 p-2.5 backdrop-blur-[2px] sm:p-4">
      <div className="scroll-panel flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[8px] border border-[#a67c33]/55 shadow-2xl">
        {/* Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b border-[#726044]/25 px-4 py-3"
          style={{ background: pathTheme.bgGradient }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-[5px] border font-calligraphy text-2xl shadow-sm"
              style={{
                borderColor: pathTheme.borderColor,
                backgroundColor: '#fffaf0',
                color: pathTheme.color,
              }}
            >
              {pathTheme.sealChar}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-calligraphy text-2xl" style={{ color: pathTheme.color }}>
                  {state.cultivationPath ? `${pathTheme.name}神通` : '流派神通（暫以劍道示範）'}
                </h2>
                <span
                  className="rounded-[3px] border px-2 py-0.5 text-[11px] font-medium"
                  style={{
                    backgroundColor: pathTheme.badgeBg,
                    borderColor: pathTheme.borderColor,
                    color: pathTheme.color,
                  }}
                >
                  狀態：{pathTheme.statusName}
                </span>
                {secondaryTheme && (
                  <span
                    className="rounded-[3px] border px-2 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: secondaryTheme.badgeBg,
                      borderColor: secondaryTheme.borderColor,
                      color: secondaryTheme.color,
                    }}
                  >
                    輔修：{secondaryTheme.name}
                  </span>
                )}
                {gubaoResonancePct > 0 && (
                  <span className="rounded-[3px] border border-[#a67c33]/50 bg-[#fdf2d6] px-2 py-0.5 text-[11px] font-semibold text-[#8a5d10]">
                    {pathTheme.linkedGuBaoName}共鳴 +{gubaoResonancePct}%
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[11px] text-[#525954]">
                悟道點：<strong className="tabular-nums text-[#8f291e]">{daoPoints}</strong> · 靈石：
                <strong className="tabular-nums text-[#2d6a62]">{formatNum(state.resources.spiritStones)}</strong> ·{' '}
                {canCrossPath ? '已開放 1 格異派輔修' : '金丹期開放 1 格異派輔修'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉神通面板"
            className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#726044]/30 bg-[#faf5ea] text-[#525954] hover:bg-[#ebe2cf]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {/* 1. 3-slot Combo Chain */}
          <section className="rounded-[6px] border border-[#a67c33]/40 bg-[#faf4e4] p-3.5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-semibold text-[#5c400e]">
                <Swords className="h-4 w-4 text-[#8f291e]" />
                <span>三格連招槽（點擊選中目標槽位後於書庫裝配）</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="rounded-[3px] border border-[#2d6a62]/35 bg-[#e6f0ec] px-2 py-0.5 text-[#1e4d47]">
                  {comboSummary.synergyLabel}
                </span>
                <span className="rounded-[3px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-2 py-0.5 font-semibold tabular-nums text-[#8f291e]">
                  期望倍率 ×{comboSummary.multiplier}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
              {([0, 1, 2] as const).map((slotIdx) => {
                const sid = equipped[slotIdx];
                const def = sid ? DIVINE_POWER_BY_ID[sid] : undefined;
                const dTheme = def ? DIVINE_POWER_PATH_THEMES[def.path] : null;
                const isSelected = selectedSlot === slotIdx;
                const isCross = Boolean(def && def.path !== effectivePath);
                const isSecondarySlot = Boolean(def && activeSecondaryPath && def.path === activeSecondaryPath);
                const lvl = def ? Math.max(1, skillLevels[def.id] ?? 1) : 1;

                return (
                  <React.Fragment key={slotIdx}>
                    <button
                      type="button"
                      onClick={() => setSelectedSlot(slotIdx)}
                      className={`flex min-h-[78px] w-full flex-col justify-between rounded-[5px] border p-2.5 text-left transition-all ${
                        isSelected
                          ? 'ring-2 ring-[#8f291e] shadow-sm'
                          : 'hover:border-[#a67c33]/65'
                      }`}
                      style={{
                        background: def && dTheme ? dTheme.bgGradient : '#f1ebdd',
                        borderColor: def && dTheme ? dTheme.borderColor : 'rgba(114,96,68,0.28)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px]">
                        <span className="font-semibold text-[#6e5628]">
                          槽位 {slotIdx + 1} · {SLOT_TITLES[slotIdx]}
                        </span>
                        {isCross && (
                          <span
                            className={`rounded-[2px] border px-1 text-[9px] font-semibold ${
                              isSecondarySlot
                                ? 'border-[#a67c33]/50 bg-[#fbf2dd] text-[#6e4910]'
                                : 'border-[#b83a2d]/40 bg-[#faece8] text-[#8f291e]'
                            }`}
                          >
                            {isSecondarySlot ? '輔修' : '異派輔修'}
                          </span>
                        )}
                      </div>

                      {def && dTheme ? (
                        <div className="mt-1 flex items-center gap-2">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border bg-white/80 font-calligraphy text-lg"
                            style={{ borderColor: dTheme.borderColor, color: dTheme.color }}
                          >
                            {def.sealChar}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold" style={{ color: dTheme.color }}>
                              {def.name} <span className="font-normal text-[#525954]">Lv.{lvl}</span>
                            </div>
                            <div className="text-[10px] text-[#525954]">
                              {Math.round(def.baseMultiplier * (1 + (lvl - 1) * 0.08) * 100)}% ATK · {def.statusTag}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2 text-xs text-[#7b8079]">待裝配（點擊下方書庫裝入）</div>
                      )}
                    </button>

                    {slotIdx < 2 && (
                      <ArrowRight className="mx-auto hidden h-4 w-4 text-[#a67c33] md:block" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Dummy Training trigger */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#a67c33]/20 pt-2.5">
              <span className="text-[11px] text-[#6e5628]">
                循環順序：槽位 1 → 2 → 3 → 1…（最多模擬 6 回合）
              </span>
              <button
                type="button"
                onClick={handleRunDummy}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-3 py-1 text-xs font-semibold text-[#faf5ea] hover:bg-[#9c2f23]"
              >
                <Play className="h-3.5 w-3.5" />
                <span>木人樁演練（6 回合試招）</span>
              </button>
            </div>
          </section>

          {/* 2. Dummy Training Scroll Report */}
          {dummyResult && (
            <section className="rounded-[6px] border border-[#726044]/40 bg-[#f6efe0] p-3.5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#726044]/20 pb-2 text-xs">
                <span className="font-calligraphy text-xl text-[#5c400e]">木人樁演練戰報</span>
                <div className="flex flex-wrap gap-2 text-[11px] tabular-nums">
                  <span className="rounded-[2px] bg-[#faece8] px-2 py-0.5 font-semibold text-[#8f291e]">
                    總傷 {formatNum(dummyResult.totalDamage)}
                  </span>
                  <span className="rounded-[2px] bg-[#e6f0ec] px-2 py-0.5 text-[#1e4d47]">
                    平均倍率 ×{dummyResult.avgCycleMultiplier}
                  </span>
                  <span className="rounded-[2px] bg-[#e4ebf5] px-2 py-0.5 text-[#2c4e7e]">
                    護盾峰值 {formatNum(dummyResult.shieldPeak)}
                  </span>
                  <span className="rounded-[2px] bg-[#fdf2d6] px-2 py-0.5 font-semibold text-[#8a5d10]">
                    {dummyResult.won ? '演練破樁成功' : '演練未竟全功'}
                  </span>
                </div>
              </div>
              <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1 text-[11px]">
                {dummyResult.logs.map((line) => (
                  <div
                    key={line.round}
                    className="flex flex-wrap items-center justify-between gap-1.5 rounded-[3px] border border-[#726044]/15 bg-[#fbf8f1] px-2.5 py-1.5"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[#1f2421]">
                        第 {line.round} 回合・【{line.skillName}】
                      </span>
                      {line.isCrossPath && (
                        <span className="ml-1 text-[10px] text-[#8f291e]">(異派)</span>
                      )}
                      {line.isCrit && (
                        <span className="ml-1 font-semibold text-[#b83a2d]">暴擊!</span>
                      )}
                      <span className="ml-1.5 tabular-nums text-[#3e4641]">
                        造成 <strong className="text-[#8f291e]">{formatNum(line.damage)}</strong>
                        {line.enemyDamage > 0 && `，承傷 ${formatNum(line.enemyDamage)}`}
                      </span>
                    </div>
                    {line.highlightTags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {line.highlightTags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-[2px] border border-[#a67c33]/40 bg-[#fdf2d6] px-1.5 py-0 text-[10px] font-semibold text-[#8a5d10]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 3. Filter Tabs & Skill Library */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-[4px] border border-[#726044]/25 bg-[#ebe2cf] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setFilterMode('own')}
                className={`rounded-[3px] px-3 py-1.5 font-medium ${
                  filterMode === 'own' ? 'bg-[#faf5ea] text-[#8f291e] shadow-sm' : 'text-[#525954]'
                }`}
              >
                本流派（5 招）
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`rounded-[3px] px-3 py-1.5 font-medium ${
                  filterMode === 'all' ? 'bg-[#faf5ea] text-[#8f291e] shadow-sm' : 'text-[#525954]'
                }`}
              >
                全流派（金丹開放輔修）
              </button>
            </div>
            <span className="text-[11px] text-[#6e5628]">
              當前目標槽位：<strong>槽位 {selectedSlot + 1}（{SLOT_TITLES[selectedSlot]}）</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visibleSkills.map((def) => {
              const dTheme = DIVINE_POWER_PATH_THEMES[def.path];
              const unlocked = isDivinePowerUnlocked(def, state);
              const lvl = Math.max(1, skillLevels[def.id] ?? 1);
              const isEquippedInIdx = equipped.indexOf(def.id);
              const cost = getDivinePowerUpgradeCost(def, lvl);
              const canAfford = daoPoints >= cost.daoPoints || state.resources.spiritStones >= cost.spiritStones;
              const isTranscendent = def.rarity === 'transcendent';
              const isCross = def.path !== effectivePath;
              const isSecondaryMatch = Boolean(activeSecondaryPath && def.path === activeSecondaryPath);
              const canEquipSecondaryBurst = isSecondaryMatch && !isTranscendent;
              const crossLocked =
                isCross &&
                (!canCrossPath ||
                  (!canEquipSecondaryBurst && def.slotType !== 'opener' && def.slotType !== 'link'));

              return (
                <div
                  key={def.id}
                  className={`flex flex-col justify-between rounded-[6px] border p-3 transition-all ${
                    isTranscendent
                      ? unlocked
                        ? 'shadow-md'
                        : 'opacity-95'
                      : unlocked
                        ? ''
                        : 'grayscale-[0.85] opacity-75'
                  }`}
                  style={{
                    background: isTranscendent
                      ? unlocked
                        ? 'linear-gradient(145deg, #fff6df 0%, #f5dfb0 100%)'
                        : 'linear-gradient(145deg, #f9f2e4 0%, #ece0c9 100%)'
                      : unlocked
                        ? dTheme.bgGradient
                        : '#ebe7df',
                    borderColor: isTranscendent
                      ? unlocked
                        ? '#b83a2d'
                        : 'rgba(184, 58, 45, 0.45)'
                      : unlocked
                        ? dTheme.borderColor
                        : 'rgba(114,96,68,0.28)',
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[5px] border bg-white/80 font-calligraphy text-2xl"
                          style={{
                            borderColor: isTranscendent
                              ? '#b83a2d'
                              : unlocked
                                ? dTheme.borderColor
                                : '#b4b0a7',
                            color: isTranscendent ? '#8f291e' : unlocked ? dTheme.color : '#686660',
                          }}
                        >
                          {def.sealChar}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="font-calligraphy text-xl leading-none"
                              style={{ color: unlocked ? dTheme.color : '#54534e' }}
                            >
                              {def.name}
                            </span>
                            <span className="rounded-[2px] border border-[#726044]/25 bg-white/60 px-1.5 py-0 text-[10px] text-[#525954]">
                              {DIVINE_POWER_SLOT_LABELS[def.slotType]}
                            </span>
                            {isCross && (
                              <span
                                className={`rounded-[2px] border px-1 text-[9px] ${
                                  isSecondaryMatch
                                    ? 'border-[#a67c33]/45 bg-[#fbf2dd] text-[#6e4910]'
                                    : 'border-[#b83a2d]/35 bg-[#faece8] text-[#8f291e]'
                                }`}
                              >
                                {isSecondaryMatch ? `輔修·${dTheme.name}` : dTheme.name}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-[10px] text-[#525954]">
                            {unlocked ? `Lv.${lvl} / ${DIVINE_POWER_MAX_LEVEL} · ` : ''}
                            {Math.round(def.baseMultiplier * (1 + (lvl - 1) * 0.08) * 100)}% ATK · 狀態【{def.statusTag}】
                          </div>
                        </div>
                      </div>
                      {!unlocked && <Lock className="h-4 w-4 shrink-0 text-[#7b8079]" />}
                    </div>

                    <p className="mt-2 text-[11px] leading-relaxed text-[#3e4641]">{def.effectDesc}</p>
                  </div>

                  {unlocked ? (
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#726044]/15 pt-2 text-[11px]">
                      <button
                        type="button"
                        disabled={lvl >= DIVINE_POWER_MAX_LEVEL || !canAfford}
                        onClick={() => upgradeDivinePower(def.id)}
                        className={`inline-flex min-h-[30px] items-center gap-1 rounded-[3px] border px-2.5 py-0.5 font-medium ${
                          lvl >= DIVINE_POWER_MAX_LEVEL
                            ? 'cursor-not-allowed border-[#726044]/20 bg-[#e3dccb] text-[#7b8079]'
                            : canAfford
                              ? 'border-[#2d6a62]/60 bg-[#e6f0ec] text-[#1e4d47] hover:bg-[#d6e6e0]'
                              : 'cursor-not-allowed border-[#726044]/20 bg-[#e3dccb] text-[#7b8079]'
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>
                          {lvl >= DIVINE_POWER_MAX_LEVEL
                            ? '已滿級'
                            : daoPoints >= cost.daoPoints
                              ? `升級（${cost.daoPoints} 悟道）`
                              : `升級（${formatNum(cost.spiritStones)} 靈石）`}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={crossLocked}
                        onClick={() => equipDivinePower(selectedSlot, def.id)}
                        className={`min-h-[30px] rounded-[3px] border px-3 py-0.5 font-semibold ${
                          isEquippedInIdx === selectedSlot
                            ? 'border-[#a67c33] bg-[#fdf2d6] text-[#8a5d10]'
                            : crossLocked
                              ? 'cursor-not-allowed border-[#726044]/20 bg-[#e3dccb] text-[#7b8079]'
                              : 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                        }`}
                      >
                        {isEquippedInIdx === selectedSlot
                          ? `已裝於槽 ${selectedSlot + 1}`
                          : crossLocked
                            ? isCross && !canCrossPath
                              ? '金丹開放輔修'
                              : isSecondaryMatch && isTranscendent
                                ? '聖階限本流派'
                                : '僅限起手/銜接'
                            : `裝入槽 ${selectedSlot + 1}`}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#726044]/15 pt-2 text-[10px] text-[#6a6862]">
                      <span>
                        解鎖條件：{def.unlockHint}
                        {isTranscendent && (
                          <strong className="ml-1 text-[#8f291e]">
                            {feast.seals > 0
                              ? `（已有印璽 ×${feast.seals}，可前往請法）`
                              : `（香火 ${formatNum(feast.incense)} / 18,888）`}
                          </strong>
                        )}
                      </span>
                      {isTranscendent && onGoDaoFeast && (
                        <button
                          type="button"
                          onClick={onGoDaoFeast}
                          className="shrink-0 rounded-[3px] border border-[#8f291e] bg-[#b83a2d] px-2.5 py-1 text-[10px] font-semibold text-[#faf5ea] hover:bg-[#9c2f23]"
                        >
                          前往鴻蒙焚香
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
