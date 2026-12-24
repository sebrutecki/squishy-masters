// Efekty: iskierki, konfetti, pojawianie się, promienie, "żywa" postać.
import Phaser from 'phaser';
import type { Look, Part } from './art/avatar';
import { BLEED, FULL_H, FULL_W, RES } from './res';
import { play } from './sound';
import { dressUp } from './texture';

const CONFETTI = [0xff6fa5, 0xffd34d, 0x6fd66f, 0x5bb8f5, 0xa678e2, 0xff9f43];
export const SPARKS = ['p-star', 'p-heart', 'p-dot'];

/** Cząsteczki rozlatujące się z punktu. */
export function burst(scene: Phaser.Scene, x: number, y: number, count = 12, spread = 110, keys = SPARKS) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = spread * (0.5 + Math.random() * 0.6);
    const size = 18 + Math.random() * 24;
    const bit = scene.add
      .image(x, y, Phaser.Utils.Array.GetRandom(keys))
      .setDisplaySize(size, size)
      .setTint(Phaser.Utils.Array.GetRandom(CONFETTI))
      .setDepth(500);
    scene.tweens.add({
      targets: bit,
      x: x + Math.cos(angle) * dist,
      y: y + Math.sin(angle) * dist + 30,
      angle: Phaser.Math.Between(-180, 180),
      alpha: 0,
      duration: 500 + Math.random() * 300,
      ease: 'Cubic.out',
      onComplete: () => bit.destroy(),
    });
  }
}

export function confetti(scene: Phaser.Scene, count = 90) {
  for (let i = 0; i < count; i++) {
    const bit = scene.add
      .rectangle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(-300, -20), 14, 22, Phaser.Utils.Array.GetRandom(CONFETTI))
      .setDepth(400);
    scene.tweens.add({
      targets: bit,
      y: 760,
      x: bit.x + Phaser.Math.Between(-140, 140),
      angle: Phaser.Math.Between(-720, 720),
      scaleX: { from: 1, to: -1 },
      duration: Phaser.Math.Between(1600, 3000),
      onComplete: () => bit.destroy(),
    });
  }
}

/** Obracające się promienie za czymś ważnym. */
export function sunburst(scene: Phaser.Scene, x: number, y: number, radius: number, color = 0xffffff, alpha = 0.35) {
  const g = scene.add.graphics({ x, y }).fillStyle(color, alpha);
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI * 2 * i) / 14;
    g.slice(0, 0, radius, a, a + Math.PI / 14, false).fillPath();
  }
  scene.tweens.add({ targets: g, angle: 360, duration: 24000, repeat: -1 });
  return g;
}

/** Tło ekranu: kropki i powoli płynące bańki. */
export function backdrop(scene: Phaser.Scene, base: number, accent = 0xffffff) {
  const g = scene.add.graphics().setDepth(-10);
  g.fillStyle(base).fillRect(-BLEED, -BLEED, FULL_W, FULL_H);
  g.fillStyle(accent, 0.35);
  for (let row = -4; row < 13; row++) {
    for (let col = -4; col < 18; col++) g.fillCircle(col * 100 + (Math.abs(row) % 2) * 50, row * 90 + 20, 9);
  }
  for (let i = 0; i < 9; i++) {
    const bubble = scene.add.circle(Phaser.Math.Between(-160, 1440), 960, Phaser.Math.Between(18, 55), accent, 0.22).setDepth(-9);
    scene.tweens.add({
      targets: bubble,
      y: -80,
      x: bubble.x + Phaser.Math.Between(-90, 90),
      duration: Phaser.Math.Between(9000, 17000),
      delay: i * 900,
      repeat: -1,
    });
  }
}

/** Elementy wyskakują po kolei. */
export function popIn(scene: Phaser.Scene, items: Phaser.GameObjects.Components.Transform[], step = 45) {
  items.forEach((item, i) => {
    const { scaleX, scaleY } = item;
    item.scaleX = item.scaleY = 0;
    scene.tweens.add({ targets: item, scaleX, scaleY, delay: i * step, duration: 260, ease: 'Back.out' });
  });
}

/** Postać delikatnie się kołysze i mruga. Zwraca funkcje do zatrzymania i wznowienia. */
export function alive(scene: Phaser.Scene, image: Phaser.GameObjects.Image, look: () => Look, part: Part, w: number, h: number) {
  let awake = true;
  const bob = scene.tweens.add({ targets: image, y: image.y - 6, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  const blink = () => {
    scene.time.delayedCall(Phaser.Math.Between(1800, 4200), () => {
      if (awake) {
        dressUp(image, { ...look(), blink: true }, part, w, h);
        scene.time.delayedCall(150, () => awake && dressUp(image, look(), part, w, h));
      }
      blink();
    });
  };
  blink();
  return {
    stop() {
      awake = false;
      bob.pause();
    },
    start() {
      awake = true;
      bob.restart();
    },
  };
}

/** Kółeczko i iskierka w miejscu dotknięcia. */
export function tapFx(scene: Phaser.Scene) {
  scene.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
    const at = scene.cameras.main.getWorldPoint(p.x, p.y);
    const size = RES / scene.cameras.main.zoom;
    const ring = scene.add.circle(at.x, at.y, 18 * size).setStrokeStyle(5 * size, 0xffffff).setDepth(5000);
    scene.tweens.add({ targets: ring, scale: 2.6, alpha: 0, duration: 340, onComplete: () => ring.destroy() });
  });
}

const WORDS = ['Super!', 'Ekstra!', 'Brawo!', 'Wow!', 'Mega!', 'Hurra!'];

/** Wyskakujący okrzyk, który odlatuje w górę. */
export function shout(scene: Phaser.Scene, x: number, y: number, text: string, size = 58) {
  const word = scene.add
    .text(x, y, text, {
      fontFamily: 'ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif',
      fontSize: `${size}px`,
      fontStyle: 'bold',
      color: Phaser.Utils.Array.GetRandom(['#ff5d8f', '#ff9f43', '#5bb8f5', '#7a4fd0', '#2fae5a']),
      stroke: '#ffffff',
      strokeThickness: 12,
      resolution: 2,
      padding: { x: 10, y: 10 },
    })
    .setOrigin(0.5)
    .setDepth(600)
    .setScale(0);
  scene.tweens.add({ targets: word, scale: 1, angle: Phaser.Math.Between(-12, 12), duration: 260, ease: 'Back.out' });
  scene.tweens.add({ targets: word, y: y - 110, alpha: 0, delay: 550, duration: 450, onComplete: () => word.destroy() });
}

/** Co trzecie trafienie z rzędu: głośniejsza pochwała. */
export function praise(scene: Phaser.Scene, streak: number) {
  if (streak < 1 || streak % 3) return;
  shout(scene, 640, 330, Phaser.Utils.Array.GetRandom(WORDS), 96);
  burst(scene, 640, 330, 20, 300);
  play('sparkle');
}
