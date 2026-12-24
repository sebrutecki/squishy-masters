import Phaser from 'phaser';
import { hires, RES } from './res';
import { muted, play } from './sound';
import { speak } from './voice';
import { session } from './state';

export const FONT = 'ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif';
export const INK = '#4a3350';

/** Czyta polecenie na głos, jeśli dziewczynka ma włączonego lektora. */
export function say(text: string) {
  if (muted() || !session.narrator) return;
  speak(text);
}

export function label(scene: Phaser.Scene, x: number, y: number, text: string, size = 32) {
  return scene.add
    .text(x, y, text, { fontFamily: FONT, fontSize: `${size}px`, color: INK, fontStyle: 'bold', resolution: RES, padding: { y: 4 } })
    .setOrigin(0.5);
}

/** Zaokrąglona plakietka. */
export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, fill = 0xffffff) {
  return scene.add
    .graphics()
    .fillStyle(fill, 1)
    .fillRoundedRect(x - w / 2, y - h / 2, w, h, 24)
    .lineStyle(5, 0x4a3350, 1)
    .strokeRoundedRect(x - w / 2, y - h / 2, w, h, 24);
}

/** Dymek, który sam znika. */
export function toast(scene: Phaser.Scene, text: string) {
  const bg = panel(scene, 0, 0, Math.max(360, text.length * 20 + 60), 80);
  const box = scene.add.container(640, 660, [bg, label(scene, 0, 0, text)]).setDepth(100);
  scene.tweens.add({ targets: box, alpha: 0, delay: 1800, duration: 400, onComplete: () => box.destroy() });
  say(text);
}

/** Duży przycisk z ikoną i/lub napisem. */
export function button(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  onTap: () => void,
  fill = 0xffffff,
) {
  const bg = panel(scene, 0, 0, w, h, fill);
  const box = scene.add.container(x, y, [bg]);
  box
    .setSize(w, h)
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', () => {
      play('tap');
      // przycisk "sprężynuje" pod palcem
      scene.tweens.add({ targets: box, scale: { from: 0.9, to: 1 }, duration: 180, ease: 'Back.out' });
      onTap();
    });
  return box;
}

/** Przycisk zamknięcia w prawym górnym rogu: wraca do miasta. */
export function closeButton(scene: Phaser.Scene) {
  button(scene, 1225, 48, 80, 72, () => scene.scene.start('city')).add(label(scene, 0, 0, '✕', 44));
}

/** Pomija zadanie w trakcie gry: bez nagrody i bez straty energii. */
export function skipButton(scene: Phaser.Scene) {
  button(scene, 1075, 48, 190, 72, () => scene.scene.start('city', { skip: true })).add(
    label(scene, 0, 0, '⏭️ Inne', 32).setPadding(6),
  );
}

export function hud(scene: Phaser.Scene, overlay = false) {
  hires(scene, overlay);
  panel(scene, 180, 50, 330, 80);
  scene.add.image(44, 32, 'bolt').setDisplaySize(34, 34);
  scene.add.image(44, 68, 'cupcake').setDisplaySize(34, 34);
  const bars = scene.add.graphics();
  panel(scene, 455, 50, 180, 80);
  scene.add.image(405, 50, 'coin').setDisplaySize(52, 52);
  const coins = label(scene, 490, 50, '', 36);

  const bar = (y: number, value: number, color: number) => {
    bars.fillStyle(0xeadfea).fillRoundedRect(70, y - 13, 252, 26, 13);
    if (value > 0) bars.fillStyle(value > 30 ? color : 0xff9f43).fillRoundedRect(70, y - 13, Math.max(26, 2.52 * value), 26, 13);
  };
  const refresh = () => {
    bars.clear();
    bar(32, session.save.energy, 0x6fd66f);
    bar(68, session.save.food, 0xff8fc0);
    coins.setText(String(session.save.coins));
  };
  refresh();
  scene.events.on('resume', refresh);
  scene.events.once('shutdown', () => scene.events.off('resume', refresh));
  return refresh;
}
