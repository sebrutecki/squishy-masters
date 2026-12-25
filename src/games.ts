// Lista minigier i ich miejsc w mieście. Zadania losują się z "worka", więc gry się rotują.
import Phaser from 'phaser';
import type { Save, SpotId } from './state';

export const GAMES = {
  memory: { spot: 'school', prompt: 'Znajdź takie same obrazki!' },
  dodge: { spot: 'playground', prompt: 'Omijaj przeszkody!' },
  poop: { spot: 'park', prompt: 'Posprzątaj po piesku!' },
  catch: { spot: 'farm', prompt: 'Łap owoce do koszyka!' },
  simon: { spot: 'music', prompt: 'Powtórz melodię!' },
  bubbles: { spot: 'pool', prompt: 'Przebijaj bańki po kolei. Zacznij od jedynki!' },
  icecream: { spot: 'icecream', prompt: 'Zrób takie same lody!' },
  odd: { spot: 'library', prompt: 'Znajdź to, które jest inne!' },
  count: { spot: 'zoo', prompt: 'Policz i wybierz liczbę!' },
  shapes: { spot: 'bakery', prompt: 'Dopasuj kształty!' },
  maze: { spot: 'castle', prompt: 'Znajdź drogę do skarbu!' },
  laundry: { spot: 'house1', prompt: 'Zrób pranie! Wrzuć skarpetki do koszy!' },
  fishing: { spot: 'hospital', prompt: 'Czas na łowienie rybek!' },
  cupcake: { spot: 'firestation', prompt: 'Ozdób babeczkę tak jak na zamówieniu!' },
  dots: { spot: 'cinema', prompt: 'Połącz kropki po kolei!' },
  missing: { spot: 'postoffice', prompt: 'Zapamiętaj i powiedz, co zniknęło!' },
} satisfies Record<string, { spot: SpotId; prompt: string }>;

export type GameId = keyof typeof GAMES;

export const gameAt = (spot: SpotId) => (Object.keys(GAMES) as GameId[]).find((id) => GAMES[id].spot === spot);

/** Kolejna gra: każda pojawia się raz, zanim którakolwiek się powtórzy. */
export function nextGame(save: Save): GameId {
  save.bag = save.bag.filter((id) => id in GAMES);
  if (!save.bag.length) {
    save.bag = Phaser.Utils.Array.Shuffle(Object.keys(GAMES) as GameId[]);
    // nowy worek nie może zaczynać się od ostatnio granej
    if (save.bag[0] === save.lastGame) save.bag.push(save.bag.shift()!);
  }
  return (save.lastGame = save.bag.shift()!);
}
