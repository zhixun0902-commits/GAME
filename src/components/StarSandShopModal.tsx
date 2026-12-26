import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { STAR_SAND_SHOP_ITEMS } from '../data/shop';
import { formatNum } from '../systems/gameLogic';

interface StarSandShopModalProps {
  starSand: number;
  onExchange: (itemId: string) => void;
  onClose: () => void;
}

export const StarSandShopModal: React.FC<StarSandShopModalProps> = ({
  starSand,
  onExchange,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1b1f1d]/55 p-3 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="scroll-panel-gold relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[8px] p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between border-b border-[#726044]/20 pb-2.5">
          <div>
            <h3 className="flex items-center gap-1.5 font-calligraphy text-2xl text-[#5c400e]">
              <Sparkles className="h-4 w-4 text-[#a67c33]" />
              <span>星砂兌換</span>
            </h3>
            <p className="mt-0.5 text-[11px] text-[#6d6250]">
              每次限定尋仙固定獲贈 1 顆尋仙星砂，可兌換尋仙令與神品自選。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉星砂兌換"
            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#726044]/25 bg-[#faf4e4] text-[#525954] hover:bg-[#efe5cf]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-3 flex items-center justify-between rounded-[4px] border border-[#a67c33]/35 bg-[#faf4e4] px-3 py-2 text-xs text-[#4a3f2d]">
          <span>現有尋仙星砂</span>
          <strong className="text-sm tabular-nums text-[#8f291e]">{formatNum(starSand)}</strong>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {STAR_SAND_SHOP_ITEMS.map((item) => {
            const affordable = starSand >= item.cost;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-[5px] border border-[#726044]/25 bg-[#faf6ec] p-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-sm font-semibold text-[#1f2421]">{item.name}</span>
                    <span className="rounded-[2px] border border-[#a67c33]/40 bg-[#fbf2dd] px-1.5 py-0.5 text-[10px] text-[#7a5618]">
                      {item.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#5e5c55]">{item.desc}</p>
                </div>

                <button
                  type="button"
                  disabled={!affordable}
                  onClick={() => onExchange(item.id)}
                  className={`mt-3 min-h-[36px] w-full rounded-[4px] border px-2 py-1 text-xs font-medium transition-colors ${
                    affordable
                      ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                      : 'cursor-not-allowed border-[#726044]/20 bg-[#e8e1d2] text-[#8a8880]'
                  }`}
                >
                  {item.cost} 星砂兌換
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
