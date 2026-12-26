import { CultivationPathId } from '../types/game';

export type DaoFoundationTierId = 'mortal' | 'earth' | 'heaven';

export interface DaoFoundationMeta {
  id: DaoFoundationTierId;
  name: string;
  shortTag: string;
  minPct: number;
  bonusPct: number; // permanent additive % to atk/hp/def upon success
  extraWaves: number;
  hasHeartDemon: boolean;
  failLossPct: number; // fraction of reqExp lost on manual fail (after first-fail protection)
  accentColor: string;
  bgColor: string;
  borderColor: string;
  desc: string;
}

export const TRIBULATION_COOLDOWN_MAX_MS = 14_400 * 1000; // 4 hours cap (14400s)

/**
 * Returns manual tribulation failure cooldown (ms) scaled by major realm index:
 * 凡人(0)=30s, 練氣(1)=60s, 築基(2)=3m, 金丹(3)=8m, 元嬰(4)=15m,
 * 化神(5)=30m, 煉虛(6)=45m, 合體(7)=60m, 大乘(8)=90m, 渡劫(9)=120m,
 * 飛升/真仙以上(>=10): +30m per major realm, capped at 4h (14400s).
 */
export function getTribulationCooldownMs(majorRealmIndex: number): number {
  const m = Math.max(0, Math.floor(majorRealmIndex));
  const tableSec = [
    30, // 0 凡人
    60, // 1 練氣
    180, // 2 築基 (3m)
    480, // 3 金丹 (8m)
    900, // 4 元嬰 (15m)
    1800, // 5 化神 (30m)
    2700, // 6 煉虛 (45m)
    3600, // 7 合體 (60m)
    5400, // 8 大乘 (90m)
    7200, // 9 渡劫 (120m)
  ];
  if (m < tableSec.length) return tableSec[m] * 1000;
  const extraMin = (m - 9) * 30;
  const totalSec = Math.min(14_400, 7200 + extraMin * 60);
  return totalSec * 1000;
}

export function formatCooldownDuration(totalSeconds: number): string {
  const sec = Math.max(0, Math.ceil(totalSeconds));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (h > 0) return `${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
}

export const TRIBULATION_COOLDOWN_MS = getTribulationCooldownMs(0); // legacy alias

export const DAO_FOUNDATIONS: Record<DaoFoundationTierId, DaoFoundationMeta> = {
  mortal: {
    id: 'mortal',
    name: '人道凡基',
    shortTag: '凡基',
    minPct: 100,
    bonusPct: 0,
    extraWaves: 0,
    hasHeartDemon: false,
    failLossPct: 0,
    accentColor: '#525954',
    bgColor: '#f3ede0',
    borderColor: 'rgba(114,96,68,0.35)',
    desc: '根基平實，無額外天劫，突破後基礎倍率 +0%。',
  },
  earth: {
    id: 'earth',
    name: '地道靈基',
    shortTag: '靈基',
    minPct: 150,
    bonusPct: 15,
    extraWaves: 1,
    hasHeartDemon: false,
    failLossPct: 0.05,
    accentColor: '#2d6a62',
    bgColor: '#e6f0ec',
    borderColor: 'rgba(45,106,98,0.55)',
    desc: '壓境凝鍊，額外 +1 道雷劫；成功永久全屬性 +15%，失敗扣本境所需修為 5%。',
  },
  heaven: {
    id: 'heaven',
    name: '天道無暇基',
    shortTag: '天道',
    minPct: 200,
    bonusPct: 35,
    extraWaves: 0,
    hasHeartDemon: true,
    failLossPct: 0.12,
    accentColor: '#9b6b18',
    bgColor: '#fdf2d6',
    borderColor: 'rgba(196,146,59,0.75)',
    desc: '極致壓境，末波後加考「心魔劫」；成功永久全屬性 +35%，失敗扣本境所需修為 12%。',
  },
};

export function getDaoFoundationPreview(expPct: number): DaoFoundationMeta {
  if (expPct >= 200) return DAO_FOUNDATIONS.heaven;
  if (expPct >= 150) return DAO_FOUNDATIONS.earth;
  return DAO_FOUNDATIONS.mortal;
}

export function computeTribulationFailureLoss(
  reqExp: number,
  currentExp: number,
  tier: DaoFoundationTierId,
  firstFailProtected: boolean
): { rawLoss: number; appliedLoss: number; nextExp: number } {
  if (firstFailProtected) {
    return { rawLoss: 0, appliedLoss: 0, nextExp: Math.max(0, currentExp) };
  }
  const pct = DAO_FOUNDATIONS[tier]?.failLossPct ?? 0;
  const rawLoss = Math.floor(Math.max(0, reqExp) * pct);
  const nextExp = Math.max(0, currentExp - rawLoss);
  return { rawLoss, appliedLoss: currentExp - nextExp, nextExp };
}

export interface TribulationWaveConfig {
  title: string;
  baseWaves: number;
  totalWaves: number;
  waveDamagesPct: number[]; // % of player maxHp per wave before tactics
}

export function getTribulationWaveConfig(
  realmIndex: number,
  tier: DaoFoundationTierId
): TribulationWaveConfig {
  const major = Math.floor(realmIndex / 4);
  let title = '紫宵小雷劫';
  let baseWaves = 3;

  if (major >= 6) {
    // 合體以上
    title = '九重混元神雷劫';
    baseWaves = 9;
  } else if (major >= 3) {
    // 金丹 ~ 化神
    title = '玄元天雷劫';
    baseWaves = 6;
  }

  const meta = DAO_FOUNDATIONS[tier];
  const totalWaves = baseWaves + meta.extraWaves;

  // Progressive wave damage (% of maxHp): balanced so guarding/healing/strategic tanking succeeds,
  // while blindly tanking every wave kills the player.
  const waveDamagesPct: number[] = [];
  for (let i = 0; i < totalWaves; i++) {
    const progress = totalWaves > 1 ? i / (totalWaves - 1) : 1;
    let rawPct: number;
    if (baseWaves === 3) {
      rawPct = 0.28 + progress * 0.26; // 28% .. 54%
    } else if (baseWaves === 6) {
      rawPct = 0.22 + progress * 0.28; // 22% .. 50%
    } else {
      rawPct = 0.18 + progress * 0.3; // 18% .. 48%
    }
    if (tier === 'earth') rawPct *= 1.06;
    if (tier === 'heaven') rawPct *= 1.1;
    waveDamagesPct.push(Number(rawPct.toFixed(3)));
  }

  return { title, baseWaves, totalWaves, waveDamagesPct };
}

export interface PathTribulationPerk {
  label: string;
  guardReduction: number; // default 0.65
  tankDamageMult: number; // default 1.0
  pillHealPct: number; // default 0.35
  startShieldPct: number; // default 0
  postWaveHealPct: number; // default 0
  heartDemonReduction: number; // default 0
  guardNote?: string;
}

export function getPathTribulationPerk(path: CultivationPathId | null): PathTribulationPerk {
  switch (path) {
    case 'sword':
      return {
        label: '劍修：祭寶劍意反震，心魔減傷 +10%',
        guardReduction: 0.65,
        tankDamageMult: 1.0,
        pillHealPct: 0.35,
        startShieldPct: 0,
        postWaveHealPct: 0,
        heartDemonReduction: 0.1,
        guardNote: '劍意反震天雷！',
      };
    case 'body':
      return {
        label: '體修：肉身硬扛僅受 80% 傷害，雷體更強',
        guardReduction: 0.65,
        tankDamageMult: 0.8,
        pillHealPct: 0.35,
        startShieldPct: 0,
        postWaveHealPct: 0,
        heartDemonReduction: 0,
      };
    case 'magic':
      return {
        label: '法修：祭寶護體減傷提高至 75%',
        guardReduction: 0.75,
        tankDamageMult: 1.0,
        pillHealPct: 0.35,
        startShieldPct: 0,
        postWaveHealPct: 0,
        heartDemonReduction: 0,
      };
    case 'demon':
      return {
        label: '魔修：每扛過一道雷劫回復 8% 氣血',
        guardReduction: 0.65,
        tankDamageMult: 1.0,
        pillHealPct: 0.35,
        startShieldPct: 0,
        postWaveHealPct: 0.08,
        heartDemonReduction: 0,
      };
    case 'buddha':
      return {
        label: '佛修：吞丹回復 45%，開場自帶佛光護盾',
        guardReduction: 0.65,
        tankDamageMult: 1.0,
        pillHealPct: 0.45,
        startShieldPct: 0.18,
        postWaveHealPct: 0,
        heartDemonReduction: 0,
      };
    default:
      return {
        label: '順應天道，靜待雷劫',
        guardReduction: 0.65,
        tankDamageMult: 1.0,
        pillHealPct: 0.35,
        startShieldPct: 0,
        postWaveHealPct: 0,
        heartDemonReduction: 0,
      };
  }
}

export interface HeartDemonChoice {
  id: string;
  label: string;
  desc: string;
  isCorrect: boolean;
  resultText: string;
}

export interface HeartDemonQuestion {
  id: string;
  title: string;
  prompt: string;
  choices: HeartDemonChoice[];
}

export const HEART_DEMON_QUESTIONS: HeartDemonQuestion[] = [
  {
    id: 'hd_past',
    title: '紅塵幻夢',
    prompt: '劫雲化作故人低語：「仙路孤寒萬載，何不棄此道基，歸返人間享一世溫情？」',
    choices: [
      {
        id: 'a',
        label: '強硬斬念',
        desc: '以殺意揮劍斬碎幻影，強逼道心冷寂。',
        isCorrect: false,
        resultText: '劍氣雖碎幻象，卻反震道心，心神受創！',
      },
      {
        id: 'b',
        label: '守心歸一',
        desc: '明知凡塵可貴，仍不忘初心本願，淡然看破。',
        isCorrect: true,
        resultText: '道心澄澈如鏡，紅塵幻影化作萬點金光消散！',
      },
      {
        id: 'c',
        label: '貪戀紅塵',
        desc: '沈溺幻境溫柔，暫忘天道雷威。',
        isCorrect: false,
        resultText: '沉淪一瞬，心魔反噬，氣血震盪！',
      },
    ],
  },
  {
    id: 'hd_power',
    title: '逆天狂心',
    prompt: '天道威壓驟降，心中惡念獰笑：「天道不仁，不如吞噬生靈氣運，以血祭證道！」',
    choices: [
      {
        id: 'a',
        label: '道法自然',
        desc: '不求逆亂乾坤，唯順本心磨礪己身，以理馭力。',
        isCorrect: true,
        resultText: '正念如鐘，心魔頓散，天道金光垂落！',
      },
      {
        id: 'b',
        label: '隨念屠戮',
        desc: '順從惡念，欲以殺戮強破關卡。',
        isCorrect: false,
        resultText: '煞氣沖頂，反被劫雷與心魔夾擊！',
      },
      {
        id: 'c',
        label: '畏天退縮',
        desc: '心生懼意，欲自廢壓境修為求饒。',
        isCorrect: false,
        resultText: '道心動搖，無暇根基受損！',
      },
    ],
  },
  {
    id: 'hd_ego',
    title: '真我之問',
    prompt: '紫霧之中浮現另一個自己，冷聲質問：「千般苦修終為虛妄，你修的究竟是長生，還是執念？」',
    choices: [
      {
        id: 'a',
        label: '執迷不悟',
        desc: '怒喝「我必成無上真神」，強壓心頭雜念。',
        isCorrect: false,
        resultText: '傲氣生隙，心魔趁虛而入！',
      },
      {
        id: 'b',
        label: '萬法歸真',
        desc: '坦然微笑：「修道即修心，問道只求無愧此生。」',
        isCorrect: true,
        resultText: '鏡影相合，靈台清明，天道無暇基成！',
      },
    ],
  },
  {
    id: 'hd_greed',
    title: '無盡貪念',
    prompt: '劫光化作金山玉海與無上神典，誘聲傳來：「再多壓一分貪念，便可得萬古獨尊！」',
    choices: [
      {
        id: 'a',
        label: '知止不殆',
        desc: '捨棄外物虛幻，唯守靈台一點清明本源。',
        isCorrect: true,
        resultText: '捨貪得定，金光洗髓，無暇道基凝就！',
      },
      {
        id: 'b',
        label: '盡數攫取',
        desc: '伸手抓向漫天神藏，欲將幻象化為己有。',
        isCorrect: false,
        resultText: '寶光驟化黑雷，重創道軀！',
      },
      {
        id: 'c',
        label: '驚疑猶豫',
        desc: '進退失據，任由貪念在識海中滋生。',
        isCorrect: false,
        resultText: '識海失守，遭心魔震盪！',
      },
    ],
  },
];

export const THUNDER_CHARGE_MS = 2200; // 2.2s charge bar per wave
