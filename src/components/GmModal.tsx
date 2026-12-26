import React, { useState } from 'react';
import { Copy, Plus, ScrollText, ShieldCheck, Trash2, X } from 'lucide-react';
import { useGame } from '../hooks/useGameStore';
import { CULTIVATION_PATHS } from '../data/paths';
import { REALM_STAGES } from '../data/realms';
import { formatNum } from '../systems/gameLogic';
import { exportSaveJson, importSaveJson } from '../systems/storage';
import { CultivationPathId } from '../types/game';
import { SealStamp } from './SealStamp';

type GmTab = 'grant' | 'codes' | 'events' | 'character' | 'logs';

interface GmModalProps {
  onClose: () => void;
}

export const GmModal: React.FC<GmModalProps> = ({ onClose }) => {
  const {
    state,
    unlockGm,
    gmGrantVouchers,
    gmQuickGrant,
    gmCreateRedeemCode,
    gmDeleteRedeemCode,
    gmSaveCustomActivity,
    gmDeleteCustomActivity,
    gmUpdateCharacter,
    gmUnlockAll,
    gmResetPurchaseLimits,
    gmGrantAllPills,
    gmResetPillCap,
    gmUnlockAllTreasures,
    gmUnlockAllTitles,
    gmUnlockAllCostumes,
    gmGrantSilkFragments,
    gmMaxXianYuan,
    replaceState,
    resetSave,
    showToast,
  } = useGame();

  const [tab, setTab] = useState<GmTab>('grant');

  // Redeem code generator form
  const [newCode, setNewCode] = useState('VIP9999');
  const [newCodeTitle, setNewCodeTitle] = useState('天道至尊禮');
  const [newCodeVouchers, setNewCodeVouchers] = useState(6480);
  const [newCodeJade, setNewCodeJade] = useState(6480);
  const [newCodeTickets, setNewCodeTickets] = useState(50);

  // Activity editor form
  const [editingActId, setEditingActId] = useState<string | null>(null);
  const [actTitle, setActTitle] = useState('金雲仙宴・限時豪禮');
  const [actSubtitle, setActSubtitle] = useState('GM 實時發布盛典');
  const [actDesc, setActDesc] = useState('普天同慶！領取專屬代金券、仙玉與破境丹禮包。');
  const [actTag, setActTag] = useState('限時盛典');
  const [actEndLabel, setActEndLabel] = useState('限時 7 日');
  const [actRewardVouchers, setActRewardVouchers] = useState(328);
  const [actRewardJade, setActRewardJade] = useState(1888);
  const [actRewardStones, setActRewardStones] = useState(20000);
  const [actRewardPills, setActRewardPills] = useState(8);
  const [actCostVouchers, setActCostVouchers] = useState(0);

  // Character editor
  const [charName, setCharName] = useState(state.name);
  const [charRealm, setCharRealm] = useState(state.realmIndex);
  const [charPath, setCharPath] = useState<string>(state.cultivationPath ?? '');
  const [charQiMult, setCharQiMult] = useState(state.statBonus.qiMult);
  const [charAtkBonus, setCharAtkBonus] = useState(state.statBonus.atk);
  const [saveJsonText, setSaveJsonText] = useState('');

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text).then(
      () => showToast(`已複製兌換碼：${text}`),
      () => showToast(`兌換碼：${text}`)
    );
  };

  const handlePublishActivity = () => {
    const title = actTitle.trim();
    if (!title) {
      showToast('請輸入活動標題');
      return;
    }
    gmSaveCustomActivity({
      id: editingActId ?? `act_gm_${Date.now()}`,
      title,
      subtitle: actSubtitle.trim() || '限時福利',
      description: actDesc.trim() || '天道特賞活動。',
      tag: actTag.trim() || '盛典',
      endTimeLabel: actEndLabel.trim() || '常駐',
      rewardVouchers: Number(actRewardVouchers) || 0,
      rewardJade: Number(actRewardJade) || 0,
      rewardStones: Number(actRewardStones) || 0,
      rewardPills: Number(actRewardPills) || 0,
      costVouchers: Number(actCostVouchers) || 0,
      published: true,
    });
    setEditingActId(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="天道 GM 後台"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2421]/68 p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[8px] border border-[#b83a2d]/45 bg-[#f7f2e7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#726044]/20 bg-[#efe4d0] px-4 py-3">
          <div className="flex items-center gap-2">
            <SealStamp text="天道" size="sm" />
            <div>
              <h2 className="font-calligraphy text-2xl leading-none text-[#8f291e]">天道後台</h2>
              <p className="mt-0.5 text-[11px] text-[#5c5040]">
                代金券餘額：{formatNum(state.resources.vouchers)} · 單機測試控制台
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉天道 GM 後台"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#525954] hover:bg-[#1f2421]/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* One-Click Unlock Screen */}
        {!state.gmUnlocked ? (
          <div className="flex flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <ShieldCheck className="h-12 w-12 text-[#b83a2d]" />
            <div>
              <h3 className="font-calligraphy text-3xl text-[#1f2421]">天道法壇已開啟</h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#525954]">
                免密一鍵進入即可發放無限代金券、神品法寶、建立兌換碼並即時編輯發布盛典活動。
              </p>
            </div>
            <button
              type="button"
              onClick={unlockGm}
              className="min-h-[48px] rounded-[4px] border border-[#8f291e] bg-[#b83a2d] px-8 text-sm font-semibold text-[#faf5ea] shadow-sm hover:bg-[#9c2f23]"
            >
              天道感應（免密一鍵進入）
            </button>
          </div>
        ) : (
          <>
            {/* Sub-tabs */}
            <div className="flex gap-1 overflow-x-auto border-b border-[#726044]/15 bg-[#f2ead9] px-3 py-2">
              {[
                { id: 'grant' as const, label: '代金券與發放' },
                { id: 'codes' as const, label: '兌換碼生成' },
                { id: 'events' as const, label: '活動編輯器' },
                { id: 'character' as const, label: '數值與存檔' },
                { id: 'logs' as const, label: '操作日誌' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`min-h-[34px] shrink-0 rounded-[3px] px-3 py-1 text-xs font-medium whitespace-nowrap ${
                    tab === t.id ? 'bg-[#b83a2d] text-[#faf5ea]' : 'text-[#525954] hover:bg-[#e5dac4]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {tab === 'grant' && (
                <div className="space-y-4">
                  <section>
                    <h3 className="mb-2 text-xs font-semibold text-[#5c400e]">一鍵發放代金券（直接入帳）</h3>
                    <div className="grid grid-cols-3 gap-2.5">
                      {[648, 6480, 999999].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => gmGrantVouchers(amt)}
                          className="min-h-[48px] rounded-[4px] border border-[#b83a2d]/50 bg-[#fdf0e1] py-2 text-sm font-semibold tabular-nums text-[#8f291e] hover:bg-[#f7e0c6]"
                        >
                          +{amt.toLocaleString('en-US')}
                        </button>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h3 className="mb-2 text-xs font-semibold text-[#1e4d47]">快捷發放資源與寶物</h3>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {[
                        { key: 'stones' as const, label: '百萬靈石' },
                        { key: 'jade' as const, label: '十萬仙玉' },
                        { key: 'mythicEquip' as const, label: '神品法寶 ×1' },
                        { key: 'materials' as const, label: '滿級材料(含新)' },
                        { key: 'tickets' as const, label: '尋仙令 ×100' },
                        { key: 'eggs' as const, label: '靈獸蛋 ×10' },
                        { key: 'allSkills' as const, label: '解鎖全功法' },
                        { key: 'allBeasts' as const, label: '解鎖全神獸' },
                      ].map((btn) => (
                        <button
                          key={btn.key}
                          type="button"
                          onClick={() => gmQuickGrant(btn.key)}
                          className="min-h-[42px] rounded-[4px] border border-[#2d6a62]/40 bg-[#e8f2ee] px-2 py-1.5 text-xs font-medium text-[#1e4d47] hover:bg-[#d7e7e0]"
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h3 className="mb-2 text-xs font-semibold text-[#525954]">一鍵解鎖與限購測試重置</h3>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <button
                        type="button"
                        onClick={() => gmUnlockAll('maps')}
                        className="min-h-[40px] rounded-[4px] border border-[#726044]/30 bg-[#faf6ec] px-2 text-xs text-[#3e4641] hover:bg-[#ece2cf]"
                      >
                        解鎖全部 8 大地圖
                      </button>
                      <button
                        type="button"
                        onClick={() => gmUnlockAll('events')}
                        className="min-h-[40px] rounded-[4px] border border-[#726044]/30 bg-[#faf6ec] px-2 text-xs text-[#3e4641] hover:bg-[#ece2cf]"
                      >
                        解鎖七日簽到全領
                      </button>
                      <button
                        type="button"
                        onClick={gmResetPurchaseLimits}
                        className="min-h-[40px] rounded-[4px] border border-[#b83a2d]/50 bg-[#fdf0e1] px-2 text-xs font-medium text-[#8f291e] hover:bg-[#f7e0c6]"
                      >
                        重置每日／每週限購
                      </button>
                    </div>
                  </section>

                  <section>
                    <h3 className="mb-2 text-xs font-semibold text-[#5c400e]">v4.0～v4.1 長線系統測試（丹藥／古寶／稱號／霓裳閣）</h3>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      <button
                        type="button"
                        onClick={gmGrantAllPills}
                        className="min-h-[40px] rounded-[4px] border border-[#a67c33]/55 bg-[#fbf2dd] px-2 text-xs font-medium text-[#6d4e15] hover:bg-[#f3e1b7]"
                      >
                        一鍵發放各階神丹
                      </button>
                      <button
                        type="button"
                        onClick={gmResetPillCap}
                        className="min-h-[40px] rounded-[4px] border border-[#2d6a62]/50 bg-[#e6f0ec] px-2 text-xs font-medium text-[#1e4d47] hover:bg-[#d5e5de]"
                      >
                        重置今日吃丹上限
                      </button>
                      <button
                        type="button"
                        onClick={gmUnlockAllTreasures}
                        className="min-h-[40px] rounded-[4px] border border-[#b83a2d]/55 bg-[#fdf0e1] px-2 text-xs font-medium text-[#8f291e] hover:bg-[#f7e0c6]"
                      >
                        解鎖全古寶＋滿星
                      </button>
                      <button
                        type="button"
                        onClick={gmUnlockAllTitles}
                        className="min-h-[40px] rounded-[4px] border border-[#6d4587]/55 bg-[#f0e6f5] px-2 text-xs font-medium text-[#4a2662] hover:bg-[#e5d4ef]"
                      >
                        一鍵解鎖全部稱號
                      </button>
                      <button
                        type="button"
                        onClick={gmUnlockAllCostumes}
                        className="min-h-[40px] rounded-[4px] border border-[#a67c33]/65 bg-[#faf0d3] px-2 text-xs font-medium text-[#5c400e] hover:bg-[#f2e2b4]"
                      >
                        一鍵解鎖全部時裝
                      </button>
                      <button
                        type="button"
                        onClick={() => gmGrantSilkFragments(9999)}
                        className="min-h-[40px] rounded-[4px] border border-[#2d6a62]/55 bg-[#e6f0ec] px-2 text-xs font-medium text-[#1e4d47] hover:bg-[#d5e5de]"
                      >
                        發放 9,999 霓裳錦緞
                      </button>
                      <button
                        type="button"
                        onClick={gmMaxXianYuan}
                        className="min-h-[40px] rounded-[4px] border border-[#b83a2d]/55 bg-[#faece8] px-2 text-xs font-medium text-[#8f291e] hover:bg-[#f5d8d0]"
                      >
                        解鎖全仙緣＋道侶
                      </button>
                    </div>
                  </section>
                </div>
              )}

              {tab === 'codes' && (
                <div className="space-y-4">
                  <div className="scroll-panel space-y-2.5 rounded-[5px] p-3.5 text-xs">
                    <div className="font-semibold text-[#1f2421]">自訂無限代金券 / 兌換碼生成器</div>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-[#525954]">兌換碼</span>
                        <input
                          value={newCode}
                          onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                          className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2.5 py-1.5"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">禮包名稱</span>
                        <input
                          value={newCodeTitle}
                          onChange={(e) => setNewCodeTitle(e.target.value)}
                          className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2.5 py-1.5"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">代金券</span>
                        <input
                          type="number"
                          value={newCodeVouchers}
                          onChange={(e) => setNewCodeVouchers(Number(e.target.value))}
                          className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2.5 py-1.5 tabular-nums"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">仙玉</span>
                        <input
                          type="number"
                          value={newCodeJade}
                          onChange={(e) => setNewCodeJade(Number(e.target.value))}
                          className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2.5 py-1.5 tabular-nums"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">尋仙令</span>
                        <input
                          type="number"
                          value={newCodeTickets}
                          onChange={(e) => setNewCodeTickets(Number(e.target.value))}
                          className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2.5 py-1.5 tabular-nums"
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        gmCreateRedeemCode({
                          code: newCode,
                          title: newCodeTitle,
                          vouchers: newCodeVouchers,
                          jade: newCodeJade,
                          stones: 50000,
                          pills: 10,
                          gachaTickets: newCodeTickets,
                          maxUses: 0,
                        })
                      }
                      className="flex min-h-[40px] w-full items-center justify-center gap-1 rounded-[4px] bg-[#b83a2d] text-xs font-medium text-[#faf5ea]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>生成無限兌換碼（於「禮包」印章內兌換）</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {state.redeemCodes.map((c) => (
                      <div key={c.code} className="flex items-center justify-between gap-2 rounded-[4px] border border-[#726044]/20 bg-[#faf6ec] px-3 py-2 text-xs">
                        <div>
                          <div className="font-mono font-semibold text-[#8f291e]">{c.code}</div>
                          <div className="text-[11px] text-[#525954]">
                            {c.title} · 代金券 {formatNum(c.vouchers)} · 仙玉 {formatNum(c.jade)} · {c.maxUses === 0 ? '無限次' : `限${c.maxUses}次`}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopy(c.code)}
                            aria-label={`複製 ${c.code}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#726044]/25 bg-white text-[#3e4641]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => gmDeleteRedeemCode(c.code)}
                            aria-label={`刪除 ${c.code}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#b83a2d]/25 text-[#8f291e]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'events' && (
                <div className="space-y-4">
                  <div className="scroll-panel space-y-2.5 rounded-[5px] p-3.5 text-xs">
                    <div className="font-semibold text-[#1f2421]">
                      {editingActId ? '編輯活動' : '新增並即時發布活動（同步至盛典大廳）'}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-[#525954]">活動標題</span>
                        <input value={actTitle} onChange={(e) => setActTitle(e.target.value)} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5" />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">副標題</span>
                        <input value={actSubtitle} onChange={(e) => setActSubtitle(e.target.value)} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5" />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">印記標籤</span>
                        <input value={actTag} onChange={(e) => setActTag(e.target.value)} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5" />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">倒數文字</span>
                        <input value={actEndLabel} onChange={(e) => setActEndLabel(e.target.value)} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5" />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">贈代金券</span>
                        <input type="number" value={actRewardVouchers} onChange={(e) => setActRewardVouchers(Number(e.target.value))} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5 tabular-nums" />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">贈仙玉</span>
                        <input type="number" value={actRewardJade} onChange={(e) => setActRewardJade(Number(e.target.value))} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5 tabular-nums" />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">贈靈石</span>
                        <input type="number" value={actRewardStones} onChange={(e) => setActRewardStones(Number(e.target.value))} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5 tabular-nums" />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">耗代金券(0免費)</span>
                        <input type="number" value={actCostVouchers} onChange={(e) => setActCostVouchers(Number(e.target.value))} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5 tabular-nums" />
                      </label>
                    </div>
                    <label className="block space-y-1">
                      <span className="text-[#525954]">活動說明</span>
                      <textarea value={actDesc} onChange={(e) => setActDesc(e.target.value)} rows={2} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5" />
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handlePublishActivity}
                        className="min-h-[40px] flex-1 rounded-[4px] bg-[#2d6a62] text-xs font-medium text-[#faf5ea]"
                      >
                        {editingActId ? '儲存活動變更' : '發布至盛典大廳'}
                      </button>
                      {editingActId && (
                        <button
                          type="button"
                          onClick={() => setEditingActId(null)}
                          className="min-h-[40px] rounded-[4px] border border-[#726044]/30 px-3 text-xs text-[#3e4641]"
                        >
                          取消
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {state.customActivities.map((act) => (
                      <div key={act.id} className="flex items-center justify-between gap-2 rounded-[4px] border border-[#726044]/20 bg-[#faf6ec] px-3 py-2 text-xs">
                        <div>
                          <div className="font-semibold text-[#1f2421]">{act.title}</div>
                          <div className="text-[11px] text-[#525954]">
                            {act.tag} · 代金券 +{act.rewardVouchers} · 仙玉 +{act.rewardJade}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingActId(act.id);
                              setActTitle(act.title);
                              setActSubtitle(act.subtitle);
                              setActDesc(act.description);
                              setActTag(act.tag);
                              setActEndLabel(act.endTimeLabel);
                              setActRewardVouchers(act.rewardVouchers);
                              setActRewardJade(act.rewardJade);
                              setActRewardStones(act.rewardStones);
                              setActRewardPills(act.rewardPills);
                              setActCostVouchers(act.costVouchers);
                            }}
                            className="rounded-[3px] border border-[#2d6a62]/40 px-2 py-1 text-[11px] text-[#1e4d47]"
                          >
                            編輯
                          </button>
                          <button
                            type="button"
                            onClick={() => gmDeleteCustomActivity(act.id)}
                            className="rounded-[3px] border border-[#b83a2d]/30 px-2 py-1 text-[11px] text-[#8f291e]"
                          >
                            刪除
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'character' && (
                <div className="space-y-4 text-xs">
                  <div className="scroll-panel space-y-2.5 rounded-[5px] p-3.5">
                    <div className="font-semibold text-[#1f2421]">角色數值調整</div>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-[#525954]">道號</span>
                        <input value={charName} onChange={(e) => setCharName(e.target.value)} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5" />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">境界</span>
                        <select value={charRealm} onChange={(e) => setCharRealm(Number(e.target.value))} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5">
                          {REALM_STAGES.map((r) => (
                            <option key={r.index} value={r.index}>
                              [{r.section}] {r.fullName}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">吐納倍率</span>
                        <input type="number" value={charQiMult} onChange={(e) => setCharQiMult(Number(e.target.value))} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5 tabular-nums" />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[#525954]">額外攻擊加成</span>
                        <input type="number" value={charAtkBonus} onChange={(e) => setCharAtkBonus(Number(e.target.value))} className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5 tabular-nums" />
                      </label>
                      <label className="col-span-2 space-y-1">
                        <span className="text-[#525954]">修仙流派</span>
                        <select
                          value={charPath}
                          onChange={(e) => setCharPath(e.target.value)}
                          className="w-full rounded-[3px] border border-[#726044]/30 bg-white px-2 py-1.5"
                        >
                          <option value="">未選擇（散修／舊存檔狀態）</option>
                          {CULTIVATION_PATHS.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}（{p.title}）
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        gmUpdateCharacter({
                          name: charName,
                          realmIndex: charRealm,
                          qiMult: charQiMult,
                          atkBonus: charAtkBonus,
                          cultivationPath: (charPath || null) as CultivationPathId | null,
                        })
                      }
                      className="min-h-[38px] w-full rounded-[4px] bg-[#2d6a62] font-medium text-[#faf5ea]"
                    >
                      套用數值
                    </button>
                  </div>

                  <div className="scroll-panel space-y-2.5 rounded-[5px] p-3.5">
                    <div className="font-semibold text-[#1f2421]">存檔管理（匯出 / 匯入 / 重置）</div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const txt = exportSaveJson(state);
                          setSaveJsonText(txt);
                          navigator.clipboard?.writeText(txt).catch(() => {});
                          showToast('已匯出 JSON 並填入下方欄位');
                        }}
                        className="min-h-[36px] rounded-[3px] border border-[#2d6a62]/45 bg-[#e6f0ec] px-3 text-[#1e4d47]"
                      >
                        匯出 JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = importSaveJson(saveJsonText);
                          if (res.ok) replaceState(res.state);
                          else showToast(res.error);
                        }}
                        className="min-h-[36px] rounded-[3px] border border-[#a67c33]/45 bg-[#fbf2dd] px-3 text-[#785314]"
                      >
                        匯入 JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => resetSave()}
                        className="min-h-[36px] rounded-[3px] border border-[#b83a2d]/45 bg-[#f9e7e4] px-3 text-[#8f291e]"
                      >
                        重置存檔
                      </button>
                    </div>
                    <textarea
                      value={saveJsonText}
                      onChange={(e) => setSaveJsonText(e.target.value)}
                      placeholder="貼上存檔 JSON 或點匯出檢視..."
                      rows={4}
                      className="w-full rounded-[3px] border border-[#726044]/25 bg-white p-2 font-mono text-[10px]"
                    />
                  </div>
                </div>
              )}

              {tab === 'logs' && (
                <div className="space-y-1.5 text-xs">
                  {state.gmLogs.length === 0 ? (
                    <div className="py-8 text-center text-[#7b8079]">暫無 GM 操作記錄</div>
                  ) : (
                    state.gmLogs.map((log) => (
                      <div key={log.id} className="flex items-start gap-2 rounded-[4px] border border-[#726044]/15 bg-[#faf6ec] px-3 py-2">
                        <ScrollText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8f291e]" />
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-[#1f2421]">
                            {log.action}
                            <span className="ml-2 text-[10px] font-normal tabular-nums text-[#7b8079]">
                              {new Date(log.timestamp).toLocaleTimeString('zh-Hant', { hour12: false })}
                            </span>
                          </div>
                          <div className="break-all text-[11px] text-[#525954]">{log.detail}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
