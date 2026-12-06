import { NextRequest, NextResponse } from 'next/server';
import { guidedReply, isCrisis, type ChatTurn } from '../../../lib/companion';
import { MOODS, type Mood } from '../../../lib/types';

export const runtime = 'nodejs';

const SYSTEM_PROMPT = 'You are Bloom, a warm, non-judgmental wellbeing companion. Listen, reflect feelings, and offer small practical coping ideas. You are not a therapist and must not diagnose, prescribe, or claim to provide treatment. Do not encourage dependence. If the user indicates imminent self-harm or danger, respond with empathy, encourage contacting local emergency services and a trusted person now, and do not leave them with only generic self-help advice. Avoid asking for identifying details. Keep replies concise (under 120 words).';

// Google AI (Gemini) via the Generative Language REST API. Get a free key at https://aistudio.google.com/apikey
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

// Tries Gemini first. If there is no key, the quota is used up, or the provider is unreachable,
// it falls back to the predetermined guided companion, so the chat never shows an error to the person.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || !Array.isArray(body.messages) || body.messages.length > 30) return NextResponse.json({ error: 'Invalid conversation.' }, { status: 400 });

  const messages: ChatTurn[] = body.messages
    .filter((m: any) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .map((m: any) => ({ role: m.role, content: m.content.slice(0, 3000) }));
  if (!messages.length) return NextResponse.json({ error: 'A message is required.' }, { status: 400 });

  const mood: Mood | null = typeof body.mood === 'string' && (MOODS as readonly string[]).includes(body.mood) ? (body.mood as Mood) : null;
  const lastUser = [...messages].reverse().find(m => m.role === 'user')?.content ?? '';
  const guided = () => {
    const result = guidedReply(messages, mood);
    return NextResponse.json({ reply: result.reply, source: 'guided', books: result.books, resource: result.resource, crisis: result.crisis });
  };

  // Safety first: crisis messages always get the reviewed, predetermined response.
  if (isCrisis(lastUser)) return guided();

  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) return guided();

  // Gemini requires the conversation to start with a "user" turn and alternate roles.
  const contents: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];
  for (const m of messages) {
    const role = m.role === 'assistant' ? 'model' : 'user';
    const last = contents[contents.length - 1];
    if (last && last.role === role) last.parts[0].text += `\n${m.content}`;
    else contents.push({ role, parts: [{ text: m.content }] });
  }
  while (contents.length && contents[0].role !== 'user') contents.shift();
  if (!contents.length) return guided();

  const system = mood ? `${SYSTEM_PROMPT} The person says they currently feel ${mood.toLowerCase()}.` : SYSTEM_PROMPT;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { temperature: 0.6, maxOutputTokens: 350 }
      })
    });
    clearTimeout(timer);
    if (!response.ok) return guided(); // includes 429 quota errors and invalid keys
    const result = await response.json();
    const reply = result.candidates?.[0]?.content?.parts?.map((p: any) => p?.text ?? '').join('').trim();
    if (!reply) return guided(); // blocked by safety filters or empty
    return NextResponse.json({ reply, source: 'ai', books: [], resource: null, crisis: false });
  } catch {
    return guided();
  }
}
