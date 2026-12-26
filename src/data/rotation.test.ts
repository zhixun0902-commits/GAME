import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDefaultRotationPresets,
  pickNextRotationSlot,
  ROTATION_PRESET_ORDER,
  ROTATION_SLOT_COUNT,
  swapRotationSlots,
} from './rotation';
import {
  buildHeartTowerEnemy,
  getHeartTowerBossArchetype,
  getHeartTowerFirstClearRewards,
} from './heartTower';
import { getEnemyNextIntent } from './pve';
import { createInitialGameState, deriveStats } from '../systems/gameLogic';
import { mergeWithDefaults } from '../systems/storage';

test('pickNextRotationSlot follows order 1..6, skips cooldowns, and responds to swapRotationSlots', () => {
  const s = createInitialGameState();
  s.realmIndex = 20;
  s.cultivationPath = 'sword';
  s.secondaryPath = 'buddha';
  const presets = buildDefaultRotationPresets(s);
  const burst = presets.burst;
  assert.equal(burst.length, ROTATION_SLOT_COUNT);

  // Initial pick from cursor 0 picks slot 0
  assert.equal(pickNextRotationSlot(burst, [0, 0, 0, 0, 0, 0], 0), 0);

  // Skips cooldown slots cleanly
  assert.equal(pickNextRotationSlot(burst, [2, 1, 0, 0, 0, 0], 0), 2);

  // Wraps around from cursor 4
  assert.equal(pickNextRotationSlot(burst, [0, 2, 2, 2, 1, 1], 4), 0);

  // Returns -1 when all slots are on cooldown
  assert.equal(pickNextRotationSlot(burst, [1, 1, 1, 1, 1, 1], 0), -1);

  // Swapping slots 0 and 1 actually changes the ordered entry sequence
  const swapped = swapRotationSlots(burst, 0, 1);
  assert.deepEqual(swapped[0], burst[1]);
  assert.deepEqual(swapped[1], burst[0]);
});

test('Heart-Questioning Tower spawns armoredTortoise / thornsPuppet / bloodFiend every 5th floor', () => {
  assert.equal(getHeartTowerBossArchetype(1), null);
  assert.equal(getHeartTowerBossArchetype(4), null);
  assert.equal(getHeartTowerBossArchetype(5), 'armoredTortoise');
  assert.equal(getHeartTowerBossArchetype(10), 'thornsPuppet');
  assert.equal(getHeartTowerBossArchetype(15), 'bloodFiend');
  assert.equal(getHeartTowerBossArchetype(20), 'armoredTortoise');

  const tortoise = buildHeartTowerEnemy(5);
  assert.equal(tortoise.name, '玄甲古龜');
  assert.equal(tortoise.mechanic, 'armoredTortoise');
  assert.ok((tortoise.initialShieldPct ?? 0) > 0.2);
  const reg5 = buildHeartTowerEnemy(4);
  assert.ok(tortoise.def > reg5.def * 1.8, 'tortoise should have much higher DEF');
  assert.equal(getEnemyNextIntent(tortoise, 1, tortoise.hp, tortoise.hp).effect, 'shield');

  const puppet = buildHeartTowerEnemy(10);
  assert.equal(puppet.name, '反震傀儡');
  assert.equal(puppet.mechanic, 'thornsPuppet');
  assert.equal(getEnemyNextIntent(puppet, 1, puppet.hp, puppet.hp).effect, undefined);
  assert.equal(getEnemyNextIntent(puppet, 2, puppet.hp, puppet.hp).effect, 'reflect');
  assert.equal(getEnemyNextIntent(puppet, 3, puppet.hp, puppet.hp).effect, 'reflect');
  assert.equal(getEnemyNextIntent(puppet, 4, puppet.hp, puppet.hp).effect, undefined);

  const fiend = buildHeartTowerEnemy(15);
  assert.equal(fiend.name, '血煞魔修');
  assert.equal(fiend.mechanic, 'bloodFiend');
  assert.equal(getEnemyNextIntent(fiend, 1, fiend.hp, fiend.hp).effect, 'lifesteal');

  // Rewards are modest and practice mode grants 0
  const bossRw = getHeartTowerFirstClearRewards(5);
  assert.ok(bossRw.starSand > 0 && bossRw.mythicShards > 0 && bossRw.stones > 0);
  const practiceTortoise = buildHeartTowerEnemy(5, true);
  assert.equal(practiceTortoise.stoneReward, 0);
  assert.equal(practiceTortoise.expReward, 0);
});

test('mergeWithDefaults safely migrates legacy saves with heartTowerFloor 0 and auto-filled 6-slot presets', () => {
  const legacy = mergeWithDefaults({
    realmIndex: 21,
    exp: 888888,
    cultivationPath: 'magic',
  } as unknown as Record<string, unknown>);

  assert.equal(legacy.realmIndex, 21);
  assert.equal(legacy.exp, 888888);
  assert.equal(legacy.heartTowerFloor, 0);
  assert.deepEqual(legacy.heartTowerClaimedFloors, []);
  assert.equal(legacy.activeRotationPreset, 'burst');
  for (const pid of ROTATION_PRESET_ORDER) {
    assert.equal(legacy.rotationPresets?.[pid].length, ROTATION_SLOT_COUNT);
    assert.ok(legacy.rotationPresets?.[pid].some(Boolean));
  }
});

test('reordering rotation slots and switching presets never inflates combatPower', () => {
  const base = createInitialGameState();
  base.realmIndex = 20;
  base.cultivationPath = 'sword';
  base.secondaryPath = 'demon';
  const presets = buildDefaultRotationPresets(base);

  const powerBurst = deriveStats({
    ...base,
    activeRotationPreset: 'burst',
    rotationPresets: presets,
  }).combatPower;
  const powerBreak = deriveStats({
    ...base,
    activeRotationPreset: 'break',
    rotationPresets: presets,
  }).combatPower;
  const powerSwapped = deriveStats({
    ...base,
    activeRotationPreset: 'burst',
    rotationPresets: {
      ...presets,
      burst: swapRotationSlots(presets.burst, 0, 3),
    },
  }).combatPower;

  assert.equal(powerBurst, powerBreak);
  assert.equal(powerBurst, powerSwapped);
});
