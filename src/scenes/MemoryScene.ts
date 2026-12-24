import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { finishTask } from '../reward';
import { play } from '../sound';
import { session } from '../state';
import { closeButton, hud } from '../ui';

interface Card {
  face: string;
  box: Phaser.GameObjects.Container;
  back: Phaser.GameObjects.Image;
  picture: Phaser.GameObjects.Image;
  open: boolean;
}

export class MemoryScene extends Phaser.Scene {
  private picked: Card[] = [];
  private locked = false;
  private found = 0;
  private refreshHud = () => {};

  constructor() {
    super('memory');
  }

  create() {
    const { pairs, previewMs } = session.player.difficulty;
    this.picked = [];
    this.found = 0;
    this.locked = false;
    this.cameras.main.setBackgroundColor('#cfefff');
    this.refreshHud = hud(this);
    closeButton(this);

    const keys = Phaser.Utils.Array.Shuffle(SQUISHY_LIST.map((q) => q.id)).slice(0, pairs);
    const faces = Phaser.Utils.Array.Shuffle([...keys, ...keys]);
    const cols = Math.ceil(faces.length / (faces.length > 4 ? 3 : 2));
    const rows = Math.ceil(faces.length / cols);
    const big = faces.length <= 4;
    const [w, h, gap] = big ? [220, 264, 40] : [150, 180, 24];

    const cards: Card[] = faces.map((face, i) => {
      const x = 640 + ((i % cols) - (cols - 1) / 2) * (w + gap);
      const y = 405 + (Math.floor(i / cols) - (rows - 1) / 2) * (h + gap);
      const front = this.add.image(0, 0, 'cardFront').setDisplaySize(w, h);
      const picture = this.add.image(0, 0, face).setDisplaySize(w * 0.85, w * 0.85);
      const back = this.add.image(0, 0, 'cardBack').setDisplaySize(w, h);
      const box = this.add.container(x, y, [front, picture, back]).setSize(w, h);
      const card: Card = { face, box, back, picture, open: false };
      box.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.pick(card));
      return card;
    });

    if (previewMs) {
      this.locked = true;
      cards.forEach((c) => c.back.setVisible(false));
      this.time.delayedCall(previewMs, () => {
        cards.forEach((c) => this.flip(c, false));
        this.locked = false;
      });
    }
  }

  private flip(card: Card, open: boolean) {
    card.open = open;
    this.tweens.add({
      targets: card.box,
      scaleX: 0,
      duration: 110,
      yoyo: true,
      onYoyo: () => card.back.setVisible(!open),
    });
  }

  private pick(card: Card) {
    if (this.locked || card.open) return;
    play('tap');
    this.flip(card, true);
    this.picked.push(card);
    if (this.picked.length < 2) return;

    const [a, b] = this.picked;
    this.picked = [];
    this.locked = true;

    if (a.face !== b.face) {
      this.time.delayedCall(session.player.difficulty.mismatchMs, () => {
        this.flip(a, false);
        this.flip(b, false);
        this.locked = false;
      });
      return;
    }

    this.time.delayedCall(350, () => {
      this.tweens.add({ targets: [a.box, b.box], scale: 1.12, duration: 160, yoyo: true });
      play('good');
      this.locked = false;
      if (++this.found === session.player.difficulty.pairs) {
        this.locked = true;
        finishTask(this, this.refreshHud);
      }
    });
  }
}
