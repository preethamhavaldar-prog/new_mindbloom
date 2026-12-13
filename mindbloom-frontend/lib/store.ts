import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { emptyGarden, normalizeGarden, syncLegacyGardenIfEmpty } from './garden';
import {
  LETTER_CATEGORIES,
  MOODS,
  WIN_CATEGORIES,
  type FutureLetter,
  type JournalEntry,
  type LittleWin,
  type MindBloomData,
  type Profile
} from './types';

// Storage backends:
//  - Supabase (Postgres over its REST API) when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set. Use this on Render:
//    the data survives deploys, restarts and free-tier spin-downs.
//  - A local JSON file otherwise (fine for `npm run dev`). Set DATA_DIR to point it at a persistent disk.
const preferredDir = process.env.DATA_DIR || path.join(process.cwd(), 'data');
let dataDir = preferredDir;
let filePath = path.join(dataDir, 'mindbloom.json');
// Last-resort store if no folder is writable (read-only hosts): lives only as long as the server process.
let memory: Record<string, any> = {};
let memoryOnly = false;
function cleanEnv(value: string | undefined): string {
  return (value || '').trim().replace(/^["']|["']$/g, '').trim();
}

function cleanSupabaseKey(value: string | undefined): string {
  return cleanEnv(value).replace(/^Bearer\s+/i, '').trim();
}

function isJwtKey(key: string): boolean {
  return key.split('.').length === 3;
}

function parseJwtPayload(key: string): Record<string, any> | null {
  if (!isJwtKey(key)) return null;
  try {
    return JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function diagnoseKeyConfig(url: string, key: string): string | null {
  if (key.startsWith('sb_publishable_')) {
    return 'SUPABASE_SERVICE_ROLE_KEY is set to a publishable (sb_publishable_) key. Use the Secret key (sb_secret_) or legacy service_role key from Supabase Project Settings -> API Keys.';
  }
  if (key.startsWith('sbp_')) {
    return 'SUPABASE_SERVICE_ROLE_KEY is set to a Supabase personal access token (sbp_). Use the project Secret key (sb_secret_) or legacy service_role key from Project Settings -> API Keys.';
  }
  const payload = parseJwtPayload(key);
  if (payload) {
    if (payload.role === 'anon') {
      return 'SUPABASE_SERVICE_ROLE_KEY is set to the public anon key. Use the service_role or sb_secret_ key from Project Settings -> API Keys.';
    }
    const urlMatch = url.match(/^https?:\/\/([a-z0-9-]+)\.supabase\.co$/i);
    if (urlMatch && typeof payload.ref === 'string' && payload.ref !== urlMatch[1]) {
      return `SUPABASE_SERVICE_ROLE_KEY belongs to project "${payload.ref}", but SUPABASE_URL points to "${urlMatch[1]}".`;
    }
  }
  return null;
}

const SUPABASE_URL = cleanEnv(process.env.SUPABASE_URL).replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
const SUPABASE_KEY = cleanSupabaseKey(process.env.SUPABASE_SERVICE_ROLE_KEY);
const useSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);
const TABLE = 'mindbloom_users';

export type StorageStatus = { backend: 'supabase' | 'file' | 'memory'; configured: boolean; degraded: boolean; detail?: string };
let lastSupabaseError: string | null = null;
let supabaseDownUntil = 0; // while set in the future, skip Supabase and go straight to the local fallback

export function storageBackend(): 'supabase' | 'file' | 'memory' {
  if (memoryOnly) return 'memory';
  return useSupabase && Date.now() >= supabaseDownUntil ? 'supabase' : 'file';
}

export function storageStatus(): StorageStatus {
  const degraded = useSupabase && (Date.now() < supabaseDownUntil || lastSupabaseError !== null);
  return { backend: storageBackend(), configured: useSupabase, degraded, detail: degraded ? lastSupabaseError ?? undefined : undefined };
}

/** Actively checks that the database answers. Used by /api/health. */
export async function pingStorage(): Promise<{ ok: boolean; error?: string }> {
  if (!useSupabase) return { ok: true };
  const keyProblem = diagnoseKeyConfig(SUPABASE_URL, SUPABASE_KEY);
  if (keyProblem) {
    lastSupabaseError = keyProblem;
    supabaseDownUntil = Date.now() + 30_000;
    return { ok: false, error: keyProblem };
  }
  try {
    const response = await sb(`${TABLE}?select=client_id&limit=1`);
    if (!response.ok) {
      const text = await response.text().catch(() => '');
      console.error(`[store] Supabase ping failed (${response.status}): ${text.slice(0, 300)}`);
      const error = describeSupabaseError(response.status, text);
      lastSupabaseError = error;
      supabaseDownUntil = Date.now() + 30_000;
      return { ok: false, error };
    }
    lastSupabaseError = null;
    supabaseDownUntil = 0;
    return { ok: true };
  } catch (error) {
    const message = describeNetworkError(error);
    lastSupabaseError = message;
    supabaseDownUntil = Date.now() + 30_000;
    return { ok: false, error: message };
  }
}

function describeNetworkError(error: unknown): string {
  const name = (error as any)?.name;
  if (name === 'AbortError') return 'Supabase did not answer in time. A free project that was idle may be paused: open the Supabase dashboard and click Restore.';
  return 'Could not reach Supabase. Check SUPABASE_URL (it must look like https://xxxx.supabase.co) and that the project is not paused.';
}

function extractSupabaseMessage(body: string): string {
  try {
    const parsed = JSON.parse(body);
    const msg = parsed?.message || parsed?.error_description || parsed?.error || parsed?.hint;
    if (typeof msg === 'string' && msg.trim()) return msg.trim().slice(0, 180);
  } catch { /* plain text */ }
  return body.trim().slice(0, 180);
}

function describeSupabaseError(status: number, body: string): string {
  const detail = extractSupabaseMessage(body);
  if (/legacy api keys? (are|is) disabled/i.test(detail)) {
    return `Supabase returned ${status} (${detail}). Either put your new sb_secret_ key in SUPABASE_SERVICE_ROLE_KEY, or re-enable Legacy API keys in Supabase Project Settings -> API Keys.`;
  }
  if (status === 401 || status === 403) {
    const suffix = detail ? ` (${detail})` : '';
    return `Supabase returned ${status}${suffix}. Check that SUPABASE_URL matches the same project as SUPABASE_SERVICE_ROLE_KEY and that the key is the active sb_secret_ or service_role key from Project Settings -> API Keys.`;
  }
  if (status === 404 || /PGRST205|does not exist|schema cache/i.test(body)) return 'The table mindbloom_users does not exist yet. Run supabase/schema.sql in the Supabase SQL Editor.';
  if (status >= 500) return 'Supabase is having trouble or the project is paused.';
  return detail ? `Supabase returned ${status}: ${detail}` : `Supabase returned ${status}.`;
}

const emptyProfile = (): Profile => ({ displayName: '', avatar: '🌸', color: '#1d3a2e', bio: '', focus: [], updatedAt: null });
const emptyData = (): MindBloomData => ({
  createdAt: null,
  profile: emptyProfile(),
  moods: [],
  entries: [],
  saved: [],
  posts: [],
  garden: emptyGarden(),
  littleWins: [],
  savedMusic: [],
  recentMusic: [],
  letters: []
});

// Fills in anything missing and migrates the old single "journal" field into a dated note.
function normalize(raw: any): MindBloomData {
  const base = emptyData();
  if (!raw || typeof raw !== 'object') return base;
  const rawWins = Array.isArray(raw.littleWins) ? raw.littleWins : [];
  const littleWins: LittleWin[] = rawWins
    .filter((w: any) => w && typeof w.id === 'string' && typeof w.title === 'string')
    .map((w: any) => ({
      id: w.id,
      title: w.title.slice(0, 160),
      description: typeof w.description === 'string' ? w.description.slice(0, 600) : '',
      category: (WIN_CATEGORIES as readonly string[]).includes(w.category) ? w.category : 'Other',
      date: typeof w.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(w.date) ? w.date : new Date().toISOString().slice(0, 10),
      createdAt: typeof w.createdAt === 'string' ? w.createdAt : new Date().toISOString(),
      updatedAt: typeof w.updatedAt === 'string' ? w.updatedAt : new Date().toISOString()
    }));

  const rawLetters = Array.isArray(raw.letters) ? raw.letters : [];
  const letters: FutureLetter[] = rawLetters
    .filter((l: any) => l && typeof l.id === 'string' && typeof l.title === 'string')
    .map((l: any) => ({
      id: l.id,
      title: l.title.slice(0, 160),
      content: typeof l.content === 'string' ? l.content.slice(0, 20000) : '',
      mood: (MOODS as readonly string[]).includes(l.mood) ? l.mood : null,
      category: (LETTER_CATEGORIES as readonly string[]).includes(l.category) ? l.category : 'Reflection',
      createdAt: typeof l.createdAt === 'string' ? l.createdAt : new Date().toISOString(),
      deliveryDate: typeof l.deliveryDate === 'string' ? l.deliveryDate : new Date().toISOString(),
      status: l.status === 'delivered' || l.status === 'archived' ? l.status : 'scheduled',
      deliveredAt: typeof l.deliveredAt === 'string' ? l.deliveredAt : null,
      updatedAt: typeof l.updatedAt === 'string' ? l.updatedAt : new Date().toISOString()
    }));

  const data: MindBloomData = {
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : null,
    profile: { ...base.profile, ...(raw.profile && typeof raw.profile === 'object' ? raw.profile : {}) },
    moods: Array.isArray(raw.moods) ? raw.moods : [],
    entries: Array.isArray(raw.entries) ? raw.entries : [],
    saved: Array.isArray(raw.saved) ? raw.saved : [],
    posts: Array.isArray(raw.posts) ? raw.posts : [],
    garden: normalizeGarden(raw.garden),
    littleWins,
    savedMusic: Array.isArray(raw.savedMusic) ? raw.savedMusic.filter((x: unknown): x is string => typeof x === 'string').slice(0, 100) : [],
    recentMusic: Array.isArray(raw.recentMusic) ? raw.recentMusic.filter((x: unknown): x is string => typeof x === 'string').slice(0, 12) : [],
    letters
  };
  if (raw.journal && typeof raw.journal.text === 'string' && raw.journal.text.trim()) {
    const when = typeof raw.journal.updatedAt === 'string' ? raw.journal.updatedAt : new Date().toISOString();
    const legacy: JournalEntry = { id: randomUUID(), text: raw.journal.text, mood: null, createdAt: when, updatedAt: when };
    data.entries = [legacy, ...data.entries];
  }
  data.entries = data.entries.map(entry => ({ ...entry, mood: (MOODS as readonly string[]).includes(entry.mood as string) ? entry.mood : null }));
  return syncLegacyGardenIfEmpty(data);
}

// ---------- File backend ----------
async function readAll(): Promise<Record<string, any>> {
  if (memoryOnly) return memory;
  let text: string;
  try { text = await fs.readFile(filePath, 'utf8'); }
  catch (error: any) {
    if (error?.code === 'ENOENT') return {};
    throw error;
  }
  try { return JSON.parse(text); }
  catch {
    // Never silently overwrite a file we cannot parse: keep a copy first.
    await fs.rename(filePath, `${filePath}.corrupt-${Date.now()}`).catch(() => undefined);
    return {};
  }
}

async function writeAll(all: Record<string, any>) {
  if (memoryOnly) { memory = all; return; }
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(all, null, 2), 'utf8');
    await fs.rename(tmp, filePath);
  } catch (error: any) {
    // Read-only or missing folder (some hosts): try the OS temp dir once, then keep it in memory.
    console.error('[store] Could not write', filePath, error?.code || error);
    if (dataDir === preferredDir) {
      try {
        const os = await import('node:os');
        dataDir = path.join(os.tmpdir(), 'mindbloom');
        filePath = path.join(dataDir, 'mindbloom.json');
        return await writeAll(all);
      } catch { /* fall through */ }
    }
    memoryOnly = true;
    memory = all;
  }
}

// ---------- Supabase backend (PostgREST over fetch, no extra dependency) ----------
// Table: mindbloom_users (client_id text primary key, data jsonb, version int, updated_at timestamptz).
// Updates use optimistic concurrency on `version`, so two server instances cannot overwrite each other.
type Row = { data: any; version: number };

async function sb(pathAndQuery: string, init: { method?: string; body?: unknown; prefer?: string } = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    return await fetch(`${SUPABASE_URL}/rest/v1/${pathAndQuery}`, {
      method: init.method || 'GET',
      signal: controller.signal,
      cache: 'no-store',
      headers: {
        apikey: SUPABASE_KEY,
        // Legacy JWT service_role keys require Bearer auth; sb_secret_ keys are opaque and fail with 401 Invalid JWT if sent as Bearer.
        ...(isJwtKey(SUPABASE_KEY) ? { Authorization: `Bearer ${SUPABASE_KEY}` } : {}),
        'Content-Type': 'application/json',
        ...(init.prefer ? { Prefer: init.prefer } : {})
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body)
    });
  } catch (error) {
    throw new Error(describeNetworkError(error));
  } finally {
    clearTimeout(timer);
  }
}

async function failure(response: Response, action: string): Promise<Error> {
  const detail = await response.text().catch(() => '');
  console.error(`[store] Supabase ${action} failed (${response.status}): ${detail.slice(0, 300)}`);
  return new Error(describeSupabaseError(response.status, detail));
}

async function sbRead(clientId: string): Promise<Row | null> {
  const response = await sb(`${TABLE}?client_id=eq.${encodeURIComponent(clientId)}&select=data,version`);
  if (!response.ok) throw await failure(response, 'read');
  const rows = (await response.json()) as Row[];
  return rows[0] ?? null;
}

// Returns false when someone else changed the row first (caller re-reads and retries).
async function sbWrite(clientId: string, row: Row | null, next: MindBloomData): Promise<boolean> {
  if (!row) {
    const response = await sb(TABLE, { method: 'POST', prefer: 'return=minimal', body: { client_id: clientId, data: next, version: 1 } });
    if (response.status === 409) return false; // created by another request in the meantime
    if (!response.ok) throw await failure(response, 'insert');
    return true;
  }
  const response = await sb(`${TABLE}?client_id=eq.${encodeURIComponent(clientId)}&version=eq.${row.version}`, {
    method: 'PATCH',
    prefer: 'return=representation',
    body: { data: next, version: row.version + 1, updated_at: new Date().toISOString() }
  });
  if (!response.ok) throw await failure(response, 'update');
  const changed = (await response.json()) as unknown[];
  return changed.length > 0;
}

// ---------- Public API (unchanged) ----------
// Serialises writes inside one process so quick autosaves cannot overwrite each other.
let queue: Promise<unknown> = Promise.resolve();
function withLock<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(() => task());
  queue = run.catch(() => undefined);
  return run;
}

// Runs a Supabase task. If the database is offline or misconfigured, remember that for 30 seconds and
// let the caller use the local fallback instead of showing the person an error.
async function tryRemote<T>(task: () => Promise<T>): Promise<{ ok: true; value: T } | { ok: false }> {
  if (!useSupabase || Date.now() < supabaseDownUntil) return { ok: false };
  try {
    const value = await task();
    lastSupabaseError = null;
    return { ok: true, value };
  } catch (error) {
    lastSupabaseError = error instanceof Error && error.message ? error.message : 'Supabase is unavailable.';
    supabaseDownUntil = Date.now() + 30_000;
    console.error('[store] Supabase unavailable, using local fallback:', lastSupabaseError);
    return { ok: false };
  }
}

export async function readUser(clientId: string): Promise<MindBloomData> {
  const remote = await tryRemote(() => sbRead(clientId));
  if (remote.ok) {
    if (remote.value) return normalize(remote.value.data);
    // Nothing online yet: pick up anything saved locally while the database was unreachable.
    const local = (await readAll())[clientId];
    return normalize(local);
  }
  const all = await readAll();
  return normalize(all[clientId]);
}

export function updateUser(clientId: string, updater: (current: MindBloomData) => MindBloomData): Promise<MindBloomData> {
  return withLock(async () => {
    const remote = await tryRemote(async () => {
      for (let attempt = 0; attempt < 8; attempt++) {
        const row = await sbRead(clientId);
        // First write after an outage: start from whatever was saved locally.
        const base = row?.data ?? (await readAll())[clientId];
        const next = updater(normalize(base));
        if (!next.createdAt) next.createdAt = new Date().toISOString();
        if (await sbWrite(clientId, row, next)) return next;
        await new Promise(resolve => setTimeout(resolve, 20 + Math.random() * 60 * (attempt + 1)));
      }
      throw new Error('Could not save because of a conflicting update. Please try again.');
    });
    if (remote.ok) return remote.value;
    const all = await readAll();
    const next = updater(normalize(all[clientId]));
    if (!next.createdAt) next.createdAt = new Date().toISOString();
    all[clientId] = next;
    await writeAll(all);
    return next;
  });
}

export function deleteUser(clientId: string): Promise<void> {
  return withLock(async () => {
    await tryRemote(async () => {
      const response = await sb(`${TABLE}?client_id=eq.${encodeURIComponent(clientId)}`, { method: 'DELETE', prefer: 'return=minimal' });
      if (!response.ok) throw await failure(response, 'delete');
    });
    // Always clear the local copy too, so "delete everything" really deletes everything.
    const all = await readAll();
    delete all[clientId];
    await writeAll(all);
  });
}
