/**
 * 全域遊戲模式開關：
 * - 'normal'：正式版模式，隱藏天道 GM 後台與測試用無限代金券入口，維持正常 7 天成長節奏。
 * - 'sandbox'：單機測試模式，開放天道 GM 面板與快速發放資源工具。
 */
export type GameMode = 'normal' | 'sandbox';

export const GAME_MODE: GameMode = 'normal' as GameMode;

export const IS_SANDBOX_MODE: boolean = GAME_MODE === 'sandbox';

export const GAME_TITLE = '凡塵問道';
