import Phaser from 'phaser';
import { PLAYERS, type PlayerId } from '../config';
import { alive, backdrop, popIn, sunburst } from '../fx';
import { installed, toggleFullscreen } from '../fullscreen';
import { FULL_H, FULL_W, hires } from '../res';
import { useClips } from '../clips';
import { muted, play, toggleMuted } from '../sound';
import { currentVoice, nextVoice, speak } from '../voice';
import { session } from '../state';
import { avatar } from '../texture';
import { button, label, panel, say } from '../ui';
import { today } from './PackScene';

declare const __VERSION__: string;

export class SelectScene extends Phaser.Scene {
  constructor() {
    super('select');
  }

  create() {
    hires(this);
    backdrop(this, 0xffd6e8);
    sunburst(this, 640, 440, 760, 0xffffff, 0.3);
    const title = label(this, 640, 80, 'Squishy Masters', 80).setColor('#ff5d8f').setStroke('#ffffff', 14);
    this.tweens.add({ targets: title, scale: 1.06, angle: { from: -1.5, to: 1.5 }, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    label(this, 640, 160, 'Kto gra?', 40);
    label(this, 640, 702, `wersja ${__VERSION__}`, 18).setAlpha(0.55);

    (Object.keys(PLAYERS) as PlayerId[]).forEach((id, i) => {
      const card = button(this, 390 + i * 500, 440, 360, 460, () => {
        session.load(id);
        say(`Cześć ${session.player.name}!`);
        // pierwszy raz danego dnia czeka prezent
        if (session.save.giftDay !== today()) this.scene.start('pack', { kind: 'gift', back: 'city' });
        else this.scene.start('city');
      });
      // na kartach widać aktualne ubranie każdej z dziewczynek
      session.load(id);
      const look = session.look();
      const girl = avatar(this, 0, -35, look, 'full', 240, 360);
      card.add(girl);
      alive(this, girl, () => look, 'full', 240, 360);
      popIn(this, [card], 0);
      card.add(label(this, 0, 185, PLAYERS[id].name, 48));

      // lektor: osobno dla każdej dziewczynki, przełącznik w rogu karty
      const state = () => (session.narrator ? '🗣️✔' : '🗣️✖');
      const toggle = button(this, 390 + i * 500 + 120, 255, 104, 70, () => {
        session.load(id);
        session.save.narrator = !session.narrator;
        session.persist();
        text.setText(state());
        paint();
        if (session.narrator) say('Będę ci czytać!');
      });
      const paint = () => {
        const bg = toggle.first as Phaser.GameObjects.Graphics;
        bg.clear().fillStyle(session.narrator ? 0xc8f7b0 : 0xeeeeee).fillRoundedRect(-52, -35, 104, 70, 24);
        bg.lineStyle(5, 0x4a3350).strokeRoundedRect(-52, -35, 104, 70, 24);
      };
      const text = label(this, 0, 0, state(), 32);
      toggle.add(text);
      paint();
    });

    ['sq-cat', 'sq-berry', 'sq-cloud'].forEach((key, i) => {
      const x = [120, 1160, 640][i];
      const y = [150, 150, 640][i];
      const sq = this.add.image(x, y, key).setDisplaySize(110, 110);
      this.tweens.add({ targets: sq, y: y - 16, duration: 900 + i * 150, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });

    // wybór głosu: kolejne dotknięcia przełączają polskie głosy z urządzenia
    const voice = button(this, 108, 660, 176, 80, () => {
      const chosen = nextVoice() ?? currentVoice();
      voiceName.setText(`🗣️ ${chosen?.name.split(' ')[0] ?? 'Głos'}`);
      speak('Cześć! Pobawimy się squishy?');
    });
    const voiceName = label(this, 0, 0, `🗣️ ${currentVoice()?.name.split(' ')[0] ?? 'Głos'}`, 30);
    voice.add(voiceName);
    // na iOS lektor gra z nagrań, więc nie ma czego wybierać
    voice.setVisible(!useClips);

    const sound = () => (muted() ? '🔇' : '🔊');
    const mute = button(this, 1215, 660, 90, 80, () => {
      toggleMuted();
      play('sparkle');
      icon.setText(sound());
    });
    const icon = label(this, 0, 0, sound(), 40);
    mute.add(icon);

    if (installed()) return;
    const full = button(this, 1105, 660, 90, 80, () => {});
    full.add(label(this, 0, 0, '⛶', 48));
    // przeglądarka pozwala na pełny ekran dopiero po puszczeniu palca
    full.on('pointerup', () => {
      if (!toggleFullscreen()) this.homeScreenHelp();
    });
  }

  /** iPhone nie ma przycisku pełnego ekranu: pokazujemy, jak dodać ikonę. */
  private homeScreenHelp() {
    const shade = this.add.rectangle(640, 360, FULL_W, FULL_H, 0x4a3350, 0.6).setInteractive();
    const box = this.add.container(640, 360, [
      panel(this, 0, 0, 900, 440),
      label(this, 0, -150, 'Pełny ekran na iPhonie', 48),
      label(this, 0, -60, '1. W Safari dotknij „Udostępnij” ⬆️', 34),
      label(this, 0, 0, '2. Wybierz „Do ekranu początkowego”', 34),
      label(this, 0, 60, '3. Uruchom grę z nowej ikony', 34),
      label(this, 0, 150, 'Dotknij, żeby zamknąć', 28),
    ]);
    shade.once('pointerup', () => {
      shade.destroy();
      box.destroy();
    });
  }
}
