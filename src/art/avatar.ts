// Awatar składany z warstw. Nowa fryzura czy ubranie = nowy wpis w tym pliku i w items.ts.
import { RES } from '../res';
import { INK, s, shine, thin } from './svg';

export interface Look {
  skin: string;
  size?: number; // wzrost: 1 = starsza, mniej = młodsza
  hair: 'ponytail' | 'pigtails' | 'bob' | 'long' | 'buns';
  hairColor: string;
  outfitStyle: 'dress' | 'pants' | 'stripes';
  outfit: string;
  shoes: string;
  glasses?: 'round' | 'heart' | 'sun';
  necklace?: 'pearls' | 'pendant';
  earrings?: string;
  topper?: 'crown' | 'bow' | 'flower';
  blink?: boolean;
}

export type Part = 'full' | 'head' | 'torso' | 'feet';


const backCircle = (c: string) => `<circle cx="100" cy="88" r="66" fill="${c}" ${s}/>`;

const hairBack: Record<Look['hair'], (c: string) => string> = {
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
};

function outfit(look: Look): string {
  const c = look.outfit;
  if (look.outfitStyle === 'pants') {
    return `
      <path d="M74 200 H126 L130 262 H108 L100 222 L92 262 H70 Z" fill="#5a7bd8" ${s}/>
      <path d="M75 148 H125 L134 210 H66 Z" fill="${c}" ${s}/>
      <path d="M100 190 C82 178 84 165 92 165 C98 165 100 170 100 172 C100 170 102 165 108 165 C116 165 118 178 100 190 Z" fill="#fff"/>`;
  }
  const dress = `<path d="M75 148 H125 L152 238 Q100 254 48 238 Z" fill="${c}" ${s}/>`;
  if (look.outfitStyle === 'stripes') {
    return `${dress}
      <path d="M70 165 H130" stroke="#ff6f91" stroke-width="10"/><path d="M64 184 H136" stroke="#ffd34d" stroke-width="10"/>
      <path d="M59 203 H141" stroke="#6fd66f" stroke-width="10"/><path d="M54 222 H146" stroke="#5bb8f5" stroke-width="10"/>`;
  }
  return `${dress}<path d="M80 148 Q90 166 100 150 Q110 166 120 148 Z" fill="#fff" ${thin}/><circle cx="100" cy="185" r="7" fill="#fff"/><circle cx="80" cy="215" r="6" fill="#fff"/><circle cx="120" cy="215" r="6" fill="#fff"/>`;
}

function body(look: Look): string {
  const necklace =
    look.necklace === 'pearls'
      ? [78, 87, 96, 105, 114, 123]
          .map((x, i) => `<circle cx="${x}" cy="${[154, 161, 164, 164, 161, 154][i]}" r="5" fill="#fff" ${thin}/>`)
          .join('')
      : look.necklace === 'pendant'
        ? `<path d="M80 150 L100 172 L120 150" fill="none" stroke="#e8b12d" stroke-width="4"/>
           <path d="M100 186 C86 176 88 166 94 166 Q100 166 100 172 Q100 166 106 166 C112 166 114 176 100 186 Z" fill="#ff4d6d" ${thin}/>`
        : '';
  return `
    <path d="M82 230 V270 M118 230 V270" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
    <path d="M82 230 V268 M118 230 V268" stroke="${look.skin}" stroke-width="15" stroke-linecap="round"/>
    <ellipse cx="78" cy="278" rx="22" ry="13" fill="${look.shoes}" ${s}/>
    <ellipse cx="122" cy="278" rx="22" ry="13" fill="${look.shoes}" ${s}/>
    <path d="M72 165 L45 205 M128 165 L155 205" stroke="${INK}" stroke-width="23" stroke-linecap="round"/>
    <path d="M72 165 L45 205 M128 165 L155 205" stroke="${look.skin}" stroke-width="14" stroke-linecap="round"/>
    ${outfit(look)}${necklace}`;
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
          : '';
  const earrings = look.earrings
    ? `<circle cx="46" cy="118" r="8" fill="${look.earrings}" ${thin}/><circle cx="154" cy="118" r="8" fill="${look.earrings}" ${thin}/>`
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
    ${glasses}${earrings}`;
}

function topper(look: Look): string {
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
    <g transform="translate(100 292) scale(${k}) translate(-100 -292)">
    ${hairBack[look.hair](look.hairColor)}${torso}${face(look)}${hairFront[look.hair](look.hairColor)}${gloss}${topper(look)}</g></svg>`;
}
