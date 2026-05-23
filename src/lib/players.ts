export interface Player {
  id: string;
  name: string;
  answered: boolean;
  image?: string; // base64 data URL
}

export function createPlayer(name: string, image?: string): Player {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    answered: false,
    image,
  };
}