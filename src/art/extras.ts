// Jedzenie, przeszkody, pies i inne drobiazgi.
import { INK, s, svg as base, thin } from './svg';

const svg = (w: number, h: number, inner: string) => base(w, h, inner, 2);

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
  basket: svg(
    160,
    100,
    `<path d="M22 30 Q80 -14 138 30" fill="none" ${s}/><path d="M10 30 H150 L132 94 H28 Z" fill="#d9a05b" ${s}/>
     <path d="M16 50 H144 M22 72 H138 M46 30 L54 94 M80 30 V94 M114 30 L106 94" fill="none" ${thin}/>`,
  ),
  wafer: svg(100, 130, `<path d="M10 8 H90 L50 124 Z" fill="#f3c583" ${s}/><path d="M22 20 L66 80 M50 14 L76 50 M78 20 L34 80 M50 14 L24 50" fill="none" stroke="#c98b5a" stroke-width="3"/>`),
  // biała gałka: kolor nadaje gra
  scoop: svg(100, 80, `<path d="M8 58 C0 26 24 6 50 6 C76 6 100 26 92 58 Q84 74 72 64 Q62 78 50 66 Q38 78 28 64 Q16 74 8 58 Z" fill="#fff" ${s}/><ellipse cx="32" cy="28" rx="10" ry="7" fill="#fff" stroke="#ddd" stroke-width="3"/>`),
  bubble: svg(100, 100, `<circle cx="50" cy="50" r="46" fill="#bfeaff" fill-opacity="0.75" ${s}/><path d="M24 42 Q28 22 48 18" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`),
  // białe, żeby można je było barwić
  'p-star': svg(40, 40, `<path d="M20 2 L25 14 L38 15 L28 24 L31 37 L20 30 L9 37 L12 24 L2 15 L15 14 Z" fill="#fff"/>`),
  'p-heart': svg(40, 40, `<path d="M20 36 C0 24 2 7 13 6 C18 6 20 11 20 13 C20 11 22 6 27 6 C38 7 40 24 20 36 Z" fill="#fff"/>`),
  'p-dot': svg(40, 40, `<circle cx="20" cy="20" r="16" fill="#fff"/>`),
};
