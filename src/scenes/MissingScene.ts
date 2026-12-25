import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { button, label, say } from '../ui';

/** Co zniknęło: zapamiętaj półkę i wskaż brakującą zabawkę. */
export class MissingScene extends MiniGame {
  private board!: Phaser.GameObjects.Container;
  private locked = false;

  constructor() {
    super('missing');
  }

  create() {
    this.frame('🕵️', session.player.difficulty.missingRounds, 0xfff6d5, 0xe8cf8a);
    this.board = this.add.container(0, 0);
    this.round();
  }

  private row(ids: (string | undefined)[], y: number) {
    const step = Math.min(220, 1180 / ids.length);
    return ids.map((id, i) => {
      const x = 640 + (i - (ids.length - 1) / 2) * step;
      const thing = id
        ? this.add.image(x, y, id).setDisplaySize(step * 0.8, step * 0.8)
        : label(this, x, y, '❓', 90).setPadding(10);
      this.board.add(thing);
      return thing;
    });
  }

  private round() {
    const { missingItems, missingChoices, missingLookMs, missingMix } = session.player.difficulty;
    this.board.removeAll(true);
    this.locked = true;
    const all = Phaser.Utils.Array.Shuffle(SQUISHY_LIST.map((q) => q.id));
    const shown = all.slice(0, missingItems);
    const gone = Phaser.Utils.Array.GetRandom(shown);
    this.board.add(label(this, 640, 150, 'Zapamiętaj zabawki!', 40));
    this.row(shown, 300);
    say('Zapamiętaj zabawki!');

    this.time.delayedCall(missingLookMs, () => {
      this.board.removeAll(true);
      this.board.add(label(this, 640, 150, 'Co zniknęło?', 40));
      say('Co zniknęło?');
      const rest = shown.map((id) => (id === gone ? undefined : id));
      this.row(missingMix ? Phaser.Utils.Array.Shuffle(rest) : rest, 300);
      this.locked = false;
      const answers = Phaser.Utils.Array.Shuffle([gone, ...all.slice(missingItems, missingItems + missingChoices - 1)]);
      answers.forEach((id, i) => {
        const x = 640 + (i - (answers.length - 1) / 2) * 220;
        const choice = button(this, x, 570, 190, 180, () => {
          if (this.locked || this.finished) return;
          this.locked = true;
          if (id !== gone) {
            // po pomyłce nowa półka, żeby nie dało się zgadywać po kolei
            play('bump');
            this.wobble(choice);
            return void this.time.delayedCall(900, () => this.round());
          }
          play('good');
          this.score();
          if (!this.finished) this.time.delayedCall(900, () => this.round());
        });
        choice.add(this.add.image(0, 0, id).setDisplaySize(140, 140));
        this.board.add(choice);
      });
    });
  }
}
