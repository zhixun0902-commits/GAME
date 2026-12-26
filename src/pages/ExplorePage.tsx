import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Compass,
  Flame,
  Lock,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import { getRealmDisplayName } from '../data/paths';
import { REALM_STAGES } from '../data/realms';
import { WORLD_ZONES } from '../data/world';
import {
  buildDemonArrayBoss,
  buildOuterDemonEnemy,
  buildTowerEnemy,
  buildTribulationEnemy,
  buildWorldBossEnemy,
  DEMON_ARRAY_BOSSES,
  DEMON_ARRAY_DAILY_LIMIT,
  OUTER_DEMON_ACHIEVEMENTS,
  PVE_MODES,
  WORLD_BOSS_MILESTONES,
} from '../data/pve';
import {
  buildHeartTowerEnemy,
  getHeartTowerBossArchetype,
  HEART_TOWER_BOSS_META,
} from '../data/heartTower';
import { ROTATION_PRESET_META, ROTATION_PRESET_ORDER } from '../data/rotation';
import { PveModeId, WorldEventDef } from '../types/game';
import { formatNum } from '../systems/gameLogic';
import { SealStamp } from '../components/SealStamp';
import { EventBranchModal } from '../components/EventBranchModal';

const MODE_ICONS: Record<PveModeId, React.ComponentType<{ className?: string }>> = {
  tower: Trophy,
  heartTower: Compass,
  demonArray: Shield,
  worldBoss: ShieldAlert,
  tribulation: Flame,
  outerDemon: Sparkles,
};

export const ExplorePage: React.FC = () => {
  const {
    state,
    stats,
    startBattle,
    selectDemonArrayBoss,
    claimWorldBossMilestone,
    setActiveRotationPreset,
    openRotationEditor,
    showToast,
  } = useGame();
  const [selectedZoneId, setSelectedZoneId] = useState(WORLD_ZONES[0].id);
  const [activeEvent, setActiveEvent] = useState<WorldEventDef | null>(null);

  const selectedZone = WORLD_ZONES.find((z) => z.id === selectedZoneId) ?? WORLD_ZONES[0];

  const handleExplore = (zoneId: string) => {
    const zone = WORLD_ZONES.find((z) => z.id === zoneId);
    if (!zone) return;
    if (!state.unlockAllMaps && state.realmIndex < zone.minRealmIndex) {
      const gate = REALM_STAGES[zone.minRealmIndex];
      showToast(`需達「${getRealmDisplayName(gate.majorName, gate.fullName, state.cultivationPath)}」方可踏入`);
      return;
    }
    const roll = Math.random();
    if (roll < 0.52 || zone.events.length === 0) {
      const enemy = zone.enemies[Math.floor(Math.random() * zone.enemies.length)];
      startBattle('explore', enemy, zone.id);
    } else {
      const ev = zone.events[Math.floor(Math.random() * zone.events.length)];
      setActiveEvent(ev);
    }
  };

  const handleStartPve = (modeId: PveModeId) => {
    const def = PVE_MODES.find((m) => m.id === modeId);
    if (!def) return;
    const unlocked = state.unlockAllMaps || state.realmIndex >= def.minRealmIndex;
    if (!unlocked) {
      showToast(`需達「${def.minRealmLabel}」境界開啟【${def.name}】`);
      return;
    }

    if (modeId === 'tower') {
      const enemy = buildTowerEnemy(state.towerFloor);
      startBattle('tower', enemy, undefined, state.towerFloor);
    } else if (modeId === 'heartTower') {
      const targetFloor = (state.heartTowerFloor ?? 0) + 1;
      const enemy = buildHeartTowerEnemy(targetFloor, false);
      startBattle('heartTower', enemy);
    } else if (modeId === 'demonArray') {
      if ((state.demonArrayAttemptsUsed ?? 0) >= DEMON_ARRAY_DAILY_LIMIT) {
        showToast('今日上古鎖妖陣挑戰次數已耗盡（可於天道 GM 重置）');
        return;
      }
      const enemy = buildDemonArrayBoss(state.demonArrayBossId ?? 'demon_ape', state.realmIndex);
      startBattle('demonArray', enemy);
    } else if (modeId === 'worldBoss') {
      const enemy = buildWorldBossEnemy(
        state.realmIndex,
        stats.maxHp,
        stats.atk,
        stats.def,
        stats.spd
      );
      startBattle('worldBoss', enemy);
    } else if (modeId === 'tribulation') {
      const enemy = buildTribulationEnemy(state.tribulationStage, state.realmIndex);
      startBattle('tribulation', enemy);
    } else if (modeId === 'outerDemon') {
      const enemy = buildOuterDemonEnemy(state.outerDemonClears ?? 0);
      startBattle('outerDemon', enemy);
    }
  };

  const curStage = REALM_STAGES[state.realmIndex];
  const currentRealmName = curStage
    ? getRealmDisplayName(curStage.majorName, curStage.fullName, state.cultivationPath)
    : '凡人初期';
  const arrayLeft = Math.max(0, DEMON_ARRAY_DAILY_LIMIT - (state.demonArrayAttemptsUsed ?? 0));
  const nextFloorIsKing = state.towerFloor % 10 === 0;
  const nextKingFloor = nextFloorIsKing ? state.towerFloor : Math.ceil(state.towerFloor / 10) * 10;
  const htCleared = state.heartTowerFloor ?? 0;
  const htNextFloor = htCleared + 1;
  const htNextArch = getHeartTowerBossArchetype(htNextFloor);
  const htUpcomingBossFloor = htNextArch ? htNextFloor : Math.ceil(htNextFloor / 5) * 5;
  const htUpcomingArch = getHeartTowerBossArchetype(htUpcomingBossFloor) ?? 'armoredTortoise';
  const htUpcomingMeta = HEART_TOWER_BOSS_META[htUpcomingArch];
  const wbBest = state.worldBossBestSingleDamage ?? 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3 pb-24 pt-3 sm:px-5 lg:pt-5">
      {/* 5 Realm-Gated PVE Scroll List */}
      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-calligraphy text-3xl text-[#1f2421]">秘境試煉・境界強敵</h2>
            <p className="text-xs text-[#525954]">
              當前境界：<strong className="text-[#2d6a62]">{currentRealmName}</strong> · 依大境界逐卷解鎖五大強敵玩法
            </p>
          </div>
          <span className="text-[11px] text-[#7b6c52]">戰前可察「特殊技能預告」應變</span>
        </div>

        <div className="space-y-3">
          {PVE_MODES.map((mode) => {
            const Icon = MODE_ICONS[mode.id];
            const unlocked = state.unlockAllMaps || state.realmIndex >= mode.minRealmIndex;
            const isGoldTone = mode.id === 'worldBoss' || mode.id === 'outerDemon';

            return (
              <div
                key={mode.id}
                className={`relative overflow-hidden rounded-[6px] border p-4 transition-all sm:p-5 ${
                  !unlocked
                    ? 'border-[#726044]/22 bg-[#ebe4d4]/80'
                    : isGoldTone
                      ? 'scroll-panel-gold'
                      : 'scroll-panel'
                }`}
              >
                {/* Decorative vertical scroll accent bar */}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1.5"
                  style={{ backgroundColor: unlocked ? mode.accent : '#a19b8e' }}
                />

                <div className="flex flex-col gap-3 pl-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {unlocked ? (
                        <span
                          className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] border border-[#726044]/20 bg-[#faf5ea]"
                          style={{ color: mode.accent }}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                      ) : (
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] border border-[#726044]/25 bg-[#dfd7c5] text-[#6d6a62]">
                          <Lock className="h-3.5 w-3.5" />
                        </span>
                      )}

                      <h3 className={`font-calligraphy text-2xl ${unlocked ? 'text-[#1f2421]' : 'text-[#5b574f]'}`}>
                        {mode.name}
                      </h3>

                      <SealStamp
                        text={unlocked ? mode.mechanicTag : `需${mode.minRealmLabel}`}
                        size="xs"
                        variant={unlocked ? (isGoldTone ? 'gold' : 'jade') : 'outline'}
                      />
                    </div>

                    <div className="text-xs font-medium text-[#6e5628]">
                      {mode.subtitle}
                    </div>

                    <p className="text-xs leading-relaxed text-[#4f4b43]">{mode.description}</p>

                    <div className="text-[11px] text-[#2d6a62]">
                      主要掉落：<span className="font-medium">{mode.rewardsLabel}</span>
                    </div>

                    {/* Locked hint banner */}
                    {!unlocked && (
                      <div className="mt-2 inline-flex items-center gap-1.5 rounded-[3px] border border-[#726044]/25 bg-[#e2dac8] px-2.5 py-1 text-[11px] text-[#5e584d]">
                        <Lock className="h-3 w-3 shrink-0" />
                        <span>需達 {mode.minRealmLabel} 境界開啟</span>
                      </div>
                    )}

                    {/* Unlocked Mode-Specific Interactive Details */}
                    {unlocked && mode.id === 'tower' && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#3e4641]">
                        <span className="rounded-[3px] border border-[#2d6a62]/30 bg-[#eaf2ee] px-2 py-0.5 tabular-nums">
                          當前第 <strong className="text-[#8f291e]">{state.towerFloor}</strong> 層
                        </span>
                        {nextFloorIsKing ? (
                          <span className="inline-flex items-center gap-1 rounded-[3px] border border-[#b83a2d]/45 bg-[#fdf0e1] px-2 py-0.5 text-[11px] font-medium text-[#8f291e]">
                            <AlertTriangle className="h-3 w-3" />
                            <span>本層為鎮塔妖王層（掉落翻倍）</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#525954]">
                            距下一位鎮塔妖王（第 {nextKingFloor} 層）尚餘 {nextKingFloor - state.towerFloor} 層
                          </span>
                        )}
                      </div>
                    )}

                    {unlocked && mode.id === 'heartTower' && (
                      <div className="mt-2 space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#3e4641]">
                          <span className="rounded-[3px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-2 py-0.5 tabular-nums">
                            已通關 <strong className="text-[#8f291e]">{htCleared}</strong> 層 · 下一層第{' '}
                            <strong>{htNextFloor}</strong> 層
                          </span>
                          <span
                            className="inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 text-[11px] font-medium"
                            style={{
                              backgroundColor: htUpcomingMeta.bgTint,
                              borderColor: htUpcomingMeta.borderTint,
                              color: htUpcomingMeta.accent,
                            }}
                          >
                            <AlertTriangle className="h-3 w-3" />
                            <span>
                              {htNextArch ? `本層首領` : `第 ${htUpcomingBossFloor} 層首領`}：{htUpcomingMeta.name}（
                              {htUpcomingMeta.badge}）
                            </span>
                          </span>
                        </div>
                        <div className="rounded-[3px] border border-[#726044]/20 bg-[#faf6ec] px-2.5 py-1.5 text-[11px] text-[#5a4e39]">
                          機制提示：{htUpcomingMeta.shortHint}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] text-[#6e5628]">出手軸：</span>
                          {ROTATION_PRESET_ORDER.map((pid) => {
                            const active = (state.activeRotationPreset ?? 'burst') === pid;
                            return (
                              <button
                                key={pid}
                                type="button"
                                onClick={() => setActiveRotationPreset(pid)}
                                className={`min-h-[28px] rounded-[3px] border px-2 text-[10px] font-medium ${
                                  active
                                    ? 'border-[#b83a2d] bg-[#b83a2d] text-[#faf5ea]'
                                    : 'border-[#726044]/25 bg-[#f7f2e7] text-[#525954] hover:bg-[#ebe2cf]'
                                }`}
                              >
                                {ROTATION_PRESET_META[pid].label}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            onClick={openRotationEditor}
                            className="min-h-[28px] rounded-[3px] border border-[#a67c33]/45 bg-[#fbf2dd] px-2.5 text-[10px] font-medium text-[#6e4910] hover:bg-[#f2e2b4]"
                          >
                            編排六格
                          </button>
                          {htCleared >= 5 && (
                            <button
                              type="button"
                              onClick={() => {
                                const practiceFloor = Math.floor(htCleared / 5) * 5;
                                startBattle('heartTower', buildHeartTowerEnemy(practiceFloor, true));
                              }}
                              className="min-h-[28px] rounded-[3px] border border-[#2f5d6b]/35 bg-[#e7f1f4] px-2.5 text-[10px] font-medium text-[#2f5d6b] hover:bg-[#d7e8ed]"
                            >
                              演練第 {Math.floor(htCleared / 5) * 5} 層首領
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {unlocked && mode.id === 'demonArray' && (
                      <div className="mt-2 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {DEMON_ARRAY_BOSSES.map((boss) => {
                            const selected = (state.demonArrayBossId ?? 'demon_ape') === boss.id;
                            return (
                              <button
                                key={boss.id}
                                type="button"
                                onClick={() => selectDemonArrayBoss(boss.id)}
                                className={`min-h-[34px] rounded-[4px] border px-2.5 py-1 text-left text-xs transition-colors ${
                                  selected
                                    ? 'border-[#b83a2d] bg-[#fdf1e2] text-[#8f291e] shadow-sm'
                                    : 'border-[#726044]/25 bg-[#f7f2e7] text-[#525954] hover:bg-[#ebe2cf]'
                                }`}
                              >
                                <span className="font-semibold">{boss.name}</span>
                              </button>
                            );
                          })}
                          <span className="text-[11px] tabular-nums text-[#6e5628]">
                            今日剩餘 <strong>{arrayLeft}/{DEMON_ARRAY_DAILY_LIMIT}</strong> 次
                          </span>
                        </div>
                        <div className="rounded-[3px] border border-[#a84a2d]/25 bg-[#faf1e6] px-2.5 py-1.5 text-[11px] text-[#7c352d]">
                          機制提示：
                          {DEMON_ARRAY_BOSSES.find((b) => b.id === (state.demonArrayBossId ?? 'demon_ape'))?.mechanicSummary}
                        </div>
                      </div>
                    )}

                    {unlocked && mode.id === 'worldBoss' && (
                      <div className="mt-2 space-y-2">
                        <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums text-[#5c400e]">
                          <span>單場最高傷害：<strong className="text-[#8f291e]">{formatNum(wbBest)}</strong></span>
                          <span>今日累計傷害：<strong>{formatNum(state.worldBossDamageToday)}</strong></span>
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-1">
                          {WORLD_BOSS_MILESTONES.map((ms) => {
                            const reached = wbBest >= ms.damage;
                            const claimed = state.worldBossMilestonesClaimed.includes(ms.id);
                            return (
                              <button
                                key={ms.id}
                                type="button"
                                disabled={!reached || claimed}
                                onClick={() => claimWorldBossMilestone(ms.id)}
                                className={`shrink-0 rounded-[4px] border px-2.5 py-1.5 text-left text-[10px] transition-colors ${
                                  claimed
                                    ? 'border-[#726044]/15 bg-[#e6decb] text-[#7b8079]'
                                    : reached
                                      ? 'border-[#b83a2d] bg-[#fdf1e2] text-[#8f291e] hover:bg-[#f7e0c6]'
                                      : 'border-[#726044]/20 bg-[#f7f2e7] text-[#6d6a62]'
                                }`}
                              >
                                <div className="font-semibold">{ms.label}</div>
                                <div>
                                  {claimed ? '已領取' : reached ? '點擊領取' : `仙玉 ${ms.rewards.jade}`}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {unlocked && mode.id === 'tribulation' && (
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#4a3b59]">
                        <span className="rounded-[3px] border border-[#5b4b6e]/30 bg-[#f2edf5] px-2 py-0.5 tabular-nums">
                          第 <strong>{state.tribulationStage}</strong> 重天劫
                        </span>
                        <span>
                          已擁有渡劫仙丹：<strong className="tabular-nums text-[#8f291e]">{state.resources.tribulationPills ?? 0}</strong> 枚
                        </span>
                      </div>
                    )}

                    {unlocked && mode.id === 'outerDemon' && (
                      <div className="mt-2 space-y-1.5">
                        <div className="text-xs text-[#6e2d24]">
                          已討伐次數：<strong className="tabular-nums">{state.outerDemonClears ?? 0}</strong> 次
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {OUTER_DEMON_ACHIEVEMENTS.map((ach) => {
                            const done = state.achievements.includes(ach.id);
                            return (
                              <span
                                key={ach.id}
                                className={`inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 text-[10px] ${
                                  done
                                    ? 'border-[#a67c33] bg-[#fbf1d6] text-[#6d4e15]'
                                    : 'border-[#726044]/20 bg-[#f5efe2] text-[#7b8079]'
                                }`}
                              >
                                <Award className="h-3 w-3" />
                                <span>
                                  {ach.name}（{done ? `已獲·${ach.titleReward}` : `${ach.clearsRequired}次`}）
                                </span>
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Action Button */}
                  <div className="shrink-0 sm:pt-1">
                    <button
                      type="button"
                      onClick={() => handleStartPve(mode.id)}
                      disabled={unlocked && mode.id === 'demonArray' && arrayLeft <= 0}
                      className={`flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[4px] border px-5 text-xs font-medium transition-colors sm:w-36 ${
                        !unlocked
                          ? 'border-[#726044]/30 bg-[#ded6c3] text-[#5e584d] hover:bg-[#d6cdb8]'
                          : mode.id === 'demonArray' && arrayLeft <= 0
                            ? 'cursor-not-allowed border-[#726044]/25 bg-[#e6decb] text-[#7b8079]'
                            : 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                      }`}
                    >
                      {!unlocked ? (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          <span>需達 {mode.minRealmLabel}</span>
                        </>
                      ) : mode.id === 'demonArray' && arrayLeft <= 0 ? (
                        <span>今日已盡</span>
                      ) : (
                        <>
                          <Swords className="h-3.5 w-3.5" />
                          <span>
                            {mode.id === 'tower'
                              ? '登塔迎戰'
                              : mode.id === 'heartTower'
                                ? `挑戰第 ${htNextFloor} 層`
                                : mode.id === 'demonArray'
                                ? '入陣鎮壓'
                                : mode.id === 'worldBoss'
                                  ? '討伐巨擘'
                                  : mode.id === 'tribulation'
                                    ? '引劫試鋒'
                                    : '迎戰天魔'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8 World Regions Explorer */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="font-calligraphy text-2xl text-[#1f2421]">八荒歷練</h2>
          <span className="text-xs text-[#525954]">含妖獸 · 寶箱 · 神秘商人 · 奇遇分支</span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Zone selector list */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:col-span-7 lg:grid-cols-2">
            {WORLD_ZONES.map((zone) => {
              const unlocked = state.unlockAllMaps || state.realmIndex >= zone.minRealmIndex;
              const active = zone.id === selectedZone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZoneId(zone.id)}
                  className={`flex min-h-[76px] flex-col items-start justify-between rounded-[5px] border p-3 text-left transition-all ${
                    active
                      ? 'border-[#b83a2d] bg-[#fbf3e6] shadow-sm'
                      : 'border-[#726044]/22 bg-[#f7f2e7]/85 hover:bg-[#efe6d4]'
                  } ${!unlocked ? 'opacity-70' : ''}`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="font-calligraphy text-lg text-[#1f2421]">{zone.name}</span>
                    {!unlocked ? (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#7b8079]" />
                    ) : (
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: zone.themeColor }}
                      />
                    )}
                  </div>
                  <div className="text-[11px] text-[#525954]">
                    {unlocked
                      ? zone.subtitle
                      : `需${getRealmDisplayName(REALM_STAGES[zone.minRealmIndex].majorName, REALM_STAGES[zone.minRealmIndex].fullName, state.cultivationPath)}`}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Zone detail panel */}
          <div className="scroll-panel flex flex-col justify-between rounded-[6px] p-5 lg:col-span-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-calligraphy text-3xl text-[#1f2421]">{selectedZone.name}</h3>
                  <p className="mt-0.5 text-xs text-[#525954]">
                    建議境界：{selectedZone.subtitle} · {selectedZone.rewardPreview}
                  </p>
                </div>
                <SealStamp
                  text={
                    state.unlockAllMaps || state.realmIndex >= selectedZone.minRealmIndex ? '可往' : '未開'
                  }
                  variant={
                    state.unlockAllMaps || state.realmIndex >= selectedZone.minRealmIndex ? 'jade' : 'outline'
                  }
                  size="sm"
                />
              </div>

              <div className="ink-divider my-3" />

              <p className="text-sm leading-relaxed text-[#3e4641]">{selectedZone.description}</p>

              <div className="mt-4 space-y-1.5 text-xs text-[#525954]">
                <div className="font-medium text-[#1f2421]">出沒妖獸與奇遇：</div>
                {selectedZone.enemies.map((en) => (
                  <div key={en.id} className="flex items-center justify-between border-b border-[#726044]/12 pb-1">
                    <span>
                      {en.name} {en.isBoss ? '（頭目）' : ''}
                    </span>
                    <span className="tabular-nums">氣血 {formatNum(en.hp)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleExplore(selectedZone.id)}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-3 py-2 text-sm font-medium text-[#faf5ea] hover:bg-[#9e2e23]"
              >
                <Compass className="h-4 w-4" />
                <span>探索歷練</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!state.unlockAllMaps && state.realmIndex < selectedZone.minRealmIndex) {
                    const gate = REALM_STAGES[selectedZone.minRealmIndex];
                    showToast(`需達「${getRealmDisplayName(gate.majorName, gate.fullName, state.cultivationPath)}」`);
                    return;
                  }
                  const enemy = selectedZone.enemies[selectedZone.enemies.length - 1];
                  startBattle('explore', enemy, selectedZone.id);
                }}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-[4px] border border-[#2d6a62]/45 bg-[#e6f0ec] px-3 py-2 text-sm font-medium text-[#1e4d47] hover:bg-[#d6e6e0]"
              >
                <Swords className="h-4 w-4" />
                <span>直擊妖王</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {activeEvent && (
        <EventBranchModal event={activeEvent} onClose={() => setActiveEvent(null)} />
      )}
    </div>
  );
};
