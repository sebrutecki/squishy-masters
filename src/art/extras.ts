// Jedzenie, przeszkody, pies i inne drobiazgi.
const INK = '#4a3350';
const s = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

const svg = (w: number, h: number, inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;

export const EXTRAS = {
  apple: svg(
    100,
    100,
    `<path d="M50 30 C20 10 4 45 18 72 C28 94 42 92 50 86 C58 92 72 94 82 72 C96 45 80 10 50 30 Z" fill="#ff6b6b" ${s}/>
     <path d="M50 30 Q48 14 58 8" fill="none" ${s}/><ellipse cx="68" cy="14" rx="12" ry="7" fill="#6fcf6a" ${s}/>`,
  ),
  sandwich: svg(
    100,
    100,
    `<path d="M10 72 L50 18 L90 72 Z" fill="#f3d49a" ${s}/><path d="M10 72 H90 L86 80 H14 Z" fill="#6fcf6a" ${s}/>
     <path d="M14 80 H86 V90 H14 Z" fill="#f3d49a" ${s}/>`,
  ),
  cupcake: svg(
    100,
    100,
    `<path d="M22 52 H78 L68 88 H32 Z" fill="#c98b5a" ${s}/>
     <path d="M18 52 C10 35 30 30 35 33 C35 12 65 12 65 33 C72 30 90 35 82 52 Z" fill="#ff9fd0" ${s}/>
     <circle cx="50" cy="16" r="8" fill="#ff4d6d" ${s}/>`,
  ),
  pizza: svg(
    100,
    100,
    `<path d="M12 24 Q50 6 88 24 L50 94 Z" fill="#ffd34d" ${s}/><path d="M12 24 Q50 6 88 24" fill="none" stroke="#c98b5a" stroke-width="12" stroke-linecap="round"/>
     <circle cx="40" cy="38" r="8" fill="#e2675a"/><circle cx="62" cy="42" r="8" fill="#e2675a"/><circle cx="50" cy="64" r="7" fill="#e2675a"/>`,
  ),
  poop: svg(
    100,
    100,
    `<path d="M14 82 C6 62 24 58 30 60 C20 45 36 34 46 38 C40 26 52 14 62 8 C60 22 76 28 70 40 C84 40 88 56 74 60 C96 60 96 82 82 86 C62 96 30 96 14 82 Z" fill="#a9744f" ${s}/>
     <circle cx="40" cy="70" r="6" fill="#fff"/><circle cx="62" cy="70" r="6" fill="#fff"/><circle cx="40" cy="71" r="3" fill="${INK}"/><circle cx="62" cy="71" r="3" fill="${INK}"/>`,
  ),
  dog: svg(
    160,
    120,
    `<path d="M22 58 Q4 40 14 24" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
     <path d="M40 80 V108 M62 84 V108 M96 84 V108 M116 80 V108" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
     <ellipse cx="78" cy="70" rx="56" ry="30" fill="#e8b376" ${s}/>
     <circle cx="124" cy="46" r="30" fill="#e8b376" ${s}/>
     <ellipse cx="104" cy="38" rx="11" ry="24" fill="#a9744f" ${s}/>
     <circle cx="128" cy="40" r="5" fill="${INK}"/><circle cx="152" cy="52" r="7" fill="${INK}"/>
     <path d="M134 62 Q142 70 150 62" fill="none" ${s}/>`,
  ),
  cone: svg(
    100,
    100,
    `<path d="M36 18 H64 L82 84 H18 Z" fill="#ff9f43" ${s}/><path d="M29 46 H71 L76 64 H24 Z" fill="#fff"/>
     <rect x="8" y="82" width="84" height="12" rx="6" fill="#ff9f43" ${s}/>`,
  ),
  rock: svg(100, 100, `<path d="M10 85 L22 45 L48 28 L76 38 L92 85 Z" fill="#b7b4c2" ${s}/><path d="M36 50 L48 42" ${s}/>`),
  box: svg(100, 100, `<rect x="14" y="24" width="72" height="68" rx="8" fill="#d9a577" ${s}/><path d="M14 48 H86 M50 24 V92" ${s}/>`),
  sparkle: svg(100, 100, `<path d="M50 4 L60 40 L96 50 L60 60 L50 96 L40 60 L4 50 L40 40 Z" fill="#fff6a8" ${s}/>`),
};
