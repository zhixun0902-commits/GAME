import React, { useEffect, useMemo, useState } from 'react';
import { Check, Compass, ShieldCheck, X } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import {
  CULTIVATION_PATHS,
  formatSecondaryPerkSummary,
  PATH_BY_ID,
  SECONDARY_PATH_SWITCH_COST_STONES,
  SECONDARY_PATH_UNLOCK_REALM_INDEX,
} from '../data/paths';
import { aggregateStats } from '../utils/statAggregator';
import { formatNum } from '../systems/gameLogic';
import { CultivationPathId } from '../types/game';
import { SealStamp } from './SealStamp';

export const SecondaryPathModal: React.FC = () => {
  const { state, showSecondaryPathChoice, closeSecondaryPathChoice, chooseSecondaryPath } = useGame();

  const pickInitial = (): CultivationPathId => {
    if (
      state.secondaryPath &&
      state.secondaryPath !== state.cultivationPath &&
      PATH_BY_ID[state.secondaryPath]
    ) {
      return state.secondaryPath;
    }
    const fallback = CULTIVATION_PATHS.find((p) => p.id !== state.cultivationPath);
    return fallback?.id ?? 'magic';
  };

  const [selectedId, setSelectedId] = useState<CultivationPathId>(pickInitial);

  useEffect(() => {
    if (showSecondaryPathChoice) {
      setSelectedId(pickInitial());
    }
  }, [showSecondaryPathChoice, state.cultivationPath, state.secondaryPath]);

  const basePower = useMemo(() => {
    if (!showSecondaryPathChoice) return 0;
    return aggregateStats({ ...state, secondaryPath: null }).final.combatPower;
  }, [showSecondaryPathChoice, state]);

  const { powerDeltaMap, sameRealmPowerDeltaMap } = useMemo(() => {
    const curMap: Partial<Record<CultivationPathId, number>> = {};
    const sameMap: Partial<Record<CultivationPathId, number>> = {};
    if (!showSecondaryPathChoice || basePower <= 0) {
      return { powerDeltaMap: curMap, sameRealmPowerDeltaMap: sameMap };
    }
    for (const p of CULTIVATION_PATHS) {
      if (p.id === state.cultivationPath) continue;
      const nextPower = aggregateStats({ ...state, secondaryPath: p.id }).final.combatPower;
      curMap[p.id] = Number((((nextPower - basePower) / basePower) * 100).toFixed(1));
      const samePower = aggregateStats({
        ...state,
        secondaryPath: p.id,
        secondaryRealmIndex: state.realmIndex,
        secondarySubLayer: state.realmSubLayer ?? 0,
      }).final.combatPower;
      sameMap[p.id] = Number((((samePower - basePower) / basePower) * 100).toFixed(1));
    }
    return { powerDeltaMap: curMap, sameRealmPowerDeltaMap: sameMap };
  }, [showSecondaryPathChoice, state, basePower]);

  if (!showSecondaryPathChoice) return null;

  const unlocked = state.realmIndex >= SECONDARY_PATH_UNLOCK_REALM_INDEX;
  const hasPrimary = Boolean(state.cultivationPath);
  const currentSecondary =
    state.secondaryPath && state.secondaryPath !== state.cultivationPath ? state.secondaryPath : null;
  const isSwitching = Boolean(currentSecondary);
  const canAffordSwitch = state.resources.spiritStones >= SECONDARY_PATH_SWITCH_COST_STONES;
  const selectedDef = PATH_BY_ID[selectedId] ?? CULTIVATION_PATHS[0];
  const isSelectedPrimary = selectedId === state.cultivationPath;
  const isSelectedCurrent = selectedId === currentSecondary;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="開闢輔修"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2421]/68 p-3 backdrop-blur-sm"
      onClick={closeSecondaryPathChoice}
    >
      <div
        className="animate-sheet-up flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[8px] border border-[#a67c33]/45 bg-[#f7f2e7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#726044]/20 bg-gradient-to-r from-[#efe6d4] via-[#f6eedb] to-[#efe6d4] px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-3">
            <SealStamp text="輔修" variant="gold" size="sm" />
            <div>
              <h2 className="font-calligraphy text-2xl tracking-wide text-[#1f2421] sm:text-3xl">
                化神元神・開闢輔修
              </h2>
              <p className="mt-0.5 text-xs text-[#525954]">
                輔修承繼 <strong className="tabular-nums text-[#8f291e]">50%</strong> 流派屬性與機制，並按輔修境界提供 <strong className="tabular-nums text-[#8f291e]">50%</strong> 基礎氣血攻防；修至與主修同境時可達主修一半戰力（修煉速度為該境正常速度 <strong className="tabular-nums text-[#2d6a62]">+40%</strong>）。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeSecondaryPathChoice}
            aria-label="關閉輔修視窗"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#525954] hover:bg-[#1f2421]/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Balance Notice */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#726044]/15 bg-[#f2ebda] px-4 py-2 text-[11px] text-[#5c4e36] sm:px-5">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#2d6a62]" />
            <span>
              境界稱謂僅依主修決定 · 輔修神通（非聖階）可自由裝入異派槽並觸發雙修共鳴 +6%
            </span>
          </div>
          <span className="tabular-nums text-[#6e5628]">
            {isSwitching
              ? `轉修消耗 ${formatNum(SECONDARY_PATH_SWITCH_COST_STONES)} 靈石（現有 ${formatNum(state.resources.spiritStones)}）`
              : '初次開闢免費'}
          </span>
        </div>

        {/* 5-Path Grid */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {CULTIVATION_PATHS.map((p) => {
              const isPrimary = p.id === state.cultivationPath;
              const isCurrent = p.id === currentSecondary;
              const active = !isPrimary && selectedId === p.id;
              const delta = powerDeltaMap[p.id];
              const sameRealmDelta = sameRealmPowerDeltaMap[p.id];
              const summary = formatSecondaryPerkSummary(p.id);

              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={isPrimary}
                  onClick={() => setSelectedId(p.id)}
                  aria-pressed={active}
                  className={`flex flex-col justify-between rounded-[6px] border p-3.5 text-left transition-all ${
                    isPrimary
                      ? 'cursor-not-allowed bg-[#ebe4d4]/75 opacity-65'
                      : active
                        ? 'shadow-md'
                        : 'bg-[#fbf8f1] hover:bg-[#f4eddc]'
                  }`}
                  style={{
                    borderColor: isPrimary
                      ? 'rgba(114, 96, 68, 0.24)'
                      : active
                        ? p.accentColor
                        : 'rgba(114, 96, 68, 0.24)',
                    backgroundColor: active ? p.bgTint : undefined,
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="font-calligraphy flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border text-xl"
                          style={{
                            borderColor: p.borderTint,
                            color: p.accentColor,
                            backgroundColor: '#faf6eb',
                          }}
                        >
                          {p.sealText}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-calligraphy text-xl text-[#1f2421]">{p.name}</span>
                            {isPrimary && (
                              <span className="rounded-[2px] border border-[#726044]/30 bg-[#f7f2e7] px-1.5 py-0 text-[10px] text-[#525954]">
                                當前主修（不可重複）
                              </span>
                            )}
                            {isCurrent && (
                              <span className="rounded-[2px] border border-[#2d6a62]/40 bg-[#e6f0ec] px-1.5 py-0 text-[10px] font-medium text-[#1e4d47]">
                                輔修中
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#525954]">{p.tagline}</div>
                        </div>
                      </div>
                      {active && (
                        <span
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#faf5ea]"
                          style={{ backgroundColor: p.accentColor }}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 space-y-1.5 border-t border-[#726044]/15 pt-2 text-[11px]">
                    <div className="font-medium" style={{ color: isPrimary ? '#525954' : p.accentColor }}>
                      {isPrimary ? '主修流派不可兼選為輔修' : summary}
                    </div>
                    {!isPrimary && delta !== undefined && (
                      <div className="flex items-center justify-between gap-2 text-[10px] tabular-nums text-[#6c5f48]">
                        <span>
                          當前預覽：
                          <strong className="ml-0.5 text-[#1e4d47]">
                            {delta >= 0 ? `+${delta}%` : `${delta}%`}
                          </strong>
                        </span>
                        {sameRealmDelta !== undefined && (
                          <span className="rounded-[2px] border border-[#a67c33]/40 bg-[#fbf0d4] px-1.5 py-0 text-[#785314]">
                            同境約 {sameRealmDelta >= 0 ? `+${sameRealmDelta}%` : `${sameRealmDelta}%`}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#726044]/20 bg-[#efe6d4]/75 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-1.5 text-xs text-[#525954]">
            <Compass className="h-3.5 w-3.5 text-[#8f6514]" />
            <span>
              主修：
              <strong style={{ color: state.cultivationPath ? PATH_BY_ID[state.cultivationPath].accentColor : '#525954' }}>
                {state.cultivationPath ? PATH_BY_ID[state.cultivationPath].name : '未選'}
              </strong>
              <span className="mx-1.5" aria-hidden="true">·</span>
              預選輔修：
              <strong style={{ color: selectedDef.accentColor }}>
                {isSelectedPrimary ? '不可重複' : selectedDef.name}
              </strong>
            </span>
          </div>
          <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
            {currentSecondary && (
              <button
                type="button"
                onClick={() => chooseSecondaryPath(null)}
                className="min-h-[40px] rounded-[4px] border border-[#726044]/35 bg-[#f7f2e7] px-3.5 text-xs font-medium text-[#6e5628] hover:bg-[#ebe2cf]"
              >
                散去輔修
              </button>
            )}
            <button
              type="button"
              onClick={closeSecondaryPathChoice}
              className="min-h-[40px] rounded-[4px] border border-[#726044]/30 bg-[#f7f2e7] px-3.5 text-xs font-medium text-[#525954] hover:bg-[#ebe2cf]"
            >
              稍後再議
            </button>
            <button
              type="button"
              disabled={
                !unlocked ||
                !hasPrimary ||
                isSelectedPrimary ||
                isSelectedCurrent ||
                (isSwitching && !canAffordSwitch)
              }
              onClick={() => chooseSecondaryPath(selectedId)}
              className="min-h-[40px] flex-1 rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-4 text-xs font-medium text-[#faf5ea] shadow-sm transition-colors hover:bg-[#9e2f23] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-initial sm:text-sm"
            >
              {isSelectedCurrent
                ? `目前輔修【${selectedDef.name}】`
                : isSwitching
                  ? `轉修【${selectedDef.name}】（${formatNum(SECONDARY_PATH_SWITCH_COST_STONES)} 靈石）`
                  : `開闢【${selectedDef.name}】輔修（免費）`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
