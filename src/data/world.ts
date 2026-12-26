import { WorldZone } from '../types/game';

export const WORLD_ZONES: WorldZone[] = [
  {
    id: 'bamboo_valley',
    name: '青竹山谷',
    subtitle: '凡人—練氣',
    minRealmIndex: 0,
    themeColor: '#3b6d4a',
    description: '終年翠竹掩映、清霧繚繞，適合初入仙途的修士歷練尋草。',
    rewardPreview: '靈石 · 靈草 · 凡品法寶',
    enemies: [
      { id: 'e_boar', name: '黑鬃山豬', title: '山谷妖獸', hp: 165, atk: 24, def: 10, spd: 88, expReward: 48, stoneReward: 70, herbReward: 4, oreReward: 1, dropRarity: 'common', skills: [{ name: '野蠻衝撞', mult: 1.2 }] },
      { id: 'e_snake', name: '青竹小蛟', title: '澤畔精怪', hp: 230, atk: 34, def: 14, spd: 102, expReward: 76, stoneReward: 105, herbReward: 6, oreReward: 2, dropRarity: 'uncommon', skills: [{ name: '毒牙纏繞', mult: 1.28, effect: 'armorBreak' }] },
    ],
    events: [
      {
        id: 'ev_bamboo_shrine',
        title: '荒廢土地古廟',
        type: 'shrine',
        narrative: '竹林深處偶遇一座青苔斑駁的石廟，香案上似乎仍殘留著一點微弱靈光。',
        choices: [
        { id: 'pray', label: '焚香叩拜', desc: '耗費 20 靈石獻祭，祈求仙緣', costStones: 20, outcomeText: '石像眼眸微亮，降下一縷清氣入體。', reward: { exp: 120, pills: 1, herbs: 8 } },
        { id: 'search', label: '細查香案', desc: '免費搜尋遺留古物', outcomeText: '於供桌暗格尋得幾塊靈石與一株百年青竹草。', reward: { stones: 110, herbs: 6 } },
        ],
      },
      {
        id: 'ev_bamboo_chest',
        title: '溪畔舊木箱',
        type: 'chest',
        narrative: '一隻被藤蔓纏繞的沉香木箱擱淺在清溪礁石上，鎖扣已經生鏽。',
        choices: [
          { id: 'open', label: '以靈力震開', desc: '開啟木箱取走寶物', outcomeText: '箱內封存著前人留下的靈石與一件精良法寶。', reward: { stones: 180, equipRarity: 'uncommon', ores: 5 } },
        ],
      },
    ],
  },
  {
    id: 'cold_pool',
    name: '碧波寒潭',
    subtitle: '練氣—築基',
    minRealmIndex: 4,
    themeColor: '#2b5e73',
    description: '潭水澄澈如鏡、寒氣逼人，水底潛藏著不少珍貴寒髓與靈魚。',
    rewardPreview: '靈石 · 玄鐵 · 稀有法寶',
    enemies: [
      { id: 'e_crab', name: '玄冰鐵蟹', title: '寒潭守衛', hp: 560, atk: 68, def: 38, spd: 95, expReward: 180, stoneReward: 240, herbReward: 8, oreReward: 6, dropRarity: 'rare', skills: [{ name: '寒鉗裂石', mult: 1.35, effect: 'armorBreak' }] },
      { id: 'e_spirit_carp', name: '化龍靈鯉', title: '潭心精英', hp: 780, atk: 90, def: 46, spd: 112, expReward: 260, stoneReward: 340, herbReward: 12, oreReward: 8, dropRarity: 'rare', isBoss: true, skills: [{ name: '碧濤狂瀾', mult: 1.48 }] },
    ],
    events: [
      {
        id: 'ev_pool_merchant',
        title: '雲遊水商',
        type: 'merchant',
        narrative: '一葉扁舟從霧中緩緩駛來，蓑衣老翁笑道：「道友，可要換些好東西？」',
        choices: [
          { id: 'buy_pill', label: '買破境丹', desc: '耗費 200 靈石購得護脈破境丹 ×2', costStones: 200, outcomeText: '老翁遞來玉瓶，轉瞬消失於水霧之中。', reward: { pills: 2, exp: 160 } },
          { id: 'buy_egg', label: '買神祕獸卵', desc: '耗費 30 仙玉換取靈獸蛋 ×1', costJade: 30, outcomeText: '獸卵溫熱微跳，似蘊含不凡靈性。', reward: { beastEggs: 1 } },
          { id: 'leave', label: '揖手告辭', desc: '不耗資源，收下老翁贈予的靈茶', outcomeText: '飲下清茶，道心澄明。', reward: { exp: 140, stones: 60 } },
        ],
      },
    ],
  },
  {
    id: 'sword_ruins',
    name: '古劍遺址',
    subtitle: '築基—金丹',
    minRealmIndex: 8,
    themeColor: '#2d6a62',
    description: '萬劍插地、殘意猶存，乃是上古青蓮劍宗演法舊地。',
    rewardPreview: '劍意修為 · 史詩法寶',
    enemies: [
      { id: 'e_sword_puppet', name: '殘劍傀儡', title: '護陵機關', hp: 1650, atk: 185, def: 96, spd: 118, expReward: 620, stoneReward: 680, herbReward: 14, oreReward: 16, dropRarity: 'epic', skills: [{ name: '殘鋒三連', mult: 1.45, effect: 'armorBreak' }] },
      { id: 'e_sword_wraith', name: '青蓮劍魂', title: '遺址守護者', hp: 2350, atk: 245, def: 120, spd: 132, expReward: 950, stoneReward: 980, herbReward: 18, oreReward: 24, dropRarity: 'epic', isBoss: true, skills: [{ name: '孤蓮斷空', mult: 1.65 }] },
    ],
    events: [
      {
        id: 'ev_sword_stele',
        title: '無字劍碑',
        type: 'opportunity',
        narrative: '一塊十丈青石碑矗立霧中，碑身佈滿細密劍痕，令你體內靈氣微動。',
        choices: [
          { id: 'comprehend', label: '靜坐參悟', desc: '消耗少許氣血悟道，獲取巨量修為', outcomeText: '劍意貫體，恍惚間似見萬劍朝宗！', reward: { exp: 1250, jade: 25 }, riskDamagePct: 0.1 },
          { id: 'dig', label: '掘開碑座', desc: '尋找遺留劍匣', outcomeText: '掘出一口古樸劍匣，內含一件史詩法寶。', reward: { equipRarity: 'epic', ores: 18 } },
        ],
      },
    ],
  },
  {
    id: 'flame_canyon',
    name: '炎龍峽谷',
    subtitle: '金丹—元嬰',
    minRealmIndex: 12,
    themeColor: '#a84a2d',
    description: '赤岩千丈，地火噴湧，傳聞曾有金烏與火龍於此爭鋒。',
    rewardPreview: '赤焰靈礦 · 傳說法寶',
    enemies: [
      { id: 'e_fire_lizard', name: '赤焰地龍', title: '熔岩凶獸', hp: 4600, atk: 460, def: 230, spd: 130, expReward: 1850, stoneReward: 1900, herbReward: 24, oreReward: 30, dropRarity: 'legendary', skills: [{ name: '熔岩噴吐', mult: 1.5, effect: 'burn' }] },
      { id: 'e_flame_lord', name: '炎獄火君', title: '峽谷霸主', hp: 6800, atk: 620, def: 310, spd: 145, expReward: 2900, stoneReward: 2800, herbReward: 32, oreReward: 42, dropRarity: 'legendary', isBoss: true, skills: [{ name: '業火焚原', mult: 1.72, effect: 'burn' }] },
    ],
    events: [
      {
        id: 'ev_flame_lotus',
        title: '地心火蓮',
        type: 'opportunity',
        narrative: '岩漿池心緩緩綻開一朵赤金火蓮，散發驚人的純陽靈氣。',
        choices: [
          { id: 'pluck', label: '冒險採擷', desc: '採摘火蓮煉化，獲得大量修為與破境丹', outcomeText: '真火煉體，修為節節攀升。', reward: { exp: 3400, pills: 3, stones: 1800 } },
          { id: 'absorb', label: '遠距引氣', desc: '安穩吸收火蓮餘韻', outcomeText: '獲益匪淺，並拾得數枚赤焰仙玉。', reward: { exp: 2100, jade: 45, ores: 24 } },
        ],
      },
    ],
  },
  {
    id: 'ghost_market',
    name: '幽冥鬼市',
    subtitle: '元嬰—化神',
    minRealmIndex: 16,
    themeColor: '#5b4b6e',
    description: '白日不顯、夜幕降臨之異界市集，偶有上古殘卷流落其中。',
    rewardPreview: '稀有仙玉 · 傳說/仙品',
    enemies: [
      { id: 'e_ghost_guard', name: '陰冥執法使', title: '鬼市巡役', hp: 11500, atk: 1050, def: 540, spd: 150, expReward: 5600, stoneReward: 5200, herbReward: 40, oreReward: 48, dropRarity: 'legendary', skills: [{ name: '鎖魂鐵鏈', mult: 1.48, effect: 'stun' }] },
    ],
    events: [
      {
        id: 'ev_ghost_stall',
        title: '盲眼老者的攤位',
        type: 'merchant',
        narrative: '昏黃燈籠下，一張殘破竹席上擺著三件沾滿塵土的古物。',
        choices: [
          { id: 'buy_mystery', label: '重金買斷', desc: '耗費 80 仙玉買下盲盒古匣', costJade: 80, outcomeText: '匣中竟是一枚靈韻逼人的仙品寶物與靈獸蛋！', reward: { equipRarity: 'immortal', beastEggs: 2 } },
          { id: 'barter', label: '靈石淘寶', desc: '耗費 800 靈石挑一件殘簡', costStones: 800, outcomeText: '殘簡內藏妙法，修為精進。', reward: { exp: 6500, pills: 4 } },
        ],
      },
    ],
  },
  {
    id: 'cloud_ruins',
    name: '九天雲墟',
    subtitle: '化神—煉虛',
    minRealmIndex: 20,
    themeColor: '#8d7244',
    description: '懸浮於萬丈雲海之上的仙宮遺跡，金霞照耀，靈氣濃郁十倍。',
    rewardPreview: '海量修為 · 仙品法寶',
    enemies: [
      { id: 'e_cloud_general', name: '天兵金甲衛', title: '雲墟殘靈', hp: 28000, atk: 2450, def: 1250, spd: 170, expReward: 16000, stoneReward: 13500, herbReward: 60, oreReward: 70, dropRarity: 'immortal', skills: [{ name: '裂雲金戈', mult: 1.6, effect: 'armorBreak' }] },
    ],
    events: [
      {
        id: 'ev_cloud_hall',
        title: '瑤池殘殿',
        type: 'chest',
        narrative: '琉璃瓦片間藏著一隻玉雕寶箱，靈光透出雲層。',
        choices: [
          { id: 'open_cloud', label: '開匣取寶', desc: '開啟瑤池玉匣', outcomeText: '得仙玉與仙品重寶！', reward: { jade: 120, stones: 12000, equipRarity: 'immortal' } },
        ],
      },
    ],
  },
  {
    id: 'ancient_forbidden',
    name: '太古禁地',
    subtitle: '合體—大乘',
    minRealmIndex: 28,
    themeColor: '#483b54',
    description: '連大乘老祖亦須小心謹慎的絕域，步步殺機卻暗藏成神機緣。',
    rewardPreview: '鴻蒙紫氣 · 神品機緣',
    enemies: [
      { id: 'e_ancient_beast', name: '饕餮殘影', title: '太古凶靈', hp: 92000, atk: 7600, def: 3800, spd: 205, expReward: 78000, stoneReward: 48000, herbReward: 120, oreReward: 140, dropRarity: 'mythic', isBoss: true, skills: [{ name: '吞天噬地', mult: 1.78, effect: 'armorBreak' }] },
    ],
    events: [
      {
        id: 'ev_chaos_stone',
        title: '鴻蒙石柱',
        type: 'shrine',
        narrative: '古老石柱刻滿先天道紋，散發出超越凡塵的蒼茫氣息。',
        choices: [
          { id: 'merge', label: '融合道紋', desc: '領悟太古大道', outcomeText: '大道共鳴，修為暴漲！', reward: { exp: 95000, pills: 6, jade: 200 } },
        ],
      },
    ],
  },
  {
    id: 'ascension_ladder',
    name: '登仙天梯',
    subtitle: '渡劫—飛升',
    minRealmIndex: 36,
    themeColor: '#a67c33',
    description: '九千九百九十九階漢白玉天階直通仙界南天門，渡過即證長生。',
    rewardPreview: '飛升仙韻 · 神品至寶',
    enemies: [
      { id: 'e_heaven_guard', name: '紫微天將', title: '飛升試煉官', hp: 280000, atk: 22000, def: 11200, spd: 245, expReward: 260000, stoneReward: 120000, herbReward: 220, oreReward: 260, dropRarity: 'mythic', isBoss: true, skills: [{ name: '天罰九雷', mult: 1.88, effect: 'stun' }] },
    ],
    events: [
      {
        id: 'ev_ascension_gate',
        title: '仙門垂光',
        type: 'opportunity',
        narrative: '天門緩緩啟開一線，仙界金雲傾瀉而下。',
        choices: [
          { id: 'baptize', label: '沐浴仙光', desc: '洗滌凡胎，成就仙身', outcomeText: '仙光灌頂，獲神品至寶與海量仙玉！', reward: { exp: 320000, jade: 520, equipRarity: 'mythic', pills: 10 } },
        ],
      },
    ],
  },
];

export const ZONE_BY_ID: Record<string, WorldZone> = Object.fromEntries(
  WORLD_ZONES.map((z) => [z.id, z])
);
