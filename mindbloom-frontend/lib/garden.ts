import type {
  GardenActivityType,
  GardenCustomization,
  GardenItemCategory,
  GardenPlant,
  GardenState,
  GardenThemeId,
  GrowthStageNumber,
  MindBloomData
} from "./types";

function makeId(): string {
  if (typeof globalThis !== "undefined" && globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `id_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export const GROWTH_STAGES: { stage: GrowthStageNumber; name: string; minPoints: number; description: string }[] = [
  { stage: 1, name: "Seed", minPoints: 0, description: "A quiet beginning waiting in warm soil." },
  { stage: 2, name: "Sprout", minPoints: 15, description: "The first gentle shoot reaching toward light." },
  { stage: 3, name: "Small Plant", minPoints: 35, description: "Tender leaves unfurling with steady care." },
  { stage: 4, name: "Growing Plant", minPoints: 65, description: "Deepening roots and fuller foliage." },
  { stage: 5, name: "Mature Plant", minPoints: 100, description: "Strong stems and buds ready to open." },
  { stage: 6, name: "Blooming Flower", minPoints: 140, description: "In full, serene bloom." }
];

export const POINTS_PER_PLANT = 140;

export type GardenThemeMeta = {
  id: GardenThemeId;
  name: string;
  subtitle: string;
  unlockLevel: number;
  skyGradient: string;
  hillBack: string;
  hillFront: string;
  groundColor: string;
  ambientGlow: string;
  particleColor: string;
};

export const GARDEN_THEMES: Record<GardenThemeId, GardenThemeMeta> = {
  spring: {
    id: "spring",
    name: "Spring Garden",
    subtitle: "Fresh emerald dew & soft morning mist",
    unlockLevel: 1,
    skyGradient: "linear-gradient(180deg, #132136 0%, #1b3440 48%, #152b2a 100%)",
    hillBack: "#173332",
    hillFront: "#1c3f36",
    groundColor: "#142c24",
    ambientGlow: "rgba(117, 214, 176, 0.28)",
    particleColor: "#75D6B0"
  },
  moonlight: {
    id: "moonlight",
    name: "Moonlight Garden",
    subtitle: "Starlit indigo calm & glowing fireflies",
    unlockLevel: 1,
    skyGradient: "linear-gradient(180deg, #0b0e20 0%, #171a38 52%, #131c31 100%)",
    hillBack: "#182142",
    hillFront: "#141b36",
    groundColor: "#0e1429",
    ambientGlow: "rgba(103, 221, 235, 0.25)",
    particleColor: "#67DDEB"
  },
  lavender: {
    id: "lavender",
    name: "Lavender Garden",
    subtitle: "Twilight violet haze & fragrant blooms",
    unlockLevel: 2,
    skyGradient: "linear-gradient(180deg, #191330 0%, #2a1e4a 52%, #1d1a38 100%)",
    hillBack: "#291f48",
    hillFront: "#21193b",
    groundColor: "#17122b",
    ambientGlow: "rgba(167, 139, 250, 0.3)",
    particleColor: "#A78BFA"
  },
  sunrise: {
    id: "sunrise",
    name: "Sunrise Garden",
    subtitle: "Warm golden horizon & rose petals",
    unlockLevel: 3,
    skyGradient: "linear-gradient(180deg, #1e1836 0%, #3d2442 46%, #452938 100%)",
    hillBack: "#2c2038",
    hillFront: "#211a2e",
    groundColor: "#171324",
    ambientGlow: "rgba(233, 166, 213, 0.28)",
    particleColor: "#F3C96B"
  }
};

export type GardenCatalogItem = {
  id: string;
  name: string;
  category: GardenItemCategory;
  unlockLevel: number;
  description: string;
  accent: string;
};

export const GARDEN_CATALOG: GardenCatalogItem[] = [
  // Flowers
  { id: "flower-lotus", name: "Moon Lotus", category: "flower", unlockLevel: 1, description: "Soft luminous petals that open calmly.", accent: "#A78BFA" },
  { id: "flower-lavender", name: "Wild Lavender", category: "flower", unlockLevel: 1, description: "Fragrant purple spires swaying in the breeze.", accent: "#8B7CF6" },
  { id: "flower-cherry", name: "Sakura Blossom", category: "flower", unlockLevel: 2, description: "Delicate pink blooms of gentle renewal.", accent: "#E9A6D5" },
  { id: "flower-sunflower", name: "Golden Daisy", category: "flower", unlockLevel: 3, description: "Warm sunlit petals radiating quiet hope.", accent: "#F3C96B" },

  // Trees
  { id: "tree-willow", name: "Silver Willow", category: "tree", unlockLevel: 1, description: "Graceful arching boughs sheltering the garden.", accent: "#75D6B0" },
  { id: "tree-sakura", name: "Blossom Canopy", category: "tree", unlockLevel: 2, description: "A soft canopy that drifts petals at dusk.", accent: "#E9A6D5" },
  { id: "tree-pine", name: "Cedar Sanctuary", category: "tree", unlockLevel: 3, description: "Grounded evergreen strength in every season.", accent: "#67DDEB" },

  // Small plants
  { id: "plant-fern", name: "Dew Fern", category: "plant", unlockLevel: 1, description: "Curled emerald fronds along the path.", accent: "#75D6B0" },
  { id: "plant-clover", name: "Clover Patch", category: "plant", unlockLevel: 2, description: "Soft clover tufts carpeting the soil.", accent: "#67DDEB" },
  { id: "plant-bamboo", name: "Lucky Bamboo", category: "plant", unlockLevel: 4, description: "Slender shoots symbolizing calm resilience.", accent: "#75D6B0" },

  // Stones
  { id: "stone-river", name: "River Pebbles", category: "stone", unlockLevel: 1, description: "Smooth water-worn stones arranged mindfully.", accent: "#A8ADC5" },
  { id: "stone-cairn", name: "Balanced Cairn", category: "stone", unlockLevel: 2, description: "Stacked stones representing patience and poise.", accent: "#67DDEB" },
  { id: "stone-crystal", name: "Amethyst Geode", category: "stone", unlockLevel: 4, description: "A quiet violet crystal catching moonlight.", accent: "#A78BFA" },

  // Butterflies
  { id: "butterfly-cyan", name: "Morpho Whisper", category: "butterfly", unlockLevel: 1, description: "Iridescent cyan wings drifting lightly.", accent: "#67DDEB" },
  { id: "butterfly-lavender", name: "Amethyst Swallowtail", category: "butterfly", unlockLevel: 2, description: "Soft violet wings resting near blooms.", accent: "#A78BFA" },
  { id: "butterfly-rose", name: "Dawn Monarch", category: "butterfly", unlockLevel: 3, description: "Warm rose-gold wings dancing in the air.", accent: "#E9A6D5" },

  // Decorations
  { id: "decor-lantern", name: "Paper Lantern", category: "decor", unlockLevel: 1, description: "Warm amber glow beside the garden bench.", accent: "#F3C96B" },
  { id: "decor-pond", name: "Stillness Pond", category: "decor", unlockLevel: 2, description: "A small reflective pool mirroring the sky.", accent: "#67DDEB" },
  { id: "decor-chimes", name: "Wind Chimes", category: "decor", unlockLevel: 3, description: "Gentle glass chimes suspended from a branch.", accent: "#A78BFA" },

  // Themes (also tracked in unlockedItems for "recently unlocked")
  { id: "theme-spring", name: "Spring Garden Theme", category: "theme", unlockLevel: 1, description: "Morning mist & emerald meadow.", accent: "#75D6B0" },
  { id: "theme-moonlight", name: "Moonlight Garden Theme", category: "theme", unlockLevel: 1, description: "Indigo night sky & fireflies.", accent: "#67DDEB" },
  { id: "theme-lavender", name: "Lavender Garden Theme", category: "theme", unlockLevel: 2, description: "Velvet twilight & amethyst glow.", accent: "#A78BFA" },
  { id: "theme-sunrise", name: "Sunrise Garden Theme", category: "theme", unlockLevel: 3, description: "Soft amber horizon & rose air.", accent: "#E9A6D5" }
];

export const DEFAULT_CUSTOMIZATION: GardenCustomization = {
  flowerId: "flower-lotus",
  treeId: "tree-willow",
  plantId: "plant-fern",
  stoneId: "stone-river",
  butterflyId: "butterfly-cyan",
  decorId: "decor-lantern"
};

export const ACTIVITY_CONFIG: Record<GardenActivityType, { points: number; dailyCap: number; defaultLabel: string }> = {
  mood: { points: 15, dailyCap: 2, defaultLabel: "Completed a mood check-in" },
  journal: { points: 25, dailyCap: 3, defaultLabel: "Wrote a journal reflection" },
  win: { points: 25, dailyCap: 4, defaultLabel: "Recorded a Little Win" },
  breathing: { points: 20, dailyCap: 2, defaultLabel: "Finished a breathing exercise" },
  letter: { points: 30, dailyCap: 2, defaultLabel: "Wrote a letter to future self" }
};

export function levelForPoints(points: number): number {
  if (points < 60) return 1;
  if (points < 150) return 2;
  if (points < 280) return 3;
  if (points < 450) return 4;
  if (points < 650) return 5;
  return 6 + Math.floor((points - 650) / 250);
}

export function nextLevelThreshold(level: number): number {
  if (level <= 1) return 60;
  if (level === 2) return 150;
  if (level === 3) return 280;
  if (level === 4) return 450;
  if (level === 5) return 650;
  return 650 + (level - 5) * 250;
}

export function stageForPoints(points: number): GrowthStageNumber {
  let current: GrowthStageNumber = 1;
  for (const s of GROWTH_STAGES) {
    if (points >= s.minPoints) current = s.stage;
  }
  return current;
}

export function unlockedForLevel(level: number): string[] {
  return GARDEN_CATALOG.filter(item => item.unlockLevel <= level).map(item => item.id);
}

const PLANT_SPECIES = ["flower-lotus", "flower-lavender", "flower-cherry", "flower-sunflower"];
const PLANT_NAMES = ["Serenity Lotus", "Twilight Lavender", "Sakura Whisper", "Dawn Daisy", "Moonlight Fern", "Meadow Bloom"];

export function createStarterPlant(now = new Date().toISOString(), slot = 0, points = 0): GardenPlant {
  return {
    id: makeId(),
    speciesId: PLANT_SPECIES[slot % PLANT_SPECIES.length],
    name: PLANT_NAMES[slot % PLANT_NAMES.length],
    stage: stageForPoints(points),
    points,
    slot,
    plantedAt: now,
    lastWateredAt: now
  };
}

export function emptyGarden(): GardenState {
  const now = new Date().toISOString();
  return {
    gardenLevel: 1,
    gardenPoints: 0,
    unlockedItems: unlockedForLevel(1),
    selectedTheme: "moonlight",
    customization: { ...DEFAULT_CUSTOMIZATION },
    plants: [createStarterPlant(now, 0, 0)],
    activityHistory: [],
    dailyCounts: {},
    lastUpdated: null
  };
}

export function normalizeGarden(raw: any): GardenState {
  const base = emptyGarden();
  if (!raw || typeof raw !== "object") return base;
  const points = typeof raw.gardenPoints === "number" && raw.gardenPoints >= 0 ? Math.floor(raw.gardenPoints) : 0;
  const level = levelForPoints(points);
  const validIds = new Set(GARDEN_CATALOG.map(i => i.id));
  const storedUnlocked = Array.isArray(raw.unlockedItems)
    ? raw.unlockedItems.filter((id: unknown): id is string => typeof id === "string" && validIds.has(id))
    : [];
  const mergedUnlocked = [...new Set([...unlockedForLevel(level), ...storedUnlocked])];

  const theme: GardenThemeId =
    typeof raw.selectedTheme === "string" && raw.selectedTheme in GARDEN_THEMES
      ? (raw.selectedTheme as GardenThemeId)
      : base.selectedTheme;

  const customRaw = raw.customization && typeof raw.customization === "object" ? raw.customization : {};
  const pickCustom = (val: unknown, fallback: string) =>
    typeof val === "string" && mergedUnlocked.includes(val) ? val : fallback;

  const plants: GardenPlant[] = Array.isArray(raw.plants) && raw.plants.length
    ? raw.plants
        .filter((p: any) => p && typeof p.id === "string")
        .map((p: any, idx: number) => {
          const pts = typeof p.points === "number" && p.points >= 0 ? p.points : 0;
          return {
            id: p.id,
            speciesId: typeof p.speciesId === "string" ? p.speciesId : PLANT_SPECIES[idx % PLANT_SPECIES.length],
            name: typeof p.name === "string" && p.name.trim() ? p.name.trim().slice(0, 40) : PLANT_NAMES[idx % PLANT_NAMES.length],
            stage: stageForPoints(pts),
            points: pts,
            slot: typeof p.slot === "number" ? p.slot : idx,
            plantedAt: typeof p.plantedAt === "string" ? p.plantedAt : new Date().toISOString(),
            lastWateredAt: typeof p.lastWateredAt === "string" ? p.lastWateredAt : new Date().toISOString()
          };
        })
    : base.plants;

  return {
    gardenLevel: level,
    gardenPoints: points,
    unlockedItems: mergedUnlocked,
    selectedTheme: theme,
    customization: {
      flowerId: pickCustom(customRaw.flowerId, DEFAULT_CUSTOMIZATION.flowerId),
      treeId: pickCustom(customRaw.treeId, DEFAULT_CUSTOMIZATION.treeId),
      plantId: pickCustom(customRaw.plantId, DEFAULT_CUSTOMIZATION.plantId),
      stoneId: pickCustom(customRaw.stoneId, DEFAULT_CUSTOMIZATION.stoneId),
      butterflyId: pickCustom(customRaw.butterflyId, DEFAULT_CUSTOMIZATION.butterflyId),
      decorId: pickCustom(customRaw.decorId, DEFAULT_CUSTOMIZATION.decorId)
    },
    plants,
    activityHistory: Array.isArray(raw.activityHistory) ? raw.activityHistory.slice(0, 100) : [],
    dailyCounts: raw.dailyCounts && typeof raw.dailyCounts === "object" ? raw.dailyCounts : {},
    lastUpdated: typeof raw.lastUpdated === "string" ? raw.lastUpdated : null
  };
}

/**
 * Gently nurtures the garden when a meaningful wellbeing activity happens.
 * Daily caps prevent encouraging excessive/spam check-ins, and inactivity is never punished.
 */
export function applyGardenActivity(
  garden: GardenState,
  type: GardenActivityType,
  customLabel?: string
): { garden: GardenState; awarded: number; capped: boolean; newlyUnlocked: string[]; leveledUp: boolean } {
  const config = ACTIVITY_CONFIG[type];
  const now = new Date();
  const iso = now.toISOString();
  const dayKey = iso.slice(0, 10);

  const dayMap = garden.dailyCounts[dayKey] || {};
  const countToday = dayMap[type] || 0;
  if (countToday >= config.dailyCap) {
    return { garden, awarded: 0, capped: true, newlyUnlocked: [], leveledUp: false };
  }

  const awarded = config.points;
  const nextPoints = garden.gardenPoints + awarded;
  const prevLevel = garden.gardenLevel;
  const nextLevel = levelForPoints(nextPoints);

  // Advance the latest growing plant; once it reaches Blooming Flower (stage 6), add a new sprout.
  const plants = garden.plants.map(p => ({ ...p }));
  let activeIdx = plants.findIndex(p => p.stage < 6);
  if (activeIdx === -1) {
    const newPlant = createStarterPlant(iso, plants.length, 0);
    plants.push(newPlant);
    activeIdx = plants.length - 1;
  }

  let remaining = awarded;
  while (remaining > 0) {
    const target = plants[activeIdx];
    const needed = Math.max(0, POINTS_PER_PLANT - target.points);
    const give = Math.min(remaining, needed || remaining);
    target.points += give;
    target.stage = stageForPoints(target.points);
    target.lastWateredAt = iso;
    remaining -= give;
    if (target.stage === 6 && remaining > 0) {
      const nextPlant = createStarterPlant(iso, plants.length, 0);
      plants.push(nextPlant);
      activeIdx = plants.length - 1;
    } else if (target.stage === 6 && plants.length < 12 && plants.every(p => p.stage === 6)) {
      // Gently plant the next seed ready for future care
      plants.push(createStarterPlant(iso, plants.length, 0));
      break;
    } else {
      break;
    }
  }

  const levelUnlocks = unlockedForLevel(nextLevel);
  const newlyUnlocked = levelUnlocks.filter(id => !garden.unlockedItems.includes(id));
  const unlockedItems = [...new Set([...garden.unlockedItems, ...levelUnlocks])];

  // Keep only recent 14 days of dailyCounts so JSON stays compact
  const prunedDailyCounts: GardenState["dailyCounts"] = {};
  const keys = Object.keys(garden.dailyCounts).sort().slice(-13);
  for (const k of keys) prunedDailyCounts[k] = garden.dailyCounts[k];
  prunedDailyCounts[dayKey] = { ...dayMap, [type]: countToday + 1 };

  const activity = {
    id: makeId(),
    type,
    points: awarded,
    label: customLabel || config.defaultLabel,
    createdAt: iso
  };

  return {
    garden: {
      ...garden,
      gardenLevel: nextLevel,
      gardenPoints: nextPoints,
      unlockedItems,
      plants: plants.slice(-12),
      activityHistory: [activity, ...garden.activityHistory].slice(0, 60),
      dailyCounts: prunedDailyCounts,
      lastUpdated: iso
    },
    awarded,
    capped: false,
    newlyUnlocked,
    leveledUp: nextLevel > prevLevel
  };
}

/**
 * Seeds initial garden progress from pre-existing user moods/journal entries when upgrading.
 */
export function syncLegacyGardenIfEmpty(data: MindBloomData): MindBloomData {
  if (data.garden.gardenPoints > 0 || data.garden.lastUpdated !== null) return data;
  const moodPts = Math.min(data.moods.length, 4) * 15;
  const entryPts = Math.min(data.entries.length, 4) * 25;
  const winPts = Math.min(data.littleWins.length, 4) * 25;
  const total = moodPts + entryPts + winPts;
  if (total === 0) return data;

  const now = new Date().toISOString();
  const level = levelForPoints(total);
  const plants: GardenPlant[] = [];
  let rem = total;
  let slot = 0;
  while (rem > 0 && slot < 6) {
    const chunk = Math.min(rem, POINTS_PER_PLANT);
    plants.push(createStarterPlant(now, slot, chunk));
    rem -= chunk;
    slot++;
  }
  if (plants.length && plants[plants.length - 1].stage === 6) {
    plants.push(createStarterPlant(now, plants.length, 0));
  }

  return {
    ...data,
    garden: {
      ...data.garden,
      gardenPoints: total,
      gardenLevel: level,
      unlockedItems: unlockedForLevel(level),
      plants,
      activityHistory: [
        {
          id: makeId(),
          type: "mood",
          points: total,
          label: "Bloomed from your existing MindBloom reflections",
          createdAt: now
        }
      ],
      lastUpdated: now
    }
  };
}
