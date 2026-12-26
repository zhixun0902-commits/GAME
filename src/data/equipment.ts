import { EquipSlot, EquipmentItem, Rarity } from '../types/game';
import { RARITY_META, RARITY_ORDER } from './rarities';

// Re-export so existing imports remain 100% compatible
export { RARITY_META, RARITY_ORDER };

export const SLOT_LABELS: Record<EquipSlot, string> = {
  weapon: '兵刃',
  armor: '法袍',
  ring: '戒環',
  talisman: '玉符',
  treasure: '本命寶',
};

interface EquipTemplate {
  id: string;
  name: string;
  slot: EquipSlot;
  baseRarity: Rarity;
  specialName?: string;
  specialDesc?: string;
  iconKey: string;
}

export const EQUIP_TEMPLATES: EquipTemplate[] = [
  { id: 'eq_wood_sword', name: '青竹桃木劍', slot: 'weapon', baseRarity: 'common', iconKey: 'sword' },
  { id: 'eq_qinglian_sword', name: '青蓮誅仙劍', slot: 'weapon', baseRarity: 'mythic', specialName: '青蓮綻放', specialDesc: '攻擊時額外觸發劍氣貫穿', iconKey: 'sword' },
  { id: 'eq_xuantie_blade', name: '玄鐵重劍', slot: 'weapon', baseRarity: 'rare', iconKey: 'sword' },
  { id: 'eq_zixiao_sword', name: '紫霄太乙劍', slot: 'weapon', baseRarity: 'immortal', specialName: '紫電驚雲', specialDesc: '暴擊率額外提升', iconKey: 'sword' },
  { id: 'eq_primordial_blade', name: '鴻蒙斷道劍', slot: 'weapon', baseRarity: 'primordial', specialName: '萬道歸寂', specialDesc: '極致攻擊百分比與暴擊傷害增幅', iconKey: 'sword' },
  { id: 'eq_linen_robe', name: '粗布道袍', slot: 'armor', baseRarity: 'common', iconKey: 'robe' },
  { id: 'eq_yunwu_robe', name: '雲霧青嵐袍', slot: 'armor', baseRarity: 'epic', iconKey: 'robe' },
  { id: 'eq_jinwu_armor', name: '焚天金羽甲', slot: 'armor', baseRarity: 'legendary', iconKey: 'robe' },
  { id: 'eq_chaos_robe', name: '鴻蒙玄黃袍', slot: 'armor', baseRarity: 'chaos', specialName: '萬法不侵', specialDesc: '大幅提升氣血與防禦百分比', iconKey: 'robe' },
  { id: 'eq_jade_ring', name: '溫潤翠玉戒', slot: 'ring', baseRarity: 'uncommon', iconKey: 'ring' },
  { id: 'eq_star_ring', name: '星隕乾坤戒', slot: 'ring', baseRarity: 'saint', iconKey: 'ring' },
  { id: 'eq_taichi_talisman', name: '太極鎮魂符', slot: 'talisman', baseRarity: 'rare', iconKey: 'talisman' },
  { id: 'eq_jiuxiao_seal', name: '九霄天道印', slot: 'talisman', baseRarity: 'saint', specialName: '天威鎮壓', specialDesc: '大幅提升道行與靈力吐納', iconKey: 'talisman' },
  { id: 'eq_ink_brush', name: '春秋判官筆', slot: 'treasure', baseRarity: 'epic', iconKey: 'treasure' },
  { id: 'eq_kunlun_mirror', name: '崑崙昊天鏡', slot: 'treasure', baseRarity: 'mythic', specialName: '映照乾坤', specialDesc: '攻守兼備的太古神器', iconKey: 'treasure' },
  { id: 'eq_lotus_lamp', name: '寶蓮琉璃燈', slot: 'treasure', baseRarity: 'legendary', iconKey: 'treasure' },
  { id: 'eq_bell_donghuang', name: '東皇混沌鐘', slot: 'treasure', baseRarity: 'primordial', specialName: '鐘鳴九天', specialDesc: '鎮壓萬古的無上至寶', iconKey: 'treasure' },
  { id: 'eq_pangu_axe', name: '盤古開天斧', slot: 'weapon', baseRarity: 'mythic', specialName: '開天闢地', specialDesc: '劈開混沌神鋒，極致攻擊增幅', iconKey: 'sword' },
  { id: 'eq_demon_banner', name: '噬魂天魔幡', slot: 'weapon', baseRarity: 'mythic', specialName: '萬魂哀嚎', specialDesc: '催動九幽魔煞，爆發與暴傷俱強', iconKey: 'sword' },
  { id: 'eq_merit_lotus', name: '十二品功德金蓮', slot: 'armor', baseRarity: 'mythic', specialName: '功德護體', specialDesc: '萬邪不侵，大幅強化氣血與防禦', iconKey: 'robe' },
  { id: 'eq_glaze_lamp', name: '琉璃淨世燈', slot: 'treasure', baseRarity: 'mythic', specialName: '淨世琉璃', specialDesc: '明心見性，吐納修煉與防守兼備', iconKey: 'treasure' },
  { id: 'eq_hetu_book', name: '河圖洛書', slot: 'talisman', baseRarity: 'mythic', specialName: '周天推演', specialDesc: '演算大道軌跡，五維與修煉齊升', iconKey: 'talisman' },
];

export function createEquipment(
  rarity: Rarity,
  realmIndex = 0,
  preferredTemplateId?: string
): EquipmentItem {
  const pool = preferredTemplateId
    ? EQUIP_TEMPLATES.filter((t) => t.id === preferredTemplateId)
    : EQUIP_TEMPLATES.filter((t) => {
        const diff = Math.abs(RARITY_ORDER.indexOf(t.baseRarity) - RARITY_ORDER.indexOf(rarity));
        return diff <= 2;
      });
  const tpl = pool[Math.floor(Math.random() * pool.length)] ?? EQUIP_TEMPLATES[0];
  const rMeta = RARITY_META[rarity] ?? RARITY_META.common;
  const rMult = rMeta.mult;
  const pctScale = rMeta.pctMult;
  const scale = Math.max(1, Math.pow(1.28, realmIndex * 0.6));
  const slotWeights: Record<
    EquipSlot,
    { atk: number; def: number; hp: number; crit: number; spd: number; atkPct: number; hpPct: number; defPct: number; qiPct: number; critDmgPct: number }
  > = {
    weapon: { atk: 42, def: 8, hp: 90, crit: 0.02, spd: 4, atkPct: 2.5, hpPct: 0.5, defPct: 0.5, qiPct: 1.0, critDmgPct: 4 },
    armor: { atk: 8, def: 30, hp: 320, crit: 0.005, spd: 2, atkPct: 0.5, hpPct: 3.0, defPct: 2.5, qiPct: 1.0, critDmgPct: 1 },
    ring: { atk: 24, def: 16, hp: 140, crit: 0.03, spd: 6, atkPct: 1.8, hpPct: 1.2, defPct: 1.0, qiPct: 1.5, critDmgPct: 5 },
    talisman: { atk: 20, def: 22, hp: 180, crit: 0.015, spd: 8, atkPct: 1.2, hpPct: 1.6, defPct: 1.8, qiPct: 2.6, critDmgPct: 2 },
    treasure: { atk: 32, def: 22, hp: 260, crit: 0.025, spd: 5, atkPct: 2.2, hpPct: 2.2, defPct: 1.8, qiPct: 2.2, critDmgPct: 3 },
  };
  const w = slotWeights[tpl.slot];
  const jitter = () => 0.92 + Math.random() * 0.16;

  return {
    uid: `eq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    templateId: tpl.id,
    name: tpl.name,
    slot: tpl.slot,
    rarity,
    level: 1,
    stars: 0,
    atk: Math.round(w.atk * rMult * scale * jitter()),
    def: Math.round(w.def * rMult * scale * jitter()),
    hp: Math.round(w.hp * rMult * scale * jitter()),
    crit: Number((w.crit * Math.min(3.5, Math.sqrt(rMult))).toFixed(3)),
    spd: Math.round(w.spd * Math.min(3.0, Math.sqrt(rMult))),
    atkPct: Math.round(w.atkPct * pctScale),
    hpPct: Math.round(w.hpPct * pctScale),
    defPct: Math.round(w.defPct * pctScale),
    qiPct: Math.round(w.qiPct * pctScale),
    critDmgPct: Math.round(w.critDmgPct * Math.min(5, Math.sqrt(pctScale))),
    specialName: tpl.specialName,
    specialDesc: tpl.specialDesc,
    iconKey: tpl.iconKey,
  };
}
