import { NextRequest, NextResponse } from 'next/server';
import { badClient, fail, getClientId } from '../../../../lib/server';
import { updateUser } from '../../../../lib/store';
import { WIN_CATEGORIES, type LittleWin, type WinCategory } from '../../../../lib/types';

export const runtime = 'nodejs';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clientId = getClientId(request);
  if (!clientId) return badClient();
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail('Invalid request.');

  try {
    let updated: LittleWin | null = null;
    await updateUser(clientId, current => {
      const index = current.littleWins.findIndex(w => w.id === id);
      if (index === -1) throw new Error('NOT_FOUND');
      const existing = current.littleWins[index];

      let nextTitle = existing.title;
      if (body.title !== undefined) {
        if (typeof body.title !== 'string' || body.title.trim().length < 2 || body.title.trim().length > 160) {
          throw new Error('Win title must be between 2 and 160 characters.');
        }
        nextTitle = body.title.trim();
      }

      let nextDesc = existing.description;
      if (body.description !== undefined) {
        if (typeof body.description !== 'string') throw new Error('Invalid description.');
        nextDesc = body.description.trim().slice(0, 600);
      }

      let nextCat: WinCategory = existing.category;
      if (body.category !== undefined) {
        if (typeof body.category !== 'string' || !(WIN_CATEGORIES as readonly string[]).includes(body.category)) {
          throw new Error('Invalid category.');
        }
        nextCat = body.category as WinCategory;
      }

      let nextDate = existing.date;
      if (body.date !== undefined) {
        const today = new Date().toISOString().slice(0, 10);
        if (typeof body.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.date) || body.date > today) {
          throw new Error('Invalid win date.');
        }
        nextDate = body.date;
      }

      updated = {
        ...existing,
        title: nextTitle,
        description: nextDesc,
        category: nextCat,
        date: nextDate,
        updatedAt: new Date().toISOString()
      };
      const littleWins = [...current.littleWins];
      littleWins[index] = updated;
      return { ...current, littleWins };
    });
    return NextResponse.json({ ok: true, win: updated });
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') return fail('Little Win not found.', 404);
    return fail(error instanceof Error ? error.message : 'Unable to update Little Win.');
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clientId = getClientId(request);
  if (!clientId) return badClient();

  try {
    await updateUser(clientId, current => {
      if (!current.littleWins.some(w => w.id === id)) throw new Error('NOT_FOUND');
      return { ...current, littleWins: current.littleWins.filter(w => w.id !== id) };
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') return fail('Little Win not found.', 404);
    return fail('Unable to delete Little Win.');
  }
}
