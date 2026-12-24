import Phaser from 'phaser';
import { session } from './state';

export const FONT = 'ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif';
export const INK = '#4a3350';

/** Czyta polecenie na głos (tylko dla łatwiejszego poziomu). */
export function say(text: string) {
  if (!session.player.difficulty.readAloud || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'pl-PL';
  u.rate = 0.95;
  speechSynthesis.speak(u);
}

export function label(scene: Phaser.Scene, x: number, y: number, text: string, size = 32) {
  return scene.add
    .text(x, y, text, { fontFamily: FONT, fontSize: `${size}px`, color: INK, fontStyle: 'bold' })
    .setOrigin(0.5);
}

/** Zaokrąglona biała plakietka. */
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
export function button(scene: Phaser.Scene, x: number, y: number, w: number, h: number, onTap: () => void) {
  const bg = panel(scene, 0, 0, w, h);
  const box = scene.add.container(x, y, [bg]);
  box.setSize(w, h).setInteractive({ useHandCursor: true }).on('pointerdown', onTap);
  return box;
}

export function hud(scene: Phaser.Scene) {
  panel(scene, 210, 48, 390, 72);
  scene.add.image(52, 48, 'bolt').setDisplaySize(52, 52);
  const bar = scene.add.graphics();
  panel(scene, 530, 48, 190, 72);
  scene.add.image(475, 48, 'coin').setDisplaySize(52, 52);
  const coins = label(scene, 560, 48, '', 36);

  const refresh = () => {
    const e = session.save.energy;
    bar.clear();
    bar.fillStyle(0xeadfea).fillRoundedRect(90, 30, 290, 36, 18);
    if (e > 0) bar.fillStyle(e > 30 ? 0x6fd66f : 0xff9f43).fillRoundedRect(90, 30, Math.max(36, 2.9 * e), 36, 18);
    coins.setText(String(session.save.coins));
  };
  refresh();
  return refresh;
}
