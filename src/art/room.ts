// Pokój, który można urządzać: kolory ścian i mebli oraz ozdoby w stałych miejscach.
import Phaser from 'phaser';
import { addSvg } from '../texture';
import { INK, emoji, s, svg, thin } from './svg';

export type RoomSlot = 'wall' | 'floor' | 'rug' | 'bed' | 'poster' | 'toy' | 'pet' | 'lamp' | 'garland' | 'plant';
export type Room = Record<string, string>;

export interface Decor {
  id: string;
  price: number; // 0 = od początku
  value: string; // kolor albo emoji
  second?: string;
}

const d = (id: string, price: number, value: string, second?: string): Decor => ({ id, price, value, second });

/** Pierwsza pozycja w każdej grupie jest za darmo i ustawiona na start. */
export const DECOR: Record<RoomSlot, { name: string; icon: string; items: Decor[] }> = {
  wall: {
    name: 'Ściany',
    icon: '🎨',
    items: [
      d('wall-pink', 0, '#ffd9ea', '#ffc2dc'),
      d('wall-blue', 25, '#d3ecff', '#a9d6fa'),
      d('wall-mint', 25, '#d4f6e6', '#a6e6c8'),
      d('wall-yellow', 25, '#fff0c2', '#ffdd85'),
      d('wall-purple', 30, '#e8dbff', '#cbb0fa'),
      d('wall-night', 50, '#4a4a8a', '#ffe66b'),
    ],
  },
  floor: {
    name: 'Podłoga',
    icon: '🟫',
    items: [
      d('floor-wood', 0, '#e3b58a', '#c98b5a'),
      d('floor-white', 20, '#f1ece6', '#d8cfc4'),
      d('floor-pink', 30, '#ffc7da', '#ff9fc0'),
      d('floor-grass', 35, '#a8e08a', '#7cc562'),
      d('floor-blue', 30, '#bfe0ff', '#8cc4f5'),
      d('floor-choco', 25, '#a9744f', '#855636'),
    ],
  },
  rug: {
    name: 'Dywan',
    icon: '🟣',
    items: [
      d('rug-purple', 0, '#c39bf5'),
      d('rug-pink', 15, '#ff9fd0'),
      d('rug-blue', 15, '#8fd3ff'),
      d('rug-green', 15, '#9be08a'),
      d('rug-yellow', 15, '#ffd34d'),
      d('rug-rainbow', 40, 'url(#rainbow)'),
    ],
  },
  bed: {
    name: 'Łóżko',
    icon: '🛏️',
    items: [
      d('bed-pink', 0, '#ff9fd0', '#8fd3ff'),
      d('bed-purple', 30, '#c39bf5', '#e8dbff'),
      d('bed-mint', 30, '#8fe0c4', '#fff0c2'),
      d('bed-red', 30, '#ff6b7d', '#fff'),
      d('bed-gold', 60, '#ffd34d', '#fff6c8'),
      d('bed-rainbow', 55, 'url(#rainbow)', '#fff'),
    ],
  },
  poster: {
    name: 'Obrazek',
    icon: '🖼️',
    items: [d('poster-rainbow', 0, '🌈'), d('poster-unicorn', 25, '🦄'), d('poster-cat', 20, '🐱'), d('poster-rocket', 25, '🚀'), d('poster-flower', 20, '🌸'), d('poster-mermaid', 35, '🧜‍♀️')],
  },
  toy: {
    name: 'Zabawka',
    icon: '🎸',
    items: [d('toy-none', 0, ''), d('toy-guitar', 30, '🎸'), d('toy-bike', 40, '🚲'), d('toy-castle', 50, '🏰'), d('toy-piano', 45, '🎹'), d('toy-board', 30, '🛹')],
  },
  pet: {
    name: 'Zwierzak',
    icon: '🐶',
    items: [d('pet-none', 0, ''), d('pet-dog', 50, '🐶'), d('pet-cat', 50, '🐱'), d('pet-bunny', 50, '🐰'), d('pet-fish', 35, '🐠'), d('pet-hamster', 40, '🐹')],
  },
  lamp: {
    name: 'Ozdoba',
    icon: '🎈',
    items: [d('lamp-none', 0, ''), d('lamp-balloon', 20, '🎈'), d('lamp-clock', 25, '🕰️'), d('lamp-disco', 45, '🪩'), d('lamp-bulb', 20, '💡'), d('lamp-medal', 30, '🏅')],
  },
  garland: {
    name: 'Girlanda',
    icon: '✨',
    items: [d('garland-none', 0, ''), d('garland-lights', 30, 'lights'), d('garland-flags', 25, 'flags'), d('garland-hearts', 30, '💗'), d('garland-stars', 30, '⭐'), d('garland-xmas', 35, '🎄')],
  },
  plant: {
    name: 'Kwiatek',
    icon: '🪴',
    items: [d('plant-green', 0, '🪴'), d('plant-cactus', 20, '🌵'), d('plant-sunflower', 20, '🌻'), d('plant-tulip', 20, '🌷'), d('plant-xmas', 35, '🎄'), d('plant-palm', 30, '🌴')],
  },
};

export const SLOTS = Object.keys(DECOR) as RoomSlot[];

export const pickDecor = (room: Room, slot: RoomSlot) =>
  DECOR[slot].items.find((item) => item.id === room[slot]) ?? DECOR[slot].items[0];

function garland(kind: string) {
  if (!kind) return '';
  const points = Array.from({ length: 17 }, (_, i) => [i * 80, 100 + Math.sin((i % 4) * (Math.PI / 3.4)) * 26]);
  const string = `<path d="M${points.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  const colors = ['#ff6fa5', '#ffd34d', '#6fd66f', '#5bb8f5', '#a678e2'];
  return (
    string +
    points
      .map(([x, y], i) => {
        const c = colors[i % colors.length];
        if (kind === 'lights') return `<circle cx="${x}" cy="${y + 12}" r="18" fill="${c}" opacity="0.35"/><circle cx="${x}" cy="${y + 12}" r="10" fill="${c}" ${thin}/>`;
        if (kind === 'flags') return `<path d="M${x - 20} ${y} L${x + 20} ${y} L${x} ${y + 40} Z" fill="${c}" ${thin}/>`;
        return emoji(kind, x, y + 18, 34);
      })
      .join('')
  );
}

export function roomSvg(room: Room): string {
  const get = (slot: RoomSlot) => pickDecor(room, slot);
  const wall = get('wall');
  const floor = get('floor');
  const bed = get('bed');
  const night = wall.id === 'wall-night';
  const dots = Array.from({ length: 60 }, (_, i) => {
    const x = 40 + (i % 12) * 112 + (Math.floor(i / 12) % 2) * 56;
    const y = 40 + Math.floor(i / 12) * 100;
    return night ? emoji('✦', x, y, 22).replace('<text', `<text fill="${wall.second}"`) : `<circle cx="${x}" cy="${y}" r="7" fill="${wall.second}"/>`;
  }).join('');
  const rainbow = ['#ff6b7d', '#ffb02e', '#ffe066', '#6fd66f', '#5bb8f5', '#a678e2']
    .map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`)
    .join('');
  return svg(
    1280,
    720,
    `<defs><linearGradient id="rainbow" x1="0" y1="0" x2="1" y2="0">${rainbow}</linearGradient>
       <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#e8f8ff"/></linearGradient></defs>
     <rect width="1280" height="720" fill="${wall.value}"/>${dots}
     <rect y="520" width="1280" height="200" fill="${floor.value}"/><rect y="520" width="1280" height="14" fill="#fff" ${thin}/>
     <path d="M0 590 H1280 M0 660 H1280 M220 534 V590 M700 590 V660 M1040 660 V720 M420 660 V720 M900 534 V590" stroke="${floor.second}" stroke-width="4"/>
     <ellipse cx="660" cy="650" rx="230" ry="55" fill="${get('rug').value}" ${s}/><ellipse cx="660" cy="650" rx="170" ry="38" fill="none" stroke="#fff" stroke-width="7"/>
     <rect x="90" y="130" width="230" height="180" rx="14" fill="url(#sky)" ${s}/>${emoji('☀️', 275, 170, 46)}${emoji('☁️', 150, 260, 50)}<path d="M205 130 V310 M90 220 H320" ${s}/>
     <path d="M70 120 Q130 200 80 320 H60 V120 Z M340 120 Q280 200 330 320 H350 V120 Z" fill="${bed.value}" ${s}/>
     <rect x="420" y="150" width="190" height="140" rx="10" fill="#fff" ${s}/>${emoji(get('poster').value, 515, 222, 92)}
     <rect x="800" y="120" width="400" height="400" rx="16" fill="#c98b5a" ${s}/>
     <rect x="822" y="142" width="356" height="356" rx="8" fill="#f4fbff" ${s}/><path d="M822 260 H1178 M822 380 H1178" ${s}/>
     <rect x="100" y="370" width="60" height="230" rx="18" fill="#a96f4f" ${s}/>
     <rect x="130" y="470" width="470" height="110" rx="24" fill="${bed.second}" ${s}/>
     <rect x="160" y="435" width="140" height="70" rx="30" fill="#fff" ${s}/>
     <path d="M330 468 H575 Q600 470 600 500 V560 H330 Z" fill="${bed.value}" ${s}/>${emoji('🧸', 250, 440, 70)}
     <path d="M160 580 V620 M565 580 V620" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>
     ${emoji(get('plant').value, 750, 500, 90)}${emoji(get('lamp').value, 705, 220, 100)}
     ${emoji(get('toy').value, 960, 610, 120)}${emoji(get('pet').value, 170, 655, 100)}
     ${garland(get('garland').value)}`,
  );
}

/** Obrazek pokoju w danym wystroju (rysunek powstaje przy pierwszym użyciu). */
export function showRoom(image: Phaser.GameObjects.Image, room: Room, w = 1280, h = 720) {
  const key = `room-${SLOTS.map((slot) => pickDecor(room, slot).id).join('.')}`;
  const textures = image.scene.textures;
  image.setData('room', key);
  const show = () => {
    if (image.scene && image.getData('room') === key) image.setTexture(key).setDisplaySize(w, h).setVisible(true);
  };
  if (textures.exists(key)) show();
  else void addSvg(textures, key, roomSvg(room)).then(show);
  return image;
}
