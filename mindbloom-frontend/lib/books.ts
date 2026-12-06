import type { Book, BookLite, Mood } from "./types";

// Predetermined catalogue. It works without any API key or network access, so the
// Book Mood Suggestor always has something to show. The first mood in `moods` is the
// book's primary mood and is ranked first when that mood is selected.
export const BOOKS: Book[] = [
  // ---- Happy ----
  { id: "book-of-joy", title: "The Book of Joy", author: "Dalai Lama & Desmond Tutu", blurb: "A week-long conversation between two Nobel Peace Prize laureates about joy, adversity and compassion.", goodFor: "When you feel good and want to understand why it lasts.", moods: ["Happy", "Calm"], topics: ["joy", "perspective"], icon: "☀️", cover: "gold" },
  { id: "happiness-project", title: "The Happiness Project", author: "Gretchen Rubin", blurb: "A year of small, practical experiments in making everyday life happier.", goodFor: "When you want to turn a good mood into good habits.", moods: ["Happy", "Okay"], topics: ["habits", "joy"], icon: "🌼", cover: "peach" },
  { id: "big-magic", title: "Big Magic", author: "Elizabeth Gilbert", blurb: "An encouraging look at living with curiosity and creativity rather than fear.", goodFor: "When you feel energised and want to make something.", moods: ["Happy", "Okay"], topics: ["creativity"], icon: "✨", cover: "gold" },
  { id: "alchemist", title: "The Alchemist", author: "Paulo Coelho", blurb: "A short fable about following your own path and paying attention to the signs along the way.", goodFor: "A light, hopeful read for a bright day.", moods: ["Happy", "Okay"], topics: ["purpose", "hope"], icon: "🧭", cover: "gold" },
  { id: "ikigai", title: "Ikigai", author: "Héctor García & Francesc Miralles", blurb: "A gentle look at the Japanese idea of finding purpose in everyday routines.", goodFor: "When you want more meaning in ordinary days.", moods: ["Happy", "Okay", "Calm"], topics: ["purpose", "habits"], icon: "🎋", cover: "sage" },

  { id: "flow", title: "Flow", author: "Mihaly Csikszentmihalyi", blurb: "The psychology of optimal experience: how deep, absorbed focus makes ordinary days feel rich.", goodFor: "When you feel good and want to channel the energy into something absorbing.", moods: ["Happy", "Okay"], topics: ["focus", "joy"], icon: "🌊", cover: "sky" },

  // ---- Calm ----
  { id: "slow-down", title: "The Things You Can See Only When You Slow Down", author: "Haemin Sunim", blurb: "Short, calm reflections on rest, relationships and slowing down.", goodFor: "Quiet evenings and gentle, bite-sized reading.", moods: ["Calm", "Stressed", "Anxious"], topics: ["mindfulness", "rest"], icon: "🌿", cover: "sage" },
  { id: "wherever-you-go", title: "Wherever You Go, There You Are", author: "Jon Kabat-Zinn", blurb: "A classic, accessible introduction to mindfulness in daily life.", goodFor: "When you want to start a mindfulness habit.", moods: ["Calm", "Anxious", "Stressed"], topics: ["mindfulness"], icon: "🍃", cover: "sage" },
  { id: "miracle-of-mindfulness", title: "The Miracle of Mindfulness", author: "Thich Nhat Hanh", blurb: "A short guide to bringing full attention to ordinary tasks, like washing the dishes.", goodFor: "When your mind is busy and you want a simple anchor.", moods: ["Calm", "Anxious"], topics: ["mindfulness", "breathing"], icon: "🪷", cover: "sky" },
  { id: "peace-is-every-step", title: "Peace Is Every Step", author: "Thich Nhat Hanh", blurb: "Brief teachings on breathing and being present, written for everyday moments.", goodFor: "Reading one short chapter at a time.", moods: ["Calm", "Stressed"], topics: ["mindfulness", "breathing"], icon: "🕊️", cover: "sky" },
  { id: "little-book-of-hygge", title: "The Little Book of Hygge", author: "Meik Wiking", blurb: "A cosy guide to the Danish idea of comfort, togetherness and simple pleasures.", goodFor: "Slow weekends, warm drinks and small comforts.", moods: ["Calm", "Okay", "Sad"], topics: ["comfort", "connection"], icon: "🕯️", cover: "peach" },
  { id: "siddhartha", title: "Siddhartha", author: "Hermann Hesse", blurb: "A short novel about one man's search for meaning and inner peace.", goodFor: "When you feel reflective and want a thoughtful story.", moods: ["Calm", "Okay"], topics: ["purpose", "fiction"], icon: "🌊", cover: "sky" },

  // ---- Okay ----
  { id: "atomic-habits", title: "Atomic Habits", author: "James Clear", blurb: "A practical system for building small habits that add up over time.", goodFor: "When you feel steady and want to build better routines.", moods: ["Okay", "Stressed", "Happy"], topics: ["habits", "study"], icon: "🌱", cover: "peach" },
  { id: "comfort-book", title: "The Comfort Book", author: "Matt Haig", blurb: "Short notes, lists and reminders for ordinary and difficult days.", goodFor: "Dipping in and out when you need a small lift.", moods: ["Okay", "Sad", "Anxious"], topics: ["comfort", "hope"], icon: "☁️", cover: "lavender" },
  { id: "designing-your-life", title: "Designing Your Life", author: "Bill Burnett & Dave Evans", blurb: "Design-thinking tools for exploring what kind of life you want.", goodFor: "When things feel flat and you want direction.", moods: ["Okay"], topics: ["purpose", "study"], icon: "🧩", cover: "peach" },
  { id: "mindset", title: "Mindset", author: "Carol S. Dweck", blurb: "How believing you can grow changes the way you handle setbacks and learning.", goodFor: "Students facing grades, exams or feedback.", moods: ["Okay", "Stressed"], topics: ["study", "growth"], icon: "🌳", cover: "sage" },
  { id: "tuesdays-with-morrie", title: "Tuesdays with Morrie", author: "Mitch Albom", blurb: "Conversations with a former professor about what matters in life.", goodFor: "When you want perspective on priorities.", moods: ["Okay", "Sad"], topics: ["perspective", "connection"], icon: "📖", cover: "gold" },

  { id: "daily-stoic", title: "The Daily Stoic", author: "Ryan Holiday & Stephen Hanselman", blurb: "366 short meditations on perspective, discipline and equanimity, one page a day.", goodFor: "A steady day and a few quiet minutes of reading.", moods: ["Okay", "Calm"], topics: ["perspective", "habits"], icon: "🏛️", cover: "gold" },

  // ---- Sad ----
  { id: "gifts-of-imperfection", title: "The Gifts of Imperfection", author: "Brené Brown", blurb: "On self-compassion, letting go of perfectionism and feeling you are enough.", goodFor: "When you are being hard on yourself.", moods: ["Sad", "Anxious"], topics: ["self-compassion"], icon: "🤍", cover: "rose" },
  { id: "boy-mole-fox-horse", title: "The Boy, the Mole, the Fox and the Horse", author: "Charlie Mackesy", blurb: "A short illustrated book of kindness and gentle reassurance.", goodFor: "A very quick read when you have little energy.", moods: ["Sad", "Anxious"], topics: ["comfort", "kindness"], icon: "🐴", cover: "lavender" },
  { id: "midnight-library", title: "The Midnight Library", author: "Matt Haig", blurb: "A novel about regret and the many lives we might have lived, and finding value in the one you have.", goodFor: "When you would like a story rather than self-help.", moods: ["Sad", "Okay"], topics: ["fiction", "hope"], icon: "🌙", cover: "lavender", note: "Touches on depression and suicidal thoughts. Read when you feel ready." },
  { id: "reasons-to-stay-alive", title: "Reasons to Stay Alive", author: "Matt Haig", blurb: "A personal, hopeful account of living with depression and anxiety.", goodFor: "When you want to feel less alone with low mood.", moods: ["Sad", "Anxious"], topics: ["depression", "hope"], icon: "🌅", cover: "rose", note: "Discusses depression and suicidal thoughts. Read when you feel ready, and consider reading it alongside support." },
  { id: "when-things-fall-apart", title: "When Things Fall Apart", author: "Pema Chödrön", blurb: "Buddhist-inspired advice for staying with pain and uncertainty.", goodFor: "Hard stretches when nothing seems to go to plan.", moods: ["Sad", "Anxious"], topics: ["resilience"], icon: "🍂", cover: "peach" },
  { id: "option-b", title: "Option B", author: "Sheryl Sandberg & Adam Grant", blurb: "Facing adversity and building resilience after loss.", goodFor: "Coping with grief or a big setback.", moods: ["Sad"], topics: ["grief", "resilience"], icon: "🌦️", cover: "sky", note: "Discusses grief and bereavement." },
  { id: "together", title: "Together", author: "Vivek H. Murthy", blurb: "On loneliness and why human connection matters for our health.", goodFor: "When you feel lonely or disconnected.", moods: ["Sad", "Okay"], topics: ["loneliness", "connection"], icon: "🤝", cover: "rose" },
  { id: "daring-greatly", title: "Daring Greatly", author: "Brené Brown", blurb: "On vulnerability, shame and showing up as you are.", goodFor: "When you are afraid of being judged.", moods: ["Sad", "Anxious"], topics: ["self-compassion", "connection"], icon: "💛", cover: "gold" },
  { id: "mans-search-for-meaning", title: "Man's Search for Meaning", author: "Viktor E. Frankl", blurb: "A psychiatrist's reflections on finding meaning, drawn from his time in Nazi concentration camps.", goodFor: "When you are searching for purpose through a hard time.", moods: ["Sad", "Okay"], topics: ["purpose", "resilience"], icon: "🕯️", cover: "sky", note: "Contains descriptions of suffering in concentration camps." },

  // ---- Anxious ----
  { id: "anxiety-toolkit", title: "The Anxiety Toolkit", author: "Alice Boyes", blurb: "Practical strategies for working with anxious thoughts, by a psychologist.", goodFor: "When worry keeps looping and you want concrete tools.", moods: ["Anxious"], topics: ["anxiety", "tools"], icon: "🧰", cover: "lavender" },
  { id: "unwinding-anxiety", title: "Unwinding Anxiety", author: "Judson Brewer", blurb: "A neuroscientist and psychiatrist's approach to noticing and interrupting anxious habit loops.", goodFor: "When anxiety feels like a habit you cannot shake.", moods: ["Anxious", "Stressed"], topics: ["anxiety", "habits"], icon: "🌀", cover: "lavender" },
  { id: "feeling-good", title: "Feeling Good", author: "David D. Burns", blurb: "The classic cognitive behavioural therapy self-help guide to changing negative thinking.", goodFor: "When your thoughts are harsher than the facts.", moods: ["Anxious", "Sad"], topics: ["thoughts", "tools"], icon: "💭", cover: "sky" },
  { id: "worry-trick", title: "The Worry Trick", author: "David A. Carbonell", blurb: "Explains how struggling against worry can feed it, and what to do instead.", goodFor: "When you keep trying to think your way out of worry.", moods: ["Anxious"], topics: ["anxiety", "thoughts"], icon: "🪤", cover: "lavender" },
  { id: "ten-percent-happier", title: "10% Happier", author: "Dan Harris", blurb: "A sceptical news anchor's honest account of trying meditation.", goodFor: "If meditation sounds too woo-woo for you.", moods: ["Anxious", "Stressed"], topics: ["mindfulness"], icon: "🎙️", cover: "peach" },
  { id: "untethered-soul", title: "The Untethered Soul", author: "Michael A. Singer", blurb: "A reflective look at the constant inner chatter of the mind.", goodFor: "Overthinking nights.", moods: ["Anxious", "Calm"], topics: ["thoughts", "mindfulness"], icon: "🕊️", cover: "sky" },

  // ---- Stressed ----
  { id: "burnout", title: "Burnout", author: "Emily Nagoski & Amelia Nagoski", blurb: "Explains the stress cycle and how to actually complete it.", goodFor: "When you are running on empty.", moods: ["Stressed"], topics: ["burnout", "stress"], icon: "🔋", cover: "rose" },
  { id: "essentialism", title: "Essentialism", author: "Greg McKeown", blurb: "How to focus on the few things that matter and say no to the rest.", goodFor: "When your to-do list has taken over.", moods: ["Stressed", "Okay"], topics: ["study", "priorities"], icon: "🎯", cover: "sage" },
  { id: "four-thousand-weeks", title: "Four Thousand Weeks", author: "Oliver Burkeman", blurb: "A reframing of time management for people who can never fit everything in.", goodFor: "When there is never enough time.", moods: ["Stressed"], topics: ["priorities", "perspective"], icon: "⏳", cover: "gold" },
  { id: "deep-work", title: "Deep Work", author: "Cal Newport", blurb: "Strategies for focusing without distraction, useful for study and work.", goodFor: "Exam season and big projects.", moods: ["Stressed", "Okay"], topics: ["study", "focus"], icon: "🎧", cover: "sky" },
  { id: "make-it-stick", title: "Make It Stick", author: "Peter C. Brown, Henry L. Roediger III & Mark A. McDaniel", blurb: "Evidence-based study techniques that help you remember more with less cramming.", goodFor: "Studying smarter before exams.", moods: ["Stressed", "Okay"], topics: ["study"], icon: "📚", cover: "sage" },
  { id: "digital-minimalism", title: "Digital Minimalism", author: "Cal Newport", blurb: "A guide to using technology intentionally instead of constantly.", goodFor: "When your phone leaves you feeling frazzled.", moods: ["Stressed", "Anxious"], topics: ["focus", "habits"], icon: "📵", cover: "peach" },
  { id: "why-zebras", title: "Why Zebras Don't Get Ulcers", author: "Robert M. Sapolsky", blurb: "A readable explanation of how stress affects the body.", goodFor: "When you want to understand what stress is doing to you.", moods: ["Stressed", "Anxious"], topics: ["stress", "science"], icon: "🦓", cover: "sky" },
  { id: "how-to-stop-worrying", title: "How to Stop Worrying and Start Living", author: "Dale Carnegie", blurb: "Practical, old-school advice on living one day at a time.", goodFor: "When tomorrow feels like too much.", moods: ["Stressed", "Anxious"], topics: ["worry", "priorities"], icon: "🗓️", cover: "gold" },
  { id: "power-of-now", title: "The Power of Now", author: "Eckhart Tolle", blurb: "A spiritual guide to living in the present moment.", goodFor: "When you keep living in the future.", moods: ["Stressed", "Calm"], topics: ["mindfulness"], icon: "⏱️", cover: "sage" },

  // ---- Added: more real titles, including gentle fiction ----
  { id: "little-prince", title: "The Little Prince", author: "Antoine de Saint-Exupéry", blurb: "A tender fable about friendship, loss and seeing what matters with the heart.", goodFor: "A short, soothing read that works for sadness and calm alike.", moods: ["Calm", "Sad"], topics: ["comfort", "fiction", "perspective"], icon: "🌹", cover: "gold" },
  { id: "anne-green-gables", title: "Anne of Green Gables", author: "L. M. Montgomery", blurb: "An imaginative orphan finds a home and a world of friendship in a small island town.", goodFor: "When you want warmth, humour and a cheerful escape.", moods: ["Happy", "Okay"], topics: ["joy", "fiction", "connection"], icon: "🌾", cover: "peach" },
  { id: "harry-potter-1", title: "Harry Potter and the Philosopher's Stone", author: "J. K. Rowling", blurb: "A boy discovers he is a wizard and finds friendship and belonging at Hogwarts.", goodFor: "Pure comfort-reading and escape when you want something fun.", moods: ["Happy", "Okay", "Sad"], topics: ["joy", "fiction", "connection"], icon: "⚡", cover: "gold" },
  { id: "a-man-called-ove", title: "A Man Called Ove", author: "Fredrik Backman", blurb: "A grumpy widower is slowly drawn back into life by his unexpected neighbours.", goodFor: "When you want a funny, moving story about connection.", moods: ["Sad", "Okay"], topics: ["fiction", "connection", "hope"], icon: "🏡", cover: "sage", note: "Includes grief and themes of suicide." },
  { id: "wintering", title: "Wintering", author: "Katherine May", blurb: "A gentle essay collection on rest, retreat and getting through hard seasons of life.", goodFor: "When you need permission to slow down and recover.", moods: ["Sad", "Calm", "Stressed"], topics: ["rest", "resilience", "comfort"], icon: "❄️", cover: "sky" },
  { id: "radical-acceptance", title: "Radical Acceptance", author: "Tara Brach", blurb: "A psychologist and meditation teacher on meeting your own pain and shame with kindness.", goodFor: "When you are stuck in self-judgement.", moods: ["Sad", "Anxious"], topics: ["self-compassion", "mindfulness"], icon: "🫶", cover: "rose" },
  { id: "maybe-you-should-talk", title: "Maybe You Should Talk to Someone", author: "Lori Gottlieb", blurb: "A therapist becomes a patient. Warm, honest and funny about what therapy is really like.", goodFor: "When you are curious about therapy or feel less alone in struggling.", moods: ["Sad", "Anxious", "Okay"], topics: ["connection", "self-compassion"], icon: "🛋️", cover: "lavender" },
  { id: "mindfulness-plain-english", title: "Mindfulness in Plain English", author: "Bhante Henepola Gunaratana", blurb: "A clear, friendly manual for starting meditation, with no jargon.", goodFor: "A restless mind that wants simple instructions.", moods: ["Calm", "Anxious", "Stressed"], topics: ["mindfulness", "breathing"], icon: "🧘", cover: "sage" },
  { id: "how-to-do-nothing", title: "How to Do Nothing", author: "Jenny Odell", blurb: "A thoughtful case for resisting the attention economy and noticing the world around you.", goodFor: "When constant notifications leave you drained.", moods: ["Stressed", "Calm"], topics: ["focus", "rest", "perspective"], icon: "🌳", cover: "sage" },
  { id: "rest-book", title: "Rest", author: "Alex Soojung-Kim Pang", blurb: "Shows why deliberate rest makes you more creative and productive, not less.", goodFor: "When you feel guilty about taking a break.", moods: ["Stressed", "Okay"], topics: ["rest", "burnout", "habits"], icon: "🛌", cover: "sky" },
  { id: "hope-in-the-dark", title: "Hope in the Dark", author: "Rebecca Solnit", blurb: "Short, lyrical essays on why hope is a choice and how uncertainty leaves room for it.", goodFor: "When the news or your own life feels bleak.", moods: ["Sad", "Okay"], topics: ["hope", "perspective"], icon: "🕯️", cover: "gold" }
];

// The curated shelf for each mood: 8 books, in reading order. Only these are shown for that mood,
// so the Book tab changes completely when the mood changes. Gentlest / lowest-effort reads come first
// for the heavier moods.
export const MOOD_BOOKS: Record<Mood, string[]> = {
  Happy:    ["book-of-joy", "happiness-project", "harry-potter-1", "big-magic", "flow", "anne-green-gables", "alchemist", "ikigai"],
  Calm:     ["slow-down", "wherever-you-go", "little-prince", "miracle-of-mindfulness", "peace-is-every-step", "little-book-of-hygge", "mindfulness-plain-english", "siddhartha"],
  Okay:     ["atomic-habits", "comfort-book", "daily-stoic", "designing-your-life", "mindset", "a-man-called-ove", "tuesdays-with-morrie", "rest-book"],
  Sad:      ["boy-mole-fox-horse", "little-prince", "gifts-of-imperfection", "wintering", "together", "radical-acceptance", "when-things-fall-apart", "midnight-library"],
  Anxious:  ["anxiety-toolkit", "unwinding-anxiety", "worry-trick", "feeling-good", "mindfulness-plain-english", "ten-percent-happier", "radical-acceptance", "untethered-soul"],
  Stressed: ["burnout", "why-zebras", "wintering", "essentialism", "four-thousand-weeks", "how-to-do-nothing", "make-it-stick", "deep-work"]
};

export function toLite(book: Book): BookLite {
  return { id: book.id, title: book.title, author: book.author, goodFor: book.goodFor, icon: book.icon };
}

export function getBook(id: string): Book | undefined {
  return BOOKS.find(book => book.id === id);
}

/** The curated shelf for a mood (exactly the books in MOOD_BOOKS, in order). */
export function booksForMood(mood: Mood): Book[] {
  return MOOD_BOOKS[mood].map(id => BOOKS.find(book => book.id === id)).filter((book): book is Book => Boolean(book));
}

export function searchBooks(query: string, list: Book[] = BOOKS): Book[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter(book => `${book.title} ${book.author} ${book.blurb} ${book.goodFor} ${book.topics.join(" ")}`.toLowerCase().includes(q));
}

/** Books tagged with any of the given topics, best overlap first. */
export function booksForTopics(topics: string[], limit = 3): Book[] {
  return BOOKS.map(book => ({ book, score: book.topics.filter(topic => topics.includes(topic)).length }))
    .filter(entry => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(entry => entry.book);
}
