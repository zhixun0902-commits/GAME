import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Shield, Sparkles, Zap } from 'lucide-react';
import { CultivationPathId } from '../types/game';
import {
  computeTribulationFailureLoss,
  DaoFoundationMeta,
  formatCooldownDuration,
  getPathTribulationPerk,
  getTribulationCooldownMs,
  getTribulationWaveConfig,
  HEART_DEMON_QUESTIONS,
  THUNDER_CHARGE_MS,
} from '../data/tribulation';
import { computeHealPillEffect, getRealmPillTier } from '../data/pills';
import { formatNum } from '../systems/gameLogic';

export interface TribulationOutcome {
  success: boolean;
  tier: DaoFoundationMeta;
  thunderBodyGained: number;
  pillsConsumed: number;
  consumedHealPillIds: string[];
  heartDemonPassed: boolean;
  heartDemonFailedOnce: boolean;
}

export interface AvailableHealPillItem {
  id: string;
  name: string;
  grade: number;
  count: number;
}

interface TribulationModalProps {
  realmIndex: number;
  realmName: string;
  nextRealmName: string;
  maxHp: number;
  reqExp: number;
  currentExp: number;
  qiPerSec: number;
  firstFailProtected: boolean;
  cultivationPath: CultivationPathId | null;
  targetFoundation: DaoFoundationMeta;
  availablePills: number; // legacy breakthrough/exp pills fallback
  healPills?: AvailableHealPillItem[]; // graded 渡劫丹 series
  protectPillName?: string | null;
  protectPillMitigationPct?: number;
  onFinish: (outcome: TribulationOutcome) => void;
  onClose: () => void;
}

type TacticalAction = 'guard' | 'pill' | 'tank';
type Phase = 'lightning' | 'heartDemon' | 'victory' | 'defeat';

export const TribulationModal: React.FC<TribulationModalProps> = ({
  realmIndex,
  realmName,
  nextRealmName,
  maxHp,
  reqExp,
  currentExp,
  qiPerSec,
  firstFailProtected,
  cultivationPath,
  targetFoundation,
  availablePills,
  healPills = [],
  protectPillName = null,
  protectPillMitigationPct = 0,
  onFinish,
  onClose,
}) => {
  const majorIndex = Math.floor(Math.max(0, realmIndex) / 4);
  const realmTier = getRealmPillTier(majorIndex);
  const cooldownLabel = useMemo(
    () => formatCooldownDuration(getTribulationCooldownMs(majorIndex) / 1000),
    [majorIndex]
  );
  const waveConfig = useMemo(
    () => getTribulationWaveConfig(realmIndex, targetFoundation.id),
    [realmIndex, targetFoundation.id]
  );
  const perk = useMemo(() => getPathTribulationPerk(cultivationPath), [cultivationPath]);
  const demonQuestion = useMemo(
    () => HEART_DEMON_QUESTIONS[Math.floor(Math.random() * HEART_DEMON_QUESTIONS.length)],
    []
  );

  const [phase, setPhase] = useState<Phase>('lightning');
  const [waveIdx, setWaveIdx] = useState(0); // 0 .. totalWaves-1
  const [hp, setHp] = useState(maxHp);
  const [shield, setShield] = useState(() => Math.round(maxHp * perk.startShieldPct));
  const [chargePct, setChargePct] = useState(0);
  const [guardCooldown, setGuardCooldown] = useState(0); // waves remaining
  const [pillsLeft, setPillsLeft] = useState(2); // max 2 uses per trial
  const [pillsConsumed, setPillsConsumed] = useState(0);
  const [consumedHealPillIds, setConsumedHealPillIds] = useState<string[]>([]);
  const [thunderBodyGained, setThunderBodyGained] = useState(0);
  const [heartDemonFailedOnce, setHeartDemonFailedOnce] = useState(false);
  const [strikeFlash, setStrikeFlash] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [lastLog, setLastLog] = useState<string>(
    perk.startShieldPct > 0
      ? `劫雲壓境！佛光凝聚護盾 ${formatNum(Math.round(maxHp * perk.startShieldPct))}，請於蓄力結束前抉擇。`
      : `劫雲壓境！${waveConfig.title}即將降臨，請於蓄力結束前擇一應對。`
  );
  const [finalOutcome, setFinalOutcome] = useState<TribulationOutcome | null>(null);
  const [demonResultNote, setDemonResultNote] = useState<string | null>(null);

  const waveResolvedRef = useRef(false);
  const finishedRef = useRef(false);
  const chargeTimerRef = useRef<number | null>(null);
  const nextWaveTimerRef = useRef<number | null>(null);

  const currentRawDamage = Math.round(maxHp * (waveConfig.waveDamagesPct[waveIdx] ?? 0.35));

  const triggerHitFx = useCallback(() => {
    setStrikeFlash(true);
    setShaking(true);
    window.setTimeout(() => setStrikeFlash(false), 320);
    window.setTimeout(() => setShaking(false), 420);
  }, []);

  const finalize = useCallback(
    (outcome: TribulationOutcome) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setFinalOutcome(outcome);
      setPhase(outcome.success ? 'victory' : 'defeat');
      onFinish(outcome);
    },
    [onFinish]
  );

  const resolveWave = useCallback(
    (action: TacticalAction) => {
      if (phase !== 'lightning' || waveResolvedRef.current || finishedRef.current) return;
      waveResolvedRef.current = true;
      if (chargeTimerRef.current) {
        window.clearInterval(chargeTimerRef.current);
        chargeTimerRef.current = null;
      }

      let curHp = hp;
      let curShield = shield;
      let nextGuardCd = Math.max(0, guardCooldown - 1);
      let nextPillsLeft = pillsLeft;
      let nextPillsConsumed = pillsConsumed;
      let nextConsumedHealIds = consumedHealPillIds;
      let nextThunderStacks = thunderBodyGained;
      let dmgMult = 1;
      let note = '';

      if (action === 'guard' && guardCooldown <= 0) {
        dmgMult = 1 - perk.guardReduction;
        nextGuardCd = 1;
        note = perk.guardNote
          ? `【祭寶護體】${perk.guardNote} 減傷 ${Math.round(perk.guardReduction * 100)}%。`
          : `【祭寶護體】法寶光華撐開，減傷 ${Math.round(perk.guardReduction * 100)}%。`;
      } else if (action === 'pill' && pillsLeft > 0) {
        // Prioritize highest-grade owned 渡劫丹 (heal series)
        const usedCounts: Record<string, number> = {};
        for (const id of consumedHealPillIds) {
          usedCounts[id] = (usedCounts[id] ?? 0) + 1;
        }
        const bestHealPill = [...healPills]
          .filter((p) => p.count - (usedCounts[p.id] ?? 0) > 0)
          .sort((a, b) => b.grade - a.grade)[0];

        if (bestHealPill) {
          const eff = computeHealPillEffect(realmTier, bestHealPill.grade);
          const healRatio = perk.pillHealPct + eff.extraHealPct;
          const healAmt = Math.round(maxHp * healRatio);
          curHp = Math.min(maxHp, curHp + healAmt);
          dmgMult = Math.max(0.2, 1 - eff.damageReduction);
          nextPillsLeft -= 1;
          nextConsumedHealIds = [...consumedHealPillIds, bestHealPill.id];
          note = `【${bestHealPill.name}】回復 ${formatNum(healAmt)} 氣血並減傷 ${Math.round(eff.damageReduction * 100)}%${eff.suppressionHint ? `（${eff.suppressionHint}）` : ''}。`;
        } else {
          const hasRealPill = availablePills - pillsConsumed > 0;
          const healRatio = perk.pillHealPct + (hasRealPill ? 0.08 : 0);
          const healAmt = Math.round(maxHp * healRatio);
          curHp = Math.min(maxHp, curHp + healAmt);
          dmgMult = hasRealPill ? 0.7 : 0.8;
          nextPillsLeft -= 1;
          if (hasRealPill) nextPillsConsumed += 1;
          note = `【吞丹調息】回復 ${formatNum(healAmt)} 氣血並減傷 ${hasRealPill ? '30%' : '20%'}。`;
        }
      } else {
        dmgMult = perk.tankDamageMult;
        note =
          cultivationPath === 'body'
            ? '【肉身硬扛】荒古肉身扛雷（僅受 80% 傷），淬體雷體 +1！'
            : '【肉身硬扛】以凡軀直迎天雷，若倖存則雷體 +1！';
      }

      let incoming = Math.max(1, Math.round(currentRawDamage * dmgMult));
      if (curShield > 0) {
        const absorbed = Math.min(curShield, incoming);
        curShield -= absorbed;
        incoming -= absorbed;
      }

      const afterHp = Math.max(0, curHp - incoming);
      triggerHitFx();

      let postHp = afterHp;
      if (afterHp > 0) {
        if (action === 'tank' || (action === 'guard' && guardCooldown > 0) || (action === 'pill' && pillsLeft <= 0)) {
          nextThunderStacks += 1;
        }
        if (perk.postWaveHealPct > 0) {
          const regen = Math.round(maxHp * perk.postWaveHealPct);
          postHp = Math.min(maxHp, afterHp + regen);
          note += ` 煞氣回春 +${formatNum(regen)}。`;
        }
      }

      setHp(postHp);
      setShield(curShield);
      setGuardCooldown(nextGuardCd);
      setPillsLeft(nextPillsLeft);
      setPillsConsumed(nextPillsConsumed);
      setConsumedHealPillIds(nextConsumedHealIds);
      setThunderBodyGained(nextThunderStacks);
      setChargePct(100);
      setLastLog(`第 ${waveIdx + 1} 道雷劈下，承受 ${formatNum(incoming)} 傷害！${note}`);

      if (postHp <= 0) {
        nextWaveTimerRef.current = window.setTimeout(() => {
          finalize({
            success: false,
            tier: targetFoundation,
            thunderBodyGained: nextThunderStacks,
            pillsConsumed: nextPillsConsumed,
            consumedHealPillIds: nextConsumedHealIds,
            heartDemonPassed: false,
            heartDemonFailedOnce: false,
          });
        }, 550);
        return;
      }

      const isLastWave = waveIdx + 1 >= waveConfig.totalWaves;
      nextWaveTimerRef.current = window.setTimeout(() => {
        if (isLastWave) {
          if (targetFoundation.hasHeartDemon) {
            setPhase('heartDemon');
            setLastLog('九霄雷散，心魔悄然滋生！請擇定本心回應。');
          } else {
            finalize({
              success: true,
              tier: targetFoundation,
              thunderBodyGained: nextThunderStacks,
              pillsConsumed: nextPillsConsumed,
              consumedHealPillIds: nextConsumedHealIds,
              heartDemonPassed: false,
              heartDemonFailedOnce: false,
            });
          }
        } else {
          waveResolvedRef.current = false;
          setWaveIdx((w) => w + 1);
          setChargePct(0);
        }
      }, 560);
    },
    [
      availablePills,
      consumedHealPillIds,
      cultivationPath,
      currentRawDamage,
      finalize,
      guardCooldown,
      healPills,
      hp,
      maxHp,
      perk,
      phase,
      pillsConsumed,
      pillsLeft,
      realmTier,
      shield,
      targetFoundation,
      thunderBodyGained,
      triggerHitFx,
      waveConfig.totalWaves,
      waveIdx,
    ]
  );

  // 2.2s lightning charge timer for each wave
  useEffect(() => {
    if (phase !== 'lightning') return;
    waveResolvedRef.current = false;
    const startAt = Date.now();
    setChargePct(0);
    chargeTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startAt;
      const pct = Math.min(100, (elapsed / THUNDER_CHARGE_MS) * 100);
      setChargePct(pct);
      if (elapsed >= THUNDER_CHARGE_MS) {
        if (chargeTimerRef.current) {
          window.clearInterval(chargeTimerRef.current);
          chargeTimerRef.current = null;
        }
        resolveWave('tank');
      }
    }, 50);

    return () => {
      if (chargeTimerRef.current) {
        window.clearInterval(chargeTimerRef.current);
        chargeTimerRef.current = null;
      }
    };
  }, [phase, waveIdx, resolveWave]);

  useEffect(() => {
    return () => {
      if (chargeTimerRef.current) window.clearInterval(chargeTimerRef.current);
      if (nextWaveTimerRef.current) window.clearTimeout(nextWaveTimerRef.current);
    };
  }, []);

  const handleHeartDemonChoice = (isCorrect: boolean, resultText: string) => {
    if (phase !== 'heartDemon' || finishedRef.current) return;
    setDemonResultNote(resultText);
    if (isCorrect) {
      finalize({
        success: true,
        tier: targetFoundation,
        thunderBodyGained,
        pillsConsumed,
        consumedHealPillIds,
        heartDemonPassed: true,
        heartDemonFailedOnce: false,
      });
      return;
    }

    const penaltyPct = Math.max(0.1, 0.3 - perk.heartDemonReduction);
    const dmg = Math.max(1, Math.round(hp * penaltyPct));
    const afterHp = Math.max(0, hp - dmg);
    setHp(afterHp);
    setHeartDemonFailedOnce(true);
    triggerHitFx();

    if (afterHp <= 0) {
      finalize({
        success: false,
        tier: targetFoundation,
        thunderBodyGained,
        pillsConsumed,
        consumedHealPillIds,
        heartDemonPassed: false,
        heartDemonFailedOnce: true,
      });
    } else {
      finalize({
        success: true,
        tier: targetFoundation,
        thunderBodyGained,
        pillsConsumed,
        consumedHealPillIds,
        heartDemonPassed: true,
        heartDemonFailedOnce: true,
      });
    }
  };

  const hpPct = Math.max(0, Math.min(100, Math.round((hp / maxHp) * 100)));
  const remainingSec = Math.max(0, ((100 - chargePct) / 100) * (THUNDER_CHARGE_MS / 1000)).toFixed(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12131a]/75 p-3 backdrop-blur-[3px]">
      <div
        className={`relative w-full max-w-lg overflow-hidden rounded-[8px] border border-[#c4923b]/60 bg-gradient-to-b from-[#1f212b] via-[#272630] to-[#1a1820] text-[#f4ede0] shadow-2xl ${
          shaking ? 'animate-tribulation-shake' : ''
        }`}
      >
        {/* Lightning strike flash overlay */}
        {strikeFlash && (
          <div className="pointer-events-none absolute inset-0 z-30 bg-[#f6e8ff]/75 animate-tribulation-flash" />
        )}

        {/* Header */}
        <div className="border-b border-[#c4923b]/30 bg-[#17161e]/80 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-1.5 font-calligraphy text-2xl tracking-wide text-[#f7dfa0]">
                <Zap className="h-5 w-5 text-[#e8c264]" />
                <span>{waveConfig.title}</span>
              </h3>
              <div className="mt-0.5 text-[11px] text-[#c7beae]">
                {realmName} → <span className="text-[#f3d485]">{nextRealmName}</span>
              </div>
            </div>
            <div
              className="rounded-[4px] border px-2.5 py-1 text-xs font-semibold"
              style={{
                borderColor: targetFoundation.borderColor,
                color: targetFoundation.id === 'heaven' ? '#ffd97a' : targetFoundation.id === 'earth' ? '#8ce0d2' : '#e0d6c2',
                backgroundColor: 'rgba(255,255,255,0.06)',
              }}
            >
              目標：{targetFoundation.name}
            </div>
          </div>

          {/* HP / Shield Bar */}
          <div className="mt-3 space-y-1 text-xs">
            <div className="flex items-center justify-between tabular-nums">
              <span>
                護體氣血：{formatNum(hp)} / {formatNum(maxHp)}
                {shield > 0 && (
                  <span className="ml-2 text-[#f0cf7b]">護盾 +{formatNum(shield)}</span>
                )}
              </span>
              <span className="text-[#d4c7b0]">
                雷體 <strong className="text-[#f4c96d]">{thunderBodyGained}</strong> 層
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#3a3642]">
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${hpPct}%`,
                  background: hpPct <= 30
                    ? 'linear-gradient(90deg, #a62b22, #e04f3e)'
                    : 'linear-gradient(90deg, #2d7d72, #54b8a7)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 p-4">
          {phase === 'lightning' && (
            <>
              <div className="rounded-[6px] border border-[#9270c7]/40 bg-[#2a2338]/85 p-3.5 text-center">
                <div className="flex items-center justify-between text-xs text-[#d6c2f5]">
                  <span>
                    第 <strong className="text-sm text-white">{waveIdx + 1}</strong> / {waveConfig.totalWaves} 道天雷
                  </span>
                  <span className="tabular-nums text-[#ffd285]">
                    預計傷害：{formatNum(currentRawDamage)}
                  </span>
                </div>

                {/* 2.2s Charge bar */}
                <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full border border-[#a984e3]/40 bg-[#181421]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7c53c2] via-[#c78ff7] to-[#fff1b8] transition-all duration-75"
                    style={{ width: `${chargePct}%` }}
                  />
                </div>
                <div className="mt-1.5 text-[11px] tabular-nums text-[#c4b4de]">
                  天雷蓄力中… {remainingSec}s 後劈下（逾時默認硬扛）
                </div>
              </div>

              <div className="min-h-[34px] rounded-[4px] border border-white/10 bg-black/25 px-3 py-1.5 text-[11px] leading-relaxed text-[#e8decb]">
                {lastLog}
              </div>

              <div className="text-[10px] text-[#b8ae9e]">流派連動：{perk.label}</div>

              {/* 3 Tactical Buttons */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  disabled={guardCooldown > 0 || waveResolvedRef.current}
                  onClick={() => resolveWave('guard')}
                  className={`flex min-h-[58px] flex-col items-center justify-center rounded-[5px] border px-2 py-2 text-center transition-all ${
                    guardCooldown > 0
                      ? 'cursor-not-allowed border-white/15 bg-white/5 text-white/40'
                      : 'border-[#5eb0a2] bg-[#1e4a44] text-[#e6faf6] hover:bg-[#265c55] active:scale-[0.98]'
                  }`}
                >
                  <span className="flex items-center gap-1 text-xs font-semibold">
                    <Shield className="h-3.5 w-3.5" />
                    祭寶護體
                  </span>
                  <span className="mt-0.5 text-[10px] opacity-85">
                    {guardCooldown > 0
                      ? `冷卻 ${guardCooldown} 波`
                      : `減傷 ${Math.round(perk.guardReduction * 100)}%`}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={pillsLeft <= 0 || waveResolvedRef.current}
                  onClick={() => resolveWave('pill')}
                  className={`flex min-h-[58px] flex-col items-center justify-center rounded-[5px] border px-2 py-2 text-center transition-all ${
                    pillsLeft <= 0
                      ? 'cursor-not-allowed border-white/15 bg-white/5 text-white/40'
                      : 'border-[#c9963c] bg-[#4f3a15] text-[#fff1cc] hover:bg-[#664b1c] active:scale-[0.98]'
                  }`}
                >
                  <span className="flex items-center gap-1 text-xs font-semibold">
                    <Sparkles className="h-3.5 w-3.5" />
                    吞丹調息
                  </span>
                  <span className="mt-0.5 text-[10px] opacity-85">
                    回{Math.round(perk.pillHealPct * 100)}%+減傷（餘 {pillsLeft}）
                  </span>
                </button>

                <button
                  type="button"
                  disabled={waveResolvedRef.current}
                  onClick={() => resolveWave('tank')}
                  className="flex min-h-[58px] flex-col items-center justify-center rounded-[5px] border border-[#c95344] bg-[#4f1d19] px-2 py-2 text-center text-[#ffe6e3] transition-all hover:bg-[#692721] active:scale-[0.98]"
                >
                  <span className="flex items-center gap-1 text-xs font-semibold">
                    <Flame className="h-3.5 w-3.5" />
                    肉身硬扛
                  </span>
                  <span className="mt-0.5 text-[10px] opacity-85">
                    受{Math.round(perk.tankDamageMult * 100)}%傷 · 雷體 +1
                  </span>
                </button>
              </div>
            </>
          )}

          {phase === 'heartDemon' && (
            <div className="space-y-3">
              <div className="rounded-[6px] border border-[#c96f98]/50 bg-[#2d1c2e] p-3.5">
                <div className="text-xs font-semibold text-[#f3b6d2]">
                  心魔劫 · {demonQuestion.title}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#f7edf2]">
                  {demonQuestion.prompt}
                </p>
                <p className="mt-1.5 text-[10px] text-[#cbb6c8]">
                  提示：擇正道本心可直接過關；誤入魔念將扣除約 30% 當前氣血。
                </p>
              </div>

              <div className="space-y-2">
                {demonQuestion.choices.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleHeartDemonChoice(ch.isCorrect, ch.resultText)}
                    className="w-full rounded-[5px] border border-[#c4923b]/45 bg-[#2a2533] px-3.5 py-2.5 text-left transition-colors hover:border-[#f0cf7b] hover:bg-[#383045]"
                  >
                    <div className="text-xs font-semibold text-[#fae3a8]">{ch.label}</div>
                    <div className="mt-0.5 text-[11px] text-[#d6cbbe]">{ch.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {(phase === 'victory' || phase === 'defeat') && finalOutcome && (
            <div className="space-y-3 text-center">
              <div
                className={`font-calligraphy text-3xl tracking-wider ${
                  phase === 'victory' ? 'text-[#ffd97a]' : 'text-[#e87061]'
                }`}
              >
                {phase === 'victory' ? '渡劫功成・證就道基' : '渡劫受創・道心待磨'}
              </div>
              {demonResultNote && (
                <p className="text-xs text-[#e6c8d8]">{demonResultNote}</p>
              )}
              <div className="rounded-[5px] border border-white/15 bg-black/25 p-3 text-left text-xs leading-relaxed text-[#ede4d4]">
                {phase === 'victory' ? (
                  <>
                    <div>
                      境界晉升：<strong>{realmName}</strong> →{' '}
                      <strong className="text-[#ffd97a]">{nextRealmName}</strong>
                    </div>
                    <div>
                      凝結道基：
                      <strong style={{ color: finalOutcome.tier.id === 'heaven' ? '#ffd97a' : finalOutcome.tier.id === 'earth' ? '#8ce0d2' : '#f4ede0' }}>
                        {finalOutcome.tier.name}
                      </strong>
                      {finalOutcome.tier.bonusPct > 0 && (
                        <span>（永久全屬性 +{finalOutcome.tier.bonusPct}%）</span>
                      )}
                    </div>
                    <div>
                      淬體收穫：本次累計雷體 <strong className="text-[#ffd97a]">+{finalOutcome.thunderBodyGained}</strong> 層（永久加氣血／防禦）
                    </div>
                    {finalOutcome.heartDemonFailedOnce && (
                      <div className="text-[#f0b4aa]">
                        心魔微損，但已強行鎮壓並保住天道無暇基！
                      </div>
                    )}
                  </>
                ) : (() => {
                  const lossInfo = computeTribulationFailureLoss(
                    reqExp,
                    currentExp,
                    targetFoundation.id,
                    firstFailProtected
                  );
                  const mitigatedLoss =
                    !firstFailProtected && protectPillName && lossInfo.rawLoss > 0
                      ? Math.floor(lossInfo.rawLoss * (1 - protectPillMitigationPct / 100))
                      : lossInfo.rawLoss;
                  const displayLoss = firstFailProtected ? 0 : Math.min(currentExp, mitigatedLoss);
                  const equivMins =
                    displayLoss > 0 && qiPerSec > 0
                      ? Math.max(0.1, Number((displayLoss / (qiPerSec * 60)).toFixed(1)))
                      : 0;
                  return (
                    <>
                      <div>護體氣血耗盡，此次手動引雷未能度過。</div>
                      {firstFailProtected ? (
                        <div className="mt-1 font-semibold text-[#8ce0d2]">
                          初次引雷，殘魂護脈！本境首次失敗免扣修為。
                        </div>
                      ) : lossInfo.rawLoss > 0 ? (
                        <div className="mt-1 text-[#f4c0b5]">
                          {protectPillName ? (
                            <div>
                              已自動消耗【{protectPillName}】抵消 <strong>{protectPillMitigationPct}%</strong> 修為損耗。
                            </div>
                          ) : null}
                          {displayLoss > 0 ? (
                            <div>
                              損失修為：<strong className="tabular-nums">-{formatNum(displayLoss)}</strong>（按本境所需 {Math.round(targetFoundation.failLossPct * 100)}% 計算，溢位受保護），折合目前修煉速度約{' '}
                              <strong className="tabular-nums">{equivMins < 1 ? '不到 1' : equivMins}</strong> 分鐘。
                            </div>
                          ) : (
                            <div className="text-[#8ce0d2]">本次修為損耗已完全抵消（-0）。</div>
                          )}
                        </div>
                      ) : (
                        <div className="mt-1 text-[#d4c7b0]">本次挑戰人道凡基失敗，未損失修為。</div>
                      )}
                      <div className="mt-1 text-[#d4c7b0]">
                        進入 <strong className="tabular-nums text-[#ffd97a]">{cooldownLabel}</strong> 調息冷卻，可使用「歸元丹」縮減冷卻或先選擇「安穩渡劫」。
                      </div>
                    </>
                  );
                })()}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] w-full rounded-[5px] border border-[#c4923b] bg-[#b83a2d] text-sm font-semibold text-[#faf5ea] hover:bg-[#9e2e23]"
              >
                {phase === 'victory' ? '收斂雷威・返回修煉' : '調息養傷・返回修煉'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
