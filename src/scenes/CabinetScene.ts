import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { backdrop, popIn } from '../fx';
import { hires } from '../res';
import { play } from '../sound';
import { session } from '../state';
import { button, label, panel } from '../ui';

const PER_PAGE = 30;

/** Cała kolekcja squishy, po 30 na stronie. */
export class CabinetScene extends Phaser.Scene {
  private page = 0;

  constructor() {
    super('cabinet');
  }

  init(data: { id?: string; page?: number }) {
    // po zabawie wracamy na stronę z tą zabawką
    const index = SQUISHY_LIST.findIndex((q) => q.id === data.id);
    this.page = data.page ?? Math.max(0, Math.floor(index / PER_PAGE));
  }

  create() {
    hires(this);
    backdrop(this, 0xc98b5a, 0xffe0bd);
    const have = SQUISHY_LIST.filter((q) => session.save.squishies.includes(q.id)).length;
    panel(this, 640, 55, 620, 80);
    label(this, 640, 55, `Moje Squishy ${have}/${SQUISHY_LIST.length}`, 44);
    button(this, 1210, 55, 90, 80, () => this.scene.start('home')).add(label(this, 0, 0, '✕', 44));

    const pages = Math.ceil(SQUISHY_LIST.length / PER_PAGE);
    [-1, 1].forEach((dir) =>
      button(this, 640 + dir * 405, 55, 130, 80, () => this.scene.restart({ page: (this.page + dir + pages) % pages })).add(
        label(this, 0, 0, dir < 0 ? '◀' : '▶', 44),
      ),
    );
    label(this, 120, 55, `${this.page + 1}/${pages}`, 36);

    const icons: Phaser.GameObjects.Image[] = [];
    SQUISHY_LIST.slice(this.page * PER_PAGE, (this.page + 1) * PER_PAGE).forEach((q, i) => {
      const x = 140 + (i % 6) * 200;
      const y = 160 + Math.floor(i / 6) * 122;
      const owned = session.save.squishies.includes(q.id);
      panel(this, x, y, 180, 112, owned ? 0xfffdf5 : 0xe8c9a6);
      const toy = this.add.image(x, y - 10, q.id).setDisplaySize(84, 84);
      if (!owned) icons.push(toy);
      label(this, x, y + 42, owned ? q.name : q.price === 'task' ? '★ za zadania' : 'w sklepie', 17);
      if (!owned) return void toy.setTint(0x6a5a80).setAlpha(0.28);

      // dotknięcie otwiera zabawę
      this.add
        .zone(x, y, 180, 112)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
          play('squeak');
          this.scene.start('squish', { id: q.id });
        });
      this.tweens.add({
        targets: toy,
        scaleY: toy.scaleY * 0.9,
        scaleX: toy.scaleX * 1.08,
        duration: 700,
        delay: i * 90,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    });
    popIn(this, icons, 18);
  }
}
