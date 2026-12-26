import React, { useState } from 'react';
import { Check, Compass, X } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import { CULTIVATION_PATHS, getRealmDisplayName, PATH_BY_ID } from '../data/paths';
import { CultivationPathId } from '../types/game';
import { SealStamp } from './SealStamp';

export const PathChoiceModal: React.FC = () => {
  const { state, showPathChoice, closePathChoice, chooseCultivationPath } = useGame();
  const [selectedId, setSelectedId] = useState<CultivationPathId>(state.cultivationPath ?? 'sword');

  if (!showPathChoice) return null;

  const isBackfill = state.realmIndex >= 12;
  const selectedDef = PATH_BY_ID[selectedId] ?? CULTIVATION_PATHS[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="大道抉擇"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2421]/68 p-3 backdrop-blur-sm"
      onClick={closePathChoice}
    >
      <div
        className="animate-sheet-up flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[8px] border border-[#a67c33]/45 bg-[#f7f2e7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Xuan-paper Calligraphic Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#726044]/20 bg-gradient-to-r from-[#efe6d4] via-[#f6eedb] to-[#efe6d4] px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-3">
            <SealStamp text="大道" variant="gold" size="sm" />
            <div>
              <h2 className="font-calligraphy text-2xl tracking-wide text-[#1f2421] sm:text-3xl">
                大道抉擇・擇道凝丹
              </h2>
              <p className="mt-0.5 text-xs text-[#525954]">
                {isBackfill
                  ? '補選修仙流派，選定後立即套用專屬境界稱謂與屬性加成'
                  : '築基已臻圓滿，今擇一無上大道凝丹破境，日後境界稱謂與戰鬥神通隨道而變'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closePathChoice}
            aria-label="關閉大道抉擇"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#525954] hover:bg-[#1f2421]/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable 5-Path Selection Grid */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {CULTIVATION_PATHS.map((p) => {
              const active = selectedId === p.id;
              const previewJindan = getRealmDisplayName('金丹', '金丹', p.id);
              const previewImmortal = getRealmDisplayName('真仙', '真仙', p.id);
              const previewEternal = getRealmDisplayName('大道永恆', '大道永恆', p.id);

              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  aria-pressed={active}
                  className={`group flex flex-col justify-between rounded-[6px] border p-3.5 text-left transition-all ${
                    active ? 'shadow-md' : 'bg-[#fbf8f1] hover:bg-[#f4eddc]'
                  }`}
                  style={{
                    borderColor: active ? p.accentColor : 'rgba(114, 96, 68, 0.24)',
                    backgroundColor: active ? p.bgTint : undefined,
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="font-calligraphy flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border text-xl"
                          style={{
                            borderColor: p.borderTint,
                            color: p.accentColor,
                            backgroundColor: '#faf6eb',
                          }}
                        >
                          {p.sealText}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-calligraphy text-xl text-[#1f2421]">{p.name}</span>
                            <span className="text-xs font-medium" style={{ color: p.accentColor }}>
                              · {p.title}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#525954]">{p.tagline}</div>
                        </div>
                      </div>
                      {active && (
                        <span
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#faf5ea]"
                          style={{ backgroundColor: p.accentColor }}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#3e4641]">{p.description}</p>
                  </div>

                  <div className="mt-2.5 space-y-1 border-t border-[#726044]/15 pt-2 text-[11px]">
                    <div className="font-medium" style={{ color: p.accentColor }}>
                      {p.perkSummary}
                    </div>
                    <div className="text-[#6c5f48]">
                      境界稱謂：{previewJindan} → {previewImmortal} → {previewEternal}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#726044]/20 bg-[#efe6d4]/75 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-1.5 text-xs text-[#525954]">
            <Compass className="h-3.5 w-3.5 text-[#8f6514]" />
            <span>
              已選流派：<strong style={{ color: selectedDef.accentColor }}>{selectedDef.name}（{selectedDef.title}）</strong>
            </span>
          </div>
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <button
              type="button"
              onClick={closePathChoice}
              className="min-h-[42px] rounded-[4px] border border-[#726044]/30 bg-[#f7f2e7] px-4 text-xs font-medium text-[#525954] hover:bg-[#ebe2cf]"
            >
              稍後再議
            </button>
            <button
              type="button"
              onClick={() => chooseCultivationPath(selectedId)}
              className="min-h-[42px] flex-1 rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-5 text-sm font-medium text-[#faf5ea] shadow-sm transition-colors hover:bg-[#9e2f23] sm:flex-initial"
            >
              {isBackfill
                ? `歸入【${selectedDef.name}】大道`
                : `選定【${selectedDef.name}】・破境凝丹`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
