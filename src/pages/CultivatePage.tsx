import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Eye, Gift, Pause, Play, Shirt, Swords, Zap } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import {
  getRealmVisualStage,
  getRealmVisualStageById,
  REALM_VISUAL_STAGES,
  RealmVisualStageId,
} from '../data/realmVisuals';
import {
  formatSubLayerLabel,
  getMaxReachableSubLayer,
  getSubLayerCountForRealm,
  getSubLayerThresholds,
  MAX_REALM_INDEX,
  REALM_STAGES,
  SECONDARY_QI_SPEED_BONUS_PCT,
} from '../data/realms';
import { getRealmDisplayName, PATH_BY_ID, SECONDARY_PATH_UNLOCK_REALM_INDEX } from '../data/paths';
import { formatNum, getTodayKey } from '../systems/gameLogic';
import { FloatingText, RippleMark, TabId, TitleEventSubTab } from '../types/game';
import { SealStamp } from '../components/SealStamp';
import { TitleBadge } from '../components/TitleBadge';
import { CharacterAvatar } from '../components/CharacterAvatar';
import { RealmStageScenery } from '../components/RealmStageScenery';
import { XianYuanPortrait } from '../components/XianYuanPortrait';
import { BEAST_BY_ID } from '../data/beasts';
import { XIAN_YUAN_BY_ID } from '../data/xianYuan';
import {
  DAO_FOUNDATIONS,
  formatCooldownDuration,
  getDaoFoundationPreview,
} from '../data/tribulation';
import {
  computeCooldownPillReduction,
  computeProtectPillMitigation,
  getRealmPillTier,
  getTribulationPillsBySeries,
  PILL_GRADES,
} from '../data/pills';
import { getBreakthroughConditions } from '../data/pacingConfig';
import { TribulationModal, TribulationOutcome } from '../components/TribulationModal';
import { DivinePowerPanel } from '../components/DivinePowerPanel';

interface CultivatePageProps {
  onNavigate: (tab: TabId, eventTab?: TitleEventSubTab) => void;
  onOpenRedeem?: () => void;
  previewVisualStage?: RealmVisualStageId | null;
  onChangePreviewVisualStage?: (stageId: RealmVisualStageId | null) => void;
}

export const CultivatePage: React.FC<CultivatePageProps> = ({
  onNavigate,
  previewVisualStage = null,
  onChangePreviewVisualStage,
}) => {
  const {
    state,
    stats,
    tapCultivate,
    deepSeclusion,
    toggleCultivationTrack,
    advanceSubLayer,
    breakthroughSecondaryRealm,
    attemptBreakthrough,
    breakthroughMinorFast,
    safeMajorBreakthrough,
    completeTribulationBreakthrough,
    consumeCooldownPill,
    toggleProtectPill,
    selectProtectPill,
    toggleBreakthroughPill,
    toggleAutoCultivate,
    consumePill,
    useCleanseLiquid,
    buyCleanseLiquid,
    selectBreakthroughPill,
    claimDailySignIn,
    openPathChoice,
    openSecondaryPathChoice,
    openRotationEditor,
  } = useGame();

  const [ripples, setRipples] = useState<RippleMark[]>([]);
  const [floats, setFloats] = useState<FloatingText[]>([]);
  const [tapPulseSeq, setTapPulseSeq] = useState(0);
  const [showTribulation, setShowTribulation] = useState(false);
  const [showDivinePowers, setShowDivinePowers] = useState(false);
  const [showCooldownPillPanel, setShowCooldownPillPanel] = useState(false);
  const [cooldownSecLeft, setCooldownSecLeft] = useState(0);

  const stage = REALM_STAGES[state.realmIndex];
  const currentPathDef = state.cultivationPath ? PATH_BY_ID[state.cultivationPath] : null;
  const secondaryPathDef =
    state.realmIndex >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
    state.cultivationPath &&
    state.secondaryPath &&
    state.secondaryPath !== state.cultivationPath
      ? PATH_BY_ID[state.secondaryPath]
      : null;
  const canUnlockSecondary =
    state.realmIndex >= SECONDARY_PATH_UNLOCK_REALM_INDEX && Boolean(state.cultivationPath);
  const isSecondaryActive =
    state.activeCultivationTrack === 'secondary' && Boolean(secondaryPathDef);
  const secRealmIndex = Math.max(
    0,
    Math.min(state.realmIndex, Math.min(MAX_REALM_INDEX, state.secondaryRealmIndex ?? 0))
  );
  const activeRealmIndex = isSecondaryActive ? secRealmIndex : state.realmIndex;
  const activeStage = REALM_STAGES[activeRealmIndex];
  const activeExp = isSecondaryActive ? (state.secondaryExp ?? 0) : state.exp;
  const activePath = isSecondaryActive ? state.secondaryPath : state.cultivationPath;
  const activeSubLayerCount = getSubLayerCountForRealm(activeRealmIndex);
  const activeSubLayer = Math.max(
    0,
    Math.min(
      activeSubLayerCount - 1,
      isSecondaryActive ? (state.secondarySubLayer ?? 0) : (state.realmSubLayer ?? 0)
    )
  );
  const activeSubLayerLabel = formatSubLayerLabel(activeSubLayer);
  const activeThresholds = getSubLayerThresholds(activeRealmIndex);
  const reachableSubLayer = getMaxReachableSubLayer(activeRealmIndex, activeExp);
  const canAdvanceSubLayer =
    activeRealmIndex < MAX_REALM_INDEX && reachableSubLayer > activeSubLayer;
  const nextSubLayerLabel =
    activeSubLayer + 1 < activeSubLayerCount ? formatSubLayerLabel(activeSubLayer + 1) : null;
  const nextSubLayerThreshold =
    activeSubLayer + 1 < activeSubLayerCount
      ? activeThresholds[activeSubLayer + 1]
      : activeStage.expRequired;
  const activeQiPerSec = isSecondaryActive ? stats.secondaryQiPerSec : stats.qiPerSec;

  const currentVisual = getRealmVisualStage(state.realmIndex);
  const activeVisual = previewVisualStage
    ? getRealmVisualStageById(previewVisualStage)
    : currentVisual;
  const displayedRealmStage = previewVisualStage
    ? REALM_STAGES[activeVisual.sampleRealmIndex] ?? stage
    : activeStage;
  const displayedMajorName = getRealmDisplayName(
    displayedRealmStage.majorName,
    displayedRealmStage.majorName,
    previewVisualStage ? state.cultivationPath : activePath
  );
  const isPathBreakthrough = !isSecondaryActive && state.realmIndex === 11 && !state.cultivationPath;

  const isMaxRealm = state.realmIndex >= MAX_REALM_INDEX;
  const isMajorBottleneck = !isSecondaryActive && !isMaxRealm && stage.minorIndex === 3;
  const isSecondaryCappedAtPrimary = isSecondaryActive && secRealmIndex >= state.realmIndex;
  const isActiveMaxed = isSecondaryActive
    ? secRealmIndex >= MAX_REALM_INDEX
    : isMaxRealm;
  const rawPct = isActiveMaxed ? 100 : Math.floor((activeExp / activeStage.expRequired) * 100);
  const barFillPct = isActiveMaxed ? 100 : Math.min(100, (Math.min(200, rawPct) / 200) * 100);
  const canBreak = !isSecondaryActive && !isMaxRealm && state.exp >= stage.expRequired;
  const canBreakSecondary =
    isSecondaryActive &&
    !isSecondaryCappedAtPrimary &&
    secRealmIndex < MAX_REALM_INDEX &&
    activeExp >= activeStage.expRequired;
  const previewFoundation = getDaoFoundationPreview(rawPct);
  const nextStage = !isMaxRealm ? REALM_STAGES[state.realmIndex + 1] : stage;
  const nextRealmDisplayName = getRealmDisplayName(
    nextStage.majorName,
    nextStage.fullName,
    state.cultivationPath
  );
  const currentRealmDisplayName = getRealmDisplayName(
    stage.majorName,
    stage.fullName,
    state.cultivationPath
  );
  const secRealmShortName = secondaryPathDef
    ? getRealmDisplayName(
        REALM_STAGES[secRealmIndex].majorName,
        REALM_STAGES[secRealmIndex].fullName,
        state.secondaryPath
      )
    : '';
  const firstFailProtected = !(state.firstTribulationFailedRealms ?? []).includes(stage.majorIndex);
  const availableTribulationPills =
    Math.max(state.resources.breakthroughPills ?? 0, state.pillInventory?.pill_pojing ?? 0) +
    (state.pillInventory?.pill_tianji ?? 0);

  const realmTier = getRealmPillTier(stage.majorIndex);
  const pillResistCount = state.pillResistanceCount ?? 0;
  const ownedCooldownPills = getTribulationPillsBySeries('cooldown')
    .map((def) => ({ def, count: state.pillInventory?.[def.id] ?? 0 }))
    .filter((item) => item.count > 0);
  const ownedProtectPills = getTribulationPillsBySeries('protect')
    .map((def) => ({ def, count: state.pillInventory?.[def.id] ?? 0 }))
    .filter((item) => item.count > 0);
  const ownedHealPills = getTribulationPillsBySeries('heal')
    .map((def) => ({
      id: def.id,
      name: def.name,
      grade: def.grade,
      count: state.pillInventory?.[def.id] ?? 0,
    }))
    .filter((item) => item.count > 0);

  const activeProtectEntry =
    ownedProtectPills.find((item) => item.def.id === state.selectedProtectPillId) ??
    ownedProtectPills[ownedProtectPills.length - 1] ??
    null;
  const activeProtectMitigation = activeProtectEntry
    ? computeProtectPillMitigation(realmTier, activeProtectEntry.def.grade)
    : null;
  const protectEnabled = Boolean(state.useProtectPill && activeProtectEntry);
  const formattedCooldown = formatCooldownDuration(cooldownSecLeft);

  useEffect(() => {
    const endAt = state.tribulationCooldownEndAt ?? 0;
    const update = () => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setCooldownSecLeft(left);
    };
    update();
    if (endAt <= Date.now()) return;
    const timer = window.setInterval(update, 500);
    return () => window.clearInterval(timer);
  }, [state.tribulationCooldownEndAt]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key !== 'q' && e.key !== 'Q') return;
      if (showTribulation || showDivinePowers) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!canUnlockSecondary) return;
      e.preventDefault();
      toggleCultivationTrack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canUnlockSecondary, showDivinePowers, showTribulation, toggleCultivationTrack]);

  // Count how many consecutive minor realms can be chain-upgraded with current overflow exp
  let chainableMinorSteps = 0;
  if (!isSecondaryActive && !isMaxRealm && !isMajorBottleneck) {
    let simIdx = state.realmIndex;
    let simExp = state.exp;
    while (simIdx < MAX_REALM_INDEX && REALM_STAGES[simIdx].minorIndex < 3 && simExp >= REALM_STAGES[simIdx].expRequired) {
      simExp -= REALM_STAGES[simIdx].expRequired;
      simIdx += 1;
      chainableMinorSteps += 1;
    }
  }
  let chainableSecondarySteps = 0;
  if (canBreakSecondary) {
    let simIdx = secRealmIndex;
    let simExp = activeExp;
    while (simIdx < state.realmIndex && simIdx < MAX_REALM_INDEX && simExp >= REALM_STAGES[simIdx].expRequired) {
      simExp -= REALM_STAGES[simIdx].expRequired;
      simIdx += 1;
      chainableSecondarySteps += 1;
    }
  }

  const majorPeakBasePower = Math.round(
    stage.baseStats.hp * 0.2 +
      stage.baseStats.atk * 2.8 +
      stage.baseStats.def * 1.9 +
      stage.baseStats.spd * 1.4 +
      stage.baseStats.crit * 400
  );
  const breakthroughCond = isMajorBottleneck
    ? getBreakthroughConditions(
        stage.majorIndex,
        { totalTaps: state.totalTaps, combatPower: stats.combatPower },
        majorPeakBasePower
      )
    : { allMet: true, items: [] };

  const handleStartTribulation = () => {
    if (!canBreak || cooldownSecLeft > 0 || !breakthroughCond.allMet) return;
    if (isPathBreakthrough) {
      attemptBreakthrough();
      return;
    }
    setShowTribulation(true);
  };
  const handleFinishTribulation = (outcome: TribulationOutcome) => {
    completeTribulationBreakthrough({
      success: outcome.success,
      tierId: outcome.tier.id,
      tierName: outcome.tier.name,
      bonusPct: outcome.tier.bonusPct,
      thunderBodyGained: outcome.thunderBodyGained,
      pillsConsumed: outcome.pillsConsumed,
      consumedHealPillIds: outcome.consumedHealPillIds,
    });
  };
  const canSignIn = state.lastSignInDate !== getTodayKey();
  const deployedBeast = state.beasts.find((b) => b.deployed);
  const deployedBeastDef = deployedBeast ? BEAST_BY_ID[deployedBeast.defId] : undefined;
  const activeCompanionId = state.xianYuan?.activeCompanionId;
  const activeCompanionProg = activeCompanionId
    ? state.xianYuan?.companions?.[activeCompanionId]
    : undefined;
  const activeCompanionDef =
    activeCompanionId && activeCompanionProg?.isDaoCompanion
      ? XIAN_YUAN_BY_ID[activeCompanionId]
      : undefined;

  const handleStageTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const gain = tapCultivate();
    if (gain <= 0) return; // throttled
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(12, Math.min(88, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(12, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
    setTapPulseSeq((s) => s + 1);
    const rid = `r_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const fid = `f_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setRipples((prev) => [...prev.slice(-5), { id: rid, x, y }]);
    setFloats((prev) => [
      ...prev.slice(-8),
      {
        id: fid,
        text: isSecondaryActive ? `+${formatNum(gain)} 輔修` : `+${formatNum(gain)} 修為`,
        x,
        y,
        color: activeVisual.isDarkScene
          ? '#ffe494'
          : isSecondaryActive
            ? '#845f1c'
            : gain > activeQiPerSec * 1.4
              ? '#8f291e'
              : '#1e4d47',
      },
    ]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== rid));
    }, 900);
    window.setTimeout(() => {
      setFloats((prev) => prev.filter((f) => f.id !== fid));
    }, 1200);
  };

  const seclusionCost = 40 + state.realmIndex * 25;

  return (
    <div className="mx-auto max-w-6xl px-3 pb-24 pt-3 sm:px-5 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 lg:pt-5">
      {/* Left/Center Main Ink Meditator Stage */}
      <section className="lg:col-span-7">
        <div className="scroll-panel relative overflow-hidden rounded-[6px] p-4 sm:p-5">
          {/* Top quiet realm metadata + Dynamic Scene Indicator */}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#525954]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="font-semibold"
                style={{
                  color: activeVisual.isChaosRealm
                    ? '#5b2c91'
                    : activeVisual.isImmortalRealm
                      ? '#9e680c'
                      : '#1f2421',
                }}
              >
                {activeVisual.sceneTitle}
              </span>
              {previewVisualStage && (
                <span className="text-[11px] font-medium text-[#b83a2d]">
                  (異象預覽)
                </span>
              )}
              <span aria-hidden="true">·</span>
              <span>
                {isSecondaryActive ? '輔修吐納 ' : '吐納 '}
                <span className={`tabular-nums ${isSecondaryActive ? 'text-[#8f5d14]' : 'text-[#2d6a62]'}`}>
                  +{formatNum(activeQiPerSec)}/秒
                </span>
              </span>
              {isSecondaryActive && (
                <span className="rounded-[2px] border border-[#a67c33]/40 bg-[#fbf0d4] px-1.5 py-0 text-[10px] font-medium tabular-nums text-[#785314]">
                  正常+{SECONDARY_QI_SPEED_BONUS_PCT}%
                </span>
              )}
              {stats.activeQiBuffPct > 0 && (
                <span className="rounded-[2px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-1.5 py-0 text-[10px] text-[#8f291e]">
                  悟道 +{stats.activeQiBuffPct}%
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {canUnlockSecondary && (
                <button
                  type="button"
                  onClick={secondaryPathDef ? toggleCultivationTrack : openSecondaryPathChoice}
                  title={secondaryPathDef ? '快捷鍵 Q：切換主修／輔修修煉' : '開闢輔修流派'}
                  className={`inline-flex min-h-[32px] items-center gap-1 rounded-[3px] border px-2 py-1 text-xs font-medium transition-colors ${
                    isSecondaryActive
                      ? 'border-[#a67c33]/70 bg-[#fbf0d4] text-[#785314] hover:bg-[#f2e0b2]'
                      : secondaryPathDef
                        ? 'border-[#2d6a62]/40 bg-[#e9f2ee] text-[#1e4d47] hover:bg-[#d8e8e2]'
                        : 'border-[#a67c33]/50 bg-[#fbf2dd] text-[#6e4910] hover:bg-[#f2e2b4]'
                  }`}
                >
                  <ArrowLeftRight className="h-3 w-3 shrink-0" />
                  <span className="whitespace-nowrap">
                    {secondaryPathDef
                      ? isSecondaryActive
                        ? '輔修中·切主修'
                        : '切輔修'
                      : '開闢輔修'}
                  </span>
                  {secondaryPathDef && (
                    <kbd className="hidden rounded-[2px] border border-current/35 bg-white/50 px-1 font-sans text-[10px] leading-tight sm:inline">
                      Q
                    </kbd>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={toggleAutoCultivate}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-[3px] border border-[#726044]/25 bg-[#f8f4ea] px-2.5 py-1 text-xs text-[#3e4641] transition-colors hover:bg-[#ebe2cf]"
              >
                {state.autoCultivateEnabled ? (
                  <>
                    <Pause className="h-3 w-3 text-[#2d6a62]" />
                    <span>自動掛機中</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 text-[#b83a2d]" />
                    <span>已暫停掛機</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Interactive Clickable Layered Stage */}
          <div className="relative">
            <button
              type="button"
              onClick={handleStageTap}
              aria-label="點擊引靈吐納，獲取修為"
              data-stage-theme={activeVisual.id}
              className="group relative flex h-[330px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-[4px] border border-[#726044]/20 text-left transition-transform active:scale-[0.996] sm:h-[395px]"
            >
              {/* Multi-layer Evolving Realm Scenery (z-0) */}
              <RealmStageScenery stage={activeVisual} resonanceSeq={tapPulseSeq} />

              {/* Top-center Equipped Title Badge with generous headroom above crown/halo (z-20) */}
              {state.activeTitle && (
                <div className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 sm:top-3.5">
                  <TitleBadge title={state.activeTitle} size="md" className="shadow-md" />
                </div>
              )}

              {/* Top-right Dynamic Scene Subtitle Tag (z-20) */}
              <div
                className="pointer-events-none absolute right-3 top-3 z-20 whitespace-nowrap rounded-[3px] border px-2.5 py-0.5 text-[11px] font-medium tracking-[0.14em] backdrop-blur-sm transition-colors duration-300 sm:right-4 sm:top-3.5"
                style={{
                  backgroundColor: activeVisual.typography.subtitleBg,
                  borderColor: activeVisual.typography.subtitleBorder,
                  color: activeVisual.typography.subtitleText,
                }}
              >
                {activeVisual.sceneTitle}
              </div>

              {/* Vertical Calligraphy Realm Banner + Cinnabar Minor Seal + Sub-Layer Badge (z-20) */}
              <div className="pointer-events-none absolute left-3 top-4 z-20 flex flex-col items-center gap-1.5 sm:left-5">
                {!previewVisualStage && isSecondaryActive && secondaryPathDef && (
                  <span
                    className="rounded-[2px] border px-1.5 py-0.5 text-[10px] font-semibold tracking-wider shadow-sm backdrop-blur-sm"
                    style={{
                      backgroundColor: secondaryPathDef.bgTint,
                      borderColor: secondaryPathDef.borderTint,
                      color: secondaryPathDef.accentColor,
                    }}
                  >
                    輔修
                  </span>
                )}
                <div
                  className={`font-calligraphy writing-vertical tracking-[0.22em] transition-colors duration-300 ${
                    displayedMajorName.length >= 4
                      ? 'text-2xl sm:text-3xl'
                      : 'text-3xl sm:text-4xl'
                  }`}
                  style={{
                    color: activeVisual.typography.titleColor,
                    textShadow: activeVisual.typography.titleShadow,
                  }}
                >
                  {displayedMajorName}
                </div>
                <SealStamp
                  text={displayedRealmStage.minorName}
                  size="xs"
                  variant={activeVisual.typography.sealVariant}
                  vertical={true}
                />
                {!previewVisualStage && (
                  <span
                    className="rounded-[2px] border px-1.5 py-0.5 text-[10px] font-medium tabular-nums backdrop-blur-sm"
                    style={{
                      backgroundColor: activeVisual.typography.subtitleBg,
                      borderColor: activeVisual.typography.subtitleBorder,
                      color: activeVisual.typography.subtitleText,
                    }}
                  >
                    {activeSubLayerLabel}
                  </span>
                )}
              </div>

              {/* Dynamic Shared Layered CharacterAvatar (z-10) */}
              <div className="relative z-10 mt-9 transition-transform duration-300 group-hover:scale-[1.02]">
                <CharacterAvatar
                  pose="meditate"
                  size="xl"
                  equippedCostumes={state.equippedCostumes}
                  realmIndex={state.realmIndex}
                  visualStageOverride={previewVisualStage}
                  pulseSeq={tapPulseSeq}
                  realmAccent={activeVisual.backdrop.accent}
                />
              </div>

              {/* Tap prompt at bottom-right calm corner */}
              <div
                className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-[3px] px-2.5 py-1 text-[11px] backdrop-blur-sm transition-colors duration-500"
                style={{
                  backgroundColor: activeVisual.typography.hintBg,
                  color: activeVisual.typography.hintText,
                }}
              >
                輕點畫卷・引靈吐納
              </div>

              {/* Click-Point Ink Ripples */}
              {ripples.map((r) => (
                <span
                  key={r.id}
                  aria-hidden="true"
                  className="animate-ink-ripple pointer-events-none absolute z-20 h-16 w-16 rounded-full border-2"
                  style={{
                    left: `${r.x}%`,
                    top: `${r.y}%`,
                    borderColor: activeVisual.isChaosRealm ? '#ffd978' : activeVisual.backdrop.accent,
                    boxShadow: activeVisual.isChaosRealm
                      ? '0 0 18px rgba(202, 138, 255, 0.72), inset 0 0 10px rgba(202, 138, 255, 0.45)'
                      : undefined,
                  }}
                />
              ))}

              {/* Floating Calligraphy Qi Text */}
              {floats.map((f) => (
                <span
                  key={f.id}
                  aria-hidden="true"
                  className="animate-qi-float font-calligraphy pointer-events-none absolute z-30 -translate-x-1/2 whitespace-nowrap text-xl"
                  style={{
                    left: `${f.x}%`,
                    top: `${f.y}%`,
                    color: f.color ?? '#1e4d47',
                    textShadow: activeVisual.isDarkScene
                      ? '0 2px 8px rgba(10,12,24,0.9)'
                      : '0 1px 2px rgba(245,239,226,0.95)',
                  }}
                >
                  {f.text}
                </span>
              ))}
            </button>

            {/* Wardrobe Quick Entry positioned cleanly outside the stage tap button */}
            <button
              type="button"
              onClick={() => onNavigate('events', 'costumes')}
              className="absolute bottom-3 left-3 z-30 inline-flex min-h-[34px] items-center gap-1 rounded-[3px] border border-[#a67c33]/50 bg-[#fbf3df]/94 px-2.5 py-1 text-[11px] font-medium text-[#6e4910] shadow-sm backdrop-blur-sm hover:bg-[#f4e2b8]"
            >
              <Shirt className="h-3.5 w-3.5 text-[#8f291e]" />
              <span>霓裳換裝</span>
            </button>

            {/* Active Dual-Cultivation Companion Medallion (z-30, outside stage tap button) */}
            {activeCompanionDef && (
              <button
                type="button"
                onClick={() => onNavigate('xianyuan')}
                aria-label={`同修道侶：${activeCompanionDef.name}，共參大道`}
                className="absolute right-3 top-12 z-30 flex items-center gap-2 rounded-full border bg-[#faf5ea]/82 py-1 pl-1 pr-2.5 shadow-sm backdrop-blur-md transition-transform hover:scale-[1.03] sm:right-4 sm:top-14"
                style={{
                  borderColor: activeCompanionDef.themePalette.borderColor,
                }}
              >
                <XianYuanPortrait
                  companion={activeCompanionDef}
                  variant="medallion"
                  className="h-9 w-9 border"
                />
                <div className="text-left leading-tight">
                  <div className="text-[11px] font-semibold text-[#1f2421]">
                    {activeCompanionDef.name}
                  </div>
                  <div
                    className="text-[10px] font-medium"
                    style={{ color: activeCompanionDef.themeColor }}
                  >
                    共參大道 +{activeCompanionDef.companionQiBonusPct}%
                  </div>
                </div>
              </button>
            )}
          </div>

          {/* Dev/Test Quick Realm Visual Evolution Preview Switcher */}
          {onChangePreviewVisualStage && (
            <div className="mt-2.5 flex items-start gap-2 text-[11px]">
              <span className="inline-flex min-h-[32px] shrink-0 items-center gap-1 whitespace-nowrap font-medium text-[#525954]">
                <Eye className="h-3.5 w-3.5 text-[#2d6a62]" />
                <span>預覽異象</span>
              </span>
              <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
                <button
                  type="button"
                  onClick={() => onChangePreviewVisualStage(null)}
                  aria-pressed={previewVisualStage === null}
                  className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-[3px] border px-2.5 py-1 transition-colors ${
                    previewVisualStage === null
                      ? 'border-[#2d6a62] bg-[#2d6a62] font-medium text-[#faf5ea]'
                      : 'border-[#726044]/25 bg-[#f8f4ea] text-[#525954] hover:bg-[#ebe2cf]'
                  }`}
                >
                  當前境界 ({currentVisual.shortLabel})
                </button>
                {REALM_VISUAL_STAGES.map((vs) => {
                  const active = previewVisualStage === vs.id;
                  return (
                    <button
                      key={vs.id}
                      type="button"
                      onClick={() => onChangePreviewVisualStage(vs.id)}
                      aria-pressed={active}
                      className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-[3px] border px-2.5 py-1 transition-colors ${
                        active
                          ? vs.isChaosRealm
                            ? 'border-[#a972e8] bg-[#4c2878] font-medium text-[#ffeaab]'
                            : vs.isImmortalRealm
                              ? 'border-[#a67c33] bg-[#a67c33] font-medium text-[#fffdf7]'
                              : 'border-[#b83a2d] bg-[#b83a2d] font-medium text-[#faf5ea]'
                          : 'border-[#726044]/25 bg-[#f8f4ea] text-[#525954] hover:bg-[#ebe2cf]'
                      }`}
                    >
                      {vs.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cultivation progress bar (sub-layer segments + overflow preserved uncapped) */}
          <div className="mt-4">
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <span className="flex flex-wrap items-center gap-1.5 font-medium text-[#1f2421]">
                <span>{isSecondaryActive ? '輔修修為' : '當前修為'} ·</span>
                <span className={`tabular-nums ${isSecondaryActive ? 'text-[#8f5d14]' : 'text-[#2d6a62]'}`}>
                  {formatNum(activeExp)}
                </span>
                {!isActiveMaxed && (
                  <span className="tabular-nums text-[#525954]"> / {formatNum(activeStage.expRequired)}</span>
                )}
                <span
                  className={`rounded-[2px] border px-1.5 py-0 text-[10px] font-medium tabular-nums ${
                    canAdvanceSubLayer
                      ? 'border-[#a67c33]/65 bg-[#fbf0d4] text-[#785314]'
                      : 'border-[#726044]/25 bg-[#f4efe4] text-[#525954]'
                  }`}
                >
                  {activeSubLayerLabel}（{activeSubLayer + 1}/{activeSubLayerCount}重）
                </span>
              </span>
              <span className="flex items-center gap-2">
                {!isSecondaryActive &&
                  ((state.daoFoundationBonus ?? 0) > 0 || (state.thunderBodyStacks ?? 0) > 0) && (
                    <span className="text-[10px] tabular-nums text-[#845f1c]">
                      {(state.daoFoundationBonus ?? 0) > 0 && `道基+${state.daoFoundationBonus}%`}
                      {(state.daoFoundationBonus ?? 0) > 0 && (state.thunderBodyStacks ?? 0) > 0 && ' · '}
                      {(state.thunderBodyStacks ?? 0) > 0 && `雷體${state.thunderBodyStacks}層`}
                    </span>
                  )}
                {isSecondaryActive && secondaryPathDef && (
                  <span className="text-[10px] text-[#6e4910]">
                    {secondaryPathDef.name}・{secRealmShortName}
                  </span>
                )}
                <span
                  className="tabular-nums font-semibold"
                  style={{ color: rawPct >= 200 ? '#9b6b18' : rawPct >= 150 ? '#2d6a62' : '#8f291e' }}
                >
                  {rawPct}%{isMajorBottleneck && rawPct > 200 ? '（溢位保留）' : ''}
                </span>
              </span>
            </div>
            <div className="relative h-2.5 w-full overflow-hidden rounded-[2px] border border-[#726044]/25 bg-[#e3d9c6]">
              {/* Sub-layer segment ticks (一重..九重) */}
              {!isActiveMaxed &&
                activeThresholds.slice(1, -1).map((th, idx) => {
                  const ratio = th / Math.max(1, activeStage.expRequired);
                  const leftPct = (isMajorBottleneck ? ratio * 50 : ratio * 100).toFixed(2);
                  const reached = idx + 1 <= activeSubLayer;
                  return (
                    <div
                      key={th}
                      aria-hidden="true"
                      className={`pointer-events-none absolute bottom-0 top-0 z-10 w-[1px] ${
                        reached ? 'bg-[#faf5ea]/60' : 'bg-[#1f2421]/22'
                      }`}
                      style={{ left: `${leftPct}%` }}
                    />
                  );
                })}
              {/* 100% / 150% threshold ticks on major bottlenecks */}
              {isMajorBottleneck && (
                <>
                  <div className="pointer-events-none absolute bottom-0 top-0 left-1/2 z-10 w-[1px] bg-[#1f2421]/40" />
                  <div className="pointer-events-none absolute bottom-0 top-0 left-3/4 z-10 w-[1px] bg-[#2d6a62]/50" />
                </>
              )}
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${isMajorBottleneck ? barFillPct : Math.min(100, rawPct)}%`,
                  background: isSecondaryActive
                    ? canBreakSecondary
                      ? 'linear-gradient(90deg, #a67c33 0%, #b83a2d 100%)'
                      : 'linear-gradient(90deg, #8f6514 0%, #c4923b 100%)'
                    : isMajorBottleneck && rawPct >= 200
                      ? 'linear-gradient(90deg, #b83a2d 0%, #c9922c 60%, #f0cf7b 100%)'
                      : isMajorBottleneck && rawPct >= 150
                        ? 'linear-gradient(90deg, #2d6a62 0%, #4b9b8e 65%, #c4923b 100%)'
                        : canBreak
                          ? 'linear-gradient(90deg, #a67c33 0%, #b83a2d 100%)'
                          : 'linear-gradient(90deg, #2d6a62 0%, #4b8a80 100%)',
                }}
              />
            </div>

            {/* Greedy suppression Dao Foundation preview strip (major bottlenecks only) */}
            {canBreak && isMajorBottleneck && (
              <div
                className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[4px] border px-2.5 py-1.5 text-[11px]"
                style={{
                  backgroundColor: previewFoundation.bgColor,
                  borderColor: previewFoundation.borderColor,
                  color: previewFoundation.accentColor,
                }}
              >
                <span className="font-semibold">
                  壓境預覽：{previewFoundation.name}
                  {previewFoundation.bonusPct > 0 && `（永久全屬性 +${previewFoundation.bonusPct}%）`}
                </span>
                <span className="flex items-center gap-1.5 text-[10px]">
                  {(['mortal', 'earth', 'heaven'] as const).map((tid) => {
                    const meta = DAO_FOUNDATIONS[tid];
                    const active = previewFoundation.id === tid;
                    return (
                      <span
                        key={tid}
                        className={`rounded-[2px] px-1.5 py-0.5 ${
                          active ? 'bg-white/75 font-semibold shadow-sm' : 'opacity-60'
                        }`}
                      >
                        {meta.minPct}% {meta.shortTag}
                      </span>
                    );
                  })}
                </span>
              </div>
            )}
          </div>

          {/* Primary Actions Row */}
          <div className="mt-4 space-y-2.5">
            {isMajorBottleneck && !breakthroughCond.allMet && (
              <div className="rounded-[4px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-3 py-1.5 text-[11px] text-[#8f291e]">
                <span className="font-semibold">破境條件：</span>
                {breakthroughCond.items
                  .filter((i) => !i.met)
                  .map((i) => `還差 ${i.label} ${formatNum(i.current)}/${formatNum(i.required)}`)
                  .join(' · ')}
              </div>
            )}
            {isSecondaryActive ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {canBreakSecondary ? (
                  <button
                    type="button"
                    onClick={breakthroughSecondaryRealm}
                    className="flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-4 py-2.5 text-sm font-semibold text-[#faf5ea] shadow-sm transition-all hover:bg-[#a13024] active:scale-[0.98]"
                  >
                    <Zap className="h-4 w-4" />
                    <span className="whitespace-nowrap">
                      {chainableSecondarySteps > 1
                        ? `輔修連破 ${chainableSecondarySteps} 境`
                        : '輔修破境'}
                    </span>
                  </button>
                ) : canAdvanceSubLayer ? (
                  <button
                    type="button"
                    onClick={advanceSubLayer}
                    className="flex min-h-[48px] flex-col items-center justify-center rounded-[4px] border border-[#a67c33] bg-[#fbf0d4] px-4 py-1.5 text-[#785314] shadow-sm transition-all hover:bg-[#f2e0b2] active:scale-[0.98]"
                  >
                    <span className="flex items-center gap-1.5 text-sm font-semibold">
                      <Zap className="h-4 w-4 text-[#a67c33]" />
                      <span>
                        {reachableSubLayer - activeSubLayer > 1
                          ? `輔修連凝 ${reachableSubLayer - activeSubLayer} 重（至${formatSubLayerLabel(reachableSubLayer)}）`
                          : `輔修凝聚・${formatSubLayerLabel(reachableSubLayer)}`}
                      </span>
                    </span>
                    <span className="text-[10px] opacity-85">道韻圓融・微幅提升基礎屬性</span>
                  </button>
                ) : isSecondaryCappedAtPrimary ? (
                  <button
                    type="button"
                    onClick={toggleCultivationTrack}
                    className="flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] border border-[#2d6a62]/55 bg-[#e6f0ec] px-4 py-2.5 text-sm font-semibold text-[#1e4d47] transition-colors hover:bg-[#d8e8e2] active:scale-[0.98]"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                    <span className="whitespace-nowrap">輔修已齊平主修・切回主修 [Q]</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="flex min-h-[48px] cursor-not-allowed items-center justify-center gap-2 rounded-[4px] border border-[#726044]/20 bg-[#e6decb] px-4 py-2.5 text-sm font-semibold text-[#7b8079]"
                  >
                    <Zap className="h-4 w-4" />
                    <span className="whitespace-nowrap tabular-nums">
                      距{nextSubLayerLabel ?? '破境'}尚欠 {formatNum(Math.max(0, nextSubLayerThreshold - activeExp))}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={deepSeclusion}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] border border-[#a67c33]/45 bg-[#fbf2dd] px-4 py-2.5 text-sm font-medium text-[#6e4910] transition-colors hover:bg-[#f2e2b4] active:scale-[0.98]"
                >
                  <span className="whitespace-nowrap">輔修閉關（{formatNum(seclusionCost)} 靈石）</span>
                </button>
              </div>
            ) : isMajorBottleneck && canBreak ? (
              <div className="space-y-2">
                {canAdvanceSubLayer && (
                  <button
                    type="button"
                    onClick={advanceSubLayer}
                    className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-[4px] border border-[#a67c33]/70 bg-[#fbf0d4] px-3 py-1.5 text-xs font-semibold text-[#785314] transition-colors hover:bg-[#f2e0b2] active:scale-[0.99]"
                  >
                    <Zap className="h-3.5 w-3.5 text-[#a67c33]" />
                    <span>
                      先凝聚至【{formatSubLayerLabel(reachableSubLayer)}】（渡劫前微幅提升氣血攻防）
                    </span>
                  </button>
                )}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={safeMajorBreakthrough}
                    disabled={!breakthroughCond.allMet}
                    className={`flex min-h-[48px] flex-col items-center justify-center rounded-[4px] border px-3 py-1.5 transition-colors ${
                      breakthroughCond.allMet
                        ? 'border-[#2d6a62]/60 bg-[#e6f0ec] text-[#1e4d47] hover:bg-[#d8e8e2] active:scale-[0.98]'
                        : 'cursor-not-allowed border-[#726044]/25 bg-[#e6decb] text-[#7b8079]'
                    }`}
                  >
                    <span className="text-sm font-semibold">安穩渡劫（一鍵自動）</span>
                    <span className="text-[10px] opacity-80">固定人道凡基 (+0%) · 保留溢位</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleStartTribulation}
                    disabled={cooldownSecLeft > 0 || !breakthroughCond.allMet}
                    className={`flex min-h-[48px] flex-col items-center justify-center rounded-[4px] border px-3 py-1.5 transition-all ${
                      cooldownSecLeft > 0 || !breakthroughCond.allMet
                        ? 'cursor-not-allowed border-[#726044]/25 bg-[#e6decb] text-[#7b8079]'
                        : previewFoundation.id === 'heaven'
                          ? 'border-[#b37e1c] bg-gradient-to-r from-[#a66e14] to-[#c9922c] text-[#fff8e6] shadow-sm hover:brightness-105 active:scale-[0.98]'
                          : 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] shadow-sm hover:bg-[#a13024] active:scale-[0.98]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 text-sm font-semibold">
                      <Zap className="h-4 w-4" />
                      <span className="tabular-nums">
                        {cooldownSecLeft > 0
                          ? `調息冷卻 ${formattedCooldown}`
                          : isPathBreakthrough
                            ? `大道抉擇・${previewFoundation.name}`
                            : `引雷渡劫・${previewFoundation.name}`}
                      </span>
                    </span>
                    <span className="text-[10px] opacity-85">
                      {firstFailProtected ? '本境首敗免扣修為 · ' : ''}挑戰雷體與高階道基
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {canBreak && !isMaxRealm ? (
                  <button
                    type="button"
                    onClick={breakthroughMinorFast}
                    className="flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-4 py-2.5 text-sm font-semibold text-[#faf5ea] shadow-sm transition-all hover:bg-[#a13024] active:scale-[0.98]"
                  >
                    <Zap className="h-4 w-4" />
                    <span className="whitespace-nowrap">
                      {chainableMinorSteps > 1
                        ? `一鍵連破 ${chainableMinorSteps} 境`
                        : '一鍵突破'}
                    </span>
                  </button>
                ) : canAdvanceSubLayer ? (
                  <button
                    type="button"
                    onClick={advanceSubLayer}
                    className="flex min-h-[48px] flex-col items-center justify-center rounded-[4px] border border-[#a67c33] bg-[#fbf0d4] px-4 py-1.5 text-[#785314] shadow-sm transition-all hover:bg-[#f2e0b2] active:scale-[0.98]"
                  >
                    <span className="flex items-center gap-1.5 text-sm font-semibold">
                      <Zap className="h-4 w-4 text-[#a67c33]" />
                      <span>
                        {reachableSubLayer - activeSubLayer > 1
                          ? `連凝 ${reachableSubLayer - activeSubLayer} 重・至${formatSubLayerLabel(reachableSubLayer)}`
                          : `凝聚・${formatSubLayerLabel(reachableSubLayer)}`}
                      </span>
                    </span>
                    <span className="text-[10px] opacity-85">微幅提升基礎氣血與攻防</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="flex min-h-[48px] cursor-not-allowed items-center justify-center gap-2 rounded-[4px] border border-[#726044]/20 bg-[#e6decb] px-4 py-2.5 text-sm font-semibold text-[#7b8079]"
                  >
                    <Zap className="h-4 w-4" />
                    <span className="whitespace-nowrap tabular-nums">
                      {isMaxRealm
                        ? '已證大道圓滿'
                        : `距${nextSubLayerLabel ?? '破境'}尚欠 ${formatNum(Math.max(0, nextSubLayerThreshold - activeExp))} 修為`}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={deepSeclusion}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] border border-[#2d6a62]/45 bg-[#e6f0ec] px-4 py-2.5 text-sm font-medium text-[#1e4d47] transition-colors hover:bg-[#d8e8e2] active:scale-[0.98]"
                >
                  <span className="whitespace-nowrap">深度閉關（{formatNum(seclusionCost)} 靈石）</span>
                </button>
              </div>
            )}

            {isMajorBottleneck && canBreak && (
              <div className="space-y-2">
                {/* Cooldown pill trigger & Protect pill toggle bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-[#726044]/20 bg-[#f6f1e4] px-2.5 py-2 text-[11px]">
                  {ownedProtectPills.length > 0 && activeProtectEntry && activeProtectMitigation ? (
                    <label className="flex cursor-pointer flex-wrap items-center gap-1.5 text-[#3e4641]">
                      <input
                        type="checkbox"
                        checked={Boolean(state.useProtectPill)}
                        onChange={toggleProtectPill}
                        className="h-4 w-4 accent-[#2d6a62]"
                      />
                      <span>消耗護脈丹保底</span>
                      <select
                        aria-label="選擇護脈丹"
                        value={activeProtectEntry.def.id}
                        onChange={(e) => selectProtectPill(e.target.value)}
                        className="rounded-[3px] border border-[#726044]/30 bg-[#fbf8f1] px-1.5 py-0.5 text-[11px] text-[#1f2421]"
                      >
                        {ownedProtectPills.map(({ def, count }) => {
                          const mit = computeProtectPillMitigation(realmTier, def.grade);
                          return (
                            <option key={def.id} value={def.id}>
                              {def.name} ×{count}（減免 {Math.round(mit.mitigationRatio * 100)}%）
                            </option>
                          );
                        })}
                      </select>
                      <span className="tabular-nums text-[#2d6a62]">
                        生效減免 {Math.round(activeProtectMitigation.mitigationRatio * 100)}%
                      </span>
                      {activeProtectMitigation.suppressionHint && (
                        <span className="text-[10px] text-[#8f291e]">
                          （{activeProtectMitigation.suppressionHint}）
                        </span>
                      )}
                    </label>
                  ) : (
                    <span className="text-[#7b8079]">
                      無護脈丹（失敗依本境所需扣修為，{PILL_GRADES[realmTier].name}品級不壓制）
                    </span>
                  )}

                  {cooldownSecLeft > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowCooldownPillPanel((v) => !v)}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-[3px] border border-[#a67c33]/55 bg-[#fbf2dd] px-2.5 py-0.5 text-[11px] font-semibold text-[#785314] hover:bg-[#f2e2b4]"
                    >
                      <span>服丹調息（{formattedCooldown}）</span>
                    </button>
                  )}
                </div>

                {/* Lightweight cooldown pill panel (歸元丹 only) */}
                {cooldownSecLeft > 0 && showCooldownPillPanel && (
                  <div className="space-y-2 rounded-[4px] border border-[#a67c33]/45 bg-[#fdf8ec] p-2.5 text-[11px]">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[#6e4f16]">
                      <span className="font-semibold">
                        選擇歸元丹消減冷卻（剩餘 {formattedCooldown}）
                      </span>
                      <span className="tabular-nums text-[10px]">
                        本境已服 {pillResistCount} 次
                        {pillResistCount >= 2 && (
                          <strong className="ml-1 text-[#8f291e]">· 丹毒已生，藥效驟減</strong>
                        )}
                      </span>
                    </div>
                    {ownedCooldownPills.length === 0 ? (
                      <div className="py-1 text-[#7b8079]">
                        背包目前無歸元丹，請靜候調息結束或前往丹房煉製。
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {ownedCooldownPills.map(({ def, count }) => {
                          const calc = computeCooldownPillReduction(realmTier, def.grade, pillResistCount);
                          const gMeta = PILL_GRADES[def.grade];
                          const pctText = `${Math.round(calc.finalRatio * 1000) / 10}%`;
                          return (
                            <div
                              key={def.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border px-2 py-1.5"
                              style={{ backgroundColor: gMeta.bgColor, borderColor: gMeta.borderColor }}
                            >
                              <div className="min-w-0">
                                <div className="font-semibold" style={{ color: gMeta.color }}>
                                  {def.name} <span className="font-normal tabular-nums">×{count}</span>
                                </div>
                                <div className="text-[10px] text-[#525954]">
                                  當前生效：縮減冷卻 <strong className="tabular-nums text-[#1f2421]">{pctText}</strong>
                                  {calc.suppressionHint && (
                                    <span className="ml-1 text-[#8f291e]">（{calc.suppressionHint}）</span>
                                  )}
                                  {calc.resistanceActive && (
                                    <span className="ml-1 text-[#8f291e]">（丹毒已生，藥效驟減）</span>
                                  )}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const ok = consumeCooldownPill(def.id);
                                  if (ok && count <= 1) {
                                    setShowCooldownPillPanel(false);
                                  }
                                }}
                                className="min-h-[30px] shrink-0 rounded-[3px] border border-[#8f291e] bg-[#b83a2d] px-2.5 py-0.5 text-[11px] font-medium text-[#faf5ea] hover:bg-[#9c2f23]"
                              >
                                確認服用
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={deepSeclusion}
                  className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-[4px] border border-[#2d6a62]/35 bg-[#eef5f2] px-4 py-1.5 text-xs font-medium text-[#1e4d47] transition-colors hover:bg-[#d8e8e2]"
                >
                  <span>繼續壓境・深度閉關（{formatNum(seclusionCost)} 靈石）</span>
                </button>
              </div>
            )}
          </div>

          {/* Secondary toggles: Breakthrough pill tier & Daily Exp pill bar */}
          <div className="mt-3 space-y-2 border-t border-[#726044]/15 pt-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex cursor-pointer items-center gap-1.5 text-[#3e4641]">
                <input
                  type="checkbox"
                  checked={state.useBreakthroughPill}
                  onChange={toggleBreakthroughPill}
                  className="h-4 w-4 accent-[#b83a2d]"
                />
                <span>破境丹</span>
                <select
                  aria-label="選擇破境丹"
                  value={state.selectedBreakthroughPillId || 'pill_pojing'}
                  onChange={(e) => selectBreakthroughPill(e.target.value)}
                  className="rounded-[3px] border border-[#726044]/30 bg-[#fbf8f1] px-1.5 py-0.5 text-[11px] text-[#1f2421]"
                >
                  <option value="pill_pojing">護脈破境丹 (餘 {Math.max(state.resources.breakthroughPills, state.pillInventory?.pill_pojing ?? 0)})</option>
                  <option value="pill_tianji">天機渡劫丹 (餘 {state.pillInventory?.pill_tianji ?? 0})</option>
                  <option value="pill_chuangshi">創世道源丹 (餘 {state.pillInventory?.pill_chuangshi ?? 0})</option>
                </select>
              </label>

              <span className="text-[11px] tabular-nums text-[#6d4e15]">
                今日已服：<strong className="text-[#8f291e]">{state.dailyExpPillsUsed ?? 0}</strong> / {stats.dailyExpPillCap} 顆
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => consumePill('pill_juqi')}
                className="min-h-[34px] rounded-[3px] border border-[#a67c33]/40 bg-[#fbf2dd] px-2.5 py-1 text-[11px] font-medium text-[#845f1c] hover:bg-[#f4e5c0]"
              >
                聚氣丹 ({Math.max(state.pillInventory?.pill_juqi ?? 0, state.resources.cultivationPills)})
              </button>
              <button
                type="button"
                onClick={openRotationEditor}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-[3px] border border-[#a67c33]/45 bg-[#fbf2dd] px-2.5 py-1 text-[11px] font-medium text-[#6e4910] hover:bg-[#f2e2b4]"
              >
                <Swords className="h-3.5 w-3.5 text-[#8f291e]" />
                <span>六格出手軸</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDivinePowers(true)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-[3px] border border-[#6b337e]/45 bg-[#f2e8f6] px-2.5 py-1 text-[11px] font-semibold text-[#5b2c78] hover:bg-[#e7d8ef]"
              >
                <Swords className="h-3.5 w-3.5" />
                <span>流派神通</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('cave')}
                className="min-h-[34px] rounded-[3px] border border-[#2d6a62]/35 bg-[#e6f0ec] px-2.5 py-1 text-[11px] text-[#1e4d47] hover:bg-[#d7e6e0]"
              >
                前往丹房煉丹
              </button>
              {(state.resources.cleanseLiquid ?? 0) > 0 ? (
                <button
                  type="button"
                  onClick={useCleanseLiquid}
                  className="min-h-[34px] rounded-[3px] border border-[#6f3b7d]/40 bg-[#f0e6f3] px-2.5 py-1 text-[11px] text-[#6f3b7d]"
                >
                  洗髓清丹液重置 ({state.resources.cleanseLiquid})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={buyCleanseLiquid}
                  className="min-h-[34px] rounded-[3px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-2.5 py-1 text-[11px] text-[#8f291e]"
                >
                  清丹液重置 (28券)
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Right Column: Stats, Quick Welfare, Deployed Beast */}
      <aside className="mt-4 space-y-4 lg:col-span-5 lg:mt-0">
        {/* Core Attribute Scroll */}
        <div className="scroll-panel rounded-[6px] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="font-calligraphy text-xl text-[#1f2421]">修士根骨</h2>
              {currentPathDef ? (
                <>
                  <span
                    className="inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: currentPathDef.bgTint,
                      borderColor: currentPathDef.borderTint,
                      color: currentPathDef.accentColor,
                    }}
                  >
                    <span>{currentPathDef.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{currentPathDef.title}</span>
                  </span>
                  {secondaryPathDef ? (
                    <button
                      type="button"
                      onClick={openSecondaryPathChoice}
                      title="點擊調整或散去輔修"
                      className="inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-85"
                      style={{
                        backgroundColor: secondaryPathDef.bgTint,
                        borderColor: secondaryPathDef.borderTint,
                        color: secondaryPathDef.accentColor,
                      }}
                    >
                      <span>
                        輔修・{secondaryPathDef.name}
                        {secRealmShortName ? ` (${secRealmShortName})` : ''}
                      </span>
                    </button>
                  ) : (
                    state.realmIndex >= 12 &&
                    state.realmIndex < SECONDARY_PATH_UNLOCK_REALM_INDEX && (
                      <span className="inline-flex items-center rounded-[3px] border border-[#726044]/20 bg-[#f3ecdc] px-1.5 py-0.5 text-[10px] text-[#6e5f49]">
                        化神開放輔修
                      </span>
                    )
                  )}
                </>
              ) : (
                <span className="inline-flex items-center rounded-[3px] border border-[#726044]/25 bg-[#f3ecdc] px-2 py-0.5 text-[11px] text-[#525954]">
                  {state.realmIndex >= 12 ? '未擇流派' : '散修（金丹擇道）'}
                </span>
              )}
            </div>
            <span className="text-xs tabular-nums text-[#525954]">
              靈石 +{formatNum(stats.stonesPerSec)}/秒
            </span>
          </div>

          {state.realmIndex >= 12 && !state.cultivationPath && (
            <div className="mb-3 flex items-center justify-between gap-2 rounded-[4px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-3 py-2 text-xs">
              <span className="text-[#8f291e]">
                尚未歸入修仙流派，擇道可獲專屬境界稱謂與流派特性
              </span>
              <button
                type="button"
                onClick={openPathChoice}
                className="min-h-[32px] shrink-0 rounded-[3px] border border-[#8f291e] bg-[#b83a2d] px-2.5 py-1 text-[11px] font-medium text-[#faf5ea] hover:bg-[#9c2f23]"
              >
                補選流派
              </button>
            </div>
          )}

          {state.realmIndex >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
            state.cultivationPath &&
            !secondaryPathDef && (
              <div className="mb-3 flex items-center justify-between gap-2 rounded-[4px] border border-[#a67c33]/40 bg-[#fbf2dd] px-3 py-2 text-xs">
                <span className="text-[#6e4910]">
                  化神元神已成，可免費開闢第二流派<strong>輔修</strong>（正常修煉速度 +40%，同境可達主修一半戰力）
                </span>
                <button
                  type="button"
                  onClick={openSecondaryPathChoice}
                  className="min-h-[32px] shrink-0 rounded-[3px] border border-[#a67c33] bg-[#a67c33] px-2.5 py-1 text-[11px] font-medium text-[#faf5ea] hover:bg-[#8c6726]"
                >
                  選擇輔修
                </button>
              </div>
            )}

          <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
            <div className="flex items-center justify-between border-b border-[#726044]/15 pb-1.5">
              <span className="text-[#525954]">氣血</span>
              <span className="font-semibold tabular-nums">{formatNum(stats.maxHp)}</span>
            </div>
            <div className="flex items-center justify-between border-b border-[#726044]/15 pb-1.5">
              <span className="text-[#525954]">攻擊</span>
              <span className="font-semibold tabular-nums">{formatNum(stats.atk)}</span>
            </div>
            <div className="flex items-center justify-between border-b border-[#726044]/15 pb-1.5">
              <span className="text-[#525954]">防禦</span>
              <span className="font-semibold tabular-nums">{formatNum(stats.def)}</span>
            </div>
            <div className="flex items-center justify-between border-b border-[#726044]/15 pb-1.5">
              <span className="text-[#525954]">身法</span>
              <span className="font-semibold tabular-nums">{formatNum(stats.spd)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#525954]">暴擊率</span>
              <span className="font-semibold tabular-nums">{Math.round(stats.crit * 100)}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#525954]">尋仙令</span>
              <span className="font-semibold tabular-nums text-[#8f291e]">{state.resources.gachaTickets}</span>
            </div>
          </div>

          {/* Percentage multiplier summary strip */}
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#726044]/15 pt-2.5 text-[10px] tabular-nums">
            <span className="rounded-[2px] bg-[#fdf0e1] px-1.5 py-0.5 text-[#8f291e]">攻 +{stats.pctBreakdown.atkPct}%</span>
            <span className="rounded-[2px] bg-[#e6f0ec] px-1.5 py-0.5 text-[#1e4d47]">血 +{stats.pctBreakdown.hpPct}%</span>
            <span className="rounded-[2px] bg-[#e4ebf5] px-1.5 py-0.5 text-[#2c4e7e]">防 +{stats.pctBreakdown.defPct}%</span>
            <span className="rounded-[2px] bg-[#fbf2dd] px-1.5 py-0.5 text-[#6d4e15]">修煉 +{stats.pctBreakdown.qiPct}%</span>
            <span className="rounded-[2px] bg-[#f0e6f3] px-1.5 py-0.5 text-[#6f3b7d]">掉落 +{stats.dropBonusPct}%</span>
            {stats.pathReflectPct > 0 && (
              <span className="rounded-[2px] bg-[#faf1df] px-1.5 py-0.5 text-[#8c5d12]">反傷 {stats.pathReflectPct}%</span>
            )}
            {stats.pathLifestealPct > 0 && (
              <span className="rounded-[2px] bg-[#f2e8f6] px-1.5 py-0.5 text-[#6b337e]">吸血 {stats.pathLifestealPct}%</span>
            )}
            {(stats.pathTurnShieldPct > 0 || stats.pathTurnHealPct > 0) && (
              <span className="rounded-[2px] bg-[#fcf6e2] px-1.5 py-0.5 text-[#a46f0e]">
                護盾 {stats.pathTurnShieldPct}%・自癒 {stats.pathTurnHealPct}%
              </span>
            )}
            {stats.pathTurnMpBonus > 0 && (
              <span className="rounded-[2px] bg-[#e9f2ee] px-1.5 py-0.5 text-[#2d6a62]">回靈 +{stats.pathTurnMpBonus}</span>
            )}
            {stats.pctBreakdown.xianYuanQiPct > 0 && (
              <span className="rounded-[2px] bg-[#faece8] px-1.5 py-0.5 text-[#8f291e]">
                仙緣 +{stats.pctBreakdown.xianYuanQiPct}%
              </span>
            )}
            {stats.companionLifestealPct > 0 && (
              <span className="rounded-[2px] bg-[#f2e8f6] px-1.5 py-0.5 text-[#6b337e]">
                仙緣吸血 +{stats.companionLifestealPct}%
              </span>
            )}
          </div>

          {/* Resource strip for mobile */}
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#726044]/15 pt-3 text-center text-xs">
            <div>
              <div className="text-[#7b8079]">靈石</div>
              <div className="mt-0.5 font-semibold tabular-nums text-[#1f2421]">{formatNum(state.resources.spiritStones)}</div>
            </div>
            <div>
              <div className="text-[#7b8079]">仙玉</div>
              <div className="mt-0.5 font-semibold tabular-nums text-[#2d6a62]">{formatNum(state.resources.immortalJade)}</div>
            </div>
            <div>
              <div className="text-[#7b8079]">代金券</div>
              <div className="mt-0.5 font-semibold tabular-nums text-[#b83a2d]">{formatNum(state.resources.vouchers)}</div>
            </div>
          </div>
        </div>

        {/* Daily Sign-in & Welfare Entry */}
        <div className="scroll-panel-gold rounded-[6px] p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-calligraphy text-xl text-[#6e4f16]">仙緣豪禮・禮包</h3>
              <p className="text-xs text-[#6f5a33]">
                {state.monthlyCardActive ? '清風月卡生效中' : '未啟用月卡'} ·{' '}
                {state.lifetimeCardActive ? '九霄終身卡永久生效' : '累充可升 VIP15'}
              </p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={claimDailySignIn}
              disabled={!canSignIn}
              className={`min-h-[42px] rounded-[4px] border px-3 py-2 text-xs font-medium transition-colors ${
                canSignIn
                  ? 'border-[#a67c33] bg-[#faf0d3] text-[#785314] hover:bg-[#f2e2b4]'
                  : 'cursor-not-allowed border-[#726044]/20 bg-[#ebe4d4] text-[#7b8079]'
              }`}
            >
              {canSignIn ? `每日簽到（第 ${state.signInDay + 1} 日）` : '今日已簽到'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="min-h-[42px] rounded-[4px] border border-[#2d6a62]/40 bg-[#e6f0ec] px-3 py-2 text-xs font-medium text-[#1e4d47] transition-colors hover:bg-[#d7e6e0]"
            >
              前往代金券盛典
            </button>
          </div>
        </div>

        {/* Deployed Spirit Beast Quick Card */}
        {deployedBeast && deployedBeastDef && (
          <div className="scroll-panel-jade rounded-[6px] p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-[#2d6a62]/30 bg-[#f3ede0]">
                  {deployedBeastDef.imageUrl ? (
                    <img
                      src={deployedBeastDef.imageUrl}
                      alt={deployedBeastDef.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain p-0.5"
                    />
                  ) : (
                    <span className="font-calligraphy text-xl text-[#2d6a62]">
                      {deployedBeastDef.element}
                    </span>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#1f2421]">
                    <span>{deployedBeastDef.name}</span>
                    <span className="text-xs font-normal text-[#2d6a62]">Lv.{deployedBeast.level}</span>
                  </div>
                  <div className="text-xs text-[#525954]">
                    助戰技：{deployedBeastDef.skillName}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('cave')}
                className="min-h-[36px] rounded-[3px] border border-[#2d6a62]/35 px-3 py-1 text-xs text-[#1e4d47] hover:bg-[#2d6a62]/10"
              >
                前往靈獸園
              </button>
            </div>
          </div>
        )}
      </aside>

      {showTribulation && (
        <TribulationModal
          realmIndex={state.realmIndex}
          realmName={currentRealmDisplayName}
          nextRealmName={nextRealmDisplayName}
          maxHp={stats.maxHp}
          reqExp={stage.expRequired}
          currentExp={state.exp}
          qiPerSec={stats.qiPerSec}
          firstFailProtected={firstFailProtected}
          cultivationPath={state.cultivationPath}
          targetFoundation={previewFoundation}
          availablePills={availableTribulationPills}
          healPills={ownedHealPills}
          protectPillName={protectEnabled && activeProtectEntry ? activeProtectEntry.def.name : null}
          protectPillMitigationPct={
            protectEnabled && activeProtectMitigation
              ? Math.round(activeProtectMitigation.mitigationRatio * 100)
              : 0
          }
          onFinish={handleFinishTribulation}
          onClose={() => setShowTribulation(false)}
        />
      )}

      {showDivinePowers && (
        <DivinePowerPanel
          onClose={() => setShowDivinePowers(false)}
          onGoDaoFeast={() => {
            setShowDivinePowers(false);
            onNavigate('events', 'daoFeast');
          }}
        />
      )}
    </div>
  );
};
