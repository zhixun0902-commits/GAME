import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Gift,
  Heart,
  Lock,
  MessageCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import {
  formatCompanionBonusTags,
  getCompanionActiveBonuses,
  getXianYuanTotalBonuses,
  isCompanionPathPreferred,
  isCompanionUnlocked,
  XIAN_YUAN_COMPANIONS,
  XIAN_YUAN_GIFTS,
  XIAN_YUAN_TALK_AFFECTION_BASE,
} from '../data/xianYuan';
import { formatNum } from '../systems/gameLogic';
import { SealStamp } from '../components/SealStamp';
import { XianYuanPortrait } from '../components/XianYuanPortrait';

export const XianYuanPage: React.FC = () => {
  const {
    state,
    talkXianYuan,
    giftXianYuan,
    bondXianYuan,
    dualCultivateXianYuan,
    setActiveCompanion,
  } = useGame();

  const [selectedId, setSelectedId] = useState<string>(
    state.xianYuan?.activeCompanionId || XIAN_YUAN_COMPANIONS[0].id
  );
  const [recentMessage, setRecentMessage] = useState<{
    companionId: string;
    label: string;
    text: string;
  } | null>(null);
  const [burstSeq, setBurstSeq] = useState(0);
  const detailRef = useRef<HTMLElement | null>(null);

  const handleSelectCompanion = (id: string) => {
    setSelectedId(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.requestAnimationFrame(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const totalBonuses = useMemo(() => getXianYuanTotalBonuses(state), [state]);
  const selectedDef =
    XIAN_YUAN_COMPANIONS.find((c) => c.id === selectedId) ?? XIAN_YUAN_COMPANIONS[0];
  const selectedProg = state.xianYuan?.companions?.[selectedDef.id] ?? {
    affection: 0,
    isDaoCompanion: false,
    talkedToday: false,
    dualCultivatedToday: false,
    lastDialogueIndex: 0,
  };
  const selectedUnlocked = isCompanionUnlocked(
    selectedDef,
    state.realmIndex,
    state.unlockAllEvents
  );
  const selectedPreferred = isCompanionPathPreferred(selectedDef, state.cultivationPath);
  const isActiveCompanion = state.xianYuan?.activeCompanionId === selectedDef.id;
  const selectedBonuses = useMemo(
    () => getCompanionActiveBonuses(selectedDef, selectedProg, selectedUnlocked),
    [selectedDef, selectedProg, selectedUnlocked]
  );

  const activeCompanionDef = state.xianYuan?.activeCompanionId
    ? XIAN_YUAN_COMPANIONS.find((c) => c.id === state.xianYuan?.activeCompanionId)
    : undefined;

  const affectionPct = Math.min(
    100,
    Math.round((selectedProg.affection / selectedDef.daoBondAffectionReq) * 100)
  );
  const maxTierAffection =
    selectedDef.affectionTiers[selectedDef.affectionTiers.length - 1]?.requiredAffection ??
    selectedDef.daoBondAffectionReq;
  const tierBarPct = Math.min(100, Math.round((selectedProg.affection / maxTierAffection) * 100));

  const handleTalk = () => {
    const res = talkXianYuan(selectedDef.id);
    if (res.ok && res.dialogue) {
      setBurstSeq((s) => s + 1);
      setRecentMessage({
        companionId: selectedDef.id,
        label: res.preferred ? '道心相契・論道雙倍' : '仙友論道',
        text: res.dialogue,
      });
    }
  };

  const handleDualCultivate = () => {
    const res = dualCultivateXianYuan(selectedDef.id);
    if (res.ok && res.line) {
      setBurstSeq((s) => s + 1);
      setRecentMessage({
        companionId: selectedDef.id,
        label: `雙修圓滿（+${formatNum(res.expGain ?? 0)} 修為）`,
        text: res.line,
      });
    }
  };

  const displayedQuote =
    recentMessage?.companionId === selectedDef.id
      ? recentMessage
      : selectedUnlocked
        ? {
            companionId: selectedDef.id,
            label: '心語絮語',
            text:
              selectedDef.talkDialogues[
                selectedProg.lastDialogueIndex % selectedDef.talkDialogues.length
              ] ?? selectedDef.talkDialogues[0],
          }
        : null;

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 pb-24 pt-3 sm:px-5 lg:pt-5">
      {/* Top XianYuan Summary Banner */}
      <section className="scroll-panel-gold rounded-[6px] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <SealStamp text="仙緣" variant="gold" size="sm" />
              <h2 className="font-calligraphy text-2xl text-[#5c400e] sm:text-3xl">
                仙緣閣・紅顏知音與道侶雙修
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#6e5628]">
              已結識 <strong className="tabular-nums">{totalBonuses.unlockedCount}</strong>/{XIAN_YUAN_COMPANIONS.length} 位仙友 · 已結道侶{' '}
              <strong className="tabular-nums text-[#8f291e]">{totalBonuses.bondedCount}</strong> 位
              {activeCompanionDef ? (
                <span>
                  {' '}
                  · 當前同修：<strong className="text-[#1e4d47]">{activeCompanionDef.name}</strong>（修煉 +
                  {activeCompanionDef.companionQiBonusPct}%）
                </span>
              ) : (
                <span> · 結緣後可設為同修道侶常駐增幅修煉</span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 text-[11px] tabular-nums">
            <span className="rounded-[4px] border border-[#2d6a62]/35 bg-[#e6f0ec] px-2.5 py-1 font-semibold text-[#1e4d47]">
              修煉 +{totalBonuses.qiPct}%
            </span>
            <span className="rounded-[4px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-2.5 py-1 font-semibold text-[#8f291e]">
              攻擊 +{totalBonuses.atkPct}%
            </span>
            <span className="rounded-[4px] border border-[#a67c33]/40 bg-[#fbf2dd] px-2.5 py-1 font-semibold text-[#6d4e15]">
              氣血 +{totalBonuses.hpPct}% · 防禦 +{totalBonuses.defPct}%
            </span>
            {totalBonuses.breakthroughBonus > 0 && (
              <span className="rounded-[4px] border border-[#b83a2d]/40 bg-[#faece8] px-2.5 py-1 font-semibold text-[#8f291e]">
                突破 +{Math.round(totalBonuses.breakthroughBonus * 100)}%
              </span>
            )}
            {totalBonuses.lifestealPct > 0 && (
              <span className="rounded-[4px] border border-[#6b337e]/35 bg-[#f2e8f6] px-2.5 py-1 font-semibold text-[#6b337e]">
                吸血 +{totalBonuses.lifestealPct}%
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Main Split: Left Companion Roster + Right Interactive Portrait Scroll */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: 5 Companions Scroll List */}
        <section aria-label="仙友名冊" className="space-y-2.5 lg:col-span-5">
          {XIAN_YUAN_COMPANIONS.map((def) => {
            const prog = state.xianYuan?.companions?.[def.id] ?? {
              affection: 0,
              isDaoCompanion: false,
              talkedToday: false,
              dualCultivatedToday: false,
              lastDialogueIndex: 0,
            };
            const unlocked = isCompanionUnlocked(def, state.realmIndex, state.unlockAllEvents);
            const preferred = isCompanionPathPreferred(def, state.cultivationPath);
            const active = selectedDef.id === def.id;
            const isDualActive = state.xianYuan?.activeCompanionId === def.id;
            const bondPct = Math.min(100, Math.round((prog.affection / def.daoBondAffectionReq) * 100));
            const needsAction = unlocked && (!prog.talkedToday || (prog.isDaoCompanion && !prog.dualCultivatedToday));

            return (
              <button
                key={def.id}
                type="button"
                onClick={() => handleSelectCompanion(def.id)}
                className={`flex w-full items-center gap-3 rounded-[6px] border p-3 text-left transition-all ${
                  active
                    ? 'bg-[#fcf7eb] shadow-md'
                    : unlocked
                      ? 'scroll-panel hover:bg-[#f6efe0]'
                      : 'border-[#726044]/20 bg-[#ebe4d4]/75 opacity-85 hover:opacity-100'
                }`}
                style={{
                  borderColor: active ? def.themeColor : undefined,
                }}
              >
                {/* Cropped Circular Ink Portrait (object-cover object-top; locked silhouette) */}
                <div className="relative shrink-0">
                  <XianYuanPortrait
                    companion={def}
                    variant="avatar"
                    locked={!unlocked}
                    className="h-16 w-16 border-2"
                  />
                  {!unlocked && (
                    <span className="absolute -bottom-1 -right-1 inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#726044]/40 bg-[#f7f2e7] text-[#525954]">
                      <Lock className="h-3 w-3" />
                    </span>
                  )}
                  {unlocked && needsAction && (
                    <span
                      aria-label="今日尚有可互動"
                      className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border border-[#faf5ea] bg-[#b83a2d]"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-calligraphy text-xl text-[#1f2421]">
                        {def.name}
                      </span>
                      <span
                        className="rounded-[2px] px-1.5 py-0 text-[10px] font-medium"
                        style={{
                          backgroundColor: unlocked ? def.themePalette.badgeBg : '#e2dac8',
                          color: unlocked ? def.themeColor : '#6d6a62',
                        }}
                      >
                        {def.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {isDualActive && (
                        <SealStamp text="同修" size="xs" variant="jade" vertical={false} />
                      )}
                      {prog.isDaoCompanion && !isDualActive && (
                        <SealStamp text="道侶" size="xs" variant="gold" vertical={false} />
                      )}
                    </div>
                  </div>

                  {unlocked ? (
                    <>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-[#525954]">
                        <span>
                          偏好：{def.preferredPathLabel}
                          {preferred && (
                            <span className="ml-1 font-semibold text-[#b83a2d]">（契合）</span>
                          )}
                        </span>
                        <span className="tabular-nums font-medium" style={{ color: def.themeColor }}>
                          好感 {prog.affection}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e3d9c5]">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${bondPct}%`,
                            backgroundColor: def.themeColor,
                          }}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="mt-1.5 flex items-center gap-1 text-xs text-[#6d6a62]">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      <span>境界需達【{def.unlockRealmLabel}】方能結識</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </section>

        {/* Right: Detailed Companion Portrait, Dialogue & Interactions */}
        <section ref={detailRef} className="scroll-panel scroll-mt-4 rounded-[6px] p-4 sm:p-5 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            {/* Large Floating Ink Portrait */}
            <div className="sm:col-span-5">
              <div
                className="relative overflow-hidden rounded-[6px] border p-2"
                style={{
                  borderColor: selectedUnlocked ? selectedDef.themePalette.borderColor : 'rgba(114,96,68,0.25)',
                  background: selectedUnlocked ? selectedDef.themePalette.bgGradient : '#ebe4d4',
                }}
              >
                <div className="aspect-[3/4] w-full overflow-hidden rounded-[4px]">
                  <XianYuanPortrait
                    companion={selectedDef}
                    variant="full"
                    locked={!selectedUnlocked}
                    floating={selectedUnlocked}
                    burstSeq={burstSeq}
                    className="h-full w-full"
                  />
                </div>

                {/* Top seal tag */}
                <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                  <span
                    className="rounded-[3px] px-2 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: 'rgba(250,245,234,0.9)',
                      color: selectedDef.themeColor,
                    }}
                  >
                    {selectedDef.themeLabel}
                  </span>
                  <span className="font-medium text-[#525954]">
                    {selectedProg.isDaoCompanion ? `道侶・${selectedDef.bondTitle}` : `雙修倍率 ${selectedDef.dualCultivateExpMult}x`}
                  </span>
                </div>
              </div>
            </div>

            {/* Bio, Dialogue Bubble, Affection & Actions */}
            <div className="flex flex-col justify-between space-y-3.5 sm:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-calligraphy text-3xl text-[#1f2421]">
                        {selectedDef.name}
                      </h3>
                      <span
                        className="rounded-[3px] border px-2 py-0.5 text-xs font-medium"
                        style={{
                          borderColor: selectedDef.themePalette.borderColor,
                          backgroundColor: selectedDef.themePalette.badgeBg,
                          color: selectedDef.themeColor,
                        }}
                      >
                        {selectedDef.title}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#525954]">
                      <span>解鎖境界：{selectedDef.unlockRealmLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        偏好流派：<strong>{selectedDef.preferredPathLabel}</strong>
                        {selectedUnlocked && selectedPreferred && (
                          <span className="ml-1 font-semibold text-[#b83a2d]">（論道雙倍）</span>
                        )}
                      </span>
                    </div>
                  </div>

                  {isActiveCompanion && (
                    <SealStamp text="同修中" variant="jade" size="sm" vertical={false} />
                  )}
                </div>

                <p className="text-xs leading-relaxed text-[#3e4641]">{selectedDef.bio}</p>

                {/* Dialogue Bubble */}
                {selectedUnlocked && displayedQuote ? (
                  <div
                    className="rounded-[5px] border px-3.5 py-2.5 text-xs leading-relaxed"
                    style={{
                      borderColor: selectedDef.themePalette.borderColor,
                      backgroundColor: '#fbf7ee',
                    }}
                  >
                    <div
                      className="mb-1 flex items-center gap-1 text-[11px] font-semibold"
                      style={{ color: selectedDef.themeColor }}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>{displayedQuote.label}</span>
                    </div>
                    <p className="font-serif-tc text-[#2c312e]">{displayedQuote.text}</p>
                  </div>
                ) : (
                  <div className="rounded-[5px] border border-[#726044]/25 bg-[#ebe4d4] px-3.5 py-3 text-xs text-[#5c574d]">
                    <div className="flex items-center gap-1.5 font-semibold text-[#1f2421]">
                      <Lock className="h-4 w-4" />
                      <span>仙緣未至・尚未結識</span>
                    </div>
                    <p className="mt-1">
                      突破至「{selectedDef.unlockRealmLabel}」後即可開啟與 {selectedDef.name} 的仙緣互動與專屬加成。
                    </p>
                  </div>
                )}

                {/* Affection Progress & Bond Threshold */}
                <div className="rounded-[5px] border border-[#726044]/20 bg-[#f6efe0] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 font-semibold text-[#5c400e]">
                      <Heart className="h-3.5 w-3.5 text-[#b83a2d]" />
                      <span>羈絆好感度</span>
                    </span>
                    <span className="tabular-nums font-semibold" style={{ color: selectedDef.themeColor }}>
                      {selectedProg.affection}{' '}
                      {!selectedProg.isDaoCompanion && (
                        <span className="font-normal text-[#6e5628]">
                          / {selectedDef.daoBondAffectionReq}（結為道侶）
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#e0d4be]">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${selectedProg.isDaoCompanion ? tierBarPct : affectionPct}%`,
                        backgroundColor: selectedDef.themeColor,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              {selectedUnlocked && (
                <div className="space-y-2.5 border-t border-[#726044]/15 pt-3">
                  {/* Primary Talk + Bond / Dual Cultivate */}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={selectedProg.talkedToday}
                      onClick={handleTalk}
                      className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-[4px] border px-3 text-xs font-medium transition-colors ${
                        selectedProg.talkedToday
                          ? 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                          : 'border-[#2d6a62] bg-[#e6f0ec] text-[#1e4d47] hover:bg-[#d6e6df]'
                      }`}
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>
                        {selectedProg.talkedToday
                          ? '今日已論道'
                          : `論道（好感 +${selectedPreferred ? XIAN_YUAN_TALK_AFFECTION_BASE * 2 : XIAN_YUAN_TALK_AFFECTION_BASE}）`}
                      </span>
                    </button>

                    {!selectedProg.isDaoCompanion ? (
                      <button
                        type="button"
                        disabled={selectedProg.affection < selectedDef.daoBondAffectionReq}
                        onClick={() => bondXianYuan(selectedDef.id)}
                        className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-[4px] border px-3 text-xs font-semibold transition-colors ${
                          selectedProg.affection >= selectedDef.daoBondAffectionReq
                            ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] shadow-sm hover:bg-[#9c2f23]'
                            : 'cursor-not-allowed border-[#726044]/25 bg-[#ebe4d4] text-[#7b8079]'
                        }`}
                      >
                        <Heart className="h-4 w-4" />
                        <span>
                          {selectedProg.affection >= selectedDef.daoBondAffectionReq
                            ? '結為道侶'
                            : `結緣需好感 ${selectedDef.daoBondAffectionReq}`}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={selectedProg.dualCultivatedToday}
                        onClick={handleDualCultivate}
                        className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-[4px] border px-3 text-xs font-semibold transition-colors ${
                          selectedProg.dualCultivatedToday
                            ? 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                            : 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] shadow-sm hover:bg-[#9c2f23]'
                        }`}
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>
                          {selectedProg.dualCultivatedToday
                            ? '今日已雙修'
                            : `每日雙修（${selectedDef.dualCultivateExpMult}x 修為）`}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Set Active Companion toggle once bonded */}
                  {selectedProg.isDaoCompanion && (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveCompanion(isActiveCompanion ? null : selectedDef.id)
                      }
                      className={`flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-[4px] border px-3 text-xs font-medium transition-colors ${
                        isActiveCompanion
                          ? 'border-[#a67c33] bg-[#faf0d3] text-[#6d4e15] hover:bg-[#f2e2b4]'
                          : 'border-[#2d6a62]/50 bg-[#2d6a62] text-[#faf5ea] hover:bg-[#22524c]'
                      }`}
                    >
                      {isActiveCompanion ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>同修中（常駐修煉 +{selectedDef.companionQiBonusPct}% · 點擊暫停）</span>
                        </>
                      ) : (
                        <>
                          <Users className="h-4 w-4" />
                          <span>設為同修道侶（常駐修煉 +{selectedDef.companionQiBonusPct}%）</span>
                        </>
                      )}
                    </button>
                  )}

                  {/* Gift Spirit Stone Strip */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#525954]">
                      <span className="flex items-center gap-1 font-medium text-[#1f2421]">
                        <Gift className="h-3.5 w-3.5 text-[#a67c33]" />
                        <span>贈禮增進仙緣</span>
                      </span>
                      <span className="tabular-nums">現有靈石：{formatNum(state.resources.spiritStones)}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {XIAN_YUAN_GIFTS.map((gift) => {
                        const afford = state.resources.spiritStones >= gift.stoneCost;
                        const gain = selectedPreferred
                          ? Math.round(gift.affectionGain * 1.5)
                          : gift.affectionGain;
                        return (
                          <button
                            key={gift.id}
                            type="button"
                            onClick={() => giftXianYuan(selectedDef.id, gift.id)}
                            className={`flex flex-col items-center justify-center rounded-[4px] border px-2 py-2 text-center transition-colors ${
                              afford
                                ? 'border-[#a67c33]/45 bg-[#fbf3de] text-[#5c400e] hover:bg-[#f3e3ba]'
                                : 'border-[#726044]/20 bg-[#efe8d9] text-[#7b8079]'
                            }`}
                          >
                            <span className="text-[11px] font-semibold">{gift.name}</span>
                            <span className="mt-0.5 text-[10px] tabular-nums text-[#2d6a62]">
                              好感 +{gain}
                            </span>
                            <span className="text-[10px] tabular-nums text-[#8f291e]">
                              {formatNum(gift.stoneCost)} 靈石
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Affection Stages & Bonus Breakdown */}
          <div className="mt-4 border-t border-[#726044]/20 pt-3.5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#1f2421]">
                {selectedDef.name}・好感階段屬性加成（永久生效）
              </span>
              {selectedUnlocked && (
                <span className="text-[11px] text-[#2d6a62]">
                  {formatCompanionBonusTags(selectedBonuses).join(' · ') || '尚未解鎖階段加成'}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {selectedDef.affectionTiers.map((tier) => {
                const reached = selectedUnlocked && selectedProg.affection >= tier.requiredAffection;
                const tags = formatCompanionBonusTags(tier.bonuses);
                return (
                  <div
                    key={tier.id}
                    className={`rounded-[4px] border p-2.5 text-[11px] ${
                      reached
                        ? 'border-[#a67c33]/55 bg-[#fbf3de] text-[#5c400e]'
                        : 'border-[#726044]/20 bg-[#f4eee0] text-[#7b8079]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>{tier.label}</span>
                      <span className="tabular-nums text-[10px]">
                        {reached ? '已啟用' : `好感 ${tier.requiredAffection}`}
                      </span>
                    </div>
                    <div className="mt-1 space-y-0.5 text-[10px]">
                      {tags.map((t) => (
                        <div key={t}>{t}</div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
