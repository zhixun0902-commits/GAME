import { WorldEnemy } from '../types/game';

export type HeartTowerBossArchetype = 'armoredTortoise' | 'thornsPuppet' | 'bloodFiend';

export interface HeartTowerBossMeta {
  archetype: HeartTowerBossArchetype;
  name: string;
  badge: string;
  shortHint: string;
  recommendedPreset: 'burst' | 'sustain' | 'break';
  accent: string;
  bgTint: string;
  borderTint: string;
}

export const HEART_TOWER_BOSS_META: Record<HeartTowerBossArchetype, HeartTowerBossMeta> = {
  armoredTortoise: {
    archetype: 'armoredTortoise',
    name: '玄甲古龜',
    badge: '重甲厚盾',
    shortHint: '開場與每 3 回合凝聚厚盾且超高防禦，建議將破盾／破甲法寶前置於第 1～2 格。',
    recommendedPreset: 'break',
    accent: '#2f5d6b',
    bgTint: '#e7f1f4',
    borderTint: 'rgba(47, 93, 107, 0.45)',
  },
  thornsPuppet: {
    archetype: 'thornsPuppet',
    name: '反震傀儡',
    badge: '隔輪反傷',
    shortHint: '第 2～3、6～7 回合展開 38% 反傷姿態，建議護盾／化煞盤承傷並錯開爆發。',
    recommendedPreset: 'sustain',
    accent: '#6f3b7d',
    bgTint: '#f2e8f6',
    borderTint: 'rgba(111, 59, 125, 0.45)',
  },
  bloodFiend: {
    archetype: 'bloodFiend',
    name: '血煞魔修',
    badge: '無盾噬血',
    shortHint: '命中未持護盾目標將吸血 55%，建議常駐護盾阻斷噬血或以回春爐施加【禁療】。',
    recommendedPreset: 'sustain',
    accent: '#8f291e',
    bgTint: '#faeae7',
    borderTint: 'rgba(143, 41, 30, 0.45)',
  },
};

const BOSS_CYCLE: HeartTowerBossArchetype[] = [
  'armoredTortoise',
  'thornsPuppet',
  'bloodFiend',
];

const REGULAR_NAMES = [
  '問心木偶',
  '寒潭妖影',
  '青銅守衛',
  '殘魂劍侍',
  '赤岩傀儡',
  '玄墨石靈',
];

export function getHeartTowerBossArchetype(floor: number): HeartTowerBossArchetype | null {
  if (floor <= 0 || floor % 5 !== 0) return null;
  const idx = (Math.floor(floor / 5) - 1) % BOSS_CYCLE.length;
  return BOSS_CYCLE[idx] ?? 'armoredTortoise';
}

export function getHeartTowerFirstClearRewards(floor: number): {
  stones: number;
  starSand: number;
  daoPoints: number;
  enhanceStones: number;
  mythicShards: number;
  pills: number;
  jade: number;
} {
  const safeFloor = Math.max(1, Math.floor(floor));
  const isBoss = safeFloor % 5 === 0;
  const scale = Math.pow(1.15, Math.min(safeFloor - 1, 45));
  if (isBoss) {
    return {
      stones: Math.round(950 * scale),
      starSand: 3,
      daoPoints: 12,
      enhanceStones: 6,
      mythicShards: 2,
      pills: 1,
      jade: 60 + Math.min(180, safeFloor * 4),
    };
  }
  return {
    stones: Math.round(360 * scale),
    starSand: safeFloor % 2 === 1 ? 1 : 0,
    daoPoints: 3,
    enhanceStones: 2,
    mythicShards: 0,
    pills: 0,
    jade: 20 + Math.min(60, safeFloor * 2),
  };
}

export function buildHeartTowerEnemy(floor: number, isPractice = false): WorldEnemy {
  const safeFloor = Math.max(1, Math.floor(floor));
  const archetype = getHeartTowerBossArchetype(safeFloor);
  const scale = Math.pow(1.19, safeFloor - 1);
  const rewards = getHeartTowerFirstClearRewards(safeFloor);
  const baseHp = Math.round(420 * scale);
  const baseAtk = Math.round(46 * scale);
  const baseDef = Math.round(24 * scale);
  const spd = 105 + safeFloor * 3;
  const dropRarity =
    safeFloor >= 25
      ? 'mythic'
      : safeFloor >= 15
        ? 'immortal'
        : safeFloor >= 8
          ? 'legendary'
          : safeFloor >= 4
            ? 'epic'
            : 'rare';

  if (archetype === 'armoredTortoise') {
    const meta = HEART_TOWER_BOSS_META.armoredTortoise;
    return {
      id: `ht_${safeFloor}_tortoise`,
      name: meta.name,
      title: `問心塔・第 ${safeFloor} 層機制首領${isPractice ? '（演練）' : ''}`,
      hp: Math.round(baseHp * 1.45),
      atk: Math.round(baseAtk * 0.96),
      def: Math.round(baseDef * 2.35),
      spd: Math.max(80, spd - 12),
      expReward: isPractice ? 0 : Math.round(220 * scale),
      stoneReward: isPractice ? 0 : rewards.stones,
      herbReward: isPractice ? 0 : 8 + safeFloor,
      oreReward: isPractice ? 0 : 8 + safeFloor,
      dropRarity,
      isBoss: true,
      phases: 2,
      mechanic: 'armoredTortoise',
      bossArchetype: 'armoredTortoise',
      initialShieldPct: 0.28,
      mechanicLabel: `${meta.badge}：超高防＋厚盾（破盾破甲前置）`,
      heartTowerFloor: safeFloor,
      isPractice,
      skills: [
        { name: '玄甲重盾', mult: 0.95, effect: 'shield', hint: '凝結 30% 厚盾，建議第 1～2 格放破邪鐘或本命靈寶' },
        { name: '鎮嶽龜撞', mult: 1.38, effect: 'armorBreak', hint: '重壓攻擊並破甲' },
        { name: '龜息盤守', mult: 1.15, hint: '穩定輸出回合，趁破甲期間爆發' },
      ],
    };
  }

  if (archetype === 'thornsPuppet') {
    const meta = HEART_TOWER_BOSS_META.thornsPuppet;
    return {
      id: `ht_${safeFloor}_puppet`,
      name: meta.name,
      title: `問心塔・第 ${safeFloor} 層機制首領${isPractice ? '（演練）' : ''}`,
      hp: Math.round(baseHp * 1.5),
      atk: Math.round(baseAtk * 1.08),
      def: Math.round(baseDef * 1.25),
      spd,
      expReward: isPractice ? 0 : Math.round(240 * scale),
      stoneReward: isPractice ? 0 : rewards.stones,
      herbReward: isPractice ? 0 : 10 + safeFloor,
      oreReward: isPractice ? 0 : 10 + safeFloor,
      dropRarity,
      isBoss: true,
      phases: 2,
      mechanic: 'thornsPuppet',
      bossArchetype: 'thornsPuppet',
      mechanicLabel: `${meta.badge}：隔輪 38% 反傷（護盾／免反／錯峰爆發）`,
      heartTowerFloor: safeFloor,
      isPractice,
      skills: [
        { name: '傀儡試斬', mult: 1.0, hint: '非反震回合，適合全力爆發輸出' },
        { name: '反震荊棘陣', mult: 1.05, effect: 'reflect', hint: '進入 38% 反傷姿態（2 回合），建議護盾或免反招式' },
      ],
    };
  }

  if (archetype === 'bloodFiend') {
    const meta = HEART_TOWER_BOSS_META.bloodFiend;
    return {
      id: `ht_${safeFloor}_fiend`,
      name: meta.name,
      title: `問心塔・第 ${safeFloor} 層機制首領${isPractice ? '（演練）' : ''}`,
      hp: Math.round(baseHp * 1.55),
      atk: Math.round(baseAtk * 1.18),
      def: Math.round(baseDef * 1.05),
      spd: spd + 10,
      expReward: isPractice ? 0 : Math.round(260 * scale),
      stoneReward: isPractice ? 0 : rewards.stones,
      herbReward: isPractice ? 0 : 12 + safeFloor,
      oreReward: isPractice ? 0 : 10 + safeFloor,
      dropRarity,
      isBoss: true,
      phases: 2,
      mechanic: 'bloodFiend',
      bossArchetype: 'bloodFiend',
      mechanicLabel: `${meta.badge}：命中無盾目標吸血 55%（護盾／禁療反制）`,
      heartTowerFloor: safeFloor,
      isPractice,
      skills: [
        { name: '血煞噬心爪', mult: 1.32, effect: 'lifesteal', hint: '無護盾時將吸血 55%，請保持護盾或施加【禁療】' },
        { name: '魔血裂體', mult: 1.48, effect: 'lifesteal', hint: '高傷噬血斬，護盾吸收即可阻斷吸血' },
      ],
    };
  }

  // Standard floor
  const regName = REGULAR_NAMES[(safeFloor - 1) % REGULAR_NAMES.length] ?? '問心守衛';
  return {
    id: `ht_${safeFloor}`,
    name: `${regName}`,
    title: `問心塔・第 ${safeFloor} 層${isPractice ? '（演練）' : ''}`,
    hp: baseHp,
    atk: baseAtk,
    def: baseDef,
    spd,
    expReward: isPractice ? 0 : Math.round(140 * scale),
    stoneReward: isPractice ? 0 : rewards.stones,
    herbReward: isPractice ? 0 : 3 + Math.floor(safeFloor / 2),
    oreReward: isPractice ? 0 : 3 + Math.floor(safeFloor / 2),
    dropRarity,
    isBoss: false,
    phases: 1,
    mechanic: 'none',
    heartTowerFloor: safeFloor,
    isPractice,
    skills: [
      { name: '試煉重擊', mult: 1.3, effect: 'armorBreak', hint: '蓄力重擊，可用護盾承傷' },
    ],
  };
}
