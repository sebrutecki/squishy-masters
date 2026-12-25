// Budynki, ozdoby miasta, auto, pokój i ikony.
import { INK, emoji, s, svg, thin } from './svg';

const grad = (id: string, top: string, bottom: string) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>`;
const shadow = (cx: number, cy: number, rx: number) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="12" fill="#2f5a22" opacity="0.22"/>`;

interface House {
  wall: string;
  roof: string;
  icon: string;
  kind?: 'gable' | 'flat' | 'dome' | 'round';
  awning?: boolean;
  top?: string; // ozdoba na dachu
}

function house({ wall, roof, icon, kind = 'gable', awning, top }: House) {
  const roofs = {
    gable: `<path d="M8 100 L110 24 L212 100 Z" fill="${roof}" ${s}/><path d="M42 88 L110 38 M70 90 L110 62" stroke="#fff" stroke-width="5" opacity="0.35" stroke-linecap="round"/>`,
    flat: `<rect x="14" y="62" width="192" height="40" rx="10" fill="${roof}" ${s}/><rect x="30" y="44" width="160" height="22" rx="8" fill="${roof}" ${s}/>`,
    dome: `<path d="M20 100 C20 6 200 6 200 100 Z" fill="${roof}" ${s}/><path d="M50 70 Q70 36 104 32" fill="none" stroke="#fff" stroke-width="8" opacity="0.4" stroke-linecap="round"/>`,
    round: `<path d="M12 100 Q30 30 110 30 Q190 30 208 100 Z" fill="${roof}" ${s}/>`,
  };
  const window = (x: number) =>
    `<rect x="${x}" y="142" width="40" height="42" rx="8" fill="url(#glass)" ${s}/><path d="M${x + 20} 142 V184 M${x} 163 H${x + 40}" ${thin}/>
     <rect x="${x - 4}" y="186" width="48" height="10" rx="4" fill="#a96f4f" ${thin}/>
     <g fill="#ff6fa5"><circle cx="${x + 6}" cy="184" r="5"/><circle cx="${x + 34}" cy="184" r="5"/></g><circle cx="${x + 20}" cy="183" r="5" fill="#ffd34d"/>`;
  const stripes = awning
    ? `<g>${Array.from({ length: 7 }, (_, i) => `<path d="M${33 + i * 22} 112 h22 v18 q-11 14 -22 0 Z" fill="${i % 2 ? '#fff' : roof}" ${thin}/>`).join('')}</g>`
    : '';
  return svg(
    220,
    240,
    `${grad('glass', '#e8f8ff', '#8fd3ff')}${grad('wall', '#fff', wall)}${shadow(110, 228, 104)}
     <rect x="28" y="96" width="164" height="132" rx="10" fill="url(#wall)" ${s}/>
     <rect x="28" y="212" width="164" height="16" fill="${roof}" opacity="0.55"/>
     ${roofs[kind]}${stripes}
     <path d="M86 228 V172 Q110 144 134 172 V228 Z" fill="#a96f4f" ${s}/><circle cx="124" cy="196" r="5" fill="#ffd34d" ${thin}/>
     ${window(38)}${window(142)}
     <circle cx="110" cy="108" r="34" fill="#fff" ${s}/>${emoji(icon, 110, 111, 40)}
     ${top ?? ''}`,
  );
}

const tree = (x: number, y: number, r: number, fruit = '') =>
  `${shadow(x, y + 46, r)}<rect x="${x - 8}" y="${y}" width="16" height="46" rx="5" fill="#a96f4f" ${s}/>
   <g fill="#5cbf6b" ${s}><circle cx="${x - r * 0.55}" cy="${y - 4}" r="${r * 0.7}"/><circle cx="${x + r * 0.55}" cy="${y - 4}" r="${r * 0.7}"/><circle cx="${x}" cy="${y - r * 0.7}" r="${r * 0.8}"/></g>
   <circle cx="${x}" cy="${y - 12}" r="${r * 0.72}" fill="#5cbf6b"/><circle cx="${x - r * 0.3}" cy="${y - r}" r="${r * 0.25}" fill="#8fdc93"/>${fruit}`;

const ground = (color: string) => `${shadow(130, 182, 120)}<ellipse cx="130" cy="150" rx="124" ry="42" fill="${color}" ${s}/>`;
const fence = (y: number) =>
  `<g ${thin} fill="#fff">${Array.from({ length: 9 }, (_, i) => `<path d="M${22 + i * 25} ${y + 30} V${y + 6} l7 -8 l7 8 V${y + 30} Z"/>`).join('')}</g><path d="M22 ${y + 16} H236" ${thin}/>`;

export const WORLD = {
  home: house({ wall: '#ffc9dd', roof: '#ff5d8f', icon: '❤️', top: `<rect x="150" y="34" width="24" height="42" fill="#e2675a" ${s}/>` }),
  squishyShop: house({ wall: '#bfe6ff', roof: '#4aa9ee', icon: '🐱', kind: 'dome', awning: true }),
  hairdresser: house({ wall: '#ffe29a', roof: '#f59b23', icon: '✂️', kind: 'flat', awning: true }),
  jeweller: house({ wall: '#c4f2ea', roof: '#2fb3a1', icon: '💎', kind: 'round' }),
  boutique: house({ wall: '#ffd3c4', roof: '#e2675a', icon: '👗', kind: 'flat', awning: true }),
  restaurant: house({ wall: '#e5d1ff', roof: '#9a66dd', icon: '🍕', awning: true }),
  school: house({
    wall: '#ffc9a8', roof: '#d95a4c', icon: '🔔',
    top: `<circle cx="110" cy="56" r="16" fill="#fff" ${s}/><path d="M110 47 V56 H118" fill="none" ${thin}/>`,
  }),
  library: house({ wall: '#d8e6b5', roof: '#6d9c4a', icon: '📚', kind: 'flat' }),
  bakery: house({ wall: '#ffe0b3', roof: '#c9762f', icon: '🥐', kind: 'round', awning: true }),
  cinema: house({
    wall: '#c3c9ff', roof: '#5a55b8', icon: '🎬', kind: 'flat',
    top: `<g fill="#ffd34d">${Array.from({ length: 8 }, (_, i) => `<circle cx="${40 + i * 20}" cy="82" r="5"/>`).join('')}</g>`,
  }),
  icecream: house({ wall: '#fff0f6', roof: '#ff8fc0', icon: '🍨', kind: 'round', awning: true, top: emoji('🍦', 110, 30, 54) }),
  music: house({ wall: '#fbd0ff', roof: '#b84fd0', icon: '🎵', kind: 'dome', top: emoji('🎶', 178, 44, 34) }),
  firestation: house({ wall: '#ffe3ef', roof: '#e8649a', icon: '🧁', kind: 'round', awning: true }),
  hospital: house({ wall: '#d6f4ff', roof: '#2f9fd8', icon: '🐠', kind: 'dome' }),
  postoffice: house({ wall: '#fff3b0', roof: '#e0a800', icon: '✉️' }),
  house1: house({ wall: '#cdeec4', roof: '#4f9e58', icon: '🧺' }),
  cars: house({ wall: '#cfe8ff', roof: '#4a76c9', icon: '🚗', kind: 'flat', awning: true }),
  kindergarten: house({ wall: '#d3f5e6', roof: '#2fa877', icon: '🧸', awning: true, top: emoji('🎈', 180, 44, 40) }),
  gallery: house({ wall: '#ffe9d6', roof: '#d9785a', icon: '🧩', kind: 'dome' }),
  garden: svg(
    260,
    200,
    `${ground('#c4ec9a')}<g fill="#7a5136" ${thin}><ellipse cx="78" cy="140" rx="34" ry="12"/><ellipse cx="180" cy="150" rx="34" ry="12"/><ellipse cx="136" cy="112" rx="28" ry="10"/></g>
     ${emoji('🐹', 78, 118, 46)}${emoji('🐰', 182, 126, 46)}${emoji('🌷', 34, 118, 30)}${emoji('🌼', 224, 118, 30)}${emoji('🥕', 130, 166, 34)}${fence(148)}`,
  ),
  castle: svg(
    220,
    240,
    `${shadow(110, 228, 108)}${grad('stone', '#fbeaff', '#d5b8f0')}
     <rect x="55" y="92" width="110" height="136" fill="url(#stone)" ${s}/>
     <rect x="18" y="70" width="48" height="158" fill="url(#stone)" ${s}/><rect x="154" y="70" width="48" height="158" fill="url(#stone)" ${s}/>
     <path d="M10 72 L42 18 L74 72 Z M146 72 L178 18 L210 72 Z M60 94 L110 40 L160 94 Z" fill="#ff6fa5" ${s}/>
     <path d="M42 18 V2 l22 7 l-22 7 M178 18 V2 l22 7 l-22 7" fill="#ffd34d" ${thin}/>
     <path d="M84 228 V176 Q110 140 136 176 V228 Z" fill="#a96f4f" ${s}/>
     <circle cx="110" cy="116" r="26" fill="#fff" ${s}/>${emoji('👑', 110, 118, 30)}
     <g fill="#8fd3ff" ${thin}><path d="M32 122 q10 -18 20 0 v22 h-20 Z"/><path d="M168 122 q10 -18 20 0 v22 h-20 Z"/></g>`,
  ),
  park: svg(
    260,
    200,
    `${ground('#c8f0a8')}${tree(60, 96, 40)}${tree(198, 90, 46, `<g fill="#ff5d6c"><circle cx="182" cy="66" r="6"/><circle cx="214" cy="74" r="6"/><circle cx="200" cy="50" r="6"/></g>`)}
     <rect x="100" y="130" width="62" height="14" rx="5" fill="#c98b5a" ${s}/><path d="M108 144 V162 M154 144 V162" ${s}/>
     ${emoji('🌸', 120, 176, 26)}${emoji('🐕', 134, 112, 40)}`,
  ),
  playground: svg(
    260,
    200,
    `${ground('#ffe6a8')}<path d="M28 168 L62 40 L96 168 M62 40 H158 M124 168 L158 40 L192 168" fill="none" ${s}/>
     <path d="M86 40 V120 M118 40 V120" ${thin}/><rect x="76" y="118" width="52" height="13" rx="5" fill="#ff6f91" ${s}/>
     <path d="M160 42 C205 82 192 140 240 162" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
     <path d="M160 42 C205 82 192 140 240 162" fill="none" stroke="#5bb8f5" stroke-width="15" stroke-linecap="round"/>${emoji('⚽', 140, 172, 30)}`,
  ),
  pool: svg(
    260,
    200,
    `${ground('#f3e3c3')}<ellipse cx="130" cy="140" rx="100" ry="34" fill="#63cdf5" ${s}/>
     <path d="M60 138 q12 -10 24 0 t24 0 M150 150 q12 -10 24 0 t24 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
     ${emoji('🦆', 112, 128, 36)}${emoji('⛱️', 40, 80, 70)}${emoji('🛟', 196, 132, 38)}`,
  ),
  zoo: svg(
    260,
    200,
    `${ground('#d8f0a0')}<path d="M36 170 V70 Q130 0 224 70 V170" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/>
     <path d="M36 170 V70 Q130 0 224 70 V170" fill="none" stroke="#f5a623" stroke-width="20" stroke-linecap="round"/>
     ${emoji('🦁', 130, 40, 46)}${emoji('🦒', 90, 122, 64)}${emoji('🐘', 170, 134, 56)}${fence(146)}`,
  ),
  farm: svg(
    260,
    200,
    `${ground('#e9d28f')}<path d="M70 150 V78 L130 36 L190 78 V150 Z" fill="#e2564a" ${s}/>
     <path d="M62 82 L130 30 L198 82" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
     <rect x="108" y="100" width="44" height="50" fill="#fff" ${s}/><path d="M108 100 L152 150 M152 100 L108 150" ${thin}/>
     ${emoji('🐮', 40, 132, 46)}${emoji('🐔', 222, 144, 40)}${emoji('🌻', 30, 92, 30)}${fence(148)}`,
  ),
  tree: svg(120, 150, tree(60, 92, 42)),
  appletree: svg(120, 150, tree(60, 92, 42, `<g fill="#ff5d6c" ${thin}><circle cx="40" cy="76" r="7"/><circle cx="80" cy="68" r="7"/><circle cx="62" cy="48" r="7"/></g>`)),
  bush: svg(100, 70, `${shadow(50, 58, 44)}<g fill="#4fae5f" ${s}><circle cx="28" cy="40" r="20"/><circle cx="72" cy="40" r="20"/><circle cx="50" cy="30" r="24"/></g><circle cx="50" cy="44" r="18" fill="#4fae5f"/><g fill="#ff8fc0"><circle cx="36" cy="30" r="5"/><circle cx="66" cy="42" r="5"/></g>`),
  lamp: svg(40, 130, `${shadow(20, 120, 16)}<path d="M20 120 V30" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="20" cy="22" r="15" fill="#fff3a0" ${s}/>`),
  fountain: svg(
    180,
    150,
    `${shadow(90, 134, 84)}<ellipse cx="90" cy="108" rx="80" ry="28" fill="#d9d5e6" ${s}/><ellipse cx="90" cy="104" rx="64" ry="18" fill="#63cdf5" ${thin}/>
     <rect x="80" y="54" width="20" height="50" rx="6" fill="#d9d5e6" ${s}/><ellipse cx="90" cy="54" rx="34" ry="11" fill="#d9d5e6" ${s}/>
     <path d="M90 46 Q60 6 46 70 M90 46 Q120 6 134 70 M90 46 V14" fill="none" stroke="#63cdf5" stroke-width="6" stroke-linecap="round"/>`,
  ),
  carBody: svg(
    160,
    80,
    `${grad('paint', '#ff9ab8', '#f2467c')}<path d="M10 58 V30 Q12 16 30 18 L45 30 H112 Q150 30 152 52 V58 Q152 64 144 64 H18 Q10 64 10 58 Z" fill="url(#paint)" ${s}/>
     <path d="M22 40 H130" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.6"/>
     <circle cx="42" cy="62" r="15" fill="${INK}"/><circle cx="42" cy="62" r="7" fill="#eee"/>
     <circle cx="120" cy="62" r="15" fill="${INK}"/><circle cx="120" cy="62" r="7" fill="#eee"/>
     <circle cx="143" cy="45" r="6" fill="#ffe66d" ${thin}/>`,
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
  coin: svg(60, 60, `<circle cx="30" cy="30" r="25" fill="#ffd34d" ${s}/><circle cx="30" cy="30" r="18" fill="none" stroke="#e8a800" stroke-width="3"/><path d="M30 17 L34 26 L44 27 L36 34 L39 44 L30 38 L21 44 L24 34 L16 27 L26 26 Z" fill="#fff6c2"/>`, 2),
  people: svg(60, 60, `<circle cx="22" cy="20" r="10" fill="#9fd8ff" ${s}/><circle cx="42" cy="22" r="9" fill="#ff9fd0" ${s}/><path d="M6 52 Q8 33 22 33 Q36 33 38 52 Z" fill="#9fd8ff" ${s}/><path d="M30 52 Q30 36 43 36 Q55 36 55 52 Z" fill="#ff9fd0" ${s}/>`, 2),
  cardBack: svg(150, 180, `${grad('back', '#c39bf5', '#8a58cf')}<rect x="4" y="4" width="142" height="172" rx="22" fill="url(#back)" ${s}/><rect x="16" y="16" width="118" height="148" rx="14" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 8" opacity="0.6"/><path d="M75 52 L86 79 L115 81 L93 100 L100 128 L75 113 L50 128 L57 100 L35 81 L64 79 Z" fill="#ffd34d" ${s}/>`, 1.5),
  cardFront: svg(150, 180, `${grad('face', '#ffffff', '#f3ecff')}<rect x="4" y="4" width="142" height="172" rx="22" fill="url(#face)" ${s}/>`, 1.5),
};
