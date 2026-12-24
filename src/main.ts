import Phaser from 'phaser';
import { RES } from './res';
import { BubbleScene } from './scenes/BubbleScene';
import { CabinetScene } from './scenes/CabinetScene';
import { CatchScene } from './scenes/CatchScene';
import { CityUiScene } from './scenes/CityUiScene';
import { CountScene } from './scenes/CountScene';
import { IceCreamScene } from './scenes/IceCreamScene';
import { OddScene } from './scenes/OddScene';
import { SimonScene } from './scenes/SimonScene';
import { SquishScene } from './scenes/SquishScene';
import { BootScene } from './scenes/BootScene';
import { CityScene } from './scenes/CityScene';
import { DodgeScene } from './scenes/DodgeScene';
import { HomeScene } from './scenes/HomeScene';
import { MemoryScene } from './scenes/MemoryScene';
import { PoopScene } from './scenes/PoopScene';
import { RestaurantScene } from './scenes/RestaurantScene';
import { SelectScene } from './scenes/SelectScene';
import { ShopScene } from './scenes/ShopScene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 1280 * RES,
  height: 720 * RES,
  backgroundColor: '#ffd6e8',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [
    BootScene,
    SelectScene,
    CityScene,
    HomeScene,
    CabinetScene,
    SquishScene,
    ShopScene,
    RestaurantScene,
    MemoryScene,
    PoopScene,
    DodgeScene,
    CatchScene,
    SimonScene,
    BubbleScene,
    IceCreamScene,
    OddScene,
    CountScene,
    CityUiScene, // na końcu: rysuje się nad miastem
  ],
});

if (import.meta.env.DEV) Object.assign(window, { game });
