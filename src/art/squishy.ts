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
};

export function squishySvg(shape: keyof typeof shapes, color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120">
    ${shapes[shape](color)}
    <circle cx="46" cy="66" r="6" fill="${INK}"/><circle cx="74" cy="66" r="6" fill="${INK}"/>
    <circle cx="48" cy="64" r="2" fill="#fff"/><circle cx="76" cy="64" r="2" fill="#fff"/>
    <circle cx="36" cy="78" r="6" fill="#ff6f91" opacity="0.55"/><circle cx="84" cy="78" r="6" fill="#ff6f91" opacity="0.55"/>
    <path d="M52 76 Q60 85 68 76" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

export const SQUISHIES = {
  'sq-blob': squishySvg('blob', '#9fd8ff'),
  'sq-cat': squishySvg('cat', '#ffd9a0'),
  'sq-berry': squishySvg('berry', '#ff7b8a'),
  'sq-cube': squishySvg('cube', '#b9f0b0'),
  'sq-donut': squishySvg('donut', '#ff9fd0'),
  'sq-cloud': squishySvg('cloud', '#d9c8ff'),
};
