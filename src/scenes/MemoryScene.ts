import Phaser from 'phaser';
import { SQUISHIES } from '../art/squishy';
import { session } from '../state';
import { button, hud, label, panel, say } from '../ui';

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
    button(this, 1225, 48, 80, 72, () => this.scene.start('city')).add(label(this, 0, 0, '✕', 44));

    const keys = Phaser.Utils.Array.Shuffle(Object.keys(SQUISHIES)).slice(0, pairs);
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
      this.locked = false;
      if (++this.found === session.player.difficulty.pairs) this.win(a.face);
    });
  }

  private win(face: string) {
    this.locked = true;
    const { reward, energyCost } = session.player.difficulty;
    session.save.coins += reward;
    session.save.energy = Math.max(0, session.save.energy - energyCost);
    session.save.task = null;
    session.persist();
    this.refreshHud();

    this.time.delayedCall(600, () => {
      this.add.rectangle(640, 360, 1280, 720, 0x4a3350, 0.55).setInteractive();
      panel(this, 640, 370, 560, 480);
      label(this, 640, 185, 'Brawo!', 72);
      const sq = this.add.image(640, 340, face).setDisplaySize(200, 200);
      this.tweens.add({ targets: sq, y: 315, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.add.image(590, 470, 'coin').setDisplaySize(70, 70);
      label(this, 680, 470, `+${reward}`, 56);
      button(this, 640, 555, 220, 80, () => this.scene.start('city')).add(label(this, 0, 0, '✔ Dalej', 40));
      say('Brawo! Świetna robota!');
    });
  }
}
