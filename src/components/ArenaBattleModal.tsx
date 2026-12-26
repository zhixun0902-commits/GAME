import React, { useEffect, useRef, useState } from 'react';
import { FastForward, Play, Shield, Swords, Trophy } from 'lucide-react';
import { getPathMetaInfo } from '../data/arena';
import { formatNum } from '../systems/gameLogic';
import { ArenaBattleTranscript, ArenaTurnEvent } from '../types/game';

interface ArenaBattleModalProps {
  transcript: ArenaBattleTranscript;
  modeLabel: string;
  onConfirmResult: (won: boolean) => void;
}

export const ArenaBattleModal: React.FC<ArenaBattleModalProps> = ({
  transcript,
  modeLabel,
  onConfirmResult,
}) => {
  const [visibleCount, setVisibleCount] = useState(0);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [finished, setFinished] = useState(transcript.turns.length === 0);
  const committedRef = useRef(false);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  const playerPath = getPathMetaInfo(transcript.player.path);
  const oppPath = getPathMetaInfo(transcript.opponent.path);

  useEffect(() => {
    setVisibleCount(0);
    setFinished(transcript.turns.length === 0);
    committedRef.current = false;
  }, [transcript]);

  useEffect(() => {
    if (finished) return;
    if (visibleCount >= transcript.turns.length) {
      setFinished(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => {
        const next = Math.min(transcript.turns.length, prev + 1);
        if (next >= transcript.turns.length) {
          setFinished(true);
        }
        return next;
      });
    }, speed === 2 ? 210 : 420);
    return () => window.clearTimeout(timer);
  }, [finished, speed, transcript.turns.length, visibleCount]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [visibleCount]);

  const currentTurns: ArenaTurnEvent[] = transcript.turns.slice(0, visibleCount);
  const lastTurn = currentTurns[currentTurns.length - 1];

  const playerHp = lastTurn ? lastTurn.playerHpAfter : transcript.player.maxHp;
  const playerShield = lastTurn
    ? lastTurn.playerShieldAfter
    : transcript.player.path === 'buddha'
      ? Math.round(transcript.player.maxHp * 0.08)
      : 0;
  const oppHp = lastTurn ? lastTurn.opponentHpAfter : transcript.opponent.maxHp;
  const oppShield = lastTurn
    ? lastTurn.opponentShieldAfter
    : transcript.opponent.path === 'buddha'
      ? Math.round(transcript.opponent.maxHp * 0.08)
      : 0;

  const pHpPct = Math.max(0, Math.min(100, Math.round((playerHp / Math.max(1, transcript.player.maxHp)) * 100)));
  const oHpPct = Math.max(0, Math.min(100, Math.round((oppHp / Math.max(1, transcript.opponent.maxHp)) * 100)));

  const handleSkip = () => {
    setVisibleCount(transcript.turns.length);
    setFinished(true);
  };

  const handleClose = () => {
    if (committedRef.current) return;
    committedRef.current = true;
    onConfirmResult(transcript.winner === 'player');
  };

  const won = transcript.winner === 'player';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="萬仙論道台對決"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181512]/78 p-3 backdrop-blur-xs sm:p-5"
    >
      <div className="scroll-panel relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[8px] border-2 border-[#a67c33]/75">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#726044]/20 bg-[#efe6d2] px-4 py-3">
          <div className="flex items-center gap-2">
            <Swords className="h-4 w-4 text-[#8f291e]" />
            <span className="font-calligraphy text-2xl text-[#1f2421]">{modeLabel}</span>
            <span className="rounded-[3px] border border-[#a67c33]/40 bg-[#faf5e6] px-2 py-0.5 text-[11px] tabular-nums text-[#6d4e15]">
              第 {lastTurn?.turn ?? 0} / {transcript.totalTurns} 回合
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-[4px] border border-[#726044]/35 bg-[#faf6ec] px-2.5 text-xs font-medium text-[#3e4641] hover:bg-[#e7decb]"
            >
              <Play className="h-3 w-3" />
              <span>{speed}x 速</span>
            </button>
            {!finished && (
              <button
                type="button"
                onClick={handleSkip}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-[4px] border border-[#8f291e]/50 bg-[#fdf0e1] px-2.5 text-xs font-medium text-[#8f291e] hover:bg-[#f7dec3]"
              >
                <FastForward className="h-3 w-3" />
                <span>跳過戰局</span>
              </button>
            )}
          </div>
        </div>

        {/* Combatants HUD */}
        <div className="grid grid-cols-1 gap-3 border-b border-[#726044]/20 bg-[#f8f3e6] p-4 sm:grid-cols-2">
          {/* Player Side */}
          <div
            className={`rounded-[6px] border p-3 transition-transform ${
              lastTurn?.actor === 'player'
                ? 'border-[#2d6a62] bg-[#edf6f2] shadow-sm'
                : 'border-[#726044]/20 bg-[#faf6ec]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-sm text-[#1f2421]">{transcript.player.name}</span>
                  <span
                    className="rounded-[2px] border px-1.5 py-0.5 text-[10px] font-medium"
                    style={{
                      color: playerPath.accentColor,
                      borderColor: `${playerPath.accentColor}55`,
                      backgroundColor: `${playerPath.accentColor}14`,
                    }}
                  >
                    {playerPath.name}
                  </span>
                </div>
                <div className="text-[11px] text-[#525954]">
                  {transcript.player.realmName} · 戰力 {formatNum(transcript.player.power)}
                </div>
              </div>
              {playerShield > 0 && (
                <span className="inline-flex items-center gap-0.5 rounded-[3px] border border-[#a67c33]/50 bg-[#fdf4dc] px-1.5 py-0.5 text-[10px] tabular-nums text-[#7a5412]">
                  <Shield className="h-3 w-3" />
                  {formatNum(playerShield)}
                </span>
              )}
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-[2px] bg-[#d8dfd9]">
              <div
                className="h-full bg-gradient-to-r from-[#2d6a62] to-[#4b9a8e] transition-all duration-200"
                style={{ width: `${pHpPct}%` }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[11px] tabular-nums text-[#3e4641]">
              <span>氣血 {formatNum(playerHp)} / {formatNum(transcript.player.maxHp)}</span>
              <span>{pHpPct}%</span>
            </div>
          </div>

          {/* Opponent Side */}
          <div
            className={`rounded-[6px] border p-3 transition-transform ${
              lastTurn?.actor === 'opponent'
                ? 'border-[#b83a2d] bg-[#fdf1e8] shadow-sm'
                : 'border-[#726044]/20 bg-[#faf6ec]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-sm text-[#1f2421]">{transcript.opponent.name}</span>
                  <span
                    className="rounded-[2px] border px-1.5 py-0.5 text-[10px] font-medium"
                    style={{
                      color: oppPath.accentColor,
                      borderColor: `${oppPath.accentColor}55`,
                      backgroundColor: `${oppPath.accentColor}14`,
                    }}
                  >
                    {oppPath.name}
                  </span>
                </div>
                <div className="text-[11px] text-[#525954]">
                  {transcript.opponent.realmName} · 戰力 {formatNum(transcript.opponent.power)}
                </div>
              </div>
              {oppShield > 0 && (
                <span className="inline-flex items-center gap-0.5 rounded-[3px] border border-[#a67c33]/50 bg-[#fdf4dc] px-1.5 py-0.5 text-[10px] tabular-nums text-[#7a5412]">
                  <Shield className="h-3 w-3" />
                  {formatNum(oppShield)}
                </span>
              )}
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-[2px] bg-[#e5d5d1]">
              <div
                className="h-full bg-gradient-to-r from-[#b83a2d] to-[#d9694f] transition-all duration-200"
                style={{ width: `${oHpPct}%` }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[11px] tabular-nums text-[#3e4641]">
              <span>氣血 {formatNum(oppHp)} / {formatNum(transcript.opponent.maxHp)}</span>
              <span>{oHpPct}%</span>
            </div>
          </div>
        </div>

        {/* Highlight Banner */}
        {lastTurn?.highlightTag && (
          <div className="border-b border-[#a67c33]/25 bg-[#fdf5de] px-4 py-1.5 text-center text-xs font-semibold text-[#8f291e]">
            {lastTurn.highlightTag === '金骨反傷'
              ? `護體神通觸發：${lastTurn.highlightTag}！`
              : `【${lastTurn.actorName}】觸發流派絕學：${lastTurn.highlightTag}！`}
          </div>
        )}

        {/* Turn Combat Log */}
        <div className="min-h-[180px] flex-1 space-y-1.5 overflow-y-auto bg-[#f6f0e2] p-4 text-xs">
          {currentTurns.map((t, i) => (
            <div
              key={`${t.turn}_${t.actor}_${i}`}
              className={`rounded-[4px] border px-3 py-1.5 leading-relaxed ${
                t.actor === 'player'
                  ? 'border-[#2d6a62]/25 bg-[#eef5f1] text-[#1e4d47]'
                  : 'border-[#b83a2d]/25 bg-[#fbf1ec] text-[#6d251d]'
              }`}
            >
              <span className="mr-1.5 font-semibold tabular-nums">[R{t.turn}]</span>
              <span>{t.logText}</span>
            </div>
          ))}
          <div ref={logEndRef} />
        </div>

        {/* Result Footer */}
        <div className="border-t border-[#726044]/20 bg-[#efe6d2] px-4 py-3">
          {finished ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Trophy className={`h-5 w-5 ${won ? 'text-[#a67c33]' : 'text-[#7b8079]'}`} />
                <div>
                  <div className={`font-calligraphy text-2xl ${won ? 'text-[#8f291e]' : 'text-[#525954]'}`}>
                    {won ? '論道大捷・傲視同儕' : '惜敗一籌・道心再礪'}
                  </div>
                  <div className="text-[11px] text-[#525954]">
                    歷經 {transcript.totalTurns} 回合交鋒，{won ? '勝勢已定，請收下戰果。' : '還請調整功法與法寶後再圖再起。'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[42px] rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-6 text-xs font-semibold text-[#faf5ea] hover:bg-[#9c2e23]"
              >
                確認戰果
              </button>
            </div>
          ) : (
            <div className="text-center text-xs text-[#6e5628]">
              雙方修士神通交鋒演武中…（可點擊右上角「跳過戰局」立即結算）
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
