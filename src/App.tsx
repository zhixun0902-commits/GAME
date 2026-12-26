import React, { useState } from 'react';
import { GameProvider, useGame } from './hooks/useGameStore';
import { MAX_REALM_INDEX, REALM_STAGES } from './data/realms';
import { TabId, TitleEventSubTab } from './types/game';
import { IS_SANDBOX_MODE, GAME_TITLE } from './data/gameConfig';
import { InkBackdrop } from './components/InkBackdrop';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { DaoGuideBanner } from './components/DaoGuideBanner';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { BattleModal } from './components/BattleModal';
import { GmModal } from './components/GmModal';
import { PathChoiceModal } from './components/PathChoiceModal';
import { SecondaryPathModal } from './components/SecondaryPathModal';
import { RotationEditorModal } from './components/RotationEditorModal';
import { SettingsModal } from './components/SettingsModal';
import { DivinePowerPanel } from './components/DivinePowerPanel';
import { StarSandShopModal } from './components/StarSandShopModal';
import { CultivatePage } from './pages/CultivatePage';
import { ExplorePage } from './pages/ExplorePage';
import { CavePage } from './pages/CavePage';
import { TreasuresPage } from './pages/TreasuresPage';
import { XianYuanPage } from './pages/XianYuanPage';
import { EventsPage } from './pages/EventsPage';
import { RankingPage } from './pages/RankingPage';
import { BagPage } from './pages/BagPage';
import { getTodayKey } from './systems/gameLogic';
import { getRealmVisualStage, RealmVisualStageId } from './data/realmVisuals';

type CultivateSubTab = 'main' | 'wardrobe';
type EventsSubTab = 'all' | 'taixu' | 'starsand' | 'redeem';

const SubTabStrip: React.FC<{
  items: { id: string; label: string }[];
  activeId: string;
  onSelect: (id: string) => void;
}> = ({ items, activeId, onSelect }) => (
  <div className="mx-auto max-w-6xl px-3 pt-2 sm:px-5">
    <div className="inline-flex max-w-full items-center gap-1 rounded-[4px] border border-[#726044]/25 bg-[#efe6d4]/90 p-1">
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-[3px] px-3 py-1 text-xs font-medium transition-colors ${
              active
                ? 'bg-[#faf5ea] text-[#8f291e] shadow-sm'
                : 'text-[#525954] hover:text-[#1f2421]'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  </div>
);

const GameShell: React.FC = () => {
  const { state, loaded, toastMessage, exchangeStarSand } = useGame();
  const [activeTab, setActiveTab] = useState<TabId>('cultivate');
  const [cultivateSub, setCultivateSub] = useState<CultivateSubTab>('main');
  const [eventsSub, setEventsSub] = useState<EventsSubTab>('all');
  const [eventJumpTab, setEventJumpTab] = useState<TitleEventSubTab | undefined>(undefined);
  const [previewVisualStage, setPreviewVisualStage] = useState<RealmVisualStageId | null>(null);
  const [showGm, setShowGm] = useState(false);
  const [sandboxUnlocked, setSandboxUnlocked] = useState(IS_SANDBOX_MODE);
  const [showSettings, setShowSettings] = useState(false);
  const [focusRedeem, setFocusRedeem] = useState(false);
  const [showDivinePanel, setShowDivinePanel] = useState(false);
  const [showStarSandModal, setShowStarSandModal] = useState(false);

  const canUseGm = IS_SANDBOX_MODE || sandboxUnlocked;

  const openRedeem = () => {
    setFocusRedeem(true);
    setShowSettings(true);
  };

  const handleNavigate = (tab: TabId, eventTab?: TitleEventSubTab) => {
    if (tab === 'events' && eventTab === 'costumes') {
      setActiveTab('cultivate');
      setCultivateSub('wardrobe');
      setEventJumpTab('costumes');
      return;
    }
    if (tab === 'cultivate') {
      setCultivateSub('main');
    } else if (tab === 'events') {
      setEventsSub(eventTab === 'taixu' ? 'taixu' : 'all');
      if (eventTab) setEventJumpTab(eventTab);
    }
    setActiveTab(tab);
  };

  const stage = REALM_STAGES[Math.min(state.realmIndex, MAX_REALM_INDEX)];
  const currentVisualStage = getRealmVisualStage(state.realmIndex);

  // 紅點減法：僅「免費可領、大境界可破、限時活動」顯示紅點
  const isMajorBottleneck = state.realmIndex < MAX_REALM_INDEX && stage.minorIndex === 3;
  const hasBreakthroughNotice = isMajorBottleneck && state.exp >= stage.expRequired;
  const hasEventNotice =
    state.lastSignInDate !== getTodayKey() ||
    state.customActivities.some(
      (a) => a.published && (a.costVouchers ?? 0) === 0 && !state.claimedCustomActivities[a.id]
    );

  if (!loaded) {
    return (
      <div className="xuan-surface flex min-h-[100dvh] flex-col items-center justify-center p-6 text-center">
        <div className="font-calligraphy text-5xl tracking-[0.2em] text-[#1f2421]">{GAME_TITLE}</div>
        <p className="mt-2 text-xs text-[#525954]">展開宣紙古卷中...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
      <InkBackdrop
        theme={stage.theme}
        visualStage={currentVisualStage}
        previewStageId={activeTab === 'cultivate' && cultivateSub === 'main' ? previewVisualStage : null}
      />

      <TopBar
        showGmEntry={canUseGm}
        onOpenGm={() => {
          if (canUseGm) setShowGm(true);
        }}
        onOpenSettings={() => {
          setFocusRedeem(false);
          setShowSettings(true);
        }}
      />

      {/* 單行「仙途手札」提示 */}
      <DaoGuideBanner onNavigate={handleNavigate} />

      {/* 修煉與盛典的精簡子分頁快捷列 */}
      {activeTab === 'cultivate' && (
        <SubTabStrip
          items={[
            { id: 'main', label: '修煉' },
            { id: 'divine', label: '神通' },
            { id: 'wardrobe', label: '衣櫃' },
          ]}
          activeId={cultivateSub}
          onSelect={(id) => {
            if (id === 'divine') {
              setShowDivinePanel(true);
            } else {
              setCultivateSub(id as CultivateSubTab);
              if (id === 'wardrobe') setEventJumpTab('costumes');
            }
          }}
        />
      )}

      {activeTab === 'events' && (
        <SubTabStrip
          items={[
            { id: 'all', label: '盛典' },
            { id: 'taixu', label: '限定尋仙' },
            { id: 'starsand', label: '星砂閣' },
            { id: 'redeem', label: '禮包' },
          ]}
          activeId={eventsSub}
          onSelect={(id) => {
            if (id === 'starsand') {
              setShowStarSandModal(true);
            } else if (id === 'redeem') {
              openRedeem();
            } else {
              setEventsSub(id as EventsSubTab);
              setEventJumpTab(id === 'taixu' ? 'taixu' : undefined);
            }
          }}
        />
      )}

      <main className="relative z-10">
        {activeTab === 'cultivate' && cultivateSub === 'main' && (
          <CultivatePage
            onNavigate={handleNavigate}
            onOpenRedeem={openRedeem}
            previewVisualStage={previewVisualStage}
            onChangePreviewVisualStage={setPreviewVisualStage}
          />
        )}
        {activeTab === 'cultivate' && cultivateSub === 'wardrobe' && (
          <EventsPage
            initialTab="costumes"
            onConsumeInitialTab={() => setEventJumpTab(undefined)}
            showGmEntry={canUseGm}
            onOpenGm={() => {
              if (canUseGm) setShowGm(true);
            }}
            onOpenRedeem={openRedeem}
            onNavigate={handleNavigate}
          />
        )}
        {activeTab === 'explore' && <ExplorePage />}
        {activeTab === 'cave' && <CavePage />}
        {activeTab === 'treasures' && <TreasuresPage />}
        {activeTab === 'xianyuan' && <XianYuanPage />}
        {activeTab === 'ranking' && <RankingPage onNavigate={handleNavigate} />}
        {activeTab === 'events' && (
          <EventsPage
            initialTab={eventsSub === 'taixu' ? 'taixu' : eventJumpTab}
            onConsumeInitialTab={() => setEventJumpTab(undefined)}
            showGmEntry={canUseGm}
            onOpenGm={() => {
              if (canUseGm) setShowGm(true);
            }}
            onOpenRedeem={openRedeem}
            onNavigate={handleNavigate}
          />
        )}
        {activeTab === 'bag' && <BagPage onOpenRedeem={openRedeem} />}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelect={(tab) => {
          setActiveTab(tab);
          if (tab === 'cultivate') setCultivateSub('main');
        }}
        hasBreakthroughNotice={hasBreakthroughNotice}
        hasEventNotice={hasEventNotice}
      />

      {/* Toast feedback */}
      {toastMessage && (
        <div
          role="status"
          className="pointer-events-none fixed bottom-20 left-1/2 z-[60] max-w-[92vw] -translate-x-1/2 truncate rounded-[4px] border border-[#a67c33]/45 bg-[#1f2421]/92 px-4 py-2 text-xs text-[#f7f2e7] shadow-lg"
        >
          {toastMessage}
        </div>
      )}

      <BattleModal />
      <PathChoiceModal />
      <SecondaryPathModal />
      <RotationEditorModal />
      <CelebrationOverlay />
      {showDivinePanel && (
        <DivinePowerPanel
          onClose={() => setShowDivinePanel(false)}
          onGoDaoFeast={() => {
            setShowDivinePanel(false);
            setActiveTab('events');
            setEventJumpTab('daoFeast');
          }}
        />
      )}
      {showStarSandModal && (
        <StarSandShopModal
          starSand={state.resources.starSand ?? 0}
          onExchange={exchangeStarSand}
          onClose={() => setShowStarSandModal(false)}
        />
      )}
      {canUseGm && showGm && <GmModal onClose={() => setShowGm(false)} />}
      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          focusRedeem={focusRedeem}
          onUnlockSandbox={() => {
            setSandboxUnlocked(true);
            setShowGm(true);
          }}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <GameShell />
    </GameProvider>
  );
}
