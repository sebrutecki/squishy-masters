// Squishy: kształt + kolor + wspólna buźka. Nowe squishy = nowy wiersz w SQUISHY_LIST.
import { INK, s, shine, svg, thin } from './svg';

interface Shape {
  body: (fill: string) => string;
  back?: (color: string) => string; // uszy, rogi: za ciałem
  extra?: string; // ozdoby na wierzchu, pod buźką
  faceY?: number;
  noMouth?: boolean;
}

const path = (d: string) => (f: string) => `<path d="${d}" fill="${f}" ${s}/>`;
const circle = (cx: number, cy: number, r: number) => (f: string) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${s}/>`;
const ears = (cx: number, cy: number, r: number) => (c: string) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" ${s}/><circle cx="${120 - cx}" cy="${cy}" r="${r}" fill="${c}" ${s}/>`;

const shapes = {
  blob: { body: path('M20 88 C15 35 45 22 62 22 C95 22 108 55 102 88 C90 105 32 105 20 88 Z') },
  cat: { body: path('M22 50 L22 15 L45 30 Q60 26 75 30 L98 15 L98 50 C112 110 8 110 22 50 Z') },
  berry: {
    body: path('M60 108 C25 92 8 45 30 32 C45 22 75 22 90 32 C112 45 95 92 60 108 Z'),
    extra: `<path d="M38 30 L48 12 L60 24 L72 12 L82 30 Q60 40 38 30 Z" fill="#6fcf6a" ${s}/>
      <g fill="#fff6a8"><circle cx="32" cy="50" r="2.5"/><circle cx="88" cy="50" r="2.5"/><circle cx="60" cy="47" r="2.5"/><circle cx="45" cy="94" r="2.5"/><circle cx="75" cy="94" r="2.5"/></g>`,
  },
  cube: { body: (f: string) => `<rect x="18" y="24" width="84" height="80" rx="24" fill="${f}" ${s}/>` },
  donut: {
    body: circle(60, 62, 46),
    extra: `<path d="M22 58 C22 16 98 16 98 58 C98 98 86 82 76 94 C66 104 56 90 46 98 C36 104 22 92 22 58 Z" fill="#ff9fd0" ${thin}/>
      <path d="M34 40 l8 4 M56 26 l2 9 M80 34 l-7 6 M90 56 l-9 1 M32 62 l8 -3" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  },
  cloud: { body: path('M30 97 C2 92 6 52 32 52 C30 20 82 12 88 45 C118 45 118 97 90 97 Z') },
  bear: { body: circle(60, 66, 43), back: ears(30, 30, 17) },
  bunny: {
    body: circle(60, 72, 40),
    back: (c) => `<ellipse cx="40" cy="30" rx="13" ry="28" fill="${c}" ${s}/><ellipse cx="80" cy="30" rx="13" ry="28" fill="${c}" ${s}/>
      <ellipse cx="40" cy="30" rx="5" ry="17" fill="#ffb3cd"/><ellipse cx="80" cy="30" rx="5" ry="17" fill="#ffb3cd"/>`,
    faceY: 70,
  },
  star: { body: path('M60 6 L77 40 L115 46 L89 73 L95 112 L60 94 L25 112 L31 73 L5 46 L43 40 Z') },
  heart: { body: path('M60 108 C5 75 5 25 35 20 C50 18 60 30 60 38 C60 30 70 18 85 20 C115 25 115 75 60 108 Z'), faceY: 58 },
  icecream: {
    body: path('M22 75 C8 45 30 10 60 10 C90 10 112 45 98 75 C90 95 30 95 22 75 Z'),
    back: () => `<path d="M36 78 L60 118 L84 78 Z" fill="#f3c583" ${s}/>`,
    faceY: 55,
  },
  avocado: {
    body: path('M60 8 C85 8 82 40 96 62 C112 115 8 115 24 62 C38 40 35 8 60 8 Z'),
    extra: `<path d="M60 22 C76 22 74 46 85 66 C97 106 23 106 35 66 C46 46 44 22 60 22 Z" fill="#e8f5a8"/>`,
    faceY: 64,
  },
  panda: {
    body: circle(60, 66, 43),
    back: () => ears(30, 30, 17)('#6b5a75'),
    extra: `<ellipse cx="44" cy="64" rx="15" ry="17" fill="#a895b3"/><ellipse cx="76" cy="64" rx="15" ry="17" fill="#a895b3"/>`,
  },
  frog: {
    body: path('M14 74 C14 30 106 30 106 74 C106 112 14 112 14 74 Z'),
    back: ears(34, 38, 18),
    extra: `<circle cx="34" cy="34" r="9" fill="#fff"/><circle cx="86" cy="34" r="9" fill="#fff"/><circle cx="34" cy="35" r="4" fill="${INK}"/><circle cx="86" cy="35" r="4" fill="${INK}"/>`,
    faceY: 70,
  },
  penguin: {
    body: path('M60 10 C105 10 108 70 100 95 C90 116 30 116 20 95 C12 70 15 10 60 10 Z'),
    extra: `<path d="M60 40 C74 24 100 40 92 80 C88 108 32 108 28 80 C20 40 46 24 60 40 Z" fill="#fff"/>
      <path d="M52 72 L60 80 L68 72 Z" fill="#ffb02e" ${thin}/>`,
    faceY: 62,
    noMouth: true,
  },
  pig: {
    body: circle(60, 66, 43),
    back: (c) => `<path d="M22 44 L20 14 L48 28 Z M98 44 L100 14 L72 28 Z" fill="${c}" ${s}/>`,
    extra: `<ellipse cx="60" cy="78" rx="19" ry="13" fill="#ff8fb3" ${thin}/><circle cx="53" cy="78" r="3.5" fill="${INK}"/><circle cx="67" cy="78" r="3.5" fill="${INK}"/>`,
    faceY: 56,
    noMouth: true,
  },
  unicorn: {
    body: circle(60, 68, 42),
    back: (c) => `<path d="M26 46 L24 18 L46 32 Z M94 46 L96 18 L74 32 Z" fill="${c}" ${s}/><path d="M52 30 L60 2 L68 30 Z" fill="#ffd34d" ${s}/>`,
    extra: `<path d="M30 40 Q44 20 62 30 Q52 44 40 42 Q34 52 24 54 Z" fill="#ff8fc0" ${thin}/><path d="M60 30 Q80 22 92 42 Q78 44 70 40 Z" fill="#8fd3ff" ${thin}/>`,
    faceY: 70,
  },
  mushroom: {
    body: (f: string) =>
      `<path d="M36 62 H84 L90 102 Q60 116 30 102 Z" fill="#fff0d6" ${s}/><path d="M10 62 C10 0 110 0 110 62 Q60 76 10 62 Z" fill="${f}" ${s}/>`,
    extra: `<g fill="#fff"><circle cx="34" cy="38" r="9"/><circle cx="70" cy="24" r="8"/><circle cx="90" cy="46" r="7"/></g>`,
    faceY: 84,
  },
  peach: {
    body: path('M60 34 C90 14 112 46 104 72 C94 112 26 112 16 72 C8 46 30 14 60 34 Z'),
    extra: `<path d="M60 34 Q52 46 56 56" fill="none" ${thin}/><path d="M62 30 Q70 6 92 14 Q84 34 62 30 Z" fill="#6fcf6a" ${s}/>`,
    faceY: 70,
  },
  watermelon: {
    body: path('M8 42 H112 C112 118 8 118 8 42 Z'),
    extra: `<path d="M8 42 C8 118 112 118 112 42 L102 42 C102 104 18 104 18 42 Z" fill="#5cbf6b" ${thin}/>
      <g fill="${INK}"><circle cx="30" cy="54" r="3"/><circle cx="90" cy="54" r="3"/><circle cx="60" cy="50" r="3"/></g>`,
    faceY: 66,
  },
  cupcake: {
    body: path('M18 60 C8 40 30 34 38 37 C36 12 84 12 82 37 C90 34 112 40 102 60 Z'),
    back: () => `<path d="M24 58 H96 L86 110 H34 Z" fill="#c98b5a" ${s}/><path d="M42 62 L46 108 M60 62 V108 M78 62 L74 108" ${thin}/>`,
    extra: `<circle cx="60" cy="14" r="9" fill="#ff4d6d" ${s}/>`,
    faceY: 44,
  },
  toast: {
    body: path('M20 50 C4 34 22 14 60 14 C98 14 116 34 100 50 V106 H20 Z'),
    extra: `<path d="M29 52 C20 36 36 24 60 24 C84 24 100 36 91 52 V97 H29 Z" fill="#ffe9b8"/>`,
  },
  octopus: {
    body: path('M16 62 C16 0 104 0 104 62 L108 98 Q96 112 88 94 Q80 114 68 96 Q60 114 52 96 Q40 114 32 94 Q24 112 12 98 Z'),
    faceY: 56,
  },
  whale: {
    body: path('M8 66 C8 28 84 24 94 60 L112 40 Q122 62 106 76 C92 112 8 112 8 66 Z'),
    extra: `<path d="M50 30 Q46 8 32 12 M50 30 Q56 6 70 10" fill="none" stroke="#5bb8f5" stroke-width="5" stroke-linecap="round"/>`,
  },
  dog: {
    body: circle(60, 66, 42),
    extra: `<ellipse cx="19" cy="55" rx="13" ry="28" transform="rotate(20 19 55)" fill="#a8714a" ${s}/><ellipse cx="101" cy="55" rx="13" ry="28" transform="rotate(-20 101 55)" fill="#a8714a" ${s}/>
      <ellipse cx="60" cy="68" rx="7" ry="5" fill="${INK}"/>`,
    faceY: 62,
  },
  koala: {
    body: circle(60, 66, 42),
    back: (c) => `${ears(24, 38, 21)(c)}<circle cx="24" cy="38" r="10" fill="#ffc2d6"/><circle cx="96" cy="38" r="10" fill="#ffc2d6"/>`,
    extra: `<ellipse cx="60" cy="74" rx="10" ry="14" fill="#5a4a68" ${thin}/>`,
    faceY: 60,
    noMouth: true,
  },
  chick: {
    body: circle(60, 68, 43),
    back: () => `<path d="M50 30 Q44 8 58 18 Q62 2 68 20 Q82 10 70 30 Z" fill="#ffd34d" ${s}/>`,
    extra: `<path d="M50 70 L60 64 L70 70 L60 80 Z" fill="#ff9f2e" ${thin}/><path d="M20 76 Q32 84 30 96 M100 76 Q88 84 90 96" fill="none" ${thin}/>`,
    faceY: 58,
    noMouth: true,
  },
  lemon: {
    body: path('M6 68 Q12 58 20 57 C30 22 90 22 100 57 Q108 58 114 68 Q108 78 100 79 C90 112 30 112 20 79 Q12 78 6 68 Z'),
    extra: `<path d="M62 30 Q72 8 96 18 Q86 38 62 30 Z" fill="#6fcf6a" ${s}/>`,
    faceY: 64,
  },
  apple: {
    body: path('M60 30 C80 14 114 30 106 70 C98 104 76 116 60 103 C44 116 22 104 14 70 C6 30 40 14 60 30 Z'),
    extra: `<path d="M60 30 Q58 16 66 7" fill="none" ${s}/><path d="M64 20 Q76 4 94 14 Q82 30 64 20 Z" fill="#6fcf6a" ${thin}/>`,
  },
  pear: {
    body: path('M60 14 C80 14 78 40 90 52 C114 82 98 112 60 112 C22 112 6 82 30 52 C42 40 40 14 60 14 Z'),
    extra: `<path d="M60 14 Q58 6 66 3" fill="none" ${s}/>`,
    faceY: 70,
  },
  pineapple: {
    body: path('M60 36 C92 36 102 56 100 78 C98 104 82 114 60 114 C38 114 22 104 20 78 C18 56 28 36 60 36 Z'),
    back: () => `<path d="M36 46 L26 12 L48 24 L60 2 L72 24 L94 12 L84 46 Z" fill="#5cbf6b" ${s}/>`,
    extra: `<path d="M30 52 L86 108 M50 40 L98 88 M22 74 L58 110 M90 52 L34 108 M70 40 L22 88 M98 74 L62 110" stroke="#e0951f" stroke-width="3" fill="none"/>`,
    faceY: 72,
  },
  carrot: {
    body: path('M22 40 C28 22 92 22 98 40 C104 58 74 114 60 114 C46 114 16 58 22 40 Z'),
    back: () => `<path d="M48 32 Q28 6 44 4 Q58 10 58 30 Q62 -2 76 6 Q78 20 66 32 Q92 14 94 28 Q86 38 68 36 Z" fill="#5cbf6b" ${s}/>`,
    extra: `<path d="M30 76 l14 4 M90 72 l-14 5 M46 96 l12 2" ${thin}/>`,
    faceY: 54,
  },
  fish: {
    body: path('M8 64 C20 22 82 20 98 52 L116 32 Q108 64 116 96 L98 76 C82 108 20 106 8 64 Z'),
    extra: `<path d="M46 30 Q60 12 76 30" fill="#ffd34d" ${thin}/><path d="M96 56 Q90 64 96 72" fill="none" ${thin}/>`,
    faceY: 58,
  },
  turtle: {
    body: circle(60, 66, 35),
    back: () => `<g fill="#9be08a" ${s}><circle cx="20" cy="98" r="14"/><circle cx="100" cy="98" r="14"/></g><circle cx="60" cy="60" r="52" fill="#4f9e68" ${s}/>
      <g fill="none" stroke="#2f6e48" stroke-width="4"><path d="M44 12 L50 28 H70 L76 12 M10 50 L26 54 L30 34 M110 50 L94 54 L90 34"/></g>`,
    faceY: 62,
  },
  ladybug: {
    body: circle(60, 66, 44),
    back: () => `<path d="M46 28 Q38 8 28 10 M74 28 Q82 8 92 10" fill="none" ${s}/><circle cx="28" cy="10" r="6" fill="${INK}"/><circle cx="92" cy="10" r="6" fill="${INK}"/>`,
    extra: `<path d="M26 40 C40 16 80 16 94 40 Q60 56 26 40 Z" fill="#5a4a68" ${thin}/><path d="M60 49 V60" ${thin}/>
      <g fill="${INK}"><circle cx="28" cy="56" r="7"/><circle cx="92" cy="56" r="7"/><circle cx="34" cy="96" r="7"/><circle cx="86" cy="96" r="7"/><circle cx="60" cy="101" r="5"/></g>`,
    faceY: 70,
  },
  bee: {
    body: path('M60 28 C96 28 110 48 110 68 C110 96 88 110 60 110 C32 110 10 96 10 68 C10 48 24 28 60 28 Z'),
    back: () => `<g fill="#d6efff" ${s}><ellipse cx="26" cy="34" rx="17" ry="24" transform="rotate(-35 26 34)"/><ellipse cx="94" cy="34" rx="17" ry="24" transform="rotate(35 94 34)"/></g>`,
    extra: `<path d="M30 37 Q60 24 90 37 L98 46 Q60 36 22 46 Z" fill="#5a4a68"/><path d="M16 90 Q60 100 104 90 L96 100 Q60 112 24 100 Z" fill="#5a4a68"/>`,
    faceY: 64,
  },
  egg: {
    body: path('M20 44 C24 14 62 24 78 18 C108 10 118 50 102 66 C118 98 84 116 62 102 C38 118 6 100 16 76 C4 62 8 46 20 44 Z'),
    extra: `<circle cx="60" cy="66" r="33" fill="#ffc93c" ${thin}/><ellipse cx="47" cy="48" rx="9" ry="6" fill="#fff" opacity="0.7"/>`,
    faceY: 64,
  },
  burger: {
    body: path('M12 72 C12 6 108 6 108 72 Z'),
    back: () => `<rect x="14" y="88" width="92" height="24" rx="11" fill="#e8a455" ${s}/><rect x="12" y="76" width="96" height="18" rx="9" fill="#8a4b2e" ${s}/>
      <path d="M10 68 H110 L104 82 Q94 92 84 80 Q72 92 60 80 Q48 92 36 80 Q26 92 16 82 Z" fill="#7ed957" ${s}/>`,
    extra: `<g fill="#fff3d0"><ellipse cx="40" cy="30" rx="4" ry="2.5"/><ellipse cx="62" cy="22" rx="4" ry="2.5"/><ellipse cx="82" cy="32" rx="4" ry="2.5"/></g>`,
    faceY: 48,
  },
  dumpling: {
    body: path('M8 90 C10 42 34 22 60 22 C86 22 110 42 112 90 C90 110 30 110 8 90 Z'),
    extra: `<path d="M22 56 l10 8 M36 36 l7 12 M60 24 v14 M84 36 l-7 12 M98 56 l-10 8" fill="none" ${thin}/>`,
    faceY: 70,
  },
  milk: {
    body: path('M26 40 L40 14 H80 L94 40 V112 H26 Z'),
    extra: `<path d="M26 40 H94 M40 14 L46 40 M80 14 L74 40" fill="none" ${thin}/><rect x="28" y="94" width="64" height="12" fill="#5bb8f5"/>`,
    faceY: 64,
  },
  boba: {
    body: path('M20 36 H100 L90 114 H30 Z'),
    back: () => `<path d="M66 36 L78 2 L90 6 L80 38 Z" fill="#ff6fa5" ${s}/>`,
    extra: `<rect x="14" y="28" width="92" height="14" rx="7" fill="#fff" ${s}/>
      <g fill="#5a3a30"><circle cx="42" cy="102" r="6"/><circle cx="56" cy="106" r="6"/><circle cx="70" cy="101" r="6"/><circle cx="81" cy="107" r="5"/><circle cx="62" cy="93" r="5"/></g>`,
    faceY: 64,
  },
  pumpkin: {
    body: path('M60 32 C90 18 116 40 114 70 C112 104 86 112 60 108 C34 112 8 104 6 70 C4 40 30 18 60 32 Z'),
    back: () => `<path d="M52 34 L56 10 L70 14 L66 34 Z" fill="#5cbf6b" ${s}/>`,
    extra: `<path d="M32 34 Q10 70 32 105 M88 34 Q110 70 88 105" fill="none" stroke="#d8701c" stroke-width="3"/>`,
    faceY: 68,
  },
  flower: {
    body: circle(60, 62, 37),
    back: () => `<g fill="#ff9fd0" ${s}>${[0, 1, 2, 3, 4, 5, 6, 7]
      .map((i) => `<circle cx="${60 + 38 * Math.cos((i * Math.PI) / 4)}" cy="${62 + 38 * Math.sin((i * Math.PI) / 4)}" r="19"/>`)
      .join('')}</g>`,
    faceY: 58,
  },
  macaron: {
    body: path('M10 66 C10 4 110 4 110 66 Q104 76 92 70 Q80 78 70 72 Q60 80 50 72 Q38 78 28 70 Q16 76 10 66 Z'),
    back: (c) => `<rect x="14" y="66" width="92" height="20" rx="9" fill="#fff6e6" ${s}/><path d="M12 84 H108 C104 118 16 118 12 84 Z" fill="${c}" ${s}/>`,
    faceY: 44,
  },
  dino: {
    body: path('M20 92 C12 40 36 24 60 24 C88 24 108 46 102 92 C98 114 24 114 20 92 Z'),
    back: () => `<path d="M32 40 L34 12 L50 28 L60 4 L72 28 L90 12 L90 42 Z" fill="#ffb02e" ${s}/>`,
    extra: `<ellipse cx="60" cy="94" rx="26" ry="14" fill="#e8f5a8"/><circle cx="54" cy="68" r="2" fill="${INK}"/><circle cx="66" cy="68" r="2" fill="${INK}"/>`,
    faceY: 60,
  },
  alien: {
    body: path('M60 18 C106 18 112 58 98 84 C84 116 36 116 22 84 C8 58 14 18 60 18 Z'),
    back: () => `<path d="M36 30 L20 8 M84 30 L100 8" ${s}/><circle cx="20" cy="8" r="7" fill="#ff6fa5" ${thin}/><circle cx="100" cy="8" r="7" fill="#ff6fa5" ${thin}/>`,
    extra: `<ellipse cx="60" cy="42" rx="9" ry="10" fill="#fff" ${thin}/><circle cx="60" cy="43" r="5" fill="${INK}"/>`,
    faceY: 70,
  },
  planet: {
    body: circle(60, 62, 39),
    back: () => `<ellipse cx="60" cy="72" rx="56" ry="17" transform="rotate(-14 60 72)" fill="none" stroke="#ffc93c" stroke-width="9"/>`,
    extra: `<path d="M5.7 85.5 C20 100 100 80 114.3 58.5" fill="none" stroke="#ffc93c" stroke-width="9" stroke-linecap="round"/>`,
    faceY: 52,
  },
  ghost: {
    body: path('M18 60 C18 -4 102 -4 102 60 V110 L88 98 L74 112 L60 98 L46 112 L32 98 L18 110 Z'),
    faceY: 54,
  },
  drop: {
    body: path('M60 6 C72 32 104 50 104 76 C104 100 86 114 60 114 C34 114 16 100 16 76 C16 50 48 32 60 6 Z'),
    faceY: 72,
  },
  crown: {
    body: path('M10 28 L36 54 L60 14 L84 54 L110 28 L100 108 H20 Z'),
    extra: `<rect x="22" y="94" width="76" height="12" fill="#ff9f2e"/><g ${thin}><circle cx="60" cy="100" r="6" fill="#ff4d6d"/><circle cx="36" cy="100" r="5" fill="#5bb8f5"/><circle cx="84" cy="100" r="5" fill="#5bb8f5"/></g>`,
    faceY: 68,
  },
  snowman: {
    body: circle(60, 54, 37),
    back: (c) => `<circle cx="60" cy="90" r="27" fill="${c}" ${s}/>`,
    extra: `<path d="M38 22 H82 V8 Q60 0 38 8 Z" fill="#e8445f" ${s}/><rect x="30" y="20" width="60" height="8" rx="4" fill="#fff" ${thin}/>
      <path d="M58 56 L82 62 L58 64 Z" fill="#ff9f2e" ${thin}/><g fill="${INK}"><circle cx="60" cy="100" r="4"/><circle cx="60" cy="110" r="4"/></g>`,
    faceY: 46,
    noMouth: true,
  },
  tree: {
    body: path('M60 12 L90 46 H78 L102 76 H88 L112 106 H8 L32 76 H18 L42 46 H30 Z'),
    back: () => `<rect x="50" y="102" width="20" height="16" fill="#9a6a45" ${s}/>`,
    extra: `<path d="M60 2 L64 10 L73 11 L66 17 L68 26 L60 21 L52 26 L54 17 L47 11 L56 10 Z" fill="#ffd34d" ${thin}/>
      <g ${thin}><circle cx="46" cy="54" r="5" fill="#ff4d6d"/><circle cx="78" cy="58" r="5" fill="#ffd34d"/><circle cx="26" cy="96" r="5" fill="#5bb8f5"/><circle cx="94" cy="96" r="5" fill="#ff4d6d"/><circle cx="60" cy="98" r="5" fill="#ffd34d"/></g>`,
    faceY: 70,
  },
  gift: {
    body: (f: string) => `<rect x="16" y="34" width="88" height="78" rx="10" fill="${f}" ${s}/>`,
    back: () => `<g fill="#ffd34d" ${s}><ellipse cx="42" cy="24" rx="19" ry="13" transform="rotate(20 42 24)"/><ellipse cx="78" cy="24" rx="19" ry="13" transform="rotate(-20 78 24)"/></g>`,
    extra: `<rect x="17" y="40" width="86" height="12" fill="#ffd34d"/><rect x="17" y="96" width="86" height="10" fill="#ffd34d"/><circle cx="60" cy="33" r="9" fill="#ffd34d" ${thin}/>`,
    faceY: 68,
  },
  ginger: {
    body: path('M60 5 C84 5 94 22 91 41 L108 48 C120 60 108 78 92 70 L92 80 L103 103 C100 120 80 118 73 105 L60 94 L47 105 C40 118 20 120 17 103 L28 80 L28 70 C12 78 0 60 12 48 L29 41 C26 22 36 5 60 5 Z'),
    extra: `<path d="M34 19 q7 -8 13 -2 q7 -8 13 -2 q7 -8 13 -2 q7 -6 13 4" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path d="M13 56 l8 10 M107 56 l-8 10 M25 101 l14 5 M95 101 l-14 5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <g ${thin}><circle cx="60" cy="68" r="5" fill="#ff4d6d"/><circle cx="60" cy="83" r="5" fill="#5cbf6b"/></g>`,
    faceY: 36,
  },
  owl: {
    body: path('M18 40 L20 12 L44 24 Q60 18 76 24 L100 12 L102 40 C118 116 2 116 18 40 Z'),
    extra: `<circle cx="44" cy="56" r="17" fill="#fff" ${thin}/><circle cx="76" cy="56" r="17" fill="#fff" ${thin}/><path d="M52 72 L60 84 L68 72 Z" fill="#ffb02e" ${thin}/><path d="M46 92 q6 8 12 0 M62 92 q6 8 12 0" fill="none" ${thin}/>`,
    faceY: 57,
    noMouth: true,
  },
  fox: {
    body: path('M12 46 L16 8 L44 30 Q60 24 76 30 L104 8 L108 46 Q112 92 60 112 Q8 92 12 46 Z'),
    extra: `<path d="M14 66 Q36 70 60 96 Q84 70 106 66 Q98 98 60 112 Q22 98 14 66 Z" fill="#fff"/><ellipse cx="60" cy="80" rx="7" ry="5" fill="${INK}"/>`,
    faceY: 60,
  },
  hamster: {
    body: circle(60, 68, 43),
    back: ears(26, 34, 14),
    extra: `<ellipse cx="60" cy="88" rx="30" ry="20" fill="#fff6e6"/><path d="M14 74 h16 M14 84 l16 -3 M106 74 H90 M106 84 l-16 -3" ${thin}/>`,
  },
  lion: {
    body: circle(60, 66, 36),
    back: () => `<g fill="#d9822b" ${s}>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
      .map((i) => `<circle cx="${(60 + 39 * Math.cos((i * Math.PI) / 5)).toFixed(1)}" cy="${(66 + 39 * Math.sin((i * Math.PI) / 5)).toFixed(1)}" r="17"/>`)
      .join('')}</g>`,
    faceY: 62,
  },
  sheep: {
    body: circle(60, 68, 33),
    back: () => `<g fill="#fff" ${s}>${[0, 1, 2, 3, 4, 5, 6, 7, 8]
      .map((i) => `<circle cx="${(60 + 36 * Math.cos((i * Math.PI) / 4.5)).toFixed(1)}" cy="${(64 + 36 * Math.sin((i * Math.PI) / 4.5)).toFixed(1)}" r="18"/>`)
      .join('')}</g>`,
    faceY: 66,
  },
  elephant: {
    body: circle(60, 62, 40),
    back: (c) => `<ellipse cx="20" cy="60" rx="19" ry="30" fill="${c}" ${s}/><ellipse cx="100" cy="60" rx="19" ry="30" fill="${c}" ${s}/>`,
    extra: `<path d="M51 74 Q49 104 62 112 Q76 116 74 104 Q66 108 66 96 L69 74 Z" fill="#9fb4d8" ${thin}/>`,
    faceY: 56,
    noMouth: true,
  },
  monkey: {
    body: circle(60, 66, 42),
    back: ears(18, 64, 15),
    extra: `<path d="M60 44 C40 22 14 52 32 74 C22 112 98 112 88 74 C106 52 80 22 60 44 Z" fill="#ffe3c2"/>`,
    faceY: 64,
  },
  cow: {
    body: circle(60, 66, 42),
    back: () => `<path d="M32 36 L22 10 L48 26 Z M88 36 L98 10 L72 26 Z" fill="#ffd9a0" ${s}/>`,
    extra: `<path d="M24 40 q16 -20 26 -4 q-6 18 -26 4 Z M98 84 q-18 -6 -12 14 q14 4 12 -14 Z" fill="#6b5a75"/><ellipse cx="60" cy="86" rx="24" ry="15" fill="#ffc2d6" ${thin}/><circle cx="51" cy="86" r="3.5" fill="${INK}"/><circle cx="69" cy="86" r="3.5" fill="${INK}"/>`,
    faceY: 58,
    noMouth: true,
  },
  sushi: {
    body: (f: string) => `<rect x="12" y="44" width="96" height="66" rx="30" fill="#fffdf5" ${s}/><path d="M6 52 C20 14 100 14 114 52 Q96 66 60 52 Q24 66 6 52 Z" fill="${f}" ${s}/>`,
    extra: `<path d="M30 34 l12 14 M54 28 l12 16 M80 32 l10 14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    faceY: 76,
  },
  cheese: {
    body: path('M10 50 L88 20 Q112 34 112 52 V100 Q112 108 104 108 H18 Q10 108 10 100 Z'),
    extra: `<path d="M10 50 H112" ${thin}/><g fill="#e8a800" opacity="0.55"><circle cx="24" cy="94" r="8"/><circle cx="98" cy="68" r="7"/><circle cx="62" cy="38" r="6"/><circle cx="96" cy="100" r="4"/></g>`,
    faceY: 70,
  },
  popcorn: {
    body: path('M20 52 H100 L90 114 H30 Z'),
    back: () => `<g fill="#fff6c8" ${s}><circle cx="30" cy="46" r="17"/><circle cx="52" cy="30" r="19"/><circle cx="78" cy="34" r="18"/><circle cx="94" cy="50" r="14"/><circle cx="62" cy="48" r="16"/></g>`,
    extra: `<path d="M38 54 L44 112 M60 54 V112 M82 54 L76 112" stroke="#fff" stroke-width="9"/>`,
    faceY: 74,
  },
  lolly: {
    body: path('M24 40 C24 -2 96 -2 96 40 V88 Q96 96 88 96 H32 Q24 96 24 88 Z'),
    back: () => `<rect x="51" y="90" width="18" height="28" rx="8" fill="#f3c583" ${s}/>`,
    extra: `<path d="M26 66 Q40 76 60 66 T94 66 V88 Q94 94 88 94 H32 Q26 94 26 88 Z" fill="#fff" opacity="0.45"/>`,
    faceY: 46,
  },
  candy: {
    body: circle(60, 62, 36),
    back: (c) => `<path d="M30 62 L4 34 Q-2 62 4 90 Z M90 62 L116 34 Q122 62 116 90 Z" fill="${c}" ${s}/>`,
    extra: `<path d="M36 40 Q60 30 84 40 M36 92 Q60 102 84 92" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
    faceY: 58,
  },
  cookie: {
    body: circle(60, 62, 46),
    extra: `<g fill="#7a4a2e"><circle cx="34" cy="36" r="7"/><circle cx="68" cy="28" r="6"/><circle cx="92" cy="48" r="7"/><circle cx="28" cy="88" r="5"/><circle cx="88" cy="90" r="7"/><circle cx="58" cy="100" r="5"/></g>`,
    faceY: 60,
  },
  sun: {
    body: circle(60, 62, 34),
    back: () => `<path d="${[...Array(24)]
      .map((_, i) => `${i ? 'L' : 'M'}${(60 + (i % 2 ? 40 : 56) * Math.cos((i * Math.PI) / 12)).toFixed(1)} ${(62 + (i % 2 ? 40 : 56) * Math.sin((i * Math.PI) / 12)).toFixed(1)}`)
      .join('')}Z" fill="#ff9f2e" ${s}/>`,
    faceY: 58,
  },
  moon: {
    body: path('M70 8 C20 6 2 56 16 84 C34 118 90 118 108 84 C74 100 46 76 48 52 C50 30 60 16 70 8 Z'),
    extra: `<path d="M92 20 l4 9 10 1 -8 6 3 10 -9 -5 -9 5 3 -10 -8 -6 10 -1 Z" fill="#fff6a8" ${thin}/>`,
    faceY: 76,
    noMouth: true,
  },
  snail: {
    body: path('M8 104 C8 62 30 46 48 50 C70 56 64 86 84 92 H112 Q114 112 90 112 H18 Q8 112 8 104 Z'),
    back: () => `<path d="M26 56 L18 30 M46 52 L52 28" ${s}/><circle cx="17" cy="28" r="7" fill="#fff" ${thin}/><circle cx="53" cy="26" r="7" fill="#fff" ${thin}/><circle cx="82" cy="62" r="34" fill="#ff9fd0" ${s}/><path d="M82 62 m-18 4 a18 18 0 1 1 20 14 a10 10 0 1 1 2 -18" fill="none" ${thin}/>`,
    faceY: 76,
  },
  jellyfish: {
    body: path('M12 66 C12 0 108 0 108 66 Q96 78 84 68 Q72 80 60 68 Q48 80 36 68 Q24 78 12 66 Z'),
    back: (c) => `<path d="M28 70 q-10 20 4 42 M48 72 q10 22 -2 44 M72 72 q-10 22 2 44 M92 70 q10 20 -4 42" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`,
    faceY: 44,
  },
  butterfly: {
    body: (f: string) => `<rect x="34" y="24" width="52" height="88" rx="26" fill="${f}" ${s}/>`,
    back: () => `<g fill="#8fd3ff" ${s}><ellipse cx="28" cy="46" rx="25" ry="27"/><ellipse cx="92" cy="46" rx="25" ry="27"/><ellipse cx="32" cy="90" rx="19" ry="20"/><ellipse cx="88" cy="90" rx="19" ry="20"/></g><path d="M48 30 Q40 6 28 8 M72 30 Q80 6 92 8" fill="none" ${s}/>`,
    faceY: 54,
  },
  crab: {
    body: path('M16 76 C16 34 104 34 104 76 C104 112 16 112 16 76 Z'),
    back: (c) => `<g fill="${c}" ${s}><path d="M24 54 C-2 44 2 10 22 8 L20 24 L34 14 C42 30 38 46 24 54 Z M96 54 C122 44 118 10 98 8 L100 24 L86 14 C78 30 82 46 96 54 Z"/></g><path d="M20 92 L4 106 M34 102 L24 116 M100 92 L116 106 M86 102 L96 116" ${s}/>`,
    faceY: 68,
  },
  hedgehog: {
    body: circle(60, 72, 34),
    back: () => `<path d="M8 96 L14 72 L4 58 L22 52 L18 30 L40 36 L44 12 L60 28 L76 12 L80 36 L102 30 L98 52 L116 58 L106 72 L112 96 Q60 120 8 96 Z" fill="#8a5a3c" ${s}/>`,
    faceY: 68,
  },
  axolotl: {
    body: path('M18 66 C18 24 102 24 102 66 C102 108 18 108 18 66 Z'),
    back: () => `<path d="M26 46 L4 30 M22 62 L0 58 M26 78 L6 90 M94 46 L116 30 M98 62 L120 58 M94 78 L114 90" stroke="#ff6fa5" stroke-width="10" stroke-linecap="round"/>`,
    faceY: 62,
  },
  shark: {
    body: path('M10 70 C10 30 100 26 100 68 L118 46 Q122 70 112 94 L96 82 C80 112 10 108 10 70 Z'),
    back: () => `<path d="M42 40 L62 6 L74 42 Z" fill="#7a9cc9" ${s}/>`,
    extra: `<path d="M16 84 Q52 108 90 84 Q60 114 16 84 Z" fill="#fff"/>`,
    faceY: 62,
  },
} satisfies Record<string, Shape>;

function squishySvg(key: keyof typeof shapes, color: string, wink = false): string {
  // rozmiar tekstury: 90 zabawek w dwóch odmianach musi zmieścić się w pamięci telefonu
  const shape: Shape = shapes[key];
  const y = shape.faceY ?? 66;
  const eye = (x: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="7.5" fill="${INK}"/><circle cx="${x + 2.2}" cy="${y - 3}" r="2.6" fill="#fff"/><circle cx="${x - 2.2}" cy="${y + 3}" r="1.2" fill="#fff"/>`;
  const right = wink ? `<path d="M67 ${y + 1} Q74 ${y - 8} 81 ${y + 1}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>` : eye(74);
  return svg(
    120,
    120,
    `${shine()}${shape.back?.(color) ?? ''}${shape.body(color)}${shape.body('url(#shine)')}${shape.extra ?? ''}
     ${eye(46)}${right}
     <ellipse cx="34" cy="${y + 11}" rx="7" ry="5" fill="#ff5f87" opacity="0.5"/><ellipse cx="86" cy="${y + 11}" rx="7" ry="5" fill="#ff5f87" opacity="0.5"/>
     ${shape.noMouth ? '' : `<path d="M52 ${y + 9} Q60 ${y + 19} 68 ${y + 9}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`}`,
    wink ? 1.2 : 1.6,
  );
}

const toy = (id: string, name: string, price: number | 'task', shape: keyof typeof shapes, color: string) => ({
  id,
  name,
  price,
  svg: squishySvg(shape, color),
  wink: squishySvg(shape, color, true), // odmiana z mrugnięciem do gry "znajdź inne"
  faceY: (shapes[shape] as Shape).faceY ?? 66, // gdzie są oczy (do okularów i karmienia)
});

/** price = cena w sklepie; 'task' = tylko nagroda za zadania. Kolejność = miejsce w gablocie. */
export const SQUISHY_LIST = [
  toy('sq-blob', 'glutek', 20, 'blob', '#9fd8ff'),
  toy('sq-cat', 'kotek', 30, 'cat', '#ffd9a0'),
  toy('sq-berry', 'truskawka', 25, 'berry', '#ff6b7d'),
  toy('sq-cube', 'kostka', 20, 'cube', '#b9f0b0'),
  toy('sq-donut', 'pączek', 35, 'donut', '#f3c583'),
  toy('sq-cloud', 'chmurka', 30, 'cloud', '#d9c8ff'),
  toy('sq-bear', 'miś', 45, 'bear', '#d9a577'),
  toy('sq-avocado', 'awokado', 40, 'avocado', '#7cbf5a'),
  toy('sq-panda', 'panda', 50, 'panda', '#ffffff'),
  toy('sq-frog', 'żabka', 35, 'frog', '#8fe07a'),
  toy('sq-penguin', 'pingwinek', 45, 'penguin', '#5a6fb5'),
  toy('sq-pig', 'świnka', 40, 'pig', '#ffc2d6'),
  toy('sq-peach', 'brzoskwinka', 30, 'peach', '#ffb08a'),
  toy('sq-watermelon', 'arbuz', 35, 'watermelon', '#ff7b8a'),
  toy('sq-cupcake', 'babeczka', 40, 'cupcake', '#ff9fd0'),
  toy('sq-toast', 'tościk', 25, 'toast', '#d9995a'),
  toy('sq-octopus', 'ośmiorniczka', 45, 'octopus', '#ff9f7a'),
  toy('sq-whale', 'wieloryb', 55, 'whale', '#7fc4ff'),
  toy('sq-mushroom', 'grzybek', 35, 'mushroom', '#ff6161'),
  toy('sq-blackcat', 'czarny kotek', 50, 'cat', '#8a76a8'),
  toy('sq-star', 'gwiazdka', 'task', 'star', '#ffe066'),
  toy('sq-bunny', 'króliczek', 'task', 'bunny', '#ffffff'),
  toy('sq-heart', 'serduszko', 'task', 'heart', '#ff6fa5'),
  toy('sq-icecream', 'lodzik', 'task', 'icecream', '#a8f0e0'),
  toy('sq-unicorn', 'jednorożec', 'task', 'unicorn', '#ffffff'),
  toy('sq-goldstar', 'złota gwiazda', 'task', 'star', '#ffb300'),
  toy('sq-pinkbunny', 'różowy króliczek', 'task', 'bunny', '#ffb6d5'),
  toy('sq-polar', 'biały miś', 'task', 'bear', '#eef6ff'),
  toy('sq-choco', 'czekoladka', 'task', 'cube', '#a9744f'),
  toy('sq-magic', 'magiczna chmurka', 'task', 'cloud', '#ffc8f2'),
  // druga seria: do sklepu
  toy('sq-dog', 'piesek', 40, 'dog', '#f0c98f'),
  toy('sq-koala', 'koala', 50, 'koala', '#b9b4c9'),
  toy('sq-chick', 'kurczaczek', 25, 'chick', '#ffe066'),
  toy('sq-lemon', 'cytrynka', 20, 'lemon', '#ffe94d'),
  toy('sq-apple', 'jabłuszko', 20, 'apple', '#ff6161'),
  toy('sq-pear', 'gruszka', 25, 'pear', '#cbe25a'),
  toy('sq-pineapple', 'ananas', 45, 'pineapple', '#ffc93c'),
  toy('sq-carrot', 'marchewka', 25, 'carrot', '#ff9f43'),
  toy('sq-fish', 'rybka', 30, 'fish', '#ff9f7a'),
  toy('sq-turtle', 'żółwik', 45, 'turtle', '#b9f0a0'),
  toy('sq-ladybug', 'biedronka', 35, 'ladybug', '#ff5a5a'),
  toy('sq-bee', 'pszczółka', 40, 'bee', '#ffd93c'),
  toy('sq-egg', 'jajeczko', 30, 'egg', '#ffffff'),
  toy('sq-burger', 'burgerek', 55, 'burger', '#f0b060'),
  toy('sq-dumpling', 'pierożek', 30, 'dumpling', '#ffedc2'),
  toy('sq-milk', 'mleczko', 30, 'milk', '#f2f8ff'),
  toy('sq-boba', 'bąbelkowa herbatka', 50, 'boba', '#f0c9a0'),
  toy('sq-pumpkin', 'dynia', 35, 'pumpkin', '#ff9a3c'),
  toy('sq-flower', 'kwiatek', 35, 'flower', '#ffe066'),
  toy('sq-macaron', 'makaronik', 40, 'macaron', '#c8b0ff'),
  // druga seria: za zadania, na początek świąteczne
  toy('sq-snowman', 'bałwanek', 'task', 'snowman', '#f4faff'),
  toy('sq-tree', 'choinka', 'task', 'tree', '#4fbf6a'),
  toy('sq-gift', 'prezent', 'task', 'gift', '#ff6b7d'),
  toy('sq-ginger', 'piernikowy ludzik', 'task', 'ginger', '#c9854a'),
  toy('sq-dino', 'dinozaur', 'task', 'dino', '#8fe07a'),
  toy('sq-alien', 'kosmita', 'task', 'alien', '#a8f0a0'),
  toy('sq-planet', 'planeta', 'task', 'planet', '#b08cff'),
  toy('sq-ghost', 'duszek', 'task', 'ghost', '#f4f0ff'),
  toy('sq-drop', 'kropelka', 'task', 'drop', '#7fd0ff'),
  toy('sq-crown', 'korona', 'task', 'crown', '#ffd34d'),
  // trzecia seria: do sklepu
  toy('sq-owl', 'sówka', 45, 'owl', '#c9a577'),
  toy('sq-fox', 'lisek', 50, 'fox', '#ff9a4d'),
  toy('sq-hamster', 'chomik', 40, 'hamster', '#ffc98a'),
  toy('sq-lion', 'lewek', 55, 'lion', '#ffd36b'),
  toy('sq-sheep', 'owieczka', 45, 'sheep', '#ffe3d6'),
  toy('sq-elephant', 'słonik', 55, 'elephant', '#b8cbee'),
  toy('sq-monkey', 'małpka', 45, 'monkey', '#b98560'),
  toy('sq-cow', 'krówka', 50, 'cow', '#ffffff'),
  toy('sq-sushi', 'sushi', 35, 'sushi', '#ff9a7a'),
  toy('sq-cheese', 'serek', 30, 'cheese', '#ffd93c'),
  toy('sq-popcorn', 'popcorn', 35, 'popcorn', '#ff5d6c'),
  toy('sq-lolly', 'lód na patyku', 30, 'lolly', '#ff8fc0'),
  toy('sq-candy', 'cukierek', 25, 'candy', '#a678e2'),
  toy('sq-cookie', 'ciasteczko', 25, 'cookie', '#e8b06a'),
  toy('sq-snail', 'ślimak', 40, 'snail', '#b9f0a0'),
  toy('sq-crab', 'krabik', 45, 'crab', '#ff6b5c'),
  toy('sq-hedgehog', 'jeżyk', 50, 'hedgehog', '#ffe3c2'),
  toy('sq-axolotl', 'aksolotl', 70, 'axolotl', '#ffc2d6'),
  toy('sq-mintcat', 'miętowy kotek', 40, 'cat', '#a8f0d8'),
  toy('sq-lilacdonut', 'jagodowy pączek', 40, 'donut', '#d9b0ff'),
  // trzecia seria: za zadania
  toy('sq-sun', 'słoneczko', 'task', 'sun', '#ffe066'),
  toy('sq-moon', 'księżyc', 'task', 'moon', '#fff0a8'),
  toy('sq-jellyfish', 'meduza', 'task', 'jellyfish', '#d9b0ff'),
  toy('sq-butterfly', 'motylek', 'task', 'butterfly', '#ffb6d5'),
  toy('sq-shark', 'rekinek', 'task', 'shark', '#9fc0ea'),
  toy('sq-goldfox', 'złoty lisek', 'task', 'fox', '#ffc400'),
  toy('sq-bluelion', 'niebieski lew', 'task', 'lion', '#8fd3ff'),
  toy('sq-pinkowl', 'różowa sówka', 'task', 'owl', '#ff9fd0'),
  toy('sq-goldcandy', 'złoty cukierek', 'task', 'candy', '#ffc400'),
  toy('sq-mintaxolotl', 'miętowy aksolotl', 'task', 'axolotl', '#a8f0d8'),
];
