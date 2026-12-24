# Squishy Masters

Prosta gra przeglądarkowa: miasto, zadania, memory i squishy. Phaser 4 + TypeScript + Vite.

## Uruchomienie

```bash
npm install
npm run dev
```

## Publikacja na GitHub Pages

1. W repozytorium: Settings → Pages → Source: **GitHub Actions**.
2. Wypchnij zmiany na gałąź `main`. Workflow `.github/workflows/deploy.yml` zbuduje i opublikuje grę.

## Gdzie co zmieniać

- `src/config.ts`: trudność i wygląd awatarów
- `src/art/`: rysunki (SVG pisane w kodzie)
- `src/scenes/`: ekrany gry

## Dalsze etapy

Sklepy i ubieranie, gablota na squishy, głód i restauracja, kolejne minigry, dźwięki, ikona na ekranie (PWA).
