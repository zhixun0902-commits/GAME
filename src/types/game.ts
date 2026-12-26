export type TabId = 'cultivate' | 'explore' | 'cave' | 'treasures' | 'xianyuan' | 'ranking' | 'events' | 'bag';

export type CultivationPathId = 'magic' | 'sword' | 'body' | 'demon' | 'buddha';

export type RealmThemeId =
  | 'sumo'
  | 'qinglan'
  | 'jinxia'
  | 'ziqi'
  | 'xianyun'
  | 'zijin'
  | 'xinghe'
  | 'taichu';

export interface RealmStage {
  index: number; // 0..95 (24 major * 4 minor)
  majorIndex: number; // 0..23
  majorName: string;
  minorIndex: number; // 0..3
  minorName: string;
  fullName: string;
  expRequired: number;
  baseSuccessRate: number; // 0..1
  baseStats: {
    hp: number;
    atk: number;
    def: number;
    spd: number;
    crit: number; // 0..1
  };
  qiPerSec: number;
  theme: RealmThemeId;
  section: '凡界' | '仙界' | '太初至高';
}

export type Rarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'immortal'
  | 'mythic'
  | 'saint'
  | 'chaos'
  | 'primordial';

export type EquipSlot = 'weapon' | 'armor' | 'ring' | 'talisman' | 'treasure';

export interface EquipmentItem {
  uid: string;
  templateId: string;
  name: string;
  slot: EquipSlot;
  rarity: Rarity;
  level: number;
  stars: number;
  atk: number;
  def: number;
  hp: number;
  crit: number;
  spd: number;
  atkPct?: number;
  hpPct?: number;
  defPct?: number;
  qiPct?: number;
  critDmgPct?: number;
  specialName?: string;
  specialDesc?: string;
  iconKey: string;
}

export type SkillSchool = 'sword' | 'body' | 'magic' | 'alchemy' | 'talisman' | 'ancient';

export interface SkillDefinition {
  id: string;
  name: string;
  school: SkillSchool;
  schoolName: string;
  rarity: Rarity;
  desc: string;
  passiveAtkPct: number;
  passiveHpPct: number;
  passiveDefPct: number;
  passiveQiPct: number;
  activeDmgMult: number;
  activeEffect?: 'shield' | 'burn' | 'armorBreak' | 'stun' | 'heal';
  activeEffectVal?: number;
  activeCostMp: number;
  upgradeCostBase: number;
}

export interface OwnedSkill {
  id: string;
  level: number;
  equipped: boolean;
}

export interface BeastDefinition {
  id: string;
  name: string;
  rarity: Rarity;
  element: '木' | '火' | '水' | '金' | '土' | '混沌';
  desc: string;
  baseAtk: number;
  baseHp: number;
  baseDef: number;
  skillName: string;
  skillDesc: string;
  skillMult: number;
  skillEffect?: 'heal' | 'burn' | 'shield' | 'stun';
  passiveAtkPct?: number;
  passiveHpPct?: number;
  passiveDefPct?: number;
  passiveQiPct?: number;
  evolvesTo?: string;
  evolveName?: string;
  imageUrl?: string;
}

export interface OwnedBeast {
  uid: string;
  defId: string;
  level: number;
  exp: number;
  evolvedTier: number; // 0..3
  deployed: boolean;
}

export interface BuildingDefinition {
  id:
    | 'spiritArray'
    | 'alchemyRoom'
    | 'forgeRoom'
    | 'spiritField'
    | 'library'
    | 'beastGarden'
    | 'mountainFormation';
  name: string;
  shortDesc: string;
  effectLabel: string;
  baseCostStones: number;
  costMultiplier: number;
  maxLevel: number;
  bonusPerLevel: number;
}

export type PveModeId = 'tower' | 'heartTower' | 'demonArray' | 'worldBoss' | 'tribulation' | 'outerDemon';

export interface PveModeDef {
  id: PveModeId;
  name: string;
  minRealmIndex: number;
  minRealmLabel: string;
  subtitle: string;
  mechanicTag: string;
  description: string;
  rewardsLabel: string;
  accent: string;
}

export interface EnemyIntent {
  name: string;
  mult: number;
  effect?: 'burn' | 'armorBreak' | 'stun' | 'shield' | 'reflect' | 'lifesteal';
  hint: string;
  tone: 'normal' | 'danger' | 'shield' | 'reflect';
}

export interface WorldEnemy {
  id: string;
  name: string;
  title: string;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  expReward: number;
  stoneReward: number;
  herbReward: number;
  oreReward: number;
  dropRarity: Rarity;
  isBoss?: boolean;
  phases?: number;
  mechanic?:
    | 'none'
    | 'shield'
    | 'enrage'
    | 'multiPhase'
    | 'thunder'
    | 'outerDemon'
    | 'armoredTortoise'
    | 'thornsPuppet'
    | 'bloodFiend';
  mechanicLabel?: string;
  initialShieldPct?: number;
  bossArchetype?: 'armoredTortoise' | 'thornsPuppet' | 'bloodFiend';
  heartTowerFloor?: number;
  isPractice?: boolean;
  skills: {
    name: string;
    mult: number;
    effect?: 'burn' | 'armorBreak' | 'stun' | 'shield' | 'reflect' | 'lifesteal';
    hint?: string;
  }[];
}

export interface WorldEventChoice {
  id: string;
  label: string;
  desc: string;
  costStones?: number;
  costJade?: number;
  outcomeText: string;
  reward: {
    exp?: number;
    stones?: number;
    jade?: number;
    pills?: number;
    herbs?: number;
    ores?: number;
    beastEggs?: number;
    equipRarity?: Rarity;
  };
  riskDamagePct?: number;
}

export interface WorldEventDef {
  id: string;
  title: string;
  type: 'chest' | 'merchant' | 'opportunity' | 'shrine';
  narrative: string;
  choices: WorldEventChoice[];
}

export interface WorldZone {
  id: string;
  name: string;
  subtitle: string;
  minRealmIndex: number;
  themeColor: string;
  description: string;
  enemies: WorldEnemy[];
  events: WorldEventDef[];
  rewardPreview: string;
}

export interface VoucherPack {
  id: string;
  category: 'firstCharge' | 'card' | 'pass' | 'daily' | 'direct';
  name: string;
  subtitle: string;
  costVouchers: number;
  jadeReward: number;
  bonusJade?: number;
  stonesReward?: number;
  pillsReward?: number;
  gachaTicketsReward?: number;
  beastEggsReward?: number;
  equipRarity?: Rarity;
  limitType: 'once' | 'daily' | 'unlimited' | 'permanent';
  badge?: string;
}

export interface VipTier {
  level: number;
  requiredRecharge: number;
  title: string;
  qiBonusPct: number;
  dropBonusPct: number;
  packRewards: {
    jade: number;
    stones: number;
    pills: number;
    gachaTickets: number;
    equipRarity?: Rarity;
    beastDefId?: string;
  };
}

export type GachaBannerId =
  | 'swordTomb'
  | 'divineBeasts'
  | 'warGodHall'
  | 'demonAbyss'
  | 'buddhaLotus'
  | 'starPalace'
  | 'redThread';

export type GachaRewardType =
  | 'equip'
  | 'skill'
  | 'beast'
  | 'spiritBeast'
  | 'title'
  | 'aura'
  | 'gift'
  | 'costume'
  | 'resource';

export interface GachaBannerUpItem {
  id: string;
  name: string;
  type: GachaRewardType;
  typeLabel?: string;
  rarity: Rarity;
  desc: string;
}

export interface GachaBanner {
  id: GachaBannerId;
  shortLabel?: string;
  name: string;
  subtitle: string;
  tagline: string;
  bannerImage?: string;
  theme?: {
    gradient: string;
    accentColor: string;
    mountainBack: string;
    mountainFront: string;
    glowColor: string;
    badgeBg: string;
    badgeText: string;
  };
  endDateOffsetDays: number;
  pityLimit: number;
  costSingleJade: number;
  costTenJade: number;
  costSingleTicket: number;
  upItems: GachaBannerUpItem[];
  milestones: {
    pulls: number;
    label: string;
    reward: {
      jade?: number;
      tickets?: number;
      pills?: number;
      stones?: number;
      starSand?: number;
      mythicEquip?: boolean;
      mythicTemplateId?: string;
      upBeastId?: string;
      giftId?: string;
    };
  }[];
}

export interface CustomActivity {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tag: string;
  endTimeLabel: string;
  rewardStones: number;
  rewardJade: number;
  rewardVouchers: number;
  rewardPills: number;
  costVouchers: number;
  published: boolean;
  createdAt: number;
}

export interface RedeemCodeEntry {
  code: string;
  title: string;
  vouchers: number;
  jade: number;
  stones: number;
  pills: number;
  gachaTickets: number;
  maxUses: number; // 0 = unlimited
  createdAt: number;
}

export interface GmLogEntry {
  id: string;
  timestamp: number;
  action: string;
  detail: string;
}

export interface InventoryResources {
  spiritStones: number; // 靈石
  immortalJade: number; // 仙玉
  vouchers: number; // 代金券
  breakthroughPills: number; // 護脈破境丹
  cultivationPills: number; // 聚氣丹
  herbs: number; // 靈草
  ores: number; // 玄鐵靈礦
  beastFeed: number; // 靈獸口糧
  beastEggs: number; // 靈獸蛋
  gachaTickets: number; // 尋仙令
  enhanceStones: number; // 淬煉石
  wheelTokens: number; // 轉盤仙令
  mythicShards: number; // 神品法寶碎片
  starUpStones: number; // 法寶升星石
  skillScrolls: number; // 功法殘卷
  beastAdvancePills: number; // 靈獸進階丹
  tribulationPills: number; // 渡劫仙丹
  rankTokens: number; // 奪榜令
  exploreTokens: number; // 探寶令
  cleanseLiquid: number; // 洗髓清丹液
  silkFragments: number; // 霓裳錦緞
  starSand?: number; // 尋仙星砂
}

export type PillCategory = 'exp' | 'buff' | 'breakthrough' | 'stat';

export interface PillDef {
  id: string;
  name: string;
  category: PillCategory;
  rarity: Rarity;
  tierLabel: '凡界' | '仙界' | '太初';
  desc: string;
  minRealmIndex: number;
  // Effects
  expGain?: number;
  expRealmMult?: number; // scales with current realm expRequired
  buffDurationSec?: number;
  buffQiPct?: number;
  breakthroughBonus?: number;
  failLossReduce?: number;
  statType?: 'atk' | 'hp' | 'def';
  statValue?: number;
  // Alchemy crafting
  herbCost: number;
  stoneCost: number;
  voucherPrice?: number;
}

export interface AncientTreasureDef {
  id: string;
  name: string;
  rarity: Rarity;
  setId?: string;
  lore: string;
  atkPct: number;
  hpPct: number;
  defPct: number;
  qiPct: number;
  dropPct: number;
}

export interface OwnedTreasure {
  id: string;
  stars: number; // 0..5
  shards: number;
}

export interface TreasureSetDef {
  id: string;
  name: string;
  desc: string;
  memberIds: string[];
  bonus: {
    atkPct: number;
    hpPct: number;
    defPct: number;
    qiPct: number;
    dropPct: number;
  };
}

export type RankingNpcStyle = '劍修' | '體修' | '法修';

export interface RankingNpc {
  id: string;
  name: string;
  sect: string;
  style: RankingNpcStyle;
  realmIndex: number;
  power: number;
  towerFloor: number;
  recharged: number;
  title?: string;
}

export type TitleCategory = 'event' | 'ranking' | 'realm' | 'wealth';

export type TitleEventSubTab =
  | 'shop'
  | 'fund'
  | 'wheel'
  | 'flash'
  | 'gacha'
  | 'taixu'
  | 'arena'
  | 'rankingEvent'
  | 'activities'
  | 'costumes'
  | 'daoFeast';

export type CostumeSlot = 'robe' | 'back' | 'aura';

export interface CostumePalette {
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
}

export interface CostumeDef {
  id: string;
  name: string;
  slot: CostumeSlot;
  rarity: Rarity;
  styleTag: string;
  desc: string;
  visualKey: string;
  elegance: number;
  palette: CostumePalette;
  passiveBonus: {
    atkPct: number;
    hpPct: number;
    defPct: number;
    qiPct: number;
    critDmgPct: number;
  };
  sourceType: 'starter' | 'shop' | 'gacha' | 'honor';
  costVouchers?: number;
  sourceDesc: string;
  honorRule?: {
    type: 'realm' | 'tower' | 'rank' | 'recharge';
    threshold: number;
    targetTab: TabId;
    targetEventTab?: TitleEventSubTab;
    targetLabel: string;
  };
}

export interface OwnedCostume {
  id: string;
  stars: number; // 0..5
}

export interface EleganceMilestoneDef {
  score: number;
  titleName: string;
  label: string;
  allStatPct: number;
  qiPct: number;
  rewardJade: number;
  rewardSilk: number;
}

export interface TitleDef {
  id: string;
  name: string;
  category: TitleCategory;
  rarity: Rarity;
  style: 'ink' | 'gold' | 'cinnabar' | 'jade' | 'purple';
  sourceDesc: string;
  flavor?: string;
  targetTab?: TabId;
  targetEventTab?: TitleEventSubTab;
  targetLabel?: string;
  passiveBonus: {
    atkPct: number;
    hpPct: number;
    defPct: number;
    qiPct: number;
    critDmgPct: number;
  };
}

export interface RankMilestone {
  rank: number;
  label: string;
  titleReward?: string;
  rewards: {
    jade: number;
    rankTokens: number;
    starUpStones?: number;
    skillScrolls?: number;
    mythicShards?: number;
  };
}

export interface RankEventTask {
  id: string;
  title: string;
  desc: string;
  target: number;
  kind: 'challenges' | 'wins' | 'bestRank' | 'giantSlayer';
  titleReward?: string;
  rewards: {
    jade: number;
    skillScrolls: number;
    rankTokens?: number;
    mythicShards?: number;
  };
}

export interface GrowthFundTier {
  majorRealmIndex: number; // 1..10 (練氣..飛升)
  realmName: string;
  jadeReward: number;
  pillsReward: number;
  stonesReward: number;
}

export interface WheelSlot {
  id: string;
  label: string;
  shortLabel: string;
  rarity: Rarity;
  weight: number;
  isGrand?: boolean;
  reward: {
    mythicShards?: number;
    beastEggs?: number;
    stones?: number;
    jade?: number;
    pills?: number;
    tickets?: number;
    starUpStones?: number;
    skillScrolls?: number;
    beastAdvancePills?: number;
    mythicEquip?: boolean;
  };
}

export interface SpecialTierPack {
  id: string;
  cycle: 'daily' | 'weekly';
  name: string;
  subtitle: string;
  costVouchers: number;
  limit: number;
  badge?: string;
  rewards: {
    jade: number;
    stones?: number;
    pills?: number;
    tickets?: number;
    wheelTokens?: number;
    starUpStones?: number;
    skillScrolls?: number;
    beastAdvancePills?: number;
    beastEggs?: number;
    enhanceStones?: number;
    equipRarity?: Rarity;
  };
}

export interface FlashSaleItem {
  id: string;
  name: string;
  subtitle: string;
  originalVouchers: number;
  costVouchers: number;
  personalLimit: number;
  serverStockBase: number;
  tag: string;
  rewards: {
    jade?: number;
    wheelTokens?: number;
    mythicShards?: number;
    beastEggs?: number;
    starUpStones?: number;
    skillScrolls?: number;
    beastAdvancePills?: number;
    tickets?: number;
    pills?: number;
    equipRarity?: Rarity;
  };
}

export interface RechargeMilestone {
  id: string;
  amount: number;
  title: string;
  rewardTitle?: string; // 專屬稱號
  rewards: {
    jade: number;
    stones?: number;
    pills?: number;
    tickets?: number;
    wheelTokens?: number;
    mythicShards?: number;
    beastEggs?: number;
    equipRarity?: Rarity;
  };
}

export interface SingleRechargeChainTier {
  id: string;
  minAmount: number;
  name: string;
  desc: string;
  rewards: {
    jade: number;
    tickets?: number;
    wheelTokens?: number;
    starUpStones?: number;
    skillScrolls?: number;
    beastAdvancePills?: number;
    mythicShards?: number;
  };
}

export interface BattleFloatEffect {
  id: string;
  target: 'enemy' | 'player';
  text: string;
  tone: 'damage' | 'crit' | 'heal' | 'shield' | 'status' | 'beast' | 'dodge';
}

export type BattleVfxType =
  | 'none'
  | 'slash'
  | 'skill'
  | 'beast'
  | 'heal'
  | 'enemyHit'
  | 'lightning'
  | 'shield'
  | 'flame'
  | 'artifact';

export type RotationSlotKind = 'divine' | 'treasure';

export interface RotationSlotEntry {
  kind: RotationSlotKind;
  id: string;
}

export type RotationPresetId = 'burst' | 'sustain' | 'break';

export interface StatusEffect {
  type: 'shield' | 'burn' | 'armorBreak' | 'stun' | 'heal' | 'reflect' | 'antiHeal';
  value: number;
  turns: number;
}

export interface CombatLogLine {
  id: string;
  text: string;
  tone: 'player' | 'enemy' | 'beast' | 'system' | 'crit';
}

export interface BattleState {
  mode: 'explore' | 'tower' | 'heartTower' | 'demonArray' | 'worldBoss' | 'tribulation' | 'outerDemon' | 'ranking';
  rankTargetNpcId?: string;
  rankTargetRank?: number;
  rankTargetPower?: number;
  zoneId?: string;
  enemy: WorldEnemy;
  playerHp: number;
  playerMaxHp: number;
  playerMp: number;
  playerMaxMp: number;
  playerStatuses: StatusEffect[];
  enemyHp: number;
  enemyMaxHp: number;
  enemyShield: number;
  enemyEnraged: boolean;
  totalDamageDealt: number;
  nextIntent: EnemyIntent;
  enemyStatuses: StatusEffect[];
  turn: number;
  busy: boolean;
  phase: 'active' | 'victory' | 'defeat';
  logs: CombatLogLine[];
  lastShake: 'none' | 'player' | 'enemy';
  vfxType?: BattleVfxType;
  vfxSeq?: number;
  floats?: BattleFloatEffect[];
  artifactCooldown?: number;
  lastMoveBanner?: string;
  rewards?: {
    exp: number;
    stones: number;
    jade: number;
    herbs: number;
    ores: number;
    pills: number;
    tribulationPills?: number;
    starUpStones?: number;
    skillScrolls?: number;
    mythicShards?: number;
    starSand?: number;
    daoPoints?: number;
    isFirstClear?: boolean;
    achievementUnlocked?: string;
    equip?: EquipmentItem;
  };
  towerFloor?: number;
  heartTowerFloor?: number;
  isPractice?: boolean;
  // 6-slot auto-cast rotation state
  activePresetId?: RotationPresetId;
  rotationSlots?: (RotationSlotEntry | null)[];
  slotCooldowns?: number[];
  rotationCursor?: number;
  lastCastSlotIndex?: number | null;
  lastCastPath?: CultivationPathId | null;
  comboStacks?: number;
  frostStacks?: number;
  chargeNextMult?: number;
  invincibleReady?: boolean;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number; // %
  y: number; // %
  color?: string;
}

export interface RippleMark {
  id: string;
  x: number; // %
  y: number; // %
}

export interface XianYuanBonusStats {
  qiPct?: number;
  atkPct?: number;
  hpPct?: number;
  defPct?: number;
  allStatPct?: number;
  critPct?: number; // decimal e.g. 0.03 = +3%
  critDmgPct?: number;
  breakthroughBonus?: number; // decimal e.g. 0.04 = +4%
  lifestealPct?: number; // % e.g. 5 = 5%
}

export interface XianYuanAffectionTier {
  id: string;
  label: string;
  requiredAffection: number;
  bonuses: XianYuanBonusStats;
}

export interface XianYuanThemePalette {
  primary: string;
  secondary: string;
  bgGradient: string;
  glowRgba: string;
  borderColor: string;
  badgeBg: string;
}

export interface XianYuanCompanionDef {
  id: string;
  name: string;
  title: string;
  emblemChar: string;
  portraitUrl: string;
  themeColor: string;
  themeLabel: string;
  themePalette: XianYuanThemePalette;
  bio: string;
  unlockRealmIndex: number;
  unlockRealmLabel: string;
  preferredPaths: CultivationPathId[] | 'all';
  preferredPathLabel: string;
  daoBondAffectionReq: number;
  bondTitle: string;
  dualCultivateExpMult: number;
  companionQiBonusPct: number;
  talkDialogues: string[];
  dualCultivateLines: string[];
  affectionTiers: XianYuanAffectionTier[];
}

export interface XianYuanGiftDef {
  id: string;
  name: string;
  desc: string;
  stoneCost: number;
  affectionGain: number;
}

export interface XianYuanCompanionProgress {
  affection: number;
  isDaoCompanion: boolean;
  talkedToday: boolean;
  dualCultivatedToday: boolean;
  lastDialogueIndex: number;
}

export interface XianYuanState {
  companions: Record<string, XianYuanCompanionProgress>;
  activeCompanionId: string | null;
}

export type TaixuTier = 'qing' | 'purple' | 'redGold';

export type TaixuRewardKind =
  | 'costume'
  | 'treasure'
  | 'tribulationPill'
  | 'expPill'
  | 'xianYuanGift'
  | 'spiritStones';

export interface TaixuPoolItemDef {
  id: string;
  name: string;
  tier: TaixuTier;
  rarity: Rarity;
  kind: TaixuRewardKind;
  typeLabel: string;
  desc: string;
  isGrand?: boolean;
  costumeId?: string;
  treasureId?: string;
  pillId?: string;
  amount?: number;
  bonusTribulationPills?: number;
  affectionGain?: number;
}

export interface TaixuPullResult {
  uid: string;
  itemId: string;
  name: string;
  tier: TaixuTier;
  rarity: Rarity;
  kind: TaixuRewardKind;
  typeLabel: string;
  desc: string;
  isGrand: boolean;
  wasPity: boolean;
  convertedDetail?: string;
}

export interface TaixuGachaState {
  pulls: number;
  pityPurple: number; // 10 -> 0
  pityImmortal: number; // 50 -> 0
  grandWins: number;
  history: { name: string; tier: TaixuTier; at: number }[];
}

export interface ArenaCompetitor {
  id: string;
  name: string;
  daoTitle: string;
  path: CultivationPathId;
  realmIndex: number;
  realmName: string;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  crit: number; // 0..1
  critDmg: number; // multiplier e.g. 1.65
  power: number;
  rank?: number;
  isPlayer?: boolean;
}

export interface ArenaTurnEvent {
  turn: number;
  actor: 'player' | 'opponent';
  actorName: string;
  actionName: string;
  damage: number;
  isCrit: boolean;
  isSkillBurst?: boolean;
  reflectedDamage: number;
  lifestealHeal: number;
  buddhaHeal: number;
  buddhaShield: number;
  playerHpAfter: number;
  playerShieldAfter: number;
  opponentHpAfter: number;
  opponentShieldAfter: number;
  logText: string;
  highlightTag?: string;
}

export interface ArenaBattleTranscript {
  player: ArenaCompetitor;
  opponent: ArenaCompetitor;
  turns: ArenaTurnEvent[];
  winner: 'player' | 'opponent';
  totalTurns: number;
}

export interface ArenaTournamentMatch {
  id: string;
  round: 0 | 1 | 2; // 0 = QF(4), 1 = SF(2), 2 = Final(1)
  slotIndex: number;
  competitorA: ArenaCompetitor | null;
  competitorB: ArenaCompetitor | null;
  winnerId: string | null;
}

export interface ArenaTournamentState {
  season: number;
  matches: ArenaTournamentMatch[];
  status: 'active' | 'champion' | 'eliminated';
  championId: string | null;
}

export interface ArenaState {
  playerRank: number; // 1..21
  dailyChallengesUsed: number;
  dailyRewardClaimedDate: string;
  winsTotal: number;
  ladder: ArenaCompetitor[];
  ladderRealmSeed: number;
  tournament: ArenaTournamentState;
  tournamentTitlesClaimed: number;
}

export interface DaoFeastState {
  incense: number;
  offeringsCount: number;
  claimedMilestones: number[];
  seals: number;
  totalVouchersSpent: number;
}

export interface CelebrationState {
  type: 'recharge' | 'breakthrough' | 'gacha' | 'offline' | 'toast';
  title: string;
  subtitle?: string;
  amountText?: string;
  rewards?: string[];
  gachaResults?: { name: string; rarity: Rarity; typeLabel: string; isUp?: boolean }[];
  offlineSeconds?: number;
  offlineCapSeconds?: number;
  offlineCapped?: boolean;
  offlineOverflowRetained?: boolean;
  offlineExp?: number;
  offlineStones?: number;
  offlineHerbs?: number;
  offlineOres?: number;
  offlineCooldownReducedSec?: number;
  offlineCooldownRemainingSec?: number;
}

export interface GameState {
  version: string;
  saveVersion?: number;
  name: string;
  realmIndex: number; // 0..95
  realmSubLayer?: number; // 0..(N-1) 境內重數（一重～九重）
  cultivationPath: CultivationPathId | null;
  secondaryPath?: CultivationPathId | null;
  activeCultivationTrack?: 'primary' | 'secondary';
  secondaryRealmIndex?: number; // 輔修境界 0..realmIndex
  secondarySubLayer?: number; // 輔修境內重數
  secondaryExp?: number; // 輔修累計修為
  exp: number;
  resources: InventoryResources;
  buildings: Record<BuildingDefinition['id'], number>;
  skills: OwnedSkill[];
  inventory: EquipmentItem[];
  equipped: Partial<Record<EquipSlot, string>>; // slot -> item uid
  beasts: OwnedBeast[];
  // Progression & challenges
  towerFloor: number;
  heartTowerFloor?: number;
  heartTowerClaimedFloors?: number[];
  rotationPresets?: Record<RotationPresetId, (RotationSlotEntry | null)[]>;
  activeRotationPreset?: RotationPresetId;
  tribulationStage: number;
  worldBossDamageToday: number;
  worldBossRemainingHp: number;
  worldBossMaxHp: number;
  // Monetization & Events
  totalRecharged: number;
  vipClaimedLevels: number[];
  purchasedPacks: Record<string, number>; // packId -> count
  monthlyCardActive: boolean;
  lifetimeCardActive: boolean;
  battlePassActive: boolean;
  battlePassClaimed: number[];
  firstChargeUsed: Record<string, boolean>;
  doubleDirectUsed: Record<string, boolean>;
  signInDay: number; // 0..7
  lastSignInDate: string;
  sevenDayClaimed: number[];
  gachaState: {
    swordTomb: { pulls: number; pity: number; claimedMilestones: number[] };
    divineBeasts: { pulls: number; pity: number; claimedMilestones: number[] };
    [key: string]: { pulls: number; pity: number; claimedMilestones: number[] };
  };
  unlockedAuras?: string[];
  gachaGifts?: Record<string, number>;
  unlockedLimitedCostumes?: string[];
  customActivities: CustomActivity[];
  claimedCustomActivities: Record<string, boolean>;
  redeemCodes: RedeemCodeEntry[];
  redeemedCodeHistory: Record<string, number>;
  auctionBoughtIds: string[];
  // New v3.1 voucher & event systems
  activeTitle: string;
  unlockedTitles: string[];
  growthFundActive: boolean;
  growthFundClaimed: number[]; // majorRealmIndex list
  wheelLuck: number; // 0..100
  wheelSpinsTotal: number;
  lastWheelIndex: number;
  dailySpecialBought: Record<string, number>;
  weeklyPackBought: Record<string, number>;
  flashSaleBought: Record<string, number>;
  lastDailyResetKey: string;
  lastWeeklyResetKey: string;
  maxSingleRecharge: number;
  singleChainClaimed: string[];
  rechargeMilestoneClaimed: string[];
  // Realm-gated PVE strong enemies state
  demonArrayAttemptsUsed: number;
  demonArrayBossId: 'demon_ape' | 'demon_dragon';
  worldBossBestSingleDamage: number;
  worldBossMilestonesClaimed: string[];
  outerDemonClears: number;
  achievements: string[];
  // 100-NPC Leaderboard & Rank Challenge state
  rankWorshipDate: string;
  rankChallengesUsed: number;
  rankExtraChallengesBought: number;
  rankChallengesTotal: number;
  rankWinsTotal: number;
  giantSlayerWins: number;
  rankBestPosition: number; // 1..101 (101 = unranked)
  rankOverridePosition: number | null; // claimed rank by beating higher NPC
  rankMilestonesClaimed: number[];
  rankEventClaimed: string[];
  // Pill system v4.0
  pillInventory: Record<string, number>;
  dailyExpPillsUsed: number;
  statPillsUsed: Record<string, number>;
  qiBuffUntil: number; // timestamp ms
  qiBuffPct: number;
  qiBuffName: string;
  selectedBreakthroughPillId: string;
  // Ancient treasures v4.0
  treasures: OwnedTreasure[];
  treasurePulls: number;
  treasurePity: number;
  gubaoLevels?: Record<string, number>;
  gubaoShards?: Record<string, number>;
  // Costumes v4.1 (霓裳閣)
  ownedCostumes: OwnedCostume[];
  equippedCostumes: Partial<Record<CostumeSlot, string>>;
  eleganceClaimed: number[];
  costumeGachaPulls: number;
  costumeGachaPity: number;
  // XianYuan (仙緣與道侶雙修)
  xianYuan: XianYuanState;
  // Taixu Gacha & Wanxian Arena (太虛仙閣 & 萬仙論道台)
  taixuGacha: TaixuGachaState;
  arena: ArenaState;
  // Meta
  useBreakthroughPill: boolean;
  daoFoundationBonus?: number;
  thunderBodyStacks?: number;
  daoFoundations?: { realmIndex: number; tier: 'mortal' | 'earth' | 'heaven'; name: string }[];
  firstTribulationFailedRealms?: number[];
  tribulationCooldownEndAt?: number;
  pillResistanceCount?: number;
  useProtectPill?: boolean;
  selectedProtectPillId?: string;
  equippedSkills?: [string | null, string | null, string | null];
  skillLevels?: Record<string, number>;
  daoPoints?: number;
  unlockedDivinePowers?: string[];
  daoFeast?: DaoFeastState;
  autoCultivateEnabled: boolean;
  muted: boolean;
  unlockAllMaps: boolean;
  unlockAllEvents: boolean;
  totalTaps: number;
  lastSavedAt: number;
  createdAt: number;
  gmUnlocked: boolean;
  gmLogs: GmLogEntry[];
  statBonus: {
    atk: number;
    hp: number;
    def: number;
    qiMult: number;
  };
}

export interface DerivedStats {
  maxHp: number;
  maxMp: number;
  atk: number;
  def: number;
  spd: number;
  crit: number;
  critDmg: number;
  qiPerSec: number;
  secondaryQiPerSec: number;
  stonesPerSec: number;
  herbsPerMin: number;
  oresPerMin: number;
  combatPower: number;
  vipLevel: number;
  breakthroughRate: number;
  dropBonusPct: number;
  dailyExpPillCap: number;
  statPillCap: number;
  activeQiBuffPct: number;
  eleganceScore: number;
  pathReflectPct: number;
  pathLifestealPct: number;
  pathTurnShieldPct: number;
  pathTurnHealPct: number;
  pathTurnMpBonus: number;
  companionLifestealPct: number;
  xianYuanBreakthroughBonus: number;
  pctBreakdown: {
    atkPct: number;
    hpPct: number;
    defPct: number;
    qiPct: number;
    critDmgPct: number;
    treasureAtkPct: number;
    treasureHpPct: number;
    treasureQiPct: number;
    costumeAtkPct: number;
    costumeHpPct: number;
    costumeDefPct: number;
    costumeQiPct: number;
    costumeCritDmgPct: number;
    eleganceAllPct: number;
    xianYuanQiPct: number;
    companionDualQiPct: number;
  };
}
