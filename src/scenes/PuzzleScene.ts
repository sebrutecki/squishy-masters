import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { emoji, s, svg } from '../art/svg';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { addSvg } from '../texture';
import { label } from '../ui';

const W = 560;
const H = 420;
const LEFT = 70;
const TOP = 195;

/** Obrazek do ułożenia: squishy na łące, z różnymi szczegółami w rogach, żeby kawałki dało się rozpoznać. */
function picture(n: number) {
  const q = SQUISHY_LIST[n];
  const toy = q.svg.replace(/width="\d+" height="\d+"/, 'x="100" y="62" width="200" height="200"');
  const sky = ['#9fd8ff', '#ffc9dd', '#d5c2ff', '#ffe0a8'][n % 4];
  return svg(
    400,
    300,
    `<rect width="400" height="300" fill="${sky}"/>
     <path d="M0 210 Q100 165 200 215 T400 200 V300 H0 Z" fill="#8fd06a" ${s}/>
     <circle cx="52" cy="52" r="30" fill="#ffd34d" ${s}/>
     <g fill="#fff" ${s}><ellipse cx="320" cy="56" rx="52" ry="24"/></g>
     ${emoji('🌈', 200, 34, 54)}${emoji('🎈', 46, 140, 60)}${emoji('🦋', 356, 140, 52)}
     ${emoji('🌷', 40, 262, 52)}${emoji('🍄', 130, 272, 44)}${emoji('🐞', 270, 278, 36)}${emoji('🌻', 356, 254, 58)}
     ${toy}`,
    2,
  );
}

/** Puzzle: przeciągnij kawałki na planszę. */
export class PuzzleScene extends MiniGame {
  private pieces: Phaser.GameObjects.GameObject[] = [];
  private placed = 0;
  private turn = 0;

  constructor() {
    super('puzzle');
  }

  create() {
    const { puzzleCols, puzzleRows, puzzleRounds } = session.player.difficulty;
    this.frame('🧩', puzzleCols * puzzleRows * puzzleRounds, 0xffe9d0, 0xffc9a8);
    label(this, 640, 140, 'Przeciągnij kawałki na miejsce', 34);
    this.pieces = [];
    this.turn = Phaser.Math.Between(0, SQUISHY_LIST.length - 1);
    void this.round();
  }

  private async round() {
    const { puzzleCols: cols, puzzleRows: rows, easy } = session.player.difficulty;
    this.pieces.forEach((p) => p.destroy());
    this.placed = 0;
    const n = (this.turn = (this.turn + 7) % SQUISHY_LIST.length);
    const key = `puzzle-${n}`;
    await addSvg(this.textures, key, picture(n));
    if (!this.scene.isActive()) return;

    const texture = this.textures.get(key);
    const source = texture.getSourceImage();
    const fw = source.width / cols;
    const fh = source.height / rows;
    const w = W / cols;
    const h = H / rows;

    const board = this.add.graphics().fillStyle(0xffffff, 0.9).fillRoundedRect(LEFT - 12, TOP - 12, W + 24, H + 24, 20);
    board.lineStyle(3, 0xc9a6f0);
    for (let i = 0; i < cols * rows; i++) board.strokeRect(LEFT + (i % cols) * w, TOP + Math.floor(i / cols) * h, w, h);
    const ghost = this.add.image(LEFT + W / 2, TOP + H / 2, key, '__BASE').setDisplaySize(W, H).setAlpha(easy ? 0.32 : 0.12);
    // wzór w rogu po prawej
    const sample = this.add.image(1110, 190, key, '__BASE').setDisplaySize(160, 120);
    this.pieces = [board, ghost, sample];

    const spots = Phaser.Utils.Array.Shuffle(Array.from({ length: cols * rows }, (_, i) => i));
    const trayCols = easy ? 2 : 3;
    const trayRows = Math.ceil((cols * rows) / trayCols);
    spots.forEach((i, at) => {
      const name = `${cols}x${rows}-${i}`;
      if (!texture.has(name)) texture.add(name, 0, (i % cols) * fw, Math.floor(i / cols) * fh, fw, fh);
      const home = {
        x: 690 + ((at % trayCols) + 0.5) * (540 / trayCols),
        y: 265 + (Math.floor(at / trayCols) + 0.5) * (420 / trayRows),
      };
      const small = Math.min(1, (540 / trayCols - 12) / w, (420 / trayRows - 8) / h);
      const image = this.add.image(0, 0, key, name).setDisplaySize(w, h);
      const edge = this.add.rectangle(0, 0, w, h).setStrokeStyle(4, 0x4a3350);
      const piece = this.add.container(home.x, home.y, [image, edge]).setSize(w, h).setScale(small).setDepth(10);
      piece.setInteractive({ draggable: true, useHandCursor: true });
      piece.on('dragstart', () => {
        piece.setDepth(50).setScale(1);
        play('pop', 1.4);
      });
      piece.on('drag', (_p: Phaser.Input.Pointer, x: number, y: number) => piece.setPosition(x, y));
      piece.on('dragend', () => {
        const x = LEFT + ((i % cols) + 0.5) * w;
        const y = TOP + (Math.floor(i / cols) + 0.5) * h;
        if (this.finished || Phaser.Math.Distance.Between(piece.x, piece.y, x, y) > Math.min(w, h) * 0.55) {
          this.tweens.add({ targets: piece, x: home.x, y: home.y, scale: small, duration: 220, ease: 'Back.out' });
          return;
        }
        piece.disableInteractive().setPosition(x, y).setDepth(5);
        edge.setStrokeStyle(2, 0xffffff);
        play('good');
        this.score();
        if (++this.placed === cols * rows && !this.finished) this.time.delayedCall(1400, () => void this.round());
      });
      this.pieces.push(piece);
    });
  }
}
