import React from 'react';
import { resolveTitleDef } from '../data/titles';
import { Rarity } from '../types/game';

interface TitleBadgeProps {
  title: string;
  size?: 'xs' | 'sm' | 'md';
  rarityOverride?: Rarity;
  className?: string;
}

const RARITY_BADGE_CLASSES: Record<Rarity, string> = {
  common: 'border-[#7b8079]/55 bg-[#ede8dd] text-[#3e4641]',
  uncommon: 'border-[#2d6a62]/55 bg-[#e2efe9] text-[#1a4a43]',
  rare: 'border-[#336080]/60 bg-[#e2edf4] text-[#1e435d]',
  epic: 'border-[#6d4587]/60 bg-[#ede4f4] text-[#45245c]',
  legendary: 'border-[#b57c1c]/75 bg-gradient-to-r from-[#fbf0d2] via-[#f4e0a8] to-[#fbf0d2] text-[#6e4606]',
  immortal: 'border-[#c48120]/85 bg-gradient-to-r from-[#fcede0] via-[#fae0ad] to-[#fcede0] text-[#8c3b0e] shadow-[0_1px_6px_rgba(196,129,32,0.28)]',
  mythic: 'border-[#8f291e]/85 bg-gradient-to-r from-[#b83a2d] via-[#9e2b1f] to-[#b83a2d] text-[#faf4e4] shadow-[0_1px_8px_rgba(184,58,45,0.3)]',
  saint: 'title-tier-saint border-[#d98a4a] bg-gradient-to-r from-[#a62d1f] via-[#c74f24] to-[#9c281c] text-[#fff1c9]',
  chaos: 'title-tier-chaos border-[#b98ee0] text-[#f9e7b6]',
  primordial: 'title-tier-primordial border-[#d9ab44] text-[#fae3a0]',
};

const SIZE_CLASSES = {
  xs: 'px-1.5 py-[1px] text-[10px] tracking-wide',
  sm: 'px-2.5 py-0.5 text-xs tracking-wider',
  md: 'px-3.5 py-1 text-sm tracking-[0.14em]',
};

export const TitleBadge: React.FC<TitleBadgeProps> = ({
  title,
  size = 'xs',
  rarityOverride,
  className = '',
}) => {
  const def = resolveTitleDef(title);
  const rarity: Rarity = rarityOverride ?? def?.rarity ?? 'legendary';

  return (
    <span
      className={`font-calligraphy inline-flex shrink-0 items-center whitespace-nowrap rounded-[3px] border leading-tight ${RARITY_BADGE_CLASSES[rarity]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {title}
    </span>
  );
};
