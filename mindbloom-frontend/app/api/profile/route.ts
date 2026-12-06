import { NextRequest, NextResponse } from 'next/server';
import { readUser, updateUser } from '../../../lib/store';
import { badClient, fail, getClientId } from '../../../lib/server';
import { AVATARS, FOCUS_AREAS, PROFILE_COLORS } from '../../../lib/types';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const data = await readUser(clientId);
  return NextResponse.json({ profile: data.profile, createdAt: data.createdAt });
}

// PUT /api/profile { displayName, avatar, color, bio, focus }
export async function PUT(request: NextRequest) {
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail('Invalid request.');

  try {
    const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
    const bio = typeof body.bio === 'string' ? body.bio.trim() : '';
    if (displayName.length > 40) throw new Error('Name must be 40 characters or fewer.');
    if (bio.length > 280) throw new Error('Bio must be 280 characters or fewer.');
    if (!(AVATARS as readonly string[]).includes(body.avatar)) throw new Error('Invalid avatar.');
    if (!(PROFILE_COLORS as readonly string[]).includes(body.color)) throw new Error('Invalid colour.');
    if (!Array.isArray(body.focus) || body.focus.length > FOCUS_AREAS.length || !body.focus.every((f: unknown) => typeof f === 'string' && (FOCUS_AREAS as readonly string[]).includes(f))) throw new Error('Invalid focus areas.');

    const data = await updateUser(clientId, current => ({
      ...current,
      profile: { displayName, bio, avatar: body.avatar, color: body.color, focus: [...new Set<string>(body.focus)], updatedAt: new Date().toISOString() }
    }));
    return NextResponse.json({ ok: true, profile: data.profile, createdAt: data.createdAt });
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unable to save profile.');
  }
}
