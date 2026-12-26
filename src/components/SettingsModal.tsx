import React, { useState } from 'react';
import { Copy, Download, RotateCcw, Save, Smartphone, Upload, Volume2, VolumeX, X, Gift } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  CURRENT_SAVE_VERSION,
  exportSaveBase64,
  exportSaveJson,
  importSaveBase64,
  importSaveJson,
} from '../systems/storage';
import { SealStamp } from './SealStamp';

interface SettingsModalProps {
  onClose: () => void;
  focusRedeem?: boolean;
  onUnlockSandbox?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  onClose,
  focusRedeem,
  onUnlockSandbox,
}) => {
  const { state, redeemCode, manualSave, replaceState, resetSave, toggleMute, showToast } = useGame();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const [codeInput, setCodeInput] = useState('');
  const [emptySubmitCount, setEmptySubmitCount] = useState(0);
  const [codeFeedback, setCodeFeedback] = useState<string | null>(null);
  const [jsonBuffer, setJsonBuffer] = useState('');
  const [backupFeedback, setBackupFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const handleRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) {
      const next = emptySubmitCount + 1;
      if (next >= 5 && onUnlockSandbox) {
        setEmptySubmitCount(0);
        setCodeFeedback(null);
        onClose();
        onUnlockSandbox();
        return;
      }
      setEmptySubmitCount(next);
      const res = redeemCode(codeInput);
      setCodeFeedback(res.message);
      return;
    }
    setEmptySubmitCount(0);
    const res = redeemCode(codeInput);
    setCodeFeedback(res.message);
    if (res.ok) setCodeInput('');
  };

  const handleDownloadBackup = () => {
    const data = exportSaveJson(state);
    setJsonBuffer(data);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fanchen-wendao-v3-save.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupFeedback({ ok: true, text: '已匯出 JSON 備份檔並填入下方文字框。' });
    showToast('已匯出 JSON 備份檔');
  };

  const handleExportBase64 = () => {
    try {
      const code = exportSaveBase64(state);
      setJsonBuffer(code);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(code).then(
          () => {
            setBackupFeedback({ ok: true, text: '已產生 Base64 存檔字串並複製到剪貼簿。' });
            showToast('已複製 Base64 存檔字串');
          },
          () => {
            setBackupFeedback({ ok: true, text: '已產生 Base64 存檔字串（請手動全選複製）。' });
            showToast('已產生 Base64 存檔字串');
          }
        );
      } else {
        setBackupFeedback({ ok: true, text: '已產生 Base64 存檔字串（請手動全選複製）。' });
        showToast('已產生 Base64 存檔字串');
      }
    } catch {
      setBackupFeedback({ ok: false, text: '產生存檔字串失敗，請稍後再試。' });
    }
  };

  const handleImportBuffer = () => {
    const trimmed = jsonBuffer.trim();
    if (!trimmed) {
      setBackupFeedback({ ok: false, text: '請先貼上 Base64 存檔字串或 JSON 備份內容。' });
      return;
    }
    const res = trimmed.startsWith('{') ? importSaveJson(trimmed) : importSaveBase64(trimmed);
    if (res.ok) {
      setBackupFeedback({ ok: true, text: '驗證成功，已安全還原存檔。' });
      replaceState(res.state);
      onClose();
    } else {
      setBackupFeedback({ ok: false, text: res.error });
      showToast(res.error);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="禮包兌換與存檔設定"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2421]/60 p-3 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-[8px] border border-[#726044]/35 bg-[#f7f2e7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#726044]/20 bg-[#efe6d4] px-4 py-3">
          <div className="flex items-center gap-2">
            <SealStamp text={focusRedeem ? '禮包' : '設定'} size="xs" />
            <h2 className="font-calligraphy text-2xl text-[#1f2421]">
              {focusRedeem ? '禮包兌換' : '玉簡設定與禮包'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉設定"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#525954] hover:bg-[#1f2421]/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
          {/* Redeem code */}
          <form onSubmit={handleRedeem} className="scroll-panel-gold space-y-2.5 rounded-[6px] p-3.5">
            <div className="flex items-center gap-1.5 font-semibold text-[#5c400e]">
              <Gift className="h-4 w-4 text-[#b83a2d]" />
              <span>輸入兌換碼領取豪禮</span>
            </div>
            <div className="flex gap-2">
              <input
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="例如 FANCHEN666 或 TIANDAO888"
                autoFocus={focusRedeem}
                className="min-w-0 flex-1 rounded-[4px] border border-[#a67c33]/40 bg-white px-3 py-2 text-xs text-[#1f2421]"
              />
              <button
                type="submit"
                className="min-h-[38px] shrink-0 rounded-[4px] bg-[#b83a2d] px-4 font-medium text-[#faf5ea]"
              >
                兌換
              </button>
            </div>
            <div className="text-[11px] text-[#725b31]">
              預設禮包碼：<span className="font-mono font-semibold">FANCHEN666</span>、
              <span className="font-mono font-semibold">TIANDAO888</span>
            </div>
            {codeFeedback && (
              <div className="text-[11px] font-medium text-[#8f291e]">{codeFeedback}</div>
            )}
          </form>

          {/* Audio & PWA Install */}
          <div className="scroll-panel space-y-2.5 rounded-[6px] p-3.5">
            <button
              type="button"
              onClick={toggleMute}
              className="flex min-h-[40px] w-full items-center justify-between rounded-[4px] border border-[#726044]/25 bg-[#faf6ec] px-3 text-[#1f2421]"
            >
              <span>古風音效</span>
              <span className="flex items-center gap-1 text-[#2d6a62]">
                {state.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {state.muted ? '已靜音' : '開啟中'}
              </span>
            </button>

            {!isInstalled && (isInstallable || isIOS) && (
              <button
                type="button"
                onClick={() => {
                  if (isInstallable) install();
                  else setShowIOSGuide((v) => !v);
                }}
                className="flex min-h-[40px] w-full items-center justify-between rounded-[4px] border border-[#2d6a62]/40 bg-[#e6f0ec] px-3 text-[#1e4d47]"
              >
                <span className="flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4" />
                  <span>加入主畫面（離線暢玩）</span>
                </span>
                <span className="text-[11px]">{isInstallable ? '立即安裝' : '教學'}</span>
              </button>
            )}
            {showIOSGuide && (
              <div className="rounded-[4px] border border-[#2d6a62]/25 bg-[#f1f6f3] p-2.5 text-[11px] leading-relaxed text-[#2e4842]">
                iPhone Safari：點擊底部「分享」圖示 → 選擇「加入主畫面」→ 右上角「新增」，即可全螢幕直向單手修煉。
              </div>
            )}
          </div>

          {/* IndexedDB Save Management */}
          <div className="scroll-panel space-y-2.5 rounded-[6px] p-3.5">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-[#1f2421]">本地玉簡存檔（IndexedDB）</div>
              <span className="rounded-[2px] border border-[#726044]/25 bg-[#f2e9d8] px-1.5 py-0.5 font-mono text-[10px] text-[#5c4e38]">
                v{state.saveVersion ?? CURRENT_SAVE_VERSION}
              </span>
            </div>
            <div className="text-[11px] tabular-nums text-[#525954]">
              上次保存：{new Date(state.lastSavedAt).toLocaleString('zh-Hant')} · 離線依此時間結算收益
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => manualSave()}
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-[4px] border border-[#2d6a62]/45 bg-[#e6f0ec] text-[#1e4d47]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>手動存檔</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-[4px] border border-[#a67c33]/45 bg-[#fbf2dd] text-[#785314]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>匯出 JSON</span>
              </button>
              <button
                type="button"
                onClick={() => resetSave()}
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-[4px] border border-[#b83a2d]/40 bg-[#f9e7e4] text-[#8f291e]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>重置存檔</span>
              </button>
            </div>
            <textarea
              value={jsonBuffer}
              onChange={(e) => {
                setJsonBuffer(e.target.value);
                if (backupFeedback) setBackupFeedback(null);
              }}
              placeholder="在此貼上 Base64 存檔字串或 JSON 備份後點擊匯入..."
              rows={3}
              className="w-full rounded-[3px] border border-[#726044]/25 bg-white p-2 font-mono text-[10px]"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExportBase64}
                className="flex min-h-[36px] items-center justify-center gap-1 rounded-[4px] border border-[#a67c33]/45 bg-[#fbf2dd] text-[#785314] hover:bg-[#f5e6c3]"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>匯出存檔字串</span>
              </button>
              <button
                type="button"
                onClick={handleImportBuffer}
                className="flex min-h-[36px] items-center justify-center gap-1 rounded-[4px] border border-[#726044]/35 bg-[#ebe2cf] text-[#2f3531] hover:bg-[#e1d4bc]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>匯入存檔字串</span>
              </button>
            </div>
            {backupFeedback && (
              <div
                role="status"
                className={`rounded-[3px] border px-2.5 py-1.5 text-[11px] ${
                  backupFeedback.ok
                    ? 'border-[#2d6a62]/30 bg-[#e6f0ec] text-[#1e4d47]'
                    : 'border-[#b83a2d]/35 bg-[#f9e7e4] text-[#8f291e]'
                }`}
              >
                {backupFeedback.text}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
