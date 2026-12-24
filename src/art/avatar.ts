// Awatar składany z warstw. Nowa fryzura czy ubranie = nowy wpis w tym pliku.
const INK = '#4a3350';

export interface Look {
  skin: string;
  hair: 'ponytail' | 'pigtails';
  hairColor: string;
  outfit: string;
  shoes: string;
}

const s = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

const hairBack: Record<Look['hair'], (c: string) => string> = {
  ponytail: (c) =>
    `<path d="M145 55 C205 50 200 150 165 175 C175 130 160 110 140 100 Z" fill="${c}" ${s}/>
     <circle cx="100" cy="88" r="66" fill="${c}" ${s}/>`,
  pigtails: (c) =>
    `<ellipse cx="38" cy="125" rx="24" ry="40" fill="${c}" ${s}/>
     <ellipse cx="162" cy="125" rx="24" ry="40" fill="${c}" ${s}/>
     <circle cx="100" cy="88" r="66" fill="${c}" ${s}/>`,
};

const hairFront: Record<Look['hair'], (c: string) => string> = {
  ponytail: (c) =>
    `<path d="M45 85 C45 35 80 30 105 30 C140 30 158 55 156 85 C125 80 105 65 98 50 C85 72 65 82 45 85 Z" fill="${c}" ${s}/>
     <circle cx="150" cy="55" r="9" fill="#ff6fa5" ${s}/>`,
  pigtails: (c) =>
    `<path d="M45 90 C42 45 70 30 100 30 C130 30 158 45 155 90 C140 75 130 68 120 60 C110 75 70 78 45 90 Z" fill="${c}" ${s}/>
     <circle cx="50" cy="90" r="9" fill="#ffd34d" ${s}/>
     <circle cx="150" cy="90" r="9" fill="#ffd34d" ${s}/>`,
};

function body(look: Look): string {
  return `
    <path d="M82 230 V270 M118 230 V270" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
    <path d="M82 230 V268 M118 230 V268" stroke="${look.skin}" stroke-width="15" stroke-linecap="round"/>
    <ellipse cx="78" cy="278" rx="22" ry="13" fill="${look.shoes}" ${s}/>
    <ellipse cx="122" cy="278" rx="22" ry="13" fill="${look.shoes}" ${s}/>
    <path d="M72 165 L45 205 M128 165 L155 205" stroke="${INK}" stroke-width="23" stroke-linecap="round"/>
    <path d="M72 165 L45 205 M128 165 L155 205" stroke="${look.skin}" stroke-width="14" stroke-linecap="round"/>
    <path d="M75 148 H125 L152 238 Q100 254 48 238 Z" fill="${look.outfit}" ${s}/>
    <circle cx="100" cy="185" r="7" fill="#fff"/>
    <circle cx="80" cy="215" r="6" fill="#fff"/>
    <circle cx="120" cy="215" r="6" fill="#fff"/>`;
}

function head(look: Look): string {
  return `
    <circle cx="100" cy="92" r="56" fill="${look.skin}" ${s}/>
    <ellipse cx="80" cy="100" rx="7" ry="10" fill="${INK}"/>
    <ellipse cx="120" cy="100" rx="7" ry="10" fill="${INK}"/>
    <circle cx="82" cy="96" r="3" fill="#fff"/>
    <circle cx="122" cy="96" r="3" fill="#fff"/>
    <circle cx="66" cy="118" r="9" fill="#ff8fa8" opacity="0.6"/>
    <circle cx="134" cy="118" r="9" fill="#ff8fa8" opacity="0.6"/>
    <path d="M86 122 Q100 136 114 122" fill="none" ${s}/>`;
}

export function avatarSvg(look: Look, part: 'full' | 'head' = 'full'): string {
  const box = part === 'full' ? '0 0 200 300' : '10 15 180 150';
  const [w, h] = part === 'full' ? [300, 450] : [180, 150];
  const torso = part === 'full' ? body(look) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box}">
    ${hairBack[look.hair](look.hairColor)}${torso}${head(look)}${hairFront[look.hair](look.hairColor)}</svg>`;
}
