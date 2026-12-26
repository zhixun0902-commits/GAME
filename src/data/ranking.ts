import { RankEventTask, RankMilestone } from '../types/game';

export const RANK_DAILY_FREE_CHALLENGES = 5;
export const RANK_EXTRA_CHALLENGE_COST_VOUCHERS = 18;
export const RANK_WORSHIP_REWARD_STONES = 1200;

export const RANK_MILESTONES: RankMilestone[] = [
  {
    rank: 80,
    label: '前 80 名',
    rewards: { jade: 260, rankTokens: 2, starUpStones: 5 },
  },
  {
    rank: 50,
    label: '前 50 名',
    rewards: { jade: 580, rankTokens: 4, starUpStones: 10, skillScrolls: 6 },
  },
  {
    rank: 30,
    label: '前 30 名',
    rewards: { jade: 1080, rankTokens: 6, starUpStones: 18, skillScrolls: 12 },
  },
  {
    rank: 10,
    label: '前 10 名',
    titleReward: '十方劍魁',
    rewards: { jade: 2680, rankTokens: 12, mythicShards: 5, skillScrolls: 20 },
  },
  {
    rank: 3,
    label: '前 3 名',
    rewards: { jade: 5880, rankTokens: 20, mythicShards: 10, starUpStones: 40 },
  },
  {
    rank: 1,
    label: '第 1 名',
    titleReward: '獨斷萬古',
    rewards: { jade: 12888, rankTokens: 35, mythicShards: 20, skillScrolls: 50 },
  },
];

export const RANK_EVENT_TASKS: RankEventTask[] = [
  {
    id: 'rt_challenge_10',
    title: '百戰論道',
    desc: '累計發起榜單挑戰 10 次',
    target: 10,
    kind: 'challenges',
    rewards: { jade: 480, skillScrolls: 12, rankTokens: 4 },
  },
  {
    id: 'rt_win_5',
    title: '連捷奪席',
    desc: '累計戰勝 5 位榜上修士',
    target: 5,
    kind: 'wins',
    titleReward: '論道宗師',
    rewards: { jade: 880, skillScrolls: 18, rankTokens: 6 },
  },
  {
    id: 'rt_top_20',
    title: '名動一方',
    desc: '戰力榜歷史排名進入前 20 名',
    target: 20,
    kind: 'bestRank',
    rewards: { jade: 1680, skillScrolls: 28, mythicShards: 6 },
  },
  {
    id: 'rt_giant_slayer',
    title: '越階屠神',
    desc: '戰勝戰力高於自身的榜上強敵 1 次',
    target: 1,
    kind: 'giantSlayer',
    titleReward: '越階屠神',
    rewards: { jade: 1280, skillScrolls: 20, mythicShards: 4 },
  },
];
