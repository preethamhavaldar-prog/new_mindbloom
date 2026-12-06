import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { applyGardenActivity } from '../../../lib/garden';
import { resolveDeliveries, toClientLetter } from '../../../lib/letters';
import { badClient, fail, getClientId, parseMood } from '../../../lib/server';
import { readUser, updateUser } from '../../../lib/store';
import { LETTER_CATEGORIES, type FutureLetter, type GardenState, type LetterCategory } from '../../../lib/types';

export const runtime = 'nodejs';

const MAX_LETTERS = 500;

function parseFutureDeliveryDate(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) throw new Error('A delivery date is required.');
  const trimmed = raw.trim();
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T00:00:00.000Z` : trimmed;
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) throw new Error('Invalid delivery date.');
  // Must be scheduled in the future (at least tomorrow's date or > now)
  const todayStart = new Date().toISOString().slice(0, 10);
  if (iso.slice(0, 10) <= todayStart && ms <= Date.now()) {
    throw new Error('Please choose a future delivery date.');
  }
  return new Date(ms).toISOString();
}

export async function GET(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();

  let data = await readUser(clientId);
  const resolved = resolveDeliveries(data.letters);
  if (resolved.changed) {
    data = await updateUser(clientId, current => {
      const r = resolveDeliveries(current.letters);
      return r.changed ? { ...current, letters: r.letters } : current;
    });
  }

  const sorted = [...data.letters].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({
    letters: sorted.map(letter => toClientLetter(letter)),
    total: sorted.length
  });
}

export async function POST(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail('Invalid request.');

  try {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (title.length < 2 || title.length > 160) {
      throw new Error('Letter title must be between 2 and 160 characters.');
    }
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    if (content.length < 2 || content.length > 20000) {
      throw new Error('Letter content must be between 2 and 20,000 characters.');
    }
    const mood = parseMood(body.mood) ?? null;
    const category: LetterCategory =
      typeof body.category === 'string' && (LETTER_CATEGORIES as readonly string[]).includes(body.category)
        ? (body.category as LetterCategory)
        : 'Reflection';
    if (body.category !== undefined && !(LETTER_CATEGORIES as readonly string[]).includes(body.category)) {
      throw new Error('Invalid letter category.');
    }

    const deliveryDate = parseFutureDeliveryDate(body.deliveryDate);
    const now = new Date().toISOString();
    const letter: FutureLetter = {
      id: randomUUID(),
      title,
      content,
      mood,
      category,
      createdAt: now,
      deliveryDate,
      status: 'scheduled',
      deliveredAt: null,
      updatedAt: now
    };

    let nextGarden: GardenState | null = null;
    await updateUser(clientId, current => {
      if (current.letters.length >= MAX_LETTERS) {
        throw new Error('Maximum limit of 500 letters reached.');
      }
      const { garden } = applyGardenActivity(current.garden, 'letter', `Sealed a letter: ${title.slice(0, 50)}`);
      nextGarden = garden;
      return { ...current, letters: [letter, ...current.letters], garden };
    });

    return NextResponse.json(
      { ok: true, letter: toClientLetter(letter), garden: nextGarden },
      { status: 201 }
    );
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unable to save letter.');
  }
}
