import { NextRequest, NextResponse } from 'next/server';
import { isDeliveryEligible, resolveDeliveries, toClientLetter } from '../../../../lib/letters';
import { badClient, fail, getClientId, parseMood } from '../../../../lib/server';
import { readUser, updateUser } from '../../../../lib/store';
import { LETTER_CATEGORIES, type FutureLetter, type LetterCategory } from '../../../../lib/types';

export const runtime = 'nodejs';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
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

  const letter = data.letters.find(l => l.id === id);
  if (!letter) return fail('Letter not found.', 404);
  if (letter.status === 'scheduled' && !isDeliveryEligible(letter)) {
    return fail('This letter is sealed until its delivery date.', 403);
  }
  return NextResponse.json({ letter: toClientLetter(letter) });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail('Invalid request.');

  try {
    let updated: FutureLetter | null = null;
    await updateUser(clientId, current => {
      const resolved = resolveDeliveries(current.letters);
      const list = resolved.letters;
      const index = list.findIndex(l => l.id === id);
      if (index === -1) throw new Error('NOT_FOUND');
      const existing = list[index];

      // Status transitions: never allow forcing a scheduled letter to delivered early
      if (body.status !== undefined) {
        if (body.status === 'archived') {
          if (existing.status === 'scheduled') {
            throw new Error('Scheduled letters cannot be archived before delivery.');
          }
          updated = { ...existing, status: 'archived', updatedAt: new Date().toISOString() };
        } else if (body.status === 'delivered') {
          if (existing.status !== 'archived') {
            throw new Error('Cannot force-deliver a scheduled letter before its delivery date.');
          }
          updated = { ...existing, status: 'delivered', updatedAt: new Date().toISOString() };
        } else {
          throw new Error('Invalid letter status update.');
        }
      } else {
        if (existing.status !== 'scheduled') {
          throw new Error('Delivered letters cannot be rewritten — they are a snapshot from your past self.');
        }
        let nextTitle = existing.title;
        if (body.title !== undefined) {
          if (typeof body.title !== 'string' || body.title.trim().length < 2 || body.title.trim().length > 160) {
            throw new Error('Letter title must be between 2 and 160 characters.');
          }
          nextTitle = body.title.trim();
        }
        let nextContent = existing.content;
        if (body.content !== undefined) {
          if (typeof body.content !== 'string' || body.content.trim().length < 2 || body.content.trim().length > 20000) {
            throw new Error('Letter content must be between 2 and 20,000 characters.');
          }
          nextContent = body.content.trim();
        }
        const parsedMood = parseMood(body.mood);
        let nextCategory: LetterCategory = existing.category;
        if (body.category !== undefined) {
          if (typeof body.category !== 'string' || !(LETTER_CATEGORIES as readonly string[]).includes(body.category)) {
            throw new Error('Invalid letter category.');
          }
          nextCategory = body.category as LetterCategory;
        }
        let nextDelivery = existing.deliveryDate;
        if (body.deliveryDate !== undefined) {
          if (typeof body.deliveryDate !== 'string') throw new Error('Invalid delivery date.');
          const trimmed = body.deliveryDate.trim();
          const iso = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T00:00:00.000Z` : trimmed;
          const ms = Date.parse(iso);
          const todayStart = new Date().toISOString().slice(0, 10);
          if (Number.isNaN(ms) || (iso.slice(0, 10) <= todayStart && ms <= Date.now())) {
            throw new Error('Please choose a future delivery date.');
          }
          nextDelivery = new Date(ms).toISOString();
        }
        updated = {
          ...existing,
          title: nextTitle,
          content: nextContent,
          mood: parsedMood !== undefined ? parsedMood : existing.mood,
          category: nextCategory,
          deliveryDate: nextDelivery,
          updatedAt: new Date().toISOString()
        };
      }

      const nextLetters = [...list];
      nextLetters[index] = updated!;
      return { ...current, letters: nextLetters };
    });

    return NextResponse.json({ ok: true, letter: toClientLetter(updated!) });
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') return fail('Letter not found.', 404);
    return fail(error instanceof Error ? error.message : 'Unable to update letter.');
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clientId = getClientId(request);
  if (!clientId) return badClient();

  try {
    await updateUser(clientId, current => {
      if (!current.letters.some(l => l.id === id)) throw new Error('NOT_FOUND');
      return { ...current, letters: current.letters.filter(l => l.id !== id) };
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') return fail('Letter not found.', 404);
    return fail('Unable to delete letter.');
  }
}
