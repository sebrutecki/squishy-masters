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
const shoes = (id: string, price: number, color: string, shoeStyle?: Look['shoeStyle']): Item => ({
  id, price, shop: 'boutique', slot: 'shoes', patch: { shoes: color, shoeStyle }, part: 'feet',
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
  hair('hair-braids', 30, 'braids'),
  hair('hair-sidebraid', 30, 'sidebraid'),
  hair('hair-curly', 35, 'curly'),
  hair('hair-wavy', 35, 'wavy'),
  hair('hair-topbun', 25, 'topbun'),
  hair('hair-pixie', 20, 'pixie'),
  hair('hair-highpony', 30, 'highpony'),
  hair('hair-princess', 50, 'princesshair'),
  hair('hair-afro', 40, 'afro'),
  dye('dye-pink', 20, '#ff8fc0'),
  dye('dye-blue', 20, '#6ab8f7'),
  dye('dye-purple', 20, '#a678e2'),
  dye('dye-black', 15, '#4b3b47'),
  dye('dye-brown', 15, '#9a6238'),
  dye('dye-red', 15, '#e0633a'),
  dye('dye-green', 20, '#6fd66f'),
  dye('dye-silver', 25, '#dfe3f0'),
  dye('dye-rainbow', 60, 'url(#rainbow)'),
  dye('dye-turquoise', 30, '#4fd6d0'),
  dye('dye-orange', 25, '#ff9f43'),
  dye('dye-lilac', 30, '#d9b8ff'),
  dye('dye-gold', 45, '#ffd34d'),
  dye('dye-navy', 30, '#4a5fb0'),

  wear('dress-yellow', 20, 'dress', '#ffd34d'),
  wear('dress-mint', 20, 'dress', '#5fd3b3'),
  wear('dress-purple', 25, 'dress', '#a678e2'),
  wear('dress-rainbow', 40, 'stripes', '#ffffff'),
  wear('dress-hearts', 35, 'hearts', '#ff5d7d'),
  wear('skirt-pink', 30, 'skirt', '#ff8fc0'),
  wear('skirt-blue', 30, 'skirt', '#5bb8f5'),
  wear('pants-red', 25, 'pants', '#ff6b6b'),
  wear('overalls-blue', 35, 'overalls', '#5a7bd8'),
  wear('overalls-yellow', 35, 'overalls', '#ffc93c'),
  wear('hoodie-green', 30, 'hoodie', '#5cbf6b'),
  wear('hoodie-purple', 30, 'hoodie', '#a678e2'),
  wear('tutu-pink', 45, 'tutu', '#ff9fd0'),
  wear('tutu-white', 45, 'tutu', '#d9c8ff'),
  wear('princess-blue', 80, 'princess', '#7fc4ff'),
  wear('princess-pink', 80, 'princess', '#ff8fc0'),
  wear('princess-gold', 90, 'princess', '#ffc93c'),
  wear('princess-purple', 100, 'princess', '#a678e2'),
  wear('princess-mint', 100, 'princess', '#5fd3b3'),
  wear('mermaid-teal', 120, 'mermaid', '#3fc6c0'),
  wear('mermaid-pink', 120, 'mermaid', '#ff7fb5'),
  wear('mermaid-purple', 130, 'mermaid', '#9a6fe0'),
  wear('stars-navy', 60, 'stars', '#4a5fb0'),
  wear('stars-pink', 50, 'stars', '#ff6fa5'),
  wear('flowers-green', 55, 'flowers', '#5cbf6b'),
  wear('flowers-blue', 55, 'flowers', '#5bb8f5'),
  wear('sailor-blue', 70, 'sailor', '#3f6fd0'),
  wear('sailor-red', 70, 'sailor', '#e8445f'),
  wear('tutu-mint', 55, 'tutu', '#8fe0c4'),
  wear('hoodie-pink', 40, 'hoodie', '#ff8fc0'),
  wear('skirt-purple', 40, 'skirt', '#a678e2'),

  shoes('shoes-red', 15, '#ff4d6d'),
  shoes('shoes-yellow', 15, '#ffd34d'),
  shoes('shoes-green', 15, '#6fd66f'),
  shoes('sneakers-blue', 25, '#5bb8f5', 'sneakers'),
  shoes('sneakers-pink', 25, '#ff8fc0', 'sneakers'),
  shoes('boots-brown', 30, '#a96f4f', 'boots'),
  shoes('boots-red', 30, '#ff4d6d', 'boots'),
  shoes('boots-purple', 30, '#a678e2', 'boots'),
  shoes('glitter-gold', 40, '#ffc93c', 'glitter'),
  shoes('skates', 55, '#ff8fc0', 'skates'),
  shoes('skates-blue', 60, '#5bb8f5', 'skates'),
  shoes('bunny-white', 50, '#ffffff', 'bunny'),
  shoes('bunny-pink', 50, '#ffc2d6', 'bunny'),
  shoes('sandals-orange', 25, '#ff9f43', 'sandals'),
  shoes('sandals-purple', 25, '#a678e2', 'sandals'),
  shoes('glitter-pink', 45, '#ff6fa5', 'glitter'),
  shoes('glitter-blue', 45, '#5bb8f5', 'glitter'),
  shoes('sneakers-green', 35, '#5cbf6b', 'sneakers'),
  shoes('boots-black', 40, '#4b3b47', 'boots'),

  glasses('glasses-round', 20, 'round'),
  glasses('glasses-heart', 30, 'heart'),
  glasses('glasses-sun', 25, 'sun'),
  glasses('glasses-star', 35, 'star'),
  glasses('glasses-cat', 30, 'cat'),
  glasses('glasses-flower', 35, 'flower'),
  glasses('glasses-rainbow', 55, 'rainbow'),
  glasses('glasses-butterfly', 50, 'butterfly'),
  glasses('glasses-swim', 40, 'swim'),

  jewel('neck-pearls', 30, 'necklace', { necklace: 'pearls' }, 'torso'),
  jewel('neck-pendant', 35, 'necklace', { necklace: 'pendant' }, 'torso'),
  jewel('neck-beads', 25, 'necklace', { necklace: 'beads' }, 'torso'),
  jewel('neck-star', 35, 'necklace', { necklace: 'star' }, 'torso'),
  jewel('neck-heart', 45, 'necklace', { necklace: 'heart' }, 'torso'),
  jewel('neck-shell', 50, 'necklace', { necklace: 'shell' }, 'torso'),
  jewel('brace-green', 30, 'bracelet', { bracelet: '#4cc45a' }, 'torso'),
  jewel('brace-purple', 30, 'bracelet', { bracelet: '#a678e2' }, 'torso'),
  jewel('brace-gold', 20, 'bracelet', { bracelet: '#ffd34d' }, 'torso'),
  jewel('brace-pink', 20, 'bracelet', { bracelet: '#ff5d8f' }, 'torso'),
  jewel('brace-blue', 20, 'bracelet', { bracelet: '#3fc6e0' }, 'torso'),
  jewel('ears-gold', 20, 'earrings', { earrings: '#ffd34d', earStyle: undefined }),
  jewel('ears-blue', 20, 'earrings', { earrings: '#5fd3e8', earStyle: undefined }),
  jewel('ears-pink', 20, 'earrings', { earrings: '#ff5d8f', earStyle: undefined }),
  jewel('ears-star', 30, 'earrings', { earrings: '#ffd34d', earStyle: 'star' }),
  jewel('ears-heart', 30, 'earrings', { earrings: '#ff4d6d', earStyle: 'heart' }),
  jewel('ears-star-pink', 40, 'earrings', { earrings: '#ff5d8f', earStyle: 'star' }),
  jewel('ears-heart-purple', 40, 'earrings', { earrings: '#a678e2', earStyle: 'heart' }),
  jewel('ears-green', 30, 'earrings', { earrings: '#4cc45a', earStyle: undefined }),
  jewel('top-bow', 25, 'topper', { topper: 'bow' }),
  jewel('top-flower', 25, 'topper', { topper: 'flower' }),
  jewel('top-party', 20, 'topper', { topper: 'party' }),
  jewel('top-santa', 30, 'topper', { topper: 'santa' }),
  jewel('top-cat', 35, 'topper', { topper: 'catEars' }),
  jewel('top-bunny', 35, 'topper', { topper: 'bunnyEars' }),
  jewel('top-tiara', 50, 'topper', { topper: 'tiara' }),
  jewel('top-crown', 60, 'topper', { topper: 'crown' }),
  jewel('top-wreath', 55, 'topper', { topper: 'wreath' }),
  jewel('top-frog', 60, 'topper', { topper: 'frog' }),
  jewel('top-headphones', 70, 'topper', { topper: 'headphones' }),
  jewel('top-unicorn', 100, 'topper', { topper: 'unicorn' }),
];
