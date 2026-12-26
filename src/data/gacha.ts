import {
  TaixuGachaState,
  TaixuPoolItemDef,
  TaixuPullResult,
  TaixuTier,
} from '../types/game';

export const TAIXU_PURPLE_PITY_LIMIT = 10;
export const TAIXU_IMMORTAL_PITY_LIMIT = 50;

export const TAIXU_COST_SINGLE_TICKET = 1;
export const TAIXU_COST_TEN_TICKET = 10;
export const TAIXU_COST_SINGLE_STONES = 1800;
export const TAIXU_COST_TEN_STONES = 16200;

export const TAIXU_BANNER_META = {
  id: 'taixu_star_abyss',
  title: '太虛仙閣・紅蓮星淵祭',
  subtitle: '限定霓裳 × 太古遺寶 × 至高渡劫丹限時降臨',
  tagline: '十抽必得靈品（紫），五十抽必出當期仙品（紅金）至寶或絕世霓裳！',
  cycleDays: 14,
  purpleRateLabel: '16.5%（10 抽保底）',
  redGoldRateLabel: '2.8%（50 抽保底當期大獎）',
  qingRateLabel: '80.7%',
};

export const TAIXU_TIER_VISUALS: Record<
  TaixuTier,
  {
    label: string;
    color: string;
    bg: string;
    border: string;
    glowClass: string;
    sealText: string;
  }
> = {
  qing: {
    label: '玄清・青光',
    color: '#1f6466',
    bg: 'linear-gradient(155deg, #edf6f3 0%, #d8eae4 100%)',
    border: '#3e857e',
    glowClass: 'taixu-glow-qing',
    sealText: '青',
  },
  purple: {
    label: '靈品・紫氣',
    color: '#5c2b82',
    bg: 'linear-gradient(155deg, #f5ecfb 0%, #e5d2f5 100%)',
    border: '#8246b5',
    glowClass: 'taixu-glow-purple',
    sealText: '紫',
  },
  redGold: {
    label: '仙品・紅金大獎',
    color: '#8f2217',
    bg: 'linear-gradient(145deg, #fff5dc 0%, #f9d8aa 48%, #f3be9e 100%)',
    border: '#c97a28',
    glowClass: 'taixu-glow-redgold',
    sealText: '仙',
  },
};

export const TAIXU_POOL: TaixuPoolItemDef[] = [
  // ==================== 仙品（紅金）當期大獎（8 項） ====================
  {
    id: 'tx_costume_honglian',
    name: '紅蓮業火衣',
    tier: 'redGold',
    rarity: 'saint',
    kind: 'costume',
    typeLabel: '霓裳限定道袍',
    desc: '聖品霓裳閣限定法袍（已有則轉化霓裳錦緞 ×95），五維百分比大幅飆升。',
    isGrand: true,
    costumeId: 'robe_honglian',
  },
  {
    id: 'tx_costume_swords',
    name: '萬劍歸宗劍陣',
    tier: 'redGold',
    rarity: 'saint',
    kind: 'costume',
    typeLabel: '霓裳限定背飾',
    desc: '聖品八劍環侍法相（已有則轉化霓裳錦緞 ×95），攻伐與暴傷極致增幅。',
    isGrand: true,
    costumeId: 'back_thousand_swords',
  },
  {
    id: 'tx_costume_compass',
    name: '太古星辰羅盤',
    tier: 'redGold',
    rarity: 'chaos',
    kind: 'costume',
    typeLabel: '霓裳混沌靈陣',
    desc: '混沌品級周天星斗靈陣（已有則轉化霓裳錦緞 ×145），全屬性躍升。',
    isGrand: true,
    costumeId: 'aura_taigu_compass',
  },
  {
    id: 'tx_costume_lotus',
    name: '九品創世金蓮',
    tier: 'redGold',
    rarity: 'primordial',
    kind: 'costume',
    typeLabel: '霓裳鴻蒙法相',
    desc: '鴻蒙品級至高背飾（已有則轉化霓裳錦緞 ×220），風華與修煉共鳴極境。',
    isGrand: true,
    costumeId: 'back_jiupin_lotus',
  },
  {
    id: 'tx_treasure_pangu',
    name: '盤古開天斧殘片',
    tier: 'redGold',
    rarity: 'primordial',
    kind: 'treasure',
    typeLabel: '鴻蒙永久古寶',
    desc: '收錄永久生效全百分比加成古寶；重覆自動轉化為升星碎片。',
    isGrand: true,
    treasureId: 'tr_pangu_axe',
  },
  {
    id: 'tx_treasure_zhuxian',
    name: '誅仙古劍',
    tier: 'redGold',
    rarity: 'chaos',
    kind: 'treasure',
    typeLabel: '混沌永久古寶',
    desc: '太古劍陣核心神劍（重覆轉化碎片），解鎖套裝可奪混沌稱號《太古藏鋒》。',
    isGrand: true,
    treasureId: 'tr_zhuxian_sword',
  },
  {
    id: 'tx_treasure_hetu',
    name: '河圖洛書',
    tier: 'redGold',
    rarity: 'chaos',
    kind: 'treasure',
    typeLabel: '混沌永久古寶',
    desc: '演繹周天星斗之上古奇書，永久大幅提升吐納修煉與五維百分比。',
    isGrand: true,
    treasureId: 'tr_hetu_luoshu',
  },
  {
    id: 'tx_pill_chuangshi_bundle',
    name: '創世道源渡劫匣',
    tier: 'redGold',
    rarity: 'primordial',
    kind: 'tribulationPill',
    typeLabel: '至高渡劫神丹',
    desc: '內含【創世道源丹】×2 與【渡劫仙丹】×3，破境成功率暴增並護持道基。',
    isGrand: true,
    pillId: 'pill_chuangshi',
    amount: 2,
    bonusTribulationPills: 3,
  },

  // ==================== 靈品（紫）精選好禮（9 項） ====================
  {
    id: 'tx_costume_yuyi',
    name: '霓裳羽衣',
    tier: 'purple',
    rarity: 'immortal',
    kind: 'costume',
    typeLabel: '仙品霓裳道袍',
    desc: '九天月華織就之限定仙衣（已有轉化霓裳錦緞 ×42）。',
    costumeId: 'robe_yuyi',
  },
  {
    id: 'tx_costume_qinglian_wheel',
    name: '旋轉青蓮法輪',
    tier: 'purple',
    rarity: 'immortal',
    kind: 'costume',
    typeLabel: '仙品霓裳法相',
    desc: '碧玉青蓮雙環背飾（已有轉化霓裳錦緞 ×42）。',
    costumeId: 'back_qinglian_wheel',
  },
  {
    id: 'tx_treasure_bagua',
    name: '太上八卦爐',
    tier: 'purple',
    rarity: 'mythic',
    kind: 'treasure',
    typeLabel: '神品古寶',
    desc: '乾坤丹道古寶，永久提升攻擊、氣血與吐納效率。',
    treasureId: 'tr_bagua_furnace',
  },
  {
    id: 'tx_treasure_kunlun',
    name: '崑崙昊天鏡',
    tier: 'purple',
    rarity: 'immortal',
    kind: 'treasure',
    typeLabel: '仙品古寶',
    desc: '洞照諸天之古鏡，永久提升五維百分比與掉落率。',
    treasureId: 'tr_kunlun_mirror',
  },
  {
    id: 'tx_treasure_puti',
    name: '菩提妙樹枝',
    tier: 'purple',
    rarity: 'legendary',
    kind: 'treasure',
    typeLabel: '天品古寶',
    desc: '一葉一菩提，永久加快靈氣吐納速率。',
    treasureId: 'tr_puti_branch',
  },
  {
    id: 'tx_pill_tianji',
    name: '天機渡劫丹 ×2',
    tier: 'purple',
    rarity: 'saint',
    kind: 'tribulationPill',
    typeLabel: '仙階破境丹',
    desc: '突破成功率 +40%，失敗僅損耗極微修為（另贈渡劫仙丹 ×1）。',
    pillId: 'pill_tianji',
    amount: 2,
    bonusTribulationPills: 1,
  },
  {
    id: 'tx_pill_taiyi',
    name: '太乙仙丹 ×2',
    tier: 'purple',
    rarity: 'saint',
    kind: 'expPill',
    typeLabel: '仙階修為丹',
    desc: '服之可得大量境界修為，助道友飛速衝關。',
    pillId: 'pill_taiyi',
    amount: 2,
  },
  {
    id: 'tx_xianyuan_box_purple',
    name: '九霄同心仙緣禮盒',
    tier: 'purple',
    rarity: 'immortal',
    kind: 'xianYuanGift',
    typeLabel: '仙緣好感禮盒',
    desc: '立即為目前同修或首位仙友增加好感度 +40，並附贈 2,800 靈石。',
    affectionGain: 40,
    amount: 2800,
  },
  {
    id: 'tx_pill_wudao_2',
    name: '紫微悟道丹 ×2',
    tier: 'purple',
    rarity: 'mythic',
    kind: 'expPill',
    typeLabel: '悟道增益丹',
    desc: '10 分鐘內吐納與閉關修煉速度 +120%。',
    pillId: 'pill_wudao_2',
    amount: 2,
  },

  // ==================== 玄清（青）修道資糧（6 項） ====================
  {
    id: 'tx_pill_jiuzhuan',
    name: '九轉金丹 ×2',
    tier: 'qing',
    rarity: 'immortal',
    kind: 'expPill',
    typeLabel: '修為靈丹',
    desc: '凝練九次之靈丹，可於丹房服用大幅增加修為。',
    pillId: 'pill_jiuzhuan',
    amount: 2,
  },
  {
    id: 'tx_pill_juqi',
    name: '聚氣丹 ×4',
    tier: 'qing',
    rarity: 'uncommon',
    kind: 'expPill',
    typeLabel: '修為靈丹',
    desc: '基礎聚氣修為丹藥，隨時補充靈氣積累。',
    pillId: 'pill_juqi',
    amount: 4,
  },
  {
    id: 'tx_pill_pojing',
    name: '護脈破境丹 ×3',
    tier: 'qing',
    rarity: 'rare',
    kind: 'tribulationPill',
    typeLabel: '破境丹藥',
    desc: '突破成功率 +25%，失敗修為損耗減半。',
    pillId: 'pill_pojing',
    amount: 3,
  },
  {
    id: 'tx_xianyuan_box_qing',
    name: '青竹香囊仙緣盒',
    tier: 'qing',
    rarity: 'rare',
    kind: 'xianYuanGift',
    typeLabel: '仙緣好感禮盒',
    desc: '為仙友增添好感度 +16，心意綿長。',
    affectionGain: 16,
    amount: 800,
  },
  {
    id: 'tx_treasure_sunmoon',
    name: '陰陽芭蕉扇',
    tier: 'qing',
    rarity: 'legendary',
    kind: 'treasure',
    typeLabel: '傳世古寶',
    desc: '古寶「陰陽芭蕉扇」（已有自動轉化升星碎片）。',
    treasureId: 'tr_sun_moon_fan',
  },
  {
    id: 'tx_stones_pack',
    name: '太虛靈脈結晶 ×3,200',
    tier: 'qing',
    rarity: 'uncommon',
    kind: 'spiritStones',
    typeLabel: '靈石資糧',
    desc: '蘊含純淨靈氣的結晶，直接轉化為 3,200 靈石。',
    amount: 3200,
  },
];

export const TAIXU_POOL_BY_TIER: Record<TaixuTier, TaixuPoolItemDef[]> = {
  redGold: TAIXU_POOL.filter((i) => i.tier === 'redGold'),
  purple: TAIXU_POOL.filter((i) => i.tier === 'purple'),
  qing: TAIXU_POOL.filter((i) => i.tier === 'qing'),
};

export function createInitialTaixuGachaState(): TaixuGachaState {
  return {
    pulls: 0,
    pityPurple: TAIXU_PURPLE_PITY_LIMIT,
    pityImmortal: TAIXU_IMMORTAL_PITY_LIMIT,
    grandWins: 0,
    history: [],
  };
}

export function sanitizeTaixuGachaState(
  raw: Partial<TaixuGachaState> | null | undefined
): TaixuGachaState {
  const base = createInitialTaixuGachaState();
  if (!raw || typeof raw !== 'object') return base;
  const pityPurple =
    typeof raw.pityPurple === 'number' && Number.isFinite(raw.pityPurple)
      ? Math.max(1, Math.min(TAIXU_PURPLE_PITY_LIMIT, Math.round(raw.pityPurple)))
      : base.pityPurple;
  const pityImmortal =
    typeof raw.pityImmortal === 'number' && Number.isFinite(raw.pityImmortal)
      ? Math.max(1, Math.min(TAIXU_IMMORTAL_PITY_LIMIT, Math.round(raw.pityImmortal)))
      : base.pityImmortal;
  return {
    pulls:
      typeof raw.pulls === 'number' && Number.isFinite(raw.pulls)
        ? Math.max(0, Math.round(raw.pulls))
        : 0,
    pityPurple,
    pityImmortal,
    grandWins:
      typeof raw.grandWins === 'number' && Number.isFinite(raw.grandWins)
        ? Math.max(0, Math.round(raw.grandWins))
        : 0,
    history: Array.isArray(raw.history) ? raw.history.slice(0, 30) : [],
  };
}

export function performTaixuGachaPulls(
  count: number,
  currentState: TaixuGachaState,
  rng: () => number = Math.random
): {
  results: TaixuPullResult[];
  nextState: TaixuGachaState;
} {
  let pityPurple = Math.max(1, currentState.pityPurple);
  let pityImmortal = Math.max(1, currentState.pityImmortal);
  let grandWins = currentState.grandWins;
  let pulls = currentState.pulls;
  const history = [...(currentState.history ?? [])];
  const results: TaixuPullResult[] = [];

  const redGoldPool = TAIXU_POOL_BY_TIER.redGold;
  const purplePool = TAIXU_POOL_BY_TIER.purple;
  const qingPool = TAIXU_POOL_BY_TIER.qing;

  for (let i = 0; i < count; i++) {
    pulls += 1;
    pityPurple -= 1;
    pityImmortal -= 1;
    const roll = rng();

    let tier: TaixuTier;
    let wasPity = false;
    if (pityImmortal <= 0) {
      tier = 'redGold';
      wasPity = true;
    } else if (roll < 0.028) {
      tier = 'redGold';
    } else if (pityPurple <= 0) {
      tier = 'purple';
      wasPity = true;
    } else if (roll < 0.193) {
      tier = 'purple';
    } else {
      tier = 'qing';
    }

    if (tier === 'redGold') {
      pityImmortal = TAIXU_IMMORTAL_PITY_LIMIT;
      pityPurple = TAIXU_PURPLE_PITY_LIMIT;
      grandWins += 1;
    } else if (tier === 'purple') {
      pityPurple = TAIXU_PURPLE_PITY_LIMIT;
    }

    const pool =
      tier === 'redGold' ? redGoldPool : tier === 'purple' ? purplePool : qingPool;
    const picked = pool[Math.floor(rng() * pool.length)] ?? pool[0];

    results.push({
      uid: `tx_${pulls}_${i}_${Math.floor(rng() * 1e6)}`,
      itemId: picked.id,
      name: picked.name,
      tier: picked.tier,
      rarity: picked.rarity,
      kind: picked.kind,
      typeLabel: picked.typeLabel,
      desc: picked.desc,
      isGrand: tier === 'redGold',
      wasPity,
    });

    history.unshift({ name: picked.name, tier: picked.tier, at: Date.now() });
  }

  return {
    results,
    nextState: {
      pulls,
      pityPurple,
      pityImmortal,
      grandWins,
      history: history.slice(0, 30),
    },
  };
}
