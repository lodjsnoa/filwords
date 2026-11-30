/// <reference types="vite/client" />
import "./style.css";
import NOUN_DICTIONARY_DATA from "./data/ru-nouns.json";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready: () => void;
        expand: () => void;
        isVersionAtLeast?: (version: string) => boolean;
        disableVerticalSwipes?: () => void;
        HapticFeedback?: {
          impactOccurred?: (style: "light" | "medium" | "heavy" | "rigid" | "soft") => void;
        };
      };
    };
  }
}

const ROWS = 7;
const COLUMNS = 6;
const WORD_REPEAT_COOLDOWN = 12;
const MAX_LAYOUT_ATTEMPTS = 200;
const MAX_LAYOUT_CANDIDATES = 8;
const MAX_ALLOWED_DISTRACTORS = 2;
const PROGRESS_STORAGE_KEY = "filwords.current-progress.v1";
const DAILY_CHALLENGE_STORAGE_KEY = "filwords.daily-challenge.v2";
const MODE_STORAGE_KEY = "filwords.mode-hard.v1";
const COLORS = [
  "#8574aa", "#a86670", "#668bb5", "#bf8056", "#648a70", "#56888a",
  "#a66f91", "#8b7b62", "#6d78a3", "#8a6e5f", "#788c57", "#9372a0",
];
const EASY_WORD_LENGTH_PATTERNS = [
  [5, 5, 5, 5, 5, 5, 6, 6],
  [5, 5, 5, 5, 5, 5, 5, 7],
];
const EASY_HARD_WORD_LENGTH_PATTERN = [5, 5, 5, 5, 5, 5, 6, 6];
const NORMAL_WORD_LENGTH_PATTERNS = [
  [4, 6, 6, 6, 6, 7, 7],
  [5, 5, 6, 6, 6, 7, 7],
];
const NORMAL_HARD_WORD_LENGTH_PATTERN = [5, 5, 6, 6, 6, 7, 7];
const LONGER_WORD_LENGTH_PATTERNS = [
  [5, 6, 6, 6, 6, 6, 7],
  [6, 6, 6, 6, 6, 6, 6],
  [5, 5, 5, 6, 6, 7, 8],
  [4, 5, 6, 6, 6, 7, 8],
];
const LONGER_HARD_WORD_LENGTH_PATTERN = [6, 6, 6, 6, 6, 6, 6];
const ENDLESS_WORD_LENGTH_PATTERNS = [
  [8, 4, 5, 5, 6, 7, 7],
  [9, 4, 4, 5, 6, 7, 7],
  [8, 4, 4, 4, 5, 8, 9],
  [9, 4, 5, 5, 5, 7, 7],
];
const ENDLESS_HARD_WORD_LENGTH_PATTERN = [9, 9, 8, 4, 4, 4, 4];
type ThemeDefinition = { id: string; label: string; words: string[] };
const THEMES: ThemeDefinition[] = [
  {
    id: "winter",
    label: "Зима",
    words: [
      "зима", "снег", "шуба", "лыжи", "иней", "мороз", "вьюга", "холод", "каток",
      "санки", "шарф", "буран", "пурга", "стужа", "коньки", "снежок", "снежки",
      "зимний", "наледь", "ледник", "тёплый", "снегом", "снегам", "зимник",
      "снегирь", "снежный", "пуховик", "ледокол", "ледянка", "полозья", "варежки",
      "лыжник", "морозец", "гололёд", "ледяной", "катание", "снеговик", "снежинка",
      "сосулька", "снегопад", "заморозки", "снегоходы", "снегирями",
    ],
  },
  {
    id: "food",
    label: "Еда",
    words: [
      "торт", "хлеб", "каша", "сыр", "рыба", "соль", "соус", "кекс", "борщ", "ужин",
      "масло", "пицца", "салат", "сахар", "булка", "банан", "перец", "тесто", "пирог",
      "слива", "груша", "лимон", "ягода", "тосты", "яблоко", "огурец", "молоко",
      "компот", "творог", "сливки", "блинцы", "финики", "арахис", "гренки", "фасоль",
      "конфета", "морковь", "сметана", "варенье", "овсянка", "блинчик", "выпечка",
      "пирожки", "пельмени", "шоколад", "макароны", "клубника", "мандарин", "черника",
      "пирожное", "картошка", "ватрушка", "бутерброд", "мороженое", "запеканка",
      "сковорода",
    ],
  },
  {
    id: "animals",
    label: "Животные",
    words: [
      "утка", "слон", "волк", "лиса", "коза", "тигр", "гусь", "крот", "рысь", "белка",
      "кошка", "мышка", "кобра", "выдра", "песец", "хомяк", "лемур", "баран", "кабан",
      "собака", "корова", "кролик", "лошадь", "барсук", "свинья", "птенец", "белуга",
      "медведь", "пингвин", "бегемот", "верблюд", "носорог", "кенгуру", "дельфин",
      "белочка", "крокодил", "обезьяна", "черепаха", "ящерица", "антилопа", "бурундук",
      "динозавр", "щеночек", "слонёнок", "барсучок", "бобрёнок", "черепахи", "крокодилы",
      "динозавры", "обезьянка",
    ],
  },
  {
    id: "nature",
    label: "Природа",
    words: [
      "поле", "гора", "море", "река", "лист", "роща", "гроза", "гром", "берег", "ветер",
      "туман", "трава", "ягода", "земля", "ручей", "сосна", "осина", "шишка", "капля",
      "листва", "облако", "радуга", "камень", "поляна", "берёза", "родник", "грибок",
      "дождик", "лужица", "молния", "цветок", "восход", "клевер", "ландыш", "природа",
      "водопад", "бабочка", "рассвет", "дубрава", "черника", "листопад", "грозовой",
      "кустарник", "цветение", "водоросли", "насекомое", "подсолнух", "первоцвет",
    ],
  },
  {
    id: "travel",
    label: "Путешествия",
    words: [
      "путь", "мост", "порт", "такси", "рейс", "отель", "метро", "поезд", "улица",
      "город", "карта", "рынок", "берег", "паром", "шоссе", "билет", "вокзал", "автобус",
      "багаж", "туризм", "рюкзак", "мостик", "машина", "дорога", "трамвай", "самолёт",
      "поездка", "маршрут", "чемодан", "дорожка", "путёвка", "стоянка", "посадка",
      "таксист", "курорт", "водитель", "пароход", "аэропорт", "турникет", "каникулы",
      "тропинка", "кораблик", "гостиница", "экскурсия", "проводник", "остановка",
      "самолётик", "пассажир", "автобусный",
    ],
  },
];
const THEME_BY_ID = new Map<string, ThemeDefinition>();
const THEME_DICTIONARIES = new Map<string, Set<string>>();
const LEGACY_THEME_DICTIONARIES = new Map<string, Set<string>>();
for (const theme of THEMES) {
  THEME_BY_ID.set(theme.id, theme);
  const themeNouns = NOUN_DICTIONARY_DATA.themes.find(({ id }) => id === theme.id);
  if (!themeNouns) throw new Error(`No noun dictionary exists for theme: ${theme.id}`);
  LEGACY_THEME_DICTIONARIES.set(
    theme.id,
    new Set(theme.words
      .filter((word) => word.length >= 4 && word.length <= 9)
      .map((word) => word.toLocaleUpperCase("ru-RU"))),
  );
  THEME_DICTIONARIES.set(
    theme.id,
    new Set(themeNouns.words.map((word) => word.toLocaleUpperCase("ru-RU"))),
  );
}
const WORD_DICTIONARY = new Set(NOUN_DICTIONARY_DATA.words
  .map((word) => word.toLocaleUpperCase("ru-RU")));
const ALL_WORD_DICTIONARY = new Set([
  ...WORD_DICTIONARY,
  ...[...THEME_DICTIONARIES.values()].flatMap((dictionary) => [...dictionary]),
]);
const WORD_PREFIX_DICTIONARY = new Set([...ALL_WORD_DICTIONARY].flatMap((word) =>
  Array.from({ length: word.length - 1 }, (_, index) => word.slice(0, index + 1)),
));

type Cell = { letter: string; row: number; column: number; color: string };
type WordPath = { word: string; indices: number[]; color: string };
type Level = { words: WordPath[]; grid: Cell[]; isHard: boolean; themeId?: string };
type ColoredPath = { indices: number[]; color: string };
type ThemeSchedule = { levelNumber: number; themeId: string };
type PersistedProgress = {
  version: 1;
  levelNumber: number;
  hardLevelNumber: number;
  hardLevelsByDecade?: Record<string, number>;
  themeLevelsByDecade?: Record<string, ThemeSchedule>;
  wordLastUsedLevels?: Record<string, number>;
  level: Level | null;
  foundWords: string[];
  hintedIndex: number | null;
};
type PersistedDailyChallenge = {
  version: 1;
  date: string;
  level: Level;
  foundWords: string[];
  hintedIndex: number | null;
};
type PersistedModeProgress = {
  version: 1;
  boardNumber: number;
  level: Level | null;
  foundWords: string[];
  hintedIndex: number | null;
  wordLastUsedLevels?: Record<string, number>;
};
type RegularSessionSnapshot = {
  levelNumber: number;
  level: Level | null;
  foundWords: Set<string>;
  foundPaths: ColoredPath[];
  hintedIndex: number | null;
  lastUsedLevels: Map<string, number>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStoredCell(value: unknown, index: number): value is Cell {
  if (!isRecord(value)) return false;
  return typeof value.letter === "string"
    && [...value.letter].length === 1
    && value.row === Math.floor(index / COLUMNS)
    && value.column === index % COLUMNS
    && typeof value.color === "string"
    && /^#[\da-f]{6}$/i.test(value.color);
}

function isStoredWordPath(value: unknown): value is WordPath {
  if (!isRecord(value) || typeof value.word !== "string"
    || !Array.isArray(value.indices) || typeof value.color !== "string") {
    return false;
  }
  return value.word.length >= 4
    && value.word.length <= 9
    && value.indices.length === value.word.length
    && value.indices.every((index: unknown) =>
      typeof index === "number" && Number.isInteger(index)
      && index >= 0 && index < ROWS * COLUMNS,
    )
    && new Set(value.indices).size === value.indices.length
    && /^#[\da-f]{6}$/i.test(value.color);
}

function isStoredLevel(value: unknown): value is Level {
  if (!isRecord(value) || typeof value.isHard !== "boolean"
    || (value.themeId !== undefined
      && (typeof value.themeId !== "string" || !THEME_BY_ID.has(value.themeId)
        || value.isHard))
    || !Array.isArray(value.grid) || value.grid.length !== ROWS * COLUMNS
    || !value.grid.every(isStoredCell)
    || !Array.isArray(value.words) || value.words.length === 0
    || !value.words.every(isStoredWordPath)) {
    return false;
  }

  const grid = value.grid as Cell[];
  const words = value.words as WordPath[];
  const themeDictionary = typeof value.themeId === "string"
    ? THEME_DICTIONARIES.get(value.themeId)
    : undefined;
  const legacyThemeDictionary = typeof value.themeId === "string"
    ? LEGACY_THEME_DICTIONARIES.get(value.themeId)
    : undefined;
  if (value.themeId !== undefined
    && (!themeDictionary || words.some(({ word }) =>
      !themeDictionary.has(word) && !legacyThemeDictionary?.has(word),
    ))) {
    return false;
  }
  const occupiedCells = new Set<number>();
  const uniqueWords = new Set<string>();

  for (const path of words) {
    if (uniqueWords.has(path.word)) return false;
    uniqueWords.add(path.word);
    for (let position = 0; position < path.indices.length; position += 1) {
      const index = path.indices[position];
      const cell = grid[index];
      if (occupiedCells.has(index) || cell.letter !== path.word[position]
        || cell.color !== path.color
        || (position > 0 && !getNeighbors(path.indices[position - 1]).includes(index))) {
        return false;
      }
      occupiedCells.add(index);
    }
  }
  return occupiedCells.size === ROWS * COLUMNS;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item): item is string => typeof item === "string");
}

function isStoredHardLevels(value: unknown): value is Record<string, number> {
  if (!isRecord(value)) return false;
  return Object.entries(value).every(([decadeKey, hardLevelNumber]) => {
    const decade = Number(decadeKey);
    if (!Number.isSafeInteger(decade) || decade < 0 || String(decade) !== decadeKey
      || typeof hardLevelNumber !== "number" || !Number.isSafeInteger(hardLevelNumber)) {
      return false;
    }

    const firstLevel = decade * 10 + 1;
    const firstHardLevel = decade === 0 ? firstLevel + 1 : firstLevel;
    return hardLevelNumber >= firstHardLevel && hardLevelNumber <= firstLevel + 9;
  });
}

function isStoredThemeSchedules(value: unknown): value is Record<string, ThemeSchedule> {
  if (!isRecord(value)) return false;
  return Object.entries(value).every(([decadeKey, schedule]) => {
    const decade = Number(decadeKey);
    if (!Number.isSafeInteger(decade) || decade < 0 || String(decade) !== decadeKey
      || !isRecord(schedule) || typeof schedule.levelNumber !== "number"
      || !Number.isSafeInteger(schedule.levelNumber) || typeof schedule.themeId !== "string"
      || !THEME_BY_ID.has(schedule.themeId)) {
      return false;
    }

    const firstLevel = decade * 10 + 1;
    return schedule.levelNumber >= firstLevel && schedule.levelNumber <= firstLevel + 9;
  });
}

function isStoredWordHistory(
  value: unknown,
  currentLevelNumber: number,
): value is Record<string, number> {
  if (!isRecord(value)) return false;
  return Object.entries(value).every(([word, lastUsedLevel]) =>
    /^[А-ЯЁа-яё]{4,9}$/.test(word)
    && typeof lastUsedLevel === "number"
    && Number.isSafeInteger(lastUsedLevel)
    && lastUsedLevel >= 1
    && lastUsedLevel <= currentLevelNumber,
  );
}

function isPersistedProgress(value: unknown): value is PersistedProgress {
  if (!isRecord(value)) return false;

  const levelNumber = value.levelNumber;
  const hardLevelNumber = value.hardLevelNumber;
  const level = value.level;
  const foundWords = value.foundWords;
  const hintedIndex = value.hintedIndex;
  const hardLevels = value.hardLevelsByDecade;
  const themeLevels = value.themeLevelsByDecade;
  if (value.version !== 1
    || typeof levelNumber !== "number" || !Number.isSafeInteger(levelNumber) || levelNumber < 1
    || typeof hardLevelNumber !== "number" || !Number.isSafeInteger(hardLevelNumber)
    || !isStringArray(foundWords) || new Set(foundWords).size !== foundWords.length
    || (level !== null && !isStoredLevel(level))
    || (hintedIndex !== null
      && (typeof hintedIndex !== "number" || !Number.isInteger(hintedIndex)
        || hintedIndex < 0 || hintedIndex >= ROWS * COLUMNS))) {
    return false;
  }

  if ((hardLevels !== undefined && !isStoredHardLevels(hardLevels))
    || (themeLevels !== undefined && !isStoredThemeSchedules(themeLevels))
    || (value.wordLastUsedLevels !== undefined
      && !isStoredWordHistory(value.wordLastUsedLevels, levelNumber))) {
    return false;
  }

  const decadeStart = Math.floor((levelNumber - 1) / 10) * 10 + 1;
  const firstHardLevel = decadeStart === 1 ? 2 : decadeStart;
  if (hardLevelNumber < firstHardLevel || hardLevelNumber > decadeStart + 9) {
    return false;
  }
  const currentDecade = Math.floor((levelNumber - 1) / 10);
  if (hardLevels !== undefined
    && hardLevels[String(currentDecade)] !== undefined
    && hardLevels[String(currentDecade)] !== hardLevelNumber) {
    return false;
  }

  if (hardLevels !== undefined && themeLevels !== undefined) {
    for (const [decadeKey, schedule] of Object.entries(themeLevels)) {
      if (hardLevels[decadeKey] === schedule.levelNumber) return false;
    }
  }
  if (themeLevels !== undefined) {
    const currentSchedule = themeLevels[String(currentDecade)];
    if (currentSchedule && currentSchedule.levelNumber === hardLevelNumber) return false;
    if (currentSchedule && currentSchedule.levelNumber === levelNumber
      && level !== null && level.themeId !== currentSchedule.themeId) {
      return false;
    }
    if (level !== null && level.themeId !== undefined
      && (!currentSchedule || currentSchedule.levelNumber !== levelNumber
        || currentSchedule.themeId !== level.themeId)) {
      return false;
    }
  }

  if (level === null) {
    return foundWords.length === 0 && hintedIndex === null;
  }

  return level.isHard === (levelNumber === hardLevelNumber)
    && foundWords.every((word) => level.words.some((path) => path.word === word));
}

function isPersistedDailyChallenge(value: unknown, date: string): value is PersistedDailyChallenge {
  if (!isRecord(value) || value.version !== 1 || value.date !== date
    || !isStoredLevel(value.level) || !value.level.isHard || value.level.themeId !== undefined
    || !isStringArray(value.foundWords)
    || new Set(value.foundWords).size !== value.foundWords.length) {
    return false;
  }
  const savedLevel = value.level;
  const foundWords = value.foundWords;
  return foundWords.every((word) => savedLevel.words.some((path) => path.word === word))
    && (value.hintedIndex === null
      || (typeof value.hintedIndex === "number" && Number.isInteger(value.hintedIndex)
        && value.hintedIndex >= 0 && value.hintedIndex < ROWS * COLUMNS));
}

function isPersistedModeProgress(value: unknown): value is PersistedModeProgress {
  if (!isRecord(value) || value.version !== 1
    || typeof value.boardNumber !== "number" || !Number.isSafeInteger(value.boardNumber)
    || value.boardNumber < 1) {
    return false;
  }

  const level = value.level;
  const foundWords = value.foundWords;
  const hintedIndex = value.hintedIndex;
  if (!isStringArray(foundWords) || new Set(foundWords).size !== foundWords.length
    || (level !== null && !isStoredLevel(level))
    || (hintedIndex !== null
      && (typeof hintedIndex !== "number" || !Number.isInteger(hintedIndex)
        || hintedIndex < 0 || hintedIndex >= ROWS * COLUMNS))
    || (value.wordLastUsedLevels !== undefined
      && !isStoredWordHistory(value.wordLastUsedLevels, value.boardNumber))) {
    return false;
  }

  if (level === null) return foundWords.length === 0 && hintedIndex === null;
  return foundWords.every((word) => level.words.some((path) => path.word === word));
}

function loadProgress(): PersistedProgress | null {
  try {
    const stored = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (stored === null) return null;
    const parsed: unknown = JSON.parse(stored);
    if (isPersistedProgress(parsed)) return parsed;
    console.error("Saved Filwords progress is invalid; starting a new game.");
    return null;
  } catch (error) {
    console.error("Unable to load Filwords progress.", error);
    return null;
  }
}

function loadDailyChallenge(date: string): PersistedDailyChallenge | null {
  try {
    const stored = window.localStorage.getItem(DAILY_CHALLENGE_STORAGE_KEY);
    if (stored === null) return null;
    const parsed: unknown = JSON.parse(stored);
    if (isRecord(parsed) && parsed.date !== date) return null;
    if (isPersistedDailyChallenge(parsed, date)) return parsed;
    console.error("Saved Filwords daily challenge is invalid.");
    return null;
  } catch (error) {
    console.error("Unable to load Filwords daily challenge.", error);
    return null;
  }
}

function loadModeProgress(): PersistedModeProgress | null {
  try {
    const stored = window.localStorage.getItem(MODE_STORAGE_KEY);
    if (stored === null) return null;
    const parsed: unknown = JSON.parse(stored);
    if (isPersistedModeProgress(parsed)) return parsed;
    console.error("Saved Filwords mode progress is invalid; starting a new board.");
    return null;
  } catch (error) {
    console.error("Unable to load Filwords mode progress.", error);
    return null;
  }
}

const restoredProgress = loadProgress();
const startScreen = getElement<HTMLElement>("start-screen");
const gameScreen = getElement<HTMLElement>("game-screen");
const levelTimeline = getElement<HTMLDivElement>("level-timeline");
const previousLevelNumber = getElement<HTMLSpanElement>("previous-level-number");
const currentLevelNumber = getElement<HTMLSpanElement>("current-level-number");
const nextLevelNumber = getElement<HTMLSpanElement>("next-level-number");
const startButton = getElement<HTMLButtonElement>("start-button");
const startActionLabel = getElement<HTMLSpanElement>("start-action-label");
const startProgress = getElement<HTMLParagraphElement>("start-progress");
const startHardBadge = getElement<HTMLSpanElement>("start-hard-badge");
const startThemeBadge = getElement<HTMLSpanElement>("start-theme-badge");
const dailyButton = getElement<HTMLButtonElement>("daily-button");
const homeButton = getElement<HTMLButtonElement>("home-button");
const nextLevelButton = getElement<HTMLButtonElement>("next-level-button");
const continueArea = getElement<HTMLDivElement>("continue-area");
const continueHardBadge = getElement<HTMLSpanElement>("continue-hard-badge");
const continueThemeBadge = getElement<HTMLSpanElement>("continue-theme-badge");
const board = getElement<HTMLDivElement>("board");
const connectionsElement = document.getElementById("connections");
if (!(connectionsElement instanceof SVGSVGElement)) throw new Error("Missing required SVG: #connections");
const connections = connectionsElement;
const wordPreview = getElement<HTMLSpanElement>("word-preview");
const themeDisplay = getElement<HTMLDivElement>("theme-display");
const gameActions = getElement<HTMLDivElement>("game-actions");
const hintButton = getElement<HTMLButtonElement>("hint-button");
const progressDisplay = getElement<HTMLDivElement>("progress-display");
const foundCountLabel = getElement<HTMLSpanElement>("found-count");
const levelLabel = getElement<HTMLDivElement>("level-label");
const gameLevelPrefix = getElement<HTMLSpanElement>("game-level-prefix");
const gameLevel = getElement<HTMLSpanElement>("game-level");
const modeHardButton = getElement<HTMLButtonElement>("mode-hard-button");

let isEndlessMode = false;
let modeWordDictionary: Set<string> | null = null;
let modePrefixDictionary: Set<string> | null = null;


let levelNumber = restoredProgress?.levelNumber ?? 1;
let level: Level | null = restoredProgress?.level ?? null;
let selectedIndices: number[] = [];
let foundWords = new Set(restoredProgress?.foundWords ?? []);
let foundPaths: ColoredPath[] = level
  ? level.words
    .filter(({ word }) => foundWords.has(word))
    .map(({ indices, color }) => ({ indices, color }))
  : [];
let hintedIndex = restoredProgress?.hintedIndex ?? null;
const lastUsedLevel = new Map<string, number>(
  Object.entries(restoredProgress?.wordLastUsedLevels ?? {}),
);
level?.words.forEach(({ word }) => lastUsedLevel.set(word, levelNumber));
let selectionColor = COLORS[0];
let pointerIsDown = false;
let completionTimer: number | undefined;
let dailyButtonRefreshTimer: number | undefined;
let isDailyChallenge = false;
let dailyChallengeDate = "";
let regularSessionSnapshot: RegularSessionSnapshot | null = null;
let randomSource = Math.random;
const hardLevelByDecade = new Map<number, number>();
Object.entries(restoredProgress?.hardLevelsByDecade ?? {}).forEach(([decade, hardLevel]) => {
  hardLevelByDecade.set(Number(decade), hardLevel);
});
const themeLevelByDecade = new Map<number, ThemeSchedule>();
Object.entries(restoredProgress?.themeLevelsByDecade ?? {}).forEach(([decade, schedule]) => {
  themeLevelByDecade.set(Number(decade), schedule);
});
if (restoredProgress) {
  hardLevelByDecade.set(Math.floor((levelNumber - 1) / 10), restoredProgress.hardLevelNumber);
}

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker
      .register(new URL("sw.js", document.baseURI).href)
      .catch((error: unknown) => console.error("Unable to register Filwords offline support.", error));
  });
}

let telegramWebAppInitialized = false;

function initializeTelegramWebApp(): void {
  const webApp = window.Telegram?.WebApp;
  if (!webApp || telegramWebAppInitialized) return;
  telegramWebAppInitialized = true;
  webApp.ready();
  webApp.expand();
  webApp.disableVerticalSwipes?.();
}

document.getElementById("telegram-web-app-script")
  ?.addEventListener("load", initializeTelegramWebApp, { once: true });
window.addEventListener("load", initializeTelegramWebApp, { once: true });
initializeTelegramWebApp();

startButton.addEventListener("click", startGame);
dailyButton.addEventListener("click", startDailyChallenge);
modeHardButton.addEventListener("click", () => void startHardMode());
homeButton.addEventListener("click", showHome);
nextLevelButton.addEventListener("click", advanceLevel);
hintButton.addEventListener("click", revealHint);
board.addEventListener("pointerdown", onPointerDown);
document.addEventListener("pointermove", onPointerMove);
document.addEventListener("pointerup", onPointerUp);
document.addEventListener("pointercancel", onPointerUp);
document.addEventListener("touchmove", onTouchMove, { passive: false });
window.addEventListener("resize", drawConnections);
updateStartLevelIndicator();
updateDailyButton();
scheduleDailyButtonRefresh();
window.addEventListener("focus", updateDailyButton);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateDailyButton();
});

function getElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing required element: #${id}`);
  return element as T;
}

function updateStartLevelIndicator(): void {
  const previousLevel = levelNumber - 1;
  const isHard = isHardLevel(levelNumber);
  const theme = level
    ? level.themeId ? THEME_BY_ID.get(level.themeId) : undefined
    : getThemeForLevel(levelNumber);
  previousLevelNumber.textContent = previousLevel > 0 ? String(previousLevel) : "Старт";
  currentLevelNumber.textContent = `Уровень ${levelNumber}`;
  nextLevelNumber.textContent = String(levelNumber + 1);
  levelTimeline.classList.toggle("is-first-level", previousLevel === 0);
  const stage = getLevelStage(levelNumber);
  for (const stageId of ["easy", "normal", "long", "endless"]) {
    levelTimeline.classList.toggle(`is-stage-${stageId}`, stage === stageId);
  }
  levelTimeline.setAttribute(
    "aria-label",
    previousLevel > 0
      ? `Предыдущий уровень ${previousLevel}, текущий уровень ${levelNumber}, следующий уровень ${levelNumber + 1}`
      : `Начало, текущий уровень ${levelNumber}, следующий уровень ${levelNumber + 1}`,
  );
  startActionLabel.textContent = level ? "Продолжить" : "Начать";
  startProgress.classList.toggle("hidden", !level);
  if (level) {
    startProgress.textContent = `Найдено ${foundWords.size}/${level.words.length}`;
  }
  startButton.classList.toggle("is-hard", isHard);
  startButton.classList.toggle("is-theme", Boolean(theme));
  startHardBadge.classList.toggle("hidden", !isHard);
  startThemeBadge.textContent = theme ? `Тематика: ${theme.label}` : "";
  startThemeBadge.classList.toggle("hidden", !theme);
}

function getDailyChallengeDate(): string {
  const resetPeriod = new Date();
  if (resetPeriod.getHours() < 12) resetPeriod.setDate(resetPeriod.getDate() - 1);
  const year = resetPeriod.getFullYear();
  const month = String(resetPeriod.getMonth() + 1).padStart(2, "0");
  const day = String(resetPeriod.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function updateDailyButton(): void {
  const challenge = loadDailyChallenge(getDailyChallengeDate());
  const isComplete = challenge !== null && challenge.foundWords.length === challenge.level.words.length;
  dailyButton.textContent = "Задание дня";
  dailyButton.classList.toggle("is-complete", isComplete);
}

function scheduleDailyButtonRefresh(): void {
  if (dailyButtonRefreshTimer !== undefined) window.clearTimeout(dailyButtonRefreshTimer);
  const now = new Date();
  const nextReset = new Date(now);
  nextReset.setHours(12, 0, 0, 0);
  if (nextReset <= now) nextReset.setDate(nextReset.getDate() + 1);
  dailyButtonRefreshTimer = window.setTimeout(() => {
    updateDailyButton();
    scheduleDailyButtonRefresh();
  }, nextReset.getTime() - now.getTime() + 50);
}

function withSeededRandom<T>(seedText: string, callback: () => T): T {
  let seed = 2166136261;
  for (const character of seedText) {
    seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
  }

  let state = seed >>> 0;
  const previousRandomSource = randomSource;
  randomSource = () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  try {
    return callback();
  } finally {
    randomSource = previousRandomSource;
  }
}

function generateDailyLevel(date: string): Level {
  const previousLevelNumber = levelNumber;
  const previousWordHistory = new Map(lastUsedLevel);
  levelNumber = 100;
  lastUsedLevel.clear();
  try {
    return withSeededRandom(date, () => generateLevel(true, undefined, true));
  } finally {
    levelNumber = previousLevelNumber;
    lastUsedLevel.clear();
    previousWordHistory.forEach((lastLevel, word) => lastUsedLevel.set(word, lastLevel));
  }
}

function isHardLevel(number: number): boolean {
  const decade = Math.floor((number - 1) / 10);
  let hardLevel = hardLevelByDecade.get(decade);
  if (hardLevel === undefined) {
    const firstLevel = decade * 10 + 1;
    const firstCandidate = decade === 0 ? firstLevel + 1 : firstLevel;
    const lastCandidate = firstLevel + 9;
    hardLevel = firstCandidate
      + Math.floor(randomSource() * (lastCandidate - firstCandidate + 1));
    hardLevelByDecade.set(decade, hardLevel);
  }
  return number === hardLevel;
}

function getThemeForLevel(number: number): ThemeDefinition | undefined {
  const decade = Math.floor((number - 1) / 10);
  let schedule = themeLevelByDecade.get(decade);
  if (!schedule) {
    const hardLevel = hardLevelByDecade.get(decade);
    if (hardLevel === undefined) {
      throw new Error("Cannot schedule a theme before the hard level is selected");
    }

    const firstLevel = decade * 10 + 1;
    const availableLevels = Array.from({ length: 10 }, (_, index) => firstLevel + index)
      .filter((levelNumber) => levelNumber >= number && levelNumber !== hardLevel);
    if (availableLevels.length === 0) return undefined;

    const levelNumber = availableLevels[Math.floor(randomSource() * availableLevels.length)];
    const previousThemeId = themeLevelByDecade.get(decade - 1)?.themeId;
    const availableThemes = THEMES.filter((candidate) => candidate.id !== previousThemeId);
    const theme = availableThemes[Math.floor(randomSource() * availableThemes.length)];
    schedule = { levelNumber, themeId: theme.id };
    themeLevelByDecade.set(decade, schedule);
  }

  if (schedule.levelNumber !== number) return undefined;
  const theme = THEME_BY_ID.get(schedule.themeId);
  if (!theme) throw new Error(`Unknown scheduled theme: ${schedule.themeId}`);
  return theme;
}

function getLevelStage(number: number): "easy" | "normal" | "long" | "endless" {
  if (number <= 15) return "easy";
  if (number <= 35) return "normal";
  if (number <= 85) return "long";
  return "endless";
}

function getWordLengthPatterns(number: number, isHard: boolean): number[][] {
  if (number <= 15) {
    return isHard ? [EASY_HARD_WORD_LENGTH_PATTERN] : EASY_WORD_LENGTH_PATTERNS;
  }
  if (number <= 35) {
    return isHard ? [NORMAL_HARD_WORD_LENGTH_PATTERN] : NORMAL_WORD_LENGTH_PATTERNS;
  }
  if (number <= 85) {
    return isHard ? [LONGER_HARD_WORD_LENGTH_PATTERN] : LONGER_WORD_LENGTH_PATTERNS;
  }
  return isHard ? [ENDLESS_HARD_WORD_LENGTH_PATTERN] : ENDLESS_WORD_LENGTH_PATTERNS;
}

function saveProgress(): void {
  const decade = Math.floor((levelNumber - 1) / 10);
  const hardLevelNumber = hardLevelByDecade.get(decade);
  if (hardLevelNumber === undefined) {
    console.error("Unable to save Filwords progress before the hard level is selected.");
    return;
  }

  const progress: PersistedProgress = {
    version: 1,
    levelNumber,
    hardLevelNumber,
    hardLevelsByDecade: Object.fromEntries(hardLevelByDecade),
    themeLevelsByDecade: Object.fromEntries(themeLevelByDecade),
    wordLastUsedLevels: Object.fromEntries(lastUsedLevel),
    level,
    foundWords: [...foundWords],
    hintedIndex,
  };
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error("Unable to save Filwords progress.", error);
  }
}

function saveDailyChallenge(): void {
  if (!isDailyChallenge || !level) return;
  const challenge: PersistedDailyChallenge = {
    version: 1,
    date: dailyChallengeDate,
    level,
    foundWords: [...foundWords],
    hintedIndex,
  };
  try {
    window.localStorage.setItem(DAILY_CHALLENGE_STORAGE_KEY, JSON.stringify(challenge));
  } catch (error) {
    console.error("Unable to save Filwords daily challenge.", error);
  }
}

function saveModeProgress(): void {
  if (!isEndlessMode || !level) return;
  const progress: PersistedModeProgress = {
    version: 1,
    boardNumber: levelNumber,
    level,
    foundWords: [...foundWords],
    hintedIndex,
    wordLastUsedLevels: Object.fromEntries(lastUsedLevel),
  };
  try {
    window.localStorage.setItem(MODE_STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error("Unable to save Filwords mode progress.", error);
  }
}

function saveActiveProgress(): void {
  if (isEndlessMode) saveModeProgress();
  else if (isDailyChallenge) saveDailyChallenge();
  else saveProgress();
}

function startGame(): void {
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  if (!level) {
    createLevel();
  } else {
    renderLevel();
  }
  drawConnections();
}

function startDailyChallenge(): void {
  const date = getDailyChallengeDate();
  const challenge = loadDailyChallenge(date);
  const dailyLevel = challenge?.level ?? generateDailyLevel(date);
  regularSessionSnapshot = {
    levelNumber,
    level,
    foundWords,
    foundPaths,
    hintedIndex,
    lastUsedLevels: new Map(lastUsedLevel),
  };
  isDailyChallenge = true;
  dailyChallengeDate = date;
  levelNumber = 100;
  level = dailyLevel;
  foundWords = new Set(challenge?.foundWords ?? []);
  foundPaths = level.words
    .filter(({ word }) => foundWords.has(word))
    .map(({ indices, color }) => ({ indices, color }));
  hintedIndex = challenge?.hintedIndex ?? null;
  selectedIndices = [];
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  renderLevel();
  drawConnections();
}

async function loadModeDictionaries(): Promise<void> {
  if (modeWordDictionary) return;
  const module = await import("./data/ru-word-forms.json");
  const forms = (module.default as { forms: string[] }).forms;
  const dictionary = new Set(forms.map((word) => word.toLocaleUpperCase("ru-RU")));
  modeWordDictionary = dictionary;
  modePrefixDictionary = new Set([...dictionary].flatMap((word) =>
    Array.from({ length: word.length - 1 }, (_, index) => word.slice(0, index + 1)),
  ));
}

async function startHardMode(): Promise<void> {
  if (isEndlessMode) return;
  try {
    await loadModeDictionaries();
  } catch (error) {
    console.error("Unable to load the hard mode dictionary.", error);
    return;
  }

  saveProgress();
  pointerIsDown = false;
  clearSelection();
  isEndlessMode = true;
  lastUsedLevel.clear();

  const stored = loadModeProgress();
  if (stored) {
    levelNumber = stored.boardNumber;
    level = stored.level;
    foundWords = new Set(stored.foundWords);
    hintedIndex = stored.hintedIndex;
    Object.entries(stored.wordLastUsedLevels ?? {}).forEach(([word, lastLevel]) => {
      lastUsedLevel.set(word, lastLevel);
    });
  } else {
    levelNumber = 1;
    level = null;
    foundWords = new Set();
    hintedIndex = null;
  }

  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  if (level) {
    renderLevel();
  } else {
    createModeLevel();
  }
  drawConnections();
}

function exitHardMode(): void {
  saveModeProgress();
  isEndlessMode = false;
  const restored = loadProgress();
  levelNumber = restored?.levelNumber ?? 1;
  level = restored?.level ?? null;
  foundWords = new Set(restored?.foundWords ?? []);
  hintedIndex = restored?.hintedIndex ?? null;
  foundPaths = level
    ? level.words
      .filter(({ word }) => foundWords.has(word))
      .map(({ indices, color }) => ({ indices, color }))
    : [];
  lastUsedLevel.clear();
  Object.entries(restored?.wordLastUsedLevels ?? {}).forEach(([word, lastLevel]) => {
    lastUsedLevel.set(word, lastLevel);
  });
}

function showHome(): void {
  pointerIsDown = false;
  clearSelection();
  if (isEndlessMode) exitHardMode();
  else if (isDailyChallenge) restoreRegularSession();
  startScreen.classList.remove("hidden");
  gameScreen.classList.add("hidden");
  updateStartLevelIndicator();
  updateDailyButton();
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    startScreen.animate(
      [
        { opacity: 0, transform: "translateY(5px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 180, easing: "ease-out" },
    );
  }
}

function restoreRegularSession(): void {
  saveDailyChallenge();
  const snapshot = regularSessionSnapshot;
  if (!snapshot) throw new Error("Cannot exit the daily challenge without a saved regular session");
  levelNumber = snapshot.levelNumber;
  level = snapshot.level;
  foundWords = snapshot.foundWords;
  foundPaths = snapshot.foundPaths;
  hintedIndex = snapshot.hintedIndex;
  lastUsedLevel.clear();
  snapshot.lastUsedLevels.forEach((lastLevel, word) => lastUsedLevel.set(word, lastLevel));
  regularSessionSnapshot = null;
  isDailyChallenge = false;
  dailyChallengeDate = "";
  gameScreen.classList.remove("is-daily");
}

function createLevel(): void {
  foundWords = new Set();
  foundPaths = [];
  selectedIndices = [];
  hintedIndex = null;
  const isHard = isHardLevel(levelNumber);
  const theme = getThemeForLevel(levelNumber);
  if (isHard && theme) throw new Error("A themed level cannot also be a hard level");
  level = generateLevel(isHard, theme);
  renderLevel();
  saveProgress();
}

function createModeLevel(): void {
  foundWords = new Set();
  foundPaths = [];
  selectedIndices = [];
  hintedIndex = null;
  level = generateLevel(true);
  renderLevel();
  saveModeProgress();
}

function generateLevel(isHard: boolean, theme?: ThemeDefinition, stableWordOrder = false): Level {
  const dictionary = theme
    ? THEME_DICTIONARIES.get(theme.id)
    : isEndlessMode
      ? modeWordDictionary
      : WORD_DICTIONARY;
  if (!dictionary) throw new Error(`No word dictionary exists for theme: ${theme?.id}`);
  const candidates = [...dictionary].sort(stableWordOrder
    ? (first, second) => first < second ? -1 : first > second ? 1 : 0
    : (first, second) => first.localeCompare(second, "ru-RU"));
  const patterns = isEndlessMode
    ? [ENDLESS_HARD_WORD_LENGTH_PATTERN]
    : getWordLengthPatterns(levelNumber, isHard);
  let availableByLength = new Map<number, string[]>();
  let firstWordSet: string[] | null = null;
  let allowRepeatedFirstLetters = false;
  for (let minimumRepeatGap = WORD_REPEAT_COOLDOWN; minimumRepeatGap >= 0; minimumRepeatGap -= 1) {
    availableByLength = new Map<number, string[]>();
    for (let wordLength = 4; wordLength <= 9; wordLength += 1) {
      availableByLength.set(wordLength, candidates.filter((word) => {
        if (word.length !== wordLength) return false;
        const lastLevel = lastUsedLevel.get(word);
        return lastLevel === undefined || levelNumber - lastLevel >= minimumRepeatGap;
      }));
    }
    firstWordSet = chooseWordSet(availableByLength, patterns);
    if (firstWordSet) break;
    firstWordSet = chooseWordSet(availableByLength, patterns, false);
    if (firstWordSet) {
      allowRepeatedFirstLetters = true;
      break;
    }
  }
  if (!firstWordSet) throw new Error("No playable set of words is available");

  let bestLevel: Level | null = null;
  let bestWords: string[] = [];
  let fewestDistractors = Number.POSITIVE_INFINITY;
  let fallbackLevel: Level | null = null;
  let fallbackWords: string[] = [];
  let fewestAmbiguousWords = Number.POSITIVE_INFINITY;
  let validCandidates = 0;

  for (let attempt = 0; attempt < MAX_LAYOUT_ATTEMPTS; attempt += 1) {
    const selectedWords = attempt === 0
      ? firstWordSet
      : chooseWordSet(availableByLength, patterns, !allowRepeatedFirstLetters);
    if (!selectedWords) throw new Error("No playable set of words is available");

    const words = shuffle(selectedWords);
    const colors = shuffle([...COLORS]);
    const paths = createBoardPaths(words.map((word) => word.length));
    const letters: (string | null)[] = Array(ROWS * COLUMNS).fill(null);
    const cellColors: (string | null)[] = Array(ROWS * COLUMNS).fill(null);

    const wordPaths = words.map((word, wordIndex) => {
      const color = colors[wordIndex];
      const indices = paths[wordIndex];
      for (let i = 0; i < word.length; i += 1) {
        letters[indices[i]] = word[i];
        cellColors[indices[i]] = color;
      }
      return { word, indices, color };
    });

    const grid: Cell[] = [];
    letters.forEach((letter, index) => {
      const color = cellColors[index];
      if (letter === null || color === null) {
        throw new Error("Generated level must contain a colored word in every cell");
      }
      grid.push({
        letter,
        row: Math.floor(index / COLUMNS),
        column: index % COLUMNS,
        color,
      });
    });

    const candidateLevel: Level = {
      words: wordPaths,
      grid,
      isHard,
      ...(theme ? { themeId: theme.id } : {}),
    };
    const ambiguousWords = countAmbiguousWordPaths(wordPaths, grid);
    if (ambiguousWords > 0) {
      if (ambiguousWords < fewestAmbiguousWords) {
        fallbackLevel = candidateLevel;
        fallbackWords = words;
        fewestAmbiguousWords = ambiguousWords;
      }
      continue;
    }
    validCandidates += 1;
    const distractors = countDistractorWordPaths(
      wordPaths,
      grid,
      isEndlessMode && modeWordDictionary ? modeWordDictionary : ALL_WORD_DICTIONARY,
      isEndlessMode && modePrefixDictionary ? modePrefixDictionary : WORD_PREFIX_DICTIONARY,
    );
    if (distractors <= MAX_ALLOWED_DISTRACTORS) {
      words.forEach((word) => lastUsedLevel.set(word, levelNumber));
      return candidateLevel;
    }
    if (distractors < fewestDistractors) {
      bestLevel = candidateLevel;
      bestWords = words;
      fewestDistractors = distractors;
    }
    if (validCandidates >= MAX_LAYOUT_CANDIDATES) break;
  }

  if (bestLevel) {
    bestWords.forEach((word) => lastUsedLevel.set(word, levelNumber));
    return bestLevel;
  }
  if (fallbackLevel) {
    fallbackWords.forEach((word) => lastUsedLevel.set(word, levelNumber));
    return fallbackLevel;
  }
  throw new Error("Could not generate an unambiguous level");
}

function chooseWordSet(
  availableByLength: Map<number, string[]>,
  patterns: number[][],
  requireUniqueFirstLetters = true,
): string[] | null {
  for (const pattern of shuffle([...patterns])) {
    const lengths = shuffle([...pattern]);
    const chosen: string[] = [];

    function chooseNext(position: number): boolean {
      if (position === lengths.length) return true;
      const available = shuffle((availableByLength.get(lengths[position]) ?? [])
        .filter((word) => !chosen.includes(word)
          && (!requireUniqueFirstLetters
            || !chosen.some((selected) => selected[0] === word[0]))));

      for (const word of available) {
        chosen.push(word);
        if (chooseNext(position + 1)) return true;
        chosen.pop();
      }
      return false;
    }

    if (chooseNext(0)) return chosen;
  }
  return null;
}

function countAmbiguousWordPaths(words: WordPath[], grid: Cell[]): number {
  const letters = grid.map((cell) => cell.letter);
  return words.reduce((count, { word, indices }) =>
    count + (hasUniqueSpellingPath(word, indices, letters) ? 0 : 1), 0);
}

function countDistractorWordPaths(
  words: WordPath[],
  grid: Cell[],
  wordDictionary: Set<string> = ALL_WORD_DICTIONARY,
  prefixDictionary: Set<string> = WORD_PREFIX_DICTIONARY,
): number {
  const selectedWords = new Set(words.map(({ word }) => word));
  const letters = grid.map((cell) => cell.letter);
  const visited = new Set<number>();
  const path: number[] = [];
  const distractors = new Set<string>();

  function search(index: number, previous: string): void {
    visited.add(index);
    path.push(index);
    const sequence = previous + letters[index];

    if (sequence.length >= 4
      && wordDictionary.has(sequence)
      && !selectedWords.has(sequence)) {
      const forward = path.join(",");
      const reverse = [...path].reverse().join(",");
      const route = forward < reverse ? forward : reverse;
      distractors.add(`${sequence}:${route}`);
    }

    if (sequence.length < 9 && prefixDictionary.has(sequence)) {
      for (const neighbor of getNeighbors(index)) {
        if (!visited.has(neighbor)) search(neighbor, sequence);
      }
    }

    path.pop();
    visited.delete(index);
  }

  for (let index = 0; index < letters.length; index += 1) search(index, "");
  return distractors.size;
}

function hasUniqueSpellingPath(sequence: string, expectedPath: number[], letters: string[]): boolean {
  const matchingPaths = new Set<string>();
  const expectedForward = expectedPath.join(",");
  const expectedReverse = [...expectedPath].reverse().join(",");
  const expectedKey = expectedForward < expectedReverse ? expectedForward : expectedReverse;
  let expectedPathFound = false;
  const path: number[] = [];
  const visited = new Set<number>();

  function search(index: number, position: number): void {
    if (matchingPaths.size > 1 || letters[index] !== sequence[position]) return;
    path.push(index);
    visited.add(index);

    if (position === sequence.length - 1) {
      const forward = path.join(",");
      const reverse = [...path].reverse().join(",");
      const key = forward < reverse ? forward : reverse;
      matchingPaths.add(key);
      if (key === expectedKey) expectedPathFound = true;
    } else {
      for (const neighbor of getNeighbors(index)) {
        if (!visited.has(neighbor)) search(neighbor, position + 1);
      }
    }

    path.pop();
    visited.delete(index);
  }

  for (let index = 0; index < letters.length && matchingPaths.size < 2; index += 1) {
    if (letters[index] === sequence[0]) search(index, 0);
  }
  return matchingPaths.size === 1 && expectedPathFound;
}

function createBoardPaths(wordLengths: number[]): number[][] {
  const cellCount = ROWS * COLUMNS;
  if (wordLengths.reduce((total, length) => total + length, 0) !== cellCount) {
    throw new Error("Word lengths must exactly fill the grid");
  }

  const route = createHamiltonianPath();
  if (route.length !== cellCount || new Set(route).size !== cellCount
    || route.some((index, position) =>
      position > 0 && !getNeighbors(route[position - 1]).includes(index),
    )) {
    throw new Error("Generated board route is not a valid Hamiltonian path");
  }

  let start = 0;
  return wordLengths.map((length) => {
    const path = route.slice(start, start + length);
    start += length;
    return path;
  });
}

function createHamiltonianPath(): number[] {
  const cellCount = ROWS * COLUMNS;

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const path = [Math.floor(randomSource() * cellCount)];
    const used = new Set(path);
    let remainingSearchNodes = 6000;

    function visit(current: number): boolean {
      if (path.length === cellCount) return true;
      remainingSearchNodes -= 1;
      if (remainingSearchNodes < 0) return false;

      const options = shuffle(getNeighbors(current).filter((index) => !used.has(index)));
      options.sort((first, second) =>
        getNeighbors(first).filter((index) => !used.has(index)).length
        - getNeighbors(second).filter((index) => !used.has(index)).length,
      );

      for (const next of options) {
        used.add(next);
        path.push(next);
        if (visit(next)) return true;
        path.pop();
        used.delete(next);
      }
      return false;
    }

    if (visit(path[0])) return path;
  }

  return Array.from({ length: ROWS }, (_, row) => {
    const columns = Array.from({ length: COLUMNS }, (_, column) => column);
    return row % 2 === 0 ? columns : columns.reverse();
  }).flatMap((columns, row) => columns.map((column) => row * COLUMNS + column));
}

function getNeighbors(index: number): number[] {
  const row = Math.floor(index / COLUMNS);
  const column = index % COLUMNS;
  return [
    ...(row > 0 ? [index - COLUMNS] : []),
    ...(row < ROWS - 1 ? [index + COLUMNS] : []),
    ...(column > 0 ? [index - 1] : []),
    ...(column < COLUMNS - 1 ? [index + 1] : []),
  ];
}

function renderLevel(): void {
  gameLevelPrefix.textContent = isEndlessMode
    ? "Режим"
    : isDailyChallenge ? "Задание дня" : "Уровень";
  gameLevel.textContent = isEndlessMode ? "Бесконечный" : String(levelNumber);
  gameLevel.classList.toggle("hidden", isDailyChallenge);
  if (!isDailyChallenge && !isEndlessMode) updateStartLevelIndicator();
  const theme = level?.themeId ? THEME_BY_ID.get(level.themeId) : undefined;
  themeDisplay.textContent = theme ? `Тематика: ${theme.label}` : "";
  themeDisplay.classList.toggle("hidden", !theme);
  gameScreen.classList.toggle("has-theme", Boolean(theme));
  gameScreen.classList.toggle("is-daily", isDailyChallenge);
  wordPreview.textContent = "";
  wordPreview.parentElement?.classList.add("hidden");
  continueArea.classList.add("hidden");
  continueArea.classList.remove("is-entering");
  nextLevelButton.textContent = isDailyChallenge ? "На главную" : "Продолжить";
  gameActions.classList.remove("hidden", "is-leaving");
  if (completionTimer !== undefined) window.clearTimeout(completionTimer);
  completionTimer = undefined;
  board.replaceChildren(connections);
  connections.replaceChildren();

  if (!level) return;
  updateProgressDisplay();
  const foundCellColors = new Map<number, string>();
  foundPaths = [];
  for (const path of level.words) {
    if (!foundWords.has(path.word)) continue;
    foundPaths.push({ indices: path.indices, color: path.color });
    path.indices.forEach((index) => foundCellColors.set(index, path.color));
  }

  levelLabel.classList.toggle("is-hard", level.isHard);
  levelLabel.classList.toggle("is-theme", Boolean(theme));
  nextLevelButton.classList.remove("is-hard", "is-theme");
  continueHardBadge.classList.add("hidden");
  continueThemeBadge.classList.add("hidden");
  level.grid.forEach((cell, index) => {
    const tile = document.createElement("div");
    tile.className = "tile";
    tile.dataset.index = String(index);
    tile.style.setProperty("--tile-delay", `${index * 4}ms`);
    tile.setAttribute("role", "gridcell");
    tile.setAttribute("aria-label", cell.letter);
    tile.textContent = cell.letter;
    const foundColor = foundCellColors.get(index);
    if (foundColor) {
      tile.classList.add("found");
      tile.style.setProperty("--tile-color", foundColor);
    } else if (hintedIndex === index) {
      tile.classList.add("hinted");
      tile.style.setProperty("--tile-color", cell.color);
    }
    board.append(tile);
  });
  drawConnections();
  if (foundWords.size === level.words.length) scheduleLevelCompletion();
  saveActiveProgress();
}

function onPointerDown(event: PointerEvent): void {
  const index = getTileIndex(event.target);
  if (index === null || !level || isFoundCell(index) || foundWords.size === level.words.length) return;
  event.preventDefault();
  pointerIsDown = true;
  selectedIndices = [index];
  selectionColor = level.grid[index].color;
  updateSelection();
}

function onPointerMove(event: PointerEvent): void {
  if (!pointerIsDown || !level) return;
  const index = getTileIndex(document.elementFromPoint(event.clientX, event.clientY));
  if (index === null) return;

  const selectedPosition = selectedIndices.indexOf(index);
  if (selectedPosition >= 0) {
    if (selectedPosition < selectedIndices.length - 1) {
      selectedIndices = selectedIndices.slice(0, selectedPosition + 1);
      updateSelection();
    }
    return;
  }
  if (isFoundCell(index)) return;

  const previous = level.grid[selectedIndices[selectedIndices.length - 1]];
  const next = level.grid[index];
  if (Math.abs(previous.row - next.row) + Math.abs(previous.column - next.column) !== 1) return;

  selectedIndices.push(index);
  updateSelection();
}

function onTouchMove(event: TouchEvent): void {
  if (pointerIsDown && event.cancelable) event.preventDefault();
}

function onPointerUp(): void {
  if (!pointerIsDown) return;
  pointerIsDown = false;
  submitSelection();
}

function triggerWordHaptic(): void {
  const webApp = window.Telegram?.WebApp;
  const haptics = webApp?.HapticFeedback;
  if (webApp && haptics?.impactOccurred
    && (!webApp.isVersionAtLeast || webApp.isVersionAtLeast("6.1"))) {
    haptics.impactOccurred("light");
  } else {
    window.navigator.vibrate?.(16);
  }
}

function submitSelection(): void {
  if (!level) return;
  const match = level.words.find((candidate) =>
    !foundWords.has(candidate.word) && samePath(candidate.indices, selectedIndices),
  );

  if (match) {
    foundWords.add(match.word);
    triggerWordHaptic();
    updateProgressDisplay();
    foundPaths.push({ indices: match.indices, color: match.color });
    if (hintedIndex !== null && match.indices.includes(hintedIndex)) hintedIndex = null;
    for (const index of match.indices) {
      const tile = getTile(index);
      if (!tile) continue;
      tile.classList.remove("hinted");
      tile.classList.add("found");
      tile.style.setProperty("--tile-color", match.color);
    }
    if (foundWords.size === level.words.length) {
      scheduleLevelCompletion();
    }
    saveActiveProgress();
  }

  clearSelection();
}

function updateProgressDisplay(): void {
  const totalWords = level?.words.length ?? 0;
  foundCountLabel.textContent = `${foundWords.size}/${totalWords}`;
  progressDisplay.setAttribute("aria-label", `Найдено ${foundWords.size} из ${totalWords}`);
}

function updateSelection(): void {
  const currentLevel = level;
  if (!currentLevel) return;
  board.querySelectorAll(".tile.selected").forEach((tile) => tile.classList.remove("selected"));
  for (const index of selectedIndices) {
    const tile = getTile(index);
    if (!tile) continue;
    tile.classList.add("selected");
    tile.style.setProperty("--tile-color", selectionColor);
  }
  wordPreview.textContent = selectedIndices.map((index) => currentLevel.grid[index].letter).join("");
  wordPreview.parentElement?.classList.remove("hidden");
  drawConnections();
}

function clearSelection(): void {
  selectedIndices = [];
  wordPreview.textContent = "";
  wordPreview.parentElement?.classList.add("hidden");
  board.querySelectorAll(".tile.selected").forEach((tile) => tile.classList.remove("selected"));
  drawConnections();
}

function advanceLevel(): void {
  if (!level || foundWords.size !== level.words.length) return;
  if (isEndlessMode) {
    levelNumber += 1;
    createModeLevel();
    return;
  }
  if (isDailyChallenge) {
    showHome();
    return;
  }
  levelNumber += 1;
  createLevel();
}

function revealHint(): void {
  if (!level) return;
  const word = level.words.find(({ word: candidate }) =>
    !foundWords.has(candidate),
  );
  if (!word) return;

  const tile = getTile(word.indices[0]);
  if (!tile) return;
  hintedIndex = word.indices[0];
  tile.style.setProperty("--tile-color", word.color);
  tile.classList.add("hinted");
  saveActiveProgress();
}

function scheduleLevelCompletion(): void {
  if (isEndlessMode) {
    nextLevelButton.textContent = "Продолжить";
    nextLevelButton.classList.remove("is-hard", "is-theme");
    continueHardBadge.classList.add("hidden");
    continueThemeBadge.classList.add("hidden");
  } else if (isDailyChallenge) {
    nextLevelButton.textContent = "На главную";
    nextLevelButton.classList.remove("is-hard", "is-theme");
    continueHardBadge.classList.add("hidden");
    continueThemeBadge.classList.add("hidden");
  } else {
    const nextLevelNumber = levelNumber + 1;
    const nextLevelIsHard = isHardLevel(nextLevelNumber);
    const nextTheme = getThemeForLevel(nextLevelNumber);
    nextLevelButton.textContent = "Продолжить";
    nextLevelButton.classList.toggle("is-hard", nextLevelIsHard);
    nextLevelButton.classList.toggle("is-theme", Boolean(nextTheme));
    continueHardBadge.classList.toggle("hidden", !nextLevelIsHard);
    continueThemeBadge.textContent = nextTheme ? `Тематика: ${nextTheme.label}` : "";
    continueThemeBadge.classList.toggle("hidden", !nextTheme);
  }
  gameActions.classList.add("is-leaving");
  completionTimer = window.setTimeout(() => {
    gameActions.classList.add("hidden");
    continueArea.classList.remove("hidden");
    continueArea.classList.add("is-entering");
    completionTimer = undefined;
  }, 220);
}

function drawConnections(): void {
  if (!level || !board.isConnected || board.children.length < 2) return;
  const bounds = board.getBoundingClientRect();
  connections.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);
  connections.setAttribute("width", String(bounds.width));
  connections.setAttribute("height", String(bounds.height));
  connections.replaceChildren();

  const paths = [...foundPaths];
  if (selectedIndices.length > 1) paths.push({ indices: selectedIndices, color: selectionColor });

  for (const path of paths) {
    for (let i = 1; i < path.indices.length; i += 1) {
      const from = getTile(path.indices[i - 1])?.getBoundingClientRect();
      const to = getTile(path.indices[i])?.getBoundingClientRect();
      if (!from || !to) continue;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", String(from.left + from.width / 2 - bounds.left));
      line.setAttribute("y1", String(from.top + from.height / 2 - bounds.top));
      line.setAttribute("x2", String(to.left + to.width / 2 - bounds.left));
      line.setAttribute("y2", String(to.top + to.height / 2 - bounds.top));
      line.setAttribute("stroke", path.color);
      line.setAttribute("stroke-width", String(Math.min(from.width, to.width) + 2));
      line.setAttribute("stroke-linecap", "round");
      connections.append(line);
    }
  }
}

function samePath(expected: number[], actual: number[]): boolean {
  if (expected.length !== actual.length) return false;
  return expected.every((index, position) => index === actual[position]);
}

function getTileIndex(target: EventTarget | null): number | null {
  if (!(target instanceof Element)) return null;
  const tile = target.closest<HTMLElement>(".tile");
  return tile?.dataset.index === undefined ? null : Number(tile.dataset.index);
}

function getTile(index: number): HTMLElement | null {
  return board.querySelector<HTMLElement>(`[data-index="${index}"]`);
}

function isFoundCell(index: number): boolean {
  return getTile(index)?.classList.contains("found") ?? false;
}

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomSource() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
