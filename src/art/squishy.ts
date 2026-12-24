// Squishy z klocków: kształt + kolor. Wspólna buźka.
const INK = '#4a3350';
const s = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

const shapes = {
  blob: (c: string) =>
    `<path d="M20 88 C15 35 45 22 62 22 C95 22 108 55 102 88 C90 105 32 105 20 88 Z" fill="${c}" ${s}/>`,
  cat: (c: string) =>
    `<path d="M22 50 L22 15 L45 30 Q60 26 75 30 L98 15 L98 50 C112 110 8 110 22 50 Z" fill="${c}" ${s}/>`,
  berry: (c: string) =>
    `<path d="M60 105 C25 90 8 45 30 32 C45 22 75 22 90 32 C112 45 95 90 60 105 Z" fill="${c}" ${s}/>
     <path d="M38 30 L48 12 L60 24 L72 12 L82 30 Q60 40 38 30 Z" fill="#6fcf6a" ${s}/>`,
  cube: (c: string) => `<rect x="18" y="24" width="84" height="78" rx="24" fill="${c}" ${s}/>`,
  donut: (c: string) =>
    `<circle cx="60" cy="62" r="45" fill="#f3c583" ${s}/>
     <path d="M20 55 C25 15 95 15 100 55 C95 75 85 60 75 72 C65 82 55 66 45 76 C35 82 28 62 20 55 Z" fill="${c}" ${s}/>`,
  cloud: (c: string) =>
    `<path d="M30 95 C2 90 6 52 32 52 C30 20 82 12 88 45 C118 45 118 95 90 95 Z" fill="${c}" ${s}/>`,
  bear: (c: string) =>
    `<circle cx="30" cy="30" r="17" fill="${c}" ${s}/><circle cx="90" cy="30" r="17" fill="${c}" ${s}/>
     <circle cx="60" cy="65" r="43" fill="${c}" ${s}/>`,
  bunny: (c: string) =>
    `<ellipse cx="40" cy="30" rx="13" ry="28" fill="${c}" ${s}/><ellipse cx="80" cy="30" rx="13" ry="28" fill="${c}" ${s}/>
     <circle cx="60" cy="72" r="40" fill="${c}" ${s}/>`,
  star: (c: string) =>
    `<path d="M60 8 L77 40 L113 46 L88 72 L94 109 L60 92 L26 109 L32 72 L7 46 L43 40 Z" fill="${c}" ${s}/>`,
  heart: (c: string) =>
    `<path d="M60 108 C5 75 5 25 35 20 C50 18 60 30 60 38 C60 30 70 18 85 20 C115 25 115 75 60 108 Z" fill="${c}" ${s}/>`,
  icecream: (c: string) =>
    `<path d="M38 80 L60 116 L82 80 Z" fill="#f3c583" ${s}/>
     <path d="M22 75 C8 45 30 12 60 12 C90 12 112 45 98 75 C90 95 30 95 22 75 Z" fill="${c}" ${s}/>`,
  avocado: (c: string) =>
    `<path d="M60 8 C85 8 82 40 96 62 C112 115 8 115 24 62 C38 40 35 8 60 8 Z" fill="${c}" ${s}/>
     <path d="M60 24 C76 24 74 46 84 64 C96 103 24 103 36 64 C46 46 44 24 60 24 Z" fill="#e8f5a8"/>`,
};

function squishySvg(shape: keyof typeof shapes, color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120">
    ${shapes[shape](color)}
    <circle cx="46" cy="66" r="6" fill="${INK}"/><circle cx="74" cy="66" r="6" fill="${INK}"/>
    <circle cx="48" cy="64" r="2" fill="#fff"/><circle cx="76" cy="64" r="2" fill="#fff"/>
    <circle cx="36" cy="78" r="6" fill="#ff6f91" opacity="0.55"/><circle cx="84" cy="78" r="6" fill="#ff6f91" opacity="0.55"/>
    <path d="M52 76 Q60 85 68 76" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

/** price = cena w sklepie; 'task' = tylko nagroda za zadania. Kolejność = miejsce w gablocie. */
export const SQUISHY_LIST: { id: string; price: number | 'task'; svg: string }[] = [
  { id: 'sq-blob', price: 20, svg: squishySvg('blob', '#9fd8ff') },
  { id: 'sq-cat', price: 30, svg: squishySvg('cat', '#ffd9a0') },
  { id: 'sq-berry', price: 25, svg: squishySvg('berry', '#ff7b8a') },
  { id: 'sq-cube', price: 20, svg: squishySvg('cube', '#b9f0b0') },
  { id: 'sq-donut', price: 35, svg: squishySvg('donut', '#ff9fd0') },
  { id: 'sq-cloud', price: 30, svg: squishySvg('cloud', '#d9c8ff') },
  { id: 'sq-bear', price: 45, svg: squishySvg('bear', '#d9a577') },
  { id: 'sq-avocado', price: 40, svg: squishySvg('avocado', '#7cbf5a') },
  { id: 'sq-star', price: 'task', svg: squishySvg('star', '#ffe066') },
  { id: 'sq-bunny', price: 'task', svg: squishySvg('bunny', '#ffffff') },
  { id: 'sq-heart', price: 'task', svg: squishySvg('heart', '#ff6fa5') },
  { id: 'sq-icecream', price: 'task', svg: squishySvg('icecream', '#a8f0e0') },
];
