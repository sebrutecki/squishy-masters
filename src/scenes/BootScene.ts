import Phaser from 'phaser';
import { avatarSvg } from '../art/avatar';
import { SQUISHIES } from '../art/squishy';
import { WORLD } from '../art/world';
import { PLAYERS } from '../config';

/** Zamienia wszystkie rysunki SVG na tekstury. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  async create() {
    const art: Record<string, string> = { ...WORLD, ...SQUISHIES };
    for (const [id, p] of Object.entries(PLAYERS)) {
      art[`avatar-${id}`] = avatarSvg(p.look);
      art[`head-${id}`] = avatarSvg(p.look, 'head');
    }
    await Promise.all(
      Object.entries(art).map(async ([key, svg]) => {
        const img = new Image();
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        await img.decode();
        this.textures.addImage(key, img);
      }),
    );
    this.scene.start('select');
  }
}
