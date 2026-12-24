import Phaser from 'phaser';
import { DECOR, pickDecor, showRoom, SLOTS, type Decor, type RoomSlot } from '../art/room';
import { backdrop, burst, popIn } from '../fx';
import { play } from '../sound';
import { session } from '../state';
import { button, hud, label, say, toast } from '../ui';

/** Urządzanie pokoju: dotknięcie pokazuje rzecz w pokoju, "Kup" ją kupuje. */
export class DecorScene extends Phaser.Scene {
  private slot: RoomSlot = 'wall';
  private selected?: Decor;

  constructor() {
    super('decor');
  }

  init(data: { slot?: RoomSlot }) {
    this.slot = data.slot ?? 'wall';
    this.selected = undefined;
  }

  create() {
    backdrop(this, 0xffe3c2);
    const refresh = hud(this);
    button(this, 1225, 48, 80, 72, () => this.scene.start('home')).add(label(this, 0, 0, '✕', 44));
    label(this, 850, 50, `${DECOR[this.slot].icon} ${DECOR[this.slot].name}`, 44);

    const room = this.add.image(435, 340, '__DEFAULT').setVisible(false);
    const preview = () =>
      showRoom(room, this.selected ? { ...session.save.room, [this.slot]: this.selected.id } : session.save.room, 848, 477);
    preview();
    this.add.graphics().lineStyle(6, 0x4a3350).strokeRoundedRect(11, 101, 848, 478, 14);

    const owned = (item: Decor) => item.price === 0 || session.save.owned.includes(item.id);
    const tiles = this.add.container(0, 0);
    const buy = button(this, 435, 530, 320, 80, () => {
      const item = this.selected;
      if (!item || owned(item)) return;
      if (session.save.coins < item.price) return toast(this, 'Potrzebujesz więcej monet!');
      session.save.coins -= item.price;
      session.save.owned.push(item.id);
      session.save.room[this.slot] = item.id;
      session.persist();
      this.selected = undefined;
      refresh();
      play('coin');
      play('sparkle');
      burst(this, 435, 340, 30, 400);
      say('Ale piękny pokój!');
      draw();
    }, 0xc8f7b0);
    const buyText = label(this, 0, 0, '', 36);
    buy.add(buyText);

    const draw = () => {
      tiles.removeAll(true);
      buy.setVisible(!!this.selected && !owned(this.selected));
      buyText.setText(`Kup ✔  ${this.selected?.price ?? ''}`);
      const current = pickDecor(session.save.room, this.slot).id;
      DECOR[this.slot].items.forEach((item, i) => {
        const x = 970 + (i % 2) * 196;
        const y = 185 + Math.floor(i / 2) * 160;
        const fill = this.selected?.id === item.id ? 0xfff3a8 : current === item.id ? 0xc8f7b0 : 0xffffff;
        const tile = button(this, x, y, 176, 146, () => {
          play('pop');
          if (owned(item)) {
            session.save.room[this.slot] = item.id;
            session.persist();
            this.selected = undefined;
          } else {
            this.selected = item;
          }
          preview();
          draw();
        }, fill);
        if (item.value.startsWith('#') || item.value.startsWith('url')) {
          const g = this.add.graphics();
          if (item.value.startsWith('#')) g.fillStyle(Phaser.Display.Color.HexStringToColor(item.value).color).fillCircle(0, -22, 40);
          else [0xff6b7d, 0xffb02e, 0xffe066, 0x6fd66f, 0x5bb8f5, 0xa678e2].forEach((c, k) => g.fillStyle(c).fillRect(-42 + k * 14, -58, 14, 72));
          g.lineStyle(4, 0x4a3350);
          if (item.value.startsWith('#')) g.strokeCircle(0, -22, 40);
          tile.add(g);
        } else {
          const picture = { '': '🚫', lights: '💡', flags: '🚩' }[item.value] ?? item.value;
          tile.add(label(this, 0, -22, picture, 62).setPadding(8));
        }
        if (owned(item)) {
          tile.add(label(this, 0, 46, current === item.id ? '✔ stoi' : '✔ mam', 26));
        } else {
          tile.add(this.add.image(-26, 46, 'coin').setDisplaySize(34, 34));
          tile.add(label(this, 22, 46, String(item.price), 30));
        }
        tiles.add(tile);
      });
    };
    draw();
    popIn(this, tiles.list as Phaser.GameObjects.Container[], 40);

    // zakładki: co zmieniamy
    SLOTS.forEach((slot, i) => {
      const tab = button(this, 70 + i * 126, 655, 116, 104, () => this.scene.restart({ slot }), slot === this.slot ? 0xfff3a8 : 0xffffff);
      tab.add([label(this, 0, -16, DECOR[slot].icon, 44).setPadding(6), label(this, 0, 32, DECOR[slot].name, 20)]);
    });
    say('Urządź swój pokój!');
  }
}
