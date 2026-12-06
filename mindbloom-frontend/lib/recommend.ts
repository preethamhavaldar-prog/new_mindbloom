import { BOOKS } from "./books";
import { MOODS, type BookMatch, type Mood } from "./types";

// Free-text "describe how you feel" recommender, adapted from the book-mood-recommender project.
// Words the person types are expanded through an emotion map into a mood and book topics,
// then every catalogue book is scored. It needs no API key; Gemini can refine the reading when a key is set.

type Feeling = { mood: Mood; topics: string[]; words: string[]; label: string };

export const EMOTION_MAP: Feeling[] = [
  { label: "sad", mood: "Sad", topics: ["comfort", "hope", "self-compassion"], words: ["sad", "lonely", "heartbroken", "empty", "depressed", "down", "low", "crying", "miserable", "numb", "hopeless", "grieving", "grief", "lost someone", "breakup", "broke up", "unhappy"] },
  { label: "lonely", mood: "Sad", topics: ["loneliness", "connection"], words: ["lonely", "alone", "isolated", "no friends", "left out", "disconnected", "homesick"] },
  { label: "anxious", mood: "Anxious", topics: ["anxiety", "thoughts", "mindfulness", "tools"], words: ["anxious", "anxiety", "worried", "worry", "panic", "nervous", "overthinking", "scared", "afraid", "on edge", "restless", "racing thoughts", "uneasy"] },
  { label: "stressed", mood: "Stressed", topics: ["stress", "burnout", "priorities"], words: ["stressed", "stress", "overwhelmed", "pressure", "burnout", "burned out", "exhausted", "tired", "drained", "too much", "deadline", "exams", "exam"] },
  { label: "unfocused", mood: "Stressed", topics: ["focus", "study", "habits"], words: ["distracted", "unfocused", "procrastinating", "procrastination", "can't focus", "cant focus", "study", "studying", "lazy", "unproductive"] },
  { label: "motivated", mood: "Okay", topics: ["habits", "growth", "purpose", "focus"], words: ["motivated", "productive", "disciplined", "focused", "driven", "ambitious", "determined", "want to improve", "self improvement", "stuck", "directionless", "lost in life", "bored"] },
  { label: "hopeful", mood: "Okay", topics: ["hope", "purpose", "resilience"], words: ["hopeful", "optimistic", "healing", "recovering", "inspired", "better", "starting over", "fresh start"] },
  { label: "calm", mood: "Calm", topics: ["mindfulness", "rest", "comfort"], words: ["calm", "peaceful", "balanced", "relaxed", "mindful", "quiet", "slow", "cozy", "content", "serene"] },
  { label: "happy", mood: "Happy", topics: ["joy", "creativity", "fiction"], words: ["happy", "excited", "joyful", "fun", "cheerful", "great", "good", "amazing", "thrilled", "grateful", "proud", "playful", "curious"] },
  { label: "okay", mood: "Okay", topics: ["habits", "comfort", "perspective"], words: ["okay", "fine", "meh", "alright", "so-so", "neutral", "average"] }
];

const STOP = new Set("the a an and or but i im i'm am is are was be to of in on for with my me it that this so very really just feel feeling feels felt today lately right now been have has had".split(" "));

const has = (text: string, phrase: string) => new RegExp(`(^|[^a-z])${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i").test(text);

/** Works out a mood, topics and the emotions found in free text. */
export function readFeeling(text: string, currentMood?: Mood | null): { mood: Mood | null; topics: string[]; emotions: string[]; tokens: string[] } {
  const lower = text.toLowerCase();
  const tally = new Map<Mood, number>();
  const topics = new Map<string, number>();
  const emotions: string[] = [];
  for (const f of EMOTION_MAP) {
    const hits = f.words.filter(w => has(lower, w)).length;
    if (!hits) continue;
    emotions.push(f.label);
    tally.set(f.mood, (tally.get(f.mood) ?? 0) + hits);
    f.topics.forEach(t => topics.set(t, (topics.get(t) ?? 0) + hits));
  }
  const mood = [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? currentMood ?? null;
  const tokens = lower.split(/[^a-z']+/).filter(t => t.length > 3 && !STOP.has(t));
  return { mood, topics: [...topics.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t), emotions: [...new Set(emotions)], tokens };
}

export function recommendBooks(text: string, opts: { currentMood?: Mood | null; ai?: { mood?: string; topics?: string[] } | null; limit?: number } = {}): { mood: Mood | null; emotions: string[]; matches: BookMatch[] } {
  const base = readFeeling(text, opts.currentMood);
  let mood = base.mood;
  const topics = [...base.topics];
  if (opts.ai) {
    if (opts.ai.mood && (MOODS as readonly string[]).includes(opts.ai.mood)) mood = opts.ai.mood as Mood;
    for (const t of opts.ai.topics ?? []) if (!topics.includes(t)) topics.push(t);
  }
  const scored = BOOKS.map(book => {
    let score = 0;
    const reasons: string[] = [];
    if (mood) {
      const idx = book.moods.indexOf(mood);
      if (idx === 0) { score += 6; reasons.push(`it is a core read for feeling ${mood.toLowerCase()}`); }
      else if (idx > 0) { score += 3; reasons.push(`it also suits feeling ${mood.toLowerCase()}`); }
    }
    const shared = book.topics.filter(t => topics.includes(t));
    shared.forEach(t => (score += 3 + Math.max(0, 2 - topics.indexOf(t))));
    if (shared.length) reasons.push(`it explores ${shared.slice(0, 2).join(" and ")}`);
    const haystack = `${book.title} ${book.blurb} ${book.goodFor}`.toLowerCase();
    const wordHits = base.tokens.filter(t => haystack.includes(t)).length;
    if (wordHits) { score += Math.min(wordHits, 3); }
    return { book, score, reasons };
  }).filter(e => e.score > 0).sort((a, b) => b.score - a.score).slice(0, opts.limit ?? 6);

  const top = scored[0]?.score ?? 1;
  const matches: BookMatch[] = scored.map(e => ({
    id: e.book.id,
    score: e.score,
    match: Math.max(55, Math.min(98, Math.round((e.score / top) * 98))),
    why: e.reasons.length ? `Suggested because ${e.reasons.join(" and ")}.` : "Suggested for its gentle, broadly helpful themes."
  }));
  return { mood, emotions: base.emotions, matches };
}
