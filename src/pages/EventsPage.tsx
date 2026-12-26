import React, { useEffect, useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  Compass,
  Crown,
  Flame,
  Gift,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Swords,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import { IS_SANDBOX_MODE } from '../data/gameConfig';
import {
  AUCTION_ITEMS,
  DAILY_SIGN_IN_REWARDS,
  FLASH_SALE_ITEMS,
  GACHA_BANNERS,
  GACHA_REWARD_TYPE_META,
  GROWTH_FUND_COST,
  GROWTH_FUND_TIERS,
  LIMITED_GACHA_AURAS,
  LIMITED_GACHA_COSTUMES,
  LIMITED_GACHA_GIFTS,
  RECHARGE_MILESTONES,
  SINGLE_RECHARGE_CHAIN,
  SPECIAL_TIER_PACKS,
  VIP_TIERS,
  VOUCHER_PACKS,
  WHEEL_SLOTS,
  WHEEL_TOKEN_SINGLE_VOUCHERS,
  WHEEL_TOKEN_TEN_VOUCHERS,
} from '../data/shop';
import { RARITY_META } from '../data/rarities';
import { ALCHEMY_PACKS, PILL_BY_ID } from '../data/pills';
import { getRealmDisplayName } from '../data/paths';
import { REALM_STAGES } from '../data/realms';
import {
  COSTUME_BY_ID,
  COSTUME_GACHA_PITY_LIMIT,
  COSTUME_GACHA_SINGLE_JADE,
  COSTUME_GACHA_TEN_JADE,
  COSTUME_SHARDS_PER_STAR,
  COSTUME_SLOT_LABELS,
  COSTUME_STAR_MAX,
  COSTUMES_DATA,
  ELEGANCE_MILESTONES,
  STARTER_COSTUME_IDS,
} from '../data/costumes';
import { formatNum, getTodayKey } from '../systems/gameLogic';
import { RANK_EVENT_TASKS } from '../data/ranking';
import { CostumeSlot, GachaBannerId, TabId, TitleEventSubTab } from '../types/game';
import { SealStamp } from '../components/SealStamp';
import { TitleBadge } from '../components/TitleBadge';
import { CultivatorAvatar } from '../components/CultivatorAvatar';
import { TaixuGachaPanel } from '../components/TaixuGachaPanel';
import { ArenaPanel } from '../components/ArenaPanel';
import { DaoFeastPanel } from '../components/DaoFeastPanel';
import { StarSandShopModal } from '../components/StarSandShopModal';

type EventTab = TitleEventSubTab;

interface EventsPageProps {
  initialTab?: EventTab;
  onConsumeInitialTab?: () => void;
  onOpenGm: () => void;
  onOpenRedeem: () => void;
  onNavigate?: (tab: TabId, eventTab?: TitleEventSubTab) => void;
  showGmEntry?: boolean;
}

const SLICE_COLORS = [
  '#f8e6c1',
  '#ebe3d2',
  '#f3e9d2',
  '#e3ece7',
  '#f7e2d9',
  '#e7efe9',
  '#efe5cf',
  '#f3ebd8',
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArcSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export const EventsPage: React.FC<EventsPageProps> = ({
  initialTab,
  onConsumeInitialTab,
  onOpenGm,
  onOpenRedeem,
  onNavigate,
  showGmEntry = IS_SANDBOX_MODE,
}) => {
  const {
    state,
    stats,
    buyVoucherPack,
    claimVipPack,
    pullGacha,
    claimGachaMilestone,
    exchangeStarSand,
    claimDailySignIn,
    claimSevenDay,
    buyAuctionItem,
    claimCustomActivity,
    buyGrowthFund,
    claimGrowthFundTier,
    buyWheelTokens,
    spinWheel,
    craftMythicFromShards,
    buySpecialTierPack,
    buyFlashSaleItem,
    claimSingleChainTier,
    claimRechargeMilestone,
    equipTitle,
    claimRankEventTask,
    buyAlchemyPack,
    equipCostume,
    unequipCostume,
    buyCostumeDirect,
    pullCostumeBox,
    starUpCostume,
    claimEleganceMilestone,
  } = useGame();

  const [tab, setTab] = useState<EventTab>(initialTab ?? 'shop');
  const [costumeSlotFilter, setCostumeSlotFilter] = useState<CostumeSlot | 'all'>('all');
  const [previewPose, setPreviewPose] = useState<'meditate' | 'combat'>('meditate');
  const [previewFlare, setPreviewFlare] = useState(0);
  const [activeGachaBannerId, setActiveGachaBannerId] = useState<GachaBannerId>('swordTomb');
  const [showStarSandModal, setShowStarSandModal] = useState(false);

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
      onConsumeInitialTab?.();
    }
  }, [initialTab, onConsumeInitialTab]);
  const [countdownText, setCountdownText] = useState('13天 23:59:59');
  const [dailyCountdown, setDailyCountdown] = useState('23:59:59');
  const [wheelRotation, setWheelRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const target = new Date(now);
      target.setHours(23, 59, 59, 999);
      const diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setCountdownText(`13天 ${h}:${m}:${s}`);
      setDailyCountdown(`${h}:${m}:${s}`);
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const nextVip = VIP_TIERS[Math.min(15, stats.vipLevel + 1)];
  const vipPct =
    stats.vipLevel >= 15
      ? 100
      : Math.min(100, Math.round((state.totalRecharged / nextVip.requiredRecharge) * 100));
  const canSignIn = state.lastSignInDate !== getTodayKey();
  const publishedCustom = state.customActivities.filter((a) => a.published);

  const currentMajorRealm = Math.floor(state.realmIndex / 4);
  const curStage = REALM_STAGES[state.realmIndex];
  const currentRealmName = curStage
    ? getRealmDisplayName(curStage.majorName, curStage.majorName, state.cultivationPath)
    : '凡人';
  const totalFundJade = GROWTH_FUND_TIERS.reduce((sum, t) => sum + t.jadeReward, 0);
  const totalFundPills = GROWTH_FUND_TIERS.reduce((sum, t) => sum + t.pillsReward, 0);

  const maxMilestoneAmt = RECHARGE_MILESTONES[RECHARGE_MILESTONES.length - 1].amount;
  const rechargeBarPct = Math.min(100, Math.round((state.totalRecharged / maxMilestoneAmt) * 100));

  const handleWheelSpin = (count: 1 | 10) => {
    if (isSpinning) return;
    const landIdx = spinWheel(count);
    if (landIdx === null) return;
    setIsSpinning(true);
    const sliceDeg = 360 / WHEEL_SLOTS.length;
    const targetMod = (360 - (landIdx * sliceDeg + sliceDeg / 2)) % 360;
    setWheelRotation((prev) => {
      const base = Math.ceil(prev / 360) * 360;
      return base + 360 * 3 + targetMod;
    });
    window.setTimeout(() => {
      setIsSpinning(false);
    }, 680);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 pb-24 pt-3 sm:px-5 lg:pt-5">
      {/* Header & Scrollable Sub-Tabs */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-[4px] border border-[#726044]/25 bg-[#ebe2cf] p-1">
          {[
            { id: 'shop' as const, label: '代金券豪禮', icon: Crown },
            { id: 'taixu' as const, label: '太虛仙閣', icon: Sparkles },
            { id: 'daoFeast' as const, label: '鴻蒙焚香', icon: Flame },
            { id: 'arena' as const, label: '萬仙論道台', icon: Swords },
            { id: 'costumes' as const, label: '霓裳閣', icon: Shirt },
            { id: 'fund' as const, label: '成長基金', icon: TrendingUp },
            { id: 'wheel' as const, label: '仙緣轉盤', icon: Compass },
            { id: 'flash' as const, label: '閃購特惠', icon: ShoppingBag },
            { id: 'gacha' as const, label: '限定尋仙', icon: Sparkles },
            { id: 'rankingEvent' as const, label: '仙道奪榜', icon: Trophy },
            { id: 'activities' as const, label: '限時盛典', icon: Calendar },
          ].map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active ? 'bg-[#faf5ea] text-[#8f291e] shadow-sm' : 'text-[#525954] hover:text-[#1f2421]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenRedeem}
            className="flex min-h-[36px] items-center gap-1 rounded-[3px] border border-[#b83a2d]/45 bg-[#fbf3e6] px-2.5 py-1 text-xs text-[#8f291e] hover:bg-[#f5e3d1]"
          >
            <Gift className="h-3.5 w-3.5" />
            <span className="font-calligraphy text-sm">禮包兌換</span>
          </button>
          {showGmEntry && (
            <button
              type="button"
              onClick={onOpenGm}
              className="flex min-h-[36px] items-center gap-1 rounded-[3px] border border-[#8f291e] bg-[#b83a2d] px-2.5 py-1 text-xs text-[#faf5ea] hover:bg-[#a02f24]"
            >
              <span className="font-calligraphy text-sm">領代金券</span>
            </button>
          )}
        </div>
      </div>

      {/* 1. Voucher Shop, VIP, Cumulative Recharge Progress & Single Chain */}
      {tab === 'shop' && (
        <div className="space-y-5">
          {/* VIP Progress Scroll */}
          <section className="scroll-panel-gold rounded-[6px] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <SealStamp text={`VIP${stats.vipLevel}`} variant="gold" size="sm" />
                  <span className="font-calligraphy text-2xl text-[#5c400e]">
                    {VIP_TIERS[stats.vipLevel].title}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#6e5628]">
                  歷史累充 <strong className="tabular-nums">{formatNum(state.totalRecharged)}</strong> 代金券
                  {stats.vipLevel < 15 && ` · 再充 ${formatNum(nextVip.requiredRecharge - state.totalRecharged)} 達 VIP${stats.vipLevel + 1}`}
                  · 修煉加成 +{VIP_TIERS[stats.vipLevel].qiBonusPct}%
                </p>
              </div>
              <div className="text-right text-xs text-[#6e5628]">
                <div>現有代金券</div>
                <div className="font-calligraphy text-2xl tabular-nums text-[#b83a2d]">
                  {formatNum(state.resources.vouchers)}
                </div>
              </div>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-[2px] bg-[#dfcda5]">
              <div
                className="h-full bg-gradient-to-r from-[#a67c33] to-[#b83a2d] transition-all duration-300"
                style={{ width: `${vipPct}%` }}
              />
            </div>

            {/* VIP Exclusive Gift Packs Horizontal Scroll */}
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {VIP_TIERS.slice(1).map((tier) => {
                const unlocked = stats.vipLevel >= tier.level;
                const claimed = state.vipClaimedLevels.includes(tier.level);
                return (
                  <button
                    key={tier.level}
                    type="button"
                    disabled={!unlocked || claimed}
                    onClick={() => claimVipPack(tier.level)}
                    className={`shrink-0 rounded-[4px] border px-3 py-2 text-left text-[11px] transition-colors ${
                      claimed
                        ? 'border-[#726044]/20 bg-[#ebe4d4] text-[#7b8079]'
                        : unlocked
                          ? 'border-[#b83a2d] bg-[#fdf1e2] text-[#8f291e] hover:bg-[#f7e2c8]'
                          : 'border-[#726044]/25 bg-[#f7f2e7]/80 text-[#6e6b63]'
                    }`}
                  >
                    <div className="font-semibold">VIP{tier.level} 禮包</div>
                    <div className="tabular-nums">
                      {claimed ? '已領取' : unlocked ? '點擊領取' : `${formatNum(tier.requiredRecharge)}券`}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Cumulative Recharge Milestones (6 -> 10,888) + Titles */}
          <section className="scroll-panel rounded-[6px] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#a67c33]" />
                <h3 className="font-calligraphy text-2xl text-[#1f2421]">累充進度豪禮（6 → 10,888）</h3>
              </div>
              <span className="text-xs tabular-nums text-[#6e5628]">
                {formatNum(state.totalRecharged)} / {formatNum(maxMilestoneAmt)} 代金券
              </span>
            </div>

            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-[2px] bg-[#dfd4bc]">
              <div
                className="h-full bg-gradient-to-r from-[#2d6a62] via-[#a67c33] to-[#b83a2d] transition-all duration-300"
                style={{ width: `${rechargeBarPct}%` }}
              />
            </div>

            {state.unlockedTitles.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-[#525954]">專屬稱號：</span>
                {state.unlockedTitles.map((t) => {
                  const active = state.activeTitle === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => equipTitle(t)}
                      className={`rounded-[3px] border px-2 py-0.5 transition-colors ${
                        active
                          ? 'border-[#b83a2d] bg-[#b83a2d] text-[#faf5ea]'
                          : 'border-[#a67c33]/45 bg-[#fbf2dd] text-[#6d4e15] hover:bg-[#f2e2b4]'
                      }`}
                    >
                      {active ? `★ ${t}` : t}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
              {RECHARGE_MILESTONES.map((m) => {
                const reached = state.totalRecharged >= m.amount;
                const claimed = state.rechargeMilestoneClaimed.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className={`flex w-36 shrink-0 flex-col justify-between rounded-[5px] border p-2.5 text-[11px] ${
                      claimed
                        ? 'border-[#726044]/15 bg-[#ebe4d4] text-[#7b8079]'
                        : reached
                          ? 'border-[#b83a2d] bg-[#fdf1e2] text-[#5c3d1e]'
                          : 'border-[#726044]/25 bg-[#f7f2e7] text-[#525954]'
                    }`}
                  >
                    <div>
                      <div className="font-semibold tabular-nums text-[#8f291e]">{formatNum(m.amount)} 券</div>
                      <div className="text-xs font-medium text-[#1f2421]">{m.title}</div>
                      <div className="mt-1 space-y-0.5 text-[10px] leading-snug text-[#2d6a62]">
                        {m.rewards.jade && <div>仙玉 {formatNum(m.rewards.jade)}</div>}
                        {m.rewards.equipRarity && (
                          <div style={{ color: RARITY_META[m.rewards.equipRarity].color }}>
                            {RARITY_META[m.rewards.equipRarity].label}法寶
                          </div>
                        )}
                        {m.rewards.mythicShards && <div>神品碎片 ×{m.rewards.mythicShards}</div>}
                        {m.rewards.tickets && <div>尋仙令 ×{m.rewards.tickets}</div>}
                        {m.rewardTitle && <div className="font-semibold text-[#8f291e]">稱號：{m.rewardTitle}</div>}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!reached || claimed}
                      onClick={() => claimRechargeMilestone(m.id)}
                      className={`mt-2 min-h-[30px] w-full rounded-[3px] border text-[11px] font-medium ${
                        claimed
                          ? 'cursor-not-allowed border-[#726044]/20 bg-[#e2dac8] text-[#7b8079]'
                          : reached
                            ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea]'
                            : 'cursor-not-allowed border-[#726044]/20 bg-[#eee7d8] text-[#7b8079]'
                      }`}
                    >
                      {claimed ? '已領取' : reached ? '立即領取' : '未達成'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Single-Recharge Chain */}
          <section>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-calligraphy text-2xl text-[#1f2421]">單筆儲值連環禮</h3>
              <span className="text-xs text-[#525954]">
                目前最高單筆：<strong className="tabular-nums text-[#8f291e]">{formatNum(state.maxSingleRecharge ?? 0)}</strong> 代金券
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {SINGLE_RECHARGE_CHAIN.map((tier) => {
                const reached = (state.maxSingleRecharge ?? 0) >= tier.minAmount;
                const claimed = state.singleChainClaimed.includes(tier.id);
                return (
                  <div
                    key={tier.id}
                    className={`flex flex-col justify-between rounded-[5px] border p-3 text-center text-xs ${
                      claimed
                        ? 'border-[#726044]/15 bg-[#ebe4d4] text-[#7b8079]'
                        : reached
                          ? 'border-[#b83a2d] bg-[#fdf1e2]'
                          : 'border-[#726044]/25 bg-[#f7f2e7]'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-[#8f291e]">{tier.name}</div>
                      <div className="mt-1 text-[10px] leading-snug text-[#525954]">{tier.desc}</div>
                    </div>
                    <button
                      type="button"
                      disabled={!reached || claimed}
                      onClick={() => claimSingleChainTier(tier.id)}
                      className={`mt-2.5 min-h-[32px] w-full rounded-[3px] border text-[11px] font-medium ${
                        claimed
                          ? 'cursor-not-allowed border-[#726044]/20 bg-[#e2dac8] text-[#7b8079]'
                          : reached
                            ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea]'
                            : 'cursor-not-allowed border-[#726044]/20 bg-[#eee7d8] text-[#7b8079]'
                      }`}
                    >
                      {claimed ? '已領' : reached ? '領取' : '未達'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* First Charge + Cards + Direct Packs */}
          {([
            { key: 'firstCharge', title: '首充仙緣（6 / 30 / 98）' },
            { key: 'card', title: '清風月卡・九霄終身卡' },
            { key: 'pass', title: '仙途戰令' },
            { key: 'daily', title: '常駐特惠' },
            { key: 'direct', title: '仙玉直購（首購雙倍）' },
          ] as const).map((group) => {
            const items = VOUCHER_PACKS.filter((p) => p.category === group.key);
            return (
              <section key={group.key}>
                <h3 className="font-calligraphy mb-2 text-2xl text-[#1f2421]">{group.title}</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((pack) => {
                    const bought =
                      (pack.limitType === 'once' && state.firstChargeUsed[pack.id]) ||
                      (pack.id === 'card_monthly' && state.monthlyCardActive) ||
                      (pack.id === 'card_lifetime' && state.lifetimeCardActive) ||
                      (pack.id === 'pass_xiantu' && state.battlePassActive);
                    const isFirstDouble = pack.category === 'direct' && !state.doubleDirectUsed[pack.id];

                    return (
                      <div key={pack.id} className="scroll-panel flex flex-col justify-between rounded-[6px] p-4">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="font-semibold text-[#1f2421]">{pack.name}</div>
                            {(pack.badge || isFirstDouble) && (
                              <SealStamp
                                text={isFirstDouble && pack.category === 'direct' ? '首購雙倍' : pack.badge ?? ''}
                                size="xs"
                                variant={bought ? 'outline' : 'solid'}
                              />
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[#525954]">{pack.subtitle}</p>
                          <div className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] tabular-nums text-[#2d6a62]">
                            <span>仙玉 {formatNum(pack.jadeReward + (isFirstDouble ? pack.bonusJade ?? 0 : 0))}</span>
                            {pack.stonesReward && <span>靈石 {formatNum(pack.stonesReward)}</span>}
                            {pack.gachaTicketsReward && <span>尋仙令 ×{pack.gachaTicketsReward}</span>}
                            {pack.pillsReward && <span>破境丹 ×{pack.pillsReward}</span>}
                            {pack.equipRarity && (
                              <span style={{ color: RARITY_META[pack.equipRarity].color }}>
                                {RARITY_META[pack.equipRarity].label}法寶
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={bought}
                          onClick={() => buyVoucherPack(pack.id)}
                          className={`mt-4 min-h-[42px] w-full rounded-[4px] border text-sm font-medium transition-colors ${
                            bought
                              ? 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                              : 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9e2e23]'
                          }`}
                        >
                          {bought ? '已購得 / 生效中' : `${pack.costVouchers} 代金券購買`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {/* v4.0 Alchemy & Treasure Packs */}
          <section>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-calligraphy text-2xl text-[#1f2421]">丹道與探寶禮包</h3>
              <span className="text-xs text-[#525954]">直購神丹、洗髓清丹液與古寶探寶令</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ALCHEMY_PACKS.map((pack) => (
                <div key={pack.id} className="scroll-panel-gold flex flex-col justify-between rounded-[6px] p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-[#5c400e]">{pack.name}</div>
                      <SealStamp text="丹道" size="xs" variant="solid" />
                    </div>
                    <p className="mt-1 text-xs text-[#6e5628]">{pack.subtitle}</p>
                    <div className="mt-2.5 flex flex-wrap gap-x-2 gap-y-1 text-[11px] tabular-nums text-[#2d6a62]">
                      {pack.rewards.pills &&
                        Object.entries(pack.rewards.pills).map(([pid, cnt]) =>
                          typeof cnt === 'number' ? (
                            <span key={pid}>{PILL_BY_ID[pid]?.name ?? '靈丹'} ×{cnt}</span>
                          ) : null
                        )}
                      {pack.rewards.cleanseLiquid && <span className="text-[#8f291e]">洗髓液 ×{pack.rewards.cleanseLiquid}</span>}
                      {pack.rewards.exploreTokens && <span className="text-[#785314]">探寶令 ×{pack.rewards.exploreTokens}</span>}
                      {pack.rewards.herbs && <span>靈草 ×{pack.rewards.herbs}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => buyAlchemyPack(pack.id)}
                    className="mt-4 min-h-[40px] w-full rounded-[4px] border border-[#8f291e] bg-[#b83a2d] text-xs font-medium text-[#faf5ea] hover:bg-[#9c2f23]"
                  >
                    {pack.costVouchers} 代金券購買
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 2. Realm Growth Fund */}
      {tab === 'fund' && (
        <div className="space-y-4">
          <section className="scroll-panel-gold rounded-[6px] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <SealStamp text="高回報" size="xs" />
                  <h2 className="font-calligraphy text-3xl text-[#5c400e]">境界成長基金</h2>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#6e5628]">
                  開通後每突破一個大境界（練氣→飛升）即可領取海量仙玉與高階破境丹，總計可獲{' '}
                  <strong className="tabular-nums text-[#8f291e]">{formatNum(totalFundJade)}</strong> 仙玉與{' '}
                  <strong className="tabular-nums text-[#2d6a62]">{totalFundPills}</strong> 枚破境丹。
                </p>
                <div className="mt-1 text-xs text-[#525954]">
                  目前大境界：<strong className="text-[#1e4d47]">{currentRealmName}</strong>
                </div>
              </div>
              <button
                type="button"
                disabled={state.growthFundActive}
                onClick={buyGrowthFund}
                className={`min-h-[46px] shrink-0 rounded-[4px] border px-6 text-sm font-semibold transition-colors ${
                  state.growthFundActive
                    ? 'cursor-not-allowed border-[#2d6a62]/40 bg-[#e6f0ec] text-[#1e4d47]'
                    : 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                }`}
              >
                {state.growthFundActive ? '已開通基金' : `${GROWTH_FUND_COST} 代金券開通`}
              </button>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {GROWTH_FUND_TIERS.map((tier) => {
              const reached = currentMajorRealm >= tier.majorRealmIndex;
              const claimed = state.growthFundClaimed.includes(tier.majorRealmIndex);
              const canClaim = state.growthFundActive && reached && !claimed;
              return (
                <div
                  key={tier.majorRealmIndex}
                  className={`scroll-panel flex flex-col justify-between rounded-[6px] p-3.5 ${
                    claimed ? 'opacity-75' : canClaim ? 'border-[#b83a2d]/70 bg-[#fdf3e4]' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-calligraphy text-2xl text-[#1f2421]">{tier.realmName}</span>
                      <SealStamp
                        text={claimed ? '已領' : reached ? '可領' : '未達'}
                        size="xs"
                        variant={claimed ? 'outline' : reached ? 'solid' : 'jade'}
                      />
                    </div>
                    <div className="mt-2 space-y-1 text-xs tabular-nums text-[#2d6a62]">
                      <div>仙玉 +{formatNum(tier.jadeReward)}</div>
                      <div>破境丹 ×{tier.pillsReward}</div>
                      <div className="text-[#525954]">靈石 +{formatNum(tier.stonesReward)}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canClaim}
                    onClick={() => claimGrowthFundTier(tier.majorRealmIndex)}
                    className={`mt-3 min-h-[38px] w-full rounded-[4px] border text-xs font-medium ${
                      claimed
                        ? 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                        : canClaim
                          ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                          : 'cursor-not-allowed border-[#726044]/20 bg-[#efe9db] text-[#7b8079]'
                    }`}
                  >
                    {claimed
                      ? '已領取'
                      : !state.growthFundActive
                        ? '需先開通'
                        : reached
                          ? '領取基金獎勵'
                          : '境界未達'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Lucky Wheel (仙緣大轉盤) */}
      {tab === 'wheel' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Interactive SVG Wheel */}
          <section className="scroll-panel flex flex-col items-center justify-center rounded-[6px] p-5 lg:col-span-6">
            <h2 className="font-calligraphy text-3xl text-[#1f2421]">仙緣大轉盤</h2>
            <p className="mt-0.5 text-xs text-[#525954]">幸運值滿 100 必得特等神品大獎／限定靈獸蛋</p>

            <div className="relative mt-4 h-[290px] w-[290px] sm:h-[320px] sm:w-[320px]">
              {/* Top Cinnabar Pointer */}
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1.5"
              >
                <div className="h-0 w-0 border-x-[11px] border-t-[20px] border-x-transparent border-t-[#b83a2d] drop-shadow" />
              </div>

              <svg
                viewBox="0 0 320 320"
                className="h-full w-full rounded-full border-4 border-[#a67c33]/75 bg-[#faf4e4] shadow-lg"
                style={{
                  transform: `rotate(${wheelRotation}deg)`,
                  transition: isSpinning ? 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
                }}
              >
                {WHEEL_SLOTS.map((slot, idx) => {
                  const step = 360 / WHEEL_SLOTS.length;
                  const start = idx * step;
                  const end = start + step;
                  const mid = start + step / 2;
                  const labelPos = polarToCartesian(160, 160, 106, mid);
                  const textRotate = mid > 90 && mid < 270 ? mid + 180 : mid;
                  return (
                    <g key={slot.id}>
                      <path
                        d={describeArcSlice(160, 160, 156, start, end)}
                        fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
                        stroke="#a67c33"
                        strokeWidth="1.2"
                      />
                      <text
                        x={labelPos.x}
                        y={labelPos.y}
                        fill={slot.isGrand ? '#8f291e' : '#1f2421'}
                        fontSize="12"
                        fontWeight={slot.isGrand ? '700' : '500'}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${textRotate} ${labelPos.x} ${labelPos.y})`}
                      >
                        {slot.shortLabel}
                      </text>
                    </g>
                  );
                })}
                <circle cx="160" cy="160" r="32" fill="#b83a2d" stroke="#f7ebd2" strokeWidth="3" />
                <text
                  x="160"
                  y="162"
                  fill="#faf5ea"
                  fontSize="18"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="font-calligraphy"
                >
                  轉緣
                </text>
              </svg>
            </div>

            {/* Spin Buttons */}
            <div className="mt-5 grid w-full max-w-xs grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isSpinning}
                onClick={() => handleWheelSpin(1)}
                className="min-h-[44px] rounded-[4px] border border-[#2d6a62] bg-[#e6f0ec] text-sm font-medium text-[#1e4d47] hover:bg-[#d5e5de] disabled:opacity-50"
              >
                單抽（1 仙令）
              </button>
              <button
                type="button"
                disabled={isSpinning}
                onClick={() => handleWheelSpin(10)}
                className="min-h-[44px] rounded-[4px] border border-[#8f291e] bg-[#b83a2d] text-sm font-medium text-[#faf5ea] hover:bg-[#9c2f23] disabled:opacity-50"
              >
                十連（10 仙令）
              </button>
            </div>
          </section>

          {/* Luck Gauge, Token Shop, Mythic Shard Forge & Prize List */}
          <section className="space-y-4 lg:col-span-6">
            <div className="scroll-panel-gold rounded-[6px] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#5c400e]">
                  幸運值（集滿 100 必中特等大獎）
                </span>
                <span className="font-semibold tabular-nums text-[#8f291e]">
                  {state.wheelLuck ?? 0} / 100
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-[2px] bg-[#dfd0ac]">
                <div
                  className="h-full bg-gradient-to-r from-[#a67c33] to-[#b83a2d] transition-all duration-300"
                  style={{ width: `${Math.min(100, state.wheelLuck ?? 0)}%` }}
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5c400e]">
                <span>現有轉盤仙令：<strong className="tabular-nums text-[#8f291e]">{state.resources.wheelTokens ?? 0}</strong></span>
                <span>累計轉動：<strong className="tabular-nums">{state.wheelSpinsTotal ?? 0}</strong> 次</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => buyWheelTokens(1)}
                  className="min-h-[40px] rounded-[4px] border border-[#a67c33]/60 bg-[#faf4e4] text-xs font-medium text-[#5c400e] hover:bg-[#f2e2b4]"
                >
                  購 1 令（{WHEEL_TOKEN_SINGLE_VOUCHERS} 代金券）
                </button>
                <button
                  type="button"
                  onClick={() => buyWheelTokens(10)}
                  className="min-h-[40px] rounded-[4px] border border-[#8f291e] bg-[#b83a2d] text-xs font-medium text-[#faf5ea] hover:bg-[#9c2f23]"
                >
                  購 10 令（{WHEEL_TOKEN_TEN_VOUCHERS} 代金券）
                </button>
              </div>
            </div>

            {/* Mythic Shard Crafting */}
            <div className="scroll-panel flex flex-wrap items-center justify-between gap-3 rounded-[6px] p-4">
              <div>
                <div className="font-semibold text-[#1f2421]">神品法寶碎片融煉</div>
                <div className="mt-0.5 text-xs text-[#525954]">
                  集齊 10 枚碎片即可融煉隨機【神品】法寶 · 目前擁有{' '}
                  <strong className="tabular-nums text-[#a67c33]">{state.resources.mythicShards ?? 0}/10</strong>
                </div>
              </div>
              <button
                type="button"
                disabled={(state.resources.mythicShards ?? 0) < 10}
                onClick={craftMythicFromShards}
                className={`min-h-[40px] rounded-[4px] border px-4 text-xs font-medium ${
                  (state.resources.mythicShards ?? 0) >= 10
                    ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea]'
                    : 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                }`}
              >
                融煉神品
              </button>
            </div>

            {/* Wheel Prize Preview */}
            <div className="scroll-panel rounded-[6px] p-4">
              <h3 className="mb-2 text-xs font-semibold text-[#1f2421]">轉盤獎池一覽</h3>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {WHEEL_SLOTS.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex items-center justify-between rounded-[3px] border border-[#726044]/15 bg-[#faf6ec] px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="truncate font-medium" style={{ color: RARITY_META[slot.rarity].color }}>
                      {slot.label}
                    </span>
                    <span className="ml-2 shrink-0 tabular-nums text-[#7b8079]">{slot.weight}%</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 4. Daily / Weekly Special Packs & Flash Sale */}
      {tab === 'flash' && (
        <div className="space-y-5">
          {/* Server-limited Flash Sale */}
          <section className="scroll-panel-gold rounded-[6px] p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-[#b83a2d]" />
                <h2 className="font-calligraphy text-2xl text-[#8f291e]">全服限購・限時閃購區</h2>
              </div>
              <span className="rounded-[3px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-2.5 py-1 text-xs tabular-nums text-[#8f291e]">
                本批倒數 {dailyCountdown}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {FLASH_SALE_ITEMS.map((item) => {
                const used = state.flashSaleBought[item.id] ?? 0;
                const soldOut = used >= item.personalLimit;
                const serverRemaining = Math.max(3, item.serverStockBase - used - 12);
                return (
                  <div key={item.id} className="flex flex-col justify-between rounded-[5px] border border-[#a67c33]/40 bg-[#faf6ec] p-3.5">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-semibold text-[#1f2421]">{item.name}</div>
                        <SealStamp text={item.tag} size="xs" />
                      </div>
                      <p className="mt-1 text-xs text-[#525954]">{item.subtitle}</p>
                      <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums text-[#6e5628]">
                        <span>全服剩 {serverRemaining} 件</span>
                        <span>限購 {used}/{item.personalLimit}</span>
                      </div>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-calligraphy text-2xl tabular-nums text-[#b83a2d]">
                          {item.costVouchers} 券
                        </span>
                        <span className="text-[11px] tabular-nums text-[#8a867c] line-through">
                          原價 {item.originalVouchers}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={soldOut}
                      onClick={() => buyFlashSaleItem(item.id)}
                      className={`mt-3 min-h-[40px] w-full rounded-[4px] border text-xs font-medium ${
                        soldOut
                          ? 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                          : 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                      }`}
                    >
                      {soldOut ? '已達限購' : '立即搶購'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Daily 3-tier & Weekly 3-tier */}
          {([
            { cycle: 'daily' as const, title: '每日三檔特惠（6 / 18 / 30 代金券）' },
            { cycle: 'weekly' as const, title: '每週豪禮（128 / 328 / 648 代金券）' },
          ]).map((group) => {
            const list = SPECIAL_TIER_PACKS.filter((p) => p.cycle === group.cycle);
            return (
              <section key={group.cycle}>
                <h3 className="font-calligraphy mb-2 text-2xl text-[#1f2421]">{group.title}</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {list.map((pack) => {
                    const boughtCount =
                      group.cycle === 'daily'
                        ? state.dailySpecialBought[pack.id] ?? 0
                        : state.weeklyPackBought[pack.id] ?? 0;
                    const maxed = boughtCount >= pack.limit;
                    return (
                      <div key={pack.id} className="scroll-panel flex flex-col justify-between rounded-[6px] p-4">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="font-semibold text-[#1f2421]">{pack.name}</div>
                            {pack.badge && <SealStamp text={pack.badge} size="xs" variant={maxed ? 'outline' : 'solid'} />}
                          </div>
                          <p className="mt-1 text-xs text-[#525954]">{pack.subtitle}</p>
                          <div className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] tabular-nums text-[#2d6a62]">
                            {pack.rewards.jade && <span>仙玉 {formatNum(pack.rewards.jade)}</span>}
                            {pack.rewards.stones && <span>靈石 {formatNum(pack.rewards.stones)}</span>}
                            {pack.rewards.starUpStones && <span>升星石 ×{pack.rewards.starUpStones}</span>}
                            {pack.rewards.skillScrolls && <span>功法殘卷 ×{pack.rewards.skillScrolls}</span>}
                            {pack.rewards.beastAdvancePills && <span>靈獸進階丹 ×{pack.rewards.beastAdvancePills}</span>}
                            {pack.rewards.wheelTokens && <span>轉盤仙令 ×{pack.rewards.wheelTokens}</span>}
                            {pack.rewards.tickets && <span>尋仙令 ×{pack.rewards.tickets}</span>}
                            {pack.rewards.beastEggs && <span>靈獸蛋 ×{pack.rewards.beastEggs}</span>}
                            {pack.rewards.equipRarity && (
                              <span style={{ color: RARITY_META[pack.rewards.equipRarity].color }}>
                                {RARITY_META[pack.rewards.equipRarity].label}法寶
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={maxed}
                          onClick={() => buySpecialTierPack(pack.id)}
                          className={`mt-4 min-h-[42px] w-full rounded-[4px] border text-sm font-medium ${
                            maxed
                              ? 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                              : 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9c2f23]'
                          }`}
                        >
                          {maxed ? `已購 (${boughtCount}/${pack.limit})` : `${pack.costVouchers} 代金券購買`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* 5. Multi-Banner Limited Gacha (限定尋仙) */}
      {tab === 'gacha' && (() => {
        const activeBanner = GACHA_BANNERS.find((b) => b.id === activeGachaBannerId) ?? GACHA_BANNERS[0];
        const gState = state.gachaState[activeBanner.id] ?? {
          pulls: 0,
          pity: activeBanner.pityLimit,
          claimedMilestones: [],
        };
        const pityUsed = Math.max(0, activeBanner.pityLimit - gState.pity);
        const pityBarPct = Math.min(100, Math.round((pityUsed / activeBanner.pityLimit) * 100));
        const starSand = state.resources.starSand ?? 0;
        const ownedAuraNames = (state.unlockedAuras ?? [])
          .map((id) => LIMITED_GACHA_AURAS[id]?.name)
          .filter(Boolean);
        const ownedCostumeNames = (state.unlockedLimitedCostumes ?? [])
          .map((id) => LIMITED_GACHA_COSTUMES[id]?.name)
          .filter(Boolean);
        const ownedGiftEntries = Object.entries(state.gachaGifts ?? {}).filter(([, qty]) => qty > 0);

        return (
          <div className="space-y-4">
            {/* Top Resource & Star Sand Exchange Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525954]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  尋仙令 <strong className="tabular-nums text-[#8f291e]">{state.resources.gachaTickets}</strong>
                </span>
                <span>
                  仙玉 <strong className="tabular-nums text-[#2d6a62]">{formatNum(state.resources.immortalJade)}</strong>
                </span>
                <span>
                  尋仙星砂 <strong className="tabular-nums text-[#a67c33]">{formatNum(starSand)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setShowStarSandModal(true)}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-[#a67c33]/55 bg-[#fbf2dd] px-2.5 py-1 text-[11px] font-medium text-[#7a5618] transition-colors hover:bg-[#f5e4be]"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>星砂兌換</span>
                </button>
              </div>
              <span className="tabular-nums">活動倒數：{countdownText}</span>
            </div>

            {/* Scrollable Ink-Wash Banner Switcher Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {GACHA_BANNERS.map((b) => {
                const isSelected = b.id === activeBanner.id;
                const bState = state.gachaState[b.id] ?? { pulls: 0, pity: b.pityLimit, claimedMilestones: [] };
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setActiveGachaBannerId(b.id)}
                    className={`flex shrink-0 flex-col items-start rounded-[5px] border px-3 py-2 text-left transition-all ${
                      isSelected
                        ? 'border-[#8f291e] bg-[#fbf4e6] shadow-sm'
                        : 'border-[#726044]/25 bg-[#eee6d5] text-[#525954] hover:bg-[#f6efe0]'
                    }`}
                  >
                    <span className={`font-calligraphy text-lg leading-none ${isSelected ? 'text-[#8f291e]' : 'text-[#2c332f]'}`}>
                      {b.shortLabel ?? b.name}
                    </span>
                    <span className="mt-1 text-[10px] tabular-nums text-[#6d6a62]">
                      保底剩 {bState.pity} 抽
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Banner Showcase */}
            <div className="scroll-panel overflow-hidden rounded-[6px]">
              {activeBanner.bannerImage ? (
                <div className="relative h-52 overflow-hidden bg-[#e7decb] sm:h-60">
                  <img
                    src={activeBanner.bannerImage}
                    alt={activeBanner.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-right"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1f2421]/85 via-[#1f2421]/30 to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 text-[#faf5ea]">
                    <div className="font-calligraphy text-3xl tracking-wide drop-shadow sm:text-4xl">
                      {activeBanner.name}
                    </div>
                    <div className="mt-1 text-xs text-[#f2e8d2]">{activeBanner.subtitle}</div>
                  </div>
                </div>
              ) : (
                <div
                  className="relative h-52 overflow-hidden sm:h-60"
                  style={{ background: activeBanner.theme?.gradient }}
                >
                  {/* Ambient radial aura glow */}
                  <div
                    className="pointer-events-none absolute -right-10 -top-12 h-56 w-56 rounded-full blur-3xl"
                    style={{ backgroundColor: activeBanner.theme?.glowColor }}
                  />
                  <div
                    className="pointer-events-none absolute -left-8 bottom-4 h-40 w-40 rounded-full blur-2xl"
                    style={{ backgroundColor: activeBanner.theme?.glowColor, opacity: 0.6 }}
                  />
                  {/* Subtle ink-wash mountain silhouettes */}
                  <svg
                    viewBox="0 0 800 220"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 155 Q110 80 230 132 T480 110 T710 138 L800 105 L800 220 L0 220 Z"
                      fill={activeBanner.theme?.mountainBack ?? 'rgba(0,0,0,0.3)'}
                    />
                    <path
                      d="M0 185 Q140 120 290 165 T580 142 T800 168 L800 220 L0 220 Z"
                      fill={activeBanner.theme?.mountainFront ?? 'rgba(0,0,0,0.55)'}
                    />
                  </svg>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#161817]/75 via-transparent to-transparent" />
                  <div className="absolute right-4 top-3.5 rounded-[3px] border border-white/20 px-2 py-0.5 text-[10px] tracking-wider"
                    style={{
                      backgroundColor: activeBanner.theme?.badgeBg,
                      color: activeBanner.theme?.badgeText,
                    }}
                  >
                    獨立 50 抽大保底
                  </div>
                  <div className="absolute bottom-3.5 left-4 right-4 text-[#faf5ea]">
                    <div className="font-calligraphy text-3xl tracking-wide drop-shadow sm:text-4xl">
                      {activeBanner.name}
                    </div>
                    <div className="mt-1 text-xs text-[#f2e8d2]">{activeBanner.subtitle}</div>
                  </div>
                </div>
              )}

              <div className="space-y-3.5 p-4">
                <p className="text-xs leading-relaxed text-[#525954]">{activeBanner.tagline}</p>

                {/* Color-coded UP items */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {activeBanner.upItems.map((it) => {
                    const meta = GACHA_REWARD_TYPE_META[it.type] ?? GACHA_REWARD_TYPE_META.equip;
                    const label = it.typeLabel ?? meta.label;
                    return (
                      <div
                        key={it.id}
                        className="rounded-[4px] border p-2.5"
                        style={{ backgroundColor: meta.bg, borderColor: meta.border }}
                      >
                        <div className="flex items-center justify-between gap-1 text-[10px]">
                          <span
                            className="rounded-[2px] border px-1.5 py-0.5 font-medium"
                            style={{ borderColor: meta.border, color: meta.text }}
                          >
                            UP · {label}
                          </span>
                          <span style={{ color: RARITY_META[it.rarity]?.color ?? '#8f291e' }}>
                            {RARITY_META[it.rarity]?.label ?? '神品'}
                          </span>
                        </div>
                        <div className="mt-1 text-xs font-semibold text-[#1f2421]">{it.name}</div>
                        <div className="mt-0.5 text-[10px] leading-snug text-[#5e5c55]">{it.desc}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Pity Progress Bar */}
                <div className="space-y-1.5 rounded-[4px] border border-[#726044]/15 bg-[#f7f2e7] p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span>
                      本池已抽 <strong className="tabular-nums">{gState.pulls}</strong> 次
                    </span>
                    <span className="text-[#8f291e]">
                      距大保底必出 UP 剩 <strong className="tabular-nums">{gState.pity}</strong> 抽（{pityUsed}/{activeBanner.pityLimit}）
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#e3dac7]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#c4923b] to-[#b83a2d] transition-all duration-300"
                      style={{ width: `${pityBarPct}%` }}
                    />
                  </div>
                </div>

                {/* Pull Milestones */}
                <div className="grid grid-cols-3 gap-2">
                  {activeBanner.milestones.map((m) => {
                    const reached = gState.pulls >= m.pulls;
                    const claimed = gState.claimedMilestones.includes(m.pulls);
                    return (
                      <button
                        key={m.pulls}
                        type="button"
                        disabled={!reached || claimed}
                        onClick={() => claimGachaMilestone(activeBanner.id, m.pulls)}
                        className={`rounded-[3px] border py-1.5 text-[11px] transition-colors ${
                          claimed
                            ? 'border-[#726044]/15 bg-[#e8e1d2] text-[#7b8079]'
                            : reached
                              ? 'border-[#b83a2d] bg-[#fdf1e2] text-[#8f291e] hover:bg-[#fae2c6]'
                              : 'border-[#726044]/20 bg-[#f7f2e7] text-[#6d6a62]'
                        }`}
                      >
                        {m.label} · {claimed ? '已領' : reached ? '領大獎' : '未達'}
                      </button>
                    );
                  })}
                </div>

                {/* Pull Actions */}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => pullGacha(activeBanner.id, 1)}
                    className="min-h-[44px] rounded-[4px] border border-[#2d6a62]/50 bg-[#e6f0ec] px-3 py-2 text-xs font-medium text-[#1e4d47] hover:bg-[#d6e6df]"
                  >
                    尋仙 1 次（{state.resources.gachaTickets >= 1 ? '1 令' : `${activeBanner.costSingleJade} 玉`}）
                  </button>
                  <button
                    type="button"
                    onClick={() => pullGacha(activeBanner.id, 10)}
                    className="min-h-[44px] rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-3 py-2 text-xs font-medium text-[#faf5ea] hover:bg-[#9e2e23]"
                  >
                    十連尋仙（{state.resources.gachaTickets >= 10 ? '10 令' : `${activeBanner.costTenJade} 玉`}）
                  </button>
                </div>

                {/* Collected Limited Relics Summary */}
                {(ownedAuraNames.length > 0 || ownedCostumeNames.length > 0 || ownedGiftEntries.length > 0) && (
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-[#726044]/15 pt-2.5 text-[11px] text-[#525954]">
                    <span className="text-[#7a6d56]">已獲限定藏品：</span>
                    {ownedAuraNames.map((n) => (
                      <span key={n} className="rounded-[2px] border border-[#4f4494]/35 bg-[#eceaf8] px-1.5 py-0.5 text-[#3d3378]">
                        異象·{n}
                      </span>
                    ))}
                    {ownedCostumeNames.map((n) => (
                      <span key={n} className="rounded-[2px] border border-[#a34372]/35 bg-[#f8edf3] px-1.5 py-0.5 text-[#7e2f55]">
                        時裝·{n}
                      </span>
                    ))}
                    {ownedGiftEntries.map(([id, qty]) => (
                      <span key={id} className="rounded-[2px] border border-[#b83a2d]/35 bg-[#fbeceb] px-1.5 py-0.5 text-[#8f291e]">
                        {LIMITED_GACHA_GIFTS[id]?.name ?? id} ×{qty}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {showStarSandModal && (
              <StarSandShopModal
                starSand={starSand}
                onExchange={exchangeStarSand}
                onClose={() => setShowStarSandModal(false)}
              />
            )}
          </div>
        );
      })()}

      {/* 6. Activities: Custom GM-published + Sign-in + 7-Day + Auction */}
      {tab === 'activities' && (
        <div className="space-y-5">
          {publishedCustom.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-calligraphy text-2xl text-[#1f2421]">天道盛典・發布活動</h3>
                <span className="text-xs text-[#525954]">與天道 GM 編輯器即時同步</span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {publishedCustom.map((act) => {
                  const claimed = state.claimedCustomActivities[act.id];
                  return (
                    <div key={act.id} className="scroll-panel-gold flex flex-col justify-between rounded-[6px] p-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-calligraphy text-2xl text-[#5c400e]">{act.title}</div>
                            <div className="text-xs text-[#725b31]">
                              {act.subtitle} · {act.endTimeLabel}
                            </div>
                          </div>
                          <SealStamp text={act.tag} variant="solid" size="xs" />
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#4f432c]">{act.description}</p>
                        <div className="mt-2 flex flex-wrap gap-2 text-[11px] tabular-nums text-[#8f291e]">
                          {act.rewardVouchers > 0 && <span>代金券 +{formatNum(act.rewardVouchers)}</span>}
                          {act.rewardJade > 0 && <span>仙玉 +{formatNum(act.rewardJade)}</span>}
                          {act.rewardStones > 0 && <span>靈石 +{formatNum(act.rewardStones)}</span>}
                          {act.rewardPills > 0 && <span>破境丹 ×{act.rewardPills}</span>}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={claimed}
                        onClick={() => claimCustomActivity(act.id)}
                        className={`mt-3 min-h-[40px] w-full rounded-[4px] border text-xs font-medium ${
                          claimed
                            ? 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                            : 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9e2e23]'
                        }`}
                      >
                        {claimed ? '已領取' : act.costVouchers > 0 ? `${act.costVouchers} 代金券參與` : '免費領取'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Daily Sign-in & 7-day Cultivation */}
          <section className="scroll-panel rounded-[6px] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-calligraphy text-2xl text-[#1f2421]">每日簽到・七日修仙</h3>
                <p className="text-xs text-[#525954]">已累積簽到 {state.signInDay} 日</p>
              </div>
              <button
                type="button"
                disabled={!canSignIn}
                onClick={claimDailySignIn}
                className={`min-h-[38px] rounded-[4px] border px-4 py-1.5 text-xs font-medium ${
                  canSignIn
                    ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea]'
                    : 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                }`}
              >
                {canSignIn ? '立即簽到' : '今日已簽'}
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {DAILY_SIGN_IN_REWARDS.map((r) => {
                const claimed = state.sevenDayClaimed.includes(r.day);
                const ready = state.unlockAllEvents || state.signInDay >= r.day || r.day === 1;
                return (
                  <button
                    key={r.day}
                    type="button"
                    disabled={claimed || !ready}
                    onClick={() => claimSevenDay(r.day)}
                    className={`flex flex-col items-center rounded-[4px] border p-2.5 text-center text-xs ${
                      claimed
                        ? 'border-[#726044]/15 bg-[#ebe4d4] text-[#7b8079]'
                        : ready
                          ? 'border-[#a67c33] bg-[#fbf1d6] text-[#6d4e15]'
                          : 'border-[#726044]/20 bg-[#f7f2e7] text-[#6a6760]'
                    }`}
                  >
                    <span className="font-semibold">第 {r.day} 日</span>
                    <span className="mt-1 text-[11px]">{r.label}</span>
                    <span className="mt-1 text-[10px]">{claimed ? '已領' : ready ? '點擊領取' : '未解鎖'}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Treasure Auction House */}
          <section>
            <div className="mb-2 flex items-center gap-2">
              <Flame className="h-5 w-5 text-[#a67c33]" />
              <h3 className="font-calligraphy text-2xl text-[#1f2421]">珍寶拍賣會</h3>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {AUCTION_ITEMS.map((item) => {
                const bought = state.auctionBoughtIds.includes(item.id);
                return (
                  <div key={item.id} className="scroll-panel flex flex-col justify-between rounded-[6px] p-4">
                    <div>
                      <div className="font-semibold text-[#1f2421]">{item.name}</div>
                      <p className="mt-1 text-xs text-[#525954]">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      disabled={bought}
                      onClick={() => buyAuctionItem(item.id)}
                      className={`mt-3 min-h-[40px] w-full rounded-[4px] border text-xs font-medium ${
                        bought
                          ? 'cursor-not-allowed border-[#726044]/20 bg-[#e6decb] text-[#7b8079]'
                          : 'border-[#2d6a62] bg-[#e6f0ec] text-[#1e4d47] hover:bg-[#d5e5de]'
                      }`}
                    >
                      {bought ? '已拍得' : `一口價 ${item.priceLabel}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Ranking Duel Event (仙道奪榜賽) */}
      {tab === 'rankingEvent' && (
        <div className="space-y-4">
          <section className="scroll-panel-gold rounded-[6px] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <SealStamp text="奪榜" variant="solid" size="sm" />
                  <h2 className="font-calligraphy text-2xl text-[#5c400e]">仙道奪榜賽・論道爭鋒</h2>
                </div>
                <p className="mt-1 text-xs text-[#6e5628]">
                  於底欄「仙榜」挑戰百強修士，累計挑戰、連勝奪席與越階屠神皆可領取功法殘卷與專屬稱號！
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs tabular-nums">
                <span className="rounded-[3px] border border-[#a67c33]/40 bg-[#faf0d3] px-2.5 py-1 text-[#6d4e15]">
                  累計挑戰 {state.rankChallengesTotal ?? 0}
                </span>
                <span className="rounded-[3px] border border-[#2d6a62]/35 bg-[#e6f0ec] px-2.5 py-1 text-[#1e4d47]">
                  累計勝場 {state.rankWinsTotal ?? 0}
                </span>
                <span className="rounded-[3px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-2.5 py-1 text-[#8f291e]">
                  最佳 {(state.rankBestPosition ?? 101) <= 100 ? `第 ${state.rankBestPosition} 名` : '未入百強'}
                </span>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {RANK_EVENT_TASKS.map((task) => {
              const claimed = (state.rankEventClaimed ?? []).includes(task.id);
              const currentVal =
                task.kind === 'challenges'
                  ? state.rankChallengesTotal ?? 0
                  : task.kind === 'wins'
                    ? state.rankWinsTotal ?? 0
                    : task.kind === 'bestRank'
                      ? (state.rankBestPosition ?? 101) <= task.target
                        ? 1
                        : 0
                      : state.giantSlayerWins ?? 0;
              const targetVal = task.kind === 'bestRank' ? 1 : task.target;
              const done = currentVal >= targetVal;
              const pct = Math.min(100, Math.round((currentVal / Math.max(1, targetVal)) * 100));

              return (
                <div key={task.id} className="scroll-panel flex flex-col justify-between rounded-[6px] p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-calligraphy text-xl text-[#1f2421]">{task.title}</h3>
                        <p className="mt-0.5 text-xs text-[#525954]">{task.desc}</p>
                      </div>
                      {task.titleReward && <TitleBadge title={task.titleReward} size="xs" />}
                    </div>

                    <div className="mt-3">
                      <div className="mb-1 flex justify-between text-[11px] tabular-nums text-[#525954]">
                        <span>
                          進度：
                          {task.kind === 'bestRank'
                            ? done
                              ? `已達前 ${task.target} 名`
                              : `最佳 ${(state.rankBestPosition ?? 101) <= 100 ? `第 ${state.rankBestPosition} 名` : '未上榜'}`
                            : `${Math.min(currentVal, targetVal)} / ${targetVal}`}
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-[2px] bg-[#dfd6c3]">
                        <div
                          className="h-full bg-gradient-to-r from-[#2d6a62] to-[#a67c33] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] tabular-nums text-[#6d4e15]">
                      <span>仙玉 {formatNum(task.rewards.jade)}</span>
                      <span>功法殘卷 ×{task.rewards.skillScrolls}</span>
                      {task.rewards.rankTokens && <span>奪榜令 ×{task.rewards.rankTokens}</span>}
                      {task.rewards.mythicShards && (
                        <span className="font-semibold text-[#8f291e]">神品碎片 ×{task.rewards.mythicShards}</span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={claimed || !done}
                    onClick={() => claimRankEventTask(task.id)}
                    className={`mt-3 min-h-[40px] w-full rounded-[4px] border text-xs font-medium transition-colors ${
                      claimed
                        ? 'cursor-not-allowed border-[#726044]/20 bg-[#ebe4d4] text-[#7b8079]'
                        : done
                          ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea] hover:bg-[#9f2f23]'
                          : 'cursor-not-allowed border-[#726044]/25 bg-[#f4eee0] text-[#7b8079]'
                    }`}
                  >
                    {claimed ? '已領取獎勵' : done ? '領取奪榜豪禮' : '尚未達成'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 霓裳閣 (Costume Wardrobe, Live Preview, Elegance Resonance, Secret Box Gacha) */}
      {tab === 'costumes' && (
        <div className="space-y-4">
          {/* Elegance Resonance Banner */}
          <section className="scroll-panel-gold rounded-[6px] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <SealStamp text="霓裳" variant="gold" size="sm" />
                  <h2 className="font-calligraphy text-2xl text-[#5c400e]">霓裳閣・萬象幻化</h2>
                </div>
                <p className="mt-1 text-xs text-[#6e5628]">
                  已收錄 <strong className="tabular-nums">{(state.ownedCostumes ?? []).length}</strong> / {COSTUMES_DATA.length} 件霓裳 · 當前風華值{' '}
                  <strong className="tabular-nums text-[#b83a2d]">{formatNum(stats.eleganceScore)}</strong>
                  {' '}· 霓裳錦緞{' '}
                  <strong className="tabular-nums text-[#1e4d47]">{formatNum(state.resources.silkFragments ?? 0)}</strong>
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px] tabular-nums">
                <span className="rounded-[3px] border border-[#b83a2d]/35 bg-[#fdf0e1] px-2 py-0.5 font-semibold text-[#8f291e]">
                  攻 +{stats.pctBreakdown.costumeAtkPct}%
                </span>
                <span className="rounded-[3px] border border-[#2d6a62]/35 bg-[#e6f0ec] px-2 py-0.5 font-semibold text-[#1e4d47]">
                  血 +{stats.pctBreakdown.costumeHpPct}%
                </span>
                <span className="rounded-[3px] border border-[#336080]/35 bg-[#e3edf5] px-2 py-0.5 font-semibold text-[#1f4561]">
                  防 +{stats.pctBreakdown.costumeDefPct}%
                </span>
                <span className="rounded-[3px] border border-[#a67c33]/40 bg-[#fbf2dd] px-2 py-0.5 font-semibold text-[#6d4e15]">
                  修煉 +{stats.pctBreakdown.costumeQiPct}%
                </span>
                <span className="rounded-[3px] border border-[#6d4587]/35 bg-[#f0e6f5] px-2 py-0.5 font-semibold text-[#4a2662]">
                  暴傷 +{stats.pctBreakdown.costumeCritDmgPct}%
                </span>
              </div>
            </div>

            {/* Elegance Resonance Milestone Strip */}
            <div className="mt-3.5 border-t border-[#a67c33]/25 pt-3">
              <div className="mb-2 flex items-center justify-between text-[11px] text-[#6e5628]">
                <span className="font-semibold">風華值共鳴里程碑（解鎖專屬稱號＋全屬性乘區）</span>
                <span className="tabular-nums">共鳴全屬性 +{stats.pctBreakdown.eleganceAllPct}%</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {ELEGANCE_MILESTONES.map((ms) => {
                  const claimed = (state.eleganceClaimed ?? []).includes(ms.score);
                  const reached = stats.eleganceScore >= ms.score;
                  return (
                    <button
                      key={ms.score}
                      type="button"
                      disabled={claimed || !reached}
                      onClick={() => claimEleganceMilestone(ms.score)}
                      className={`flex flex-col items-start rounded-[4px] border p-2.5 text-left text-[11px] transition-colors ${
                        claimed
                          ? 'border-[#726044]/15 bg-[#ebe4d4] text-[#7b8079]'
                          : reached
                            ? 'border-[#b83a2d] bg-[#fdf0e1] text-[#8f291e] hover:bg-[#f6dec0]'
                            : 'border-[#726044]/20 bg-[#f8f3e6] text-[#5e5a52]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between font-semibold">
                        <span>風華 {ms.score}</span>
                        <span className="text-[10px]">
                          {claimed ? '已領' : reached ? '點擊領取' : '未達'}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[10px] font-semibold text-[#6e4910]">《{ms.titleName}》</div>
                      <div className="mt-0.5 text-[10px] opacity-90">
                        全屬性+{ms.allStatPct}% · 玉+{ms.rewardJade}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Top Split: Live Avatar Preview Stage + Secret Box Gacha */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Live Preview Stage */}
            <section className="scroll-panel flex flex-col justify-between rounded-[6px] p-4 lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-calligraphy text-xl text-[#1f2421]">動態幻化試穿</h3>
                <div className="flex items-center gap-1.5">
                  <div className="flex rounded-[3px] border border-[#726044]/25 bg-[#ebe2cf] p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setPreviewPose('meditate')}
                      className={`rounded-[2px] px-2.5 py-1 font-medium transition-colors ${
                        previewPose === 'meditate' ? 'bg-[#faf5ea] text-[#8f291e] shadow-sm' : 'text-[#525954]'
                      }`}
                    >
                      打坐預覽
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewPose('combat')}
                      className={`rounded-[2px] px-2.5 py-1 font-medium transition-colors ${
                        previewPose === 'combat' ? 'bg-[#faf5ea] text-[#8f291e] shadow-sm' : 'text-[#525954]'
                      }`}
                    >
                      戰鬥預覽
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewFlare((n) => n + 1)}
                    className="rounded-[3px] border border-[#a67c33]/45 bg-[#fbf2dd] px-2.5 py-1 text-[11px] font-medium text-[#6e4910] hover:bg-[#f2e2b4]"
                  >
                    試放神通
                  </button>
                </div>
              </div>

              <div className="relative mt-3 flex h-[230px] items-center justify-center overflow-hidden rounded-[5px] border border-[#726044]/20 bg-gradient-to-b from-[#f8f3e8] to-[#ebe2ce]">
                <CultivatorAvatar
                  pose={previewPose}
                  size="lg"
                  equippedCostumes={state.equippedCostumes}
                  flareSeq={previewFlare}
                />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                {(['robe', 'back', 'aura'] as CostumeSlot[]).map((sl) => {
                  const id = state.equippedCostumes?.[sl] ?? '';
                  const def = id ? COSTUME_BY_ID[id] : undefined;
                  const rMeta = def ? RARITY_META[def.rarity] : RARITY_META.epic;
                  return (
                    <div key={sl} className="rounded-[4px] border border-[#726044]/20 bg-[#faf6ec] px-2 py-1.5">
                      <div className="flex items-center justify-between gap-1 text-[10px] text-[#7b8079]">
                        <span>{COSTUME_SLOT_LABELS[sl].split('／')[0]}</span>
                        {def && (
                          <button
                            type="button"
                            onClick={() => unequipCostume(sl)}
                            className="rounded-[2px] border border-[#726044]/30 px-1 py-0 text-[9px] text-[#6e5628] hover:bg-[#ebe2cf]"
                          >
                            卸下
                          </button>
                        )}
                      </div>
                      <div
                        className="mt-0.5 truncate font-semibold"
                        style={{ color: def ? rMeta.color : '#7b8079' }}
                      >
                        {def?.name ?? (sl === 'robe' ? '基礎打坐' : '未穿戴')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Costume Secret Box Gacha */}
            <section className="scroll-panel-gold flex flex-col justify-between rounded-[6px] p-4 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SealStamp text="秘匣" variant="solid" size="xs" />
                    <h3 className="font-calligraphy text-2xl text-[#5c400e]">霓裳秘匣・限定尋寶</h3>
                  </div>
                  <span className="rounded-[3px] border border-[#a67c33]/40 bg-[#faf0d3] px-2 py-0.5 text-[11px] tabular-nums text-[#6d4e15]">
                    保底剩 {state.costumeGachaPity ?? COSTUME_GACHA_PITY_LIMIT} 抽
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6e5628]">
                  消耗仙玉開啟霓裳秘匣，機率獲得仙品～鴻蒙絕世時裝；重覆華服自動轉化為「霓裳錦緞」用於升星。每 {COSTUME_GACHA_PITY_LIMIT} 抽必得聖品以上稀世霓裳！
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-[4px] border border-[#a67c33]/30 bg-[#faf5e6] p-2.5">
                    <div className="text-[10px] text-[#7b6c52]">現有仙玉</div>
                    <div className="mt-0.5 font-semibold tabular-nums text-[#2d6a62]">
                      {formatNum(state.resources.immortalJade)}
                    </div>
                  </div>
                  <div className="rounded-[4px] border border-[#a67c33]/30 bg-[#faf5e6] p-2.5">
                    <div className="text-[10px] text-[#7b6c52]">現有霓裳錦緞</div>
                    <div className="mt-0.5 font-semibold tabular-nums text-[#8f291e]">
                      {formatNum(state.resources.silkFragments ?? 0)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => pullCostumeBox(1)}
                  className="flex min-h-[46px] flex-col items-center justify-center rounded-[4px] border border-[#a67c33] bg-[#faf0d3] px-3 py-1.5 text-xs font-semibold text-[#6e4910] hover:bg-[#f2e2b4]"
                >
                  <span>開啟 1 匣</span>
                  <span className="text-[10px] font-normal tabular-nums">{COSTUME_GACHA_SINGLE_JADE} 仙玉</span>
                </button>
                <button
                  type="button"
                  onClick={() => pullCostumeBox(10)}
                  className="flex min-h-[46px] flex-col items-center justify-center rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-3 py-1.5 text-xs font-semibold text-[#faf5ea] hover:bg-[#9f2f23]"
                >
                  <span>十連開啟</span>
                  <span className="text-[10px] font-normal tabular-nums opacity-95">
                    {formatNum(COSTUME_GACHA_TEN_JADE)} 仙玉
                  </span>
                </button>
              </div>
            </section>
          </div>

          {/* Slot Filter Strip */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `全部霓裳 (${COSTUMES_DATA.length})` },
                { id: 'robe', label: `${COSTUME_SLOT_LABELS.robe} (8)` },
                { id: 'back', label: `${COSTUME_SLOT_LABELS.back} (8)` },
                { id: 'aura', label: `${COSTUME_SLOT_LABELS.aura} (8)` },
              ] as const
            ).map((f) => {
              const active = costumeSlotFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setCostumeSlotFilter(f.id)}
                  className={`min-h-[36px] rounded-[4px] border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#8f291e] bg-[#b83a2d] text-[#faf5ea]'
                      : 'border-[#726044]/25 bg-[#f7f2e7] text-[#3e4641] hover:bg-[#ebe2cf]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* 24 Costume Cards Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COSTUMES_DATA.filter(
              (c) => costumeSlotFilter === 'all' || c.slot === costumeSlotFilter
            ).map((c) => {
              const ownedEntry = (state.ownedCostumes ?? []).find((o) => o.id === c.id);
              const owned = Boolean(ownedEntry);
              const stars = ownedEntry?.stars ?? 0;
              const isEquipped = state.equippedCostumes?.[c.slot] === c.id;
              const rMeta = RARITY_META[c.rarity];
              const starMult = 1 + stars * 0.35;
              const needSilk = COSTUME_SHARDS_PER_STAR[stars] ?? 240;

              return (
                <div
                  key={c.id}
                  className={`flex flex-col justify-between rounded-[6px] border p-3.5 transition-all ${
                    owned
                      ? `${rMeta.glowClass ?? ''} ${isEquipped ? 'bg-[#fdf5de]' : 'scroll-panel'}`
                      : 'bg-[#ebe4d4]/80 opacity-90'
                  }`}
                  style={{
                    borderColor: isEquipped ? '#a67c33' : owned ? rMeta.border : 'rgba(114,96,68,0.24)',
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <div className="h-16 w-14 shrink-0 overflow-hidden rounded-[4px] border border-[#726044]/25 bg-gradient-to-b from-[#faf6ec] to-[#ebe2ce] p-1">
                          <img
                            src={`/assets/characters/${c.id}.webp`}
                            alt={c.name}
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="rounded-[2px] border px-1.5 py-0.5 text-[10px] font-medium"
                              style={{
                                color: rMeta.color,
                                borderColor: rMeta.border,
                                backgroundColor: rMeta.bg,
                              }}
                            >
                              {rMeta.label}
                            </span>
                            <span className="text-[10px] text-[#7b6c52]">
                              {COSTUME_SLOT_LABELS[c.slot].split('／')[0]}
                            </span>
                          </div>
                          <h4 className="font-calligraphy mt-1 truncate text-xl text-[#1f2421]">{c.name}</h4>
                        </div>
                      </div>
                      <div className="text-right text-[10px]">
                        <div className="font-semibold text-[#8f291e]">
                          風華 +{Math.round(c.elegance * (1 + stars * 0.3))}
                        </div>
                        {owned && (
                          <div className="mt-0.5 flex items-center justify-end gap-0.5 text-[#b8821d]">
                            {Array.from({ length: COSTUME_STAR_MAX }).map((_, idx) => (
                              <Star
                                key={idx}
                                className={`h-3 w-3 ${
                                  idx < stars ? 'fill-[#cfa14b] text-[#a67c33]' : 'text-[#b5ab98]'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#525954]">{c.desc}</p>

                    <div className="mt-2 flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] tabular-nums text-[#2d6a62]">
                      <span>攻+{Math.round(c.passiveBonus.atkPct * starMult)}%</span>
                      <span>血+{Math.round(c.passiveBonus.hpPct * starMult)}%</span>
                      <span>防+{Math.round(c.passiveBonus.defPct * starMult)}%</span>
                      <span>修煉+{Math.round(c.passiveBonus.qiPct * starMult)}%</span>
                      <span className="text-[#6d4587]">
                        暴傷+{Math.round(c.passiveBonus.critDmgPct * starMult)}%
                      </span>
                    </div>

                    <div className="mt-1.5 text-[10px] text-[#7b6c52]">來源：{c.sourceDesc}</div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {owned ? (
                      <>
                        <button
                          type="button"
                          onClick={() => (isEquipped ? unequipCostume(c.slot) : equipCostume(c.id))}
                          className={`flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-[4px] border px-2 text-xs font-medium transition-colors ${
                            isEquipped
                              ? 'border-[#a67c33]/55 bg-[#f1e1b6] text-[#6d4e15] hover:bg-[#e8d298]'
                              : 'border-[#2d6a62] bg-[#2d6a62] text-[#faf5ea] hover:bg-[#22524c]'
                          }`}
                        >
                          {isEquipped ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>穿戴中 · 卸下</span>
                            </>
                          ) : (
                            <span>幻化穿戴</span>
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={stars >= COSTUME_STAR_MAX}
                          onClick={() => starUpCostume(c.id)}
                          className="flex min-h-[36px] items-center justify-center rounded-[4px] border border-[#a67c33]/50 bg-[#fbf2dd] px-2.5 text-[11px] font-medium text-[#6d4e15] hover:bg-[#f2e2b4] disabled:opacity-50"
                        >
                          {stars >= COSTUME_STAR_MAX ? '已滿星' : `升星 (${needSilk}錦緞)`}
                        </button>
                      </>
                    ) : c.sourceType === 'shop' && c.costVouchers ? (
                      <button
                        type="button"
                        onClick={() => buyCostumeDirect(c.id)}
                        className="min-h-[38px] w-full rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-3 text-xs font-medium text-[#faf5ea] hover:bg-[#9f2f23]"
                      >
                        {c.costVouchers} 代金券直購並穿戴
                      </button>
                    ) : c.sourceType === 'gacha' ? (
                      <button
                        type="button"
                        onClick={() => pullCostumeBox(1)}
                        className="min-h-[38px] w-full rounded-[4px] border border-[#a67c33] bg-[#faf0d3] px-3 text-xs font-medium text-[#6d4e15] hover:bg-[#f2e2b4]"
                      >
                        前往秘匣尋寶（{COSTUME_GACHA_SINGLE_JADE} 仙玉）
                      </button>
                    ) : c.honorRule ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (c.honorRule?.targetTab === 'events' && c.honorRule.targetEventTab) {
                            setTab(c.honorRule.targetEventTab);
                          } else if (c.honorRule && onNavigate) {
                            onNavigate(c.honorRule.targetTab, c.honorRule.targetEventTab);
                          }
                        }}
                        className="min-h-[38px] w-full rounded-[4px] border border-[#2d6a62]/55 bg-[#e6f0ec] px-3 text-xs font-medium text-[#1e4d47] hover:bg-[#d6e6df]"
                      >
                        {c.honorRule.targetLabel ?? '前往獲取'}
                      </button>
                    ) : (
                      <div className="flex min-h-[38px] w-full items-center justify-center rounded-[4px] border border-[#726044]/20 bg-[#e2dac8] text-xs text-[#7b8079]">
                        尚未解鎖
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Taixu XianGe Limited Gacha */}
      {tab === 'taixu' && <TaixuGachaPanel />}

      {/* Wanxian Arena (Ladder + 8-Player Elimination Tournament) */}
      {tab === 'arena' && <ArenaPanel />}

      {/* Hongmeng Dao Feast (High-Voucher Transcendent Divine Power Ceremony) */}
      {tab === 'daoFeast' && <DaoFeastPanel onOpenGm={onOpenGm} />}
    </div>
  );
};
