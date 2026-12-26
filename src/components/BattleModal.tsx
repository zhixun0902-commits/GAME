import React, { useEffect, useState } from 'react';
import { Bot, Heart, PawPrint, Shield, Sparkles, Swords, X } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import { BEAST_BY_ID } from '../data/beasts';
import { SKILL_BY_ID } from '../data/skills';
import { RARITY_META } from '../data/equipment';
import {
  getRotationEntryMeta,
  pickNextRotationSlot,
  ROTATION_PRESET_META,
  ROTATION_SLOT_COUNT,
} from '../data/rotation';
import { formatNum } from '../systems/gameLogic';
import { SealStamp } from './SealStamp';
import { BattleStage2D } from './BattleStage2D';

export const BattleModal: React.FC = () => {
  const { state, battle, battleAction, closeBattle } = useGame();
  const [speed, setSpeed] = useState<1 | 2 | 3>(1);
  const [autoMode, setAutoMode] = useState(false);

  const equippedSkills = state.skills.filter((s) => s.equipped).slice(0, 3);
  const deployedBeast = state.beasts.find((b) => b.deployed);
  const beastDef = deployedBeast ? BEAST_BY_ID[deployedBeast.defId] : undefined;

  // Reset auto battle cleanly when battle closes or finishes
  useEffect(() => {
    if (!battle || battle.phase !== 'active') {
      setAutoMode(false);
    }
  }, [battle?.phase, Boolean(battle)]);

  // Smart Auto-Battle Loop scaled by 1x / 2x / 3x speed — follows 6-slot rotation bar in order!
  useEffect(() => {
    if (!battle || battle.phase !== 'active' || !autoMode || battle.busy) return;
    const delayMs = speed === 3 ? 280 : speed === 2 ? 480 : 780;
    const timer = window.setTimeout(() => {
      const hasRotation = (battle.rotationSlots ?? []).some(Boolean);
      if (hasRotation) {
        battleAction('rotationStep');
        return;
      }
      const hpRatio = battle.playerHp / Math.max(1, battle.playerMaxHp);
      const artifactReady = (battle.artifactCooldown ?? 0) <= 0;

      if (hpRatio < 0.36) {
        const healSk = equippedSkills.find((sk) => {
          const d = SKILL_BY_ID[sk.id];
          return d?.activeEffect === 'heal' && battle.playerMp >= d.activeCostMp;
        });
        if (healSk) battleAction('skill', healSk.id);
        else battleAction('heal');
        return;
      }
      if (artifactReady) {
        battleAction('artifact');
        return;
      }
      if (beastDef && battle.playerMp >= 15) {
        battleAction('beast');
        return;
      }
      battleAction('attack');
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [battle, autoMode, speed, equippedSkills, beastDef, battleAction]);

  if (!battle) return null;

  const modeBadge =
    battle.mode === 'tower'
      ? '妖塔'
      : battle.mode === 'heartTower'
        ? '問心'
        : battle.mode === 'demonArray'
          ? '鎖妖'
          : battle.mode === 'worldBoss'
            ? '妖尊'
            : battle.mode === 'tribulation'
              ? '天劫'
              : battle.mode === 'outerDemon'
                ? '天魔'
                : battle.mode === 'ranking'
                  ? '仙榜'
                  : '歷練';

  const rotationSlots = battle.rotationSlots ?? [];
  const slotCooldowns = battle.slotCooldowns ?? [];
  const lastCastIdx = battle.lastCastSlotIndex ?? null;
  const nextSlotIdx = pickNextRotationSlot(rotationSlots, slotCooldowns, battle.rotationCursor ?? 0);
  const activePresetLabel = battle.activePresetId
    ? ROTATION_PRESET_META[battle.activePresetId].label
    : '爆發';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="2D 宣紙水墨對決舞台"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2421]/68 p-2.5 sm:p-3"
    >
      <div className="animate-sheet-up flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-[8px] border border-[#726044]/40 bg-[#f6f0e3] shadow-2xl">
        {/* Header with Mode Seal, Turn, Speed & Auto */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#726044]/20 bg-[#efe6d4] px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <SealStamp text={modeBadge} size="xs" />
            <span className="font-calligraphy text-xl text-[#1f2421]">第 {battle.turn} 回合</span>
            {battle.mode === 'worldBoss' && (
              <span className="rounded-[2px] border border-[#a67c33]/40 bg-[#fbf2dd] px-1.5 py-0.5 text-[10px] tabular-nums text-[#785314]">
                傷害 {formatNum(battle.totalDamageDealt ?? 0)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* 1x / 2x / 3x Speed Toggle */}
            <div className="flex rounded-[3px] border border-[#726044]/30 bg-[#f7f2e7] p-0.5 text-[10px]">
              {([1, 2, 3] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`rounded-[2px] px-1.5 py-0.5 font-semibold tabular-nums transition-colors ${
                    speed === s ? 'bg-[#8f291e] text-[#faf5ea]' : 'text-[#525954] hover:text-[#1f2421]'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            {/* Smart Auto Battle Toggle */}
            {battle.phase === 'active' && (
              <button
                type="button"
                onClick={() => setAutoMode((v) => !v)}
                className={`inline-flex min-h-[28px] items-center gap-1 rounded-[3px] border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  autoMode
                    ? 'border-[#2d6a62] bg-[#2d6a62] text-[#faf5ea]'
                    : 'border-[#726044]/30 bg-[#f7f2e7] text-[#3e4641] hover:bg-[#e9dfd0]'
                }`}
              >
                <Bot className="h-3 w-3" />
                <span>{autoMode ? '自動論道中' : '自動論道'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => (battle.phase === 'active' ? battleAction('flee') : closeBattle())}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#525954] hover:bg-[#1f2421]/10"
              aria-label="離開戰鬥"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 2D Xuan-paper Combat Stage + Result Panel */}
        <div className="flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
          <BattleStage2D
            battle={battle}
            playerName={state.name}
            equippedCostumes={state.equippedCostumes}
            deployedBeast={beastDef}
            deployedBeastLevel={deployedBeast?.level}
          />

          {/* Victory / Defeat Summary */}
          {battle.phase !== 'active' && (
            <div className="scroll-panel-gold rounded-[6px] p-4 text-center">
              <h3 className="font-calligraphy text-3xl text-[#6e4910]">
                {battle.phase === 'victory' ? '凱旋大捷' : '暫避鋒芒'}
              </h3>
              {battle.phase === 'victory' && battle.rewards && (
                <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs tabular-nums text-[#4f3d1d]">
                  <span>修為 +{formatNum(battle.rewards.exp)}</span>
                  <span>靈石 +{formatNum(battle.rewards.stones)}</span>
                  <span>仙玉 +{battle.rewards.jade}</span>
                  {battle.rewards.pills > 0 && <span>破境丹 ×{battle.rewards.pills}</span>}
                  {battle.rewards.tribulationPills && (
                    <span className="font-semibold text-[#5b4b6e]">渡劫仙丹 ×{battle.rewards.tribulationPills}</span>
                  )}
                  {battle.rewards.starUpStones && <span>升星石 ×{battle.rewards.starUpStones}</span>}
                  {battle.rewards.skillScrolls && <span>功法殘卷 ×{battle.rewards.skillScrolls}</span>}
                  {battle.rewards.mythicShards && (
                    <span className="font-semibold text-[#a67c33]">神品碎片 ×{battle.rewards.mythicShards}</span>
                  )}
                  {battle.rewards.starSand && (
                    <span className="font-semibold text-[#5b4b6e]">尋仙星砂 ×{battle.rewards.starSand}</span>
                  )}
                  {battle.rewards.daoPoints && (
                    <span className="font-semibold text-[#2d6a62]">悟道點 +{battle.rewards.daoPoints}</span>
                  )}
                  {battle.mode === 'heartTower' && battle.rewards.isFirstClear === false && (
                    <span className="text-[#7b8079]">（演練通關・無重複獎勵）</span>
                  )}
                  {battle.rewards.achievementUnlocked && (
                    <span className="font-semibold text-[#8f291e]">
                      成就解鎖：【{battle.rewards.achievementUnlocked}】
                    </span>
                  )}
                  {battle.rewards.equip && (
                    <span style={{ color: RARITY_META[battle.rewards.equip.rarity].color }}>
                      獲得【{RARITY_META[battle.rewards.equip.rarity].label}・{battle.rewards.equip.name}】
                    </span>
                  )}
                </div>
              )}
              {battle.phase === 'defeat' && battle.mode === 'worldBoss' && (
                <div className="mt-2 text-xs text-[#6e5628]">
                  本場總傷害：<strong className="tabular-nums text-[#8f291e]">{formatNum(battle.totalDamageDealt ?? 0)}</strong>（已計入里程碑）
                </div>
              )}
              <button
                type="button"
                onClick={closeBattle}
                className="mt-4 min-h-[42px] w-full rounded-[4px] border border-[#8f291e] bg-[#b83a2d] text-sm font-medium text-[#faf5ea] hover:bg-[#9f2f23]"
              >
                結束戰鬥
              </button>
            </div>
          )}
        </div>

        {/* One-Hand Bottom Action Panel: 6-Slot Rotation Bar + 4 Quick Actions */}
        {battle.phase === 'active' && (
          <div className="space-y-2 border-t border-[#726044]/20 bg-[#efe6d4] p-2.5 sm:p-3">
            {/* 6-Slot Auto-Cast Rotation Strip */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-[#5c4e36]">
                <span className="font-semibold">
                  六格出手軸 · {activePresetLabel}軸
                </span>
                <span className="tabular-nums text-[#7b6c52]">
                  {nextSlotIdx >= 0 ? `下一招：#${nextSlotIdx + 1}` : '全格冷卻（將普攻）'}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1">
                {Array.from({ length: ROTATION_SLOT_COUNT }).map((_, idx) => {
                  const entry = rotationSlots[idx];
                  const meta = getRotationEntryMeta(entry);
                  const cd = slotCooldowns[idx] ?? 0;
                  const isLast = lastCastIdx === idx;
                  const isNext = nextSlotIdx === idx;
                  const ready = Boolean(meta && cd <= 0);
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={!ready}
                      onClick={() => battleAction('rotationSlot', undefined, idx)}
                      className={`relative flex min-w-0 flex-col items-center justify-center overflow-hidden rounded-[4px] border px-0.5 py-1 text-center transition-all ${
                        isLast
                          ? 'border-[#b83a2d] bg-[#fdf1e2] ring-2 ring-[#b83a2d]/60 shadow-[0_0_10px_rgba(184,58,45,0.4)]'
                          : isNext
                            ? 'border-[#a67c33] bg-[#fbf5e4]'
                            : ready
                              ? 'border-[#726044]/25 bg-[#F4EFE6] hover:bg-[#ebe1cd]'
                              : 'cursor-not-allowed border-[#726044]/20 bg-[#e2d9c6]/80 opacity-60'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between px-0.5 text-[8px] leading-none tabular-nums text-[#6e5628]">
                        <span>{idx + 1}</span>
                        {isNext && !isLast && (
                          <span className="rounded-[2px] bg-[#b83a2d] px-0.5 text-[7px] text-[#faf5ea]">
                            下
                          </span>
                        )}
                      </div>
                      {meta ? (
                        <>
                          <span
                            className="font-calligraphy text-base leading-tight"
                            style={{ color: ready ? meta.color : '#6e6960' }}
                          >
                            {meta.sealChar}
                          </span>
                          <span className="w-full truncate text-[8px] leading-tight text-[#3e4641]">
                            {cd > 0 ? `CD ${cd}` : meta.shortName.slice(0, 2)}
                          </span>
                        </>
                      ) : (
                        <span className="py-1.5 text-[8px] text-[#8a8376]">空</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => battleAction('rotationStep')}
                className="flex min-h-[42px] items-center justify-center gap-1 rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-1 text-[11px] font-medium text-[#faf5ea] hover:bg-[#9f2f23]"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>依軸出招</span>
              </button>
              <button
                type="button"
                onClick={() => battleAction('beast')}
                disabled={!beastDef}
                className="flex min-h-[42px] items-center justify-center gap-1 rounded-[4px] border border-[#2d6a62] bg-[#2d6a62] px-1 text-[11px] font-medium text-[#faf5ea] hover:bg-[#23544e] disabled:opacity-45"
              >
                <PawPrint className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{beastDef ? beastDef.name : '無靈獸'}</span>
              </button>
              <button
                type="button"
                onClick={() => battleAction('heal')}
                className="flex min-h-[42px] items-center justify-center gap-1 rounded-[4px] border border-[#726044]/35 bg-[#f8f4ea] px-1 text-[11px] font-medium text-[#3e4641] hover:bg-[#eee5d3]"
              >
                <Heart className="h-3.5 w-3.5 shrink-0 text-[#3b6d4a]" />
                <span>調息回氣</span>
              </button>
              <button
                type="button"
                onClick={() => battleAction('attack')}
                className="flex min-h-[42px] items-center justify-center gap-1 rounded-[4px] border border-[#a67c33]/50 bg-[#faf0d3] px-1 text-[11px] font-medium text-[#6e4910] hover:bg-[#f2e2b4]"
              >
                <Swords className="h-3.5 w-3.5 shrink-0" />
                <span>普攻</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
