// Zapis postępów w przeglądarce, osobno dla każdej dziewczynki.
import type { Look } from './art/avatar';
import type { GameId } from './games';
import { PLAYERS, type PlayerId } from './config';
import { ITEMS } from './items';
import type { Pet } from './pet';

export type SpotId =
  | 'home'
  | 'squishyShop'
  | 'hairdresser'
  | 'jeweller'
  | 'restaurant'
  | 'park'
  | 'playground'
  | 'school'
  | 'boutique'
  | 'farm'
  | 'music'
  | 'pool'
  | 'icecream'
  | 'library'
  | 'zoo'
  | 'bakery'
  | 'cinema'
  | 'castle'
  | 'firestation'
  | 'hospital'
  | 'postoffice'
  | 'house1'
  | 'cars'
  | 'garden'
  | 'gallery'
  | 'kindergarten';

export interface Save {
  coins: number;
  energy: number;
  food: number; // 100 = najedzona
  spot: SpotId; // gdzie stoi auto
  task: SpotId | null; // gdzie czeka zadanie
  tasksDone: number;
  squishies: string[];
  owned: string[]; // kupione rzeczy
  wearing: Record<string, string>; // miejsce -> id rzeczy
  bag: GameId[]; // gry, które jeszcze nie były w tej rundzie
  lastGame?: GameId;
  known?: GameId[]; // gry, które zapis już zna
  narrator?: boolean; // lektor włączony/wyłączony; brak = domyślnie z config.ts
  vehicle?: string; // czym jeździ po mieście; brak = różowe autko
  pet?: Pet; // squishy, który rośnie pod opieką
  favorite?: string; // ulubiony squishy: jeździ w autku i siedzi w pokoju
  room: Record<string, string>; // wystrój pokoju: miejsce -> id
  giftDay?: string; // dzień ostatniego prezentu
  streak: number; // ile dni z rzędu
}

const fresh = (): Save => ({
  coins: 0,
  energy: 100,
  food: 100,
  spot: 'home',
  task: null,
  tasksDone: 0,
  squishies: [],
  owned: [],
  wearing: {},
  bag: [],
  room: {},
  streak: 0,
});
const key = (id: PlayerId) => `squishy-masters:${id}`;

export const session = {
  id: 'helka' as PlayerId,
  save: fresh(),

  get player() {
    return PLAYERS[this.id];
  },

  /** Aktualny wygląd: bazowy plus to, co założone. */
  look(wearing?: Record<string, string>): Look {
    const on = wearing ?? this.save.wearing;
    const worn = ITEMS.filter((item) => on[item.slot] === item.id);
    return Object.assign({}, this.player.look, ...worn.map((item) => item.patch));
  },

  load(id: PlayerId) {
    this.id = id;
    try {
      this.save = { ...fresh(), ...JSON.parse(localStorage.getItem(key(id)) ?? '{}') };
    } catch {
      this.save = fresh();
    }
  },

  get narrator() {
    return this.save.narrator ?? this.player.difficulty.readAloud;
  },

  persist() {
    try {
      localStorage.setItem(key(this.id), JSON.stringify(this.save));
    } catch {
      // np. tryb prywatny: gra działa dalej, tylko bez zapisu
    }
  },
};
