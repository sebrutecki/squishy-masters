// Dźwięki generowane w przeglądarce, bez plików.
let ctx: AudioContext | undefined;

/** Wspólny kontekst dźwięku dla odgłosów i nagrań lektora. */
export const audio = () => (ctx ??= new AudioContext());

/**
 * iOS włącza dźwięk i lektora dopiero po puszczeniu palca (nie w chwili dotknięcia),
 * a przy wyciszonym telefonie milczy, dopóki nie poprosimy o tryb odtwarzania.
 */
export function unlockAudio() {
  const { audioSession } = navigator as Navigator & { audioSession?: { type: string } };
  if (audioSession) audioSession.type = 'playback';
  let awake = false;
  const wake = () => {
    if (!('AudioContext' in window)) return;
    ctx ??= new AudioContext();
    if (ctx.state === 'running') return;
    void ctx.resume();
    if (awake) return;
    awake = true;
    // cicha pętla nie pozwala iOS usypiać głośnika; budzenie go przycinało grę
    const source = ctx.createBufferSource();
    source.buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    source.loop = true;
    source.connect(ctx.destination);
    source.start();
    for (const name of Object.keys(SOUNDS) as SoundName[]) void render(name);
  };
  for (const type of ['touchend', 'pointerup', 'click']) document.addEventListener(type, wake, true);
}

export const muted = () => {
  try {
    return localStorage.getItem('squishy-masters:muted') === '1';
  } catch {
    return false;
  }
};

export function toggleMuted() {
  try {
    localStorage.setItem('squishy-masters:muted', muted() ? '0' : '1');
  } catch {
    // brak zapisu: nic nie zmieniamy
  }
}

interface Tone {
  f: number; // częstotliwość na początku
  to?: number; // częstotliwość na końcu (ślizg)
  at?: number; // start w sekundach
  len: number;
  wave?: OscillatorType | 'noise';
  vol?: number;
}

const note = (f: number, at = 0, len = 0.12): Tone => ({ f, at, len });

const SOUNDS = {
  tap: [{ f: 620, to: 420, len: 0.07 }],
  good: [note(660), note(880, 0.08), note(1320, 0.16, 0.16)],
  win: [note(523), note(659, 0.11), note(784, 0.22), note(1047, 0.33, 0.18), note(784, 0.5), note(1047, 0.6, 0.4)],
  coin: [{ f: 988, len: 0.06, wave: 'square', vol: 0.07 }, { f: 1319, at: 0.06, len: 0.18, wave: 'square', vol: 0.07 }],
  bump: [{ f: 220, to: 80, len: 0.22, wave: 'sawtooth', vol: 0.12 }],
  squish: [{ f: 420, to: 130, len: 0.16, wave: 'sine', vol: 0.3 }, { f: 900, len: 0.09, wave: 'noise', vol: 0.06 }],
  squeak: [{ f: 620, to: 1250, len: 0.13, wave: 'sine' }, { f: 1100, to: 800, at: 0.12, len: 0.1, wave: 'sine', vol: 0.12 }],
  boing: [{ f: 140, to: 620, len: 0.16, wave: 'sine', vol: 0.28 }, { f: 620, to: 240, at: 0.15, len: 0.28, wave: 'sine', vol: 0.18 }],
  pop: [{ f: 900, to: 180, len: 0.08, wave: 'sine', vol: 0.3 }],
  swoosh: [{ f: 1200, to: 300, len: 0.25, wave: 'noise', vol: 0.09 }],
  honk: [{ f: 392, len: 0.12, wave: 'square', vol: 0.06 }, { f: 494, at: 0.15, len: 0.16, wave: 'square', vol: 0.06 }],
  sparkle: [note(1568, 0, 0.08), note(2093, 0.05, 0.08), note(2637, 0.1, 0.18)],
  chirp: [{ f: 2200, to: 3200, len: 0.07, wave: 'sine', vol: 0.05 }, { f: 2500, to: 3400, at: 0.11, len: 0.08, wave: 'sine', vol: 0.05 }],
  eat: [0, 0.18, 0.36].map((at): Tone => ({ f: 500, at, len: 0.09, wave: 'noise', vol: 0.16 })),
  snore: [{ f: 90, to: 130, len: 0.6, wave: 'sawtooth', vol: 0.08 }, { f: 130, to: 70, at: 0.8, len: 0.7, wave: 'sawtooth', vol: 0.06 }],
  note0: [{ f: 392, len: 0.34 }],
  note1: [{ f: 494, len: 0.34 }],
  note2: [{ f: 587, len: 0.34 }],
  note3: [{ f: 784, len: 0.34 }],
} satisfies Record<string, Tone[]>;

export type SoundName = keyof typeof SOUNDS;

// Każdy odgłos składamy raz do gotowej próbki; w grze tylko ją odpalamy (mniej pracy dla telefonu).
const samples = new Map<SoundName, AudioBuffer>();
const rendering = new Set<SoundName>();

async function render(name: SoundName) {
  if (samples.has(name) || rendering.has(name) || !('OfflineAudioContext' in window)) return;
  rendering.add(name);
  const tones = SOUNDS[name] as Tone[];
  const rate = audio().sampleRate;
  const length = Math.max(...tones.map(({ at = 0, len }) => at + len)) + 0.02;
  const offline = new OfflineAudioContext(1, Math.ceil(rate * length), rate);

  for (const { f, to, at = 0, len, wave = 'triangle', vol = 0.18 } of tones) {
    const gain = offline.createGain();
    gain.gain.setValueAtTime(vol, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + len);
    gain.connect(offline.destination);

    if (wave === 'noise') {
      const buffer = offline.createBuffer(1, Math.ceil(rate * len), rate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const source = offline.createBufferSource();
      const filter = offline.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(f, at);
      if (to) filter.frequency.exponentialRampToValueAtTime(to, at + len);
      source.buffer = buffer;
      source.connect(filter).connect(gain);
      source.start(at);
      continue;
    }
    const osc = offline.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(f, at);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, at + len);
    osc.connect(gain);
    osc.start(at);
    osc.stop(at + len);
  }
  samples.set(name, await offline.startRendering());
  rendering.delete(name);
}

function start(name: SoundName, pitch: number) {
  const source = audio().createBufferSource();
  source.buffer = samples.get(name)!;
  source.playbackRate.value = pitch;
  source.connect(audio().destination);
  source.start();
}

/** pitch > 1 gra wyżej: przy rozciąganiu squishy. */
export function play(name: SoundName, pitch = 1) {
  if (muted() || !('AudioContext' in window)) return;
  ctx = audio();
  if (ctx.state !== 'running') void ctx.resume();
  if (samples.has(name)) start(name, pitch);
  else void render(name).then(() => samples.has(name) && start(name, pitch));
}
