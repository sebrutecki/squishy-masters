import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { ITEMS, type Item, type ShopId } from '../items';
import { play } from '../sound';
import { session } from '../state';
import { avatar, dressUp } from '../texture';
import { button, closeButton, hud, label, say, toast } from '../ui';

interface Ware {
  id: string;
  price: number;
  item?: Item; // brak = squishy
}

const TITLES: Record<ShopId, string> = {
  squishyShop: 'Sklep Squishy',
  hairdresser: 'Fryzjer',
  boutique: 'Butik',
  jeweller: 'Jubiler',
};

/** Jeden ekran dla wszystkich sklepów: pierwsze dotknięcie to przymierzenie, "Kup" kupuje. */
export class ShopScene extends Phaser.Scene {
  private shop: ShopId = 'squishyShop';
  private selected?: Ware;

  constructor() {
    super('shop');
  }

  init(data: { shop: ShopId }) {
    this.shop = data.shop;
    this.selected = undefined;
  }

  create() {
    this.cameras.main.setBackgroundColor(this.shop === 'squishyShop' ? '#e2f4ff' : '#fff1d6');
    this.refreshHud = hud(this);
    closeButton(this);
    label(this, 890, 55, TITLES[this.shop], 48);

    const isSquishy = this.shop === 'squishyShop';
    if (isSquishy) this.preview = this.add.image(200, 340, 'sq-blob').setVisible(false);
    else this.preview = avatar(this, 200, 340, session.look(), 'full', 260, 390);

    this.buy = button(this, 200, 630, 280, 96, () => this.purchase(), 0xc8f7b0);
    this.buyText = label(this, 0, 0, '', 40);
    this.buy.add(this.buyText).setVisible(false);

    this.tiles = this.add.container(0, 0);
    this.drawTiles();
    say(isSquishy ? 'Wybierz squishy!' : 'Co chcesz przymierzyć?');
  }

  private refreshHud = () => {};
  private preview!: Phaser.GameObjects.Image;
  private buy!: Phaser.GameObjects.Container;
  private buyText!: Phaser.GameObjects.Text;
  private tiles!: Phaser.GameObjects.Container;

  private wares(): Ware[] {
    if (this.shop === 'squishyShop') {
      return SQUISHY_LIST.flatMap((q) => (q.price === 'task' ? [] : [{ id: q.id, price: q.price }]));
    }
    const base = session.player.look as unknown as Record<string, unknown>;
    // nie sprzedajemy tego, co dziewczynka ma od początku
    return ITEMS.filter(
      (i) => i.shop === this.shop && Object.entries(i.patch).some(([k, v]) => base[k] !== v),
    ).map((item) => ({ id: item.id, price: item.price, item }));
  }

  private has(ware: Ware) {
    return ware.item ? session.save.owned.includes(ware.id) : session.save.squishies.includes(ware.id);
  }

  private drawTiles() {
    this.tiles.removeAll(true);
    this.wares().forEach((ware, i) => {
      const x = 500 + (i % 4) * 205;
      const y = 200 + Math.floor(i / 4) * 185;
      const worn = ware.item && session.save.wearing[ware.item.slot] === ware.id;
      const fill = this.selected?.id === ware.id ? 0xfff3a8 : worn ? 0xc8f7b0 : 0xffffff;
      const tile = button(this, x, y, 185, 170, () => this.pick(ware), fill);

      if (ware.item) {
        const look = { ...session.player.look, ...ware.item.patch };
        const [w, h] = { head: [120, 110], torso: [125, 116], feet: [140, 83], full: [80, 120] }[ware.item.part];
        tile.add(avatar(this, 0, -18, look, ware.item.part, w, h));
      } else {
        tile.add(this.add.image(0, -18, ware.id).setDisplaySize(110, 110));
      }

      if (this.has(ware)) {
        tile.add(label(this, 0, 60, worn ? '✔ noszę' : '✔ mam', 28));
      } else {
        tile.add(this.add.image(-28, 60, 'coin').setDisplaySize(36, 36));
        tile.add(label(this, 22, 60, String(ware.price), 32));
      }
      this.tiles.add(tile);
    });
  }

  private pick(ware: Ware) {
    const { item } = ware;
    if (item && this.has(ware)) {
      // kupione rzeczy zakłada się i zdejmuje jednym dotknięciem
      if (session.save.wearing[item.slot] === item.id) delete session.save.wearing[item.slot];
      else session.save.wearing[item.slot] = item.id;
      session.persist();
      this.selected = undefined;
      dressUp(this.preview, session.look(), 'full', 260, 390);
    } else {
      this.selected = ware;
      if (item) dressUp(this.preview, session.look({ ...session.save.wearing, [item.slot]: item.id }), 'full', 260, 390);
      else this.preview.setTexture(ware.id).setDisplaySize(260, 260).setVisible(true);
    }
    this.buy.setVisible(!!this.selected && !this.has(this.selected));
    this.buyText.setText(`Kup ✔  ${ware.price}`);
    this.drawTiles();
  }

  private purchase() {
    const ware = this.selected;
    if (!ware || !this.buy.visible || this.has(ware)) return;
    if (session.save.coins < ware.price) return toast(this, 'Potrzebujesz więcej monet!');

    session.save.coins -= ware.price;
    if (ware.item) {
      session.save.owned.push(ware.id);
      session.save.wearing[ware.item.slot] = ware.id;
    } else {
      session.save.squishies.push(ware.id);
    }
    session.persist();
    this.selected = undefined;
    this.buy.setVisible(false);
    this.refreshHud();
    this.drawTiles();
    play('coin');
    say(ware.item ? 'Ale ładnie wyglądasz!' : 'Nowe squishy w gablocie!');
    this.tweens.add({ targets: this.preview, y: 310, duration: 160, yoyo: true, repeat: 2 });
  }
}
