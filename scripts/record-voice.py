#!/usr/bin/env python3
"""Nagrywa głosem Zosi (macOS) wszystkie kwestie czytane w grze: public/voice/*.m4a.

Po dodaniu nowego tekstu w say(...) dopisz go tutaj i uruchom: python3 scripts/record-voice.py
"""
import pathlib, re, subprocess, tempfile, unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'voice'


def slug(text):  # tak samo liczy src/voice.ts
    plain = unicodedata.normalize('NFD', text.lower().replace('ł', 'l'))
    plain = ''.join(c for c in plain if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]+', '-', plain).strip('-')


def phrases():
    src = ROOT / 'src'
    squishy = re.findall(r"toy\('sq-[\w-]+',\s*'([^']+)'", (src / 'art' / 'squishy.ts').read_text())
    assert len(squishy) >= 60, f'znalazłem tylko {len(squishy)} nazw squishy'
    yield from re.findall(r"prompt: '([^']+)'", (src / 'games.ts').read_text())
    # stałe teksty w say('...'), także w wyborach typu a ? 'x' : 'y' i w listach losowych
    for path in src.rglob('*.ts'):
        for line in path.read_text().splitlines():
            if re.search(r'\b(say|speak)\(', line) and 'function' not in line:
                yield from (s for s in re.findall(r"'([^'\n]*[!?.…])'", line))
    yield from re.findall(r"ask: '([^']+)'", (src / 'scenes' / 'FishScene.ts').read_text())
    yield from re.findall(r"line: '([^']+[!?.])'", (src / 'pet.ts').read_text())
    yield from ('Jestem już duży!', 'Urosłem!')
    for name in ('Julka', 'Helka'):
        yield f'Cześć {name}!'
    for thing in ('bananów', 'marchewek', 'rybek', 'jabłek'):
        yield f'Ile jest {thing}?'
    for n in range(0, 41):
        yield str(n)
    for name in squishy:
        yield f'Squishy {name}! Ściśnij mnie!'
        yield f'Wow, rzadki squishy: {name}!'
        yield f'Masz nowego squishy: {name}!'
        yield f'Masz nowe squishy: {name}!'


OUT.mkdir(parents=True, exist_ok=True)
wanted = {slug(t): t for t in phrases()}
for old in OUT.glob('*.m4a'):
    if old.stem not in wanted:
        old.unlink()
with tempfile.TemporaryDirectory() as tmp:
    for key, text in wanted.items():
        target = OUT / f'{key}.m4a'
        if target.exists():
            continue
        aiff = pathlib.Path(tmp) / 'a.aiff'
        spoken = re.sub('squishy', 'skłiszi', text, flags=re.I)
        subprocess.run(['say', '-v', 'Zosia', '-r', '165', '-o', str(aiff), spoken], check=True)
        subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '32000', str(aiff), str(target)], check=True)
size = sum(f.stat().st_size for f in OUT.glob('*.m4a'))
print(len(wanted), 'kwestii,', size // 1024, 'KB')
