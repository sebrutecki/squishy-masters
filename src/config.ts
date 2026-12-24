// Tu reguluje się trudność gry dla każdej z dziewczynek.
import type { Look } from './art/avatar';

export interface Difficulty {
  pairs: number; // liczba par w memory
  energyCost: number; // ile energii zabiera zadanie
  reward: number; // ile monet daje zadanie
  taskDelayMs: [number, number]; // przerwa między zadaniami
  previewMs: number; // ile czasu widać karty na początku
  mismatchMs: number; // ile czasu widać źle dobraną parę
  readAloud: boolean; // czytanie poleceń na głos
}

const easy: Difficulty = {
  pairs: 2,
  energyCost: 15,
  reward: 15,
  taskDelayMs: [3000, 6000],
  previewMs: 2500,
  mismatchMs: 1600,
  readAloud: true,
};

const hard: Difficulty = {
  pairs: 6,
  energyCost: 25,
  reward: 15,
  taskDelayMs: [8000, 15000],
  previewMs: 0,
  mismatchMs: 900,
  readAloud: false,
};

export type PlayerId = 'julka' | 'helka';

export const PLAYERS: Record<PlayerId, { name: string; look: Look; difficulty: Difficulty }> = {
  julka: {
    name: 'Julka',
    look: { skin: '#ffd9b8', hair: 'ponytail', hairColor: '#8a5a3b', outfit: '#5bb8f5', shoes: '#ff6f91' },
    difficulty: hard,
  },
  helka: {
    name: 'Helka',
    look: { skin: '#ffd9b8', hair: 'pigtails', hairColor: '#f2b84b', outfit: '#ff8fc0', shoes: '#a678e2' },
    difficulty: easy,
  },
};
