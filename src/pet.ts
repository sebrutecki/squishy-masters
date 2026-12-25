// Pupil: squishy z jajka, który rośnie, gdy się o niego dba. Nie choruje i nie znika.
import { SQUISHY_LIST } from './art/squishy';
import { session } from './state';

export interface Pet {
  id: string; // jaki squishy wyrośnie
  xp: number; // ile razy dostał to, czego chciał
  taps: number; // stuknięcia w jajko
  needs: number[]; // 0..100, kolejno jak w CARE
  at: number; // kiedy zapisano potrzeby
}

export const CARE = [
  { icon: '🍓', name: 'Nakarm', line: 'Mniam, pycha!', seconds: 480 },
  { icon: '🛁', name: 'Umyj', line: 'Jestem czyściutki!', seconds: 900 },
  { icon: '🎾', name: 'Pobaw', line: 'Ale fajna zabawa!', seconds: 600 },
  { icon: '🌙', name: 'Uśpij', line: 'Ale się wyspałem!', seconds: 1200 },
  { icon: '❤️', name: 'Miziaj', line: 'Kocham cię!', seconds: 600 },
] as const;

export const LOVE = CARE.length - 1;

export const EGG_TAPS = 5;
export const WANTS_BELOW = 80;
export const STAGES = [
  { xp: 0, name: 'Maluszek', size: 220, hat: '🍼' },
  { xp: 4, name: 'Brzdąc', size: 280, hat: '🎀' },
  { xp: 12, name: 'Zuch', size: 340, hat: '🧢' },
  { xp: 24, name: 'Dorosły', size: 390, hat: '👑' },
];

export const stageOf = (pet: Pet) => STAGES.reduce((found, s, i) => (pet.xp >= s.xp ? i : found), 0);
export const hatched = (pet: Pet) => pet.taps >= EGG_TAPS;

/** Potrzeby teraz: spadają z czasem, także gdy gra jest zamknięta. */
export const needsNow = (pet: Pet) =>
  CARE.map((care, i) => Math.max(0, (pet.needs[i] ?? 40) - ((Date.now() - pet.at) / 1000 / care.seconds) * 100));

export const petWaits = () => {
  const pet = session.save.pet;
  return !!pet && hatched(pet) && needsNow(pet).some((v) => v < 30);
};

export function newEgg(): Pet {
  const missing = SQUISHY_LIST.filter((q) => !session.save.squishies.includes(q.id));
  const pool = missing.length ? missing : SQUISHY_LIST;
  return { id: pool[Math.floor(Math.random() * pool.length)].id, xp: 0, taps: 0, needs: CARE.map(() => 40), at: Date.now() };
}
