import Phaser from 'phaser';
import { EXTRAS } from '../art/extras';
import { SQUISHY_LIST } from '../art/squishy';
import { VEHICLES } from '../art/vehicles';
import { WORLD } from '../art/world';
import { addSvg } from '../texture';

/** Zamienia rysunki SVG na tekstury. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  async create() {
    const art: Record<string, string> = { ...WORLD, ...EXTRAS };
    for (const v of VEHICLES) if (v.svg) art[v.id] = v.svg;
    for (const q of SQUISHY_LIST) {
      art[q.id] = q.svg;
      art[`${q.id}-w`] = q.wink;
    }
    await Promise.all(Object.entries(art).map(([key, svg]) => addSvg(this.textures, key, svg)));
    this.scene.start('select');
  }
}
