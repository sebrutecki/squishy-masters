import Phaser from 'phaser';
import { FULL_H, FULL_W } from './res';
import { SQUISHY_LIST } from './art/squishy';
import { burst, confetti, popIn, sunburst } from './fx';
import { play } from './sound';
import { session } from './state';
import { button, label, panel, say } from './ui';

/** Kończy zadanie: nagroda, zmęczenie, czasem nowe squishy i ekran "Brawo". */
export function finishTask(scene: Phaser.Scene, refreshHud: () => void) {
  const { reward, energyCost, foodCost, squishyEvery } = session.player.difficulty;
  const save = session.save;
  save.coins += reward;
  save.energy = Math.max(0, save.energy - energyCost);
  save.food = Math.max(0, save.food - foodCost);
  save.task = null;
  save.tasksDone++;

  let prize: string | undefined;
  if (save.tasksDone % squishyEvery === 0) {
    prize = SQUISHY_LIST.find((q) => q.price === 'task' && !save.squishies.includes(q.id))?.id;
    if (prize) save.squishies.push(prize);
  }
  session.persist();

  scene.time.delayedCall(500, () => {
    play('win');
    scene.add.rectangle(640, 360, FULL_W, FULL_H, 0x4a3350, 0.6).setInteractive().setDepth(200);
    sunburst(scene, 640, 370, 700, 0xfff3a8, 0.25).setDepth(200);
    const card = scene.add.container(640, 370).setDepth(201);
    card.add(panel(scene, 0, 0, 560, 480));
    card.add(label(scene, 0, -185, 'Brawo!', 72));
    const picture = scene.add.image(0, -40, prize ?? 'star').setDisplaySize(180, 180);
    card.add(picture);
    if (prize) card.add(label(scene, 0, 62, 'Nowe squishy!', 34));
    card.add(scene.add.image(-55, 112, 'coin').setDisplaySize(56, 56));
    card.add(label(scene, 40, 112, `+${reward}`, 48));
    card.add(button(scene, 0, 188, 220, 76, () => scene.scene.start('city')).add(label(scene, 0, 0, '✔ Dalej', 40)));
    popIn(scene, [card]);
    confetti(scene);

    const { scaleX, scaleY } = picture;
    scene.tweens.add({
      targets: picture,
      scaleX: scaleX * 1.18,
      scaleY: scaleY * 0.82,
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });

    // monety lecą do licznika na górze
    for (let i = 0; i < 8; i++) {
      const coin = scene.add.image(585, 482, 'coin').setDisplaySize(46, 46).setDepth(300);
      scene.tweens.add({
        targets: coin,
        x: 405,
        y: 50,
        delay: 500 + i * 90,
        duration: 520,
        ease: 'Back.in',
        onComplete: () => {
          coin.destroy();
          play('coin', 1 + i * 0.05);
          if (i < 7) return;
          refreshHud();
          burst(scene, 405, 50, 10, 70);
          play('sparkle');
        },
      });
    }
    say(prize ? 'Brawo! Masz nowe squishy!' : 'Brawo! Świetna robota!');
  });
}
