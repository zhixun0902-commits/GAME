import { PveModeDef, WorldEnemy, EnemyIntent } from '../types/game';

export const DEMON_ARRAY_DAILY_LIMIT = 3;

export const PVE_MODES: PveModeDef[] = [
  {
    id: 'tower',
    name: '無盡妖塔',
    minRealmIndex: 4,
    minRealmLabel: '練氣期',
    subtitle: '逐層攀登 · 每 10 層鎮塔妖王',
    mechanicTag: '逐層試煉',
    description: '塔內封印無數妖邪，每突破 10 層將遭遇具備重擊與破甲機制的鎮塔妖王。',
    rewardsLabel: '海量靈石 · 淬煉石 · 升星石',
    accent: '#2d6a62',
  },
  {
    id: 'heartTower',
    name: '問心塔',
    minRealmIndex: 4,
    minRealmLabel: '練氣期',
    subtitle: '機制試煉 · 每 5 層獨特首領（首通獎勵）',
    mechanicTag: '出手軸考驗',
    description: '以六格神通×法寶出手軸破局：玄甲古龜（厚盾重甲）、反震傀儡（隔輪反傷）、血煞魔修（無盾噬血）。',
    rewardsLabel: '靈石 · 尋仙星砂 · 神品碎片 · 悟道點',
    accent: '#b83a2d',
  },
  {
    id: 'demonArray',
    name: '上古鎖妖陣',
    minRealmIndex: 8,
    minRealmLabel: '築基期',
    subtitle: `每日限戰 ${DEMON_ARRAY_DAILY_LIMIT} 次 · 菁英頭目`,
    mechanicTag: '護盾／狂暴',
    description: '輪替鎮壓「赤焰魔猿」與「寒霜蛟龍」。魔猿擅長凝罡護盾，蛟龍殘血狂暴增傷，需搭配破甲、震暈與護盾功法應對。',
    rewardsLabel: '升星石 · 功法殘卷 · 高階法寶',
    accent: '#a84a2d',
  },
  {
    id: 'worldBoss',
    name: '世界妖獸・洪荒巨擘',
    minRealmIndex: 12,
    minRealmLabel: '金丹期',
    subtitle: '三階段血條 · 傷害里程碑',
    mechanicTag: '多階段首領',
    description: '吞天墨蛟盤踞鴻蒙雲海，具備三階段變身血條。依單次戰鬥造成的總傷害解鎖里程碑大獎。',
    rewardsLabel: '神品碎片 · 仙玉 · 尋仙令',
    accent: '#8f6514',
  },
  {
    id: 'tribulation',
    name: '九霄天劫試煉',
    minRealmIndex: 16,
    minRealmLabel: '元嬰期',
    subtitle: '高難雷劫 · 防禦抗性考驗',
    mechanicTag: '紫霄雷罰',
    description: '九霄紫微雷尊降下連環劫雷，專驗修士護體與續航。通關可獲稀有「渡劫仙丹」與高階功法殘卷。',
    rewardsLabel: '渡劫仙丹 · 功法殘卷 · 破境丹',
    accent: '#5b4b6e',
  },
  {
    id: 'outerDemon',
    name: '域外天魔入侵',
    minRealmIndex: 20,
    minRealmLabel: '化神期',
    subtitle: '終局強敵 · 專屬成就稱號',
    mechanicTag: '天魔蝕道',
    description: '裂隙外降臨的滅世魔主，兼備魔盾、狂暴與滅魂重擊。擊敗可奪神品進階素材並刻下專屬仙史成就。',
    rewardsLabel: '神品碎片 · 神品法寶 · 專屬成就',
    accent: '#8f291e',
  },
];

export const DEMON_ARRAY_BOSSES = [
  {
    id: 'demon_ape',
    name: '赤焰魔猿',
    title: '上古鎖妖陣・炎獄妖將',
    mechanicSummary: '每 2 回合凝聚【炎罡護盾】，擅長灼燒重擊（建議破甲擊破）',
  },
  {
    id: 'demon_dragon',
    name: '寒霜蛟龍',
    title: '上古鎖妖陣・冰淵蛟尊',
    mechanicSummary: '氣血低於 50% 觸發【狂暴增傷 +40%】並施展寒淵碎甲（建議震暈打斷）',
  },
] as const;

export const WORLD_BOSS_MILESTONES = [
  {
    id: 'wb_1000',
    damage: 1000,
    label: '單場 1,000 傷害',
    rewards: { jade: 200, stones: 5000, starUpStones: 5 },
  },
  {
    id: 'wb_3500',
    damage: 3500,
    label: '單場 3,500 傷害',
    rewards: { jade: 480, stones: 12000, tickets: 5, starUpStones: 10 },
  },
  {
    id: 'wb_8000',
    damage: 8000,
    label: '單場 8,000 傷害',
    rewards: { jade: 880, mythicShards: 3, tickets: 8 },
  },
  {
    id: 'wb_20000',
    damage: 20000,
    label: '單場 2 萬傷害',
    rewards: { jade: 1680, mythicShards: 5, skillScrolls: 15 },
  },
  {
    id: 'wb_50000',
    damage: 50000,
    label: '單場 5 萬傷害',
    rewards: { jade: 3280, mythicShards: 10, equipRarity: 'mythic' as const },
  },
];

export const OUTER_DEMON_ACHIEVEMENTS = [
  {
    id: 'ach_demon_1',
    clearsRequired: 1,
    name: '域外斬魔',
    titleReward: '斬魔真君',
    desc: '首度擊敗域外天魔主',
  },
  {
    id: 'ach_demon_3',
    clearsRequired: 3,
    name: '護界柱石',
    titleReward: '萬界鎮魔尊',
    desc: '累計擊破域外天魔 3 次',
  },
  {
    id: 'ach_demon_5',
    clearsRequired: 5,
    name: '諸天絕響',
    titleReward: '天魔破滅道祖',
    desc: '累計擊破域外天魔 5 次',
  },
];

const TOWER_FLOOR_BOSS_NAMES = [
  '萬妖鎮塔尊者',
  '九幽玄蛇王',
  '太古石魔君',
  '血煞修羅將',
  '玄冥白骨帝',
];

export function buildTowerEnemy(floor: number): WorldEnemy {
  const isKingFloor = floor % 10 === 0;
  const scale = Math.pow(1.2, floor - 1);
  const kingMult = isKingFloor ? 1.85 : 1;
  const bossName = TOWER_FLOOR_BOSS_NAMES[Math.floor((floor / 10 - 1) % TOWER_FLOOR_BOSS_NAMES.length)] ?? '萬妖鎮塔尊者';

  return {
    id: `tower_${floor}`,
    name: isKingFloor ? bossName : `第 ${floor} 層守塔妖靈`,
    title: isKingFloor ? `無盡妖塔・第 ${floor} 層鎮塔妖王` : `無盡妖塔・第 ${floor} 層`,
    hp: Math.round(300 * scale * kingMult),
    atk: Math.round(38 * scale * (isKingFloor ? 1.32 : 1)),
    def: Math.round(16 * scale * (isKingFloor ? 1.25 : 1)),
    spd: 100 + floor * 3,
    expReward: Math.round(180 * scale * (isKingFloor ? 2.4 : 1)),
    stoneReward: Math.round(320 * scale * (isKingFloor ? 3.0 : 1)),
    herbReward: 5 + floor * 2,
    oreReward: 4 + floor * 2,
    dropRarity: isKingFloor
      ? floor >= 20
        ? 'mythic'
        : 'immortal'
      : floor >= 15
        ? 'legendary'
        : floor >= 8
          ? 'epic'
          : 'rare',
    isBoss: isKingFloor || floor % 5 === 0,
    phases: isKingFloor ? 2 : 1,
    mechanic: isKingFloor ? 'shield' : 'none',
    mechanicLabel: isKingFloor ? '鎮塔妖王・每 3 回合重擊' : undefined,
    skills: isKingFloor
      ? [
          { name: '鎮塔崩山錘', mult: 1.65, effect: 'armorBreak', hint: '高傷重擊＋破甲，建議開啟護盾' },
          { name: '妖氣凝甲', mult: 1.15, effect: 'shield', hint: '凝聚厚重妖盾，建議破甲擊破' },
        ]
      : [{ name: '妖塔震擊', mult: 1.4, effect: 'armorBreak', hint: '蓄力重擊並附帶破甲' }],
  };
}

export function buildDemonArrayBoss(bossId: 'demon_ape' | 'demon_dragon', realmIndex: number): WorldEnemy {
  const scale = Math.max(1, Math.pow(1.22, Math.max(0, realmIndex - 8)));
  if (bossId === 'demon_ape') {
    return {
      id: 'demon_ape',
      name: '赤焰魔猿',
      title: '上古鎖妖陣・炎獄妖將',
      hp: Math.round(2400 * scale),
      atk: Math.round(165 * scale),
      def: Math.round(78 * scale),
      spd: 122,
      expReward: Math.round(980 * scale),
      stoneReward: Math.round(2200 * scale),
      herbReward: 18,
      oreReward: 24,
      dropRarity: realmIndex >= 16 ? 'immortal' : 'legendary',
      isBoss: true,
      phases: 2,
      mechanic: 'shield',
      mechanicLabel: '護盾機制：凝聚炎罡護盾',
      skills: [
        { name: '炎罡金剛罩', mult: 1.1, effect: 'shield', hint: '凝聚厚實護盾，建議施放破甲技能擊碎' },
        { name: '赤焰裂地拳', mult: 1.68, effect: 'burn', hint: '全體重擊並附加灼燒，建議防禦或回氣' },
      ],
    };
  }
  return {
    id: 'demon_dragon',
    name: '寒霜蛟龍',
    title: '上古鎖妖陣・冰淵蛟尊',
    hp: Math.round(2650 * scale),
    atk: Math.round(180 * scale),
    def: Math.round(86 * scale),
    spd: 130,
    expReward: Math.round(1150 * scale),
    stoneReward: Math.round(2500 * scale),
    herbReward: 22,
    oreReward: 28,
    dropRarity: realmIndex >= 16 ? 'immortal' : 'legendary',
    isBoss: true,
    phases: 2,
    mechanic: 'enrage',
    mechanicLabel: '狂暴機制：半血後攻擊 +40%',
    skills: [
      { name: '霜淵破甲息', mult: 1.55, effect: 'armorBreak', hint: '冰息貫體附帶破甲，建議震暈打斷' },
      { name: '玄冰滅世濤', mult: 1.82, effect: 'stun', hint: '毀滅重擊並震暈，建議開啟護體真罡' },
    ],
  };
}

export function buildWorldBossEnemy(
  realmIndex: number,
  statsMaxHp: number,
  statsAtk: number,
  statsDef: number,
  statsSpd: number
): WorldEnemy {
  const hp = Math.max(12000, Math.round(statsMaxHp * 7.5 + realmIndex * 1800));
  return {
    id: 'boss_taotie',
    name: '吞天墨蛟',
    title: '洪荒巨擘・三階世界妖尊',
    hp,
    atk: Math.max(180, Math.round(statsAtk * 0.78)),
    def: Math.max(70, Math.round(statsDef * 0.6)),
    spd: statsSpd + 12,
    expReward: Math.round(1800 + realmIndex * 650),
    stoneReward: 6800,
    herbReward: 35,
    oreReward: 40,
    dropRarity: 'mythic',
    isBoss: true,
    phases: 3,
    mechanic: 'multiPhase',
    mechanicLabel: '三階段首領：每降 1/3 血量暴走進化',
    skills: [
      { name: '吞雲吐霧', mult: 1.48, effect: 'armorBreak', hint: '施放破甲迷霧，削弱防禦' },
      { name: '墨海狂濤', mult: 1.75, effect: 'burn', hint: '全體墨焰衝擊，建議回血保命' },
      { name: '洪荒巨尾掃', mult: 1.92, effect: 'stun', hint: '高傷絕學重擊，建議護盾或打斷' },
    ],
  };
}

export function buildTribulationEnemy(stage: number, realmIndex: number): WorldEnemy {
  const scale = Math.max(1, Math.pow(1.26, Math.max(0, stage - 1))) * Math.max(1, Math.pow(1.12, Math.max(0, realmIndex - 16)));
  return {
    id: `trib_${stage}`,
    name: '九霄紫微雷尊',
    title: `九霄天劫試煉・第 ${stage} 重劫雷`,
    hp: Math.round(6800 * scale),
    atk: Math.round(440 * scale),
    def: Math.round(210 * scale),
    spd: 148 + stage * 4,
    expReward: Math.round(3800 * scale),
    stoneReward: Math.round(4800 * scale),
    herbReward: 25,
    oreReward: 30,
    dropRarity: stage >= 5 ? 'mythic' : 'immortal',
    isBoss: true,
    phases: 2,
    mechanic: 'thunder',
    mechanicLabel: '雷抗考驗：連環紫霄劫雷（必掉渡劫仙丹）',
    skills: [
      { name: '紫霄九連雷', mult: 1.62, effect: 'stun', hint: '高頻雷擊附帶震暈，考驗防禦與抗性' },
      { name: '天罰滅世印', mult: 1.9, effect: 'armorBreak', hint: '極致單體天劫重擊，務必先開護盾' },
    ],
  };
}

export function buildOuterDemonEnemy(clears: number): WorldEnemy {
  const scale = Math.pow(1.18, Math.min(8, clears));
  return {
    id: `outer_demon_${clears + 1}`,
    name: '虛空噬道魔主',
    title: '域外天魔入侵・終局滅世首領',
    hp: Math.round(24000 * scale),
    atk: Math.round(1150 * scale),
    def: Math.round(520 * scale),
    spd: 175,
    expReward: Math.round(15000 * scale),
    stoneReward: Math.round(18000 * scale),
    herbReward: 50,
    oreReward: 60,
    dropRarity: 'mythic',
    isBoss: true,
    phases: 3,
    mechanic: 'outerDemon',
    mechanicLabel: '天魔蝕道：魔盾＋半血狂暴＋滅魂重擊',
    skills: [
      { name: '噬道魔盾', mult: 1.15, effect: 'shield', hint: '展開域外魔盾吸收傷害，需破甲破解' },
      { name: '虛空裂界斬', mult: 1.85, effect: 'armorBreak', hint: '撕裂防禦的重擊斬殺，建議開啟護體真罡' },
      { name: '滅魂魔瞳', mult: 2.0, effect: 'stun', hint: '終極魔擊並震暈，可用震暈提前打斷' },
    ],
  };
}

export function getEnemyPhaseInfo(hp: number, maxHp: number, totalPhases: number = 1) {
  if (totalPhases <= 1 || maxHp <= 0) {
    return { currentPhase: 1, totalPhases: 1, phasePct: Math.max(0, Math.min(100, Math.round((hp / Math.max(1, maxHp)) * 100))) };
  }
  const safeHp = Math.max(0, Math.min(maxHp, hp));
  const seg = maxHp / totalPhases;
  const currentPhase = Math.max(1, Math.min(totalPhases, Math.ceil(safeHp / seg)));
  const phaseBottom = (currentPhase - 1) * seg;
  const phasePct = safeHp <= 0 ? 0 : Math.max(0, Math.min(100, Math.round(((safeHp - phaseBottom) / seg) * 100)));
  return { currentPhase, totalPhases, phasePct };
}

export function getEnemyNextIntent(
  enemy: WorldEnemy,
  turn: number,
  enemyHp: number,
  enemyMaxHp: number
): EnemyIntent {
  const hpRatio = enemyHp / Math.max(1, enemyMaxHp);
  const isEnraged =
    (enemy.mechanic === 'enrage' || enemy.mechanic === 'outerDemon') && hpRatio <= 0.5;

  if (enemy.skills.length === 0) {
    return {
      name: '妖獸撲擊',
      mult: isEnraged ? 1.4 : 1.0,
      hint: isEnraged ? '狂暴狀態下傷害提升 40%' : '普通攻擊',
      tone: isEnraged ? 'danger' : 'normal',
    };
  }

  // Heart-Questioning Tower (問心塔) deterministic gimmick cycles
  if (enemy.mechanic === 'armoredTortoise') {
    const isShieldTurn = (turn - 1) % 3 === 0;
    if (isShieldTurn) {
      return {
        name: '玄甲重盾',
        mult: 0.95,
        effect: 'shield',
        hint: '凝聚 30% 厚盾並超高防禦，建議第 1～2 格放置破邪鐘／本命靈寶破盾',
        tone: 'shield',
      };
    }
    return {
      name: '鎮嶽龜撞',
      mult: turn % 3 === 2 ? 1.38 : 1.15,
      effect: turn % 3 === 2 ? 'armorBreak' : undefined,
      hint: turn % 3 === 2 ? '重壓並附帶破甲，建議護盾承傷' : '破甲窗口，趁盾破全力輸出',
      tone: turn % 3 === 2 ? 'danger' : 'normal',
    };
  }

  if (enemy.mechanic === 'thornsPuppet') {
    const mod = (turn - 1) % 4;
    const isReflectTurn = mod === 1 || mod === 2;
    if (isReflectTurn) {
      return {
        name: '反震荊棘陣',
        mult: 1.05,
        effect: 'reflect',
        hint: '反傷姿態展開（38% 反傷），建議切換護盾／化煞盤免反或錯開爆發',
        tone: 'reflect',
      };
    }
    return {
      name: '傀儡試斬',
      mult: 1.0,
      hint: '非反震窗口，適合全力爆發輸出',
      tone: 'normal',
    };
  }

  if (enemy.mechanic === 'bloodFiend') {
    const isHeavy = turn % 2 === 0;
    return {
      name: isHeavy ? '魔血裂體' : '血煞噬心爪',
      mult: isHeavy ? 1.48 : 1.32,
      effect: 'lifesteal',
      hint: '命中未持護盾目標將吸血 55%，建議常駐護盾阻斷或施加【禁療】',
      tone: 'danger',
    };
  }

  // Deterministic tactical cycle so players can read and counter the telegraph!
  const cycleIndex = (turn - 1) % enemy.skills.length;
  const shouldTelegraphSkill = enemy.isBoss || turn % 2 === 0;

  if (!shouldTelegraphSkill) {
    return {
      name: '聚氣試探',
      mult: isEnraged ? 1.4 : 1.0,
      hint: isEnraged ? '狂暴增傷中，仍將造成較高傷害' : '下回合施放普通攻擊，適合蓄力輸出',
      tone: isEnraged ? 'danger' : 'normal',
    };
  }

  const sk = enemy.skills[cycleIndex];
  const finalMult = Number((sk.mult * (isEnraged ? 1.4 : 1.0)).toFixed(2));
  const effectNote =
    sk.effect === 'shield'
      ? '將凝聚護盾'
      : sk.effect === 'burn'
        ? '附加灼燒傷害'
        : sk.effect === 'armorBreak'
          ? '削弱防禦（破甲）'
          : sk.effect === 'stun'
            ? '造成震暈控制'
            : '造成高額傷害';

  return {
    name: sk.name,
    mult: finalMult,
    effect: sk.effect,
    hint: `${isEnraged ? '【狂暴】' : ''}${sk.hint ?? `下回合施放【${sk.name}】，${effectNote}`}`,
    tone: sk.effect === 'shield' ? 'shield' : sk.mult >= 1.65 || isEnraged ? 'danger' : 'normal',
  };
}
