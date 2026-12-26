import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDamage,
  calculateOfflineRewards,
  computeAutoEquipPlan,
  createInitialGameState,
  deriveStats,
  formatNum,
  getVipLevel,
  performGachaPulls,
  resolveBreakthrough,
  scoreEquipmentItem,
  spinLuckyWheel,
} from './gameLogic';
import { REALM_STAGES } from '../data/realms';
import { RARITY_ORDER } from '../data/rarities';
import { ANCIENT_TREASURES_DATA, getTreasureBonuses, pullTreasureGacha } from '../data/ancientTreasures';
import {
  buildDemonArrayBoss,
  buildTowerEnemy,
  getEnemyNextIntent,
  getEnemyPhaseInfo,
  PVE_MODES,
} from '../data/pve';
import { buildNpcBattleEnemy, GENERATED_RANKING_NPCS } from '../data/leaderboardNpcs';
import { getTitleStackedBonus, TITLE_DEFS } from '../data/titles';
import {
  COSTUME_GACHA_PITY_LIMIT,
  COSTUMES_DATA,
  ELEGANCE_MILESTONES,
  getCostumeBonuses,
  performCostumeGachaPulls,
} from '../data/costumes';

test('initial game state starts at Mortal early with starter vouchers and equipment', () => {
  const s = createInitialGameState();
  assert.equal(s.realmIndex, 0);
  assert.equal(REALM_STAGES[s.realmIndex].fullName, '凡人初期');
  assert.equal(s.resources.vouchers, 168);
  assert.ok(s.equipped.weapon);
  assert.ok(s.equipped.armor);
  assert.equal(s.beasts.length, 1);
});

test('VIP level scales accurately with cumulative recharge', () => {
  assert.equal(getVipLevel(0), 0);
  assert.equal(getVipLevel(6), 1);
  assert.equal(getVipLevel(30), 2);
  assert.equal(getVipLevel(648), 6);
  assert.equal(getVipLevel(68888), 15);
  assert.equal(getVipLevel(999999), 15);
});

test('deriveStats increases with realm, VIP, and monthly/lifetime cards', () => {
  const base = createInitialGameState();
  const baseStats = deriveStats(base);

  const boosted = createInitialGameState();
  boosted.realmIndex = 8;
  boosted.monthlyCardActive = true;
  boosted.lifetimeCardActive = true;
  boosted.totalRecharged = 648;
  const boostedStats = deriveStats(boosted);

  assert.ok(boostedStats.atk > baseStats.atk);
  assert.ok(boostedStats.qiPerSec > baseStats.qiPerSec * 4);
  assert.equal(boostedStats.vipLevel, 6);
});

test('offline rewards calculate properly and cap at 12 hours', () => {
  const s = createInitialGameState();
  const t0 = 1_700_000_000_000;
  s.lastSavedAt = t0;

  const shortOff = calculateOfflineRewards(s, t0 + 10_000);
  assert.equal(shortOff.exp, 0);

  const twoHours = calculateOfflineRewards(s, t0 + 2 * 3600 * 1000);
  assert.equal(twoHours.seconds, 7200);
  assert.ok(twoHours.exp > 0);
  assert.ok(twoHours.stones > 0);

  const dayOff = calculateOfflineRewards(s, t0 + 48 * 3600 * 1000);
  assert.equal(dayOff.seconds, 12 * 3600);
  assert.equal(dayOff.track, 'primary');
});

test('offline rewards support secondary track using secondaryQiPerSec', () => {
  const s = createInitialGameState();
  const t0 = 1_700_000_000_000;
  s.lastSavedAt = t0;
  s.realmIndex = 20;
  s.cultivationPath = 'sword';
  s.secondaryPath = 'body';
  s.secondaryRealmIndex = 0;
  s.activeCultivationTrack = 'secondary';

  const stats = deriveStats(s, t0 + 3600 * 1000);
  const offSec = calculateOfflineRewards(s, t0 + 3600 * 1000);
  assert.equal(offSec.track, 'secondary');
  assert.equal(offSec.exp, Math.round(stats.secondaryQiPerSec * 3600 * 0.65));

  const offPri = calculateOfflineRewards(
    { ...s, activeCultivationTrack: 'primary' },
    t0 + 3600 * 1000
  );
  assert.equal(offPri.track, 'primary');
  assert.equal(offPri.exp, Math.round(stats.qiPerSec * 3600 * 0.65));
});

test('breakthrough succeeds when roll <= rate and consumes pill if enabled', () => {
  const s = createInitialGameState();
  s.exp = REALM_STAGES[0].expRequired + 10;
  s.useBreakthroughPill = true;

  const ok = resolveBreakthrough(s, 0.01);
  assert.equal(ok.success, true);
  assert.equal(ok.newRealmIndex, 1);
  assert.equal(ok.usedPill, true);
  assert.equal(ok.newExp, 10);

  const fail = resolveBreakthrough(s, 0.9999);
  assert.equal(fail.success, false);
  assert.equal(fail.newRealmIndex, 0);
  assert.ok(fail.newExp < REALM_STAGES[0].expRequired);
});

test('gacha guarantees mythic UP item when pity hits 0', () => {
  const sword = performGachaPulls('swordTomb', 1, 1, 4, () => 0.99);
  assert.equal(sword.results.length, 1);
  assert.equal(sword.results[0].rarity, 'mythic');
  assert.equal(sword.results[0].isUp, true);
  assert.equal(sword.nextPity, 50);

  const beast = performGachaPulls('divineBeasts', 1, 1, 4, () => 0.01);
  assert.equal(beast.results[0].type, 'beast');
  assert.equal(beast.results[0].rarity, 'mythic');
  assert.equal(beast.nextPity, 50);
});

test('damage calculation handles crit and armor break', () => {
  const normal = calculateDamage(100, 100, 1.0, 0, false, () => 0.5);
  const broken = calculateDamage(100, 100, 1.0, 0, true, () => 0.5);
  const crit = calculateDamage(100, 100, 1.0, 1.0, false, () => 0.5);

  assert.ok(broken.damage > normal.damage);
  assert.equal(crit.isCrit, true);
  assert.ok(crit.damage > normal.damage);
});

test('lucky wheel guarantees grand prize at 100 luck and resets gauge', () => {
  const guaranteed = spinLuckyWheel(1, 100, () => 0.99);
  assert.equal(guaranteed.results.length, 1);
  assert.equal(guaranteed.results[0].wasLuckyGuaranteed, true);
  assert.equal(guaranteed.results[0].isGrand, true);
  assert.equal(guaranteed.nextLuck, 0);

  const normal = spinLuckyWheel(1, 20, () => 0.5);
  assert.ok(normal.nextLuck === 30 || normal.nextLuck === 0);
});

test('PVE modes enforce exact realm gates 練氣/築基/金丹/元嬰/化神', () => {
  const byId = Object.fromEntries(PVE_MODES.map((m) => [m.id, m]));
  assert.equal(byId.tower.minRealmIndex, 4);
  assert.equal(byId.demonArray.minRealmIndex, 8);
  assert.equal(byId.worldBoss.minRealmIndex, 12);
  assert.equal(byId.tribulation.minRealmIndex, 16);
  assert.equal(byId.outerDemon.minRealmIndex, 20);
});

test('Tower spawns king boss every 10 floors with multi-phase HP', () => {
  const f9 = buildTowerEnemy(9);
  const f10 = buildTowerEnemy(10);
  assert.equal(f9.phases, 1);
  assert.equal(f10.isBoss, true);
  assert.equal(f10.phases, 2);
  assert.ok(f10.stoneReward > f9.stoneReward * 2);
});

test('Enemy intent telegraph reflects enrage under 50% HP and phase helper tracks 3 bars', () => {
  const dragon = buildDemonArrayBoss('demon_dragon', 8);
  const calm = getEnemyNextIntent(dragon, 1, dragon.hp, dragon.hp);
  const enraged = getEnemyNextIntent(dragon, 1, Math.round(dragon.hp * 0.4), dragon.hp);
  assert.ok(enraged.mult > calm.mult);
  assert.equal(enraged.tone, 'danger');

  assert.equal(getEnemyPhaseInfo(300, 300, 3).currentPhase, 3);
  assert.equal(getEnemyPhaseInfo(199, 300, 3).currentPhase, 2);
  assert.equal(getEnemyPhaseInfo(99, 300, 3).currentPhase, 1);
});

test('leaderboard generates 100 unique NPCs spanning 練氣 to 大道永恆圓滿', () => {
  assert.equal(GENERATED_RANKING_NPCS.length, 100);
  const uniqueNames = new Set(GENERATED_RANKING_NPCS.map((n) => n.name));
  assert.equal(uniqueNames.size, 100);

  // Rank 1: 太初道主, 大道永恆圓滿, >= 1e22
  assert.equal(GENERATED_RANKING_NPCS[0].realmIndex, 95);
  assert.ok(GENERATED_RANKING_NPCS[0].power >= 1e22);

  // Strictly descending power order
  for (let i = 0; i < 99; i++) {
    assert.ok(
      GENERATED_RANKING_NPCS[i].power >= GENERATED_RANKING_NPCS[i + 1].power,
      `Rank ${i + 1} power should be >= Rank ${i + 2}`
    );
  }

  // Bottom starters stay accessible for early players
  assert.ok(GENERATED_RANKING_NPCS[99].power < 5_000);
});

test('buildNpcBattleEnemy creates style-matched skills for 劍修/體修/法修', () => {
  const sword = GENERATED_RANKING_NPCS.find((n) => n.style === '劍修')!;
  const body = GENERATED_RANKING_NPCS.find((n) => n.style === '體修')!;
  const mage = GENERATED_RANKING_NPCS.find((n) => n.style === '法修')!;

  const eSword = buildNpcBattleEnemy(sword, 1);
  const eBody = buildNpcBattleEnemy(body, 3);
  const eMage = buildNpcBattleEnemy(mage, 2);

  assert.ok(eSword.skills && eSword.skills.length >= 2);
  assert.ok(eBody.mechanic === 'shield');
  assert.ok(eMage.skills && eMage.skills.length >= 2);
  assert.ok(eSword.title.includes('劍修'));
});

test('unlocked titles permanently stack 5-stat percentage bonuses inside deriveStats', () => {
  const base = createInitialGameState();
  base.unlockedTitles = ['初入凡塵'];
  const s1 = deriveStats(base);

  const stacked = createInitialGameState();
  stacked.unlockedTitles = ['初入凡塵', '金丹大道', '十方劍魁', '獨斷萬古'];
  const bonus = getTitleStackedBonus(stacked.unlockedTitles);
  assert.equal(bonus.atkPct, 2 + 6 + 18 + 40);
  assert.equal(bonus.defPct, 2 + 6 + 12 + 30);
  assert.equal(bonus.critDmgPct, 2 + 6 + 20 + 42);
  const s2 = deriveStats(stacked);

  assert.ok(s2.atk > s1.atk);
  assert.ok(s2.maxHp > s1.maxHp);
  assert.ok(s2.def > s1.def);
  assert.ok(s2.critDmg > s1.critDmg);
  assert.ok(s2.qiPerSec > s1.qiPerSec);
});

test('titles catalog has >= 30 entries covering all 10 rarities and key activity titles', () => {
  assert.ok(TITLE_DEFS.length >= 30);
  const rarities = new Set(TITLE_DEFS.map((t) => t.rarity));
  for (const r of RARITY_ORDER) {
    assert.ok(rarities.has(r), `Missing rarity tier ${r} in TITLE_DEFS`);
  }
  const names = new Set(TITLE_DEFS.map((t) => t.name));
  for (const mustHave of [
    '一劍破萬法',
    '萬獸之主',
    '太古藏鋒',
    '獨斷萬古',
    '十方劍魁',
    '鎮塔真君',
    '斬龍尊者',
    '逆天渡劫人',
    '域外伏魔尊',
    '天命歐皇',
    '一擲千金',
    '萬界財神',
    '天道眷顧',
    '初露鋒芒',
    '煙火人間仙',
    '問道長存',
    '九天仙帝',
    '萬道之祖',
    '大道永恆',
  ]) {
    assert.ok(names.has(mustHave), `Missing required title: ${mustHave}`);
  }
});

test('v4.0 expands realms to 96 stages across 凡界/仙界/太初至高 with 10 rarities', () => {
  assert.equal(REALM_STAGES.length, 96);
  assert.equal(REALM_STAGES[0].fullName, '凡人初期');
  assert.equal(REALM_STAGES[43].fullName, '飛升圓滿');
  assert.equal(REALM_STAGES[44].fullName, '真仙初期');
  assert.equal(REALM_STAGES[95].fullName, '大道永恆圓滿');
  assert.equal(RARITY_ORDER.length, 10);
});

test('formatNum formats 萬/億/兆/京/垓/秭 safely without NaN', () => {
  assert.equal(formatNum(NaN), '0');
  assert.equal(formatNum(Infinity), '0');
  assert.match(formatNum(1.25e5), /萬/);
  assert.match(formatNum(3.4e8), /億/);
  assert.match(formatNum(5.6e12), /兆/);
  assert.match(formatNum(7.8e16), /京/);
  assert.match(formatNum(8.88e22), /垓/);
  assert.match(formatNum(1.2e25), /秭/);
});

test('ancient treasures apply percentage bonuses and set resonance inside deriveStats', () => {
  assert.ok(ANCIENT_TREASURES_DATA.length >= 28);
  const base = createInitialGameState();
  const sBase = deriveStats(base);

  const rich = createInitialGameState();
  rich.treasures = ANCIENT_TREASURES_DATA.slice(0, 6).map((t) => ({ id: t.id, stars: 2, shards: 0 }));
  const tb = getTreasureBonuses(rich.treasures);
  assert.ok(tb.atkPct > 0 || tb.hpPct > 0 || tb.qiPct > 0);
  const sRich = deriveStats(rich);
  assert.ok(sRich.atk >= sBase.atk);
  assert.ok(sRich.maxHp >= sBase.maxHp);
  assert.ok(sRich.combatPower > sBase.combatPower);
});

test('treasure gacha guarantees high-tier drop when pity hits 0', () => {
  const res = pullTreasureGacha(1, 1, () => 0.99);
  assert.equal(res.results.length, 1);
  assert.ok(['mythic', 'saint', 'chaos', 'primordial'].includes(res.results[0].rarity));
  assert.equal(res.nextPity, 40);
});

test('costume catalog spans 3 slots with 24 items from epic to primordial and shop tiers', () => {
  assert.equal(COSTUMES_DATA.length, 24);
  const robes = COSTUMES_DATA.filter((c) => c.slot === 'robe');
  const backs = COSTUMES_DATA.filter((c) => c.slot === 'back');
  const auras = COSTUMES_DATA.filter((c) => c.slot === 'aura');
  assert.equal(robes.length, 8);
  assert.equal(backs.length, 8);
  assert.equal(auras.length, 8);

  const shopCosts = new Set(
    COSTUMES_DATA.filter((c) => c.sourceType === 'shop').map((c) => c.costVouchers)
  );
  for (const tier of [68, 128, 328, 648]) {
    assert.ok(shopCosts.has(tier), `Missing ${tier} voucher costume tier`);
  }
});

test('unlocked costumes permanently stack percentages regardless of equipped look and scale with stars', () => {
  const base = createInitialGameState();
  const sBase = deriveStats(base);

  const rich = createInitialGameState();
  rich.ownedCostumes = [
    ...base.ownedCostumes,
    { id: 'robe_zijin_di', stars: 0 },
    { id: 'back_golden_dragon', stars: 0 },
  ];
  // Leave starter costumes equipped — unequipped unlocked costumes still stack!
  const sRich = deriveStats(rich);
  assert.ok(sRich.atk > sBase.atk);
  assert.ok(sRich.maxHp > sBase.maxHp);
  assert.ok(sRich.def > sBase.def);
  assert.ok(sRich.qiPerSec > sBase.qiPerSec);
  assert.ok(sRich.eleganceScore > sBase.eleganceScore);

  const starred = createInitialGameState();
  starred.ownedCostumes = [
    ...base.ownedCostumes,
    { id: 'robe_zijin_di', stars: 5 },
    { id: 'back_golden_dragon', stars: 5 },
  ];
  const sStar = deriveStats(starred);
  assert.ok(sStar.atk > sRich.atk);
  assert.ok(sStar.eleganceScore > sRich.eleganceScore);
});

test('elegance milestones grant all-stat multipliers and register corresponding titles', () => {
  const titlesSet = new Set(TITLE_DEFS.map((t) => t.name));
  for (const ms of ELEGANCE_MILESTONES) {
    assert.ok(titlesSet.has(ms.titleName), `Missing elegance title ${ms.titleName}`);
  }
  const high = getCostumeBonuses([
    { id: 'robe_hongmeng', stars: 5 },
    { id: 'back_jiupin_lotus', stars: 5 },
    { id: 'aura_eternal_dao', stars: 5 },
  ]);
  assert.ok(high.eleganceScore >= 5000);
  assert.equal(high.eleganceAllPct, 8 + 18 + 35 + 68);
});

test('costume secret box gacha honors pity guarantee and converts duplicates into silk fragments', () => {
  const pityRes = performCostumeGachaPulls(1, 1, new Set(), () => 0.99);
  assert.equal(pityRes.results.length, 1);
  assert.ok(['saint', 'chaos', 'primordial'].includes(pityRes.results[0].rarity));
  assert.equal(pityRes.nextPity, COSTUME_GACHA_PITY_LIMIT);

  const allGachaIds = new Set(
    COSTUMES_DATA.filter((c) => c.sourceType === 'gacha').map((c) => c.id)
  );
  const dupRes = performCostumeGachaPulls(1, 1, allGachaIds, () => 0.99);
  assert.equal(dupRes.results[0].kind, 'duplicate');
  assert.ok(dupRes.results[0].silkGained > 0);
});

test('scoreEquipmentItem reflects cultivationPath weights and effective level/star scaling', () => {
  const highAtkWeapon = {
    uid: 'w_atk',
    templateId: 'eq_zixiao_sword',
    name: '紫霄太乙劍',
    slot: 'weapon' as const,
    rarity: 'immortal' as const,
    level: 3,
    stars: 1,
    atk: 820,
    def: 40,
    hp: 300,
    crit: 0.08,
    spd: 20,
    atkPct: 14,
    critDmgPct: 20,
    iconKey: 'sword',
  };
  const highHpWeapon = {
    uid: 'w_hp',
    templateId: 'eq_xuantie_blade',
    name: '玄鐵重劍',
    slot: 'weapon' as const,
    rarity: 'immortal' as const,
    level: 3,
    stars: 1,
    atk: 260,
    def: 240,
    hp: 3600,
    crit: 0.01,
    spd: 10,
    hpPct: 18,
    defPct: 16,
    iconKey: 'sword',
  };

  assert.ok(scoreEquipmentItem(highAtkWeapon, 'sword') > scoreEquipmentItem(highHpWeapon, 'sword'));
  assert.ok(scoreEquipmentItem(highHpWeapon, 'body') > scoreEquipmentItem(highAtkWeapon, 'body'));
});

test('computeAutoEquipPlan equips strictly stronger items without dropping or duplicating inventory', () => {
  const s = createInitialGameState();
  s.cultivationPath = 'sword';
  const starterWeaponUid = s.equipped.weapon!;
  const starterWeapon = s.inventory.find((i) => i.uid === starterWeaponUid)!;

  // Duplicate starter weapon with identical stats (tie -> must NOT replace)
  const tiedWeapon = { ...starterWeapon, uid: 'w_tie' };
  // Stronger weapon (strictly higher -> MUST replace)
  const betterWeapon = { ...starterWeapon, uid: 'w_better', atk: starterWeapon.atk + 250, atkPct: 8 };
  // Empty slot item (ring) -> MUST equip
  const newRing = {
    uid: 'r_jade',
    templateId: 'eq_jade_ring',
    name: '溫潤翠玉戒',
    slot: 'ring' as const,
    rarity: 'uncommon' as const,
    level: 1,
    stars: 0,
    atk: 45,
    def: 25,
    hp: 200,
    crit: 0.03,
    spd: 8,
    iconKey: 'ring',
  };

  // First test tie only -> 0 changes
  s.inventory = [...s.inventory, tiedWeapon];
  const tiePlan = computeAutoEquipPlan(s);
  assert.equal(tiePlan.changedCount, 0);
  assert.equal(tiePlan.nextEquipped.weapon, starterWeaponUid);

  // Add strictly better weapon + ring -> 2 changes, all original inventory preserved
  s.inventory = [...s.inventory, betterWeapon, newRing];
  const invLenBefore = s.inventory.length;
  const upgradePlan = computeAutoEquipPlan(s);
  assert.equal(upgradePlan.changedCount, 2);
  assert.equal(upgradePlan.nextEquipped.weapon, 'w_better');
  assert.equal(upgradePlan.nextEquipped.ring, 'r_jade');
  assert.equal(s.inventory.length, invLenBefore);
  assert.ok(s.inventory.some((i) => i.uid === starterWeaponUid));

  // Applying plan and running again yields 0 changes
  s.equipped = upgradePlan.nextEquipped;
  const secondPass = computeAutoEquipPlan(s);
  assert.equal(secondPass.changedCount, 0);
});
