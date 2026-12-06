import { NextRequest, NextResponse } from 'next/server';
import { resourcesForMood, searchResources } from '../../../lib/resources';
import { MOODS, type Mood } from '../../../lib/types';

export const runtime = 'nodejs';

// GET /api/resources?mood=Anxious -> only the resources chosen for that mood (summary fields only)
// GET /api/resources?q=sleep&category=Calming -> search the whole library
export function GET(request: NextRequest) {
  const mood = request.nextUrl.searchParams.get('mood');
  const q = request.nextUrl.searchParams.get('q') ?? '';
  const category = request.nextUrl.searchParams.get('category');
  if (mood && !(MOODS as readonly string[]).includes(mood)) {
    return NextResponse.json({ error: 'Invalid mood.' }, { status: 400 });
  }
  const list = mood ? resourcesForMood(mood as Mood) : searchResources(q, category);
  const resources = list.map(({ id, icon, title, summary, tag, category }) => ({ id, icon, title, summary, tag, category }));
  return NextResponse.json({ resources });
}
