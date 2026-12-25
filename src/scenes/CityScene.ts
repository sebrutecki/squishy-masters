import Phaser from 'phaser';
import { burst, popIn, shout } from '../fx';
import { SQUISHY_LIST } from '../art/squishy';
import { gameAt, GAMES, nextGame } from '../games';
import { hires, RES } from '../res';
import { play } from '../sound';
import { session, type SpotId } from '../state';
import { avatar } from '../texture';
import { label, panel, say } from '../ui';
import type { CityUiScene } from './CityUiScene';

const TASK_CHANGE_MS = 30000;
export const CITY_W = 2560;
export const CITY_H = 1650;
const ROADS = [450, 1250];
const CROSS_X = 1280;
const SLOTS = [200, 620, 1040, 1520, 1940, 2360];

export interface Spot {
  id: SpotId;
  name: string;
  x: number;
  y: number; // środek rysunku
  stopY: number; // gdzie parkuje auto
  road: number;
  labelY: number;
  say?: string; // co słychać w budynku bez gry
}

const ROWS = [
  { y: 280, stopY: 395, road: ROADS[0], labelY: 140 },
  { y: 660, stopY: 520, road: ROADS[0], labelY: 808 },
  { y: 1070, stopY: 1195, road: ROADS[1], labelY: 915 },
  { y: 1450, stopY: 1315, road: ROADS[1], labelY: 1600 },
];

const PLAN: [SpotId, string, string?][][] = [
  [['home', 'Dom'], ['squishyShop', 'Squishy'], ['hairdresser', 'Fryzjer'], ['boutique', 'Butik'], ['jeweller', 'Jubiler'], ['restaurant', 'Pyszności']],
  [['school', 'Szkoła'], ['playground', 'Plac zabaw'], ['library', 'Biblioteka'], ['bakery', 'Piekarnia'], ['cinema', 'Kino'], ['icecream', 'Lodziarnia']],
  [['park', 'Park'], ['pool', 'Basen'], ['music', 'Muzyka'], ['zoo', 'Zoo'], ['farm', 'Farma'], ['castle', 'Zamek']],
  [['firestation', 'Babeczki'], ['hospital', 'Akwarium'], ['postoffice', 'Poczta'], ['house1', 'Pralnia'], ['cars', 'Salon aut']],
];

export const SPOTS: Spot[] = PLAN.flatMap((row, r) =>
  row.map(([id, name, line], i) => ({ id, name, say: line, x: SLOTS[i], ...ROWS[r] })),
);
const nearestRoad = (y: number) => ROADS.reduce((a, b) => (Math.abs(y - b) < Math.abs(y - a) ? b : a));
export const spotById = (id: SpotId) => SPOTS.find((s) => s.id === id) ?? SPOTS[0];

export class CityScene extends Phaser.Scene {
  private car!: Phaser.GameObjects.Container;
  private marker?: Phaser.GameObjects.Image;
  private driving = false;
  mapOpen = false;
  private art = new Map<SpotId, Phaser.GameObjects.Image>();
  private glow?: Phaser.GameObjects.Arc;
  private rotation?: Phaser.Time.TimerEvent;
  private cruise?: { stop: () => void }; // jazda po dotknięciu drogi: można ją przerwać
  private rider: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('city');
  }

  private get ui() {
    return this.scene.get('cityui') as CityUiScene;
  }

  create(data?: { skip?: boolean }) {
    this.driving = false;
    this.mapOpen = false;
    this.marker = undefined;
    this.cameras.main.setBackgroundColor('#a8e08a');
    this.drawGround();
    this.decorate();
    this.ambience();
    this.art.clear();

    for (const spot of SPOTS) {
      const art = this.add.image(spot.x, spot.y, spot.id).setDepth(spot.y);
      const open = ['park', 'playground', 'pool', 'zoo', 'farm'].includes(spot.id);
      art.setDisplaySize(open ? 260 : 220, open ? 200 : 240);
      this.art.set(spot.id, art);
      panel(this, spot.x, spot.labelY, 250, 50).setDepth(3000);
      label(this, spot.x, spot.labelY, spot.name, 34).setDepth(3000);
      this.add
        .zone(spot.x, spot.y, 270, 270)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
          this.bounce(spot.id);
          this.driveTo(spot);
        });
    }

    const at = spotById(session.save.spot);
    const look = session.look();
    const k = look.size ?? 1;
    const head = avatar(this, -4, -36 + 41 * (1 - k), look, 'head', 90 * k, 83 * k);
    const body = this.add.image(0, 8, session.save.vehicle ?? 'carBody').setDisplaySize(130, 65);
    this.car = this.add.container(at.x, at.stopY, [head, body]).setDepth(2000);
    this.rider = [head, body];
    const favorite = session.save.favorite;
    if (favorite) {
      const buddy = this.add.image(-42, -24, favorite).setDisplaySize(54, 54);
      this.car.addAt(buddy, 0);
      this.rider.push(buddy);
      this.tweens.add({ targets: buddy, angle: { from: -10, to: 10 }, duration: 700, yoyo: true, repeat: -1 });
    }

    for (let i = 0; i < 7; i++) this.spawnCritter(i * 120);

    hires(this);
    this.follow();
    this.cruise = undefined;
    const refit = () => this.mapOpen && this.toggleMap(true);
    this.scale.on('resize', refit);
    this.events.once('shutdown', () => this.scale.off('resize', refit));
    // dotknięcie pustego miejsca przy drodze: autko tam jedzie
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: unknown[]) => {
      if (over.length) return;
      const at = this.cameras.main.getWorldPoint(p.x, p.y);
      this.driveToRoad(at.x, at.y);
    });
    this.scene.launch('cityui');
    this.events.once('shutdown', () => this.scene.stop('cityui'));

    // gra pominięta w trakcie: od razu losujemy inną (napis czeka na przyciski nad miastem)
    if (data?.skip) this.time.delayedCall(300, () => this.newTask());
    else if (session.save.task) this.showTask(session.save.task);
    else this.planTask();
    delete data?.skip; // tylko ten jeden powrót: silnik pamięta dane ekranu
  }

  private follow() {
    this.cameras.main.setZoom(RES).setBounds(0, 0, CITY_W, CITY_H).centerOn(this.car.x, this.car.y).startFollow(this.car, true, 0.12, 0.12);
  }

  toggleMap(open = !this.mapOpen) {
    this.mapOpen = open;
    if (!open) return this.follow();
    const cam = this.cameras.main;
    cam.stopFollow();
    cam.removeBounds();
    // mapa mieści się pod paskami u góry ekranu
    const zoom = Math.min(1280 / CITY_W, 625 / CITY_H);
    cam.setZoom(RES * zoom).centerOn(CITY_W / 2, CITY_H / 2 - 47 / zoom);
  }

  private drawGround() {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0xa8e08a).fillRect(0, 0, CITY_W, CITY_H);
    const rnd = new Phaser.Math.RandomDataGenerator(['squishy']);
    g.fillStyle(0x9bd67e);
    for (let i = 0; i < 140; i++) g.fillEllipse(rnd.between(0, CITY_W), rnd.between(0, CITY_H), rnd.between(60, 180), rnd.between(30, 80));
    for (let i = 0; i < 420; i++) {
      g.fillStyle(rnd.pick([0xffffff, 0xffd34d, 0xff8fc0, 0xc9a6f0])).fillCircle(rnd.between(0, CITY_W), rnd.between(0, CITY_H), 4);
    }
    // chodniki, potem jezdnie
    g.fillStyle(0xe6e0ee);
    for (const y of ROADS) g.fillRect(0, y - 62, CITY_W, 124);
    g.fillRect(CROSS_X - 62, 0, 124, CITY_H);
    for (const s of SPOTS) g.fillRect(s.x - 36, Math.min(s.stopY, s.road), 72, Math.abs(s.stopY - s.road) + 20);
    g.fillStyle(0x8d8a99);
    for (const y of ROADS) g.fillRect(0, y - 45, CITY_W, 90);
    g.fillRect(CROSS_X - 45, 0, 90, CITY_H);
    g.fillStyle(0xfdfdfd);
    for (const y of ROADS) for (let x = 20; x < CITY_W; x += 90) if (Math.abs(x + 22 - CROSS_X) > 100) g.fillRect(x, y - 4, 45, 8);
    for (let y = 20; y < CITY_H; y += 90) if (ROADS.every((r) => Math.abs(y + 22 - r) > 100)) g.fillRect(CROSS_X - 4, y, 8, 45);
    // pasy dla pieszych
    for (const y of ROADS) {
      for (let i = -36; i <= 26; i += 20) {
        g.fillRect(CROSS_X - 92, y + i, 36, 10);
        g.fillRect(CROSS_X + 56, y + i, 36, 10);
      }
    }
  }

  private decorate() {
    const put = (key: string, x: number, y: number, w: number, h: number) => this.add.image(x, y, key).setDisplaySize(w, h).setDepth(y);
    const between = [410, 830, 1730, 2150, 2520, 30];
    between.forEach((x, i) => {
      put(i % 2 ? 'appletree' : 'tree', x, 270, 110, 138);
      put('lamp', x + 30, 355, 36, 117);
      put(i % 3 ? 'tree' : 'appletree', x, 1440, 110, 138);
      put('bush', x + 10, 660, 100, 70);
      put('bush', x - 10, 1080, 90, 63);
    });
    put('fountain', 830, 690, 180, 150);
    put('fountain', 1730, 1060, 180, 150);
    put('fountain', 2360, 1450, 180, 150);

    // kaczki i motyle
    [[880, 735], [1690, 1100], [2400, 1490], [400, 560], [2150, 880]].forEach(([x, y], i) => {
      const thing = label(this, x, y, i < 3 ? '🦆' : '🦋', 34).setDepth(1900);
      this.tweens.add({ targets: thing, x: x + (i < 3 ? 26 : 90), y: y - (i < 3 ? 4 : 50), duration: 1500 + i * 300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });

    // inni kierowcy
    [
      { y: ROADS[0] + 14, tint: 0x8fd3ff, ms: 16000, flip: false },
      { y: ROADS[1] - 30, tint: 0xffe066, ms: 21000, flip: true },
    ].forEach(({ y, tint, ms, flip }) => {
      const car = this.add.image(flip ? CITY_W + 100 : -100, y, 'carBody').setDisplaySize(120, 60).setTint(tint).setFlipX(flip).setDepth(1000);
      this.tweens.add({ targets: car, x: flip ? -100 : CITY_W + 100, duration: ms, repeat: -1 });
    });
  }

  private plan?: Phaser.Time.TimerEvent;

  private planTask() {
    const [min, max] = session.player.difficulty.taskDelayMs;
    this.plan = this.time.delayedCall(Phaser.Math.Between(min, max), () => this.newTask());
  }

  /** Przycisk "Zadanie": jedzie do zadania, a gdy żadnego nie ma, od razu je losuje. */
  goToTask() {
    if (!session.save.task) this.newTask();
    this.driveTo(spotById(session.save.task!));
  }

  /** Przycisk "Inne": od razu zmienia zadanie na inne. */
  skipTask() {
    if (!this.driving && session.save.task) this.newTask();
  }

  private newTask() {
    this.plan?.remove();
    const save = session.save;
    const old = save.task ? gameAt(save.task) : undefined;
    const spot = GAMES[nextGame(save)].spot;
    // pominięta gra wraca na koniec kolejki
    if (old && !save.bag.includes(old)) save.bag.push(old);
    save.task = spot;
    session.persist();
    this.showTask(spot);
    play('sparkle');
    this.ui.toast(`Nowe zadanie: ${spotById(spot).name}!`);
  }

  /** Gdy przez pół minuty nic się nie dzieje, zadanie zmienia się na inne. */
  private rotateLater(ms = TASK_CHANGE_MS) {
    this.rotation?.remove();
    this.rotation = this.time.delayedCall(ms, () => {
      if (this.driving) return this.rotateLater(3000);
      this.newTask();
    });
  }

  private showTask(id: SpotId) {
    const spot = spotById(id);
    this.marker?.destroy();
    this.glow?.destroy();
    this.rotateLater();
    const glow = (this.glow = this.add.circle(spot.x + 90, spot.y - 103, 60, 0xfff3a8, 0.7).setDepth(3090));
    this.tweens.add({ targets: glow, scale: 1.7, alpha: 0, duration: 900, repeat: -1 });
    this.marker = this.add.image(spot.x + 90, spot.y - 90, 'star').setDisplaySize(140, 140).setDepth(3100);
    popIn(this, [this.marker], 0);
    this.tweens.add({ targets: this.marker, y: this.marker.y - 26, angle: { from: -12, to: 12 }, duration: 450, delay: 260, yoyo: true, repeat: -1 });
  }

  driveTo(spot: Spot) {
    if (this.driving && !this.cruise) return;
    play('tap');
    if (this.mapOpen) this.toggleMap(false);
    this.cruise?.stop();
    if (Phaser.Math.Distance.Between(this.car.x, this.car.y, spot.x, spot.stopY) < 4) return this.arrive(spot);
    this.drive({ x: spot.x, y: spot.stopY }, spot.road, () => {
      session.save.spot = spot.id;
      session.persist();
      // przyhamowanie i chwila na zobaczenie efektu przed wejściem
      play('boing', 1.3);
      burst(this, spot.x, spot.stopY, 10, 100);
      this.bounce(spot.id);
      this.tweens.add({ targets: this.car, scaleY: 0.8, duration: 110, yoyo: true });
      this.time.delayedCall(320, () => {
        this.driving = false;
        this.arrive(spot);
      });
    });
  }

  /** Jazda w dowolne miejsce na drodze (dotknięcie obok drogi też się liczy). */
  private driveToRoad(x: number, y: number) {
    if (this.driving && !this.cruise) return;
    const road = nearestRoad(y);
    const toMain = Math.abs(y - road);
    const toCross = Math.abs(x - CROSS_X);
    if (Math.min(toMain, toCross) > 130) return;
    const vertical = toCross < toMain;
    const target = vertical ? { x: CROSS_X, y: Phaser.Math.Clamp(y, 60, CITY_H - 60) } : { x: Phaser.Math.Clamp(x, 80, CITY_W - 80), y: road };
    if (this.mapOpen) this.toggleMap(false);
    this.cruise?.stop();
    if (Phaser.Math.Distance.Between(this.car.x, this.car.y, target.x, target.y) < 20) return;
    play('tap');
    const flag = this.add.circle(target.x, target.y, 22).setStrokeStyle(8, 0xff5d8f).setDepth(1500);
    this.tweens.add({ targets: flag, scale: 1.6, alpha: 0.2, duration: 400, yoyo: true, repeat: -1 });
    const trip = this.drive(target, vertical ? undefined : road, () => {
      flag.destroy();
      this.cruise = undefined;
      this.driving = false;
    });
    this.cruise = {
      stop: () => {
        flag.destroy();
        trip.stop();
        this.cruise = undefined;
        this.driving = false;
      },
    };
  }

  /** Trasa po jezdniach. `road` to pozioma ulica celu; brak = cel leży na ulicy w poprzek. */
  private drive(target: { x: number; y: number }, road: number | undefined, onArrive: () => void) {
    this.driving = true;
    play('honk');
    play('swoosh');
    // autko podskakuje i kurzy w czasie jazdy
    const heights = this.rider.map((part) => (part as Phaser.GameObjects.Image).y);
    const hop = this.tweens.add({ targets: this.rider, y: '-=7', duration: 110, yoyo: true, repeat: -1 });
    const puffs = this.time.addEvent({
      delay: 80,
      loop: true,
      callback: () => {
        const puff = this.add.circle(this.car.x - 60 * this.car.scaleX, this.car.y + 24, 12, 0xffffff, 0.85).setDepth(1999);
        this.tweens.add({ targets: puff, scale: 2.4, alpha: 0, y: puff.y - 24, duration: 520, onComplete: () => puff.destroy() });
      },
    });

    const here = { x: this.car.x, y: this.car.y };
    const from = nearestRoad(here.y);
    const onCross = Math.abs(here.x - CROSS_X) < 2 && Math.abs(here.y - from) > 2;
    const points: { x: number; y: number }[] = [];
    if (onCross) {
      if (road !== undefined) points.push({ x: CROSS_X, y: road });
    } else {
      points.push({ x: here.x, y: from });
      if (road === undefined) points.push({ x: CROSS_X, y: from });
      else if (road !== from) points.push({ x: CROSS_X, y: from }, { x: CROSS_X, y: road });
    }
    if (road !== undefined) points.push({ x: target.x, y: road });
    points.push(target);

    let prev = here;
    const tweens = points.map((p) => {
      const dir = p.x < prev.x - 1 ? -1 : p.x > prev.x + 1 ? 1 : 0;
      const distance = Phaser.Math.Distance.Between(prev.x, prev.y, p.x, p.y);
      prev = p;
      return {
        x: p.x,
        y: p.y,
        duration: Math.max(1, distance * 1.1),
        onStart: () => {
          if (dir) this.car.setScale(dir, 1);
        },
      };
    });
    const chain = this.tweens.chain({
      targets: this.car,
      tweens,
      onComplete: () => {
        halt();
        onArrive();
      },
    });
    const halt = () => {
      puffs.remove();
      hop.stop();
      this.rider.forEach((part, i) => ((part as Phaser.GameObjects.Image).y = heights[i]));
    };
    return {
      stop: () => {
        chain.stop();
        halt();
      },
    };
  }

  /** Mały squishy skacze po trawie. Dotknięty daje monetę i ucieka. */
  private spawnCritter(delay: number) {
    this.time.delayedCall(delay, () => {
      const id = Phaser.Utils.Array.GetRandom(SQUISHY_LIST).id;
      const x = Phaser.Math.Between(120, CITY_W - 120);
      const y = Phaser.Utils.Array.GetRandom([545, 590, 860, 1140, 1360, 1545]);
      const critter = this.add.image(x, y, id).setDisplaySize(84, 84).setDepth(2500);
      const { scaleX, scaleY } = critter;
      critter.setInteractive({ useHandCursor: true });
      const walk = this.tweens.add({ targets: critter, x: x + Phaser.Math.Between(-160, 160), duration: 2600, yoyo: true, repeat: -1 });
      const hop = this.tweens.add({
        targets: critter,
        y: y - 30,
        scaleX: scaleX * 0.9,
        scaleY: scaleY * 1.12,
        duration: 320,
        yoyo: true,
        repeat: -1,
        ease: 'Quad.out',
      });
      critter.once('pointerdown', () => {
        walk.stop();
        hop.stop();
        critter.disableInteractive();
        session.save.coins++;
        session.persist();
        this.ui.refresh();
        play('squeak', 0.9 + Math.random() * 0.6);
        play('coin');
        burst(this, critter.x, critter.y, 14, 120, ['p-heart', 'p-star']);
        shout(this, critter.x, critter.y - 50, '+1', 48);
        this.tweens.add({
          targets: critter,
          y: critter.y - 220,
          angle: 720,
          scale: 0,
          duration: 700,
          ease: 'Cubic.in',
          onComplete: () => {
            critter.destroy();
            this.spawnCritter(20000);
          },
        });
      });
    });
  }

  private bounce(id: SpotId) {
    const art = this.art.get(id);
    if (!art || this.tweens.isTweening(art)) return;
    this.tweens.add({ targets: art, scaleX: art.scaleX * 1.1, scaleY: art.scaleY * 0.9, duration: 130, yoyo: true, repeat: 1 });
  }

  /** Chmury, ptaki, dym z kominów i ćwierkanie. */
  private ambience() {
    for (let i = 0; i < 7; i++) {
      const y = 90 + i * 240;
      const cloud = this.add.container((i * 610) % CITY_W, y).setDepth(2900).setAlpha(0.55);
      for (const [dx, dy, r] of [[0, 0, 46], [44, 10, 34], [-44, 12, 30], [12, -24, 32]]) cloud.add(this.add.circle(dx, dy, r, 0xffffff));
      this.tweens.add({ targets: cloud, x: CITY_W + 150, duration: (CITY_W + 150 - cloud.x) * 40, onComplete: () => {
        cloud.x = -150;
        this.tweens.add({ targets: cloud, x: CITY_W + 150, duration: (CITY_W + 300) * 40, repeat: -1 });
      } });
    }
    for (const id of ['home', 'bakery'] as const) {
      const spot = spotById(id);
      this.time.addEvent({
        delay: 700,
        loop: true,
        callback: () => {
          const smoke = this.add.circle(spot.x + 52, spot.y - 100, 9, 0xffffff, 0.8).setDepth(2800);
          this.tweens.add({ targets: smoke, x: smoke.x + 40, y: smoke.y - 70, scale: 2.2, alpha: 0, duration: 1900, onComplete: () => smoke.destroy() });
        },
      });
    }
    this.time.addEvent({ delay: 6500, loop: true, callback: () => play('chirp', 0.8 + Math.random() * 0.5) });
  }

  private arrive(spot: Spot) {
    switch (spot.id) {
      case 'home':
        return void this.scene.start('home');
      case 'restaurant':
        return void this.scene.start('restaurant');
      case 'cars':
        return void this.scene.start('cars');
      case 'squishyShop':
      case 'hairdresser':
      case 'jeweller':
      case 'boutique':
        return void this.scene.start('shop', { shop: spot.id });
    }

    if (spot.say) return this.ui.toast(spot.say);
    const game = gameAt(spot.id);
    if (!game || session.save.task !== spot.id) return this.ui.toast('Poczekaj na gwiazdkę!');

    const { energyCost, foodCost } = session.player.difficulty;
    if (session.save.energy < energyCost) return this.ui.toast('Jestem śpiąca. Dotknij domku!');
    if (session.save.food < foodCost) return this.ui.toast('Jestem głodna. Dotknij pizzy!');

    say(GAMES[game].prompt);
    this.scene.start(game);
  }
}
