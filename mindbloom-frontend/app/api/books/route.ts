import { NextRequest, NextResponse } from 'next/server';
import { BOOKS, booksForMood, searchBooks } from '../../../lib/books';
import { MOODS, type Mood } from '../../../lib/types';

export const runtime = 'nodejs';

// GET /api/books?mood=Anxious&q=sleep -> predetermined catalogue, no API key needed
export function GET(request: NextRequest) {
  const mood = request.nextUrl.searchParams.get('mood');
  const q = request.nextUrl.searchParams.get('q') ?? '';
  if (mood && !(MOODS as readonly string[]).includes(mood)) {
    return NextResponse.json({ error: 'Invalid mood.' }, { status: 400 });
  }
  const base = mood ? booksForMood(mood as Mood) : BOOKS;
  const books = searchBooks(q, base);
  return NextResponse.json({ total: books.length, books });
}
