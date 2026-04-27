export const MAX_LIVES = 3;

export interface Player {
  id: string;
  name: string;
  lives: number;
  answered: number;
  passed: number;
}

export function createPlayer(name: string): Player {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    lives: MAX_LIVES,
    answered: 0,
    passed: 0,
  };
}
