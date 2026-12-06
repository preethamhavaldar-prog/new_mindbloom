import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { applyGardenActivity } from '../../../lib/garden';
import { readUser, updateUser } from '../../../lib/store';
import { badClient, fail, getClientId, parseMood } from '../../../lib/server';
import type { GardenState, JournalEntry } from '../../../lib/types';

export const runtime = 'nodejs';

const MAX_TEXT = 20000;
const MAX_ENTRIES = 1000;

// GET /api/journal -> all notes, newest edit first
export async function GET(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const { entries } = await readUser(clientId);
  return NextResponse.json({ entries: [...entries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) });
}

// POST /api/journal { text?, mood? } -> creates a note; the server stamps the date and time
export async function POST(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const body = await request.json().catch(() => ({}));
  try {
    const text = body?.text === undefined ? '' : body.text;
    if (typeof text !== 'string' || text.length > MAX_TEXT) throw new Error('A note must be under 20,000 characters.');
    const mood = parseMood(body?.mood) ?? null;
    const now = new Date().toISOString();
    const entry: JournalEntry = { id: randomUUID(), text, mood, createdAt: now, updatedAt: now };
    let nextGarden: GardenState | null = null;
    await updateUser(clientId, current => {
      if (current.entries.length >= MAX_ENTRIES) throw new Error('You have reached the limit of 1,000 notes. Delete some to add more.');
      let garden = current.garden;
      if (text.trim().length >= 10) {
        garden = applyGardenActivity(current.garden, 'journal', 'Started a journal entry').garden;
      }
      nextGarden = garden;
      return { ...current, entries: [entry, ...current.entries], garden };
    });
    return NextResponse.json({ ok: true, entry, garden: nextGarden }, { status: 201 });
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unable to save note.');
  }
}
