// Pojazdy z salonu: rysunki 160x80 zwrócone w prawo, pasażerka siedzi za nimi od góry.
import { INK, s, svg, thin } from './svg';

const wheels = (a = 42, b = 118) =>
  [a, b].map((x) => `<circle cx="${x}" cy="62" r="15" fill="${INK}"/><circle cx="${x}" cy="62" r="7" fill="#eee"/>`).join('');
const eye = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${INK}"/><circle cx="${x + 1.5}" cy="${y - 1.5}" r="1.5" fill="#fff"/>`;
const art = (inner: string) => svg(160, 80, inner, 2);

export interface Vehicle {
  id: string;
  name: string;
  price: number;
  svg?: string; // brak = zwykłe autko z world.ts
}

export const VEHICLES: Vehicle[] = [
  { id: 'carBody', name: 'Różowe autko', price: 0 },
  {
    id: 'ride-turtle', name: 'Żółw', price: 500,
    svg: art(`<g fill="#8fd672" ${s}><ellipse cx="36" cy="66" rx="14" ry="11"/><ellipse cx="102" cy="66" rx="14" ry="11"/><path d="M16 56 L4 62 L18 66 Z"/><circle cx="136" cy="40" r="20"/></g>
      <path d="M14 60 Q16 14 68 14 Q120 14 122 60 Z" fill="#3f9e58" ${s}/><path d="M40 24 L56 40 L48 60 M96 24 L80 40 L88 60 M56 40 H80" fill="none" ${thin}/>
      ${eye(142, 34)}<path d="M138 48 q7 5 13 -1" fill="none" ${thin}/>`),
  },
  {
    id: 'ride-ladybug', name: 'Biedronka', price: 600,
    svg: art(`${wheels()}<path d="M12 60 Q16 16 72 16 Q128 16 130 60 Z" fill="#ff4d5e" ${s}/><g fill="${INK}"><circle cx="40" cy="38" r="8"/><circle cx="72" cy="30" r="7"/><circle cx="100" cy="42" r="8"/><circle cx="68" cy="50" r="6"/></g>
      <circle cx="134" cy="46" r="18" fill="${INK}"/><circle cx="140" cy="42" r="5" fill="#fff"/><path d="M136 30 Q138 14 150 14 M126 30 Q122 16 112 14" fill="none" ${thin}/>`),
  },
  {
    id: 'ride-bus', name: 'Autobus', price: 700,
    svg: art(`<rect x="6" y="24" width="148" height="40" rx="12" fill="#ffd34d" ${s}/><g fill="#bfe8ff" ${thin}><rect x="18" y="30" width="24" height="16" rx="4"/><rect x="52" y="30" width="24" height="16" rx="4"/><rect x="86" y="30" width="24" height="16" rx="4"/><rect x="122" y="30" width="24" height="16" rx="4"/></g><path d="M10 54 H150" stroke="#f08c00" stroke-width="5"/>${wheels()}`),
  },
  {
    id: 'ride-fire', name: 'Wóz strażacki', price: 800,
    svg: art(`<rect x="8" y="34" width="144" height="30" rx="8" fill="#e8433a" ${s}/><path d="M108 34 V16 H140 L152 34 Z" fill="#e8433a" ${s}/><path d="M118 22 H136 L143 32 H118 Z" fill="#bfe8ff" ${thin}/>
      <path d="M12 24 H98 M12 34 H98 M24 24 V34 M40 24 V34 M56 24 V34 M72 24 V34 M88 24 V34" fill="none" stroke="#b9b4c6" stroke-width="5"/><circle cx="124" cy="11" r="7" fill="#5bb8f5" ${thin}/>${wheels()}`),
  },
  {
    id: 'ride-sport', name: 'Wyścigówka', price: 900,
    svg: art(`<path d="M8 60 L10 30 L26 30 L34 44 Q70 30 104 40 Q150 44 155 58 Q150 64 140 64 H14 Z" fill="#7a4fd0" ${s}/><path d="M4 30 H32" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M30 52 H130" stroke="#ffd34d" stroke-width="7" stroke-linecap="round"/><circle cx="145" cy="52" r="4" fill="#fff3a0"/>${wheels(40, 120)}`),
  },
  {
    id: 'ride-pumpkin', name: 'Karoca z dyni', price: 1000,
    svg: art(`<g fill="#ff9f43" ${s}><ellipse cx="46" cy="42" rx="30" ry="24"/><ellipse cx="112" cy="42" rx="30" ry="24"/><ellipse cx="79" cy="42" rx="34" ry="26"/></g><path d="M79 16 q2 -12 14 -12" fill="none" stroke="#3f9e58" stroke-width="7" stroke-linecap="round"/><path d="M68 62 V40 Q79 28 90 40 V62 Z" fill="#fff3a0" ${thin}/>
      <g fill="none" stroke="#e8a800" stroke-width="6"><circle cx="38" cy="66" r="12"/><circle cx="122" cy="66" r="12"/></g>`),
  },
  {
    id: 'ride-dragon', name: 'Smok', price: 1200,
    svg: art(`<path d="M24 52 Q0 50 4 26 L14 38 Q20 46 34 40 Z" fill="#5cc9b0" ${s}/><g fill="#5cc9b0" ${s}><ellipse cx="44" cy="66" rx="13" ry="10"/><ellipse cx="96" cy="66" rx="13" ry="10"/><ellipse cx="68" cy="48" rx="50" ry="22"/><path d="M104 46 Q108 6 138 10 Q160 16 154 34 Q146 44 130 40 Q128 60 108 62 Z"/></g>
      <path d="M40 30 L48 14 L58 27 L68 10 L78 27 L88 14 L94 30" fill="#ffd34d" ${thin}/><path d="M48 56 Q68 66 90 56" fill="none" stroke="#fff3a0" stroke-width="7" stroke-linecap="round"/>${eye(136, 22)}<circle cx="152" cy="26" r="2.5" fill="${INK}"/>`),
  },
  {
    id: 'ride-unicorn', name: 'Jednorożec', price: 1500,
    svg: art(`<path d="M22 42 Q0 34 4 70 Q14 52 26 56 Z" fill="#ff8fc0" ${s}/><g fill="#fff" ${s}><path d="M32 52 V76 H46 V56 Z M90 56 V76 H104 V52 Z"/><ellipse cx="68" cy="48" rx="48" ry="20"/><path d="M96 46 L112 14 Q130 4 140 18 L156 34 Q154 46 138 40 L122 34 L116 58 Z"/></g>
      <path d="M128 10 L142 -1 L139 17 Z" fill="#ffd34d" ${thin}/><path d="M118 8 Q94 12 98 44 Q110 36 108 26 Q118 24 122 14 Z" fill="#c9a6f0" ${thin}/>${eye(136, 24)}<circle cx="147" cy="36" r="4" fill="#ffb3cf"/>`),
  },
  {
    id: 'ride-rocket', name: 'Rakieta', price: 2000,
    svg: art(`<path d="M26 34 L2 46 L26 58 L14 46 Z" fill="#ff9f43" ${s}/><path d="M36 28 L24 8 L60 26 M36 64 L24 79 L60 66" fill="#ff5d6c" ${s}/><path d="M24 30 H104 Q146 32 156 46 Q146 62 104 64 H24 Z" fill="#eef4ff" ${s}/><path d="M130 36 Q152 42 156 46 Q150 56 130 58 Z" fill="#ff5d6c" ${thin}/>
      <circle cx="62" cy="47" r="10" fill="#8fd3ff" ${thin}/><circle cx="94" cy="47" r="10" fill="#8fd3ff" ${thin}/>`),
  },
];
