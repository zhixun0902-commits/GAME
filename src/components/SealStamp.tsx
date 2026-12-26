import React from 'react';

interface SealStampProps {
  text: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: 'solid' | 'outline' | 'gold' | 'jade';
  vertical?: boolean;
  className?: string;
}

export const SealStamp: React.FC<SealStampProps> = ({
  text,
  size = 'sm',
  variant = 'solid',
  vertical = false,
  className = '',
}) => {
  const sizeCls =
    size === 'xs'
      ? 'text-[10px] px-1 py-0.5 leading-none'
      : size === 'sm'
        ? 'text-xs px-1.5 py-0.5 leading-tight'
        : size === 'md'
          ? 'text-sm px-2 py-1 leading-tight'
          : 'text-base px-2.5 py-1.5 leading-tight';

  const variantCls =
    variant === 'solid'
      ? 'bg-[#b83a2d] text-[#faf5ea] border border-[#8f291e] shadow-sm'
      : variant === 'outline'
        ? 'bg-[#b83a2d]/8 text-[#b83a2d] border border-[#b83a2d]/65'
        : variant === 'gold'
          ? 'bg-[#a67c33]/14 text-[#845f1c] border border-[#a67c33]/55'
          : 'bg-[#2d6a62]/12 text-[#1e4d47] border border-[#2d6a62]/45';

  return (
    <span
      className={`font-calligraphy inline-flex items-center justify-center rounded-[3px] tracking-widest select-none ${
        vertical ? 'writing-vertical py-1.5 px-1' : 'whitespace-nowrap'
      } ${sizeCls} ${variantCls} ${className}`}
    >
      {text}
    </span>
  );
};
