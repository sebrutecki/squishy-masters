import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { backdrop, burst, confetti, popIn, sunburst } from '../fx';
import { LOVE, needsNow, STAGES, WANTS_BELOW } from '../pet';
import { hires } from '../res';
import { play } from '../sound';
import { session } from '../state';
import { addSvg } from '../texture';
import { button, label, panel, say } from '../ui';

const ART = 560; // rozmiar rysunku
const PAD = 130; // zapas wokół na rozciąganie
const SIZE = ART + PAD * 2;
const N = 10; // gęstość siatki
const SHOWN = 700; // rozmiar pola zabawy na ekranie
const STROKE = 25; // tyle przejechanych punktów rysunku to 1% miłości
const CX = 640;
const CY = 360;
const HATS = ['', '👑', '🎩', '🎀', '🕶️', '🌸', '🧢'];
const FOOD = ['🍓', '🍪', '🍰', '🍎', '🍭', '🍕'];
const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

interface Vertex {
  x: number;
  y: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
}
interface Grab {
  x: number; // punkt chwytu na płótnie
  y: number;
  dx: number; // jak daleko pociągnięto
  dy: number;
  held: number; // ms
  travel: number; // ile palec przejechał (merdanie)
  px: number;
  py: number;
  last: number; // rozciągnięcie przy ostatnim dźwięku
}

/** Zabawa squishy: ściskanie, ciągnięcie i merdanie, także kilkoma palcami. */
export class SquishScene extends Phaser.Scene {
  private id = '';
  private verts: Vertex[] = [];
  private grabs = new Map<number, Grab>();
  private toy?: Phaser.GameObjects.Mesh2D; // siatka rysowana przez kartę graficzną
  private source?: string; // tekstura, którą teraz widać
  private skins: string[] = []; // zwykły i mrugający, z przebraniem
  private hat = 0;
  private faceY = 66;
  private pose = { x: 0, y: 0, angle: 0, sx: 1, sy: 1 };
  private busy = false; // trwa zabawa z przycisku
  private lastTap = 0;
  private faces: HTMLImageElement[] = [];
  private moving = true;
  private petFrom?: number; // mizianie pupila: etap, z którym przyszedł
  private love = 0;
  private counted = false; // czy pełny pasek da pupilowi punkt wzrostu
  private loveBar?: Phaser.GameObjects.Graphics;

  constructor() {
    super('squish');
  }

  init(data: { id: string; petFrom?: number }) {
    this.id = data.id;
    this.petFrom = data.petFrom;
  }

  create() {
    hires(this);
    this.grabs.clear();
    this.source = undefined;
    this.toy = undefined;
    this.moving = true;
    this.skins = [];
    this.hat = 0;
    this.busy = false;
    this.lastTap = 0;
    this.pose = { x: 0, y: 0, angle: 0, sx: 1, sy: 1 };
    const q = SQUISHY_LIST.find((s) => s.id === this.id) ?? SQUISHY_LIST[0];
    this.faceY = q.faceY;
    // po przerwie (atak squishy) palec już nie trzyma
    const letGo = () => this.grabs.clear();
    this.events.on('resume', letGo);
    this.events.once('shutdown', () => this.events.off('resume', letGo));

    backdrop(this, 0xffd9ec);
    sunburst(this, CX, CY, 520, 0xffffff, 0.4);
    const pet = this.petFrom === undefined ? undefined : session.save.pet;
    panel(this, 640, 60, 560, 84);
    label(this, 640, 60, q.name, 48);
    button(this, 1210, 60, 90, 84, () =>
      pet ? this.scene.start('pet', { from: this.petFrom }) : this.scene.start('cabinet', { id: this.id }),
    ).add(label(this, 0, 0, '✕', 44));
    this.loveBar = undefined;
    const actions: [string, string, () => void][] = [
      ['🍓', 'Nakarm', () => this.feed()],
      ['🛁', 'Kąpiel', () => this.bath()],
      ['🎩', 'Przebierz', () => this.dressUp()],
      ['🤸', 'Skacz', () => this.jump()],
      ['🎵', 'Taniec', () => this.dance()],
    ];
    const buttons = (pet ? [] : actions).map(([icon, name, run], i) => {
      const box = button(this, 340 + i * 150, 660, 136, 104, run, 0xfff7fb).setDepth(20);
      box.add([label(this, 0, -16, icon, 48), label(this, 0, 30, name, 22)]);
      return box;
    });
    popIn(this, buttons, 60);

    const heart = () => (session.save.favorite === this.id ? '❤️ Ulubiony' : '🤍 Ulubiony');
    if (pet) {
      this.love = needsNow(pet)[LOVE];
      this.counted = this.love < WANTS_BELOW;
      panel(this, 640, 660, 620, 80);
      label(this, 370, 660, '❤️', 44).setPadding(8);
      this.loveBar = this.add.graphics();
      this.addLove(0);
      this.events.once('shutdown', () => this.saveLove());
    }

    const fav = button(this, 140, 60, 230, 84, () => {
      session.save.favorite = session.save.favorite === this.id ? undefined : this.id;
      session.persist();
      favText.setText(heart());
      if (!session.save.favorite) return;
      play('sparkle');
      burst(this, CX, CY, 24, 320, ['p-heart']);
      say('Będzie jeździć z tobą!');
    });
    const favText = label(this, 0, 0, heart(), 30);
    fav.add(favText);
    fav.setVisible(!pet);

    const owned = SQUISHY_LIST.filter((s) => session.save.squishies.includes(s.id)).map((s) => s.id);
    if (!pet && owned.length > 1) {
      [-1, 1].forEach((dir) =>
        button(this, 640 + dir * 510, 390, 130, 150, () => {
          const next = owned[(owned.indexOf(this.id) + dir + owned.length) % owned.length];
          this.scene.restart({ id: next });
        }).add(label(this, 0, 0, dir < 0 ? '◀' : '▶', 60)),
      );
    }

    this.verts = [];
    for (let j = 0; j <= N; j++) {
      for (let i = 0; i <= N; i++) this.verts.push({ x: (i * ART) / N, y: (j * ART) / N, ox: 0, oy: 0, vx: 0, vy: 0 });
    }

    void this.loadFaces(q.svg, q.wink);

    this.input.addPointer(3);
    this.input.on('pointerdown', this.grab, this);
    this.input.on('pointermove', this.drag, this);
    this.input.on('pointerup', this.release, this);
    this.input.on('pointerupoutside', this.release, this);
    if (pet) say('Pomiziaj mnie!');
    else say(`Squishy ${q.name}! Ściśnij mnie!`);
  }

  private async loadFaces(...svgs: string[]) {
    const id = this.id;
    this.faces = [];
    for (const [i, svg] of svgs.entries()) {
      const key = `${id}-big${i}`;
      if (!this.textures.exists(key)) {
        await addSvg(this.textures, key, svg.replace(/width="\d+" height="\d+"/, `width="${ART}" height="${ART}"`));
      }
      this.faces[i] = this.textures.get(key).getSourceImage() as HTMLImageElement;
    }
    // w czasie ataku ekran jest wstrzymany, ale wciąż otwarty
    if (id !== this.id || this.sys.settings.status > Phaser.Scenes.PAUSED) return;
    this.paintSkins();
  }

  /** Rysunek squishy razem z tym, w co jest przebrany. Zgniata się razem z nim. */
  private paintSkins() {
    const hat = this.petFrom === undefined ? HATS[this.hat] : STAGES[this.petFrom].hat;
    const winking = this.source === this.skins[1] && !!this.source;
    this.skins = this.faces.map((face, n) => {
      const c = document.createElement('canvas');
      c.width = c.height = ART;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(face, 0, 0, ART, ART);
      const key = `skin-${n}-${this.id}-${this.hat}`;
      const keep = () => {
        if (!this.textures.exists(key)) this.textures.addCanvas(key, c);
        return key;
      };
      if (!hat) return keep();
      const glasses = hat === '🕶️';
      const size = glasses ? 250 : 170;
      const y = glasses ? (this.faceY * ART) / 120 : Math.max(88, this.topOf(ctx) + 12);
      ctx.font = `${size}px ${EMOJI}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hat, ART / 2, y);
      return keep();
    });
    this.source = this.skins[winking ? 1 : 0];
    if (!this.toy) this.toy = this.mesh(this.source);
    this.moving = true;
  }

  /** Siatka N×N trójkątów; każdy wierzchołek pamięta swoje miejsce na rysunku. */
  private mesh(key: string) {
    const points: number[] = [];
    const triangles: number[] = [];
    for (const v of this.verts) points.push(v.x - ART / 2, v.y - ART / 2, v.x / ART, v.y / ART);
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i;
        const c = a + N + 1;
        triangles.push(a, a + 1, c, 0, c + 1, c, a + 1, 0);
      }
    }
    return this.add.mesh2d(CX, CY, key, points, triangles, true);
  }

  /** Pierwszy wiersz rysunku przy środku: czubek głowy. */
  private topOf(ctx: CanvasRenderingContext2D) {
    const { data } = ctx.getImageData(ART / 2 - 40, 0, 80, ART / 2);
    for (let i = 3; i < data.length; i += 4) if (data[i] > 40) return Math.floor(i / 4 / 80);
    return 60;
  }

  private toCanvas(p: Phaser.Input.Pointer) {
    const at = this.cameras.main.getWorldPoint(p.x, p.y);
    const k = SIZE / SHOWN;
    return { x: (at.x - (CX - SHOWN / 2)) * k - PAD, y: (at.y - (CY - SHOWN / 2)) * k - PAD };
  }

  private grab(p: Phaser.Input.Pointer) {
    if (this.busy) return;
    const { x, y } = this.toCanvas(p);
    if (Phaser.Math.Distance.Between(x, y, ART / 2, ART / 2) > ART * 0.52) return;
    this.grabs.set(p.id, { x, y, dx: 0, dy: 0, held: 0, last: 0, travel: 0, px: x, py: y });
    this.source = this.skins[1] ?? this.source; // mruga, gdy go dotykasz
    play(Math.random() > 0.5 ? 'squish' : 'squeak', 0.85 + Math.random() * 0.4);
    burst(this, this.cameras.main.getWorldPoint(p.x, p.y).x, this.cameras.main.getWorldPoint(p.x, p.y).y, 6, 80, ['p-heart']);
  }

  private drag(p: Phaser.Input.Pointer) {
    const g = this.grabs.get(p.id);
    if (!g) return;
    const { x, y } = this.toCanvas(p);
    const before = g.travel;
    g.travel += Math.hypot(x - g.px, y - g.py);
    g.px = x;
    g.py = y;
    this.addLove((g.travel - before) / STROKE);
    // serduszka przy głaskaniu
    if (Math.floor(g.travel / 260) > Math.floor(before / 260)) {
      const at = this.cameras.main.getWorldPoint(p.x, p.y);
      burst(this, at.x, at.y, 3, 70, ['p-heart']);
    }
    let dx = x - g.x;
    let dy = y - g.y;
    const len = Math.hypot(dx, dy);
    if (len > 230) {
      dx *= 230 / len;
      dy *= 230 / len;
    }
    g.dx = dx;
    g.dy = dy;
    const stretch = Math.hypot(dx, dy);
    if (Math.abs(stretch - g.last) > 55) {
      g.last = stretch;
      play('squeak', 0.6 + stretch / 260);
    }
  }

  private release(p: Phaser.Input.Pointer) {
    const g = this.grabs.get(p.id);
    if (!g) return;
    this.grabs.delete(p.id);
    if (!this.grabs.size) this.source = this.skins[0] ?? this.source;
    const stretch = Math.hypot(g.dx, g.dy);
    // dwa szybkie stuknięcia: podskok
    const tap = g.held < 220 && g.travel < 30;
    if (tap && this.time.now - this.lastTap < 400) {
      this.lastTap = 0;
      this.moving = true;
      return this.jump();
    }
    if (tap) {
      this.lastTap = this.time.now;
      this.addLove(3);
    }
    this.moving = true;
    if (g.travel > 2400) return this.dizzy();
    if (stretch > 70) {
      play('boing', 0.8 + stretch / 400);
      burst(this, CX, CY, 16, 340);
      if (Math.random() > 0.6) say(Phaser.Utils.Array.GetRandom(['Hihi, to łaskocze!', 'Juhuuu!', 'Jeszcze raz!']));
    } else {
      play('pop');
    }
  }

  // ---- miłość pupila ----

  private addLove(amount: number) {
    if (!this.loveBar) return;
    const full = this.love >= 100;
    this.love = Math.min(100, this.love + amount);
    this.loveBar.clear().fillStyle(0xf0e4ee).fillRoundedRect(420, 646, 500, 28, 14);
    this.loveBar.fillStyle(0xff5d8f).fillRoundedRect(420, 646, Math.max(28, 5 * this.love), 28, 14);
    if (full || this.love < 100) return;
    play('win');
    confetti(this, 70);
    burst(this, CX, CY, 30, 380, ['p-heart']);
    say('Kocham cię!');
    this.saveLove();
  }

  /** Zapisuje pasek; zapełniony od „chce mi się” daje punkt wzrostu. */
  private saveLove() {
    const pet = session.save.pet;
    if (!pet) return;
    const needs = needsNow(pet);
    needs[LOVE] = this.love;
    if (this.counted && this.love >= 100) {
      pet.xp++;
      this.counted = false;
    }
    Object.assign(pet, { needs, at: Date.now() });
    session.persist();
  }

  // ---- zabawy z przycisków ----

  private start() {
    if (this.busy || !this.source) return false;
    this.busy = true;
    this.grabs.clear();
    this.source = this.skins[0] ?? this.source;
    return true;
  }

  private done() {
    this.busy = false;
    this.pose = { x: 0, y: 0, angle: 0, sx: 1, sy: 1 };
    this.source = this.skins[0] ?? this.source;
  }

  /** Rozbujanie galaretki. */
  private jiggle(power: number) {
    for (const v of this.verts) {
      v.vx += ((v.x - ART / 2) / ART) * power;
      v.vy += ((ART / 2 - v.y) / ART) * power;
    }
    this.moving = true;
  }

  private emoji(x: number, y: number, char: string, size: number) {
    return label(this, x, y, char, size).setPadding(8).setDepth(10);
  }

  private feed() {
    if (!this.start()) return;
    const food = this.emoji(CX - 420, 620, Phaser.Utils.Array.GetRandom(FOOD), 110);
    const mouthY = CY - SHOWN / 2 + ((PAD + ((this.faceY + 14) * ART) / 120) * SHOWN) / SIZE;
    play('swoosh');
    this.tweens.add({ targets: food, x: CX, angle: 360, duration: 700 });
    this.tweens.add({
      targets: food,
      y: mouthY,
      duration: 700,
      ease: 'Back.out',
      onComplete: () => {
        this.source = this.skins[1] ?? this.source;
        play('eat');
        this.tweens.add({ targets: food, scale: 0, duration: 520, onComplete: () => food.destroy() });
        this.tweens.add({
          targets: this.pose,
          sx: 1.16,
          sy: 0.88,
          duration: 130,
          yoyo: true,
          repeat: 2,
          onComplete: () => {
            this.jiggle(26);
            burst(this, CX, CY, 18, 300, ['p-heart']);
            play('sparkle');
            say(Phaser.Utils.Array.GetRandom(['Mniam mniam!', 'Pycha!', 'Jeszcze poproszę!']));
            this.done();
          },
        });
      },
    });
  }

  private bath() {
    if (!this.start()) return;
    say('Kąpiel! Ile bąbelków!');
    const sponge = this.emoji(CX - 170, CY - 60, '🧽', 120);
    this.tweens.add({ targets: sponge, x: CX + 170, duration: 420, yoyo: true, repeat: 3 });
    this.tweens.add({ targets: sponge, y: CY + 110, duration: 3200 });
    this.time.addEvent({
      delay: 90,
      repeat: 32,
      callback: () => {
        const r = Phaser.Math.Between(14, 46);
        const b = this.add
          .circle(CX + Phaser.Math.Between(-230, 230), CY + Phaser.Math.Between(-60, 220), r, 0xffffff, 0.75)
          .setStrokeStyle(3, 0x8fd3ff)
          .setDepth(11)
          .setScale(0);
        this.tweens.add({ targets: b, scale: 1, duration: 260, ease: 'Back.out' });
        this.tweens.add({
          targets: b,
          y: b.y - Phaser.Math.Between(120, 320),
          delay: 300,
          duration: Phaser.Math.Between(700, 1600),
          onComplete: () => {
            play('pop', 1.2 + Math.random());
            b.destroy();
          },
        });
      },
    });
    this.time.addEvent({ delay: 420, repeat: 6, callback: () => (play('squish', 1.2), this.jiggle(14)) });
    this.time.delayedCall(3400, () => {
      sponge.destroy();
      play('sparkle');
      burst(this, CX, CY, 24, 340, ['p-star']);
      say('Czyściutki!');
      this.done();
    });
  }

  private dressUp() {
    if (this.busy || !this.source) return;
    this.hat = (this.hat + 1) % HATS.length;
    this.paintSkins();
    play('boing', 1.2);
    this.jiggle(30);
    burst(this, CX, CY - 180, 12, 180, ['p-star']);
    if (this.hat === 1) say('Ale się przebrał!');
  }

  private jump() {
    if (!this.start()) return;
    play('boing');
    this.tweens.add({
      targets: this.pose,
      sx: 1.2,
      sy: 0.78,
      duration: 140,
      yoyo: true,
      onComplete: () => {
        play('swoosh', 1.5);
        this.tweens.add({ targets: this.pose, angle: 360, duration: 640 });
        this.tweens.add({
          targets: this.pose,
          y: -190,
          sx: 0.9,
          sy: 1.1,
          duration: 320,
          ease: 'Quad.out',
          yoyo: true,
          onComplete: () => {
            play('boing', 0.7);
            this.jiggle(46);
            this.cameras.main.shake(160, 0.008);
            burst(this, CX, CY + 220, 16, 320, ['p-dot']);
            this.done();
          },
        });
      },
    });
  }

  private dance() {
    if (!this.start()) return;
    say('Dyskoteka!');
    const notes = ['note0', 'note2', 'note1', 'note3', 'note2', 'note3', 'note0', 'note1', 'note3', 'note2', 'note1', 'note0'] as const;
    const colors = [0xff6fa5, 0xffd34d, 0x6fd66f, 0x5bb8f5, 0xa678e2];
    const lights = [200, 640, 1080].map((x) => this.add.circle(x, 330, 230, colors[0], 0.3).setDepth(-8));
    notes.forEach((note, i) => {
      this.time.delayedCall(i * 260, () => {
        play(note);
        lights.forEach((l, j) => l.setFillStyle(colors[(i + j) % colors.length], 0.3));
        this.tweens.add({ targets: this.pose, angle: i % 2 ? 16 : -16, x: i % 2 ? 70 : -70, duration: 200, ease: 'Sine.inOut' });
        this.tweens.add({ targets: this.pose, y: -50, sx: 0.94, sy: 1.06, duration: 120, yoyo: true });
        this.jiggle(12);
        const tune = this.emoji(Phaser.Math.Between(250, 1030), 560, i % 2 ? '🎵' : '🎶', 56);
        this.tweens.add({ targets: tune, y: 140, alpha: 0, duration: 1400, onComplete: () => tune.destroy() });
      });
    });
    this.time.delayedCall(notes.length * 260 + 250, () => {
      lights.forEach((l) => l.destroy());
      play('win');
      confetti(this, 60);
      this.done();
    });
  }

  private dizzy() {
    if (!this.start()) return;
    say('Ojej, kręci mi się w głowie!');
    const stars = [0, 1, 2].map(() => this.emoji(CX, CY, '💫', 64));
    const spin = this.tweens.addCounter({
      from: 0,
      to: Math.PI * 6,
      duration: 2400,
      onUpdate: (tween) => {
        const a = tween.getValue() ?? 0;
        stars.forEach((st, i) => st.setPosition(CX + Math.cos(a + i * 2.1) * 220, CY - 220 + Math.sin(a + i * 2.1) * 50));
      },
    });
    this.tweens.add({ targets: this.pose, angle: { from: -14, to: 14 }, duration: 300, yoyo: true, repeat: 3 });
    this.time.addEvent({ delay: 300, repeat: 6, callback: () => play('squeak', 0.5 + Math.random() * 0.4) });
    this.time.delayedCall(2500, () => {
      spin.stop();
      stars.forEach((st) => st.destroy());
      this.jiggle(30);
      this.done();
    });
  }

  update(time: number, delta: number) {
    // oddycha, gdy nikt go nie dotyka
    const breath = this.grabs.size ? 0 : Math.sin(time / 420) * 0.015;
    const base = SHOWN / SIZE;
    const { x, y, angle, sx, sy } = this.pose;
    if (!this.toy || !this.source) return;
    if (this.toy.texture.key !== this.source) this.toy.setTexture(this.source);
    this.toy
      .setPosition(CX + x, CY + y)
      .setAngle(angle)
      .setScale(base * (1 - breath) * sx, base * (1 + breath) * sy);

    if (!(this.moving || this.grabs.size)) return;
    const held = this.grabs.size > 0;
    for (const g of this.grabs.values()) g.held += delta;
    const stiffness = held ? 0.24 : 0.11;
    const damping = held ? 0.3 : 0.085; // puszczony długo się trzęsie
    let energy = 0;

    for (const v of this.verts) {
      let tx = 0;
      let ty = 0;
      for (const g of this.grabs.values()) {
        const rx = v.x - g.x;
        const ry = v.y - g.y;
        const dist = Math.hypot(rx, ry) || 1;
        const near = Math.exp(-(dist * dist) / (2 * 130 * 130));
        const press = Math.min(1, g.held / 120) * 85 * (dist / 130) * near; // wgniecenie pod palcem
        tx += g.dx * near + (rx / dist) * press;
        ty += g.dy * near + (ry / dist) * press;
      }
      v.vx += (tx - v.ox) * stiffness - v.vx * damping;
      v.vy += (ty - v.oy) * stiffness - v.vy * damping;
      v.ox += v.vx;
      v.oy += v.vy;
      energy += Math.abs(v.vx) + Math.abs(v.vy);
    }
    this.moving = held || energy > 1;
    if (!this.moving) for (const v of this.verts) v.ox = v.oy = v.vx = v.vy = 0;
    this.draw();
  }

  private draw() {
    const points = this.toy!.vertices;
    this.verts.forEach((v, i) => {
      points[i * 4] = v.x + v.ox - ART / 2;
      points[i * 4 + 1] = v.y + v.oy - ART / 2;
    });
  }
}
