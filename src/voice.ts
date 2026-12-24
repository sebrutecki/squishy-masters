// Czytanie na głos: domyślnie kobiecy polski głos, z możliwością zmiany.
import { playClip, useClips } from './clips';

const FEMALE = ['zosia', 'zofia', 'paulina', 'agnieszka', 'ewa', 'maja', 'ola', 'google polski', 'female'];
const MALE = ['krzysztof', 'marek', 'adam', 'jacek', 'male'];
const KEY = 'squishy-masters:voice';

const supported = () => 'speechSynthesis' in window;

// Na iOS samo pobranie listy głosów potrafi przyciąć grę, więc pamiętamy ją.
let cache: SpeechSynthesisVoice[] = [];
if (supported()) {
  speechSynthesis.getVoices(); // lista ładuje się z opóźnieniem
  speechSynthesis.addEventListener?.('voiceschanged', () => (cache = []));
}

function rank(v: SpeechSynthesisVoice) {
  const name = v.name.toLowerCase();
  const female = FEMALE.some((f) => name.includes(f));
  const male = !female && MALE.some((m) => name.includes(m));
  const nicer = /premium|enhanced|natural|neural|ulepsz/.test(name) ? 1 : 0;
  return (female ? 4 : male ? 0 : 2) + nicer;
}

/** Polskie głosy z urządzenia, kobiece na początku. */
export function polishVoices() {
  if (!supported()) return [];
  if (!cache.length) {
    cache = speechSynthesis
      .getVoices()
      .filter((v) => v.lang.toLowerCase().startsWith('pl'))
      .sort((a, b) => rank(b) - rank(a));
  }
  return cache;
}

export function currentVoice(): SpeechSynthesisVoice | undefined {
  const voices = polishVoices();
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    // brak zapisu: bierzemy domyślny
  }
  return voices.find((v) => v.name === saved) ?? voices[0];
}

export function nextVoice() {
  const voices = polishVoices();
  const i = voices.findIndex((v) => v.name === currentVoice()?.name);
  const next = voices[(i + 1) % voices.length];
  try {
    if (next) localStorage.setItem(KEY, next.name);
  } catch {
    // brak zapisu: wybór zadziała tylko do zamknięcia gry
  }
  return next;
}

let waiting: number | undefined;

/** Mówi dopiero po chwili: dotknięcie i animacja zdążą się narysować, zanim Safari zajmie się głosem. */
export function speak(text: string) {
  if (useClips) return playClip(text);
  if (!supported()) return;
  window.clearTimeout(waiting);
  waiting = window.setTimeout(() => utter(text), 120);
}

function utter(text: string) {
  // cancel() bywa na iOS powolny, więc tylko gdy coś jeszcze mówi
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  // polski syntezator czytałby "squishy" po literach
  const u = new SpeechSynthesisUtterance(text.replace(/squishy/gi, 'skłiszi'));
  const voice = currentVoice();
  if (voice) u.voice = voice;
  u.lang = 'pl-PL';
  u.rate = 0.95;
  u.pitch = 1.15;
  speechSynthesis.speak(u);
}
