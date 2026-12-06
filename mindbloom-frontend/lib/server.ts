import { NextRequest, NextResponse } from 'next/server';
import { MOODS, type Mood } from './types';

// Lightweight per-browser partition. This is NOT authentication.
export function getClientId(request: NextRequest): string | null {
  const id = request.headers.get('x-client-id') || '';
  return /^[a-zA-Z0-9_-]{8,80}$/.test(id) ? id : null;
}

export function badClient() {
  return NextResponse.json({ error: 'A valid client ID is required.' }, { status: 400 });
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

// undefined = not provided, null = clear the mood, otherwise a valid mood. Throws on anything else.
export function parseMood(value: unknown): Mood | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (typeof value === 'string' && (MOODS as readonly string[]).includes(value)) return value as Mood;
  throw new Error('Invalid mood.');
}
