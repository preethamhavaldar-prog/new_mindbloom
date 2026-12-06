import { NextRequest, NextResponse } from 'next/server';
import { applyGardenActivity } from '../../../../lib/garden';
import { updateUser } from '../../../../lib/store';
import { badClient, fail, getClientId, parseMood } from '../../../../lib/server';
import type { GardenState, JournalEntry } from '../../../../lib/types';

export const runtime = 'nodejs';

const MAX_TEXT = 20000;

// PUT /api/journal/:id { text?, mood? } -> edits a note and refreshes its "edited" time
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // Next.js 15+/16: params is a Promise
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail('Invalid request.');

  try {
    if (body.text !== undefined && (typeof body.text !== 'string' || body.text.length > MAX_TEXT)) throw new Error('A note must be under 20,000 characters.');
    const mood = parseMood(body.mood);
    let updated: JournalEntry | null = null;
    let nextGarden: GardenState | null = null;
    await updateUser(clientId, current => {
      const index = current.entries.findIndex(entry => entry.id === id);
      if (index === -1) throw new Error('NOT_FOUND');
      const existing = current.entries[index];
      const nextText = body.text !== undefined ? body.text : existing.text;
      updated = {
        ...existing,
        text: nextText,
        mood: mood !== undefined ? mood : existing.mood,
        updatedAt: new Date().toISOString()
      };
      const entries = [...current.entries];
      entries[index] = updated;
      let garden = current.garden;
      if (existing.text.trim().length < 10 && nextText.trim().length >= 10) {
        garden = applyGardenActivity(current.garden, 'journal', 'Saved a journal reflection').garden;
      }
      nextGarden = garden;
      return { ...current, entries, garden };
    });
    return NextResponse.json({ ok: true, entry: updated, garden: nextGarden });
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') return fail('Note not found.', 404);
    return fail(error instanceof Error ? error.message : 'Unable to save note.');
  }
}

// DELETE /api/journal/:id
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // Next.js 15+/16: params is a Promise
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  try {
    await updateUser(clientId, current => {
      if (!current.entries.some(entry => entry.id === id)) throw new Error('NOT_FOUND');
      return { ...current, entries: current.entries.filter(entry => entry.id !== id) };
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') return fail('Note not found.', 404);
    return fail('Unable to delete note.');
  }
}
