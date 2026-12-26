import {
  CultivationPathId,
  GameState,
  XianYuanCompanionDef,
  XianYuanCompanionProgress,
  XianYuanGiftDef,
  XianYuanState,
} from '../types/game';

export const XIAN_YUAN_TALK_AFFECTION_BASE = 12;

export const XIAN_YUAN_GIFTS: XianYuanGiftDef[] = [
  {
    id: 'gift_tea',
    name: '青雲靈茶',
    desc: '清幽靈茗，最適合論道小憩時細品',
    stoneCost: 300,
    affectionGain: 12,
  },
  {
    id: 'gift_hairpin',
    name: '墨玉仙簪',
    desc: '溫潤羊脂墨玉雕琢，蘊含淡淡安神靈氣',
    stoneCost: 1500,
    affectionGain: 60,
  },
  {
    id: 'gift_nectar',
    name: '九霄玉露釀',
    desc: '採朝露與千年靈果釀製，最能滋養道心',
    stoneCost: 6000,
    affectionGain: 250,
  },
];

export const XIAN_YUAN_COMPANIONS: XianYuanCompanionDef[] = [
  {
    id: 'lin_qingxue',
    name: '林清雪',
    title: '青雲師姐',
    emblemChar: '雪',
    portraitUrl: '/xianyuan/lin_qingxue.png',
    themeColor: '#2d6a62',
    themeLabel: '青白素雅',
    themePalette: {
      primary: '#2d6a62',
      secondary: '#7fa89f',
      bgGradient: 'linear-gradient(155deg, #f7faf8 0%, #dcebe5 52%, #b8d5cd 100%)',
      glowRgba: 'rgba(45, 106, 98, 0.28)',
      borderColor: 'rgba(45, 106, 98, 0.45)',
      badgeBg: '#e8f3ef',
    },
    bio: '青雲外門首席師姐，一襲素白青衫常伴竹林晨霧。性情溫婉沉靜，精通引氣吐納與五行調息之道，最賞識專研玄法的同道。',
    unlockRealmIndex: 4, // 練氣初期
    unlockRealmLabel: '練氣初期',
    preferredPaths: ['magic'],
    preferredPathLabel: '法修',
    daoBondAffectionReq: 100,
    bondTitle: '青雲並蒂',
    dualCultivateExpMult: 1.6,
    companionQiBonusPct: 28,
    talkDialogues: [
      '「吐納之道不在於急切貪功，而在心境如止水，一呼一吸皆與林間清氣相應。」',
      '「師弟今日靈脈沉穩許多。若遇瓶頸，不妨來竹亭共品一杯靈茗，再行參悟。」',
      '「青雲峰頂常年雲海翻湧，每每見你打坐不輟，總覺得這漫長仙途也並不孤寂。」',
      '「五行相生如環無端，你我靈力同頻共鳴之際，連周遭天地元氣都溫順了幾分。」',
      '「願以此生道果為誓，他日無論踏入何等仙境，清雪皆願隨君並肩同行。」',
    ],
    dualCultivateLines: [
      '清雪素手輕挽，青白靈霧隨雙人呼吸流轉成太極氣旋，周天靈氣源源湧入丹田！',
      '竹影搖曳間，兩人氣海遙相呼應，吐納速率倍增，心神澄澈無垢！',
    ],
    affectionTiers: [
      { id: 't1', label: '初識', requiredAffection: 20, bonuses: { qiPct: 8, hpPct: 4 } },
      { id: 't2', label: '知己', requiredAffection: 60, bonuses: { qiPct: 12, defPct: 6 } },
      { id: 't3', label: '傾心', requiredAffection: 100, bonuses: { qiPct: 18, atkPct: 6, hpPct: 6 } },
      { id: 't4', label: '三生', requiredAffection: 240, bonuses: { qiPct: 28, defPct: 10, hpPct: 10 } },
    ],
  },
  {
    id: 'ye_gushuang',
    name: '葉孤霜',
    title: '冰魄劍姬',
    emblemChar: '霜',
    portraitUrl: '/xianyuan/ye_gushuang.png',
    themeColor: '#2b5f8f',
    themeLabel: '冰藍寒霜',
    themePalette: {
      primary: '#2b5f8f',
      secondary: '#7eb2db',
      bgGradient: 'linear-gradient(155deg, #f4f8fc 0%, #dbe9f6 52%, #b5d1eb 100%)',
      glowRgba: 'rgba(43, 95, 143, 0.30)',
      borderColor: 'rgba(43, 95, 143, 0.45)',
      badgeBg: '#e7f0fa',
    },
    bio: '雪嶺劍閣冷豔劍修，背負冰魄玄劍獨行江湖。言語寡淡卻重情重義，唯對劍意凌厲、寧折不彎的劍道修士青眼有加。',
    unlockRealmIndex: 8, // 築基初期
    unlockRealmLabel: '築基初期',
    preferredPaths: ['sword'],
    preferredPathLabel: '劍修',
    daoBondAffectionReq: 120,
    bondTitle: '雙劍合璧',
    dualCultivateExpMult: 1.85,
    companionQiBonusPct: 25,
    talkDialogues: [
      '「劍出如霜落九天，猶豫半分便失了鋒芒。你的眼神，倒有幾分真劍客的決絕。」',
      '「雪嶺千年不化，正適合淬鍊劍心。今日陪我試劍三十招，讓我看看你的破綻。」',
      '「世人皆畏我劍氣森寒，唯獨你敢近身接我三尺寒鋒……倒不算蠢。」',
      '「劍骨既成，萬法皆可一劍破之。若有人攔你仙途，我手中冰魄先不答應。」',
      '「從今往後，你的劍意所指，便是我葉孤霜劍鋒所向。」',
    ],
    dualCultivateLines: [
      '兩道凌厲劍氣交匯盤旋，凝成冰藍劍蓮虛影，劍意反哺經脈，修為暴漲！',
      '孤霜收劍入鞘，一縷純淨寒冰本源靈氣渡入你識海，劍心通明更勝往昔！',
    ],
    affectionTiers: [
      { id: 't1', label: '初識', requiredAffection: 25, bonuses: { atkPct: 8, critPct: 0.02 } },
      { id: 't2', label: '知己', requiredAffection: 70, bonuses: { atkPct: 12, critDmgPct: 14 } },
      { id: 't3', label: '傾心', requiredAffection: 120, bonuses: { atkPct: 18, critPct: 0.04, critDmgPct: 20 } },
      { id: 't4', label: '三生', requiredAffection: 280, bonuses: { atkPct: 26, critPct: 0.05, qiPct: 12 } },
    ],
  },
  {
    id: 'su_muyao',
    name: '蘇沐瑤',
    title: '丹霞靈女',
    emblemChar: '瑤',
    portraitUrl: '/xianyuan/su_muyao.png',
    themeColor: '#b83a2d',
    themeLabel: '翡翠丹紅',
    themePalette: {
      primary: '#b83a2d',
      secondary: '#2d7a61',
      bgGradient: 'linear-gradient(155deg, #fbf7ee 0%, #e1efe5 50%, #f5dcd6 100%)',
      glowRgba: 'rgba(184, 58, 45, 0.28)',
      borderColor: 'rgba(45, 122, 97, 0.48)',
      badgeBg: '#faece8',
    },
    bio: '丹霞谷千年不遇的藥靈聖體，手執碧玉丹壺，能聞藥香而定生死。尤善護脈固本之術，最偏愛體魄堅韌或慈悲修禪的修士。',
    unlockRealmIndex: 12, // 金丹初期
    unlockRealmLabel: '金丹初期',
    preferredPaths: ['body', 'buddha'],
    preferredPathLabel: '體修 / 佛修',
    daoBondAffectionReq: 150,
    bondTitle: '丹心相照',
    dualCultivateExpMult: 2.05,
    companionQiBonusPct: 30,
    talkDialogues: [
      '「修行如煉丹，火候太猛則傷脈，過緩則難成丹。你近日氣血醇厚，根基紮得極好呢。」',
      '「這枚蘊含生機的九轉碧蓮露我留了好久，旁人求都求不來，你可要乖乖喝下。」',
      '「天劫雖兇險，但只要沐瑤在旁以碧玉葫蘆替你護住心脈，定能化險為夷。」',
      '「體修之剛與禪定之靜皆是大道正途，在你們身上總能看見最純粹的生機。」',
      '「願為君守爐煉丹，護君每一次破境渡劫，歲歲年年皆無恙。」',
    ],
    dualCultivateLines: [
      '碧玉丹壺灑下漫天翠金藥霧，溫潤藥力洗伐經脈，突破壁壘悄然鬆動！',
      '沐瑤輕點靈訣，丹霞紫氣與己身氣血水乳交融，生生不息間修為大進！',
    ],
    affectionTiers: [
      { id: 't1', label: '初識', requiredAffection: 30, bonuses: { hpPct: 10, breakthroughBonus: 0.02 } },
      { id: 't2', label: '知己', requiredAffection: 85, bonuses: { hpPct: 16, defPct: 10, breakthroughBonus: 0.03 } },
      { id: 't3', label: '傾心', requiredAffection: 150, bonuses: { hpPct: 22, defPct: 14, breakthroughBonus: 0.04 } },
      { id: 't4', label: '三生', requiredAffection: 320, bonuses: { hpPct: 30, qiPct: 16, breakthroughBonus: 0.05 } },
    ],
  },
  {
    id: 'luo_li',
    name: '洛璃',
    title: '幽冥聖女',
    emblemChar: '璃',
    portraitUrl: '/xianyuan/luo_li.png',
    themeColor: '#6b337e',
    themeLabel: '玄墨魅紫',
    themePalette: {
      primary: '#6b337e',
      secondary: '#a16bc0',
      bgGradient: 'linear-gradient(155deg, #f5eff8 0%, #e4d4ee 52%, #cbb0df 100%)',
      glowRgba: 'rgba(107, 51, 126, 0.34)',
      borderColor: 'rgba(107, 51, 126, 0.48)',
      badgeBg: '#f2e8f6',
    },
    bio: '九幽魔宮當代聖女，執黑蓮團扇立於幽夜月華之下。亦正亦邪、行事果決，唯有敢破陳規、嗜戰奪魂的魔修方能入她法眼。',
    unlockRealmIndex: 16, // 元嬰初期
    unlockRealmLabel: '元嬰初期',
    preferredPaths: ['demon'],
    preferredPathLabel: '魔修',
    daoBondAffectionReq: 180,
    bondTitle: '幽冥共誓',
    dualCultivateExpMult: 2.35,
    companionQiBonusPct: 34,
    talkDialogues: [
      '「世間所謂正邪，不過勝者書寫的規矩。你身上這股桀驁不馴的氣息，我很喜歡。」',
      '「九幽黑蓮千年一綻，可吞日月精華反哺己身。來，與我共修這卷幽冥秘法。」',
      '「那些名門正派嘴上仁義道德，背地裏還不是覬覦機緣？不如隨我痛快戰上一場。」',
      '「元嬰既成，神魂離體亦無所畏。若有宵小敢傷你分毫，我便讓他們神魂俱滅。」',
      '「天地若不容我們，那便攜手踏碎這方天道，共登永夜之巔！」',
    ],
    dualCultivateLines: [
      '幽紫冥霧化作雙生黑蓮綻放，霸道靈力奔湧周天，雙修掠奪天地精氣！',
      '洛璃執扇輕掩朱唇，九幽本源魂力渡入丹田，殺伐與吸血之道更上一層！',
    ],
    affectionTiers: [
      { id: 't1', label: '初識', requiredAffection: 35, bonuses: { atkPct: 10, lifestealPct: 3 } },
      { id: 't2', label: '知己', requiredAffection: 100, bonuses: { atkPct: 16, critDmgPct: 18, lifestealPct: 4 } },
      { id: 't3', label: '傾心', requiredAffection: 180, bonuses: { atkPct: 24, critDmgPct: 25, lifestealPct: 5 } },
      { id: 't4', label: '三生', requiredAffection: 380, bonuses: { atkPct: 30, qiPct: 18, lifestealPct: 6 } },
    ],
  },
  {
    id: 'yun_nichang',
    name: '雲霓裳',
    title: '九天仙子',
    emblemChar: '霓',
    portraitUrl: '/xianyuan/yun_nichang.png',
    themeColor: '#a67c33',
    themeLabel: '金白仙霞',
    themePalette: {
      primary: '#a67c33',
      secondary: '#e0b861',
      bgGradient: 'linear-gradient(155deg, #fffdf6 0%, #f7ebd0 52%, #ebd094 100%)',
      glowRgba: 'rgba(166, 124, 51, 0.36)',
      borderColor: 'rgba(166, 124, 51, 0.55)',
      badgeBg: '#fbf3de',
    },
    bio: '居於九霄瑤池之上的絕代真仙，身披金鳳霞帔、足踏祥雲仙光。早已超脫流派之分，唯破界飛升證道真仙者方有資格與之論道。',
    unlockRealmIndex: 44, // 真仙初期
    unlockRealmLabel: '真仙初期',
    preferredPaths: 'all',
    preferredPathLabel: '全流派適用',
    daoBondAffectionReq: 220,
    bondTitle: '九天雙仙',
    dualCultivateExpMult: 3.2,
    companionQiBonusPct: 48,
    talkDialogues: [
      '「能自下界凡塵一路破關飛升至此，道友這份道心與毅力，放眼九天亦屬罕見。」',
      '「法、劍、體、魔、佛，萬道殊途同歸。在你身上，我彷彿看見了混沌初開時的靈光。」',
      '「瑤池仙露雖能延年益壽，卻不及與知音對弈論道、共望星海萬年來得自在。」',
      '「真仙之上尚有仙帝道祖、乃至混元無極。此去長路漫漫，可願由霓裳陪你走過？」',
      '「金霞織夢，仙道長存。願與君結為九天雙仙，俯瞰億萬星河，大道永恆！」',
    ],
    dualCultivateLines: [
      '九天仙霞垂落化作金色道蓮，周身全屬性法則齊鳴共震，修為節節攀升！',
      '雲霓裳袖舞金鳳祥雲，太初仙氣匯入神魂，五維根本與仙道感悟同時圓滿！',
    ],
    affectionTiers: [
      { id: 't1', label: '初識', requiredAffection: 40, bonuses: { allStatPct: 12, qiPct: 15 } },
      { id: 't2', label: '知己', requiredAffection: 120, bonuses: { allStatPct: 18, qiPct: 22, critDmgPct: 20 } },
      { id: 't3', label: '傾心', requiredAffection: 220, bonuses: { allStatPct: 25, qiPct: 30, breakthroughBonus: 0.04 } },
      { id: 't4', label: '三生', requiredAffection: 450, bonuses: { allStatPct: 35, qiPct: 45, critDmgPct: 35 } },
    ],
  },
];

export const XIAN_YUAN_BY_ID: Record<string, XianYuanCompanionDef> = XIAN_YUAN_COMPANIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, XianYuanCompanionDef>
);

export function createInitialXianYuanState(): XianYuanState {
  const companions: Record<string, XianYuanCompanionProgress> = {};
  for (const c of XIAN_YUAN_COMPANIONS) {
    companions[c.id] = {
      affection: 0,
      isDaoCompanion: false,
      talkedToday: false,
      dualCultivatedToday: false,
      lastDialogueIndex: 0,
    };
  }
  return {
    companions,
    activeCompanionId: null,
  };
}

export function sanitizeXianYuanState(raw: unknown): XianYuanState {
  const base = createInitialXianYuanState();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<XianYuanState>;
  const incomingCompanions =
    obj.companions && typeof obj.companions === 'object' ? obj.companions : {};

  for (const def of XIAN_YUAN_COMPANIONS) {
    const entry = (incomingCompanions as Record<string, Partial<XianYuanCompanionProgress>>)[def.id];
    if (entry && typeof entry === 'object') {
      base.companions[def.id] = {
        affection: Math.max(0, Number(entry.affection) || 0),
        isDaoCompanion: Boolean(entry.isDaoCompanion),
        talkedToday: Boolean(entry.talkedToday),
        dualCultivatedToday: Boolean(entry.dualCultivatedToday),
        lastDialogueIndex: Math.max(0, Math.floor(Number(entry.lastDialogueIndex) || 0)),
      };
    }
  }

  const candidateId = typeof obj.activeCompanionId === 'string' ? obj.activeCompanionId : null;
  if (candidateId && base.companions[candidateId]?.isDaoCompanion) {
    base.activeCompanionId = candidateId;
  } else {
    base.activeCompanionId = null;
  }
  return base;
}

export function isCompanionUnlocked(
  def: XianYuanCompanionDef,
  realmIndex: number,
  unlockAllEvents = false
): boolean {
  return unlockAllEvents || realmIndex >= def.unlockRealmIndex;
}

export function isCompanionPathPreferred(
  def: XianYuanCompanionDef,
  cultivationPath: CultivationPathId | null | undefined
): boolean {
  if (def.preferredPaths === 'all') return true;
  if (!cultivationPath) return false;
  return def.preferredPaths.includes(cultivationPath);
}

export interface XianYuanAggregatedBonuses {
  atkPct: number;
  hpPct: number;
  defPct: number;
  qiPct: number;
  companionDualQiPct: number;
  critPct: number;
  critDmgPct: number;
  breakthroughBonus: number;
  lifestealPct: number;
  unlockedCount: number;
  bondedCount: number;
}

export function getCompanionActiveBonuses(
  def: XianYuanCompanionDef,
  progress: XianYuanCompanionProgress,
  unlocked: boolean
): Omit<XianYuanAggregatedBonuses, 'companionDualQiPct' | 'unlockedCount' | 'bondedCount'> {
  const res = {
    atkPct: 0,
    hpPct: 0,
    defPct: 0,
    qiPct: 0,
    critPct: 0,
    critDmgPct: 0,
    breakthroughBonus: 0,
    lifestealPct: 0,
  };
  if (!unlocked) return res;

  for (const tier of def.affectionTiers) {
    if (progress.affection >= tier.requiredAffection) {
      const b = tier.bonuses;
      const all = b.allStatPct ?? 0;
      res.atkPct += (b.atkPct ?? 0) + all;
      res.hpPct += (b.hpPct ?? 0) + all;
      res.defPct += (b.defPct ?? 0) + all;
      res.qiPct += b.qiPct ?? 0;
      res.critPct += b.critPct ?? 0;
      res.critDmgPct += b.critDmgPct ?? 0;
      res.breakthroughBonus += b.breakthroughBonus ?? 0;
      res.lifestealPct += b.lifestealPct ?? 0;
    }
  }
  return res;
}

export function getXianYuanTotalBonuses(state: GameState): XianYuanAggregatedBonuses {
  const xianYuan = state.xianYuan ?? createInitialXianYuanState();
  const total: XianYuanAggregatedBonuses = {
    atkPct: 0,
    hpPct: 0,
    defPct: 0,
    qiPct: 0,
    companionDualQiPct: 0,
    critPct: 0,
    critDmgPct: 0,
    breakthroughBonus: 0,
    lifestealPct: 0,
    unlockedCount: 0,
    bondedCount: 0,
  };

  for (const def of XIAN_YUAN_COMPANIONS) {
    const unlocked = isCompanionUnlocked(def, state.realmIndex, state.unlockAllEvents);
    const prog = xianYuan.companions?.[def.id];
    if (!unlocked || !prog) continue;
    total.unlockedCount += 1;
    if (prog.isDaoCompanion) total.bondedCount += 1;
    const b = getCompanionActiveBonuses(def, prog, true);
    total.atkPct += b.atkPct;
    total.hpPct += b.hpPct;
    total.defPct += b.defPct;
    total.qiPct += b.qiPct;
    total.critPct += b.critPct;
    total.critDmgPct += b.critDmgPct;
    total.breakthroughBonus += b.breakthroughBonus;
    total.lifestealPct += b.lifestealPct;
  }

  if (xianYuan.activeCompanionId) {
    const activeDef = XIAN_YUAN_BY_ID[xianYuan.activeCompanionId];
    const activeProg = xianYuan.companions?.[xianYuan.activeCompanionId];
    if (
      activeDef &&
      activeProg?.isDaoCompanion &&
      isCompanionUnlocked(activeDef, state.realmIndex, state.unlockAllEvents)
    ) {
      total.companionDualQiPct = activeDef.companionQiBonusPct;
      total.qiPct += activeDef.companionQiBonusPct;
    }
  }

  return total;
}

export function formatCompanionBonusTags(bonuses: {
  qiPct?: number;
  atkPct?: number;
  hpPct?: number;
  defPct?: number;
  allStatPct?: number;
  critPct?: number;
  critDmgPct?: number;
  breakthroughBonus?: number;
  lifestealPct?: number;
}): string[] {
  const tags: string[] = [];
  if (bonuses.allStatPct) tags.push(`全屬性 +${bonuses.allStatPct}%`);
  if (bonuses.qiPct) tags.push(`修煉 +${bonuses.qiPct}%`);
  if (bonuses.atkPct) tags.push(`攻擊 +${bonuses.atkPct}%`);
  if (bonuses.hpPct) tags.push(`氣血 +${bonuses.hpPct}%`);
  if (bonuses.defPct) tags.push(`防禦 +${bonuses.defPct}%`);
  if (bonuses.critPct) tags.push(`暴擊 +${Math.round(bonuses.critPct * 100)}%`);
  if (bonuses.critDmgPct) tags.push(`暴傷 +${bonuses.critDmgPct}%`);
  if (bonuses.breakthroughBonus) tags.push(`突破 +${Math.round(bonuses.breakthroughBonus * 100)}%`);
  if (bonuses.lifestealPct) tags.push(`吸血 +${bonuses.lifestealPct}%`);
  return tags;
}
