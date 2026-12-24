import Phaser from 'phaser';
import { EXTRAS } from '../art/extras';
import { SQUISHY_LIST } from '../art/squishy';
import { WORLD } from '../art/world';
import { addSvg } from '../texture';

/** Zamienia rysunki SVG na tekstury. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  async create() {
    const art: Record<string, string> = { ...WORLD, ...EXTRAS };
    for (const q of SQUISHY_LIST) {
      art[q.id] = q.svg;
      art[`${q.id}-w`] = q.wink;
    }
    await Promise.all(Object.entries(art).map(([key, svg]) => addSvg(this.textures, key, svg)));
    this.scene.start('select');
  }
}
