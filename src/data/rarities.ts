import { Rarity } from '../types/game';

export const RARITY_ORDER: Rarity[] = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
  'immortal',
  'mythic',
  'saint',
  'chaos',
  'primordial',
];

export interface RarityMeta {
  label: string;
  color: string;
  bg: string;
  border: string;
  mult: number;
  pctMult: number; // % bonus scaler for equipment/treasures
  sellStones: number;
  rank: number;
  glowClass?: string;
}

export const RARITY_META: Record<Rarity, RarityMeta> = {
  common: {
    label: '凡品',
    color: '#5b615d',
    bg: '#ece7dc',
    border: '#c9c2b4',
    mult: 1.0,
    pctMult: 1.0,
    sellStones: 40,
    rank: 1,
  },
  uncommon: {
    label: '靈品',
    color: '#2e6f56',
    bg: '#e5efe9',
    border: '#9cc2b1',
    mult: 1.45,
    pctMult: 1.4,
    sellStones: 95,
    rank: 2,
  },
  rare: {
    label: '玄品',
    color: '#1f6466',
    bg: '#e0eeed',
    border: '#7eb2b3',
    mult: 2.1,
    pctMult: 1.9,
    sellStones: 220,
    rank: 3,
  },
  epic: {
    label: '地品',
    color: '#2c4e7e',
    bg: '#e4ebf5',
    border: '#8ba4c7',
    mult: 3.0,
    pctMult: 2.6,
    sellStones: 520,
    rank: 4,
  },
  legendary: {
    label: '天品',
    color: '#6f3b7d',
    bg: '#f0e6f3',
    border: '#b592bf',
    mult: 4.4,
    pctMult: 3.5,
    sellStones: 1200,
    rank: 5,
  },
  immortal: {
    label: '仙品',
    color: '#b86d1f',
    bg: '#f8eed9',
    border: '#dbb16e',
    mult: 6.6,
    pctMult: 4.8,
    sellStones: 2800,
    rank: 6,
  },
  mythic: {
    label: '神品',
    color: '#b83a2d',
    bg: '#fae5e0',
    border: '#da8b80',
    mult: 10.2,
    pctMult: 6.5,
    sellStones: 6800,
    rank: 7,
  },
  saint: {
    label: '聖品',
    color: '#a3261d',
    bg: '#fce8dc',
    border: '#d98a4a',
    mult: 16.5,
    pctMult: 9.0,
    sellStones: 16000,
    rank: 8,
    glowClass: 'rarity-glow-saint',
  },
  chaos: {
    label: '混沌',
    color: '#4f2d80',
    bg: '#eee6fa',
    border: '#9d7ad1',
    mult: 28.0,
    pctMult: 12.8,
    sellStones: 42000,
    rank: 9,
    glowClass: 'rarity-glow-chaos',
  },
  primordial: {
    label: '鴻蒙',
    color: '#2b2416',
    bg: '#f6ebd0',
    border: '#c99b32',
    mult: 48.0,
    pctMult: 18.0,
    sellStones: 120000,
    rank: 10,
    glowClass: 'rarity-glow-primordial',
  },
};

export const RARITY_RANK: Record<Rarity, number> = Object.fromEntries(
  RARITY_ORDER.map((r, i) => [r, i + 1])
) as Record<Rarity, number>;

export function normalizeRarity(r: string | undefined): Rarity {
  if (r && r in RARITY_META) return r as Rarity;
  return 'common';
}
