// Wszystko, co można kupić u fryzjera, w butiku i u jubilera.
import type { Look, Part } from './art/avatar';

export type ShopId = 'squishyShop' | 'hairdresser' | 'boutique' | 'jeweller';

export interface Item {
  id: string;
  shop: ShopId;
  slot: string; // w jednym miejscu można nosić tylko jedną rzecz
  price: number;
  patch: Partial<Look>;
  part: Part; // co pokazać na miniaturce
}

const hair = (id: string, price: number, style: Look['hair']): Item => ({
  id, price, shop: 'hairdresser', slot: 'hair', patch: { hair: style }, part: 'head',
});
const dye = (id: string, price: number, color: string): Item => ({
  id, price, shop: 'hairdresser', slot: 'hairColor', patch: { hairColor: color }, part: 'head',
});
const wear = (id: string, price: number, outfitStyle: Look['outfitStyle'], outfit: string): Item => ({
  id, price, shop: 'boutique', slot: 'outfit', patch: { outfitStyle, outfit }, part: 'torso',
});
const shoes = (id: string, price: number, color: string): Item => ({
  id, price, shop: 'boutique', slot: 'shoes', patch: { shoes: color }, part: 'feet',
});
const glasses = (id: string, price: number, kind: Look['glasses']): Item => ({
  id, price, shop: 'boutique', slot: 'glasses', patch: { glasses: kind }, part: 'head',
});
const jewel = (id: string, price: number, slot: string, patch: Partial<Look>, part: Part = 'head'): Item => ({
  id, price, slot, patch, part, shop: 'jeweller',
});

export const ITEMS: Item[] = [
  hair('hair-bob', 20, 'bob'),
  hair('hair-long', 30, 'long'),
  hair('hair-buns', 25, 'buns'),
  hair('hair-ponytail', 15, 'ponytail'),
  hair('hair-pigtails', 15, 'pigtails'),
  dye('dye-pink', 20, '#ff8fc0'),
  dye('dye-blue', 20, '#6ab8f7'),
  dye('dye-purple', 20, '#a678e2'),
  dye('dye-black', 15, '#4b3b47'),

  wear('dress-yellow', 20, 'dress', '#ffd34d'),
  wear('dress-mint', 20, 'dress', '#5fd3b3'),
  wear('dress-purple', 25, 'dress', '#a678e2'),
  wear('dress-rainbow', 40, 'stripes', '#ffffff'),
  wear('pants-red', 25, 'pants', '#ff6b6b'),
  shoes('shoes-red', 15, '#ff4d6d'),
  shoes('shoes-yellow', 15, '#ffd34d'),
  shoes('shoes-green', 15, '#6fd66f'),
  glasses('glasses-round', 20, 'round'),
  glasses('glasses-heart', 30, 'heart'),
  glasses('glasses-sun', 25, 'sun'),

  jewel('neck-pearls', 30, 'necklace', { necklace: 'pearls' }, 'torso'),
  jewel('neck-pendant', 35, 'necklace', { necklace: 'pendant' }, 'torso'),
  jewel('ears-gold', 20, 'earrings', { earrings: '#ffd34d' }),
  jewel('ears-blue', 20, 'earrings', { earrings: '#5fd3e8' }),
  jewel('top-bow', 25, 'topper', { topper: 'bow' }),
  jewel('top-flower', 25, 'topper', { topper: 'flower' }),
  jewel('top-crown', 60, 'topper', { topper: 'crown' }),
];
