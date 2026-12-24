// Proste dźwięki generowane w przeglądarce, bez plików.
let ctx: AudioContext | undefined;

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

// [częstotliwość, start w sekundach, długość]
const SOUNDS = {
  tap: [[520, 0, 0.07]],
  good: [[660, 0, 0.1], [880, 0.09, 0.14]],
  win: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1047, 0.36, 0.3]],
  coin: [[988, 0, 0.07], [1319, 0.07, 0.18]],
  bump: [[150, 0, 0.18]],
  squish: [[300, 0, 0.08], [420, 0.06, 0.1]],
} satisfies Record<string, number[][]>;

export function play(name: keyof typeof SOUNDS) {
  if (muted() || !('AudioContext' in window)) return;
  ctx ??= new AudioContext();
  void ctx.resume();
  for (const [freq, start, length] of SOUNDS[name]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime + start;
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length);
  }
}
