import React from 'react';
import { Backpack, Compass, Flame, Gem, Heart, Home, Sparkles, Trophy } from 'lucide-react';
import { TabId } from '../types/game';

export type MainNavId = TabId;

interface BottomNavProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  hasBreakthroughNotice?: boolean;
  hasEventNotice?: boolean;
}

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'cultivate', label: '修煉', icon: Flame },
  { id: 'explore', label: '歷練', icon: Compass },
  { id: 'cave', label: '洞府', icon: Home },
  { id: 'treasures', label: '古寶', icon: Gem },
  { id: 'xianyuan', label: '仙緣', icon: Heart },
  { id: 'ranking', label: '仙榜', icon: Trophy },
  { id: 'events', label: '盛典', icon: Sparkles },
  { id: 'bag', label: '行囊', icon: Backpack },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelect,
  hasBreakthroughNotice,
  hasEventNotice,
}) => {
  return (
    <nav
      aria-label="主導航"
      className="safe-bottom fixed bottom-0 left-0 right-0 z-30 border-t border-[#726044]/25 bg-[#f5efe2]/95 backdrop-blur-md"
    >
      <div className="mx-auto grid h-16 max-w-2xl grid-cols-8 items-center px-0.5 sm:px-3">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          const showDot =
            (id === 'cultivate' && hasBreakthroughNotice) ||
            (id === 'events' && hasEventNotice);
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex h-full min-h-[48px] flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-[#b83a2d]' : 'text-[#525954] hover:text-[#1f2421]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-[2px] w-9 bg-[#b83a2d]"
                />
              )}
              <span className="relative">
                <Icon className="h-[20px] w-[20px]" />
                {showDot && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full bg-[#b83a2d] ring-2 ring-[#f5efe2]"
                  />
                )}
              </span>
              <span
                className={`font-calligraphy text-[11px] sm:text-[13px] tracking-wide whitespace-nowrap ${
                  active ? 'text-[#b83a2d]' : ''
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export type { TabId };
