import React from 'react';
import { Check, Crown, Flame, Lock, Sparkles, Stamp } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import {
  DAO_FEAST_MILESTONES,
  DAO_FEAST_OFFERINGS,
  DIVINE_POWER_PATH_THEMES,
  isDivinePowerUnlocked,
  sanitizeDaoFeastState,
  TRANSCENDENT_DIVINE_POWERS,
} from '../data/divinePowers';
import { formatNum } from '../systems/gameLogic';
import { SealStamp } from './SealStamp';

interface DaoFeastPanelProps {
  onOpenGm?: () => void;
}

export const DaoFeastPanel: React.FC<DaoFeastPanelProps> = ({ onOpenGm }) => {
  const { state, performDaoFeastOffering, claimDaoFeastMilestone, unlockTranscendentDivinePower } =
    useGame();

  const feast = sanitizeDaoFeastState(state.daoFeast);
  const maxIncense = DAO_FEAST_MILESTONES[DAO_FEAST_MILESTONES.length - 1].incenseRequired;
  const progressPct = Math.min(100, Math.round((feast.incense / maxIncense) * 1000) / 10);
  const unlockedCount = TRANSCENDENT_DIVINE_POWERS.filter((d) => isDivinePowerUnlocked(d, state)).length;
  const nextMilestone = DAO_FEAST_MILESTONES.find((m) => feast.incense < m.incenseRequired);

  return (
    <div className="space-y-4">
      {/* Grand Ceremony Banner */}
      <section
        className="relative overflow-hidden rounded-[8px] border border-[#c4923b]/65 p-4 text-[#f8f1e1] shadow-lg sm:p-5"
        style={{
          background:
            'radial-gradient(circle at 82% 18%, rgba(184, 58, 45, 0.38), transparent 46%), radial-gradient(circle at 18% 82%, rgba(196, 146, 59, 0.25), transparent 48%), linear-gradient(135deg, #1d1514 0%, #2d1d17 48%, #1e1816 100%)',
        }}
      >
        <div className="relative z-10 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <SealStamp text="至高" variant="solid" size="xs" />
              <span className="text-[11px] font-medium tracking-[0.22em] text-[#e7cb93]">
                萬券焚香 · 五派聖階神通唯一來源
              </span>
            </div>
            <h2 className="mt-1.5 font-calligraphy text-3xl tracking-wide text-[#f6dfa8] sm:text-4xl">
              鴻蒙問道・萬券焚香大典
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#e8dcc4]/85">
              敬獻代金券焚起天道香火（同步計入累充與 VIP 等級），每破一重道劫即獲一枚【太初神通印璽】，可自選解鎖任一流派之「鴻蒙聖階」終極神通。
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
            <div className="rounded-[5px] border border-[#c4923b]/40 bg-[#140e0d]/60 px-3 py-2">
              <div className="text-[10px] text-[#d6be91]">現有代金券</div>
              <div className="mt-0.5 text-sm font-bold tabular-nums text-[#f7d996]">
                {formatNum(state.resources.vouchers)}
              </div>
            </div>
            <div className="rounded-[5px] border border-[#c4923b]/40 bg-[#140e0d]/60 px-3 py-2">
              <div className="text-[10px] text-[#d6be91]">天道香火</div>
              <div className="mt-0.5 text-sm font-bold tabular-nums text-[#f59c87]">
                {formatNum(feast.incense)}
              </div>
            </div>
            <div className="rounded-[5px] border border-[#c4923b]/40 bg-[#140e0d]/60 px-3 py-2">
              <div className="text-[10px] text-[#d6be91]">待用神通印璽</div>
              <div className="mt-0.5 text-sm font-bold tabular-nums text-[#ffd87d]">
                {feast.seals} 枚
              </div>
            </div>
            <div className="rounded-[5px] border border-[#c4923b]/40 bg-[#140e0d]/60 px-3 py-2">
              <div className="text-[10px] text-[#d6be91]">已證鴻蒙聖階</div>
              <div className="mt-0.5 text-sm font-bold tabular-nums text-[#e6f0ec]">
                {unlockedCount} / {TRANSCENDENT_DIVINE_POWERS.length}
              </div>
            </div>
          </div>
        </div>

        {/* Ceremony progress bar */}
        <div className="relative z-10 mt-4 rounded-[5px] border border-[#c4923b]/30 bg-[#120d0c]/55 p-3">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="text-[#e7cb93]">
              {nextMilestone
                ? `距離【${nextMilestone.name}】還差 ${formatNum(nextMilestone.incenseRequired - feast.incense)} 香火`
                : '五重道劫全數圓滿！'}
            </span>
            <span className="font-semibold tabular-nums text-[#f6dfa8]">
              {formatNum(feast.incense)} / {formatNum(maxIncense)}（{progressPct}%）
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#3a2a24]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progressPct}%`,
                background: 'linear-gradient(90deg, #b83a2d 0%, #d9822b 52%, #f5d380 100%)',
              }}
            />
          </div>
        </div>
      </section>

      {/* 1. Three Voucher Offering Tiers */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-[#b83a2d]" />
            <h3 className="font-calligraphy text-2xl text-[#1f2421]">敬獻香火（消耗代金券）</h3>
          </div>
          {onOpenGm && (
            <button
              type="button"
              onClick={onOpenGm}
              className="min-h-[32px] rounded-[3px] border border-[#8f291e]/45 bg-[#fbf0e6] px-2.5 py-1 text-[11px] font-medium text-[#8f291e] hover:bg-[#f4dfd0]"
            >
              前往領取測試代金券
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {DAO_FEAST_OFFERINGS.map((offering) => {
            const affordable = state.resources.vouchers >= offering.costVouchers;
            const isGrand = offering.id === 'grand';
            return (
              <div
                key={offering.id}
                className={`flex flex-col justify-between rounded-[6px] border p-4 transition-all ${
                  isGrand
                    ? 'scroll-panel-gold border-[#b83a2d]/60 shadow-md'
                    : 'scroll-panel border-[#a67c33]/40'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border font-calligraphy text-2xl ${
                          isGrand
                            ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf2df]'
                            : 'border-[#a67c33]/50 bg-[#fbf5e6] text-[#8f291e]'
                        }`}
                      >
                        {offering.sealChar}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-calligraphy text-2xl leading-none text-[#1f2421]">
                            {offering.name}
                          </span>
                          {offering.badge && (
                            <span className="rounded-[2px] border border-[#8f291e]/40 bg-[#fae8e2] px-1.5 py-0 text-[10px] font-semibold text-[#8f291e]">
                              {offering.badge}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-[11px] text-[#6e5628]">{offering.subtitle}</div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1 rounded-[4px] border border-[#726044]/15 bg-[#fbf8f1] p-2.5 text-[11px] tabular-nums text-[#3e4641]">
                    <div className="flex justify-between">
                      <span>天道香火</span>
                      <strong className="text-[#8f291e]">+{formatNum(offering.incenseGain)}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>仙玉返贈</span>
                      <strong className="text-[#2d6a62]">+{formatNum(offering.jadeReward)}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>悟道點</span>
                      <strong className="text-[#5b2c78]">+{offering.daoPointsReward}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>尋仙令</span>
                      <strong className="text-[#8a5d10]">+{offering.ticketsReward}</strong>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => performDaoFeastOffering(offering.id)}
                  className={`mt-3 min-h-[40px] w-full rounded-[4px] border text-xs font-semibold transition-colors ${
                    affordable
                      ? isGrand
                        ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                        : 'border-[#a67c33] bg-[#e9d29c] text-[#543a0c] hover:bg-[#dfc27f]'
                      : 'border-[#726044]/30 bg-[#e6decb] text-[#7b8079] hover:bg-[#ddd4be]'
                  }`}
                >
                  {formatNum(offering.costVouchers)} 代金券焚香
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Five Grand Ceremony Milestones */}
      <section className="scroll-panel rounded-[6px] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Crown className="h-4 w-4 text-[#a67c33]" />
            <h3 className="font-calligraphy text-2xl text-[#1f2421]">五重道劫獎勵</h3>
          </div>
          <span className="text-[11px] text-[#6e5628]">每重獎勵【太初神通印璽 ×1】，五重圓滿另贈稱號【鴻蒙五絕道祖】</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {DAO_FEAST_MILESTONES.map((ms) => {
            const claimed = feast.claimedMilestones.includes(ms.tier);
            const reached = feast.incense >= ms.incenseRequired;
            return (
              <div
                key={ms.tier}
                className={`flex flex-col justify-between rounded-[5px] border p-3 ${
                  claimed
                    ? 'border-[#2d6a62]/40 bg-[#ebf2ee]'
                    : reached
                      ? 'border-[#b83a2d]/60 bg-[#fdf3e7] shadow-sm'
                      : 'border-[#726044]/25 bg-[#f7f2e7]'
                }`}
              >
                <div>
                  <div className="text-[11px] font-semibold text-[#5c400e]">{ms.name}</div>
                  <div className="mt-0.5 text-[10px] tabular-nums text-[#726044]">
                    需 {formatNum(ms.incenseRequired)} 香火
                  </div>
                  <div className="mt-2 space-y-0.5 text-[10px] tabular-nums text-[#3e4641]">
                    <div className="font-semibold text-[#8f291e]">神通印璽 ×{ms.sealReward}</div>
                    <div>悟道點 +{ms.daoPointsReward}</div>
                    <div>仙玉 +{formatNum(ms.jadeReward)}</div>
                    {ms.titleReward && (
                      <div className="font-semibold text-[#8a5d10]">稱號【{ms.titleReward}】</div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={claimed || !reached}
                  onClick={() => claimDaoFeastMilestone(ms.tier)}
                  className={`mt-2.5 flex min-h-[32px] w-full items-center justify-center gap-1 rounded-[3px] border text-[11px] font-semibold ${
                    claimed
                      ? 'cursor-default border-[#2d6a62]/30 bg-[#dceae3] text-[#1e4d47]'
                      : reached
                        ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                        : 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                  }`}
                >
                  {claimed ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>已領取</span>
                    </>
                  ) : reached ? (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>領取印璽</span>
                    </>
                  ) : (
                    <span>尚未達標</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Five-Path Transcendent Divine Power Redemption Altar */}
      <section className="scroll-panel-gold rounded-[6px] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Stamp className="h-4 w-4 text-[#8f291e]" />
            <h3 className="font-calligraphy text-2xl text-[#5c400e]">鴻蒙聖階神通・印璽請法</h3>
          </div>
          <span className="rounded-[3px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#8f291e]">
            可用太初神通印璽：{feast.seals} 枚
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {TRANSCENDENT_DIVINE_POWERS.map((def) => {
            const theme = DIVINE_POWER_PATH_THEMES[def.path];
            const unlocked = isDivinePowerUnlocked(def, state);
            const canRedeem = !unlocked && feast.seals >= 1;
            return (
              <div
                key={def.id}
                className="flex flex-col justify-between rounded-[6px] border p-3.5"
                style={{
                  background: unlocked
                    ? 'linear-gradient(145deg, #fff6df 0%, #f5dfb0 100%)'
                    : 'linear-gradient(145deg, #fbf4e6 0%, #efe0c5 100%)',
                  borderColor: unlocked ? '#b83a2d' : 'rgba(166, 124, 51, 0.55)',
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border-2 font-calligraphy text-2xl shadow-sm"
                        style={{
                          borderColor: '#b83a2d',
                          backgroundColor: unlocked ? '#b83a2d' : '#fffaf0',
                          color: unlocked ? '#faf2df' : '#8f291e',
                        }}
                      >
                        {def.sealChar}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-calligraphy text-2xl leading-none text-[#5c2516]">
                            {def.name}
                          </span>
                          <span className="rounded-[2px] border border-[#b83a2d]/45 bg-[#fae6dc] px-1.5 py-0 text-[10px] font-semibold text-[#8f291e]">
                            鴻蒙聖階
                          </span>
                          <span
                            className="rounded-[2px] border px-1.5 py-0 text-[10px]"
                            style={{
                              borderColor: theme.borderColor,
                              backgroundColor: theme.badgeBg,
                              color: theme.color,
                            }}
                          >
                            {theme.name}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] tabular-nums text-[#6e4c19]">
                          基礎倍率 <strong>{Math.round(def.baseMultiplier * 100)}% ATK</strong> · 狀態【{def.statusTag}】
                        </div>
                      </div>
                    </div>
                    {!unlocked && <Lock className="h-4 w-4 shrink-0 text-[#9c7838]" />}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#3e3322]">{def.effectDesc}</p>
                </div>

                <div className="mt-3 border-t border-[#a67c33]/25 pt-2.5">
                  <button
                    type="button"
                    disabled={!canRedeem}
                    onClick={() => unlockTranscendentDivinePower(def.id)}
                    className={`min-h-[36px] w-full rounded-[4px] border text-xs font-semibold transition-colors ${
                      unlocked
                        ? 'cursor-default border-[#2d6a62]/45 bg-[#e2efe8] text-[#1e4d47]'
                        : canRedeem
                          ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                          : 'cursor-not-allowed border-[#726044]/25 bg-[#e6decb] text-[#7b8079]'
                    }`}
                  >
                    {unlocked
                      ? '已證得此聖階神通（請至修煉 → 流派神通裝配）'
                      : canRedeem
                        ? '消耗 1 枚太初神通印璽解鎖'
                        : '需太初神通印璽 ×1（先於上方累計香火領取）'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
