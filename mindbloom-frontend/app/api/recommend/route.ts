import { NextRequest, NextResponse } from 'next/server';
import { CRISIS_REPLY, isCrisis } from '../../../lib/companion';
import { getBook } from '../../../lib/books';
import { recommendBooks } from '../../../lib/recommend';
import { MOODS, type Mood } from '../../../lib/types';

export const runtime = 'nodejs';

// POST /api/recommend { text: "I feel lonely and tired", mood?: "Sad" }
// -> { crisis, mood, emotions, results: [{ book, match, why }] }
// Uses the built-in emotion map. If GEMINI_API_KEY is set, Gemini also reads the feeling to improve the match.
async function geminiReading(text: string, key: string): Promise<{ mood?: string; topics?: string[] } | null> {
  const topics = 'joy, perspective, habits, creativity, purpose, hope, focus, mindfulness, rest, breathing, comfort, connection, fiction, study, growth, self-compassion, kindness, depression, resilience, grief, loneliness, anxiety, tools, thoughts, burnout, stress, priorities, science, worry';
  const prompt = `A person describes how they feel: """${text.slice(0, 600)}"""\nReply with JSON only: {"mood": one of ${MOODS.join(', ')}, "topics": up to 4 items chosen only from: ${topics}}.`;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(process.env.GEMINI_MODEL || 'gemini-2.0-flash')}:generateContent`, {
      method: 'POST', signal: controller.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0, maxOutputTokens: 120, responseMimeType: 'application/json' } })
    });
    clearTimeout(timer);
    if (!response.ok) return null;
    const result = await response.json();
    const raw = result.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = JSON.parse(String(raw).replace(/```json|```/g, '').trim());
    return { mood: typeof parsed.mood === 'string' ? parsed.mood : undefined, topics: Array.isArray(parsed.topics) ? parsed.topics.filter((t: unknown) => typeof t === 'string').slice(0, 4) : [] };
  } catch { return null; }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const text = typeof body?.text === 'string' ? body.text.trim().slice(0, 1000) : '';
  if (text.length < 2) return NextResponse.json({ error: 'Tell me a little about how you feel.' }, { status: 400 });
  const currentMood: Mood | null = typeof body?.mood === 'string' && (MOODS as readonly string[]).includes(body.mood) ? body.mood : null;

  // Safety first: no book list for someone in crisis, just support.
  if (isCrisis(text)) return NextResponse.json({ crisis: true, message: CRISIS_REPLY, mood: null, emotions: [], results: [] });

  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  const ai = key ? await geminiReading(text, key) : null;
  const { mood, emotions, matches } = recommendBooks(text, { currentMood, ai, limit: 6 });
  const results = matches.map(m => ({ book: getBook(m.id)!, match: m.match, why: m.why })).filter(r => r.book);
  return NextResponse.json({ crisis: false, mood, emotions, source: ai ? 'ai' : 'guided', results });
}
