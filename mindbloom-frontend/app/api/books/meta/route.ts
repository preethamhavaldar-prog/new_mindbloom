import { NextRequest, NextResponse } from 'next/server';
import { getBook } from '../../../../lib/books';
import { metaFor } from '../../../../lib/bookmeta';

export const runtime = 'nodejs';

// GET /api/books/meta?ids=atomic-habits,flow -> { meta: { "atomic-habits": {cover, infoLink, ...} } }
export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get('ids') ?? '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 16);
  const books = ids.map(getBook).filter((b): b is NonNullable<typeof b> => Boolean(b));
  const entries = await Promise.all(books.map(async b => [b.id, await metaFor(b)] as const));
  return NextResponse.json({ meta: Object.fromEntries(entries) }, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } });
}
