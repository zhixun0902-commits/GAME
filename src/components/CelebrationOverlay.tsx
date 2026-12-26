import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import { RARITY_META } from '../data/equipment';
import { formatNum } from '../systems/gameLogic';
import { SealStamp } from './SealStamp';

export const CelebrationOverlay: React.FC = () => {
  const { celebration, dismissCelebration } = useGame();
  if (!celebration) return null;

  const isRecharge = celebration.type === 'recharge';
  const isBreak = celebration.type === 'breakthrough';
  const isGacha = celebration.type === 'gacha';
  const isOffline = celebration.type === 'offline';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={celebration.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2421]/65 p-4"
      onClick={dismissCelebration}
    >
      {/* Thunder flash for breakthrough */}
      {isBreak && (
        <div
          aria-hidden="true"
          className="animate-thunder pointer-events-none fixed inset-0 bg-[#f6e8b8]/35"
        />
      )}

      <div
        className={`relative w-full max-w-md overflow-hidden rounded-[8px] border p-5 shadow-2xl ${
          isRecharge || isBreak
            ? 'animate-gold-flash border-[#cfa14b] bg-gradient-to-b from-[#fcf6e6] via-[#f6e8c3] to-[#efe0b3]'
            : 'animate-sheet-up border-[#726044]/40 bg-[#f7f2e7]'
        }`}
        style={isRecharge || isBreak ? { animation: 'sheetSlideUp 0.28s cubic-bezier(0.16,1,0.3,1) forwards' } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={dismissCelebration}
          aria-label="關閉提示視窗"
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#525954] hover:bg-[#1f2421]/10"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="text-center">
          <div className="mb-2 flex justify-center">
            <SealStamp
              text={isRecharge ? '仙緣' : isBreak ? '破境' : isGacha ? '尋仙' : '閉關'}
              variant={isRecharge || isBreak ? 'gold' : 'solid'}
              size="md"
            />
          </div>
          <h2 className="font-calligraphy text-3xl tracking-wider text-[#6e4910]">
            {celebration.title}
          </h2>
          {celebration.subtitle && (
            <p className="mt-1 text-xs text-[#5d4a26]">{celebration.subtitle}</p>
          )}
          {celebration.amountText && (
            <div className="mt-2 inline-block rounded-[3px] border border-[#b83a2d]/40 bg-[#fdf1e2] px-3 py-1 text-xs font-semibold text-[#8f291e]">
              {celebration.amountText}
            </div>
          )}
        </div>

        {/* Standard rewards list */}
        {celebration.rewards && celebration.rewards.length > 0 && (
          <div className="mt-4 space-y-1.5 rounded-[4px] border border-[#a67c33]/30 bg-[#faf6eb]/85 p-3 text-center text-sm text-[#3d311a]">
            {celebration.rewards.map((line, i) => (
              <div key={i} className="flex items-center justify-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#a67c33]" />
                <span>{line}</span>
              </div>
            ))}
          </div>
        )}

        {/* Offline Summary */}
        {isOffline && (
          <div className="mt-4 space-y-2.5">
            <div className="rounded-[4px] border border-[#2d6a62]/25 bg-[#f2f6f4] px-3 py-2 text-center text-[11px] tabular-nums text-[#264b46]">
              <span>
                離線上限 {((celebration.offlineCapSeconds ?? 12 * 3600) / 3600).toFixed(1).replace(/\.0$/, '')} 小時
              </span>
              {celebration.offlineCapped && (
                <span className="ml-1.5 rounded-[2px] bg-[#b83a2d]/12 px-1.5 py-0.5 text-[10px] font-medium text-[#8f291e]">
                  已達上限
                </span>
              )}
              {celebration.offlineOverflowRetained && (
                <div className="mt-0.5 text-[10px] text-[#3b615b]">
                  溢位修為完整保留，可直接帶入後續破境
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 rounded-[4px] border border-[#726044]/20 bg-[#faf6eb] p-3 text-center text-xs tabular-nums">
              <div className="col-span-2 border-b border-[#726044]/15 pb-2">
                <div className="text-[#7b8079]">獲得修為</div>
                <div className="mt-0.5 text-xl font-semibold text-[#2d6a62]">
                  +{formatNum(celebration.offlineExp ?? 0)}
                </div>
              </div>
              <div>
                <div className="text-[#7b8079]">靈石收益</div>
                <div className="mt-0.5 text-sm font-semibold text-[#8f6514]">
                  +{formatNum(celebration.offlineStones ?? 0)}
                </div>
              </div>
              <div>
                <div className="text-[#7b8079]">靈草採集</div>
                <div className="mt-0.5 text-sm font-semibold text-[#3b6d4a]">
                  +{formatNum(celebration.offlineHerbs ?? 0)}
                </div>
              </div>
              <div className="col-span-2 border-t border-[#726044]/15 pt-2">
                <div className="text-[#7b8079]">玄鐵靈礦</div>
                <div className="mt-0.5 text-sm font-semibold text-[#525954]">
                  +{formatNum(celebration.offlineOres ?? 0)}
                </div>
              </div>
            </div>

            {(celebration.offlineCooldownReducedSec ?? 0) > 0 && (
              <div className="rounded-[4px] border border-[#a67c33]/30 bg-[#fbf4e3] px-3 py-2 text-center text-[11px] tabular-nums text-[#6d4f16]">
                {(celebration.offlineCooldownRemainingSec ?? 0) <= 0
                  ? '渡劫調息冷卻已於閉關期間完畢，可重新引雷渡劫'
                  : `渡劫調息已推進 ${Math.max(1, Math.floor((celebration.offlineCooldownReducedSec ?? 0) / 60))} 分鐘，剩餘約 ${Math.max(1, Math.ceil((celebration.offlineCooldownRemainingSec ?? 0) / 60))} 分鐘`}
              </div>
            )}
          </div>
        )}

        {/* Gacha reveal grid */}
        {isGacha && celebration.gachaResults && (
          <div className="mt-4 grid max-h-[50vh] grid-cols-2 gap-2 overflow-y-auto pr-0.5">
            {celebration.gachaResults.map((res, idx) => {
              const rMeta = RARITY_META[res.rarity];
              return (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-[4px] border p-2.5 text-left"
                  style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px]">
                    <span style={{ color: rMeta.color }}>{rMeta.label} · {res.typeLabel}</span>
                    {res.isUp && (
                      <span className="rounded-[2px] bg-[#b83a2d] px-1 text-[9px] text-[#faf5ea]">UP</span>
                    )}
                  </div>
                  <div className="mt-1 text-xs font-semibold" style={{ color: rMeta.color }}>
                    {res.name}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={dismissCelebration}
          className="mt-5 min-h-[44px] w-full rounded-[4px] border border-[#8f291e] bg-[#b83a2d] text-sm font-medium text-[#faf5ea] hover:bg-[#9c2f23]"
        >
          收入囊中
        </button>
      </div>
    </div>
  );
};
