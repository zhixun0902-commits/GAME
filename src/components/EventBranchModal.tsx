import React, { useState } from 'react';
import { Compass, X } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import { WorldEventDef } from '../types/game';
import { SealStamp } from './SealStamp';

interface EventBranchModalProps {
  event: WorldEventDef;
  onClose: () => void;
}

export const EventBranchModal: React.FC<EventBranchModalProps> = ({ event, onClose }) => {
  const { applyEventChoice } = useGame();
  const [outcome, setOutcome] = useState<string | null>(null);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2421]/60 p-4 backdrop-blur-sm"
    >
      <div className="animate-sheet-up relative w-full max-w-md rounded-[8px] border border-[#726044]/35 bg-[#f7f2e7] p-5 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉奇遇"
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#525954] hover:bg-[#1f2421]/10"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <SealStamp
            text={event.type === 'merchant' ? '商賈' : event.type === 'chest' ? '寶箱' : '奇遇'}
            variant="jade"
            size="xs"
          />
          <h3 className="font-calligraphy text-2xl text-[#1f2421]">{event.title}</h3>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#3e4641]">{event.narrative}</p>

        {!outcome ? (
          <div className="mt-4 space-y-2.5">
            {event.choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  const res = applyEventChoice(ch);
                  setOutcome(res.text);
                }}
                className="flex w-full items-center justify-between gap-2 rounded-[5px] border border-[#726044]/30 bg-[#faf6ec] px-3.5 py-3 text-left transition-colors hover:border-[#2d6a62] hover:bg-[#e9f2ee]"
              >
                <div>
                  <div className="text-sm font-semibold text-[#1f2421]">{ch.label}</div>
                  <div className="text-xs text-[#525954]">{ch.desc}</div>
                </div>
                <Compass className="h-4 w-4 shrink-0 text-[#2d6a62]" />
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="rounded-[4px] border border-[#a67c33]/35 bg-[#fbf2dd] p-3 text-sm text-[#4e3d1d]">
              {outcome}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] w-full rounded-[4px] border border-[#8f291e] bg-[#b83a2d] text-sm font-medium text-[#faf5ea]"
            >
              繼續歷練
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
