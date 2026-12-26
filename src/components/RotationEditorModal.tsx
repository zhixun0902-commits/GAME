import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, RotateCcw, Sparkles, Swords, X } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import {
  ACTIVE_TREASURES_LIST,
  getDivinePowerCooldown,
  getRotationEntryMeta,
  isActiveTreasureUnlocked,
  ROTATION_PRESET_META,
  ROTATION_PRESET_ORDER,
  ROTATION_SLOT_COUNT,
  sanitizeRotationPresets,
} from '../data/rotation';
import {
  DIVINE_POWER_PATH_THEMES,
  DIVINE_POWER_SLOT_LABELS,
  DIVINE_POWERS_LIST,
  getEffectivePath,
  isDivinePowerUnlocked,
} from '../data/divinePowers';
import { SECONDARY_PATH_UNLOCK_REALM_INDEX } from '../data/paths';
import { RotationPresetId, RotationSlotEntry } from '../types/game';
import { SealStamp } from './SealStamp';

export const RotationEditorModal: React.FC = () => {
  const {
    state,
    showRotationEditor,
    closeRotationEditor,
    setActiveRotationPreset,
    setRotationSlot,
    swapRotationSlotOrder,
    resetRotationPresetRecommended,
  } = useGame();

  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const [swapAnchor, setSwapAnchor] = useState<number | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [poolTab, setPoolTab] = useState<'main' | 'sub' | 'treasure'>('main');

  const activePreset: RotationPresetId = state.activeRotationPreset ?? 'burst';
  const presets = useMemo(
    () => sanitizeRotationPresets(state.rotationPresets, state),
    [state]
  );
  const slots = presets[activePreset] ?? new Array(ROTATION_SLOT_COUNT).fill(null);

  const mainPath = getEffectivePath(state.cultivationPath);
  const mainTheme = DIVINE_POWER_PATH_THEMES[mainPath];
  const subPath =
    state.realmIndex >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
    state.cultivationPath &&
    state.secondaryPath &&
    state.secondaryPath !== state.cultivationPath
      ? state.secondaryPath
      : null;
  const subTheme = subPath ? DIVINE_POWER_PATH_THEMES[subPath] : null;

  if (!showRotationEditor) return null;

  const handleSlotTap = (idx: number) => {
    if (swapAnchor !== null) {
      if (swapAnchor !== idx) {
        swapRotationSlotOrder(activePreset, swapAnchor, idx);
      }
      setSwapAnchor(null);
      setSelectedSlot(idx);
      return;
    }
    setSelectedSlot(idx);
  };

  const handleAssignEntry = (entry: RotationSlotEntry) => {
    setRotationSlot(activePreset, selectedSlot, entry);
  };

  const mainPowers = DIVINE_POWERS_LIST.filter((d) => d.path === mainPath);
  const subPowers = subPath
    ? DIVINE_POWERS_LIST.filter((d) => d.path === subPath && d.rarity !== 'transcendent')
    : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="六格出手軸編排"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2421]/68 p-2.5 backdrop-blur-sm sm:p-4"
      onClick={closeRotationEditor}
    >
      <div
        className="animate-sheet-up flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[8px] border border-[#a67c33]/45 bg-[#F4EFE6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-[#726044]/25 bg-[#ebe2cf] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <SealStamp text="出手軸" variant="solid" size="sm" />
            <div>
              <h2 className="font-calligraphy text-2xl text-[#1f2421] sm:text-3xl">
                神通×法寶・六格出手軸
              </h2>
              <p className="mt-0.5 text-[11px] text-[#525954]">
                依 1→6 順位循環施放（自動跳過冷卻）；調整先後可改變破盾／共鳴時機，不虛增面板戰力。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeRotationEditor}
            aria-label="關閉出手軸編輯器"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#525954] hover:bg-[#1f2421]/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto overflow-x-hidden p-3 sm:p-5">
          {/* Preset Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex rounded-[4px] border border-[#726044]/30 bg-[#e6dcc6] p-0.5">
              {ROTATION_PRESET_ORDER.map((pid) => {
                const meta = ROTATION_PRESET_META[pid];
                const active = activePreset === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => {
                      setActiveRotationPreset(pid);
                      setSwapAnchor(null);
                    }}
                    className={`min-h-[34px] rounded-[3px] px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#b83a2d] text-[#faf5ea] shadow-sm'
                        : 'text-[#525954] hover:text-[#1f2421]'
                    }`}
                  >
                    {meta.label}軸
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSwapAnchor((cur) => (cur === selectedSlot ? null : selectedSlot))}
                className={`min-h-[32px] rounded-[4px] border px-2.5 text-[11px] font-medium transition-colors ${
                  swapAnchor !== null
                    ? 'border-[#b83a2d] bg-[#fdf0e1] text-[#8f291e]'
                    : 'border-[#726044]/30 bg-[#faf6ec] text-[#3e4641] hover:bg-[#ebe2cf]'
                }`}
              >
                {swapAnchor !== null ? `點選目標格對調（自 #${swapAnchor + 1}）` : '點選交換位置'}
              </button>
              <button
                type="button"
                onClick={() => resetRotationPresetRecommended(activePreset)}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-[4px] border border-[#a67c33]/45 bg-[#fbf2dd] px-2.5 text-[11px] font-medium text-[#6e4910] hover:bg-[#f2e2b4]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>推薦配置</span>
              </button>
            </div>
          </div>

          <div className="text-[11px] text-[#6e5628]">
            當前方案：<strong>{ROTATION_PRESET_META[activePreset].label}</strong> ·{' '}
            {ROTATION_PRESET_META[activePreset].shortDesc}
          </div>

          {/* 6-Slot Sequence Bar */}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {slots.slice(0, ROTATION_SLOT_COUNT).map((entry, idx) => {
              const meta = getRotationEntryMeta(entry);
              const isSelected = selectedSlot === idx;
              const isSwapSrc = swapAnchor === idx;
              return (
                <div
                  key={idx}
                  draggable
                  onDragStart={() => setDragFrom(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragFrom !== null && dragFrom !== idx) {
                      swapRotationSlotOrder(activePreset, dragFrom, idx);
                    }
                    setDragFrom(null);
                  }}
                  className={`flex min-w-0 flex-col rounded-[6px] border p-1.5 transition-all ${
                    isSwapSrc
                      ? 'border-[#b83a2d] bg-[#fdf0e1] ring-2 ring-[#b83a2d]/50'
                      : isSelected
                        ? 'border-[#8f291e] bg-[#fbf6ea] ring-2 ring-[#b83a2d]/35'
                        : 'border-[#726044]/25 bg-[#faf6ec]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSlotTap(idx)}
                    className="flex min-h-[76px] w-full flex-col items-center justify-between text-center"
                  >
                    <div className="flex w-full items-center justify-between text-[10px] tabular-nums text-[#6e5628]">
                      <span className="font-semibold">#{idx + 1}</span>
                      {meta && (
                        <span className="rounded-[2px] bg-[#ebe2cf] px-1 text-[9px] text-[#525954]">
                          CD{meta.cooldown}
                        </span>
                      )}
                    </div>
                    {meta ? (
                      <>
                        <div
                          className="my-1 flex h-8 w-8 items-center justify-center rounded-[4px] border font-calligraphy text-lg shadow-sm"
                          style={{
                            color: meta.color,
                            backgroundColor: meta.bgTint,
                            borderColor: meta.borderColor,
                          }}
                        >
                          {meta.sealChar}
                        </div>
                        <div className="w-full truncate text-[10px] font-semibold text-[#1f2421]">
                          {meta.shortName}
                        </div>
                        <div className="w-full truncate text-[9px]" style={{ color: meta.color }}>
                          {meta.kind === 'treasure'
                            ? '法寶'
                            : subPath && meta.path === subPath
                              ? '輔修'
                              : '主修'}
                        </div>
                      </>
                    ) : (
                      <div className="my-auto text-[10px] text-[#8a8376]">空槽位</div>
                    )}
                  </button>

                  {/* Quick move left/right */}
                  <div className="mt-1 flex items-center justify-between gap-1 border-t border-[#726044]/15 pt-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => swapRotationSlotOrder(activePreset, idx, idx - 1)}
                      aria-label={`槽 ${idx + 1} 左移`}
                      className="flex h-6 flex-1 items-center justify-center rounded-[3px] border border-[#726044]/20 bg-[#f4efe6] text-[#525954] hover:bg-[#e5dac2] disabled:opacity-30"
                    >
                      <ArrowLeft className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === ROTATION_SLOT_COUNT - 1}
                      onClick={() => swapRotationSlotOrder(activePreset, idx, idx + 1)}
                      aria-label={`槽 ${idx + 1} 右移`}
                      className="flex h-6 flex-1 items-center justify-center rounded-[3px] border border-[#726044]/20 bg-[#f4efe6] text-[#525954] hover:bg-[#e5dac2] disabled:opacity-30"
                    >
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pool Selector */}
          <div className="space-y-2.5 border-t border-[#726044]/20 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-[4px] border border-[#726044]/25 bg-[#e6dcc6] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setPoolTab('main')}
                  className={`rounded-[3px] px-2.5 py-1 font-medium ${
                    poolTab === 'main' ? 'bg-[#faf6ec] text-[#8f291e] shadow-sm' : 'text-[#525954]'
                  }`}
                >
                  主修・{mainTheme.name}
                </button>
                <button
                  type="button"
                  onClick={() => setPoolTab('sub')}
                  className={`rounded-[3px] px-2.5 py-1 font-medium ${
                    poolTab === 'sub' ? 'bg-[#faf6ec] text-[#8f291e] shadow-sm' : 'text-[#525954]'
                  }`}
                >
                  輔修{subTheme ? `・${subTheme.name}` : '（未開）'}
                </button>
                <button
                  type="button"
                  onClick={() => setPoolTab('treasure')}
                  className={`rounded-[3px] px-2.5 py-1 font-medium ${
                    poolTab === 'treasure' ? 'bg-[#faf6ec] text-[#8f291e] shadow-sm' : 'text-[#525954]'
                  }`}
                >
                  主動法寶
                </button>
              </div>
              <span className="text-[11px] text-[#6e5628]">
                點選填入：<strong>槽位 #{selectedSlot + 1}</strong>
              </span>
            </div>

            {poolTab === 'sub' && !subPath ? (
              <div className="rounded-[5px] border border-[#726044]/20 bg-[#faf6ec] p-4 text-center text-xs text-[#6e5628]">
                化神初期開闢【輔修】後，即可將輔修流派的非聖階神通編入六格出手軸，與主修交替施放觸發「<strong>共鳴觸發 +12%</strong>」！
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {poolTab === 'treasure'
                  ? ACTIVE_TREASURES_LIST.map((tr) => {
                      const unlocked = isActiveTreasureUnlocked(tr, state);
                      const inIdx = slots.findIndex((s) => s?.kind === 'treasure' && s.id === tr.id);
                      return (
                        <button
                          key={tr.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => handleAssignEntry({ kind: 'treasure', id: tr.id })}
                          className={`flex items-start justify-between gap-2 rounded-[5px] border p-2.5 text-left transition-colors ${
                            !unlocked
                              ? 'cursor-not-allowed border-[#726044]/20 bg-[#e8e0cf]/70 opacity-70'
                              : inIdx === selectedSlot
                                ? 'border-[#b83a2d] bg-[#fdf1e2]'
                                : 'border-[#a67c33]/40 bg-[#fbf4df] hover:bg-[#f5e6bd]'
                          }`}
                        >
                          <div className="flex min-w-0 items-start gap-2">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-[#a67c33]/50 bg-[#fffaf0] font-calligraphy text-lg text-[#8f6514]">
                              {tr.sealChar}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1 text-xs font-semibold text-[#5c400e]">
                                <span>{tr.name}</span>
                                <span className="rounded-[2px] bg-[#efe2be] px-1 text-[9px] font-normal">
                                  {tr.tag} · CD{tr.cooldown}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[10px] leading-snug text-[#5a4e39]">
                                {unlocked ? tr.desc : `解鎖：${tr.unlockHint}`}
                              </p>
                            </div>
                          </div>
                          {unlocked ? (
                            <span className="shrink-0 text-[10px] font-medium text-[#8f291e]">
                              {inIdx >= 0 ? `槽#${inIdx + 1}` : '填入'}
                            </span>
                          ) : (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-[#7b8079]" />
                          )}
                        </button>
                      );
                    })
                  : (poolTab === 'main' ? mainPowers : subPowers).map((dp) => {
                      const unlocked = isDivinePowerUnlocked(dp, state);
                      const dTheme = DIVINE_POWER_PATH_THEMES[dp.path];
                      const inIdx = slots.findIndex((s) => s?.kind === 'divine' && s.id === dp.id);
                      const cd = getDivinePowerCooldown(dp);
                      return (
                        <button
                          key={dp.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => handleAssignEntry({ kind: 'divine', id: dp.id })}
                          className={`flex items-start justify-between gap-2 rounded-[5px] border p-2.5 text-left transition-colors ${
                            !unlocked
                              ? 'cursor-not-allowed border-[#726044]/20 bg-[#e8e0cf]/70 opacity-70'
                              : inIdx === selectedSlot
                                ? 'border-[#b83a2d] ring-1 ring-[#b83a2d]/50'
                                : 'hover:brightness-[0.98]'
                          }`}
                          style={{
                            background: unlocked ? dTheme.bgGradient : undefined,
                            borderColor: unlocked ? dTheme.borderColor : undefined,
                          }}
                        >
                          <div className="flex min-w-0 items-start gap-2">
                            <span
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border bg-white/80 font-calligraphy text-lg"
                              style={{ borderColor: dTheme.borderColor, color: dTheme.color }}
                            >
                              {dp.sealChar}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1 text-xs font-semibold" style={{ color: dTheme.color }}>
                                <span>{dp.name}</span>
                                <span className="rounded-[2px] border border-[#726044]/20 bg-white/70 px-1 text-[9px] font-normal text-[#525954]">
                                  {DIVINE_POWER_SLOT_LABELS[dp.slotType]} · CD{cd}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[10px] leading-snug text-[#464b47]">
                                {unlocked ? dp.effectDesc : `解鎖：${dp.unlockHint}`}
                              </p>
                            </div>
                          </div>
                          {unlocked ? (
                            <span className="shrink-0 text-[10px] font-medium text-[#8f291e]">
                              {inIdx >= 0 ? `槽#${inIdx + 1}` : '填入'}
                            </span>
                          ) : (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-[#7b8079]" />
                          )}
                        </button>
                      );
                    })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#726044]/20 bg-[#ebe2cf] px-4 py-2.5 text-[11px] text-[#5c4e36]">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-[#a67c33]" />
            <span>支援點擊對調、左右箭頭與拖曳排序；戰鬥時自動即時套用。</span>
          </span>
          <button
            type="button"
            onClick={closeRotationEditor}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-4 text-xs font-medium text-[#faf5ea] hover:bg-[#9c2f23]"
          >
            <Swords className="h-3.5 w-3.5" />
            <span>完成編排</span>
          </button>
        </div>
      </div>
    </div>
  );
};
