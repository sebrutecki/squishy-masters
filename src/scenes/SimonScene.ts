import Phaser from 'phaser';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { button, label } from '../ui';

const PADS = [
  { toy: 'sq-berry', color: 0xffc2cc, x: 480, y: 290 },
  { toy: 'sq-blob', color: 0xc2e8ff, x: 800, y: 290 },
  { toy: 'sq-frog', color: 0xcdf5bd, x: 480, y: 550 },
  { toy: 'sq-star', color: 0xfff0a8, x: 800, y: 550 },
];
const NOTES = ['note0', 'note1', 'note2', 'note3'] as const;

/** Powtórz melodię: squishy grają po kolei, a potem trzeba dotknąć tak samo. */
export class SimonScene extends MiniGame {
  private pads: Phaser.GameObjects.Container[] = [];
  private tune: number[] = [];
  private step = 0;
  private listening = false;
  private hint!: Phaser.GameObjects.Text;

  constructor() {
    super('simon');
  }

  create() {
    const { simonStart, simonGoal } = session.player.difficulty;
    this.frame('🎵', simonGoal - simonStart + 1, 0xffd6f5, 0xc9a6f0);
    this.pads = PADS.map((pad, i) => {
      const box = button(this, pad.x, pad.y, 290, 230, () => this.tap(i), pad.color);
      box.add(this.add.image(0, 0, pad.toy).setDisplaySize(170, 170));
      return box;
    });
    this.hint = label(this, 640, 135, '', 40);
    this.tune = Array.from({ length: simonStart }, () => Phaser.Math.Between(0, 3));
    this.listening = false;
    this.time.delayedCall(900, () => this.playTune());
  }

  private light(i: number) {
    play(NOTES[i]);
    const toy = this.pads[i].list[1] as Phaser.GameObjects.Image;
    this.tweens.add({ targets: this.pads[i], scale: { from: 1, to: 1.14 }, duration: 170, yoyo: true });
    this.tweens.add({ targets: toy, angle: { from: -12, to: 12 }, duration: 85, yoyo: true, onComplete: () => toy.setAngle(0) });
  }

  private playTune() {
    const { simonStepMs } = session.player.difficulty;
    this.listening = false;
    this.step = 0;
    this.hint.setText('👂 Słuchaj…');
    this.tune.forEach((pad, i) => this.time.delayedCall(i * simonStepMs, () => this.light(pad)));
    this.time.delayedCall(this.tune.length * simonStepMs, () => {
      this.listening = true;
      this.hint.setText('👆 Twoja kolej!');
    });
  }

  private tap(i: number) {
    if (!this.listening || this.finished) return;
    this.light(i);
    if (i !== this.tune[this.step]) {
      // pomyłka: ta sama melodia jeszcze raz
      this.listening = false;
      this.hint.setText('Spróbujmy jeszcze raz');
      play('bump');
      this.time.delayedCall(1100, () => this.playTune());
      return;
    }
    if (++this.step < this.tune.length) return;
    this.listening = false;
    this.score();
    this.tune.push(Phaser.Math.Between(0, 3));
    if (!this.finished) this.time.delayedCall(900, () => this.playTune());
  }
}
