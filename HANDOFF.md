# 《凡塵問道》專案交接文件（HANDOFF.md）

> 最後更新：2026-12-26  
> 專案路徑：`c:\Users\TOP-WORK\Downloads\凡塵問道-v3.0-—-代金券豪禮版`  
> 完整開發守則請參見根目錄 [AGENTS.md](./AGENTS.md)。

---

## 1. 專案結構與主要檔案功用

- **技術棧**：React `^19.0.1`、Vite `^8.3.0`（實裝 `8.4.5`）、Tailwind CSS `^4.3.3`、TypeScript `^7.0.2`、`lucide-react`、`vite-plugin-pwa`。
- **根目錄**：
  - `AGENTS.md`：專案開發守則（語言、Windows `npm.cmd` 規範、數值／視覺／存檔規則）。
  - `index.html`、`vite.config.ts`、`metadata.json`：標題與 PWA 設定，統一為 `凡塵問道`。
  - `package.json`：腳本為 `dev`（port `3000`）、`build`、`preview`、`lint`（`tsc --noEmit`）。
- **核心狀態與系統（`src/`）**：
  - `src/App.tsx`：主版面框架，管理 8 個底部主分頁、`修煉`／`盛典` 上方快捷子分頁、全域 Modal、Toast，以及隱藏 GM 模式解鎖狀態。
  - `src/hooks/useGameStore.tsx`：全域狀態管理與所有遊戲操作（修煉、突破、煉丹、抽卡、兌換碼 `redeemCode`、離線結算觸發）。
  - `src/types/game.ts`：`GameState`、`DerivedStats`、`CelebrationState`、`TabId` 等型別定義。
  - `src/systems/storage.ts`：IndexedDB（`FanChenWenDaoDB`）＋ `localStorage` 備援（`fanchen_wendao_v3_save`）讀寫、`CURRENT_SAVE_VERSION = 2` 自動遷移、JSON／Base64 匯出與驗證匯入。
  - `src/systems/gameLogic.ts`：核心遊戲邏輯、`deriveStats`（接通 `aggregateStats`）、`calculateOfflineRewards`、裝備／靈獸計算與突破判定。
  - `src/utils/statAggregator.ts`：**統一加成總管（純函式）**，區分基礎加算區與百分比乘算區，提供 `aggregateStats`、`getOfflineCapSeconds`、`getAggregatedPowerSummary`。
  - `src/utils/skillEngine.ts`：3 格神通連招純函式引擎（`simulateSkillCombo`、`getSkillComboBonusMultiplier`）。
- **資料設定（`src/data/`）**：
  - `gameConfig.ts`：`GAME_MODE`（預設 `'normal'`）、`IS_SANDBOX_MODE`、`GAME_TITLE`。
  - `pacingConfig.ts`：成長節奏與 `getBreakthroughConditions`。
  - `realms.ts`：96 階境界資料，以及一念逍遙式小境界細分「重數」（`3／5／9 重`）門檻、基礎屬性微幅成長與輔修吐納純函式。
  - `src/data/paths.ts`、`src/data/divinePowers.ts`：五大流派（劍／體／法／魔／佛）、化神期「輔修（第二流派）」折減與硬上限純函式，以及 20 招神通。
  - `src/data/rotation.ts`：**6 格神通×法寶出手軸**（6 件主動法寶、3 套預設 `爆發`／`續航`／`破盾`、冷卻順位與對調純函式）。
  - `src/data/heartTower.ts`：**問心塔**樓層曲線、三大機制首領（`玄甲古龜`／`反震傀儡`／`血煞魔修`）與首通防刷獎勵。
  - `src/data/beasts.ts`：8 隻靈獸資料、透明 WebP 路徑（`/assets/beasts/*.webp`）與戰鬥專屬特效主題 `BEAST_VFX`。
  - `src/data/pills.ts`、`ancientTreasures.ts`、`gubao.ts`、`xianYuan.ts`、`costumes.ts`、`titles.ts`、`buildings.ts`、`equipment.ts`、`shop.ts`（含 `DEFAULT_REDEEM_CODES`）。
- **主要頁面（`src/pages/`）**：
  - `CultivatePage.tsx`（修煉）、`ExplorePage.tsx`（歷練）、`CavePage.tsx`（洞府／煉丹／功法／靈獸）、`TreasuresPage.tsx`（古寶）、`XianYuanPage.tsx`（仙緣）、`RankingPage.tsx`（仙榜）、`EventsPage.tsx`（盛典）、`BagPage.tsx`（行囊）。
- **關鍵元件（`src/components/`）**：
  - `TopBar.tsx`（頂部資訊列）、`BottomNav.tsx`（底部導航列，8 個直達分頁）、`DaoGuideBanner.tsx`（單行「仙途手札」提示）。
  - `CelebrationOverlay.tsx`（含水墨風「閉關歸來」離線結算卡）。
  - `SettingsModal.tsx`（禮包兌換、音效、PWA、存檔匯出／匯入與隱藏 GM 觸發入口）。
  - `GmModal.tsx`（天道 GM 後台，含發放代金券與兌換碼生成）。
  - `TribulationModal.tsx`、`DivinePowerPanel.tsx`、`SecondaryPathModal.tsx`（化神輔修彈窗）、`RotationEditorModal.tsx`（六格出手軸編排）、`StarSandShopModal.tsx`、`TaixuGachaPanel.tsx`、`DaoFeastPanel.tsx`、`ArenaPanel.tsx`。

---

## 2. 本輪已完成的功能與改動檔案

1. **環境建置與守則建立**
   - 新增 `AGENTS.md`；以 `npm.cmd install --legacy-peer-deps` 完成依賴安裝。
2. **第一批核心底盤優化（存檔、數值總管、離線結算）**
   - 新增 `src/utils/statAggregator.ts`：統一彙整道基、雷體、流派、古寶與套裝共鳴、神通連招、靈獸、時裝、稱號加成，缺漏選用欄位安全預設為 `0` / `1`。
   - 修改 `src/types/game.ts`：新增 `saveVersion?: number` 與 `CelebrationState` 離線上限／溢位保留／渡劫冷卻推進欄位。
   - 修改 `src/systems/storage.ts`：新增 `CURRENT_SAVE_VERSION = 2`、`migrateSaveState`（絕不倒退境界或清空溢位修為）、UTF-8 安全 `exportSaveBase64` / `importSaveBase64` 與格式驗證 `validateSaveObject`。
   - 修改 `src/components/SettingsModal.tsx`：顯示存檔版本標籤（`v2`），新增「匯出存檔字串」與「匯入存檔字串」（失敗不覆蓋原存檔）。
   - 修改 `src/systems/gameLogic.ts`、`src/hooks/useGameStore.tsx`、`src/components/CelebrationOverlay.tsx`：`deriveStats` 接通 `aggregateStats`；離線上限預設 12 小時（可由古寶延至最高 24 小時）；時間差與吐納節流加上 `Math.max(0, ...)` 防時鐘回撥；重構「閉關歸來」水墨結算卡。
3. **UI／UX 穩定化與入口收斂**
   - 新增 `src/data/gameConfig.ts` 與 `src/components/DaoGuideBanner.tsx`（單行「仙途手札」）。
   - 修改 `index.html`、`vite.config.ts`、`metadata.json`、`src/data/shop.ts`、`src/systems/gameLogic.ts`：標題統一為 `凡塵問道`。
   - 修改 `src/index.css`、`src/components/TopBar.tsx`：補齊 `padding-top: max(env(safe-area-inset-top), 8px)` 與 `.tabular-nums { font-variant-numeric: tabular-nums; }`。
   - 修改 `src/pages/CultivatePage.tsx`、`src/pages/BagPage.tsx`：移除重複的「禮包／禮包碼」按鈕（保留設定齒輪與盛典頁入口，未刪除 `redeemCode` 與 `DEFAULT_REDEEM_CODES`）。
   - 修改 `src/components/BottomNav.tsx`、`src/App.tsx`：紅點減法為僅「大境界可破」與「免費可領／限時免費活動」。**依使用者回饋已將底部導航恢復為 8 個直達分頁**（`古寶`、`仙榜`、`行囊` 可直接點擊），`修煉` 與 `盛典` 保留上方快捷子分頁列。
4. **隱藏式測試／GM 模式切換**
   - 修改 `src/components/SettingsModal.tsx`、`src/App.tsx`、`src/components/TopBar.tsx`、`src/pages/EventsPage.tsx`：平時維持正式模式（`GAME_MODE = 'normal'`），隱藏 `+ 天道` 與 `領代金券`；在設定視窗的兌換碼欄位**留白連續點擊「兌換」5 次**即可開啟 `GmModal` 並於本次連線顯示快捷入口（重整頁面後恢復隱藏）。
5. **24 件時裝＋基礎打坐立繪整合（`public/assets/characters/`）**
   - 完成 24 張時裝（8 道袍 `900×1200`、8 法相 `768×768`、8 靈陣 `768×768`）＋1 張基礎打坐立繪（`base_meditate.webp`）去背轉透明 WebP。
   - 修復 `CharacterAvatar.tsx` 移除無法在執行期運作的 `import.meta.glob` 判斷，改為靜態清單＋`onError` 安全回退，打坐頁與霓裳閣即時同步，並支援各部位「卸下」。
6. **8 隻靈獸立繪與戰鬥專屬特效（`public/assets/beasts/`）**
   - 完成 8 隻靈獸去背轉透明 WebP 並於 `BattleStage2D.tsx`、`index.css` 實作出戰浮空伴飛與 8 套專屬出招動畫。
7. **化神期「輔修（第二流派）」系統**
   - 新增 `src/components/SecondaryPathModal.tsx` 與 `src/data/paths.ts` 折減／硬上限純函式（基礎屬性 25%、機制 35%、`DUAL_PATH_BONUS_CAPS`），實測 20 種主輔組合於化神初期戰力增幅僅 **`+1.55%～+3.09%`**。
   - 串接 `statAggregator.ts`、`skillEngine.ts`（`2 主修 + 1 輔修` 共鳴 `+6%`）、`storage.ts` 安全清理、`useGameStore.tsx`（初闢免費、轉修 5,000 靈石）與 `DivinePowerPanel.tsx`。
8. **6 格神通×法寶出手軸＋問心塔機制試煉**
   - 新增 `src/data/rotation.ts`、`src/data/heartTower.ts`、`src/components/RotationEditorModal.tsx`、`src/data/rotation.test.ts`。
   - 支援 3 套預設（`爆發`／`續航`／`破盾`）、主修／輔修／主動法寶混合編排、點選對調／左右箭頭／拖曳排序；戰鬥 `BattleModal.tsx` 底部整合 6 格即時出手條（高亮當前施放格、顯示 `下` 與 `CD N`），自動論道嚴格依 1→6 順位循環跳過冷卻；主輔交替施放飄出 `共鳴觸發`（`+12%` 戰術威能，零面板膨脹）。
   - 「歷練」分頁新增 `問心塔`（練氣期開放），每 5 層輪替三大機制首領：**玄甲古龜**（超高防＋開場/週期厚盾）、**反震傀儡**（隔輪 38% 反傷姿態）、**血煞魔修**（命中無盾目標吸血 55%，護盾可阻斷、`禁療` 衰減 65%）；首通發放靈石／尋仙星砂／神品碎片／悟道點，演練重打不重複發獎。
   - 驗證結果：`node --import tsx --test src/data/rotation.test.ts src/data/paths.test.ts src/systems/gameLogic.test.ts` **38 / 38 通過**，`npm.cmd run lint` 與 `npm.cmd run build` 均通過（exit code `0`）。
9. **一念逍遙式小境界「重數」細分＋修煉頁快捷鍵（`Q`）切換輔修修煉**
   - 修改 `src/types/game.ts`、`src/data/realms.ts`、`src/utils/statAggregator.ts`、`src/systems/gameLogic.ts`、`src/systems/storage.ts`、`src/hooks/useGameStore.tsx`、`src/pages/CultivatePage.tsx`、`src/components/TopBar.tsx`，新增 `src/data/realms.test.ts`。
   - **境界重數系統**：將所有 96 個小境界（初期／中期／後期／圓滿）依大境階位細分為 **3 重（凡人～練氣）**、**5 重（築基～元嬰）**、**9 重（化神以上含仙界／太初）**；修為條顯示細分刻度與目前重數，蓄滿每段門檻即可點擊「凝聚・幾重」提升重數並略微增加基礎氣血／攻擊／防禦（最高約 `+12%～+16%`，全 96 境含大境圓滿皆穩定正向成長且不倒扣修為，完全相容壓境道基與舊存檔）。
   - **主／輔修修煉快捷切換**：化神期開闢輔修後，於修煉頁頂部新增一鍵切換按鈕並支援鍵盤快捷鍵 **`Q`**（輸入框／彈窗內自動忽略），可在主修與輔修修煉間即時切換；輔修修煉獨立累積輔修修為／重數／境界（受主修境界上限約束，不超標戰力；20 組主輔滿重實測戰力增幅仍嚴格 `<= +8%`），`TopBar` 同步顯示當前重數與「輔」字標記，並修復行動端 TopBar 稱號重疊與修煉頁重複的「流派神通」按鈕。
   - 驗證結果：`node --import tsx --test src/data/realms.test.ts src/data/paths.test.ts src/data/rotation.test.ts src/systems/gameLogic.test.ts` **44 / 44 通過**，`npm.cmd run lint` 與 `npm.cmd run build` 均通過（exit code `0`），行動端 `390×844` 瀏覽器實測零橫向捲軸與零 Console 錯誤。

---

## 3. 已知問題、警告與待補完項目

- **依賴衝突**：`package.json` 寫 `esbuild@"^0.25.0"`，與 `vite@8.4.5` 的 `peerOptional esbuild@"^0.27.0 || ^0.28.0"` 衝突；目前需用 `npm.cmd install --legacy-peer-deps` 安裝。
- **Build 非阻塞警告**（`npm.cmd run build` 與 `npm.cmd run lint` 皆 exit code `0`）：
  1. `vite.config.ts:96:40` 使用 `__dirname`，未來 Vite 建議改為 `import.meta.dirname`。
  2. 主 JS bundle 約 `995.30 kB`，超過 500 kB chunk 大小提醒（可後續視需要做 code splitting）。
- **待補完／可選後續項目**：
  - 漸進式分頁解鎖邏輯（目前所有 8 個分頁皆直接可見，尚未依境界隱藏）。
  - 戰鬥中未穿戴道袍時目前亦使用 `base_meditate.webp`（盤坐姿），可後續依使用者決策改回站姿或補畫站姿基礎立繪。
  - `src/utils/statAggregator.ts` 中已預留並接通 `deriveStats`，但 `gameLogic.ts` 內仍保留舊的 `getEquipEffectiveStats`、`getBeastEffectiveStats`、`getVipLevel` 供其他頁面呼叫，尚未完全去重複。

---

## 4. 關鍵狀態欄位與資料結構

- **存檔位置**：IndexedDB `FanChenWenDaoDB` / store `saves` / key `primary_v3`；備援 `localStorage` key `fanchen_wendao_v3_save`。
- **存檔版本**：`CURRENT_SAVE_VERSION = 2`（欄位 `GameState.saveVersion`）；舊存檔（無欄位或 `< 2`）載入時會自動補齊預設值且嚴格保留 `realmIndex` 與 `exp`（溢位修為）。
- **重要 `GameState` 欄位**（`src/types/game.ts`）：
  - 進度：`realmIndex`（`0..95`）、`realmSubLayer`（本境重數 `0..N-1`）、`exp`（允許溢位不鎖上限）、`cultivationPath`（主修流派）、`secondaryPath`（化神期後輔修流派）、`activeCultivationTrack`（`'primary' | 'secondary'`）、`secondaryRealmIndex`、`secondarySubLayer`、`secondaryExp`、`heartTowerFloor`（問心塔最高通關層，預設 `0`）、`heartTowerClaimedFloors`（防重複領獎）。
  - 時間與冷卻：`lastSavedAt`、`tribulationCooldownEndAt`、`qiBuffUntil`（計算時間差時需維持 `Math.max(0, now - lastTime)`）。
  - 戰力／養成：`statBonus`、`daoFoundationBonus`、`thunderBodyStacks`、`pillResistanceCount`、`gubaoLevels`、`gubaoShards`、`treasures`、`equippedSkills`、`skillLevels`、`rotationPresets`（`burst`/`sustain`/`break` 各 6 格）、`activeRotationPreset`、`ownedCostumes`、`unlockedTitles`、`beasts`、`xianYuan`。
  - 經濟與活動：`resources`（含 `spiritStones`、`immortalJade`、`vouchers`、`starSand`、`herbs`、`ores`、`breakthroughPills`）、`redeemCodes`、`customActivities`、`claimedCustomActivities`。
- **主要數值與函式位置**：
  - 成長節奏與破境條件：`src/data/pacingConfig.ts`
  - 加成彙總：`src/utils/statAggregator.ts`（`aggregateStats`、`getOfflineCapSeconds`、`getAggregatedPowerSummary`）
  - 離線獎勵：`src/systems/gameLogic.ts`（`calculateOfflineRewards`）
  - 預設禮包碼：`src/data/shop.ts`（`DEFAULT_REDEEM_CODES`）
  - GM 模式開關：`src/data/gameConfig.ts`（`GAME_MODE`）

---

## 5. 視覺風格與開發規則（必讀）

- **視覺風格**：宣紙古風寫意水墨風格（底色 `#f3ede0` / `#f5efe2`、主墨 `#1f2421`、青玉 `#2d6a62`、朱砂 `#b83a2d`、古金 `#a67c33`），搭配 `Ma Shan Zheng` 書法字體與 `Noto Serif TC`。動態數值統一套用 `tabular-nums`。
- **Windows 指令規範**：PowerShell 會擋 `npm.ps1`，所有指令一律使用 **`npm.cmd`**（如 `npm.cmd run build`、`npm.cmd run lint`、`npm.cmd run dev`）。
- **語言與標題**：所有回覆、註解與文件使用**繁體中文（台灣用語）**；遊戲標題統一為 **`凡塵問道`**。
- **導航決策備註**：雖然 `AGENTS.md` 原規劃 8 分頁整併為 5 分頁，但使用者於本輪**明確要求改回直接點**，因此目前 `BottomNav.tsx` 維持 8 個直達分頁；若要再次調整導航結構，請先向使用者確認。
- **禁止／小心更動**：
  - 勿刪除 `src/data/shop.ts` 的 `DEFAULT_REDEEM_CODES` 或 `useGameStore.tsx` 的 `redeemCode` 邏輯。
  - 勿破壞 `vite.config.ts` 的 `copy-unbundled-src-assets` 外掛。
  - 勿移除防時鐘回撥保護（`Math.max(0, ...)`）或於存檔遷移時倒退境界／清空溢位修為。
  - 嚴禁執行破壞性指令（`rm -rf`、`git reset --hard`、`git push --force`）。
  - 修改後自動執行 `npm.cmd run build`（必要時加 `npm.cmd run lint`），失敗最多重試修復 2 次，仍失敗即停止並貼出完整錯誤。
