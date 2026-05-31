export interface RankInfo {
  rank: string;
  xpRequired: number;
  color: string;
  icon: string;
}

export const RANKS: RankInfo[] = [
  { rank: 'E', xpRequired: 0, color: '#5A6B8A', icon: '🔰' },
  { rank: 'D', xpRequired: 500, color: '#9B59FF', icon: '⚔️' },
  { rank: 'C', xpRequired: 1500, color: '#00D4FF', icon: '🛡️' },
  { rank: 'B', xpRequired: 3500, color: '#00FF88', icon: '🗡️' },
  { rank: 'A', xpRequired: 7000, color: '#FFD700', icon: '⚡' },
  { rank: 'S', xpRequired: 12000, color: '#FF4455', icon: '👑' },
  { rank: 'National Level Hunter', xpRequired: 20000, color: '#FF8C00', icon: '🏆' },
];

export function getRank(totalXp: number): RankInfo {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (totalXp >= rank.xpRequired) {
      current = rank;
    }
  }
  return current;
}

export function getNextRank(totalXp: number): RankInfo | null {
  for (let i = 0; i < RANKS.length; i++) {
    if (RANKS[i].xpRequired > totalXp) {
      return RANKS[i];
    }
  }
  return null;
}

export function xpToNextRank(totalXp: number): number {
  const next = getNextRank(totalXp);
  if (!next) return 0;
  return next.xpRequired - totalXp;
}

export const XP_REWARDS = {
  WORKOUT_COMPLETED: 100,
  PROTEIN_GOAL_REACHED: 50,
  WATER_GOAL_REACHED: 25,
  WEIGHT_LOGGED: 20,
  STREAK_7_DAY: 100,
  STREAK_30_DAY: 500,
};
