export interface Player {
  id: string;
  name: string;
  answered: boolean;
}

export function createPlayer(name: string): Player {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    answered: false,
  };
}
