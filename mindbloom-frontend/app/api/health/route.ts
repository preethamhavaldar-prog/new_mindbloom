import { NextResponse } from 'next/server';
import { pingStorage, storageStatus } from '../../../lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET /api/health -> Render's health check, and a quick way to see what the database is doing.
// Always returns 200 so a database outage never takes the whole site down: the app falls back
// to local storage and this endpoint tells you why.
//   storage: "supabase" (online) | "file" (local JSON file) | "memory" (nothing writable)
//   degraded: true when Supabase is configured but currently unreachable
export async function GET() {
  const ping = await pingStorage();
  const status = storageStatus();
  return NextResponse.json({
    ok: true,
    storage: status.backend,
    supabaseConfigured: status.configured,
    degraded: status.configured && !ping.ok,
    problem: ping.ok ? undefined : ping.error
  });
}
