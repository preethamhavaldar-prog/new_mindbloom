import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { applyGardenActivity } from '../../../lib/garden';
import { resolveDeliveries, toClientLetter } from '../../../lib/letters';
import { MUSIC_CATALOG } from '../../../lib/music';
import { deleteUser, readUser, updateUser } from '../../../lib/store';
import { badClient, fail, getClientId } from '../../../lib/server';
import { MOODS, type MindBloomData } from '../../../lib/types';

export const runtime = 'nodejs';

function sanitizeForClient(data: MindBloomData) {
  return {
    ...data,
    letters: data.letters.map(l => toClientLetter(l))
  };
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
  return NextResponse.json(sanitizeForClient(data));
}

export async function POST(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const body = await request.json().catch(() => null);
  if (!body || typeof body.type !== 'string') return fail('Invalid request.');

  const validMusicIds = new Set(MUSIC_CATALOG.map(m => m.id));

  try {
    const data = await updateUser(clientId, current => {
      switch (body.type) {
        case 'mood': {
          if (typeof body.mood !== 'string' || !(MOODS as readonly string[]).includes(body.mood)) throw new Error('Invalid mood.');
          const nextMoods = [...current.moods, { mood: body.mood, createdAt: new Date().toISOString() }].slice(-500);
          const { garden } = applyGardenActivity(current.garden, 'mood', `Checked in as ${body.mood}`);
          return { ...current, moods: nextMoods, garden };
        }
        case 'saved': {
          if (!Array.isArray(body.items) || body.items.length > 300 || !body.items.every((x: unknown) => typeof x === 'string' && x.length <= 200)) throw new Error('Invalid saved items.');
          return { ...current, saved: [...new Set<string>(body.items)] };
        }
        case 'savedMusic': {
          if (!Array.isArray(body.items) || body.items.length > 100 || !body.items.every((x: unknown) => typeof x === 'string' && validMusicIds.has(x))) throw new Error('Invalid saved music items.');
          return { ...current, savedMusic: [...new Set<string>(body.items)] };
        }
        case 'recentMusic': {
          if (typeof body.id !== 'string' || !validMusicIds.has(body.id)) throw new Error('Invalid music item.');
          const nextRecent = [body.id, ...current.recentMusic.filter(id => id !== body.id)].slice(0, 12);
          return { ...current, recentMusic: nextRecent };
        }
        case 'post': {
          if (typeof body.text !== 'string' || body.text.trim().length < 1 || body.text.length > 2000) throw new Error('Post must be between 1 and 2,000 characters.');
          const post = { id: randomUUID(), name: 'You (anonymous)', topic: 'Community space', text: body.text.trim(), likes: 0, createdAt: new Date().toISOString() };
          return { ...current, posts: [post, ...current.posts].slice(0, 300) };
        }
        default: throw new Error('Unknown data type.');
      }
    });
    return NextResponse.json({ ok: true, data: sanitizeForClient(data) });
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unable to save data.');
  }
}

// Permanently removes everything stored for this browser profile.
export async function DELETE(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  await deleteUser(clientId);
  return NextResponse.json({ ok: true });
}
