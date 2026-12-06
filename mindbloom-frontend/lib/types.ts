// Pure types and constants. Safe to import from both server routes and client components.

export const MOODS = ["Happy", "Calm", "Okay", "Sad", "Anxious", "Stressed"] as const;
export type Mood = (typeof MOODS)[number];

export const AVATARS = ["🌸", "🌿", "☀️", "🌙", "🦋", "🐢", "🌊", "🍃", "🦉", "🌻"] as const;
export const PROFILE_COLORS = ["#1d3a2e", "#17343a", "#3a3320", "#3d2527", "#2b2542", "#3d2335"] as const;
export const FOCUS_AREAS = ["Stress", "Sleep", "Studies", "Loneliness", "Habits", "Mood tracking"] as const;

export type JournalEntry = {
  id: string;
  text: string;
  mood: Mood | null;
  createdAt: string; // ISO timestamp, set once by the server
  updatedAt: string; // ISO timestamp, changes on every edit
};

export type Profile = {
  displayName: string;
  avatar: string;
  color: string;
  bio: string;
  focus: string[];
  updatedAt: string | null;
};

export type Post = {
  id: string;
  name: string;
  topic: string;
  text: string;
  likes: number;
  createdAt: string;
};

export type MindBloomData = {
  createdAt: string | null;
  profile: Profile;
  moods: { mood: string; createdAt: string }[];
  entries: JournalEntry[];
  saved: string[];
  posts: Post[];
  garden: GardenState;
  littleWins: LittleWin[];
  savedMusic: string[];
  recentMusic: string[];
  letters: FutureLetter[];
};

// ===== My Mind Garden =====
export const GARDEN_THEME_IDS = ["spring", "moonlight", "lavender", "sunrise"] as const;
export type GardenThemeId = (typeof GARDEN_THEME_IDS)[number];

export type GrowthStageNumber = 1 | 2 | 3 | 4 | 5 | 6;
export type GardenItemCategory = "flower" | "tree" | "plant" | "stone" | "butterfly" | "decor" | "theme";
export type GardenActivityType = "mood" | "journal" | "win" | "breathing" | "letter";

export type GardenPlant = {
  id: string;
  speciesId: string;
  name: string;
  stage: GrowthStageNumber;
  points: number;
  slot: number;
  plantedAt: string;
  lastWateredAt: string;
};

export type GardenActivity = {
  id: string;
  type: GardenActivityType;
  points: number;
  label: string;
  createdAt: string;
};

export type GardenCustomization = {
  flowerId: string;
  treeId: string;
  plantId: string;
  stoneId: string;
  butterflyId: string;
  decorId: string;
};

export type GardenState = {
  gardenLevel: number;
  gardenPoints: number;
  unlockedItems: string[];
  selectedTheme: GardenThemeId;
  customization: GardenCustomization;
  plants: GardenPlant[];
  activityHistory: GardenActivity[];
  dailyCounts: Record<string, Partial<Record<GardenActivityType, number>>>;
  lastUpdated: string | null;
};

// ===== Little Wins =====
export const WIN_CATEGORIES = [
  "Self-care",
  "Personal Growth",
  "Studies / Work",
  "Relationships",
  "Health",
  "Courage",
  "Other"
] as const;
export type WinCategory = (typeof WIN_CATEGORIES)[number];

export type LittleWin = {
  id: string;
  title: string;
  description: string;
  category: WinCategory;
  date: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
};

// ===== Mood to Music =====
export type MusicCategory = "Playlist" | "Track" | "Ambient" | "Focus" | "Sleep";

export type MusicItem = {
  id: string;
  title: string;
  creator: string;
  mood: Mood;
  moods: Mood[];
  category: MusicCategory;
  description: string;
  duration: string;
  spotifyUrl: string;
  externalUrl: string;
  externalLabel: string;
  gradient: [string, string];
  accentColor: string;
  tags: string[];
  isCalmSound?: boolean;
};

// ===== Letters to Future Me =====
export const LETTER_CATEGORIES = [
  "Reflection",
  "Gratitude",
  "Encouragement",
  "Goal",
  "Healing",
  "Other"
] as const;
export type LetterCategory = (typeof LETTER_CATEGORIES)[number];
export type LetterStatus = "scheduled" | "delivered" | "archived";

export type FutureLetter = {
  id: string;
  title: string;
  content: string;
  mood: Mood | null;
  category: LetterCategory;
  createdAt: string;
  deliveryDate: string;
  status: LetterStatus;
  deliveredAt: string | null;
  updatedAt: string;
};

export type FutureLetterClient = Omit<FutureLetter, "content"> & {
  content: string | null;
  locked: boolean;
};

export type Book = {
  id: string;
  title: string;
  author: string;
  blurb: string;
  goodFor: string;
  moods: Mood[]; // first entry is the primary mood
  topics: string[];
  icon: string;
  cover: "sage" | "peach" | "lavender" | "gold" | "sky" | "rose";
  note?: string; // content note shown on the card
};

export type ResourceCategory = "Breathing" | "Calming" | "Reflection" | "Movement" | "Learn" | "Sleep" | "Study" | "Get help" | "Connect" | "Habits";

export type Resource = {
  id: string;
  icon: string;
  title: string;
  summary: string;
  tag: string; // e.g. "2 min"
  category: ResourceCategory;
  intro: string;
  breathing?: { inhale: number; exhale: number; rounds: number };
  steps?: { title: string; text: string }[];
  prompts?: string[];
  moodPrompts?: Partial<Record<Mood, string[]>>; // overrides `prompts` for a specific mood
  sections?: { heading: string; body: string }[];
  tips?: string[];
  contacts?: { name: string; detail: string }[];
  safetyNote?: string;
};

// Real-world details for a book (cover image, links, rating), looked up from Google Books / Open Library.
export type BookMeta = {
  cover: string | null;
  description: string | null;
  infoLink: string | null;   // page where the book can be read about / bought / borrowed
  previewLink: string | null;
  pages: number | null;
  year: string | null;
  rating: number | null;
  source: "google" | "openlibrary" | null;
};

export type BookMatch = { id: string; score: number; match: number; why: string };

export type BookLite = Pick<Book, "id" | "title" | "author" | "goodFor" | "icon">;

export const MOOD_EMOJI: Record<Mood, string> = { Happy: "😊", Calm: "😌", Okay: "😐", Sad: "😔", Anxious: "😟", Stressed: "😣" };
export const MOOD_COLOR: Record<Mood, string> = { Happy: "#3a3320", Calm: "#17343a", Okay: "#26303d", Sad: "#2a2c47", Anxious: "#2b2542", Stressed: "#3d2527" };

// Each mood tints the whole interface: accent colours are applied as CSS variables on the app shell.
export const MOOD_THEME: Record<Mood, { accent: string; accent2: string; rgb: string; tagline: string; booksLead: string; resourcesLead: string }> = {
  Happy:    { accent: "#f3c96b", accent2: "#e59a4f", rgb: "243,201,107", tagline: "Make the good moments last.", booksLead: "Light, energising reads to build on a good day.", resourcesLead: "Ways to savour this feeling and carry it forward." },
  Calm:     { accent: "#74d9c8", accent2: "#3fa7b8", rgb: "116,217,200", tagline: "Protect the quiet.", booksLead: "Slow, spacious reads that keep you grounded.", resourcesLead: "Gentle practices to deepen the calm you already have." },
  Okay:     { accent: "#8fb8ff", accent2: "#6a86e8", rgb: "143,184,255", tagline: "Steady is a good place to build from.", booksLead: "Practical, grounded reads for an even-keeled day.", resourcesLead: "Small things that turn a flat day into a good one." },
  Sad:      { accent: "#a9a6ff", accent2: "#7a78e6", rgb: "169,166,255", tagline: "Be gentle with yourself today.", booksLead: "Kind, comforting reads. Low effort, high warmth.", resourcesLead: "Soft, low-pressure ways to feel a little less alone." },
  Anxious:  { accent: "#c4a6ff", accent2: "#8f6ae0", rgb: "196,166,255", tagline: "One slow breath at a time.", booksLead: "Reads that help you step back from racing thoughts.", resourcesLead: "Quick tools to slow your mind and settle your body." },
  Stressed: { accent: "#ff9d8a", accent2: "#e5667a", rgb: "255,157,138", tagline: "Make the load smaller.", booksLead: "Reads on pressure, priorities and recovery.", resourcesLead: "Fast ways to release pressure and shrink the to-do list." }
};
