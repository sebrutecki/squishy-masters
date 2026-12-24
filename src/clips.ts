// Na iOS wbudowany lektor urywa zdania i przycina grę (gryzie się z odgłosami),
// więc odtwarzamy gotowe nagrania (scripts/record-voice.py) tym samym mechanizmem co dźwięki.
import { audio } from './sound';

export const useClips =
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const buffers = new Map<string, Promise<AudioBuffer | undefined>>();
// zajęte od chwili wywołania, także gdy nagranie dopiero się wczytuje
let playing: { key: string; source?: AudioBufferSourceNode } | undefined;
let next: string | undefined; // jedno zdanie czeka, żeby nie ucinać poprzedniego

function load(key: string) {
  let buffer = buffers.get(key);
  if (!buffer) {
    buffer = fetch(`./voice/${key}.m4a`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('brak nagrania'))))
      .then((data) => audio().decodeAudioData(data))
      .catch(() => {
        buffers.delete(key);
        return undefined;
      });
    buffers.set(key, buffer);
  }
  return buffer;
}

async function start(key: string) {
  playing?.source?.stop();
  const turn: { key: string; source?: AudioBufferSourceNode } = { key };
  playing = turn;
  const done = () => {
    if (playing !== turn) return;
    playing = undefined;
    const waiting = next;
    next = undefined;
    if (waiting) void start(waiting);
  };
  const buffer = await load(key);
  if (playing !== turn) return;
  if (!buffer) return done();
  const source = audio().createBufferSource();
  source.buffer = buffer;
  source.connect(audio().destination);
  source.onended = done;
  turn.source = source;
  source.start();
}

export function playClip(text: string) {
  const key = slug(text);
  // liczby (liczenie baniek) zawsze od razu; zdania czekają na swoją kolej
  const number = /^\d+$/;
  if (playing && !number.test(key) && !number.test(playing.key)) {
    next = key;
    return;
  }
  next = undefined;
  void start(key);
}
