// Tu reguluje się trudność gry dla każdej z dziewczynek.
import type { Look } from './art/avatar';

export interface Difficulty {
  energyCost: number; // ile energii zabiera zadanie
  foodCost: number; // jak bardzo się po nim głodnieje
  reward: number; // ile monet daje zadanie
  squishyEvery: number; // co ile zadań dostaje się specjalne squishy
  taskDelayMs: [number, number]; // przerwa między zadaniami
  readAloud: boolean; // czytanie poleceń na głos

  pairs: number; // memory: liczba par
  previewMs: number; // memory: ile czasu widać karty na początku
  mismatchMs: number; // memory: ile czasu widać źle dobraną parę

  poopGoal: number; // sprzątanie: ile kup zebrać
  poopLifeMs: number; // sprzątanie: po jakim czasie kupa znika (0 = nie znika)

  dodgeGoal: number; // przeszkody: ile ominąć
  dodgeSpeed: number; // przeszkody: prędkość
  dodgeEveryMs: number; // przeszkody: co ile się pojawiają
  dodgePenalty: number; // przeszkody: ile punktów zabiera zderzenie
}

const easy: Difficulty = {
  energyCost: 15,
  foodCost: 15,
  reward: 15,
  squishyEvery: 2,
  taskDelayMs: [3000, 6000],
  readAloud: true,
  pairs: 2,
  previewMs: 2500,
  mismatchMs: 1600,
  poopGoal: 5,
  poopLifeMs: 0,
  dodgeGoal: 5,
  dodgeSpeed: 260,
  dodgeEveryMs: 2400,
  dodgePenalty: 0,
};

const hard: Difficulty = {
  energyCost: 25,
  foodCost: 20,
  reward: 15,
  squishyEvery: 3,
  taskDelayMs: [8000, 15000],
  readAloud: false,
  pairs: 6,
  previewMs: 0,
  mismatchMs: 900,
  poopGoal: 12,
  poopLifeMs: 1700,
  dodgeGoal: 15,
  dodgeSpeed: 520,
  dodgeEveryMs: 1100,
  dodgePenalty: 1,
};

export type PlayerId = 'julka' | 'helka';

const base = { skin: '#ffd9b8', outfitStyle: 'dress' as const };

export const PLAYERS: Record<PlayerId, { name: string; look: Look; difficulty: Difficulty }> = {
  julka: {
    name: 'Julka',
    look: { ...base, hair: 'ponytail', hairColor: '#f2b84b', outfit: '#5bb8f5', shoes: '#ff6f91' },
    difficulty: hard,
  },
  helka: {
    name: 'Helka',
    look: { ...base, size: 0.82, hair: 'pigtails', hairColor: '#f2b84b', outfit: '#ff8fc0', shoes: '#a678e2' },
    difficulty: easy,
  },
};
