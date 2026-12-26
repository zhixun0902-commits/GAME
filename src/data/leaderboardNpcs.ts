import { RankingNpc, RankingNpcStyle, WorldEnemy } from '../types/game';
import { RARITY_ORDER } from './rarities';

// Deterministic PRNG so the 80 procedural NPCs stay identical across reloads
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TOP_20_HANDCRAFTED: Omit<RankingNpc, 'id'>[] = [
  // 第 1 名：大道永恆圓滿（全服終極天花板）
  { name: '太初道主', sect: '鴻蒙道祖殿', style: '劍修', realmIndex: 95, power: 8.88e22, towerFloor: 360, recharged: 288888, title: '大道永恆' },
  // 第 2~3 名：混沌創世 / 太初主宰
  { name: '混沌創世帝', sect: '九天太清宮', style: '法修', realmIndex: 91, power: 1.92e22, towerFloor: 310, recharged: 188888, title: '獨斷萬古' },
  { name: '太初主宰尊', sect: '北冥鎮世宗', style: '體修', realmIndex: 87, power: 4.56e21, towerFloor: 278, recharged: 128888, title: '仙尊降世' },
  // 第 4~10 名：鴻蒙聖尊 ～ 混元無極
  { name: '紫微帝君', sect: '紫微星闕', style: '法修', realmIndex: 83, power: 9.8e20, towerFloor: 245, recharged: 98888, title: '紫氣真君' },
  { name: '玄武聖祖', sect: '北溟重嶽門', style: '體修', realmIndex: 82, power: 4.2e20, towerFloor: 222, recharged: 72888, title: '太古道尊' },
  { name: '青蓮劍尊', sect: '青蓮劍宗', style: '劍修', realmIndex: 80, power: 1.65e20, towerFloor: 205, recharged: 56888, title: '十方劍魁' },
  { name: '焚天火皇', sect: '赤霄金烏閣', style: '法修', realmIndex: 79, power: 6.4e19, towerFloor: 188, recharged: 44888, title: '渡劫真仙' },
  { name: '不滅金剛', sect: '須彌煉體寺', style: '體修', realmIndex: 78, power: 2.5e19, towerFloor: 172, recharged: 36888, title: '妖塔征服者' },
  { name: '霜雪傾城', sect: '寒冰琉璃殿', style: '劍修', realmIndex: 77, power: 9.2e18, towerFloor: 158, recharged: 28888, title: '天魔剋星' },
  { name: '無極道君', sect: '逍遙雲海觀', style: '法修', realmIndex: 76, power: 3.6e18, towerFloor: 145, recharged: 21888, title: '真仙問道' },
  // 第 11~20 名：仙尊 ～ 道祖
  { name: '九泉道祖', sect: '幽篁九泉府', style: '法修', realmIndex: 75, power: 1.2e18, towerFloor: 132, recharged: 16888, title: '仙尊降世' },
  { name: '鎮嶽仙帝', sect: '乾坤鎮魔堡', style: '體修', realmIndex: 73, power: 4.5e17, towerFloor: 120, recharged: 12888, title: '斬魔真君' },
  { name: '青嵐劍帝', sect: '青嵐劍派', style: '劍修', realmIndex: 71, power: 1.8e17, towerFloor: 112, recharged: 10888, title: '十方劍魁' },
  { name: '赤陽仙帝', sect: '純陽丹閣', style: '法修', realmIndex: 70, power: 7.4e16, towerFloor: 105, recharged: 8888 },
  { name: '斷水仙尊', sect: '秋水古門', style: '劍修', realmIndex: 68, power: 3.2e16, towerFloor: 98, recharged: 6888 },
  { name: '瑤光聖尊', sect: '星月天闕', style: '法修', realmIndex: 67, power: 1.4e16, towerFloor: 92, recharged: 5288 },
  { name: '搬山力尊', sect: '巨靈神宗', style: '體修', realmIndex: 66, power: 6.2e15, towerFloor: 86, recharged: 4288 },
  { name: '落花劍尊', sect: '青蓮劍宗', style: '劍修', realmIndex: 65, power: 2.8e15, towerFloor: 81, recharged: 3288 },
  { name: '玄陰仙尊', sect: '幽冥鬼市', style: '法修', realmIndex: 64, power: 1.3e15, towerFloor: 76, recharged: 2688 },
  { name: '赤霄仙尊', sect: '赤霄金烏閣', style: '體修', realmIndex: 64, power: 6.8e14, towerFloor: 72, recharged: 1988 },
];

const SURNAMES = ['陸', '顧', '沈', '蘇', '葉', '林', '蕭', '楚', '雲', '江', '慕', '南', '北', '洛', '謝', '溫', '白', '墨', '凌', '韓', '秦', '周', '唐', '方'];
const GIVEN_A = ['清', '青', '雲', '玄', '紫', '寒', '赤', '明', '塵', '風', '霜', '墨', '玉', '金', '松', '竹', '蓮', '星', '月', '滄'];
const GIVEN_B = ['風', '塵', '河', '淵', '舟', '羽', '陽', '鋒', '鶴', '吟', '霄', '影', '真', '逸', '瀾', '嶽', '歌', '痕', '璃', '心'];
const SECTS = ['青嵐劍派', '玄清觀', '丹霞谷', '北溟門', '流雲宗', '落日峰', '萬壑堂', '天星閣', '百草廬', '散修盟'];
const STYLES: RankingNpcStyle[] = ['劍修', '體修', '法修'];

function generateAllNpcs(): RankingNpc[] {
  const rng = mulberry32(20261220);
  const usedNames = new Set(TOP_20_HANDCRAFTED.map((n) => n.name));
  const list: RankingNpc[] = TOP_20_HANDCRAFTED.map((item, idx) => ({
    id: `npc_top_${idx + 1}`,
    ...item,
  }));

  const uniqueName = () => {
    for (let attempt = 0; attempt < 50; attempt++) {
      const n =
        SURNAMES[Math.floor(rng() * SURNAMES.length)] +
        GIVEN_A[Math.floor(rng() * GIVEN_A.length)] +
        GIVEN_B[Math.floor(rng() * GIVEN_B.length)];
      if (!usedNames.has(n)) {
        usedNames.add(n);
        return n;
      }
    }
    const fallback = `散修${usedNames.size + 1}`;
    usedNames.add(fallback);
    return fallback;
  };

  // Ranks 21..100 (80 NPCs): smoothly distributed from 混元大羅 (63) down to 練氣初期 (4)
  // Using a smooth exponential power curve from ~3e14 down to ~450 so every tier feels massive
  const count = 80;
  for (let i = 0; i < count; i++) {
    const rank = 21 + i;
    const t = i / (count - 1); // 0 at rank 21 -> 1 at rank 100
    const realmIndex = Math.max(4, Math.min(63, Math.round(63 - t * 59)));
    const logMax = Math.log10(2.8e14);
    const logMin = Math.log10(420);
    const jitter = 1 + (rng() - 0.5) * 0.08;
    const power = Math.max(380, Math.round(Math.pow(10, logMax - t * (logMax - logMin)) * jitter));
    const towerFloor = Math.max(1, Math.round(68 - t * 65));
    const recharged =
      rank <= 35
        ? Math.round(1680 - ((rank - 21) / 14) * 1000 + rng() * 150)
        : rank <= 70
          ? Math.round(580 - ((rank - 36) / 34) * 480 + rng() * 40)
          : Math.round(rng() * 48);

    list.push({
      id: `npc_gen_${rank}`,
      name: uniqueName(),
      sect: SECTS[Math.floor(rng() * SECTS.length)],
      style: STYLES[Math.floor(rng() * STYLES.length)],
      realmIndex,
      power,
      towerFloor,
      recharged,
    });
  }

  return list.sort((a, b) => b.power - a.power);
}

export const GENERATED_RANKING_NPCS: RankingNpc[] = generateAllNpcs();

export function buildNpcBattleEnemy(npc: RankingNpc, rank: number): WorldEnemy {
  const hp = Math.max(180, Math.round(npc.power * 1.15));
  const atk = Math.max(18, Math.round(npc.power * 0.145));
  const def = Math.max(10, Math.round(npc.power * 0.088));
  const spd = Math.round(105 + npc.realmIndex * 18);
  const isTop10 = rank <= 10;

  const skills: WorldEnemy['skills'] =
    npc.style === '劍修'
      ? [
          { name: '青冥御劍斬', mult: 1.05, hint: '疾速劍芒直逼要害' },
          { name: '萬劍歸宗式', mult: 1.55, effect: 'armorBreak', hint: '蓄勢凝聚劍陣，下回合大幅破甲重斬！' },
        ]
      : npc.style === '體修'
        ? [
            { name: '崩山鐵拳', mult: 1.0, hint: '剛猛近身重擊' },
            { name: '不動金剛身', mult: 0.9, effect: 'shield', hint: '下回合凝聚厚重罡氣護盾並反震！' },
          ]
        : [
            { name: '紫電引雷', mult: 1.08, hint: '雷霆術法瞬發侵襲' },
            { name: '焚天業火陣', mult: 1.48, effect: 'burn', hint: '下回合引動業火灼燒經脈！' },
          ];

  const dropRarityIndex = rank === 1 ? 9 : rank <= 3 ? 8 : rank <= 10 ? 7 : rank <= 25 ? 6 : rank <= 50 ? 5 : 3;
  const dropRarity = RARITY_ORDER[dropRarityIndex] ?? 'mythic';

  return {
    id: `rank_${npc.id}`,
    name: npc.name,
    title: `仙界第 ${rank} 名・${npc.sect}（${npc.style}）`,
    hp,
    atk,
    def,
    spd,
    expReward: Math.round(120 + Math.min(1e12, npc.power * 0.02)),
    stoneReward: Math.round(240 + Math.min(500000, Math.sqrt(npc.power) * 4)),
    herbReward: 8 + Math.floor(npc.realmIndex / 3),
    oreReward: 6 + Math.floor(npc.realmIndex / 3),
    dropRarity,
    isBoss: isTop10,
    phases: rank <= 3 ? 3 : isTop10 ? 2 : 1,
    mechanic: npc.style === '體修' ? 'shield' : isTop10 ? 'enrage' : 'none',
    mechanicLabel: `論道強敵・${npc.style}絕學${rank === 1 ? '（大道永恆天花板）' : rank <= 3 ? '（三階至高）' : isTop10 ? '（半血狂暴）' : ''}`,
    skills,
  };
}
