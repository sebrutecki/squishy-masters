// Zapis postępów w przeglądarce, osobno dla każdej dziewczynki.
import { PLAYERS, type PlayerId } from './config';

export type SpotId =
  | 'home'
  | 'squishyShop'
  | 'hairdresser'
  | 'jeweller'
  | 'restaurant'
  | 'park'
  | 'playground'
  | 'school';

export interface Save {
  coins: number;
  energy: number;
  spot: SpotId; // gdzie stoi auto
  task: SpotId | null; // gdzie czeka zadanie
}

const fresh = (): Save => ({ coins: 0, energy: 100, spot: 'home', task: null });
const key = (id: PlayerId) => `squishy-masters:${id}`;

export const session = {
  id: 'helka' as PlayerId,
  save: fresh(),

  get player() {
    return PLAYERS[this.id];
  },

  load(id: PlayerId) {
    this.id = id;
    try {
      this.save = { ...fresh(), ...JSON.parse(localStorage.getItem(key(id)) ?? '{}') };
    } catch {
      this.save = fresh();
    }
  },

  persist() {
    try {
      localStorage.setItem(key(this.id), JSON.stringify(this.save));
    } catch {
      // np. tryb prywatny: gra działa dalej, tylko bez zapisu
    }
  },
};
