import Phaser from 'phaser';
import { tapFx } from './fx';

/** Mnożnik ostrości: rysujemy w większej rozdzielczości, a układ dalej liczymy w 1280x720. */
export const RES = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));

/**
 * Zapas rysunku poza układem 1280x720: ekran o innych proporcjach pokazuje więcej
 * zamiast pasów, więc tła i przyciemnienia muszą sięgać dalej.
 */
export const BLEED = 700;
export const FULL_W = 1280 + BLEED * 2;
export const FULL_H = 720 + BLEED * 2;

export function hires(scene: Phaser.Scene, overlay = false) {
  scene.cameras.main.setZoom(RES).centerOn(640, 360);
  // po zmianie rozmiaru okna układ zostaje na środku (kamera miasta sama jedzie za autem)
  if (scene.sys.settings.key !== 'city') {
    const centre = () => scene.cameras.main.centerOn(640, 360);
    scene.scale.on('resize', centre);
    scene.events.once('shutdown', () => scene.scale.off('resize', centre));
  }
  // nakładka (przyciski nad miastem) nie błyska i nie dubluje efektów dotyku
  if (overlay) return;
  scene.cameras.main.fadeIn(260, 255, 255, 255);
  tapFx(scene);
}
