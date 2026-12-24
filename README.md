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
- `src/items.ts`: rzeczy i ceny u fryzjera, w butiku i u jubilera
- `src/art/`: rysunki (SVG pisane w kodzie), w `squishy.ts` także ceny squishy
- `src/games.ts`: lista minigier i ich rotacja
- `src/attack.ts`: atak squishy (co ile minut: `ATTACK_EVERY_MS`)
- `src/art/room.ts`: rzeczy do urządzania pokoju i ich ceny
- `src/scenes/PackScene.ts`: paczki niespodzianki (`PACKS`) i codzienny prezent
- `src/voice.ts`, `src/sound.ts`, `src/fx.ts`: głos, odgłosy i efekty
- `src/scenes/`: ekrany gry

## Na ekranie głównym

Otwórz grę w przeglądarce na tablecie lub telefonie i wybierz „Dodaj do ekranu głównego”.
