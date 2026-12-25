// Awatar składany z warstw. Nowa fryzura czy ubranie = nowy wpis w tym pliku i w items.ts.
import { RES } from '../res';
import { INK, s, shine, thin } from './svg';

export interface Look {
  skin: string;
  size?: number; // wzrost: 1 = starsza, mniej = młodsza
  hair: 'ponytail' | 'pigtails' | 'bob' | 'long' | 'buns' | 'curly' | 'braids' | 'pixie' | 'sidebraid' | 'topbun' | 'wavy' | 'highpony' | 'princesshair' | 'afro';
  hairColor: string;
  outfitStyle: 'dress' | 'pants' | 'stripes' | 'skirt' | 'overalls' | 'princess' | 'tutu' | 'hoodie' | 'hearts' | 'stars' | 'mermaid' | 'flowers' | 'sailor';
  outfit: string;
  shoes: string;
  shoeStyle?: 'boots' | 'sneakers' | 'skates' | 'glitter' | 'bunny' | 'sandals';
  glasses?: 'round' | 'heart' | 'sun' | 'star' | 'cat' | 'flower' | 'rainbow' | 'butterfly' | 'swim';
  necklace?: 'pearls' | 'pendant' | 'beads' | 'star' | 'heart' | 'shell';
  earrings?: string;
  earStyle?: 'star' | 'heart';
  bracelet?: string;
  topper?: 'crown' | 'bow' | 'flower' | 'tiara' | 'catEars' | 'bunnyEars' | 'santa' | 'party' | 'unicorn' | 'headphones' | 'wreath' | 'frog';
  blink?: boolean;
}

export type Part = 'full' | 'head' | 'torso' | 'feet';


const backCircle = (c: string) => `<circle cx="100" cy="88" r="66" fill="${c}" ${s}/>`;

const star = (x: number, y: number, r: number, fill: string, extra = '') =>
  `<path d="${[...Array(10)]
    .map((_, i) => {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const d = i % 2 ? r * 0.45 : r;
      return `${i ? 'L' : 'M'}${(x + Math.cos(a) * d).toFixed(1)} ${(y + Math.sin(a) * d).toFixed(1)}`;
    })
    .join('')}Z" fill="${fill}" ${extra}/>`;
const heartAt = (x: number, y: number, r: number, fill: string, extra = '') =>
  `<path d="M${x} ${y + r} C${x - r * 2} ${y - r * 0.2} ${x - r} ${y - r * 1.4} ${x} ${y - r * 0.4} C${x + r} ${y - r * 1.4} ${x + r * 2} ${y - r * 0.2} ${x} ${y + r} Z" fill="${fill}" ${extra}/>`;
const dots = (points: [number, number][], r: number, c: string) =>
  points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${s}/>`).join('');
const braid = (x: number, c: string) =>
  [112, 136, 160, 182].map((y, i) => `<ellipse cx="${x}" cy="${y}" rx="${17 - i * 2}" ry="17" fill="${c}" ${s}/>`).join('') +
  `<circle cx="${x}" cy="200" r="7" fill="#ff6fa5" ${s}/>`;

const hairBack: Record<Look['hair'], (c: string) => string> = {
  curly: (c) =>
    dots([[48, 60], [34, 92], [38, 126], [56, 150], [152, 60], [166, 92], [162, 126], [144, 150], [70, 36], [100, 28], [130, 36]], 24, c) +
    backCircle(c),
  braids: (c) => `${braid(38, c)}${braid(162, c)}${backCircle(c)}`,
  pixie: (c) => `<path d="M40 110 C24 10 176 10 160 110 Q146 92 140 120 H60 Q54 92 40 110 Z" fill="${c}" ${s}/>`,
  sidebraid: (c) => `${braid(160, c)}${backCircle(c)}`,
  topbun: (c) => `<circle cx="100" cy="24" r="30" fill="${c}" ${s}/>${backCircle(c)}`,
  highpony: (c) => `<path d="M104 30 C120 -16 196 0 188 80 C182 130 196 140 170 160 C150 120 168 60 116 44 Z" fill="${c}" ${s}/>${backCircle(c)}`,
  princesshair: (c) =>
    `<path d="M30 92 C28 4 172 4 170 92 L174 236 Q158 248 142 234 Q122 252 100 236 Q78 252 58 234 Q42 248 26 236 Z" fill="${c}" ${s}/>`,
  afro: (c) => dots([[52, 56], [36, 88], [46, 122], [148, 56], [164, 88], [154, 122], [74, 30], [100, 22], [126, 30]], 30, c) + backCircle(c),
  wavy: (c) =>
    `<path d="M32 95 C28 5 172 5 168 95 Q190 125 170 150 Q192 180 168 212 Q150 224 132 208 L68 208 Q50 224 32 212 Q8 180 30 150 Q10 125 32 95 Z" fill="${c}" ${s}/>`,
  ponytail: (c) =>
    `<path d="M145 55 C205 50 200 150 165 175 C175 130 160 110 140 100 Z" fill="${c}" ${s}/>${backCircle(c)}`,
  pigtails: (c) =>
    `<ellipse cx="38" cy="125" rx="24" ry="40" fill="${c}" ${s}/>
     <ellipse cx="162" cy="125" rx="24" ry="40" fill="${c}" ${s}/>${backCircle(c)}`,
  bob: (c) => `<path d="M32 95 C28 5 172 5 168 95 L172 145 Q150 160 130 145 L70 145 Q50 160 28 145 Z" fill="${c}" ${s}/>`,
  long: (c) => `<path d="M32 95 C28 5 172 5 168 95 L180 215 Q150 235 125 210 L75 210 Q50 235 20 215 Z" fill="${c}" ${s}/>`,
  buns: (c) =>
    `<circle cx="52" cy="38" r="27" fill="${c}" ${s}/><circle cx="148" cy="38" r="27" fill="${c}" ${s}/>${backCircle(c)}`,
};

const fringe = (c: string) =>
  `<path d="M45 90 C42 45 70 30 100 30 C130 30 158 45 155 90 C140 75 130 68 120 60 C110 75 70 78 45 90 Z" fill="${c}" ${s}/>`;
const sweep = (c: string) =>
  `<path d="M45 85 C45 35 80 30 105 30 C140 30 158 55 156 85 C125 80 105 65 98 50 C85 72 65 82 45 85 Z" fill="${c}" ${s}/>`;

const hairFront: Record<Look['hair'], (c: string) => string> = {
  ponytail: (c) => `${sweep(c)}<circle cx="150" cy="55" r="9" fill="#ff6fa5" ${s}/>`,
  pigtails: (c) =>
    `${fringe(c)}<circle cx="50" cy="90" r="9" fill="#ffd34d" ${s}/><circle cx="150" cy="90" r="9" fill="#ffd34d" ${s}/>`,
  bob: fringe,
  long: sweep,
  buns: fringe,
  curly: (c) => dots([[62, 56], [82, 44], [104, 42], [126, 46], [142, 60]], 17, c),
  braids: fringe,
  pixie: sweep,
  sidebraid: sweep,
  topbun: (c) => `${fringe(c)}<path d="M80 42 Q100 52 120 42" fill="none" stroke="#ff6fa5" stroke-width="9" stroke-linecap="round"/>`,
  wavy: fringe,
  highpony: (c) => `${sweep(c)}<circle cx="108" cy="30" r="10" fill="#5bb8f5" ${s}/>`,
  princesshair: fringe,
  afro: (c) => dots([[62, 52], [82, 42], [104, 40], [126, 44], [140, 56]], 19, c),
};

const jeans = `<path d="M74 200 H126 L130 262 H108 L100 222 L92 262 H70 Z" fill="#5a7bd8" ${s}/>`;

function outfit(look: Look): string {
  const c = look.outfit;
  if (look.outfitStyle === 'skirt') {
    return `<path d="M75 148 H125 L131 200 H69 Z" fill="#fff" ${s}/>${heartAt(100, 172, 9, c)}
      <path d="M69 195 H131 L150 238 Q100 252 50 238 Z" fill="${c}" ${s}/><path d="M84 200 L74 240 M100 200 V244 M116 200 L126 240" ${thin}/>`;
  }
  if (look.outfitStyle === 'overalls') {
    return `<path d="M75 148 H125 L132 206 H68 Z" fill="#fff" ${s}/>
      <path d="M82 172 H118 V196 H132 L132 262 H108 L100 228 L92 262 H68 V196 H82 Z" fill="${c}" ${s}/>
      <path d="M82 172 L76 148 M118 172 L124 148" stroke="${c}" stroke-width="9"/>
      <circle cx="88" cy="180" r="4" fill="#ffd34d" ${thin}/><circle cx="112" cy="180" r="4" fill="#ffd34d" ${thin}/>`;
  }
  if (look.outfitStyle === 'princess') {
    return `<path d="M75 148 H125 L134 186 L170 262 Q100 284 30 262 L66 186 Z" fill="${c}" ${s}/>
      <path d="M44 250 Q58 236 72 252 Q86 238 100 256 Q114 238 128 252 Q142 236 156 250" fill="none" stroke="#fff" stroke-width="5"/>
      <path d="M68 184 H132" stroke="#ffd34d" stroke-width="9"/>
      <circle cx="72" cy="160" r="15" fill="${c}" ${s}/><circle cx="128" cy="160" r="15" fill="${c}" ${s}/>
      ${star(80, 215, 8, '#fff6a8')}${star(122, 228, 7, '#fff6a8')}${star(100, 204, 6, '#fff6a8')}`;
  }
  if (look.outfitStyle === 'tutu') {
    return `<path d="M76 148 H124 L126 196 H74 Z" fill="${c}" ${s}/>
      <ellipse cx="100" cy="214" rx="58" ry="24" fill="${c}" ${s}/><ellipse cx="100" cy="204" rx="48" ry="17" fill="${c}" ${thin}/>
      <ellipse cx="100" cy="204" rx="48" ry="17" fill="#fff" opacity="0.35"/><path d="M74 194 H126" stroke="#fff" stroke-width="7"/>`;
  }
  if (look.outfitStyle === 'hoodie') {
    return `${jeans}<path d="M74 146 H126 L136 210 H64 Z" fill="${c}" ${s}/>
      <path d="M78 147 Q100 172 122 147" fill="none" ${s}/><path d="M92 162 V180 M108 162 V180" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path d="M80 204 L86 188 H114 L120 204" fill="none" ${thin}/>`;
  }
  if (look.outfitStyle === 'pants') {
    return `
      <path d="M74 200 H126 L130 262 H108 L100 222 L92 262 H70 Z" fill="#5a7bd8" ${s}/>
      <path d="M75 148 H125 L134 210 H66 Z" fill="${c}" ${s}/>
      <path d="M100 190 C82 178 84 165 92 165 C98 165 100 170 100 172 C100 170 102 165 108 165 C116 165 118 178 100 190 Z" fill="#fff"/>`;
  }
  if (look.outfitStyle === 'mermaid') {
    return `<path d="M76 148 H124 L122 190 Q132 224 112 242 L136 268 Q116 262 100 272 Q84 262 64 268 L88 242 Q68 224 78 190 Z" fill="${c}" ${s}/>
      <path d="M80 200 q10 10 20 0 q10 10 20 0 M82 218 q9 10 18 0 q9 10 18 0 M90 234 q10 8 20 0" fill="none" stroke="#fff" stroke-width="4"/>${star(100, 170, 9, '#ffd34d', thin)}`;
  }
  if (look.outfitStyle === 'sailor') {
    return `<path d="M75 148 H125 L132 204 H68 Z" fill="#fff" ${s}/><path d="M69 198 H131 L148 238 Q100 250 52 238 Z" fill="${c}" ${s}/>
      <path d="M76 148 L100 178 L124 148" fill="none" stroke="${c}" stroke-width="10"/><path d="M100 178 L90 194 M100 178 L110 194" stroke="#ff4d6d" stroke-width="7" stroke-linecap="round"/>`;
  }
  const dress = `<path d="M75 148 H125 L152 238 Q100 254 48 238 Z" fill="${c}" ${s}/>`;
  if (look.outfitStyle === 'stars') {
    return `${dress}${star(100, 172, 10, '#fff6a8')}${star(76, 208, 9, '#fff6a8')}${star(124, 206, 9, '#fff6a8')}${star(98, 230, 9, '#fff6a8')}`;
  }
  if (look.outfitStyle === 'flowers') {
    const bloom = (x: number, y: number) =>
      [0, 72, 144, 216, 288].map((a) => `<circle cx="${x + 7 * Math.cos((a * Math.PI) / 180)}" cy="${y + 7 * Math.sin((a * Math.PI) / 180)}" r="5" fill="#fff"/>`).join('') +
      `<circle cx="${x}" cy="${y}" r="4" fill="#ffd34d"/>`;
    return `${dress}${bloom(98, 174)}${bloom(76, 214)}${bloom(122, 208)}${bloom(102, 234)}`;
  }
  if (look.outfitStyle === 'stripes') {
    return `${dress}
      <path d="M70 165 H130" stroke="#ff6f91" stroke-width="10"/><path d="M64 184 H136" stroke="#ffd34d" stroke-width="10"/>
      <path d="M59 203 H141" stroke="#6fd66f" stroke-width="10"/><path d="M54 222 H146" stroke="#5bb8f5" stroke-width="10"/>`;
  }
  if (look.outfitStyle === 'hearts') {
    return `${dress}${heartAt(100, 175, 9, '#fff')}${heartAt(78, 210, 8, '#fff')}${heartAt(122, 210, 8, '#fff')}${heartAt(100, 232, 8, '#fff')}`;
  }
  return `${dress}<path d="M80 148 Q90 166 100 150 Q110 166 120 148 Z" fill="#fff" ${thin}/><circle cx="100" cy="185" r="7" fill="#fff"/><circle cx="80" cy="215" r="6" fill="#fff"/><circle cx="120" cy="215" r="6" fill="#fff"/>`;
}

function shoe(look: Look, x: number): string {
  const c = look.shoes;
  const flat = `<ellipse cx="${x}" cy="278" rx="22" ry="13" fill="${c}" ${s}/>`;
  if (look.shoeStyle === 'boots') {
    return `<path d="M${x - 13} 248 H${x + 13} V274 Q${x + 26} 276 ${x + 22} 290 H${x - 18} Z" fill="${c}" ${s}/><path d="M${x - 13} 256 H${x + 13}" stroke="#fff" stroke-width="6"/>`;
  }
  if (look.shoeStyle === 'sneakers') {
    return `${flat}<path d="M${x - 21} 283 Q${x} 296 ${x + 21} 283" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M${x - 8} 270 l16 8 M${x + 8} 270 l-16 8" stroke="#fff" stroke-width="3"/>`;
  }
  if (look.shoeStyle === 'skates') {
    return `<path d="M${x - 14} 252 H${x + 12} V270 Q${x + 26} 272 ${x + 22} 284 H${x - 18} Z" fill="${c}" ${s}/><circle cx="${x - 10}" cy="290" r="6" fill="#ffd34d" ${thin}/><circle cx="${x + 12}" cy="290" r="6" fill="#ffd34d" ${thin}/>`;
  }
  if (look.shoeStyle === 'bunny') {
    return `<ellipse cx="${x - 7}" cy="262" rx="6" ry="14" fill="${c}" ${thin}/><ellipse cx="${x + 9}" cy="262" rx="6" ry="14" fill="${c}" ${thin}/>${flat}<circle cx="${x - 6}" cy="277" r="2.5" fill="${INK}"/><circle cx="${x + 8}" cy="277" r="2.5" fill="${INK}"/><circle cx="${x + 1}" cy="283" r="3" fill="#ff8fc0"/>`;
  }
  if (look.shoeStyle === 'sandals') {
    return `<ellipse cx="${x}" cy="284" rx="22" ry="8" fill="${c}" ${s}/><path d="M${x - 16} 282 Q${x} 262 ${x + 16} 282 M${x} 270 V284" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
  }
  if (look.shoeStyle === 'glitter') return `${flat}${star(x - 8, 276, 6, '#fff')}${star(x + 9, 280, 5, '#fff6a8')}`;
  return flat;
}

function body(look: Look): string {
  const bracelet = look.bracelet
    ? `<path d="M46 190 L60 200 M154 190 L140 200" stroke="${look.bracelet}" stroke-width="9" stroke-linecap="round"/>`
    : '';
  const necklace =
    look.necklace === 'pearls'
      ? [78, 87, 96, 105, 114, 123]
          .map((x, i) => `<circle cx="${x}" cy="${[154, 161, 164, 164, 161, 154][i]}" r="5" fill="#fff" ${thin}/>`)
          .join('')
      : look.necklace === 'beads'
        ? [78, 87, 96, 105, 114, 123]
            .map((x, i) => `<circle cx="${x}" cy="${[154, 162, 166, 166, 162, 154][i]}" r="6" fill="${['#ff4d6d', '#ffd34d', '#6fd66f', '#5bb8f5', '#a678e2', '#ff8fc0'][i]}" ${thin}/>`)
            .join('')
        : look.necklace === 'star'
          ? `<path d="M80 150 L100 170 L120 150" fill="none" stroke="#e8b12d" stroke-width="4"/>${star(100, 178, 13, '#ffd34d', thin)}`
          : look.necklace === 'pendant'
        ? `<path d="M80 150 L100 172 L120 150" fill="none" stroke="#e8b12d" stroke-width="4"/>
           <path d="M100 186 C86 176 88 166 94 166 Q100 166 100 172 Q100 166 106 166 C112 166 114 176 100 186 Z" fill="#ff4d6d" ${thin}/>`
        : '';
  const charm =
    look.necklace === 'heart'
      ? `<path d="M80 150 L100 174 L120 150" fill="none" stroke="#e8b12d" stroke-width="4"/>${heartAt(100, 180, 12, '#ff6fa5', thin)}`
      : look.necklace === 'shell'
        ? `<path d="M80 150 L100 172 L120 150" fill="none" stroke="#8fd3ff" stroke-width="4"/><path d="M100 170 L84 186 Q100 198 116 186 Z" fill="#ffc2d6" ${thin}/><path d="M100 170 L92 190 M100 170 V193 M100 170 L108 190" ${thin}/>`
        : '';
  return `
    <path d="M82 230 V270 M118 230 V270" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
    <path d="M82 230 V268 M118 230 V268" stroke="${look.skin}" stroke-width="15" stroke-linecap="round"/>
    ${shoe(look, 78)}${shoe(look, 122)}
    <path d="M72 165 L45 205 M128 165 L155 205" stroke="${INK}" stroke-width="23" stroke-linecap="round"/>
    <path d="M72 165 L45 205 M128 165 L155 205" stroke="${look.skin}" stroke-width="14" stroke-linecap="round"/>
    ${outfit(look)}${bracelet}${necklace}${charm}`;
}

function face(look: Look): string {
  const glasses =
    look.glasses === 'round'
      ? `<g fill="#cfefff" fill-opacity="0.35" stroke="#e2675a" stroke-width="5"><circle cx="80" cy="100" r="17"/><circle cx="120" cy="100" r="17"/></g><path d="M97 98 H103" stroke="#e2675a" stroke-width="5"/>`
      : look.glasses === 'heart'
        ? [80, 120]
            .map(
              (x) =>
                `<path d="M${x} 118 C${x - 28} 100 ${x - 18} 80 ${x} 92 C${x + 18} 80 ${x + 28} 100 ${x} 118 Z" fill="#ff6fa5" fill-opacity="0.6" ${thin}/>`,
            )
            .join('') + `<path d="M96 96 H104" ${thin}/>`
        : look.glasses === 'sun'
          ? `<path d="M62 90 H98 Q98 118 80 118 Q62 118 62 90 Z M102 90 H138 Q138 118 120 118 Q102 118 102 90 Z M98 94 H102" fill="${INK}" ${thin}/>`
          : look.glasses === 'star'
            ? `${[80, 120].map((x) => star(x, 101, 23, '#ffd34d', `fill-opacity="0.55" ${thin}`)).join('')}<path d="M95 100 H105" ${thin}/>`
            : look.glasses === 'cat'
              ? `<path d="M58 84 L84 90 Q102 94 96 108 Q88 122 72 116 Q60 110 58 84 Z M142 84 L116 90 Q98 94 104 108 Q112 122 128 116 Q140 110 142 84 Z" fill="#a678e2" fill-opacity="0.4" stroke="#7a4fd0" stroke-width="5"/>`
              : look.glasses === 'flower'
                ? [80, 120]
                    .map((x) => [0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${x + 17 * Math.cos((a * Math.PI) / 180)}" cy="${101 + 17 * Math.sin((a * Math.PI) / 180)}" r="7" fill="#ff8fc0" ${thin}/>`).join('') + `<circle cx="${x}" cy="101" r="13" fill="#cfefff" fill-opacity="0.35" ${thin}/>`)
                    .join('')
                : '';
  const extraGlasses =
    look.glasses === 'rainbow'
      ? `${[80, 120].map((x, i) => `<circle cx="${x}" cy="100" r="18" fill="${i ? '#8fd3ff' : '#ff8fc0'}" fill-opacity="0.45" stroke="url(#rainbow)" stroke-width="7"/>`).join('')}<path d="M97 97 H103" ${thin}/>`
      : look.glasses === 'butterfly'
        ? `${[80, 120].map((x, i) => `<path d="M${x} 102 C${x + (i ? 34 : -34)} 74 ${x + (i ? 30 : -30)} 128 ${x} 108 C${x + (i ? -16 : 16)} 120 ${x + (i ? -18 : 18)} 84 ${x} 102 Z" fill="#c9a6f0" fill-opacity="0.55" ${thin}/>`).join('')}<path d="M94 100 H106" ${thin}/>`
        : look.glasses === 'swim'
          ? `<path d="M44 96 H156" stroke="#ff9f43" stroke-width="7"/>${[80, 120].map((x) => `<ellipse cx="${x}" cy="100" rx="19" ry="16" fill="#8fe8ff" fill-opacity="0.55" stroke="#ff9f43" stroke-width="6"/>`).join('')}`
          : '';
  const earrings = look.earrings
    ? [46, 154]
        .map((x) =>
          look.earStyle === 'star'
            ? star(x, 122, 12, look.earrings!, thin)
            : look.earStyle === 'heart'
              ? heartAt(x, 122, 8, look.earrings!, thin)
              : `<circle cx="${x}" cy="118" r="8" fill="${look.earrings}" ${thin}/>`,
        )
        .join('')
    : '';
  return `
    <circle cx="100" cy="92" r="56" fill="${look.skin}" ${s}/>
    <circle cx="100" cy="92" r="54" fill="url(#skin)"/>
    ${[80, 120]
      .map((x) =>
        look.blink
          ? `<path d="M${x - 10} 100 Q${x} 110 ${x + 10} 100" fill="none" ${s}/>`
          : `<ellipse cx="${x}" cy="101" rx="10" ry="12" fill="${INK}"/><ellipse cx="${x}" cy="105" rx="7" ry="6" fill="#6b4aa0"/>
      <circle cx="${x + 3.5}" cy="96" r="4" fill="#fff"/><circle cx="${x - 3.5}" cy="106" r="2" fill="#fff"/>`,
      )
      .join('')}
    <path d="M69 94 L63 90 M72 90 L68 85 M131 94 L137 90 M128 90 L132 85" ${thin}/>
    <path d="M71 80 Q80 75 89 80 M111 80 Q120 75 129 80" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
    <path d="M97 112 Q100 116 103 112" fill="none" stroke="#d99a7a" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="65" cy="120" rx="10" ry="7" fill="#ff7b9c" opacity="0.5"/>
    <ellipse cx="135" cy="120" rx="10" ry="7" fill="#ff7b9c" opacity="0.5"/>
    <path d="M87 124 Q100 142 113 124 Q100 130 87 124 Z" fill="#e8607a" ${thin}/>
    ${glasses}${extraGlasses}${earrings}`;
}

function topper(look: Look): string {
  if (look.topper === 'unicorn') {
    return `<path d="M88 44 L100 -2 L112 44 Z" fill="#ffd34d" ${s}/><path d="M93 26 L107 22 M91 36 L109 32" ${thin}/><path d="M66 48 L58 18 L84 38 Z M134 48 L142 18 L116 38 Z" fill="#fff" ${s}/>`;
  }
  if (look.topper === 'headphones') {
    return `<path d="M42 96 C36 10 164 10 158 96" fill="none" stroke="#5a4a68" stroke-width="11"/><rect x="30" y="78" width="24" height="44" rx="12" fill="#ff6fa5" ${s}/><rect x="146" y="78" width="24" height="44" rx="12" fill="#ff6fa5" ${s}/>`;
  }
  if (look.topper === 'wreath') {
    return `<path d="M50 54 Q100 18 150 54" fill="none" stroke="#4f9e68" stroke-width="10" stroke-linecap="round"/>` +
      [[52, 52, '#ff8fc0'], [72, 40, '#fff'], [100, 34, '#ffd34d'], [128, 40, '#c9a6f0'], [148, 52, '#ff6b7d']]
        .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="10" fill="${c}" ${thin}/><circle cx="${x}" cy="${y}" r="3" fill="#ffb02e"/>`)
        .join('');
  }
  if (look.topper === 'frog') {
    return `<path d="M50 54 C50 14 150 14 150 54 Q100 38 50 54 Z" fill="#8fe07a" ${s}/>` +
      [72, 128].map((x) => `<circle cx="${x}" cy="22" r="14" fill="#8fe07a" ${s}/><circle cx="${x}" cy="22" r="6" fill="${INK}"/>`).join('');
  }
  if (look.topper === 'tiara') {
    return `<path d="M62 48 Q100 20 138 48 L130 30 L116 38 L100 12 L84 38 L70 30 Z" fill="#fff" ${s}/><circle cx="100" cy="30" r="5" fill="#5bb8f5"/>`;
  }
  if (look.topper === 'catEars') {
    return `<path d="M50 52 L52 8 L86 34 Z M150 52 L148 8 L114 34 Z" fill="#4b3b47" ${s}/><path d="M58 40 L60 22 L74 34 Z M142 40 L140 22 L126 34 Z" fill="#ff8fc0"/>`;
  }
  if (look.topper === 'bunnyEars') {
    return `<ellipse cx="74" cy="24" rx="13" ry="30" transform="rotate(-12 74 24)" fill="#fff" ${s}/><ellipse cx="126" cy="24" rx="13" ry="30" transform="rotate(12 126 24)" fill="#fff" ${s}/>
      <ellipse cx="74" cy="24" rx="5" ry="18" transform="rotate(-12 74 24)" fill="#ffb3cd"/><ellipse cx="126" cy="24" rx="5" ry="18" transform="rotate(12 126 24)" fill="#ffb3cd"/>`;
  }
  if (look.topper === 'santa') {
    return `<path d="M58 46 Q96 -14 150 22 L140 46 Z" fill="#e8445f" ${s}/><rect x="52" y="38" width="96" height="18" rx="9" fill="#fff" ${s}/><circle cx="154" cy="28" r="13" fill="#fff" ${s}/>`;
  }
  if (look.topper === 'party') {
    return `<path d="M76 42 L100 2 L124 42 Z" fill="#5bb8f5" ${s}/><path d="M86 26 H114" stroke="#ffd34d" stroke-width="7"/><circle cx="100" cy="6" r="6" fill="#ff6fa5" ${thin}/>`;
  }
  if (look.topper === 'crown') {
    return `<path d="M68 38 L64 6 L84 22 L100 2 L116 22 L136 6 L132 38 Z" fill="#ffd34d" ${s}/><circle cx="100" cy="26" r="6" fill="#ff4d6d"/>`;
  }
  if (look.topper === 'bow') {
    return `<path d="M100 30 L68 10 V50 Z M100 30 L132 10 V50 Z" fill="#ff4d6d" ${s}/><circle cx="100" cy="30" r="10" fill="#ff8fa8" ${s}/>`;
  }
  if (look.topper === 'flower') {
    return (
      [0, 72, 144, 216, 288]
        .map((a) => `<ellipse cx="58" cy="32" rx="9" ry="15" transform="rotate(${a} 58 45)" fill="#fff" ${thin}/>`)
        .join('') + `<circle cx="58" cy="45" r="8" fill="#ffd34d" ${thin}/>`
    );
  }
  return '';
}

const views: Record<Part, { box: string; w: number; h: number }> = {
  full: { box: '0 0 200 300', w: 300, h: 450 },
  head: { box: '10 0 180 165', w: 180, h: 165 },
  torso: { box: '30 135 140 130', w: 210, h: 195 },
  feet: { box: '45 235 110 65', w: 220, h: 130 },
};

export function avatarSvg(look: Look, part: Part = 'full'): string {
  const { box, w, h } = views[part];
  const torso = part === 'head' ? '' : body(look);
  // mniejsza postać stoi na tej samej podłodze; zbliżeń (miniatury w sklepie) nie skalujemy
  const k = part === 'full' ? (look.size ?? 1) : 1;
  const gloss = `<path d="M62 66 Q76 42 106 40" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.55"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * RES)}" height="${Math.round(h * RES)}" viewBox="${box}">
    ${shine('skin').replace('stop-opacity="0.8"', 'stop-opacity="0.35"').replace('stop-opacity="0.22"', 'stop-opacity="0.1"')}
    <defs><linearGradient id="rainbow" x1="0" y1="0" x2="1" y2="1">${['#ff6b7d', '#ffb02e', '#ffe066', '#6fd66f', '#5bb8f5', '#a678e2'].map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
    <g transform="translate(100 292) scale(${k}) translate(-100 -292)">
    ${hairBack[look.hair](look.hairColor)}${torso}${face(look)}${hairFront[look.hair](look.hairColor)}${gloss}${topper(look)}</g></svg>`;
}
