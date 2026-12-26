import React, { useState } from 'react';
import { Gift, Shield, Sparkles, Star, Swords, Trash2 } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import { SLOT_LABELS } from '../data/equipment';
import { RARITY_META, RARITY_ORDER as ASC_RARITY_ORDER } from '../data/rarities';
import { EquipSlot, EquipmentItem, Rarity } from '../types/game';
import { formatNum, getDecomposeValue, getEnhanceCost, getEquipEffectiveStats } from '../systems/gameLogic';
import { SealStamp } from '../components/SealStamp';

const ALL_SLOTS: EquipSlot[] = ['weapon', 'armor', 'ring', 'talisman', 'treasure'];
const RARITY_ORDER: Rarity[] = [...ASC_RARITY_ORDER].reverse();

interface BagPageProps {
  onOpenRedeem?: () => void;
}

export const BagPage: React.FC<BagPageProps> = () => {
  const {
    state,
    equipItem,
    unequipSlot,
    autoEquipBest,
    enhanceItem,
    starUpItem,
    decomposeItem,
    decomposeCommonItems,
    craftMythicFromShards,
  } = useGame();

  const [rarityFilter, setRarityFilter] = useState<Rarity | 'all'>('all');
  const equippedIds = new Set(Object.values(state.equipped).filter(Boolean) as string[]);

  const sortedItems = [...state.inventory]
    .filter((i) => rarityFilter === 'all' || i.rarity === rarityFilter)
    .sort((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || b.level - a.level);

  const renderEquipRow = (item: EquipmentItem, isEquipped: boolean) => {
    const rMeta = RARITY_META[item.rarity];
    const eff = getEquipEffectiveStats(item);
    const enhanceCost = getEnhanceCost(item);
    const sellVal = getDecomposeValue(item);

    return (
      <div
        key={item.uid}
        className={`scroll-panel flex flex-col justify-between rounded-[6px] p-3.5 ${rMeta.glowClass ?? ''}`}
        style={{ borderColor: rMeta.border }}
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold" style={{ color: rMeta.color }}>
                  {item.name}
                </span>
                <span className="text-xs text-[#525954]">+{item.level}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#525954]">
                <span>{rMeta.label}</span>
                <span aria-hidden="true">·</span>
                <span>{SLOT_LABELS[item.slot]}</span>
                {item.stars > 0 && (
                  <span className="flex items-center text-[#a67c33]">
                    {item.stars}<Star className="h-3 w-3 fill-current" />
                  </span>
                )}
              </div>
            </div>
            {isEquipped && <SealStamp text="穿戴" variant="jade" size="xs" />}
          </div>

          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] tabular-nums text-[#3e4641]">
            <span>攻 {formatNum(eff.atk)}</span>
            <span>防 {formatNum(eff.def)}</span>
            <span>血 {formatNum(eff.hp)}</span>
            <span>暴 {Math.round(eff.crit * 100)}%</span>
          </div>
          {((item.atkPct ?? 0) > 0 || (item.hpPct ?? 0) > 0 || (item.defPct ?? 0) > 0 || (item.qiPct ?? 0) > 0) && (
            <div className="mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] tabular-nums text-[#2d6a62]">
              {(item.atkPct ?? 0) > 0 && <span>攻+{item.atkPct}%</span>}
              {(item.hpPct ?? 0) > 0 && <span>血+{item.hpPct}%</span>}
              {(item.defPct ?? 0) > 0 && <span>防+{item.defPct}%</span>}
              {(item.qiPct ?? 0) > 0 && <span>修煉+{item.qiPct}%</span>}
            </div>
          )}
          {item.specialName && (
            <div className="mt-1 text-[11px] text-[#8f291e]">
              詞條【{item.specialName}】：{item.specialDesc}
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5 border-t border-[#726044]/15 pt-2.5">
          {!isEquipped ? (
            <button
              type="button"
              onClick={() => equipItem(item.uid)}
              className="min-h-[34px] rounded-[3px] border border-[#2d6a62] bg-[#2d6a62] px-2.5 py-1 text-[11px] font-medium text-[#faf5ea]"
            >
              穿戴
            </button>
          ) : (
            <button
              type="button"
              onClick={() => unequipSlot(item.slot)}
              className="min-h-[34px] rounded-[3px] border border-[#726044]/30 bg-[#ebe2cf] px-2.5 py-1 text-[11px] text-[#3e4641]"
            >
              卸下
            </button>
          )}
          <button
            type="button"
            onClick={() => enhanceItem(item.uid)}
            className="min-h-[34px] rounded-[3px] border border-[#a67c33]/50 bg-[#fbf2dd] px-2.5 py-1 text-[11px] text-[#845f1c]"
          >
            強化({formatNum(enhanceCost.stones)})
          </button>
          <button
            type="button"
            onClick={() => starUpItem(item.uid)}
            className="min-h-[34px] rounded-[3px] border border-[#b83a2d]/40 bg-[#f9ebe8] px-2.5 py-1 text-[11px] text-[#8f291e]"
          >
            升星({8 * (item.stars + 1)}礦)
          </button>
          {!isEquipped && (
            <button
              type="button"
              onClick={() => decomposeItem(item.uid)}
              aria-label={`分解 ${item.name}`}
              className="inline-flex min-h-[34px] items-center gap-0.5 rounded-[3px] border border-[#726044]/25 px-2 py-1 text-[11px] text-[#525954] hover:bg-[#e6decb]"
            >
              <Trash2 className="h-3 w-3" />
              <span>{formatNum(sellVal)}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 pb-24 pt-3 sm:px-5 lg:pt-5">
      {/* Equipped Slots & Resources */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="scroll-panel rounded-[6px] p-4 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-calligraphy text-2xl text-[#1f2421]">本命法寶槽</h2>
            <button
              type="button"
              onClick={autoEquipBest}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[4px] border border-[#2d6a62]/60 bg-[#eef5f2] px-3 py-1 text-xs font-medium text-[#21524b] transition-colors hover:bg-[#dfece7] active:scale-[0.98]"
            >
              <Swords className="h-3.5 w-3.5 text-[#2d6a62]" />
              <span>一鍵裝備</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {ALL_SLOTS.map((slot) => {
              const uid = state.equipped[slot];
              const item = uid ? state.inventory.find((i) => i.uid === uid) : undefined;
              const rMeta = item ? RARITY_META[item.rarity] : null;
              return (
                <div
                  key={slot}
                  className="flex min-h-[78px] flex-col items-center justify-center rounded-[4px] border p-2 text-center"
                  style={{
                    borderColor: rMeta ? rMeta.border : 'rgba(114,96,68,0.22)',
                    backgroundColor: rMeta ? rMeta.bg : 'rgba(243,237,224,0.6)',
                  }}
                >
                  <div className="text-[10px] text-[#7b8079]">{SLOT_LABELS[slot]}</div>
                  {item ? (
                    <>
                      <div className="mt-1 text-xs font-semibold" style={{ color: rMeta!.color }}>
                        {item.name}
                      </div>
                      <div className="text-[10px] tabular-nums text-[#525954]">
                        +{item.level} · {item.stars}星
                      </div>
                    </>
                  ) : (
                    <div className="mt-1 text-xs text-[#8f928b]">空置</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="scroll-panel-gold rounded-[6px] p-4 lg:col-span-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-calligraphy text-2xl text-[#5c400e]">儲物囊資材</h2>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs tabular-nums text-[#4a3f2d]">
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#7b6c52]">破境丹</div>
              <div className="font-semibold">{state.resources.breakthroughPills}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#7b6c52]">聚氣丹</div>
              <div className="font-semibold">{state.resources.cultivationPills}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#7b6c52]">淬煉石</div>
              <div className="font-semibold">{state.resources.enhanceStones}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#7b6c52]">靈草</div>
              <div className="font-semibold">{formatNum(state.resources.herbs)}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#7b6c52]">玄鐵靈礦</div>
              <div className="font-semibold">{formatNum(state.resources.ores)}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#7b6c52]">靈獸口糧</div>
              <div className="font-semibold">{formatNum(state.resources.beastFeed)}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#7b6c52]">轉盤仙令</div>
              <div className="font-semibold text-[#8f291e]">{formatNum(state.resources.wheelTokens ?? 0)}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#7b6c52]">神品碎片</div>
              <div className="font-semibold text-[#a67c33]">{state.resources.mythicShards ?? 0}/10</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#7b6c52]">升星石</div>
              <div className="font-semibold">{formatNum(state.resources.starUpStones ?? 0)}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#7b6c52]">功法殘卷</div>
              <div className="font-semibold">{formatNum(state.resources.skillScrolls ?? 0)}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#7b6c52]">靈獸進階丹</div>
              <div className="font-semibold">{formatNum(state.resources.beastAdvancePills ?? 0)}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#5b4b6e]">渡劫仙丹</div>
              <div className="font-semibold text-[#5b4b6e]">{formatNum(state.resources.tribulationPills ?? 0)}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#8f291e]">奪榜令</div>
              <div className="font-semibold text-[#8f291e]">{formatNum(state.resources.rankTokens ?? 0)}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#785314]">探寶令</div>
              <div className="font-semibold text-[#785314]">{formatNum(state.resources.exploreTokens ?? 0)}</div>
            </div>
            <div className="rounded-[3px] bg-[#faf4e4] p-2">
              <div className="text-[10px] text-[#2d6a62]">洗髓清丹液</div>
              <div className="font-semibold text-[#2d6a62]">{formatNum(state.resources.cleanseLiquid ?? 0)}</div>
            </div>
            <button
              type="button"
              disabled={(state.resources.mythicShards ?? 0) < 10}
              onClick={craftMythicFromShards}
              className={`rounded-[3px] border p-2 text-center text-[11px] font-medium transition-colors ${
                (state.resources.mythicShards ?? 0) >= 10
                  ? 'border-[#b83a2d] bg-[#fdf0e1] text-[#8f291e] hover:bg-[#f7dfc2]'
                  : 'cursor-not-allowed border-[#726044]/20 bg-[#ebe4d4] text-[#7b8079]'
              }`}
            >
              融煉神品
            </button>
          </div>
        </div>
      </section>

      {/* Inventory Filter & Actions */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(['all', ...RARITY_ORDER] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRarityFilter(r)}
                className={`min-h-[34px] rounded-[3px] border px-2.5 py-1 text-xs ${
                  rarityFilter === r
                    ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea]'
                    : 'border-[#726044]/25 bg-[#f7f2e7] text-[#3e4641]'
                }`}
              >
                {r === 'all' ? `全部 (${state.inventory.length})` : RARITY_META[r].label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={decomposeCommonItems}
            className="flex min-h-[36px] items-center gap-1 rounded-[4px] border border-[#726044]/30 bg-[#ebe2cf] px-3 py-1 text-xs text-[#3e4641] hover:bg-[#e1d5bc]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>一鍵分解凡品</span>
          </button>
        </div>

        {sortedItems.length === 0 ? (
          <div className="scroll-panel flex flex-col items-center justify-center rounded-[6px] py-12 text-sm text-[#7b8079]">
            <Shield className="mb-2 h-8 w-8 opacity-40" />
            <span>此品質暫無法寶</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {sortedItems.map((item) => renderEquipRow(item, equippedIds.has(item.uid)))}
          </div>
        )}
      </section>
    </div>
  );
};
