import Phaser from 'phaser';
import { installAttack } from './attack';
import { fitToScreen } from './fit';
import { RES } from './res';
import { unlockAudio } from './sound';
import { autoRefresh } from './update';
import { AttackScene } from './scenes/AttackScene';
import { BubbleScene } from './scenes/BubbleScene';
import { CabinetScene } from './scenes/CabinetScene';
import { CarsScene } from './scenes/CarsScene';
import { LaundryScene } from './scenes/LaundryScene';
import { FishScene } from './scenes/FishScene';
import { CupcakeScene } from './scenes/CupcakeScene';
import { DotsScene } from './scenes/DotsScene';
import { MissingScene } from './scenes/MissingScene';
import { PetScene } from './scenes/PetScene';
import { MazeScene } from './scenes/MazeScene';
import { ShapesScene } from './scenes/ShapesScene';
import { PeekScene } from './scenes/PeekScene';
import { PuzzleScene } from './scenes/PuzzleScene';
import { PatternScene } from './scenes/PatternScene';
import { CatchScene } from './scenes/CatchScene';
import { CityUiScene } from './scenes/CityUiScene';
import { CountScene } from './scenes/CountScene';
import { DecorScene } from './scenes/DecorScene';
import { IceCreamScene } from './scenes/IceCreamScene';
import { OddScene } from './scenes/OddScene';
import { PackScene } from './scenes/PackScene';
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
  // dźwięki robimy sami (src/sound.ts); drugi system dźwięku z silnika przycinał grę na iOS
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.EXPAND, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [
    BootScene,
    SelectScene,
    CityScene,
    HomeScene,
    DecorScene,
    CabinetScene,
    SquishScene,
    PackScene,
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
    ShapesScene,
    MazeScene,
    LaundryScene,
    FishScene,
    CupcakeScene,
    DotsScene,
    MissingScene,
    PeekScene,
    PuzzleScene,
    PatternScene,
    CarsScene,
    PetScene,
    CityUiScene, // na końcu: rysuje się nad miastem
    AttackScene, // nad wszystkim
  ],
});

installAttack(game);
unlockAudio();
fitToScreen(game);
autoRefresh(game);

if (import.meta.env.DEV) Object.assign(window, { game });
