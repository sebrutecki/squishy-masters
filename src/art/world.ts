// Budynki, auto i ikony.
const INK = '#4a3350';
const s = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

function svg(w: number, h: number, inner: string, scale = 1): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
}

const icons = {
  heart: `<path d="M50 80 C10 55 15 20 35 20 C45 20 50 30 50 35 C50 30 55 20 65 20 C85 20 90 55 50 80 Z" fill="#ff5d8f" ${s}/>`,
  squishy: `<path d="M15 72 C12 30 35 20 50 20 C68 20 92 35 85 72 C75 86 25 86 15 72 Z" fill="#9fd8ff" ${s}/>
    <circle cx="38" cy="55" r="5" fill="${INK}"/><circle cx="62" cy="55" r="5" fill="${INK}"/>
    <path d="M42 66 Q50 73 58 66" fill="none" ${s}/>`,
  scissors: `<path d="M30 15 L65 68 M70 15 L35 68" ${s} fill="none"/>
    <circle cx="28" cy="76" r="12" fill="#ffd34d" ${s}/><circle cx="72" cy="76" r="12" fill="#ffd34d" ${s}/>`,
  gem: `<path d="M25 25 H75 L90 45 L50 85 L10 45 Z" fill="#7ee0e6" ${s}/><path d="M10 45 H90 M38 45 L50 85 L62 45" fill="none" ${s}/>`,
  cupcake: `<path d="M22 52 H78 L68 85 H32 Z" fill="#c98b5a" ${s}/>
    <path d="M18 52 C10 35 30 30 35 33 C35 12 65 12 65 33 C72 30 90 35 82 52 Z" fill="#ff9fd0" ${s}/>
    <circle cx="50" cy="16" r="8" fill="#ff4d6d" ${s}/>`,
};

export function buildingSvg(wall: string, roof: string, icon: keyof typeof icons): string {
  return svg(
    200,
    220,
    `<rect x="20" y="80" width="160" height="135" rx="8" fill="${wall}" ${s}/>
     <path d="M5 88 L100 12 L195 88 Z" fill="${roof}" ${s}/>
     <rect x="78" y="145" width="44" height="70" rx="20" fill="#a96f4f" ${s}/>
     <circle cx="112" cy="184" r="4" fill="#ffd34d"/>
     <rect x="30" y="145" width="34" height="34" rx="6" fill="#cfefff" ${s}/>
     <rect x="136" y="145" width="34" height="34" rx="6" fill="#cfefff" ${s}/>
     <circle cx="100" cy="102" r="36" fill="#fff" ${s}/>
     <g transform="translate(72 74) scale(0.56)">${icons[icon]}</g>`,
  );
}

const tree = (x: number, y: number, r = 30) =>
  `<rect x="${x - 7}" y="${y}" width="14" height="40" fill="#a96f4f" ${s}/><circle cx="${x}" cy="${y - 10}" r="${r}" fill="#5cbf6b" ${s}/>`;

export const WORLD = {
  home: buildingSvg('#ffe3ee', '#ff6f91', 'heart'),
  squishyShop: buildingSvg('#e2f4ff', '#5bb8f5', 'squishy'),
  hairdresser: buildingSvg('#fff1c9', '#f5a623', 'scissors'),
  jeweller: buildingSvg('#e6fbf7', '#3fc1b0', 'gem'),
  restaurant: buildingSvg('#f3e8ff', '#a678e2', 'cupcake'),
  park: svg(
    240,
    180,
    `<ellipse cx="120" cy="145" rx="112" ry="30" fill="#bdeaa0" ${s}/>
     ${tree(55, 90, 36)}${tree(185, 80, 42)}${tree(125, 105, 26)}
     <rect x="88" y="142" width="64" height="12" rx="4" fill="#c98b5a" ${s}/><path d="M96 154 V168 M144 154 V168" ${s}/>`,
  ),
  playground: svg(
    240,
    180,
    `<ellipse cx="120" cy="148" rx="112" ry="28" fill="#ffe6a8" ${s}/>
     <path d="M30 155 L60 35 L90 155 M60 35 H150 M120 155 L150 35 L180 155" fill="none" ${s}/>
     <path d="M82 35 V115 M112 35 V115" ${s}/><rect x="72" y="112" width="50" height="12" rx="5" fill="#ff6f91" ${s}/>
     <path d="M150 35 C190 70 180 130 225 148" fill="none" stroke="#5bb8f5" stroke-width="16" stroke-linecap="round"/>`,
  ),
  school: svg(
    240,
    180,
    `<rect x="25" y="60" width="190" height="110" rx="8" fill="#ffc9a8" ${s}/>
     <path d="M15 65 L120 15 L225 65 Z" fill="#e2675a" ${s}/>
     <circle cx="120" cy="48" r="17" fill="#fff" ${s}/><path d="M120 38 V48 H129" fill="none" ${s}/>
     <rect x="100" y="112" width="40" height="58" rx="6" fill="#a96f4f" ${s}/>
     <path d="M45 90 H80 V120 H45 Z M160 90 H195 V120 H160 Z" fill="#cfefff" ${s}/>`,
  ),
  carBody: svg(
    160,
    80,
    `<path d="M10 58 V30 Q12 16 30 18 L45 30 H112 Q150 30 152 52 V58 Q152 64 144 64 H18 Q10 64 10 58 Z" fill="#ff6f91" ${s}/>
     <circle cx="42" cy="62" r="15" fill="${INK}"/><circle cx="42" cy="62" r="6" fill="#ddd"/>
     <circle cx="120" cy="62" r="15" fill="${INK}"/><circle cx="120" cy="62" r="6" fill="#ddd"/>
     <circle cx="143" cy="45" r="6" fill="#ffe66d" ${s}/>`,
    2,
  ),
  star: svg(
    100,
    100,
    `<circle cx="50" cy="50" r="46" fill="#fff" ${s}/>
     <path d="M50 14 L60 39 L87 41 L66 58 L73 85 L50 70 L27 85 L34 58 L13 41 L40 39 Z" fill="#ffd34d" ${s}/>`,
    2,
  ),
  bolt: svg(60, 60, `<path d="M34 4 L12 34 H28 L22 56 L48 24 H32 Z" fill="#ffd34d" ${s}/>`, 2),
  coin: svg(60, 60, `<circle cx="30" cy="30" r="25" fill="#ffd34d" ${s}/><path d="M30 17 L34 26 L44 27 L36 34 L39 44 L30 38 L21 44 L24 34 L16 27 L26 26 Z" fill="#fff6c2"/>`, 2),
  people: svg(60, 60, `<circle cx="22" cy="20" r="10" fill="#9fd8ff" ${s}/><circle cx="42" cy="22" r="9" fill="#ff9fd0" ${s}/><path d="M6 52 Q8 33 22 33 Q36 33 38 52 Z" fill="#9fd8ff" ${s}/><path d="M30 52 Q30 36 43 36 Q55 36 55 52 Z" fill="#ff9fd0" ${s}/>`, 2),
  cardBack: svg(150, 180, `<rect x="4" y="4" width="142" height="172" rx="22" fill="#a678e2" ${s}/><path d="M75 52 L86 79 L115 81 L93 100 L100 128 L75 113 L50 128 L57 100 L35 81 L64 79 Z" fill="#ffd34d" ${s}/>`),
  cardFront: svg(150, 180, `<rect x="4" y="4" width="142" height="172" rx="22" fill="#fff" ${s}/>`),
  room: svg(
    1280,
    720,
    `<rect width="1280" height="720" fill="#ffe9f2"/>
     <rect y="520" width="1280" height="200" fill="#e3b58a"/>
     <path d="M0 520 H1280 M0 590 H1280 M0 660 H1280" stroke="#c98b5a" stroke-width="4"/>
     <rect x="90" y="130" width="230" height="180" rx="14" fill="#bfe6ff" ${s}/><path d="M205 130 V310 M90 220 H320" ${s}/>
     <rect x="800" y="120" width="400" height="400" rx="16" fill="#c98b5a" ${s}/>
     <rect x="822" y="142" width="356" height="356" rx="8" fill="#f4fbff" ${s}/>
     <path d="M822 260 H1178 M822 380 H1178" ${s}/>
     ${[0, 1, 2]
       .flatMap((row) => [0, 1, 2].map((col) => `<ellipse cx="${882 + col * 118}" cy="${222 + row * 119}" rx="36" ry="30" fill="#dfe6ee" stroke="#b7c3d0" stroke-width="4" stroke-dasharray="10 8"/>`))
       .join('')}
     <rect x="100" y="370" width="60" height="230" rx="18" fill="#a96f4f" ${s}/>
     <rect x="130" y="470" width="470" height="110" rx="24" fill="#8fd3ff" ${s}/>
     <rect x="160" y="435" width="140" height="70" rx="30" fill="#fff" ${s}/>
     <path d="M330 468 H575 Q600 470 600 500 V560 H330 Z" fill="#ff9fd0" ${s}/>
     <path d="M160 580 V620 M565 580 V620" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>`,
  ),
};
