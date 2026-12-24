// Atak squishy: co 10 minut grania squishy przerywają grę i chcą się przytulać.
import Phaser from 'phaser';

export const ATTACK_EVERY_MS = 10 * 60 * 1000;
const KEY = 'squishy-masters:attack'; // ile już gramy od ostatniego ataku

export function installAttack(game: Phaser.Game) {
  let played = 0;
  try {
    played = Number(localStorage.getItem(KEY)) || 0;
  } catch {
    // brak zapisu: liczymy od zera
  }
  let saved = played;

  const save = () => {
    saved = played;
    try {
      localStorage.setItem(KEY, String(Math.round(played)));
    } catch {
      // brak zapisu: trudno, liczymy tylko do zamknięcia gry
    }
  };

  game.events.on(Phaser.Core.Events.STEP, (_time: number, delta: number) => {
    const active = game.scene.getScenes(true).map((s) => s.sys.settings.key);
    // nie liczymy na ekranie wyboru ani w czasie ataku
    if (!active.length || active.some((k) => k === 'boot' || k === 'select' || k === 'attack' || k === 'pack')) return;
    played += Math.min(delta, 100); // po powrocie z tła nie nadrabiamy
    if (played - saved > 5000) save();
    if (played < ATTACK_EVERY_MS) return;

    played = 0;
    save();
    active.forEach((k) => game.scene.pause(k));
    game.scene.run('attack', { resume: active });
    game.scene.bringToTop('attack');
  });
}
