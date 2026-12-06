import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { applyGardenActivity } from '../../../lib/garden';
import { badClient, fail, getClientId } from '../../../lib/server';
import { readUser, updateUser } from '../../../lib/store';
import { WIN_CATEGORIES, type GardenState, type LittleWin, type WinCategory } from '../../../lib/types';
import { nextMilestone, unlockedMilestones, weeklyWinsSummary } from '../../../lib/wins';

export const runtime = 'nodejs';

const MAX_WINS = 1000;

export async function GET(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const category = request.nextUrl.searchParams.get('category');
  const from = request.nextUrl.searchParams.get('from');
  const to = request.nextUrl.searchParams.get('to');

  const data = await readUser(clientId);
  const all = [...data.littleWins].sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));

  const filtered = all.filter(win => {
    if (category && category !== 'All' && win.category !== category) return false;
    if (from && win.date < from) return false;
    if (to && win.date > to) return false;
    return true;
  });

  return NextResponse.json({
    wins: filtered,
    total: all.length,
    milestones: unlockedMilestones(all.length),
    nextMilestone: nextMilestone(all.length),
    weekly: weeklyWinsSummary(all)
  });
}

export async function POST(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail('Invalid request.');

  try {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (title.length < 2 || title.length > 160) throw new Error('Win title must be between 2 and 160 characters.');

    const description = typeof body.description === 'string' ? body.description.trim().slice(0, 600) : '';
    const category: WinCategory =
      typeof body.category === 'string' && (WIN_CATEGORIES as readonly string[]).includes(body.category)
        ? (body.category as WinCategory)
        : 'Other';
    if (body.category !== undefined && !(WIN_CATEGORIES as readonly string[]).includes(body.category)) {
      throw new Error('Invalid category.');
    }

    const today = new Date().toISOString().slice(0, 10);
    const date = typeof body.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : today;
    if (date > today) throw new Error('Win date cannot be in the future.');

    const now = new Date().toISOString();
    const win: LittleWin = {
      id: randomUUID(),
      title,
      description,
      category,
      date,
      createdAt: now,
      updatedAt: now
    };

    let nextGarden: GardenState | null = null;
    let gardenOutcome = { awarded: 0, capped: false, newlyUnlocked: [] as string[], leveledUp: false };
    let totalWins = 0;

    await updateUser(clientId, current => {
      if (current.littleWins.length >= MAX_WINS) throw new Error('Maximum limit of 1,000 wins reached.');

      // Prevent duplicate title + date spam from farming garden points
      const normalizedTitle = title.toLowerCase();
      const duplicateSameDay = current.littleWins.some(
        w => w.date === date && w.title.trim().toLowerCase() === normalizedTitle
      );

      let garden = current.garden;
      if (!duplicateSameDay) {
        const res = applyGardenActivity(current.garden, 'win', `Little Win: ${title.slice(0, 60)}`);
        garden = res.garden;
        gardenOutcome = {
          awarded: res.awarded,
          capped: res.capped,
          newlyUnlocked: res.newlyUnlocked,
          leveledUp: res.leveledUp
        };
      }
      nextGarden = garden;
      const nextWins = [win, ...current.littleWins];
      totalWins = nextWins.length;
      return { ...current, littleWins: nextWins, garden };
    });

    return NextResponse.json(
      {
        ok: true,
        win,
        total: totalWins,
        milestones: unlockedMilestones(totalWins),
        nextMilestone: nextMilestone(totalWins),
        garden: nextGarden,
        gardenOutcome
      },
      { status: 201 }
    );
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unable to save Little Win.');
  }
}
