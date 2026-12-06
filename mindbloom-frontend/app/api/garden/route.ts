import { NextRequest, NextResponse } from 'next/server';
import { ACTIVITY_CONFIG, GARDEN_CATALOG, GARDEN_THEMES, applyGardenActivity } from '../../../lib/garden';
import { badClient, fail, getClientId } from '../../../lib/server';
import { readUser, updateUser } from '../../../lib/store';
import type { GardenActivityType, GardenThemeId } from '../../../lib/types';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const data = await readUser(clientId);
  return NextResponse.json({
    garden: data.garden,
    stats: {
      journalCount: data.entries.length,
      moodCount: data.moods.length,
      winsCount: data.littleWins.length,
      plantsGrown: data.garden.plants.filter(p => p.stage >= 6).length
    }
  });
}

// POST /api/garden { type: "breathing" | "mood" | "journal" | "win" | "letter", label?: string }
export async function POST(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const body = await request.json().catch(() => null);
  if (!body || typeof body.type !== 'string' || !(body.type in ACTIVITY_CONFIG)) {
    return fail('Invalid garden activity type.');
  }
  const type = body.type as GardenActivityType;
  const label = typeof body.label === 'string' && body.label.trim() ? body.label.trim().slice(0, 120) : undefined;

  try {
    let outcome: { awarded: number; capped: boolean; newlyUnlocked: string[]; leveledUp: boolean } = {
      awarded: 0,
      capped: false,
      newlyUnlocked: [],
      leveledUp: false
    };
    const data = await updateUser(clientId, current => {
      const res = applyGardenActivity(current.garden, type, label);
      outcome = {
        awarded: res.awarded,
        capped: res.capped,
        newlyUnlocked: res.newlyUnlocked,
        leveledUp: res.leveledUp
      };
      return { ...current, garden: res.garden };
    });
    return NextResponse.json({ ok: true, garden: data.garden, ...outcome });
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unable to update garden.');
  }
}

// PATCH /api/garden { selectedTheme?, customization?, renamePlant?: { id, name } }
export async function PATCH(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail('Invalid request.');

  try {
    const data = await updateUser(clientId, current => {
      let nextGarden = { ...current.garden, customization: { ...current.garden.customization }, plants: current.garden.plants.map(p => ({ ...p })) };
      const unlocked = new Set(nextGarden.unlockedItems);

      if (body.selectedTheme !== undefined) {
        if (typeof body.selectedTheme !== 'string' || !(body.selectedTheme in GARDEN_THEMES)) {
          throw new Error('Invalid garden theme.');
        }
        const themeId = body.selectedTheme as GardenThemeId;
        if (!unlocked.has(`theme-${themeId}`)) {
          throw new Error('This theme unlocks at a higher garden level.');
        }
        nextGarden.selectedTheme = themeId;
      }

      if (body.customization && typeof body.customization === 'object') {
        const keys = ['flowerId', 'treeId', 'plantId', 'stoneId', 'butterflyId', 'decorId'] as const;
        const expectedCat: Record<(typeof keys)[number], string> = {
          flowerId: 'flower',
          treeId: 'tree',
          plantId: 'plant',
          stoneId: 'stone',
          butterflyId: 'butterfly',
          decorId: 'decor'
        };
        for (const key of keys) {
          const val = body.customization[key];
          if (val === undefined) continue;
          if (typeof val !== 'string') throw new Error('Invalid customization item.');
          const item = GARDEN_CATALOG.find(c => c.id === val && c.category === expectedCat[key]);
          if (!item) throw new Error('Unknown garden item.');
          if (!unlocked.has(val)) throw new Error(`${item.name} is not unlocked yet.`);
          nextGarden.customization[key] = val;
        }
      }

      if (body.renamePlant && typeof body.renamePlant === 'object') {
        const { id, name } = body.renamePlant;
        if (typeof id !== 'string' || typeof name !== 'string' || !name.trim() || name.trim().length > 40) {
          throw new Error('Plant name must be between 1 and 40 characters.');
        }
        const plant = nextGarden.plants.find(p => p.id === id);
        if (!plant) throw new Error('Plant not found.');
        plant.name = name.trim();
      }

      nextGarden.lastUpdated = new Date().toISOString();
      return { ...current, garden: nextGarden };
    });
    return NextResponse.json({ ok: true, garden: data.garden });
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unable to customize garden.');
  }
}
