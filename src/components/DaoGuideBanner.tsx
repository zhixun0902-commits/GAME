import React from 'react';
import { ChevronRight, ScrollText } from 'lucide-react';
import { TabId, TitleEventSubTab } from '../types/game';
import { REALM_STAGES, MAX_REALM_INDEX } from '../data/realms';
import { getTodayKey, getBuildingUpgradeCost } from '../systems/gameLogic';
import { useGame } from '../hooks/useGameStore';

interface DaoGuideBannerProps {
  onNavigate: (tab: TabId, eventTab?: TitleEventSubTab) => void;
}

/**
 * 輕量單行「仙途手札」：只顯示當下最優先的一步，點擊即可跳轉對應頁面。
 */
export const DaoGuideBanner: React.FC<DaoGuideBannerProps> = ({ onNavigate }) => {
  const { state } = useGame();
  const stage = REALM_STAGES[Math.min(state.realmIndex, MAX_REALM_INDEX)];
  const isMaxRealm = state.realmIndex >= MAX_REALM_INDEX;
  const isMajorBottleneck = !isMaxRealm && stage.minorIndex === 3;
  const canBreak = !isMaxRealm && state.exp >= stage.expRequired;
  const canSignIn = state.lastSignInDate !== getTodayKey();
  const hasFreeActivity = state.customActivities.some(
    (a) => a.published && (a.costVouchers ?? 0) === 0 && !state.claimedCustomActivities[a.id]
  );
  const spiritArrayLv = state.buildings.spiritArray ?? 1;
  const arrayUpgradeCost = getBuildingUpgradeCost('spiritArray', spiritArrayLv);
  const canUpgradeArray = state.resources.spiritStones >= arrayUpgradeCost;

  let text = '靜心吐納或外出歷練，穩步積累修為';
  let actionLabel = '歷練';
  let targetTab: TabId = 'explore';
  let targetEventTab: TitleEventSubTab | undefined;

  if (canBreak && isMajorBottleneck) {
    text = `修為已圓滿，可引雷突破【${REALM_STAGES[state.realmIndex + 1]?.majorName ?? '下一境'}】`;
    actionLabel = '渡劫';
    targetTab = 'cultivate';
  } else if (canBreak) {
    text = '小境界修為已滿，點擊即可秒升';
    actionLabel = '破境';
    targetTab = 'cultivate';
  } else if (state.realmIndex >= 11 && !state.cultivationPath) {
    text = '築基前夕，請擇定五大本命流派道途';
    actionLabel = '擇道';
    targetTab = 'cultivate';
  } else if (canSignIn) {
    text = '今日免費仙道簽到尚未領取';
    actionLabel = '領取';
    targetTab = 'cultivate';
  } else if (hasFreeActivity) {
    text = '盛典有免費限時福利可領取';
    actionLabel = '前往';
    targetTab = 'events';
  } else if (canUpgradeArray) {
    text = `靈石充裕，可升級洞府「聚靈陣」提升修煉速度`;
    actionLabel = '洞府';
    targetTab = 'cave';
  }

  return (
    <div className="mx-auto max-w-6xl px-3 pt-2 sm:px-5">
      <button
        type="button"
        onClick={() => onNavigate(targetTab, targetEventTab)}
        className="flex min-h-[34px] w-full items-center justify-between gap-2 rounded-[4px] border border-[#a67c33]/30 bg-[#f7f0df]/90 px-2.5 py-1 text-left text-[11px] text-[#4e3f27] transition-colors hover:bg-[#f2e6cc]"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <ScrollText className="h-3.5 w-3.5 shrink-0 text-[#8f6514]" />
          <span className="shrink-0 font-semibold text-[#6e4e13]">仙途手札</span>
          <span className="text-[#a67c33]/60">｜</span>
          <span className="truncate">{text}</span>
        </span>
        <span className="flex shrink-0 items-center gap-0.5 font-medium text-[#8f291e]">
          {actionLabel}
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </button>
    </div>
  );
};
