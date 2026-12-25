// Tu reguluje się trudność gry dla każdej z dziewczynek.
import type { Look } from './art/avatar';

export interface Difficulty {
  energyCost: number; // ile energii zabiera zadanie
  foodCost: number; // jak bardzo się po nim głodnieje
  reward: number; // ile monet daje zadanie
  squishyEvery: number; // co ile zadań dostaje się specjalne squishy
  taskDelayMs: [number, number]; // przerwa między zadaniami
  easy: boolean; // łagodniejszy atak squishy
  readAloud: boolean; // lektor na start (można przełączyć na ekranie wyboru)

  pairs: number; // memory: liczba par
  previewMs: number; // memory: ile czasu widać karty na początku
  mismatchMs: number; // memory: ile czasu widać źle dobraną parę

  poopGoal: number; // sprzątanie: ile kup zebrać
  poopLifeMs: number; // sprzątanie: po jakim czasie kupa znika (0 = nie znika)

  dodgeGoal: number; // przeszkody: ile ominąć
  dodgeSpeed: number; // przeszkody: prędkość
  dodgeEveryMs: number; // przeszkody: co ile się pojawiają
  dodgePenalty: number; // przeszkody: ile punktów zabiera zderzenie

  catchGoal: number; // łapanie: ile owoców
  catchSpeed: number; // łapanie: prędkość spadania
  catchEveryMs: number;
  catchRocks: boolean; // łapanie: czy spadają też kamienie

  simonStart: number; // melodia: długość na początku
  simonGoal: number; // melodia: długość na końcu
  simonStepMs: number;

  bubbles: number; // bańki: do ilu liczymy
  bubbleDrift: number; // bańki: jak mocno pływają

  scoops: number; // lody: ile gałek
  orders: number; // lody: ile zamówień
  orderShownMs: number; // lody: po jakim czasie wzór znika (0 = widać cały czas)

  oddRounds: number; // znajdź inne: ile rund
  oddItems: number; // znajdź inne: ile obrazków
  oddSubtle: boolean; // znajdź inne: różni się tylko mrugnięciem

  shapes: number; // kształty: ile naraz
  shapeRounds: number; // kształty: ile plansz
  shapeTricky: boolean; // kształty: podobne do siebie

  mazeCols: number; // labirynt: szerokość
  mazeRows: number; // labirynt: wysokość
  mazeRounds: number; // labirynt: ile plansz

  socks: number; // pranie: ile skarpetek
  sockColors: number; // pranie: ile koszy

  fishGoal: number; // łowienie: ile rybek
  fishKinds: number; // łowienie: ile kolorów
  fishSpeed: number; // łowienie: szybkość

  cupcakeOrders: number; // babeczki: ile zamówień
  cupcakeParts: number; // babeczki: 2 = krem i posypka, 3 = także papilotka
  cupcakeChoices: number; // babeczki: ile do wyboru

  dots: number; // kropki: ile na obrazek
  dotPictures: number; // kropki: ile obrazków

  missingItems: number; // co zniknęło: ile zabawek
  missingChoices: number; // co zniknęło: ile odpowiedzi
  missingRounds: number; // co zniknęło: ile rund
  missingLookMs: number; // co zniknęło: czas na zapamiętanie
  missingMix: boolean; // co zniknęło: zabawki zmieniają miejsca

  peekGoal: number; // a kuku: ile złapać
  peekEveryMs: number; // a kuku: co ile wyskakuje
  peekShowMs: number; // a kuku: jak długo widać
  peekTraps: boolean; // a kuku: czy wyskakują też pszczółki

  puzzleCols: number; // puzzle: kawałki w poziomie
  puzzleRows: number; // puzzle: kawałki w pionie
  puzzleRounds: number; // puzzle: ile obrazków

  patternRounds: number; // wzorki: ile rund

  countRounds: number; // liczenie: ile rund
  countMax: number; // liczenie: największa liczba
  countMath: boolean; // liczenie: dodawanie i odejmowanie
}

const easy: Difficulty = {
  energyCost: 15,
  foodCost: 15,
  reward: 30,
  squishyEvery: 2,
  taskDelayMs: [5000, 5000],
  easy: true,
  readAloud: true,
  pairs: 4,
  previewMs: 2500,
  mismatchMs: 1400,
  poopGoal: 6,
  poopLifeMs: 0,
  dodgeGoal: 5,
  dodgeSpeed: 260,
  dodgeEveryMs: 2400,
  dodgePenalty: 0,
  catchGoal: 8,
  catchSpeed: 230,
  catchEveryMs: 1300,
  catchRocks: false,
  simonStart: 2,
  simonGoal: 4,
  simonStepMs: 800,
  bubbles: 5,
  bubbleDrift: 12,
  scoops: 3,
  orders: 2,
  orderShownMs: 0,
  oddRounds: 4,
  oddItems: 8,
  oddSubtle: false,
  shapes: 3,
  shapeRounds: 2,
  shapeTricky: false,
  mazeCols: 5,
  mazeRows: 3,
  mazeRounds: 2,
  socks: 6,
  sockColors: 2,
  fishGoal: 5,
  fishKinds: 3,
  fishSpeed: 80,
  cupcakeOrders: 2,
  cupcakeParts: 2,
  cupcakeChoices: 3,
  dots: 5,
  dotPictures: 2,
  missingItems: 3,
  missingChoices: 3,
  missingRounds: 3,
  missingLookMs: 4000,
  missingMix: false,
  peekGoal: 6,
  peekEveryMs: 1300,
  peekShowMs: 2600,
  peekTraps: false,
  puzzleCols: 2,
  puzzleRows: 2,
  puzzleRounds: 2,
  patternRounds: 4,
  countRounds: 3,
  countMax: 3,
  countMath: false,
};

const hard: Difficulty = {
  energyCost: 25,
  foodCost: 20,
  reward: 30,
  squishyEvery: 3,
  taskDelayMs: [5000, 5000],
  easy: false,
  readAloud: false,
  pairs: 10,
  previewMs: 0,
  mismatchMs: 800,
  poopGoal: 12,
  poopLifeMs: 1700,
  dodgeGoal: 15,
  dodgeSpeed: 520,
  dodgeEveryMs: 1100,
  dodgePenalty: 1,
  catchGoal: 20,
  catchSpeed: 430,
  catchEveryMs: 700,
  catchRocks: true,
  simonStart: 3,
  simonGoal: 6,
  simonStepMs: 520,
  bubbles: 20,
  bubbleDrift: 36,
  scoops: 5,
  orders: 3,
  orderShownMs: 4000,
  oddRounds: 6,
  oddItems: 24,
  oddSubtle: true,
  shapes: 6,
  shapeRounds: 2,
  shapeTricky: true,
  mazeCols: 11,
  mazeRows: 6,
  mazeRounds: 2,
  socks: 16,
  sockColors: 5,
  fishGoal: 12,
  fishKinds: 6,
  fishSpeed: 210,
  cupcakeOrders: 4,
  cupcakeParts: 3,
  cupcakeChoices: 5,
  dots: 20,
  dotPictures: 2,
  missingItems: 5,
  missingChoices: 4,
  missingRounds: 5,
  missingLookMs: 4500,
  missingMix: true,
  peekGoal: 18,
  peekEveryMs: 620,
  peekShowMs: 1100,
  peekTraps: true,
  puzzleCols: 4,
  puzzleRows: 3,
  puzzleRounds: 1,
  patternRounds: 6,
  countRounds: 6,
  countMax: 20,
  countMath: true,
};

export type PlayerId = 'julka' | 'helka';

const base = { skin: '#ffd9b8', outfitStyle: 'dress' as const };

export const PLAYERS: Record<PlayerId, { name: string; look: Look; difficulty: Difficulty }> = {
  julka: {
    name: 'Julka',
    look: { ...base, hair: 'ponytail', hairColor: '#f2b84b', outfit: '#5bb8f5', shoes: '#ff6f91' },
    difficulty: hard,
  },
  helka: {
    name: 'Helka',
    look: { ...base, size: 0.82, hair: 'pigtails', hairColor: '#f2b84b', outfit: '#ff8fc0', shoes: '#a678e2' },
    difficulty: easy,
  },
};
