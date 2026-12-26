import { AncientTreasureDef, OwnedTreasure, Rarity, TreasureSetDef } from '../types/game';
import { RARITY_META } from './rarities';

export const TREASURE_GACHA_COST_SINGLE_JADE = 280;
export const TREASURE_GACHA_COST_TEN_JADE = 2500;
export const TREASURE_PITY_LIMIT = 40;
export const TREASURE_SHARDS_PER_STAR = [1, 2, 3, 4, 5]; // shards to go from s -> s+1

export const ANCIENT_TREASURES_DATA: AncientTreasureDef[] = [
  // 套裝 1：洪荒四靈 (set_four_spirits)
  { id: 'tr_qinglong_pearl', name: '太古青龍珠', rarity: 'mythic', setId: 'set_four_spirits', lore: '凝聚東方乙木雷氣之龍珠。', atkPct: 8, hpPct: 6, defPct: 4, qiPct: 8, dropPct: 3 },
  { id: 'tr_zhuque_feather', name: '離火朱雀翎', rarity: 'immortal', setId: 'set_four_spirits', lore: '南方離火神禽褪落之真翎。', atkPct: 9, hpPct: 4, defPct: 3, qiPct: 5, dropPct: 2 },
  { id: 'tr_baihu_token', name: '庚金白虎令', rarity: 'immortal', setId: 'set_four_spirits', lore: '主掌殺伐之西方白虎古令。', atkPct: 10, hpPct: 3, defPct: 5, qiPct: 4, dropPct: 2 },
  { id: 'tr_xuanwu_shell', name: '玄冥龜甲片', rarity: 'mythic', setId: 'set_four_spirits', lore: '北冥聖獸玄武背甲殘片，固守本源。', atkPct: 3, hpPct: 11, defPct: 10, qiPct: 5, dropPct: 3 },

  // 套裝 2：太古劍陣 (set_zhuxian)
  { id: 'tr_zhuxian_sword', name: '誅仙古劍', rarity: 'chaos', setId: 'set_zhuxian', lore: '非銅非鐵亦非鋼，劍鋒直指九霄。', atkPct: 18, hpPct: 5, defPct: 4, qiPct: 8, dropPct: 4 },
  { id: 'tr_luxian_sword', name: '戮仙古劍', rarity: 'saint', setId: 'set_zhuxian', lore: '殺氣衝霄，斬盡世間萬魔。', atkPct: 15, hpPct: 4, defPct: 4, qiPct: 6, dropPct: 3 },
  { id: 'tr_xianxian_sword', name: '陷仙古劍', rarity: 'saint', setId: 'set_zhuxian', lore: '劍意化陣，困鎖太乙大羅。', atkPct: 14, hpPct: 6, defPct: 5, qiPct: 7, dropPct: 3 },
  { id: 'tr_juexian_sword', name: '絕仙古劍', rarity: 'saint', setId: 'set_zhuxian', lore: '絕斷天地生機，鋒芒無匹。', atkPct: 16, hpPct: 4, defPct: 3, qiPct: 7, dropPct: 3 },

  // 套裝 3：鴻蒙創世錄 (set_hongmeng)
  { id: 'tr_pangu_axe', name: '盤古開天斧殘片', rarity: 'primordial', setId: 'set_hongmeng', lore: '開闢混沌之斧刃殘片，蘊含創世偉力。', atkPct: 26, hpPct: 18, defPct: 14, qiPct: 20, dropPct: 8 },
  { id: 'tr_zaohua_jade', name: '造化玉碟', rarity: 'primordial', setId: 'set_hongmeng', lore: '記載三千大道法則之至高玉碟。', atkPct: 18, hpPct: 20, defPct: 16, qiPct: 32, dropPct: 10 },
  { id: 'tr_chaos_bell', name: '混沌鐘', rarity: 'primordial', setId: 'set_hongmeng', lore: '鐘聲震盪時空，鎮壓鴻蒙萬古。', atkPct: 20, hpPct: 24, defPct: 22, qiPct: 18, dropPct: 8 },
  { id: 'tr_hongmeng_ruler', name: '鴻蒙量天尺', rarity: 'chaos', setId: 'set_hongmeng', lore: '玄黃功德所化，丈量宇宙邊界。', atkPct: 19, hpPct: 14, defPct: 12, qiPct: 18, dropPct: 6 },

  // 套裝 4：山河鎮世 (set_mountain_river)
  { id: 'tr_shanhe_scroll', name: '山河社稷圖', rarity: 'mythic', setId: 'set_mountain_river', lore: '畫卷展開可收萬里山川。', atkPct: 6, hpPct: 12, defPct: 9, qiPct: 10, dropPct: 5 },
  { id: 'tr_kongtong_seal', name: '崆峒古印', rarity: 'legendary', setId: 'set_mountain_river', lore: '人道氣運重寶，鎮守八荒。', atkPct: 6, hpPct: 8, defPct: 8, qiPct: 6, dropPct: 3 },
  { id: 'tr_kunlun_mirror', name: '崑崙昊天鏡', rarity: 'immortal', setId: 'set_mountain_river', lore: '洞照前塵今生，破除萬千幻象。', atkPct: 7, hpPct: 7, defPct: 7, qiPct: 9, dropPct: 5 },
  { id: 'tr_sheji_ding', name: '九州鎮世鼎', rarity: 'legendary', setId: 'set_mountain_river', lore: '古樸厚重，承載一方大地靈脈。', atkPct: 5, hpPct: 10, defPct: 9, qiPct: 6, dropPct: 3 },

  // 套裝 5：乾坤丹道 (set_celestial_alchemy)
  { id: 'tr_bagua_furnace', name: '太上八卦爐', rarity: 'mythic', setId: 'set_celestial_alchemy', lore: '三昧真火長燃，煉出無上仙丹。', atkPct: 7, hpPct: 9, defPct: 7, qiPct: 14, dropPct: 6 },
  { id: 'tr_qinglian_lamp', name: '太虛青蓮燈', rarity: 'immortal', setId: 'set_celestial_alchemy', lore: '燈芯不滅，引導修士神魂澄明。', atkPct: 5, hpPct: 8, defPct: 6, qiPct: 12, dropPct: 5 },
  { id: 'tr_puti_branch', name: '菩提妙樹枝', rarity: 'legendary', setId: 'set_celestial_alchemy', lore: '一葉一菩提，大幅提升悟道效率。', atkPct: 4, hpPct: 7, defPct: 5, qiPct: 11, dropPct: 4 },
  { id: 'tr_shennong_ding', name: '神農百草壺', rarity: 'epic', setId: 'set_celestial_alchemy', lore: '藏納百草菁華，藥效綿長。', atkPct: 3, hpPct: 6, defPct: 5, qiPct: 7, dropPct: 4 },

  // 套裝 6：太初星宇 (set_primordial_chaos)
  { id: 'tr_hetu_luoshu', name: '河圖洛書', rarity: 'chaos', setId: 'set_primordial_chaos', lore: '演繹周天星斗與先天八卦之奇書。', atkPct: 13, hpPct: 13, defPct: 12, qiPct: 22, dropPct: 8 },
  { id: 'tr_xinghe_plate', name: '紫微星盤', rarity: 'saint', setId: 'set_primordial_chaos', lore: '牽引北斗七星與紫微帝氣。', atkPct: 12, hpPct: 10, defPct: 10, qiPct: 16, dropPct: 6 },
  { id: 'tr_taiji_diagram', name: '先天太極圖', rarity: 'chaos', setId: 'set_primordial_chaos', lore: '陰陽流轉，萬法歸宗。', atkPct: 14, hpPct: 16, defPct: 15, qiPct: 20, dropPct: 7 },
  { id: 'tr_jiuzhuan_lotus', name: '九轉金蓮台', rarity: 'saint', setId: 'set_primordial_chaos', lore: '坐臥蓮台之上，萬劫不沾身。', atkPct: 10, hpPct: 15, defPct: 13, qiPct: 15, dropPct: 6 },

  // 散件傳世古寶 (4 件地品～天品入門遺寶)
  { id: 'tr_ink_stone', name: '文昌硯台', rarity: 'epic', lore: '古儒遺珍，靜心養氣。', atkPct: 4, hpPct: 4, defPct: 4, qiPct: 6, dropPct: 3 },
  { id: 'tr_cloud_flute', name: '碧玉雲笛', rarity: 'epic', lore: '笛聲清越，可安撫靈獸心神。', atkPct: 5, hpPct: 5, defPct: 3, qiPct: 5, dropPct: 4 },
  { id: 'tr_sun_moon_fan', name: '陰陽芭蕉扇', rarity: 'legendary', lore: '一扇風起雲湧，威勢驚人。', atkPct: 8, hpPct: 5, defPct: 4, qiPct: 6, dropPct: 4 },
  { id: 'tr_donghuang_seal', name: '東皇太一印', rarity: 'chaos', lore: '遠古妖帝掌天之印璽。', atkPct: 17, hpPct: 14, defPct: 12, qiPct: 16, dropPct: 6 },
];

export const TREASURE_BY_ID: Record<string, AncientTreasureDef> = Object.fromEntries(
  ANCIENT_TREASURES_DATA.map((t) => [t.id, t])
);

export const TREASURE_SETS: TreasureSetDef[] = [
  {
    id: 'set_four_spirits',
    name: '洪荒四靈',
    desc: '集齊青龍、朱雀、白虎、玄武四靈遺寶',
    memberIds: ['tr_qinglong_pearl', 'tr_zhuque_feather', 'tr_baihu_token', 'tr_xuanwu_shell'],
    bonus: { atkPct: 24, hpPct: 28, defPct: 24, qiPct: 20, dropPct: 10 },
  },
  {
    id: 'set_zhuxian',
    name: '太古劍陣',
    desc: '集齊誅、戮、陷、絕四口上古神劍',
    memberIds: ['tr_zhuxian_sword', 'tr_luxian_sword', 'tr_xianxian_sword', 'tr_juexian_sword'],
    bonus: { atkPct: 68, hpPct: 25, defPct: 22, qiPct: 28, dropPct: 12 },
  },
  {
    id: 'set_hongmeng',
    name: '鴻蒙創世錄',
    desc: '集齊盤古斧、造化玉碟、混沌鐘、量天尺',
    memberIds: ['tr_pangu_axe', 'tr_zaohua_jade', 'tr_chaos_bell', 'tr_hongmeng_ruler'],
    bonus: { atkPct: 95, hpPct: 95, defPct: 80, qiPct: 110, dropPct: 30 },
  },
  {
    id: 'set_mountain_river',
    name: '山河鎮世',
    desc: '集齊山河圖、崆峒印、昊天鏡、鎮世鼎',
    memberIds: ['tr_shanhe_scroll', 'tr_kongtong_seal', 'tr_kunlun_mirror', 'tr_sheji_ding'],
    bonus: { atkPct: 20, hpPct: 32, defPct: 30, qiPct: 24, dropPct: 14 },
  },
  {
    id: 'set_celestial_alchemy',
    name: '乾坤丹道',
    desc: '集齊八卦爐、青蓮燈、菩提枝、百草壺',
    memberIds: ['tr_bagua_furnace', 'tr_qinglian_lamp', 'tr_puti_branch', 'tr_shennong_ding'],
    bonus: { atkPct: 18, hpPct: 22, defPct: 18, qiPct: 48, dropPct: 18 },
  },
  {
    id: 'set_primordial_chaos',
    name: '太初星宇',
    desc: '集齊河圖洛書、紫微星盤、太極圖、九轉蓮台',
    memberIds: ['tr_hetu_luoshu', 'tr_xinghe_plate', 'tr_taiji_diagram', 'tr_jiuzhuan_lotus'],
    bonus: { atkPct: 58, hpPct: 62, defPct: 55, qiPct: 75, dropPct: 22 },
  },
];

export function getTreasureBonuses(owned: OwnedTreasure[] | undefined): {
  atkPct: number;
  hpPct: number;
  defPct: number;
  qiPct: number;
  dropPct: number;
  activeSetIds: string[];
} {
  let atkPct = 0;
  let hpPct = 0;
  let defPct = 0;
  let qiPct = 0;
  let dropPct = 0;
  const ownedIds = new Set<string>();

  if (Array.isArray(owned)) {
    for (const o of owned) {
      const def = TREASURE_BY_ID[o.id];
      if (!def) continue;
      ownedIds.add(o.id);
      const starMult = 1 + Math.max(0, o.stars) * 0.45;
      atkPct += def.atkPct * starMult;
      hpPct += def.hpPct * starMult;
      defPct += def.defPct * starMult;
      qiPct += def.qiPct * starMult;
      dropPct += def.dropPct * starMult;
    }
  }

  const activeSetIds: string[] = [];
  for (const setDef of TREASURE_SETS) {
    if (setDef.memberIds.every((id) => ownedIds.has(id))) {
      activeSetIds.push(setDef.id);
      atkPct += setDef.bonus.atkPct;
      hpPct += setDef.bonus.hpPct;
      defPct += setDef.bonus.defPct;
      qiPct += setDef.bonus.qiPct;
      dropPct += setDef.bonus.dropPct;
    }
  }

  return {
    atkPct: Math.round(atkPct),
    hpPct: Math.round(hpPct),
    defPct: Math.round(defPct),
    qiPct: Math.round(qiPct),
    dropPct: Math.round(dropPct),
    activeSetIds,
  };
}

export interface TreasurePullResult {
  treasureId: string;
  name: string;
  rarity: Rarity;
}

export function pullTreasureGacha(
  count: number,
  currentPity: number,
  rng = Math.random
): { results: TreasurePullResult[]; nextPity: number } {
  const results: TreasurePullResult[] = [];
  let pity = Math.max(1, currentPity);

  const highPool = ANCIENT_TREASURES_DATA.filter((t) => RARITY_META[t.rarity].rank >= 7); // 神品..鴻蒙
  const primordialPool = ANCIENT_TREASURES_DATA.filter((t) => t.rarity === 'primordial');
  const chaosPool = ANCIENT_TREASURES_DATA.filter((t) => t.rarity === 'chaos' || t.rarity === 'saint');
  const midPool = ANCIENT_TREASURES_DATA.filter((t) => t.rarity === 'immortal' || t.rarity === 'legendary');
  const basePool = ANCIENT_TREASURES_DATA.filter((t) => t.rarity === 'epic');

  for (let i = 0; i < count; i++) {
    pity -= 1;
    const roll = rng();
    let chosen: AncientTreasureDef;
    if (pity <= 0 || roll < 0.08) {
      pity = TREASURE_PITY_LIMIT;
      if (roll < 0.015 && primordialPool.length > 0) {
        chosen = primordialPool[Math.floor(rng() * primordialPool.length)];
      } else if (roll < 0.045 && chaosPool.length > 0) {
        chosen = chaosPool[Math.floor(rng() * chaosPool.length)];
      } else {
        chosen = highPool[Math.floor(rng() * highPool.length)];
      }
    } else if (roll < 0.42) {
      chosen = midPool[Math.floor(rng() * midPool.length)];
    } else {
      chosen = basePool[Math.floor(rng() * basePool.length)];
    }
    results.push({ treasureId: chosen.id, name: chosen.name, rarity: chosen.rarity });
  }

  return { results, nextPity: pity };
}
