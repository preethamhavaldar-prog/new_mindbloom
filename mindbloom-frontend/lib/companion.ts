import { booksForMood, booksForTopics, toLite } from "./books";
import { getResource } from "./resources";
import type { BookLite, Mood } from "./types";

// A predetermined, keyword-based companion. It needs no API key and never runs out of
// tokens. It is deliberately simple: it does not diagnose, and it does not handle
// negation ("I'm not sad"). It is a fallback, not a replacement for real support.

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type GuidedResult = {
  reply: string;
  books: BookLite[];
  resource: { id: string; title: string } | null;
  crisis: boolean;
};

const CRISIS = /(suicid|kill myself|end my life|end it all|want to die|wanna die|hurt myself|harm myself|self[- ]?harm|cut myself|no reason to live|better off dead|don'?t want to (be here|live)|take my own life)/i;

export const CRISIS_REPLY =
  "I'm really glad you told me, and I'm sorry you're carrying this. Your safety matters most right now. If you might act on these thoughts or you are in immediate danger, please contact your local emergency number now (112 in India) or go to the nearest emergency room, and try to be with someone you trust. In India you can also call Tele-MANAS on 14416 or 1800-891-4416 (free, 24/7), or the KIRAN helpline on 1800-599-0019. If you are elsewhere, please look up your local crisis line. You do not have to go through this alone, and reaching out to someone who can be with you right now is a good next step.";

export function isCrisis(text: string): boolean {
  return CRISIS.test(text);
}

type Topic = {
  id: string;
  test: RegExp;
  mood: Mood;
  bookTopics: string[];
  resourceId: string;
  replies: string[];
};

// Order matters: the first matching topic wins.
const TOPICS: Topic[] = [
  {
    id: "sleep", test: /\b(sleep|insomnia|can'?t sleep|awake (all night|at night)|restless nights?)\b/i, mood: "Calm", bookTopics: ["mindfulness", "rest"], resourceId: "sleep-wind-down",
    replies: [
      "Poor sleep makes everything feel heavier. You are not alone in this. What usually happens when you try to fall asleep: does your mind race, or does your body feel restless?",
      "That sounds exhausting. A small, repeatable wind-down routine can help some people. Is there a particular worry that tends to show up at night?",
      "Thank you for telling me. Sleep struggles are very common when we are stressed. If it has gone on for weeks, a doctor can help too. What does your evening usually look like?"
    ]
  },
  {
    id: "study", test: /\b(exams?|study|studies|studying|assignments?|deadlines?|grades?|marks|semester|college|placements?|viva|backlogs?|results?)\b/i, mood: "Stressed", bookTopics: ["study", "focus"], resourceId: "study-reset",
    replies: [
      "That sounds like a lot of pressure. Studies can start to feel like one giant mountain when everything is due at once. What is the one thing that feels most urgent right now?",
      "It makes sense that exams and deadlines are weighing on you. It often helps to shrink the task: pick one small piece and give it just 10 focused minutes. Which piece could that be?",
      "Study stress is really common, and it does not mean you are not capable. Would you like to break the workload into smaller steps, or talk about how it is affecting you first?"
    ]
  },
  {
    id: "lonely", test: /\b(lonely|loneliness|alone|no friends|isolated|left out|nobody (cares|understands)|no one (cares|understands))\b/i, mood: "Sad", bookTopics: ["loneliness", "connection", "self-compassion"], resourceId: "journal-prompts",
    replies: [
      "Feeling lonely can hurt, and I'm glad you said it out loud. I'm here with you. Is it more that you have nobody around, or that you do not feel understood by the people around you?",
      "Thank you for trusting me with that. Loneliness is a feeling many people have, even in a crowd. Is there one person, even from the past, you would feel a little safer reaching out to?",
      "That sounds heavy. Small steps can help: a short message to someone, or a space like the Community tab. What feels doable today?"
    ]
  },
  {
    id: "anxious", test: /\b(anxious|anxiety|panic|panicking|worried|worry|nervous|overthink\w*|scared|afraid|on edge|racing thoughts)\b/i, mood: "Anxious", bookTopics: ["anxiety", "mindfulness", "thoughts"], resourceId: "grounding",
    replies: [
      "That sounds uncomfortable. Anxiety can make your mind race ahead. Let's slow down together. Where do you feel it most in your body right now?",
      "Thank you for telling me. Worry often tries to protect us, but it can get loud. Would you like to try a quick grounding exercise, or tell me what the worry is about first?",
      "I hear you. When thoughts spin, it can help to name them one at a time. What is the thought that keeps coming back?"
    ]
  },
  {
    id: "sad", test: /\b(sad|crying|cry|depress\w*|hopeless|empty|numb|worthless|miserable|feel(ing)? (down|low))\b/i, mood: "Sad", bookTopics: ["comfort", "hope", "self-compassion"], resourceId: "journal-prompts",
    replies: [
      "I'm sorry you are feeling this way. It is okay to feel sad, and you do not have to explain it perfectly. Would you like to tell me what has been weighing on you?",
      "Thank you for sharing that. Low moments can feel very heavy. If this feeling has lasted for a while, talking to a doctor or counsellor can really help. For now, what is one small thing that would feel kind to you today?",
      "That sounds really hard. You are not a burden for feeling this. Would it help to write a few lines in your journal, or would you rather keep talking?"
    ]
  },
  {
    id: "stress", test: /\b(stress\w*|overwhelm\w*|pressure|burn(ed|t)? ?out|burnout|exhausted|too much|can'?t cope)\b/i, mood: "Stressed", bookTopics: ["stress", "burnout", "priorities"], resourceId: "breathe",
    replies: [
      "It sounds like you are carrying a lot. Let's make it a little smaller. If you could take one thing off your plate this week, what would it be?",
      "Thank you for saying so. When everything feels urgent, a short pause can help. Would a one-minute breathing break feel okay right now?",
      "That sounds exhausting. Being stressed does not mean you are failing. What part of this is weighing on you most?"
    ]
  },
  {
    id: "anger", test: /\b(angry|anger|furious|irritat\w*|frustrat\w*|annoyed|rage)\b/i, mood: "Stressed", bookTopics: ["stress", "mindfulness"], resourceId: "breathe",
    replies: [
      "Anger often shows up when something matters to us or when we feel unheard. What happened that set it off?",
      "That sounds frustrating. It is okay to feel this. Taking a few slow breaths before deciding what to do next can help. What do you need most right now?"
    ]
  },
  {
    id: "relationships", test: /\b(parents?|family|mother|father|mom|dad|brother|sister|breakup|broke up|relationship|girlfriend|boyfriend|partner|argument|fight with)\b/i, mood: "Sad", bookTopics: ["connection", "self-compassion"], resourceId: "journal-prompts",
    replies: [
      "Relationships can matter so much, and when they are strained it can affect everything. Would you like to tell me what happened?",
      "That sounds hard. It can help to separate what you feel from what you want to say. What do you most wish the other person understood?"
    ]
  },
  {
    id: "happy", test: /\b(happy|great|proud|excited|grateful|joyful|accomplished|achieved|good news)\b/i, mood: "Happy", bookTopics: ["joy", "creativity"], resourceId: "journal-prompts",
    replies: [
      "That's lovely to hear! 🌼 What made it feel good? Noticing it can help you find more of it.",
      "I'm glad things feel good right now. Would you like to capture this moment in your journal so you can revisit it on harder days?"
    ]
  },
  {
    id: "thanks", test: /\b(thanks|thank you|appreciate|helpful)\b/i, mood: "Okay", bookTopics: ["comfort"], resourceId: "journal-prompts",
    replies: [
      "You're very welcome. I'm glad this was useful. Is there anything else you would like to talk about or try?"
    ]
  },
  {
    id: "okay", test: /\b(okay|ok|fine|alright|meh|so-so|not bad)\b/i, mood: "Okay", bookTopics: ["habits", "comfort"], resourceId: "journal-prompts",
    replies: [
      "Okay is a perfectly valid place to be. Sometimes 'okay' hides a little tiredness or worry. Is there anything small on your mind?",
      "Thanks for checking in. If you could change one small thing about today, what would it be?"
    ]
  }
];

const GREETING = /^(hi+|hello|hey+|good (morning|evening|afternoon)|namaste)\b/i;
const BOOK_REQUEST = /\b(books?|reading|novel|read something|suggest something to read)\b/i;

const DEFAULTS: Record<Mood, string[]> = {
  Happy: ["I'm glad you're feeling good. 🌼 What do you think is contributing to that?", "That's lovely. Is there something you would like to celebrate or hold on to from today?"],
  Calm: ["A calm moment is worth protecting. What helped you get here?", "It sounds peaceful. What would you like to do with this calm energy?"],
  Okay: ["Thanks for sharing. I'm listening. What would make the next hour a little easier?", "Okay can mean many things. Is there anything on your mind, big or small?"],
  Sad: ["Thank you for telling me. I'm here and I'm listening. What has been weighing on you?", "I'm sorry it feels this way. You do not have to explain everything. What feels most important to say?"],
  Anxious: ["Thank you for sharing that. Let's go one step at a time. What is the worry that feels loudest right now?", "I'm here with you. Would you like to talk it through, or try a short grounding exercise?"],
  Stressed: ["That sounds like a lot to carry. What part feels heaviest right now?", "Thanks for telling me. If we could make one thing smaller together, what would it be?"]
};

const NEUTRAL_DEFAULTS = [
  "Thank you for sharing that with me. I'm listening. What part of it is weighing on you most?",
  "I hear you. Would you like to tell me a bit more about what happened?",
  "That sounds important. How has it been affecting you lately?"
];

function pick<T>(items: T[], index: number): T {
  return items[index % items.length];
}

function withBooks(topics: string[], mood: Mood | null): BookLite[] {
  const byTopic = booksForTopics(topics, 3);
  const list = byTopic.length ? byTopic : mood ? booksForMood(mood).slice(0, 3) : [];
  return list.map(toLite);
}

export function guidedReply(messages: ChatTurn[], mood?: Mood | null): GuidedResult {
  const userMessages = messages.filter(message => message.role === "user");
  const last = userMessages[userMessages.length - 1]?.content ?? "";
  const variant = Math.max(0, userMessages.length - 1);
  const currentMood = mood ?? null;

  if (isCrisis(last)) {
    return { reply: CRISIS_REPLY, books: [], resource: { id: "get-help", title: getResource("get-help")?.title ?? "Get help" }, crisis: true };
  }

  const topic = TOPICS.find(entry => entry.test.test(last));
  const resourceFor = (id: string) => {
    const resource = getResource(id);
    return resource ? { id: resource.id, title: resource.title } : null;
  };

  if (BOOK_REQUEST.test(last)) {
    const effectiveMood = topic?.mood ?? currentMood ?? "Okay";
    const books = topic ? withBooks(topic.bookTopics, effectiveMood) : booksForMood(effectiveMood).slice(0, 3).map(toLite);
    return {
      reply: `Happy to help. Here are a few books that might suit a ${effectiveMood.toLowerCase()} kind of day. You can save any of them to your reading list, or open the Book Mood Suggestor tab to see more.`,
      books,
      resource: null,
      crisis: false
    };
  }

  if (topic) {
    const showBooks = topic.id !== "thanks" && topic.id !== "okay";
    return {
      reply: pick(topic.replies, variant),
      books: showBooks && variant >= 1 ? withBooks(topic.bookTopics, topic.mood).slice(0, 2) : [],
      resource: topic.id === "thanks" ? null : resourceFor(topic.resourceId),
      crisis: false
    };
  }

  if (GREETING.test(last.trim()) && userMessages.length <= 1) {
    return { reply: "Hi, it's good to hear from you. 🌱 How are you feeling right now? You can share as much or as little as you like.", books: [], resource: null, crisis: false };
  }

  const replies = currentMood ? DEFAULTS[currentMood] : NEUTRAL_DEFAULTS;
  return { reply: pick(replies, variant), books: [], resource: null, crisis: false };
}
