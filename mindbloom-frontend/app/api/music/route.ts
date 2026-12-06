import { NextRequest, NextResponse } from 'next/server';
import { MUSIC_CATALOG, calmSounds, musicForMood } from '../../../lib/music';
import { badClient, fail, getClientId } from '../../../lib/server';
import { readUser, updateUser } from '../../../lib/store';
import { MOODS, type Mood } from '../../../lib/types';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const mood = request.nextUrl.searchParams.get('mood');
  if (mood && !(MOODS as readonly string[]).includes(mood)) {
    return fail('Invalid mood.', 400);
  }
  const recommendations = mood ? musicForMood(mood as Mood) : MUSIC_CATALOG;
  return NextResponse.json({
    recommendations,
    calmSounds: calmSounds(),
    total: MUSIC_CATALOG.length
  });
}

// POST /api/music { action: "toggleSave" | "view", id: string }
export async function POST(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const body = await request.json().catch(() => null);
  if (!body || typeof body.action !== 'string' || typeof body.id !== 'string') {
    return fail('Invalid request.');
  }
  if (!MUSIC_CATALOG.some(item => item.id === body.id)) {
    return fail('Music item not found.', 404);
  }

  try {
    const data = await updateUser(clientId, current => {
      if (body.action === 'toggleSave') {
        const exists = current.savedMusic.includes(body.id);
        const savedMusic = exists
          ? current.savedMusic.filter(x => x !== body.id)
          : [body.id, ...current.savedMusic].slice(0, 100);
        return { ...current, savedMusic };
      }
      if (body.action === 'view') {
        const recentMusic = [body.id, ...current.recentMusic.filter(x => x !== body.id)].slice(0, 12);
        return { ...current, recentMusic };
      }
      throw new Error('Unknown action.');
    });
    return NextResponse.json({ ok: true, savedMusic: data.savedMusic, recentMusic: data.recentMusic });
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unable to update music preferences.');
  }
}

export async function PUT(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const data = await readUser(clientId);
  return NextResponse.json({ savedMusic: data.savedMusic, recentMusic: data.recentMusic });
}
