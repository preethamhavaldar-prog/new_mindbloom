import { NextResponse } from 'next/server';
import { getResource } from '../../../../lib/resources';

export const runtime = 'nodejs';

// GET /api/resources/:id -> the full content of one resource
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // Next.js 15+/16: params is a Promise
  const resource = getResource(id);
  if (!resource) return NextResponse.json({ error: 'Resource not found.' }, { status: 404 });
  return NextResponse.json({ resource });
}
