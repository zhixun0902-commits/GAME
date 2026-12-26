import React from 'react';
import { Gem, Plus, Save, Settings, Sparkles } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import { getRealmDisplayName, SECONDARY_PATH_UNLOCK_REALM_INDEX } from '../data/paths';
import { formatSubLayerLabel, REALM_STAGES } from '../data/realms';
import { formatNum } from '../systems/gameLogic';
import { IS_SANDBOX_MODE } from '../data/gameConfig';
import { SealStamp } from './SealStamp';
import { TitleBadge } from './TitleBadge';

interface TopBarProps {
  onOpenGm: () => void;
  onOpenSettings: () => void;
  showGmEntry?: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  onOpenGm,
  onOpenSettings,
  showGmEntry = IS_SANDBOX_MODE,
}) => {
  const { state, stats, manualSave } = useGame();
  const stage = REALM_STAGES[state.realmIndex];
  const isSecondaryCultivating =
    state.activeCultivationTrack === 'secondary' &&
    state.realmIndex >= SECONDARY_PATH_UNLOCK_REALM_INDEX &&
    Boolean(state.cultivationPath) &&
    Boolean(state.secondaryPath) &&
    state.secondaryPath !== state.cultivationPath;
  const subLayerLabel = formatSubLayerLabel(state.realmSubLayer ?? 0);

  return (
    <header
      className="safe-top sticky top-0 z-30 border-b border-[#726044]/20 bg-[#f5efe2]/92 backdrop-blur-md"
      style={{ paddingTop: 'max(env(safe-area-inset-top), 8px)' }}
    >
      <div className="mx-auto flex min-h-[52px] max-w-6xl items-center justify-between gap-2 px-3 pb-1 sm:px-5">
        {/* Left: Compact brand & realm */}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <SealStamp text="問道" size="xs" vertical={false} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-sm font-semibold leading-tight text-[#1f2421]">
              <span className="truncate">{state.name}</span>
              <span aria-hidden="true" className="shrink-0 text-[#7b8079]">·</span>
              <span className="font-calligraphy shrink-0 text-[15px] font-normal text-[#2d6a62]">
                {getRealmDisplayName(stage.majorName, stage.fullName, state.cultivationPath)}
              </span>
              <span className="shrink-0 rounded-[2px] border border-[#2d6a62]/25 bg-[#e9f2ee] px-1 py-0 text-[10px] font-medium text-[#1e4d47]">
                {subLayerLabel}
              </span>
              {isSecondaryCultivating && (
                <span
                  title="目前正在修煉輔修道脈（於修煉頁按 Q 切回主修）"
                  className="shrink-0 rounded-[2px] border border-[#a67c33]/55 bg-[#fbf0d4] px-1 py-0 text-[10px] font-semibold text-[#785314]"
                >
                  輔
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] leading-tight tabular-nums text-[#525954]">
              <span className="whitespace-nowrap">戰力 {formatNum(stats.combatPower)}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap text-[#8f6514]">VIP{stats.vipLevel}</span>
              <span aria-hidden="true" className="sm:hidden">·</span>
              <span className="whitespace-nowrap text-[#3e4641] sm:hidden">
                石 {formatNum(state.resources.spiritStones)}
              </span>
              {state.activeTitle && (
                <span className="hidden sm:inline-flex">
                  <TitleBadge title={state.activeTitle} size="xs" />
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Resources + (sandbox-only 天道 GM seal) + Save/Settings */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {/* Desktop full resources */}
          <div className="hidden items-center gap-3 text-xs tabular-nums text-[#343a36] sm:flex">
            <span className="flex items-center gap-1 whitespace-nowrap">
              <Sparkles className="h-3.5 w-3.5 text-[#525954]" />
              <span>{formatNum(state.resources.spiritStones)}</span>
            </span>
            <span className="flex items-center gap-1 whitespace-nowrap">
              <Gem className="h-3.5 w-3.5 text-[#2d6a62]" />
              <span>{formatNum(state.resources.immortalJade)}</span>
            </span>
          </div>

          {/* Sandbox-only GM voucher button */}
          {showGmEntry && (
            <button
              type="button"
              onClick={onOpenGm}
              aria-label="開啟天道 GM 後台發放代金券"
              className="flex min-h-[38px] items-center gap-1.5 rounded-[4px] border border-[#b83a2d]/35 bg-[#fbf3e6] px-2 py-1 text-xs font-medium tabular-nums text-[#8f291e] transition-colors hover:bg-[#f6e4d2] active:scale-[0.98]"
            >
              <span className="text-[11px] text-[#7b5d34]">券</span>
              <span className="font-semibold">{formatNum(state.resources.vouchers)}</span>
              <span className="inline-flex h-5 items-center gap-0.5 rounded-[2px] bg-[#b83a2d] px-1 text-[10px] font-normal text-[#faf5ea]">
                <Plus className="h-3 w-3" />
                <span className="font-calligraphy hidden sm:inline">天道</span>
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => manualSave()}
            aria-label="手動存檔"
            className="hidden h-9 w-9 items-center justify-center rounded-[4px] border border-[#726044]/20 text-[#3e4641] transition-colors hover:bg-[#e7decb] sm:inline-flex"
          >
            <Save className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="開啟禮包兌換與存檔設定"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#726044]/20 text-[#3e4641] transition-colors hover:bg-[#e7decb]"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
