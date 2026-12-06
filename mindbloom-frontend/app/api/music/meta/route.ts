import { NextRequest, NextResponse } from 'next/server';
import { getMusicItem } from '../../../../lib/music';

export const runtime = 'nodejs';

type MusicMeta = { thumbnail: string | null; title: string | null };
const TTL = 24 * 60 * 60 * 1000;
const cache = new Map<string, { at: number; meta: MusicMeta }>();

async function fetchOEmbed(spotifyUrl: string): Promise<MusicMeta> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`, {
      signal: controller.signal,
      cache: 'no-store'
    });
    if (!res.ok) return { thumbnail: null, title: null };
    const data = await res.json();
    return {
      thumbnail: typeof data?.thumbnail_url === 'string' ? data.thumbnail_url : null,
      title: typeof data?.title === 'string' ? data.title : null
    };
  } catch {
    return { thumbnail: null, title: null };
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get('ids') ?? '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 24);

  const entries = await Promise.all(
    ids.map(async id => {
      const item = getMusicItem(id);
      if (!item) return null;
      const hit = cache.get(id);
      if (hit && Date.now() - hit.at < TTL) return [id, hit.meta] as const;
      const meta = await fetchOEmbed(item.spotifyUrl);
      cache.set(id, { at: meta.thumbnail ? Date.now() : Date.now() - TTL + 60_000, meta });
      return [id, meta] as const;
    })
  );

  const valid = entries.filter((e): e is readonly [string, MusicMeta] => Boolean(e));
  return NextResponse.json(
    { meta: Object.fromEntries(valid) },
    { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } }
  );
}
