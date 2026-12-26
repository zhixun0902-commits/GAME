import React, { useEffect, useState } from 'react';
import { Clock, Coins, Eye, Sparkles, Ticket, X } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import {
  sanitizeTaixuGachaState,
  TAIXU_BANNER_META,
  TAIXU_COST_SINGLE_STONES,
  TAIXU_COST_SINGLE_TICKET,
  TAIXU_COST_TEN_STONES,
  TAIXU_COST_TEN_TICKET,
  TAIXU_IMMORTAL_PITY_LIMIT,
  TAIXU_POOL,
  TAIXU_PURPLE_PITY_LIMIT,
  TAIXU_TIER_VISUALS,
} from '../data/gacha';
import { formatNum } from '../systems/gameLogic';
import { TaixuPullResult } from '../types/game';
import { SealStamp } from './SealStamp';

function formatBannerCountdown(): string {
  const now = new Date();
  const cycleMs = TAIXU_BANNER_META.cycleDays * 86400 * 1000;
  const rem = cycleMs - (now.getTime() % cycleMs);
  const days = Math.floor(rem / 86400000);
  const hours = String(Math.floor((rem % 86400000) / 3600000)).padStart(2, '0');
  const mins = String(Math.floor((rem % 3600000) / 60000)).padStart(2, '0');
  const secs = String(Math.floor((rem % 60000) / 1000)).padStart(2, '0');
  return `${days}天 ${hours}:${mins}:${secs}`;
}

export const TaixuGachaPanel: React.FC = () => {
  const { state, pullTaixuGacha } = useGame();
  const gachaState = sanitizeTaixuGachaState(state.taixuGacha);

  const [currency, setCurrency] = useState<'ticket' | 'stones'>(() =>
    state.resources.gachaTickets >= 1 ? 'ticket' : 'stones'
  );
  const [countdown, setCountdown] = useState(() => formatBannerCountdown());
  const [revealResults, setRevealResults] = useState<TaixuPullResult[] | null>(null);
  const [convertedNotes, setConvertedNotes] = useState<Record<string, string>>({});
  const [flippedMap, setFlippedMap] = useState<Record<number, boolean>>({});
  const [isSummoning, setIsSummoning] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(formatBannerCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const purpleProgress = TAIXU_PURPLE_PITY_LIMIT - gachaState.pityPurple;
  const immortalProgress = TAIXU_IMMORTAL_PITY_LIMIT - gachaState.pityImmortal;
  const grandPreviewItems = TAIXU_POOL.filter((item) => item.tier === 'redGold');
  const purplePreviewItems = TAIXU_POOL.filter((item) => item.tier === 'purple');

  const triggerPull = (count: 1 | 10) => {
    if (isSummoning) return;
    const outcome = pullTaixuGacha(count, currency);
    if (!outcome.ok || !outcome.results) return;

    const results = outcome.results;
    setConvertedNotes(outcome.convertedNotes ?? {});
    setRevealResults(results);
    setFlippedMap({});
    setIsSummoning(true);

    // Sequentially flip cards for a crisp ceremonial ink-wash reveal
    results.forEach((_, idx) => {
      window.setTimeout(() => {
        setFlippedMap((prev) => ({ ...prev, [idx]: true }));
        if (idx === results.length - 1) {
          setIsSummoning(false);
        }
      }, 140 + idx * 95);
    });
  };

  const flipAllNow = () => {
    if (!revealResults) return;
    const all: Record<number, boolean> = {};
    revealResults.forEach((_, i) => {
      all[i] = true;
    });
    setFlippedMap(all);
    setIsSummoning(false);
  };

  return (
    <div className="space-y-5">
      {/* Main Ink-Wash Banner */}
      <section className="scroll-panel-gold relative overflow-hidden rounded-[6px] p-4 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full opacity-25 blur-2xl"
          style={{ background: 'radial-gradient(circle, #c97a28 0%, #8f2217 48%, transparent 72%)' }}
        />

        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <SealStamp text="限時仙閣" variant="solid" size="sm" />
              <span className="inline-flex items-center gap-1 rounded-[3px] border border-[#8f291e]/35 bg-[#fdf0e1] px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-[#8f291e]">
                <Clock className="h-3 w-3" />
                <span>本期剩餘：{countdown}</span>
              </span>
            </div>
            <h2 className="font-calligraphy text-3xl text-[#4f2d0b] sm:text-4xl">
              {TAIXU_BANNER_META.title}
            </h2>
            <p className="text-xs font-medium text-[#704b1b]">{TAIXU_BANNER_META.subtitle}</p>
            <p className="text-xs leading-relaxed text-[#5a4a30]">{TAIXU_BANNER_META.tagline}</p>
          </div>

          {/* Resource Wallet */}
          <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:min-w-[260px]">
            <div className="rounded-[5px] border border-[#a67c33]/40 bg-[#faf5e6] px-3 py-2">
              <div className="flex items-center gap-1 text-[11px] text-[#6e5628]">
                <Ticket className="h-3.5 w-3.5 text-[#8f291e]" />
                <span>尋仙令</span>
              </div>
              <div className="mt-0.5 font-calligraphy text-2xl tabular-nums text-[#8f291e]">
                {formatNum(state.resources.gachaTickets)}
              </div>
            </div>
            <div className="rounded-[5px] border border-[#2d6a62]/35 bg-[#f2f7f4] px-3 py-2">
              <div className="flex items-center gap-1 text-[11px] text-[#2d6a62]">
                <Coins className="h-3.5 w-3.5" />
                <span>現有靈石</span>
              </div>
              <div className="mt-0.5 font-calligraphy text-2xl tabular-nums text-[#1e4d47]">
                {formatNum(state.resources.spiritStones)}
              </div>
            </div>
          </div>
        </div>

        {/* Dual Pity Counters */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#a67c33]/25 pt-4 sm:grid-cols-2">
          <div className="rounded-[5px] border border-[#8246b5]/30 bg-[#f6effc] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#5c2b82]">靈品（紫）十連保底</span>
              <span className="tabular-nums text-[#5c2b82]">
                還差 <strong>{gachaState.pityPurple}</strong> 抽必出紫品以上
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-[2px] bg-[#dfd0ee]">
              <div
                className="h-full bg-gradient-to-r from-[#8246b5] to-[#b070e0] transition-all duration-300"
                style={{ width: `${Math.min(100, Math.round((purpleProgress / TAIXU_PURPLE_PITY_LIMIT) * 100))}%` }}
              />
            </div>
          </div>

          <div className="rounded-[5px] border border-[#c97a28]/45 bg-[#fdf3e0] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#8f2217]">仙品（紅金）當期大獎保底</span>
              <span className="tabular-nums text-[#8f2217]">
                還差 <strong>{gachaState.pityImmortal}</strong> 抽必出紅金大獎
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-[2px] bg-[#edd6b4]">
              <div
                className="h-full bg-gradient-to-r from-[#c97a28] to-[#b83a2d] transition-all duration-300"
                style={{ width: `${Math.min(100, Math.round((immortalProgress / TAIXU_IMMORTAL_PITY_LIMIT) * 100))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Currency Switch + Summon Actions */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-[4px] border border-[#726044]/30 bg-[#ebe2cf] p-1">
            <button
              type="button"
              onClick={() => setCurrency('ticket')}
              className={`min-h-[36px] rounded-[3px] px-3 text-xs font-medium transition-colors ${
                currency === 'ticket'
                  ? 'bg-[#faf5ea] text-[#8f291e] shadow-sm'
                  : 'text-[#525954] hover:text-[#1f2421]'
              }`}
            >
              消耗尋仙令（{TAIXU_COST_SINGLE_TICKET} / {TAIXU_COST_TEN_TICKET}）
            </button>
            <button
              type="button"
              onClick={() => setCurrency('stones')}
              className={`min-h-[36px] rounded-[3px] px-3 text-xs font-medium transition-colors ${
                currency === 'stones'
                  ? 'bg-[#faf5ea] text-[#1e4d47] shadow-sm'
                  : 'text-[#525954] hover:text-[#1f2421]'
              }`}
            >
              消耗靈石（{formatNum(TAIXU_COST_SINGLE_STONES)} / {formatNum(TAIXU_COST_TEN_STONES)}）
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:w-[340px]">
            <button
              type="button"
              onClick={() => triggerPull(1)}
              className="flex min-h-[46px] flex-col items-center justify-center rounded-[4px] border border-[#2d6a62] bg-[#e6f0ec] px-3 py-1.5 text-xs font-semibold text-[#1e4d47] transition-colors hover:bg-[#d4e5dd]"
            >
              <span>尋仙單抽</span>
              <span className="text-[10px] font-normal tabular-nums">
                {currency === 'ticket'
                  ? `${TAIXU_COST_SINGLE_TICKET} 尋仙令`
                  : `${formatNum(TAIXU_COST_SINGLE_STONES)} 靈石`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => triggerPull(10)}
              className="flex min-h-[46px] flex-col items-center justify-center rounded-[4px] border border-[#8f291e] bg-gradient-to-r from-[#b83a2d] to-[#9b2c20] px-3 py-1.5 text-xs font-semibold text-[#faf5ea] shadow-sm transition-opacity hover:opacity-95"
            >
              <span className="flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>十連祈願（必紫）</span>
              </span>
              <span className="text-[10px] font-normal tabular-nums opacity-95">
                {currency === 'ticket'
                  ? `${TAIXU_COST_TEN_TICKET} 尋仙令`
                  : `${formatNum(TAIXU_COST_TEN_STONES)} 靈石`}
              </span>
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums text-[#6e5628]">
          <span>
            累計祈願 <strong>{gachaState.pulls}</strong> 次 · 獲仙品大獎{' '}
            <strong className="text-[#8f2217]">{gachaState.grandWins}</strong> 次
          </span>
          <span>
            機率：紅金 {TAIXU_BANNER_META.redGoldRateLabel} ｜ 紫氣 {TAIXU_BANNER_META.purpleRateLabel} ｜ 玄清{' '}
            {TAIXU_BANNER_META.qingRateLabel}
          </span>
        </div>
      </section>

      {/* Featured Prize Showcase */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="scroll-panel rounded-[6px] p-4 lg:col-span-7">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="font-calligraphy text-2xl text-[#8f2217]">當期仙品（紅金）至寶一覽</h3>
            <span className="text-[11px] text-[#7b6c52]">50 抽保底必出其一</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {grandPreviewItems.map((item) => (
              <div
                key={item.id}
                className="taixu-glow-redgold rounded-[5px] border border-[#c97a28]/70 bg-[#fff7e3] p-2.5"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-semibold text-[#8f2217] text-xs">{item.name}</span>
                  <span className="shrink-0 rounded-[2px] border border-[#c97a28]/50 bg-[#fce3b4] px-1.5 py-0.5 text-[10px] font-medium text-[#7d420c]">
                    {item.typeLabel}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-[#5c4829]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="scroll-panel rounded-[6px] p-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-calligraphy text-2xl text-[#5c2b82]">靈品（紫）精選賞</h3>
              <span className="text-[11px] text-[#7b6c52]">10 抽保底必出</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {purplePreviewItems.map((item) => (
                <span
                  key={item.id}
                  title={item.desc}
                  className="rounded-[3px] border border-[#8246b5]/40 bg-[#f6effc] px-2 py-1 text-[11px] font-medium text-[#5c2b82]"
                >
                  {item.name}
                </span>
              ))}
            </div>
          </div>

          <div className="scroll-panel rounded-[6px] p-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-calligraphy text-xl text-[#1f2421]">最近祈願紀錄</h3>
              <span className="text-[10px] text-[#7b8079]">最多保留 30 條</span>
            </div>
            {gachaState.history.length === 0 ? (
              <p className="py-3 text-center text-xs text-[#7b8079]">尚未進行太虛祈願，點擊上方按鈕一試仙緣。</p>
            ) : (
              <div className="max-h-40 space-y-1 overflow-y-auto pr-1 text-[11px]">
                {gachaState.history.slice(0, 12).map((h, i) => {
                  const v = TAIXU_TIER_VISUALS[h.tier];
                  return (
                    <div
                      key={`${h.at}_${i}`}
                      className="flex items-center justify-between rounded-[3px] border border-[#726044]/15 bg-[#faf6ec] px-2.5 py-1"
                    >
                      <span className="font-medium" style={{ color: v.color }}>
                        【{v.sealText}】{h.name}
                      </span>
                      <span className="text-[10px] tabular-nums text-[#7b8079]">
                        {new Date(h.at).toLocaleTimeString('zh-TW', { hour12: false })}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Ceremonial Ink-Wash Flip Reveal Modal */}
      {revealResults && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="太虛仙閣祈願結果"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181512]/78 p-3 backdrop-blur-xs sm:p-5"
        >
          <div className="scroll-panel relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-[8px] border-2 border-[#a67c33]/75 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#726044]/20 pb-3">
              <div>
                <h3 className="font-calligraphy text-3xl text-[#4f2d0b]">太虛靈光顯現</h3>
                <p className="text-xs text-[#6e5628]">
                  距靈品保底剩 <strong className="tabular-nums">{gachaState.pityPurple}</strong> 抽 · 距紅金大獎保底剩{' '}
                  <strong className="tabular-nums">{gachaState.pityImmortal}</strong> 抽
                </p>
              </div>
              <div className="flex items-center gap-2">
                {isSummoning && (
                  <button
                    type="button"
                    onClick={flipAllNow}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-[4px] border border-[#a67c33] bg-[#fdf1d6] px-3 text-xs font-medium text-[#6d4e15] hover:bg-[#f4e0b1]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>全部顯影</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setRevealResults(null)}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-3 text-xs font-medium text-[#faf5ea] hover:bg-[#9b2f24]"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>收下仙緣</span>
                </button>
              </div>
            </div>

            <div
              className={`mt-4 grid gap-3 ${
                revealResults.length === 1 ? 'mx-auto max-w-xs grid-cols-1' : 'grid-cols-2 sm:grid-cols-5'
              }`}
            >
              {revealResults.map((res, idx) => {
                const flipped = Boolean(flippedMap[idx]);
                const tierVis = TAIXU_TIER_VISUALS[res.tier];
                const note = convertedNotes[res.uid];

                if (!flipped) {
                  return (
                    <button
                      key={res.uid}
                      type="button"
                      onClick={() => setFlippedMap((prev) => ({ ...prev, [idx]: true }))}
                      className="flex min-h-[146px] flex-col items-center justify-center rounded-[6px] border border-[#a67c33]/55 bg-[#2a231b] p-3 text-[#ead9b7] shadow-inner transition-transform hover:scale-[1.02]"
                    >
                      <div className="h-10 w-10 rounded-full border border-[#cfa14b]/60 bg-[#3c2f21] flex items-center justify-center font-calligraphy text-xl text-[#f3cf7a]">
                        虛
                      </div>
                      <span className="mt-2 text-[11px] tracking-widest text-[#d7be8f]">靈光凝聚中</span>
                    </button>
                  );
                }

                return (
                  <div
                    key={res.uid}
                    className={`animate-taixu-flip relative flex min-h-[146px] flex-col justify-between rounded-[6px] border p-3 text-left ${tierVis.glowClass}`}
                    style={{
                      background: tierVis.bg,
                      borderColor: tierVis.border,
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="rounded-[2px] border px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{
                            color: tierVis.color,
                            borderColor: tierVis.border,
                            backgroundColor: 'rgba(255,255,255,0.6)',
                          }}
                        >
                          {tierVis.sealText}品
                        </span>
                        {res.wasPity && (
                          <span className="rounded-[2px] bg-[#8f2217] px-1.5 py-0.5 text-[9px] font-semibold text-[#faf5ea]">
                            保底
                          </span>
                        )}
                      </div>
                      <div
                        className="font-calligraphy mt-2 text-lg leading-tight"
                        style={{ color: tierVis.color }}
                      >
                        {res.name}
                      </div>
                      <div className="mt-1 text-[10px] font-medium text-[#5a5042]">{res.typeLabel}</div>
                    </div>

                    <div className="mt-2 text-[10px] leading-snug text-[#4f4437]">
                      {note ? (
                        <span className="font-semibold text-[#8f291e]">{note}</span>
                      ) : (
                        <span>已收入對應行囊／仙閣</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => triggerPull(revealResults.length === 10 ? 10 : 1)}
                className="min-h-[42px] rounded-[4px] border border-[#2d6a62] bg-[#e6f0ec] px-4 text-xs font-semibold text-[#1e4d47] hover:bg-[#d4e5dd]"
              >
                再祈願 {revealResults.length === 10 ? '十連' : '一次'}
              </button>
              <button
                type="button"
                onClick={() => setRevealResults(null)}
                className="min-h-[42px] rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-5 text-xs font-semibold text-[#faf5ea] hover:bg-[#9b2f24]"
              >
                確認收穫
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
