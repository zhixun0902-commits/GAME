import {
  CustomActivity,
  FlashSaleItem,
  GachaBanner,
  GachaRewardType,
  GrowthFundTier,
  RechargeMilestone,
  RedeemCodeEntry,
  SingleRechargeChainTier,
  SpecialTierPack,
  VipTier,
  VoucherPack,
  WheelSlot,
} from '../types/game';

export const SWORD_TOMB_BANNER_IMG = '/src/assets/images/banner_sword_tomb_1797753521265.jpg';
export const DIVINE_BEASTS_BANNER_IMG = '/src/assets/images/banner_divine_beasts_1797753525412.jpg';

export const VOUCHER_PACKS: VoucherPack[] = [
  // First Charge 6/30/98
  {
    id: 'first_6',
    category: 'firstCharge',
    name: '首充仙緣・入門',
    subtitle: '含仙品兵刃與大量仙玉',
    costVouchers: 6,
    jadeReward: 180,
    stonesReward: 2000,
    pillsReward: 3,
    gachaTicketsReward: 5,
    equipRarity: 'immortal',
    limitType: 'once',
    badge: '首充豪禮',
  },
  {
    id: 'first_30',
    category: 'firstCharge',
    name: '首充仙緣・進階',
    subtitle: '贈尋仙令 ×15 與靈獸蛋',
    costVouchers: 30,
    jadeReward: 880,
    stonesReward: 8000,
    pillsReward: 8,
    gachaTicketsReward: 15,
    beastEggsReward: 2,
    limitType: 'once',
    badge: '超值推薦',
  },
  {
    id: 'first_98',
    category: 'firstCharge',
    name: '首充仙緣・至尊',
    subtitle: '直送神品法寶與海量仙玉',
    costVouchers: 98,
    jadeReward: 2880,
    stonesReward: 30000,
    pillsReward: 18,
    gachaTicketsReward: 35,
    equipRarity: 'mythic',
    limitType: 'once',
    badge: '神品必得',
  },
  // Cards & Pass
  {
    id: 'card_monthly',
    category: 'card',
    name: '清風月卡',
    subtitle: '啟用即領 680 仙玉，修煉速度 +25%',
    costVouchers: 30,
    jadeReward: 680,
    gachaTicketsReward: 10,
    pillsReward: 5,
    limitType: 'permanent',
    badge: '30 代金券',
  },
  {
    id: 'card_lifetime',
    category: 'card',
    name: '九霄終身卡',
    subtitle: '永久生效：修煉 +50%，靈石產出翻倍',
    costVouchers: 98,
    jadeReward: 1980,
    gachaTicketsReward: 25,
    stonesReward: 25000,
    pillsReward: 12,
    limitType: 'permanent',
    badge: '終身特權',
  },
  {
    id: 'pass_xiantu',
    category: 'pass',
    name: '仙途戰令',
    subtitle: '解鎖 6 階戰令豪禮與神品材料',
    costVouchers: 68,
    jadeReward: 1280,
    gachaTicketsReward: 20,
    stonesReward: 18000,
    pillsReward: 10,
    equipRarity: 'immortal',
    limitType: 'permanent',
    badge: '高性價比',
  },
  // Daily Special
  {
    id: 'daily_6',
    category: 'daily',
    name: '每日特惠・小禮',
    subtitle: '尋仙令 ×3 · 破境丹 ×2',
    costVouchers: 6,
    jadeReward: 120,
    gachaTicketsReward: 3,
    pillsReward: 2,
    stonesReward: 1500,
    limitType: 'daily',
  },
  {
    id: 'daily_30',
    category: 'daily',
    name: '每日特惠・珍匣',
    subtitle: '尋仙令 ×12 · 靈獸蛋 ×1',
    costVouchers: 30,
    jadeReward: 520,
    gachaTicketsReward: 12,
    pillsReward: 6,
    beastEggsReward: 1,
    limitType: 'daily',
  },
  // Direct Jade Recharge (648 double first time)
  {
    id: 'direct_68',
    category: 'direct',
    name: '68 仙玉直購',
    subtitle: '680 仙玉（首購雙倍 +680）',
    costVouchers: 68,
    jadeReward: 680,
    bonusJade: 680,
    limitType: 'unlimited',
  },
  {
    id: 'direct_328',
    category: 'direct',
    name: '328 仙玉直購',
    subtitle: '3,280 仙玉（首購雙倍 +3,280）',
    costVouchers: 328,
    jadeReward: 3280,
    bonusJade: 3280,
    limitType: 'unlimited',
  },
  {
    id: 'direct_648',
    category: 'direct',
    name: '648 仙玉直購',
    subtitle: '6,480 仙玉（首購雙倍 +6,480）',
    costVouchers: 648,
    jadeReward: 6480,
    bonusJade: 6480,
    limitType: 'unlimited',
    badge: '首購雙倍',
  },
];

const VIP_THRESHOLDS = [0, 6, 30, 68, 128, 256, 488, 888, 1588, 2888, 4888, 8888, 14888, 24888, 42888, 68888];
const VIP_TITLES = [
  '初入凡塵', '引氣小童', '清風散修', '青嵐居士',
  '金丹執事', '洞府真人', '紫府真君', '雲海劍仙',
  '太清上人', '九霄星主', '混元道君', '紫微尊者',
  '鴻蒙聖主', '太古帝尊', '萬界天尊', '至高道祖',
];

export const VIP_TIERS: VipTier[] = VIP_THRESHOLDS.map((req, level) => ({
  level,
  requiredRecharge: req,
  title: VIP_TITLES[level],
  qiBonusPct: level * 8,
  dropBonusPct: level * 5,
  packRewards: {
    jade: 120 + level * 180,
    stones: 1500 + level * 4200,
    pills: 2 + level * 2,
    gachaTickets: 2 + Math.floor(level * 2.5),
    equipRarity: level >= 10 ? 'mythic' : level >= 6 ? 'immortal' : level >= 3 ? 'legendary' : undefined,
    beastDefId: level === 12 ? 'beast_jinwu' : level === 15 ? 'beast_azure_dragon' : undefined,
  },
}));

export const GACHA_REWARD_TYPE_META: Record<
  GachaRewardType,
  { label: string; bg: string; border: string; text: string }
> = {
  equip: { label: '神兵', bg: '#fbf2dd', border: 'rgba(166,124,51,0.5)', text: '#7a5618' },
  skill: { label: '功法', bg: '#e8eff4', border: 'rgba(54,96,128,0.45)', text: '#264b68' },
  beast: { label: '靈獸', bg: '#eaf3ec', border: 'rgba(45,106,98,0.45)', text: '#1f544d' },
  spiritBeast: { label: '靈獸', bg: '#eaf3ec', border: 'rgba(45,106,98,0.55)', text: '#194d45' },
  title: { label: '稱號', bg: '#f2ebf6', border: 'rgba(116,66,143,0.45)', text: '#5c3174' },
  aura: { label: '異象', bg: '#eceaf8', border: 'rgba(79,68,148,0.45)', text: '#3d3378' },
  gift: { label: '信物', bg: '#fbeceb', border: 'rgba(184,58,45,0.45)', text: '#8f291e' },
  costume: { label: '時裝', bg: '#f8edf3', border: 'rgba(163,67,114,0.45)', text: '#7e2f55' },
  resource: { label: '資材', bg: '#f2ede2', border: 'rgba(114,96,68,0.3)', text: '#525954' },
};

export interface LimitedGachaAuraDef {
  id: string;
  name: string;
  desc: string;
  atkPct: number;
  hpPct: number;
  defPct: number;
  qiPct: number;
  critDmgPct: number;
}

export const LIMITED_GACHA_AURAS: Record<string, LimitedGachaAuraDef> = {
  aura_star_array: {
    id: 'aura_star_array',
    name: '周天星斗陣',
    desc: '演繹周天星辰運轉，永久大幅提升攻擊、氣血與吐納修煉。',
    atkPct: 18,
    hpPct: 16,
    defPct: 14,
    qiPct: 26,
    critDmgPct: 16,
  },
};

export interface LimitedGachaGiftDef {
  id: string;
  name: string;
  desc: string;
  atkPct: number;
  hpPct: number;
  defPct: number;
  qiPct: number;
}

export const LIMITED_GACHA_GIFTS: Record<string, LimitedGachaGiftDef> = {
  gift_red_jade: {
    id: 'gift_red_jade',
    name: '同心赤玉佩',
    desc: '三生石畔定情信物，每持有一枚永久提升氣血、攻擊與修煉速度。',
    atkPct: 8,
    hpPct: 12,
    defPct: 6,
    qiPct: 14,
  },
  gift_primordial_box: {
    id: 'gift_primordial_box',
    name: '太初造化自選匣',
    desc: '蘊含太初靈韻之造化寶匣，每持有一枚永久增幅全屬性與悟道效率。',
    atkPct: 12,
    hpPct: 12,
    defPct: 12,
    qiPct: 16,
  },
};

export interface LimitedGachaCostumeDef {
  id: string;
  name: string;
  desc: string;
  atkPct: number;
  hpPct: number;
  defPct: number;
  qiPct: number;
  critDmgPct: number;
  dupJade: number;
}

export const LIMITED_GACHA_COSTUMES: Record<string, LimitedGachaCostumeDef> = {
  costume_star_dream: {
    id: 'costume_star_dream',
    name: '星河碎夢',
    desc: '紫微天闕限定霓裳，星砂流轉，重複抽取自動補償 380 仙玉。',
    atkPct: 22,
    hpPct: 20,
    defPct: 18,
    qiPct: 24,
    critDmgPct: 20,
    dupJade: 380,
  },
};

export interface StarSandShopItem {
  id: string;
  name: string;
  desc: string;
  cost: number;
  tag: string;
  reward: {
    tickets?: number;
    pills?: number;
    jade?: number;
    equipTemplateId?: string;
    giftId?: string;
  };
}

export const STAR_SAND_SHOP_ITEMS: StarSandShopItem[] = [
  {
    id: 'ss_ticket_1',
    name: '尋仙令 ×1',
    desc: '立即可用於任一限定尋仙卡池單抽。',
    cost: 5,
    tag: '常換',
    reward: { tickets: 1 },
  },
  {
    id: 'ss_ticket_5',
    name: '尋仙令 ×5',
    desc: '優惠兌換五枚尋仙令，加速觸發大保底。',
    cost: 20,
    tag: '推薦',
    reward: { tickets: 5 },
  },
  {
    id: 'ss_pill_bundle',
    name: '渡劫修行禮',
    desc: '護脈破境丹 ×10 ＋ 仙玉 ×300。',
    cost: 50,
    tag: '實用',
    reward: { pills: 10, jade: 300 },
  },
  {
    id: 'ss_pangu_axe',
    name: '盤古開天斧',
    desc: '自選神品神兵，直接入囊。',
    cost: 80,
    tag: '神品',
    reward: { equipTemplateId: 'eq_pangu_axe' },
  },
  {
    id: 'ss_qinglian_sword',
    name: '青蓮誅仙劍',
    desc: '自選劍塚神兵，攻擊與暴擊兼備。',
    cost: 80,
    tag: '神品',
    reward: { equipTemplateId: 'eq_qinglian_sword' },
  },
  {
    id: 'ss_merit_lotus',
    name: '十二品功德金蓮',
    desc: '自選須彌防具，護體鎮邪。',
    cost: 80,
    tag: '神品',
    reward: { equipTemplateId: 'eq_merit_lotus' },
  },
];

export const GACHA_BANNERS: GachaBanner[] = [
  {
    id: 'swordTomb',
    shortLabel: '劍塚尋仙',
    name: '青蓮劍尊・劍塚尋仙',
    subtitle: '50 抽大保底必出神品法寶 / 功法',
    tagline: '青蓮劍意重現人間，抽取《青蓮劍訣》與神兵「青蓮誅仙劍」機率大幅提升。',
    bannerImage: SWORD_TOMB_BANNER_IMG,
    endDateOffsetDays: 14,
    pityLimit: 50,
    costSingleJade: 160,
    costTenJade: 1500,
    costSingleTicket: 1,
    upItems: [
      { id: 'eq_qinglian_sword', name: '青蓮誅仙劍', type: 'equip', typeLabel: '神兵', rarity: 'mythic', desc: '劍塚至寶 · 攻擊與暴擊雙巔峰' },
      { id: 'sword_qinglian', name: '青蓮劍訣', type: 'skill', typeLabel: '功法', rarity: 'mythic', desc: '上乘劍修功法 · 破甲連斬' },
      { id: 'ancient_taichu', name: '太初鴻蒙經', type: 'skill', typeLabel: '功法', rarity: 'mythic', desc: '上古傳承 · 全面道行增幅' },
    ],
    milestones: [
      { pulls: 10, label: '10 抽', reward: { tickets: 3, pills: 3 } },
      { pulls: 30, label: '30 抽', reward: { jade: 800, tickets: 8 } },
      { pulls: 50, label: '50 抽', reward: { mythicEquip: true, mythicTemplateId: 'eq_qinglian_sword', pills: 8 } },
    ],
  },
  {
    id: 'warGodHall',
    shortLabel: '戰神殿',
    name: '荒古巨擘・戰神殿尋仙',
    subtitle: '盤古開天斧 / 九轉玄功 / 神品靈獸「太古狻猊」UP',
    tagline: '荒古戰鼓震徹九霄，問鼎戰神殿，奪取開天至寶與鎮殿神獸「太古狻猊」。',
    theme: {
      gradient: 'linear-gradient(135deg, #3c1f1a 0%, #7d3623 48%, #c98d46 100%)',
      accentColor: '#d99b4a',
      mountainBack: 'rgba(28, 13, 10, 0.45)',
      mountainFront: 'rgba(24, 11, 9, 0.78)',
      glowColor: 'rgba(232, 169, 86, 0.35)',
      badgeBg: 'rgba(250, 232, 200, 0.16)',
      badgeText: '#fbe4b8',
    },
    endDateOffsetDays: 14,
    pityLimit: 50,
    costSingleJade: 160,
    costTenJade: 1500,
    costSingleTicket: 1,
    upItems: [
      { id: 'eq_pangu_axe', name: '盤古開天斧', type: 'equip', typeLabel: '神兵', rarity: 'mythic', desc: '開天闢地神鋒 · 極致攻擊加成' },
      { id: 'body_jiuzhuan', name: '九轉玄功', type: 'skill', typeLabel: '功法', rarity: 'mythic', desc: '荒古煉體秘傳 · 厚盾不滅' },
      { id: 'beast_suanni', name: '太古狻猊', type: 'spiritBeast', typeLabel: '靈獸', rarity: 'mythic', desc: '龍子神獸 · 永久戰力與修煉雙增' },
    ],
    milestones: [
      { pulls: 10, label: '10 抽', reward: { tickets: 3, starSand: 5 } },
      { pulls: 30, label: '30 抽', reward: { jade: 800, tickets: 8 } },
      { pulls: 50, label: '50 抽', reward: { mythicEquip: true, mythicTemplateId: 'eq_pangu_axe', pills: 8 } },
    ],
  },
  {
    id: 'demonAbyss',
    shortLabel: '煉獄魔淵',
    name: '九幽魔祖・煉獄魔淵',
    subtitle: '噬魂天魔幡 / 化血神典 / 稱號「永夜魔臨」UP',
    tagline: '九幽裂隙血月當空，魔威遮蔽蒼穹，50 抽必得魔道至寶或混沌稱號。',
    theme: {
      gradient: 'linear-gradient(135deg, #1b1326 0%, #44214d 52%, #7c2438 100%)',
      accentColor: '#c96f98',
      mountainBack: 'rgba(18, 10, 26, 0.5)',
      mountainFront: 'rgba(14, 8, 20, 0.85)',
      glowColor: 'rgba(184, 72, 118, 0.35)',
      badgeBg: 'rgba(244, 214, 232, 0.14)',
      badgeText: '#f4d6e8',
    },
    endDateOffsetDays: 14,
    pityLimit: 50,
    costSingleJade: 160,
    costTenJade: 1500,
    costSingleTicket: 1,
    upItems: [
      { id: 'eq_demon_banner', name: '噬魂天魔幡', type: 'equip', typeLabel: '神兵', rarity: 'mythic', desc: '九幽煞器 · 爆發輸出極盛' },
      { id: 'demon_huaxue', name: '化血神典', type: 'skill', typeLabel: '功法', rarity: 'mythic', desc: '魔祖真傳 · 灼燒與攻擊倍增' },
      { id: 't_eternal_night_demon', name: '永夜魔臨', type: 'title', typeLabel: '稱號', rarity: 'chaos', desc: '收集永久加五維戰力與暴傷' },
    ],
    milestones: [
      { pulls: 10, label: '10 抽', reward: { tickets: 3, starSand: 5 } },
      { pulls: 30, label: '30 抽', reward: { jade: 800, tickets: 8 } },
      { pulls: 50, label: '50 抽', reward: { mythicEquip: true, mythicTemplateId: 'eq_demon_banner', pills: 8 } },
    ],
  },
  {
    id: 'buddhaLotus',
    shortLabel: '須彌蓮台',
    name: '大覺古佛・須彌蓮台',
    subtitle: '十二品功德金蓮 / 如來大願經 / 琉璃淨世燈 UP',
    tagline: '梵音繚繞須彌山，蓮華淨世照大千，祈願必得護體金蓮與佛門無上法典。',
    theme: {
      gradient: 'linear-gradient(135deg, #4b3919 0%, #8f6b29 52%, #d4b06a 100%)',
      accentColor: '#f3d796',
      mountainBack: 'rgba(54, 38, 12, 0.42)',
      mountainFront: 'rgba(38, 26, 9, 0.72)',
      glowColor: 'rgba(242, 206, 120, 0.36)',
      badgeBg: 'rgba(255, 245, 214, 0.18)',
      badgeText: '#fff3cf',
    },
    endDateOffsetDays: 14,
    pityLimit: 50,
    costSingleJade: 160,
    costTenJade: 1500,
    costSingleTicket: 1,
    upItems: [
      { id: 'eq_merit_lotus', name: '十二品功德金蓮', type: 'equip', typeLabel: '神兵', rarity: 'mythic', desc: '佛門防禦至寶 · 萬法不侵' },
      { id: 'buddha_rulai', name: '如來大願經', type: 'skill', typeLabel: '功法', rarity: 'mythic', desc: '須彌真經 · 回春與吐納雙高' },
      { id: 'eq_glaze_lamp', name: '琉璃淨世燈', type: 'equip', typeLabel: '靈器', rarity: 'mythic', desc: '明心見性靈器 · 守禦兼修' },
    ],
    milestones: [
      { pulls: 10, label: '10 抽', reward: { tickets: 3, starSand: 5 } },
      { pulls: 30, label: '30 抽', reward: { jade: 800, tickets: 8 } },
      { pulls: 50, label: '50 抽', reward: { mythicEquip: true, mythicTemplateId: 'eq_merit_lotus', pills: 8 } },
    ],
  },
  {
    id: 'starPalace',
    shortLabel: '霓裳天闕',
    name: '紫微星君・霓裳天闕',
    subtitle: '河圖洛書 / 周天星斗陣 / 限定時裝「星河碎夢」UP',
    tagline: '北斗垂芒照紫微，星砂織夢化霓裳；重複時裝自動補償 380 仙玉。',
    theme: {
      gradient: 'linear-gradient(135deg, #16233d 0%, #2b4570 50%, #5c7fa8 100%)',
      accentColor: '#b9d8ff',
      mountainBack: 'rgba(13, 22, 42, 0.45)',
      mountainFront: 'rgba(11, 18, 34, 0.78)',
      glowColor: 'rgba(148, 198, 255, 0.35)',
      badgeBg: 'rgba(220, 236, 255, 0.16)',
      badgeText: '#e1efff',
    },
    endDateOffsetDays: 14,
    pityLimit: 50,
    costSingleJade: 160,
    costTenJade: 1500,
    costSingleTicket: 1,
    upItems: [
      { id: 'eq_hetu_book', name: '河圖洛書', type: 'equip', typeLabel: '神兵', rarity: 'mythic', desc: '先天奇書 · 推演周天大道' },
      { id: 'aura_star_array', name: '周天星斗陣', type: 'aura', typeLabel: '異象', rarity: 'chaos', desc: '星斗異象 · 永久大幅提升吐納' },
      { id: 'costume_star_dream', name: '星河碎夢', type: 'costume', typeLabel: '時裝', rarity: 'saint', desc: '限定霓裳 · 重複補償 380 仙玉' },
    ],
    milestones: [
      { pulls: 10, label: '10 抽', reward: { tickets: 3, starSand: 5 } },
      { pulls: 30, label: '30 抽', reward: { jade: 800, tickets: 8 } },
      { pulls: 50, label: '50 抽', reward: { mythicEquip: true, mythicTemplateId: 'eq_hetu_book', pills: 8 } },
    ],
  },
  {
    id: 'redThread',
    shortLabel: '紅塵仙緣',
    name: '三生石畔・紅塵仙緣',
    subtitle: '同心赤玉佩 / 稱號「並蒂蓮華」/ 太初造化自選匣 UP',
    tagline: '紅塵萬丈三生約，共寄同心赤玉佩，結緣必得限定稱號與傳世信物。',
    theme: {
      gradient: 'linear-gradient(135deg, #4b1d26 0%, #8a3544 50%, #c87b7b 100%)',
      accentColor: '#f7c6c2',
      mountainBack: 'rgba(48, 16, 22, 0.42)',
      mountainFront: 'rgba(34, 12, 16, 0.72)',
      glowColor: 'rgba(245, 165, 160, 0.36)',
      badgeBg: 'rgba(255, 228, 226, 0.16)',
      badgeText: '#ffe8e6',
    },
    endDateOffsetDays: 14,
    pityLimit: 50,
    costSingleJade: 160,
    costTenJade: 1500,
    costSingleTicket: 1,
    upItems: [
      { id: 'gift_red_jade', name: '同心赤玉佩', type: 'gift', typeLabel: '信物', rarity: 'mythic', desc: '定情信物 · 永久加血攻與修煉' },
      { id: 't_twin_lotus', name: '並蒂蓮華', type: 'title', typeLabel: '稱號', rarity: 'saint', desc: '收集永久加氣血防禦與吐納' },
      { id: 'gift_primordial_box', name: '太初造化自選匣', type: 'gift', typeLabel: '自選匣', rarity: 'chaos', desc: '造化珍匣 · 永久全屬性大幅提升' },
    ],
    milestones: [
      { pulls: 10, label: '10 抽', reward: { tickets: 3, starSand: 5 } },
      { pulls: 30, label: '30 抽', reward: { jade: 800, tickets: 8 } },
      { pulls: 50, label: '50 抽', reward: { giftId: 'gift_primordial_box', pills: 8 } },
    ],
  },
];

export const DAILY_SIGN_IN_REWARDS = [
  { day: 1, label: '仙玉 180', jade: 180, stones: 1200, pills: 2, tickets: 2 },
  { day: 2, label: '尋仙令 ×5', jade: 120, stones: 1800, pills: 2, tickets: 5 },
  { day: 3, label: '破境丹 ×5', jade: 220, stones: 2500, pills: 5, tickets: 2 },
  { day: 4, label: '靈石 6,000', jade: 260, stones: 6000, pills: 3, tickets: 3 },
  { day: 5, label: '尋仙令 ×8', jade: 320, stones: 4000, pills: 4, tickets: 8 },
  { day: 6, label: '仙玉 600', jade: 600, stones: 8000, pills: 6, tickets: 5 },
  { day: 7, label: '神獸靈蛋', jade: 880, stones: 15000, pills: 10, tickets: 10, beastEgg: 2 },
];

export const AUCTION_ITEMS = [
  { id: 'auc_pill_bundle', name: '九轉破境丹禮盒', desc: '護脈破境丹 ×12 · 聚氣丹 ×20', priceJade: 380, priceLabel: '380 仙玉', reward: { pills: 12, cultPills: 20 } },
  { id: 'auc_ticket_10', name: '青蓮尋仙令十連', desc: '尋仙令 ×10 · 靈石 ×12,000', priceJade: 980, priceLabel: '980 仙玉', reward: { tickets: 10, stones: 12000 } },
  { id: 'auc_mythic_box', name: '太古神品法寶匣', desc: '必開出隨機神品法寶 ×1', priceJade: 1680, priceLabel: '1,680 仙玉', reward: { equipRarity: 'mythic' as const } },
  { id: 'auc_dragon_egg', name: '混沌靈獸真卵', desc: '必得靈獸蛋 ×3 · 口糧 ×200', priceJade: 1200, priceLabel: '1,200 仙玉', reward: { beastEggs: 3, beastFeed: 200 } },
];

export const DEFAULT_CUSTOM_ACTIVITIES: CustomActivity[] = [
  {
    id: 'act_launch_gift',
    title: '公測迎新・萬仙同慶',
    subtitle: '免費領取見面禮',
    description: '恭迎道友踏入凡塵問道！立即免費領取見面禮與仙玉豪禮。',
    tag: '限時福利',
    endTimeLabel: '常駐盛典',
    rewardStones: 8888,
    rewardJade: 888,
    rewardVouchers: 68,
    rewardPills: 5,
    costVouchers: 0,
    published: true,
    createdAt: Date.now() - 86400000,
  },
];

export const DEFAULT_REDEEM_CODES: RedeemCodeEntry[] = [
  {
    code: 'FANCHEN666',
    title: '凡塵見面禮',
    vouchers: 68,
    jade: 666,
    stones: 10000,
    pills: 6,
    gachaTickets: 10,
    maxUses: 1,
    createdAt: Date.now() - 86400000,
  },
  {
    code: 'TIANDAO888',
    title: '天道豪禮碼',
    vouchers: 648,
    jade: 1888,
    stones: 50000,
    pills: 15,
    gachaTickets: 20,
    maxUses: 1,
    createdAt: Date.now() - 86400000,
  },
];

// 1. 境界成長基金 (98 代金券開通)
export const GROWTH_FUND_COST = 98;
export const GROWTH_FUND_TIERS: GrowthFundTier[] = [
  { majorRealmIndex: 1, realmName: '練氣', jadeReward: 680, pillsReward: 4, stonesReward: 8000 },
  { majorRealmIndex: 2, realmName: '築基', jadeReward: 1280, pillsReward: 6, stonesReward: 18000 },
  { majorRealmIndex: 3, realmName: '金丹', jadeReward: 1880, pillsReward: 8, stonesReward: 36000 },
  { majorRealmIndex: 4, realmName: '元嬰', jadeReward: 2680, pillsReward: 10, stonesReward: 68000 },
  { majorRealmIndex: 5, realmName: '化神', jadeReward: 3680, pillsReward: 12, stonesReward: 120000 },
  { majorRealmIndex: 6, realmName: '煉虛', jadeReward: 4880, pillsReward: 15, stonesReward: 200000 },
  { majorRealmIndex: 7, realmName: '合體', jadeReward: 6280, pillsReward: 18, stonesReward: 350000 },
  { majorRealmIndex: 8, realmName: '大乘', jadeReward: 8080, pillsReward: 22, stonesReward: 600000 },
  { majorRealmIndex: 9, realmName: '渡劫', jadeReward: 10880, pillsReward: 28, stonesReward: 1000000 },
  { majorRealmIndex: 10, realmName: '飛升', jadeReward: 16880, pillsReward: 40, stonesReward: 2000000 },
];

// 2. 仙緣大轉盤 (8 格墨韻轉盤，幸運值滿 100 必中特等大獎)
export const WHEEL_TOKEN_SINGLE_VOUCHERS = 6;
export const WHEEL_TOKEN_TEN_VOUCHERS = 54;
export const WHEEL_SLOTS: WheelSlot[] = [
  {
    id: 'w_grand_mythic',
    label: '特等・神品法寶碎片 ×5 + 神品法寶匣',
    shortLabel: '神品大獎',
    rarity: 'mythic',
    weight: 4,
    isGrand: true,
    reward: { mythicShards: 5, mythicEquip: true, jade: 680 },
  },
  {
    id: 'w_stones_big',
    label: '海量靈石 ×50,000',
    shortLabel: '五萬靈石',
    rarity: 'rare',
    weight: 22,
    reward: { stones: 50000 },
  },
  {
    id: 'w_shard',
    label: '神品法寶碎片 ×2',
    shortLabel: '神品碎片',
    rarity: 'immortal',
    weight: 10,
    reward: { mythicShards: 2 },
  },
  {
    id: 'w_pills',
    label: '護脈破境丹 ×4',
    shortLabel: '破境丹×4',
    rarity: 'uncommon',
    weight: 18,
    reward: { pills: 4 },
  },
  {
    id: 'w_beast_egg',
    label: '限定靈獸蛋 ×1',
    shortLabel: '限定獸蛋',
    rarity: 'legendary',
    weight: 8,
    isGrand: true,
    reward: { beastEggs: 1, beastAdvancePills: 2 },
  },
  {
    id: 'w_jade',
    label: '仙玉 ×360',
    shortLabel: '360 仙玉',
    rarity: 'epic',
    weight: 14,
    reward: { jade: 360 },
  },
  {
    id: 'w_materials',
    label: '升星石 ×6 · 功法殘卷 ×4',
    shortLabel: '升星殘卷',
    rarity: 'rare',
    weight: 14,
    reward: { starUpStones: 6, skillScrolls: 4 },
  },
  {
    id: 'w_tickets',
    label: '尋仙令 ×3',
    shortLabel: '尋仙令×3',
    rarity: 'epic',
    weight: 10,
    reward: { tickets: 3 },
  },
];

// 3. 珍寶特惠：每日三檔 (6/18/30) 與每週豪禮 (128/328/648)
export const SPECIAL_TIER_PACKS: SpecialTierPack[] = [
  {
    id: 'daily_sp_6',
    cycle: 'daily',
    name: '每日特惠・初元包',
    subtitle: '含升星石與轉盤仙令',
    costVouchers: 6,
    limit: 1,
    badge: '超值 4 折',
    rewards: { jade: 180, starUpStones: 6, wheelTokens: 2, pills: 2 },
  },
  {
    id: 'daily_sp_18',
    cycle: 'daily',
    name: '每日特惠・聚靈包',
    subtitle: '含功法殘卷與尋仙令',
    costVouchers: 18,
    limit: 1,
    badge: '熱門推薦',
    rewards: { jade: 480, skillScrolls: 8, tickets: 6, wheelTokens: 4, stones: 8000 },
  },
  {
    id: 'daily_sp_30',
    cycle: 'daily',
    name: '每日特惠・天機包',
    subtitle: '含靈獸進階丹與升星石',
    costVouchers: 30,
    limit: 1,
    badge: '每日限購',
    rewards: { jade: 880, beastAdvancePills: 4, starUpStones: 16, skillScrolls: 12, wheelTokens: 6 },
  },
  {
    id: 'weekly_sp_128',
    cycle: 'weekly',
    name: '每週豪禮・玄鐵箱',
    subtitle: '大量升星石、功法殘卷與仙玉',
    costVouchers: 128,
    limit: 1,
    badge: '每週限購',
    rewards: { jade: 2880, starUpStones: 45, skillScrolls: 30, wheelTokens: 15, tickets: 15 },
  },
  {
    id: 'weekly_sp_328',
    cycle: 'weekly',
    name: '每週豪禮・禦獸匣',
    subtitle: '必得仙品法寶、靈獸蛋與進階丹',
    costVouchers: 328,
    limit: 1,
    badge: '高倍返利',
    rewards: { jade: 7680, beastEggs: 2, beastAdvancePills: 18, starUpStones: 90, tickets: 35, equipRarity: 'immortal' },
  },
  {
    id: 'weekly_sp_648',
    cycle: 'weekly',
    name: '每週豪禮・至尊函',
    subtitle: '直送神品法寶與海量升星/殘卷資材',
    costVouchers: 648,
    limit: 1,
    badge: '神品必得',
    rewards: {
      jade: 16800,
      stones: 200000,
      starUpStones: 180,
      skillScrolls: 80,
      beastAdvancePills: 36,
      beastEggs: 3,
      tickets: 60,
      wheelTokens: 40,
      equipRarity: 'mythic',
    },
  },
];

// 3b. 全服限購風格・限時閃購區
export const FLASH_SALE_ITEMS: FlashSaleItem[] = [
  {
    id: 'flash_wheel_10',
    name: '轉盤仙令閃購禮',
    subtitle: '轉盤仙令 ×12 + 仙玉 300',
    originalVouchers: 72,
    costVouchers: 28,
    personalLimit: 2,
    serverStockBase: 199,
    tag: '3.9 折',
    rewards: { wheelTokens: 12, jade: 300 },
  },
  {
    id: 'flash_star_pack',
    name: '升星淬煉秒殺包',
    subtitle: '法寶升星石 ×40 + 破境丹 ×10',
    originalVouchers: 128,
    costVouchers: 48,
    personalLimit: 2,
    serverStockBase: 150,
    tag: '限時秒殺',
    rewards: { starUpStones: 40, pills: 10 },
  },
  {
    id: 'flash_beast_egg',
    name: '太古靈獸閃購蛋',
    subtitle: '限定靈獸蛋 ×2 + 靈獸進階丹 ×12',
    originalVouchers: 198,
    costVouchers: 68,
    personalLimit: 1,
    serverStockBase: 88,
    tag: '全服搶購',
    rewards: { beastEggs: 2, beastAdvancePills: 12 },
  },
  {
    id: 'flash_mythic_shards',
    name: '神品碎片珍稀匣',
    subtitle: '神品法寶碎片 ×6 + 功法殘卷 ×25',
    originalVouchers: 328,
    costVouchers: 98,
    personalLimit: 1,
    serverStockBase: 50,
    tag: '僅此一批',
    rewards: { mythicShards: 6, skillScrolls: 25, jade: 880 },
  },
];

// 4. 單筆儲值連環禮
export const SINGLE_RECHARGE_CHAIN: SingleRechargeChainTier[] = [
  {
    id: 'single_6',
    minAmount: 6,
    name: '單筆 ≥ 6 券',
    desc: '仙玉 180 · 升星石 ×5',
    rewards: { jade: 180, starUpStones: 5 },
  },
  {
    id: 'single_30',
    minAmount: 30,
    name: '單筆 ≥ 30 券',
    desc: '尋仙令 ×6 · 轉盤仙令 ×4',
    rewards: { jade: 480, tickets: 6, wheelTokens: 4 },
  },
  {
    id: 'single_68',
    minAmount: 68,
    name: '單筆 ≥ 68 券',
    desc: '功法殘卷 ×15 · 升星石 ×20',
    rewards: { jade: 980, skillScrolls: 15, starUpStones: 20 },
  },
  {
    id: 'single_128',
    minAmount: 128,
    name: '單筆 ≥ 128 券',
    desc: '靈獸進階丹 ×10 · 神品碎片 ×3',
    rewards: { jade: 1880, beastAdvancePills: 10, mythicShards: 3 },
  },
  {
    id: 'single_328',
    minAmount: 328,
    name: '單筆 ≥ 328 券',
    desc: '尋仙令 ×25 · 神品碎片 ×6',
    rewards: { jade: 4880, tickets: 25, mythicShards: 6, wheelTokens: 15 },
  },
  {
    id: 'single_648',
    minAmount: 648,
    name: '單筆 ≥ 648 券',
    desc: '神品碎片 ×10 · 轉盤仙令 ×30',
    rewards: { jade: 9880, mythicShards: 10, wheelTokens: 30, beastAdvancePills: 20 },
  },
];

// 4b. 累充進度條 (6 → 10,888 代金券)
export const RECHARGE_MILESTONES: RechargeMilestone[] = [
  { id: 'rc_6', amount: 6, title: '初結仙緣', rewards: { jade: 280, tickets: 3 } },
  { id: 'rc_30', amount: 30, title: '清風入道', rewards: { jade: 680, wheelTokens: 5, pills: 4 } },
  { id: 'rc_98', amount: 98, title: '雲海行者', rewardTitle: '雲海仙客', rewards: { jade: 1680, tickets: 10, equipRarity: 'legendary' } },
  { id: 'rc_198', amount: 198, title: '玉府真修', rewards: { jade: 2880, beastEggs: 1, wheelTokens: 10 } },
  { id: 'rc_328', amount: 328, title: '劍動九洲', rewards: { jade: 4880, mythicShards: 4, tickets: 18 } },
  { id: 'rc_648', amount: 648, title: '紫氣東來', rewardTitle: '紫氣真君', rewards: { jade: 8880, equipRarity: 'immortal', wheelTokens: 20 } },
  { id: 'rc_1280', amount: 1280, title: '青蓮劍主', rewards: { jade: 16800, mythicShards: 8, beastEggs: 2 } },
  { id: 'rc_2880', amount: 2880, title: '太古聖尊', rewardTitle: '太古道尊', rewards: { jade: 32800, equipRarity: 'mythic', tickets: 40 } },
  { id: 'rc_5880', amount: 5880, title: '萬界至尊', rewards: { jade: 68800, equipRarity: 'mythic', mythicShards: 12, wheelTokens: 50 } },
  { id: 'rc_10888', amount: 10888, title: '鴻蒙道祖', rewardTitle: '鴻蒙至高天尊', rewards: { jade: 128800, equipRarity: 'mythic', beastEggs: 5, mythicShards: 20, tickets: 88 } },
];

