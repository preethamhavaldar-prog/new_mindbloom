"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Flower2,
  Heart,
  Home as HomeIcon,
  Mail,
  Menu,
  Music,
  NotebookPen,
  Send,
  Sparkles,
  Sprout,
  User,
  Users,
  X,
  type LucideIcon
} from "lucide-react";
import { api } from "../lib/api-client";
import { booksForMood } from "../lib/books";
import { emptyGarden } from "../lib/garden";
import { musicForMood } from "../lib/music";
import { resourcesForMood } from "../lib/resources";
import {
  MOODS,
  MOOD_COLOR,
  MOOD_EMOJI,
  MOOD_THEME,
  PROFILE_COLORS,
  type BookLite,
  type FutureLetterClient,
  type GardenState,
  type JournalEntry,
  type LittleWin,
  type Mood,
  type Post,
  type Profile
} from "../lib/types";
import BooksView from "./components/BooksView";
import GardenScene from "./components/GardenScene";
import GardenView from "./components/GardenView";
import JournalView from "./components/JournalView";
import LettersView from "./components/LettersView";
import LittleWinsView from "./components/LittleWinsView";
import MusicView from "./components/MusicView";
import ProfileView from "./components/ProfileView";
import ResourcesView from "./components/ResourcesView";

type Message = {
  from: "bot" | "user";
  text: string;
  books?: BookLite[];
  resource?: { id: string; title: string } | null;
  crisis?: boolean;
};
type Recommendation = { title: string; detail: string; kind: string; icon: string };
type DemoPost = { id?: string; name: string; topic: string; text: string; likes: number };

const defaultProfile: Profile = { displayName: "", avatar: "🌸", color: "#1d3a2e", bio: "", focus: [], updatedAt: null };

const suggestions: Record<Mood, Recommendation[]> = {
  Happy: [
    { title: "Capture this moment", detail: "Write down what made today feel good, so you can revisit it later.", kind: "2-minute reflection", icon: "✍️" },
    { title: "Record a Little Win", detail: "Save something that brightened your day in Little Wins.", kind: "Progress", icon: "🌱" }
  ],
  Calm: [
    { title: "Protect your quiet", detail: "Try a short mindful walk or keep a little time free of notifications.", kind: "Gentle activity", icon: "🍃" },
    { title: "Visit My Mind Garden", detail: "Spend a peaceful minute tending your sanctuary.", kind: "Sanctuary", icon: "🪷" }
  ],
  Okay: [
    { title: "Name one small need", detail: "Ask yourself: what would make the next hour 5% easier?", kind: "Reflection", icon: "💭" },
    { title: "Take a reset break", detail: "Step away from your screen, stretch, and drink some water.", kind: "Gentle activity", icon: "🫧" }
  ],
  Sad: [
    { title: "A gentle journal prompt", detail: "Write: “What do I wish someone understood about today?” You do not have to share it.", kind: "Private reflection", icon: "📝" },
    { title: "Small Wins community", detail: "Read supportive stories or share only what feels comfortable.", kind: "Community", icon: "🤝" }
  ],
  Anxious: [
    { title: "Ground yourself: 5–4–3–2–1", detail: "Notice 5 things you see, 4 you feel, 3 you hear, 2 you smell and 1 you taste.", kind: "Grounding exercise", icon: "🌿" },
    { title: "Listen to calming soundscapes", detail: "Switch over to Mood to Music for slow ambient and rain playlists.", kind: "Music", icon: "🎧" }
  ],
  Stressed: [
    { title: "Make the next step smaller", detail: "Choose one task and work on it for just 10 minutes. The rest can wait.", kind: "Practical action", icon: "🧩" },
    { title: "A minute to breathe", detail: "Try a comfortable breathing pause. Stop if it feels uncomfortable.", kind: "Guided activity", icon: "🌬️" }
  ]
};

const DAILY_PROMPTS: Record<Mood, string> = {
  Happy: "What made today feel warm, and how can you carry a little of this kindness into tomorrow?",
  Calm: "What helped create this quiet space, and what is one thing you do not need to rush right now?",
  Okay: "What is one small thing going steadily today that you haven’t given yourself credit for yet?",
  Sad: "If a close friend felt exactly like you do today, what gentle thing would you tell them?",
  Anxious: "What is in your control in the next ten minutes, and what can safely wait until later?",
  Stressed: "What is the smallest next step you can take right now — and what can you gently set down?"
};

function recommendationsFor(mood: Mood): Recommendation[] {
  const book = booksForMood(mood)[0];
  return [...suggestions[mood], { title: book.title, detail: book.blurb, kind: "Book", icon: book.icon }];
}

const starterMessages: Message[] = [
  { from: "bot", text: "Hi, I’m Bloom — your gentle check-in companion. 🌱 You can share as much or as little as you like. How are you feeling right now?" }
];

const quickReplies = ["A little overwhelmed", "I feel lonely", "Studies are stressing me", "I’m doing okay", "Suggest a book"];

const demoPosts: DemoPost[] = [
  { name: "QuietComet", topic: "College & studies", text: "Deadlines felt like a lot this week. Breaking work into smaller pieces helped me start.", likes: 12 },
  { name: "BlueFern", topic: "Small wins", text: "I went outside for a short walk today. It was a small thing, but it shifted my mood.", likes: 24 },
  { name: "PaperMoon", topic: "Daily check-in", text: "What is one kind thing you did for yourself today?", likes: 8 }
];

type NavItem = { id: string; label: string; icon: LucideIcon };

const nav: NavItem[] = [
  { id: "Home", label: "Home", icon: HomeIcon },
  { id: "My Mind Garden", label: "My Mind Garden", icon: Sprout },
  { id: "Little Wins", label: "Little Wins", icon: Award },
  { id: "Mood to Music", label: "Mood to Music", icon: Music },
  { id: "Letters to Future Me", label: "Letters to Future Me", icon: Mail },
  { id: "Book Mood Suggestor", label: "Books", icon: BookOpen },
  { id: "Resources", label: "Resources", icon: Heart },
  { id: "My journal", label: "My Journal", icon: NotebookPen },
  { id: "Companion", label: "Bloom AI", icon: Sparkles },
  { id: "Community", label: "Community", icon: Users },
  { id: "My profile", label: "My Profile", icon: User }
];

export default function Home() {
  const [activeTab, setActiveTab] = useState("Home");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [mood, setMood] = useState<Mood | null>(null);
  const [messages, setMessages] = useState<Message[]>(starterMessages);
  const [input, setInput] = useState("");
  const [quickWidgetInput, setQuickWidgetInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [chatSource, setChatSource] = useState<"ai" | "guided">("guided");
  const [step, setStep] = useState(0);
  const [source, setSource] = useState("");
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [posts, setPosts] = useState<DemoPost[]>(demoPosts);
  const [postText, setPostText] = useState("");
  const [liked, setLiked] = useState<number[]>([]);
  const [clientId, setClientId] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [loadError, setLoadError] = useState("");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [moods, setMoods] = useState<{ mood: string; createdAt: string }[]>([]);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [createdAt, setCreatedAt] = useState<string | null>(null);
  const [pendingNote, setPendingNote] = useState<string | null>(null);
  const [resourceToOpen, setResourceToOpen] = useState<string | null>(null);

  // New persistent feature states
  const [garden, setGarden] = useState<GardenState>(() => emptyGarden());
  const [littleWins, setLittleWins] = useState<LittleWin[]>([]);
  const [savedMusic, setSavedMusic] = useState<string[]>([]);
  const [recentMusic, setRecentMusic] = useState<string[]>([]);
  const [letters, setLetters] = useState<FutureLetterClient[]>([]);

  useEffect(() => {
    let id = window.localStorage.getItem("mindbloom-client-id");
    if (!id) {
      id = `mb_${window.crypto.randomUUID().replace(/-/g, "")}`;
      window.localStorage.setItem("mindbloom-client-id", id);
    }
    setClientId(id);
    api(id, "/api/data").then(result => {
      if (!result.ok || !result.data) {
        setLoadError("Could not load your saved data. Check that the server is running.");
        return;
      }
      const data = result.data;
      const savedColor = (PROFILE_COLORS as readonly string[]).includes(data.profile?.color) ? data.profile.color : defaultProfile.color;
      setProfile({ ...defaultProfile, ...data.profile, color: savedColor });
      setCreatedAt(data.createdAt ?? null);
      setEntries(Array.isArray(data.entries) ? data.entries : []);
      setMoods(Array.isArray(data.moods) ? data.moods : []);
      const lastCheckIn = Array.isArray(data.moods) && data.moods.length ? data.moods[data.moods.length - 1].mood : null;
      if (lastCheckIn && (MOODS as readonly string[]).includes(lastCheckIn)) setMood(lastCheckIn as Mood);
      if (Array.isArray(data.saved)) setSaved(data.saved);
      if (Array.isArray(data.posts) && data.posts.length) {
        setPosts([...(data.posts as Post[]), ...demoPosts]);
      }
      if (data.garden) setGarden(data.garden);
      if (Array.isArray(data.littleWins)) setLittleWins(data.littleWins);
      if (Array.isArray(data.savedMusic)) setSavedMusic(data.savedMusic);
      if (Array.isArray(data.recentMusic)) setRecentMusic(data.recentMusic);
      if (Array.isArray(data.letters)) setLetters(data.letters);
    });
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setMobileNavOpen(false);
  }, [activeTab]);

  useEffect(() => {
    const root = document.documentElement;
    if (!mood) {
      ["--accent", "--accent-2", "--accent-rgb"].forEach(key => root.style.removeProperty(key));
      return;
    }
    const theme = MOOD_THEME[mood];
    root.style.setProperty("--accent", theme.accent);
    root.style.setProperty("--accent-2", theme.accent2);
    root.style.setProperty("--accent-rgb", theme.rgb);
  }, [mood]);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const card = (event.target as HTMLElement | null)?.closest?.(".panel, .glass-card, .book-card, .mood-option") as HTMLElement | null;
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - box.left}px`);
      card.style.setProperty("--my", `${event.clientY - box.top}px`);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);

  async function persist(payload: Record<string, unknown>) {
    if (!clientId) return;
    const result = await api<{ ok: boolean; data?: { garden?: GardenState } }>(clientId, "/api/data", { method: "POST", body: payload });
    if (result.ok && result.data?.data?.garden) {
      setGarden(result.data.data.garden);
    }
    setSaveStatus(result.ok ? "Saved ✓" : "Save failed.");
  }

  function toggleSaved(title: string) {
    const next = saved.includes(title) ? saved.filter(item => item !== title) : [...saved, title];
    setSaved(next);
    void persist({ type: "saved", items: next });
  }

  function addBot(extra: Omit<Message, "from">) {
    setMessages(current => [...current, { from: "bot", ...extra }]);
  }

  function chooseMood(value: Mood, stayOnCurrentTab = false) {
    setMood(value);
    setMoods(current => [...current, { mood: value, createdAt: new Date().toISOString() }]);
    void persist({ type: "mood", mood: value });
    setShowSuggestions(false);
    setRecommendations([]);
    setSource("");
    setStep(1);
    setMessages([
      ...starterMessages,
      { from: "user", text: `I’m feeling ${value.toLowerCase()}.` },
      {
        from: "bot",
        text:
          value === "Happy" || value === "Calm"
            ? `I'm glad you're feeling ${value.toLowerCase()}. 🌼 What do you think is contributing to that feeling?`
            : `Thank you for telling me. Would you like to explore what might be behind feeling ${value.toLowerCase()}? There’s no pressure to explain everything.`
      }
    ]);
    if (!stayOnCurrentTab && activeTab === "Home") {
      window.setTimeout(() => document.getElementById("home-bento")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 120);
    }
  }

  function goToMoodPicker() {
    setActiveTab("Home");
    window.setTimeout(() => document.getElementById("mood-picker")?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
  }

  async function sendMessage(text = input) {
    const clean = text.trim();
    if (!clean || thinking) return;
    const conversation: Message[] = [...messages, { from: "user", text: clean }];
    setMessages(conversation);
    setInput("");
    setShowSuggestions(false);
    setSource(current => current || clean);
    setStep(current => Math.min(3, current + 1));
    setThinking(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood,
          messages: conversation
            .filter(message => message.text !== starterMessages[0].text)
            .slice(-20)
            .map(message => ({ role: message.from === "bot" ? "assistant" : "user", content: message.text }))
        })
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.reply) throw new Error("bad response");
      setChatSource(result.source === "ai" ? "ai" : "guided");
      addBot({ text: result.reply, books: result.books ?? [], resource: result.resource ?? null, crisis: Boolean(result.crisis) });
    } catch {
      addBot({
        text: "I couldn’t reach the server just now, but your message is still here. Please try again in a moment. In the meantime, the Resources tab has breathing and grounding activities that work offline from me.",
        resource: { id: "breathe", title: "A minute to breathe" }
      });
    } finally {
      setThinking(false);
    }
  }

  function restartChat() {
    setStep(0);
    setSource("");
    setRecommendations([]);
    setShowSuggestions(false);
    setMessages(starterMessages);
  }

  function createRecommendations() {
    setRecommendations(recommendationsFor(mood || "Okay"));
    setShowSuggestions(true);
    setStep(4);
    addBot({ text: "Here are a few suggestions chosen around your check-in. You can explore them, save them, or ignore them — it’s your choice." });
  }

  function addPost() {
    if (!postText.trim()) return;
    const text = postText.trim();
    setPosts([{ name: "You (anonymous)", topic: "Community space", text, likes: 0 }, ...posts]);
    void persist({ type: "post", text });
    setPostText("");
  }

  const openResource = useCallback((id: string) => {
    setResourceToOpen(id);
    setActiveTab("Resources");
  }, []);

  const clearResourceRequest = useCallback(() => setResourceToOpen(null), []);
  const clearPendingNote = useCallback(() => setPendingNote(null), []);

  function openJournalWith(text: string) {
    setPendingNote(text);
    setActiveTab("My journal");
  }

  const handleBreathingComplete = useCallback(async () => {
    if (!clientId) return;
    const res = await api<{ garden?: GardenState }>(clientId, "/api/garden", {
      method: "POST",
      body: { type: "breathing", label: "Completed a guided breathing exercise" }
    });
    if (res.ok && res.data?.garden) setGarden(res.data.garden);
  }, [clientId]);

  function afterDelete() {
    setProfile(defaultProfile);
    setCreatedAt(null);
    setEntries([]);
    setMoods([]);
    setSaved([]);
    setPosts(demoPosts);
    setMood(null);
    setGarden(emptyGarden());
    setLittleWins([]);
    setSavedMusic([]);
    setRecentMusic([]);
    setLetters([]);
    restartChat();
    setActiveTab("Home");
  }

  const name = profile.displayName.trim();
  const initial = (name || "G").charAt(0).toUpperCase();
  const activeMood: Mood = mood ?? "Calm";
  const topMusic = musicForMood(activeMood)[0];
  const topBook = booksForMood(activeMood)[0];
  const dailyPrompt = DAILY_PROMPTS[activeMood];
  const deliveredLettersCount = letters.filter(l => l.status === "delivered").length;
  const plantsGrown = garden.plants.filter(p => p.stage >= 6).length;

  return (
    <MotionConfig reducedMotion="user">
      <main className="app-shell">
        {mobileNavOpen && <div className="mobile-backdrop" onClick={() => setMobileNavOpen(false)} aria-hidden="true" />}

        <aside className={`sidebar ${sidebarCollapsed ? "collapsed" : ""} ${mobileNavOpen ? "mobile-open" : ""}`}>
          <div className="brand-row">
            <div className="brand">
              <div className="brand-mark">
                <Flower2 size={21} strokeWidth={2.2} />
              </div>
              <div className="brand-text">
                <strong>MINDBLOOM</strong>
                <span>WELLBEING SANCTUARY</span>
              </div>
            </div>
            <button
              className="collapse-btn"
              onClick={() => setSidebarCollapsed(c => !c)}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>
          </div>

          <div className="side-label">YOUR WELLBEING SPACE</div>
          <nav aria-label="Primary navigation">
            {nav.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${isActive ? "active" : ""}`}
                  onClick={() => setActiveTab(item.id)}
                  aria-label={item.label}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <span className="nav-icon"><Icon size={18} /></span>
                  <span className="nav-label">{item.label}</span>
                  {item.id === "My Mind Garden" && <span className="nav-badge mint">Lv.{garden.gardenLevel}</span>}
                  {item.id === "Little Wins" && littleWins.length > 0 && <span className="nav-badge">{littleWins.length}</span>}
                  {item.id === "Letters to Future Me" && deliveredLettersCount > 0 && (
                    <span className="nav-badge cyan">{deliveredLettersCount} new</span>
                  )}
                  {(item.id === "Book Mood Suggestor" || item.id === "Resources" || item.id === "Mood to Music") && mood && (
                    <span className="nav-badge">{MOOD_EMOJI[mood]}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="sidebar-bottom">
            <div className="privacy-card">
              <Sparkles size={16} style={{ color: "var(--cyan)", flexShrink: 0, marginTop: 2 }} />
              <div>
                <b>Your space, your pace</b>
                <p>No streaks, no guilt. Private check-ins saved to your browser space.</p>
              </div>
            </div>
            <button className="profile-row" onClick={() => setActiveTab("My profile")} aria-label="Open my profile">
              <div className="avatar" style={{ background: profile.color }}>{profile.avatar}</div>
              <div className="profile-row-text">
                <b>{name || "Guest explorer"}</b>
                <span>View profile & data</span>
              </div>
            </button>
          </div>
        </aside>

        <section className={`main-area ${sidebarCollapsed ? "expanded" : ""}`}>
          <header className="topbar">
            <div className="topbar-left">
              <button
                className="mobile-menu-btn"
                onClick={() => setMobileNavOpen(o => !o)}
                aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              >
                {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
              <div className="breadcrumb">
                MINDBLOOM <span>/</span> <b>{nav.find(item => item.id === activeTab)?.label ?? activeTab}</b>
              </div>
            </div>

            <div className="top-actions">
              <span className="tiny-note" aria-live="polite">{saveStatus}</span>
              <button className="top-pill-btn" onClick={() => setActiveTab("My Mind Garden")}>
                <Sprout size={15} style={{ color: "var(--mint)" }} />
                <span>Lv.{garden.gardenLevel}</span>
              </button>
              <button className="mood-chip" onClick={goToMoodPicker} aria-label="Change mood">
                {mood ? (
                  <>{MOOD_EMOJI[mood]} Feeling {mood.toLowerCase()} <i>Change</i></>
                ) : (
                  <>✨ How are you? <i>Check in</i></>
                )}
              </button>
              <button className="top-avatar avatar-button" style={{ background: profile.color }} onClick={() => setActiveTab("My profile")} aria-label="Open my profile">
                {profile.avatar}
              </button>
            </div>
          </header>

          <div className="content">
            {loadError && (
              <div className="help-banner load-error" role="alert">
                <span>⚠️</span>
                <div>
                  <b>{loadError}</b>
                  <p>You can still explore the interface, and changes will save once the server is reachable.</p>
                </div>
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab === "Home" && (
                  <>
                    {/* 1. Personalized Greeting */}
                    <section className="welcome-row">
                      <div>
                        <div className="eyebrow">PERSONAL WELLBEING DASHBOARD</div>
                        <h1>{name ? <>Welcome back, <em>{name}</em>.</> : <>A calm sanctuary to <em>grow</em>.</>}</h1>
                        <p className="subheading">
                          {mood
                            ? `${MOOD_THEME[mood].tagline} Your garden, music, reading shelf, and companion are tuned around feeling ${mood.toLowerCase()}.`
                            : "Check in with how you feel right now. MindBloom gently adapts your garden, music, books, and support to meet you where you are."}
                        </p>
                        <div className="hero-actions">
                          <button
                            className="primary-button"
                            onClick={() => document.getElementById("mood-picker")?.scrollIntoView({ behavior: "smooth", block: "center" })}
                          >
                            {mood ? "Update my check-in" : "Start my check-in"} <ArrowRight size={16} />
                          </button>
                          <button className="outline-button" onClick={() => setActiveTab("My Mind Garden")}>
                            <Sprout size={16} /> Visit Mind Garden
                          </button>
                        </div>
                      </div>
                    </section>

                    {/* 2. Mood Check-in Panel */}
                    <section className="panel mood-card" id="mood-picker">
                      <div className="mood-copy">
                        <div className="eyebrow">DAILY CHECK-IN</div>
                        <h2>How are you feeling right now?</h2>
                        <p>Choose a feeling. Your MindBloom space adapts softly around it and nurtures your garden.</p>
                      </div>
                      <div className="mood-options" role="group" aria-label="How are you feeling?">
                        {MOODS.map(value => (
                          <button
                            key={value}
                            className={`mood-option ${mood === value ? "selected" : ""}`}
                            aria-pressed={mood === value}
                            style={{ ["--oa-rgb" as string]: MOOD_THEME[value].rgb } as CSSProperties}
                            onClick={() => chooseMood(value)}
                          >
                            <span style={{ background: MOOD_COLOR[value] }}>{MOOD_EMOJI[value]}</span>
                            <small>{value}</small>
                          </button>
                        ))}
                      </div>
                      <div className="mood-bottom">
                        <span>{mood ? MOOD_THEME[mood].tagline : "Your feelings are valid. You decide what to share."}</span>
                        <button className="primary-button small" onClick={() => setActiveTab("Companion")}>
                          Talk with Bloom AI <ArrowRight size={15} />
                        </button>
                      </div>
                    </section>

                    {/* Bento Grid: 3-8 */}
                    <div className="bento-grid" id="home-bento">
                      {/* 3. Mind Garden Preview */}
                      <article className="panel bento-span-7" style={{ display: "grid", gap: 14 }}>
                        <div className="widget-head" style={{ marginBottom: 0 }}>
                          <div className="widget-title-wrap">
                            <div className="widget-icon mint"><Sprout size={18} /></div>
                            <div>
                              <div className="eyebrow">MY MIND GARDEN</div>
                              <h2 style={{ margin: 0 }}>Level {garden.gardenLevel} Sanctuary</h2>
                            </div>
                          </div>
                          <button className="outline-button" style={{ height: 36 }} onClick={() => setActiveTab("My Mind Garden")}>
                            Open Garden <ArrowRight size={14} />
                          </button>
                        </div>
                        <GardenScene garden={garden} compact />
                        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }} className="tiny-note">
                          <span>{plantsGrown} blooming {plantsGrown === 1 ? "plant" : "plants"} · {garden.gardenPoints} serenity pts</span>
                          <span>{garden.unlockedItems.length} elements unlocked</span>
                        </div>
                      </article>

                      {/* 4. Little Wins Summary */}
                      <article className="panel bento-span-5" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                        <div className="widget-head" style={{ marginBottom: 0 }}>
                          <div className="widget-title-wrap">
                            <div className="widget-icon"><Award size={18} /></div>
                            <div>
                              <div className="eyebrow">LITTLE WINS</div>
                              <h2 style={{ margin: 0 }}>{littleWins.length} {littleWins.length === 1 ? "win" : "wins"} recorded</h2>
                            </div>
                          </div>
                          <button className="text-button" onClick={() => setActiveTab("Little Wins")}>
                            View all <ArrowRight size={14} />
                          </button>
                        </div>
                        <p className="muted">Small progress is still progress. Notice the quiet things you did anyway.</p>
                        {littleWins.length > 0 ? (
                          <div style={{ padding: 14, borderRadius: 14, background: "rgba(255,255,255,0.045)", border: "1px solid var(--line)" }}>
                            <span className="tag mint">{littleWins[0].category}</span>
                            <b style={{ display: "block", marginTop: 8, fontSize: 15 }}>{littleWins[0].title}</b>
                            {littleWins[0].description && <p className="tiny-note" style={{ marginTop: 4 }}>{littleWins[0].description}</p>}
                          </div>
                        ) : (
                          <div style={{ padding: 14, borderRadius: 14, background: "rgba(255,255,255,0.04)", border: "1px dashed var(--line)" }}>
                            <p className="tiny-note">No Little Wins yet today — even getting a glass of water or taking a breath counts.</p>
                          </div>
                        )}
                        <div style={{ marginTop: "auto" }}>
                          <button className="primary-button small" onClick={() => setActiveTab("Little Wins")}>
                            Record a Little Win <ArrowRight size={14} />
                          </button>
                        </div>
                      </article>

                      {/* 5. Music Recommendation */}
                      <article className="panel bento-span-6" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <div className="widget-head" style={{ marginBottom: 0 }}>
                          <div className="widget-title-wrap">
                            <div className="widget-icon cyan"><Music size={18} /></div>
                            <div>
                              <div className="eyebrow">MOOD TO MUSIC · {activeMood.toUpperCase()}</div>
                              <h2 style={{ margin: 0 }}>{topMusic.title}</h2>
                            </div>
                          </div>
                          <button className="text-button" onClick={() => setActiveTab("Mood to Music")}>
                            More <ArrowRight size={14} />
                          </button>
                        </div>
                        <p className="muted">{topMusic.description}</p>
                        <div className="tag-row">
                          <span className="tag cyan">{topMusic.category}</span>
                          <span className="tag alt">{topMusic.duration}</span>
                          {topMusic.tags.slice(0, 2).map(t => <span key={t} className="tag alt">{t}</span>)}
                        </div>
                        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: "auto", paddingTop: 6 }}>
                          <a
                            href={topMusic.spotifyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="primary-button small"
                            style={{ textDecoration: "none" }}
                          >
                            Open in Spotify <ExternalLink size={14} />
                          </a>
                          <button className="outline-button" style={{ height: 39 }} onClick={() => setActiveTab("Mood to Music")}>
                            Explore playlists
                          </button>
                        </div>
                      </article>

                      {/* 6. Daily Reflection Prompt */}
                      <article className="panel bento-span-6" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <div className="widget-head" style={{ marginBottom: 0 }}>
                          <div className="widget-title-wrap">
                            <div className="widget-icon pink"><NotebookPen size={18} /></div>
                            <div>
                              <div className="eyebrow">DAILY REFLECTION PROMPT</div>
                              <h2 style={{ margin: 0 }}>A quiet minute to write</h2>
                            </div>
                          </div>
                          <button className="text-button" onClick={() => setActiveTab("My journal")}>
                            Journal <ArrowRight size={14} />
                          </button>
                        </div>
                        <p className="serif-prose" style={{ fontSize: 17.5, lineHeight: 1.65, color: "var(--ink)" }}>
                          “{dailyPrompt}”
                        </p>
                        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: "auto", paddingTop: 6 }}>
                          <button className="primary-button small" onClick={() => openJournalWith(dailyPrompt)}>
                            Write in Journal <ArrowRight size={14} />
                          </button>
                          <button className="outline-button" style={{ height: 39 }} onClick={() => setActiveTab("Letters to Future Me")}>
                            <Mail size={14} /> Letters ({letters.length})
                          </button>
                        </div>
                      </article>

                      {/* 7. Book Recommendation */}
                      <article className="panel bento-span-6" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <div className="widget-head" style={{ marginBottom: 0 }}>
                          <div className="widget-title-wrap">
                            <div className="widget-icon"><BookOpen size={18} /></div>
                            <div>
                              <div className="eyebrow">BOOK RECOMMENDATION</div>
                              <h2 style={{ margin: 0 }}>{topBook.title}</h2>
                            </div>
                          </div>
                          <button className="text-button" onClick={() => setActiveTab("Book Mood Suggestor")}>
                            Shelf <ArrowRight size={14} />
                          </button>
                        </div>
                        <span className="tiny-note">by {topBook.author}</span>
                        <p className="muted">{topBook.blurb}</p>
                        <p className="good-for">{topBook.goodFor}</p>
                        <div style={{ marginTop: "auto", paddingTop: 4 }}>
                          <button className="outline-button" style={{ height: 39 }} onClick={() => setActiveTab("Book Mood Suggestor")}>
                            Open Books for {activeMood} <ArrowRight size={14} />
                          </button>
                        </div>
                      </article>

                      {/* 8. Bloom AI Quick-Access Widget */}
                      <article className="panel bento-span-6" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <div className="widget-head" style={{ marginBottom: 0 }}>
                          <div className="widget-title-wrap">
                            <div className="widget-icon cyan"><Sparkles size={18} /></div>
                            <div>
                              <div className="eyebrow">BLOOM AI COMPANION</div>
                              <h2 style={{ margin: 0 }}>Talk it through</h2>
                            </div>
                          </div>
                          <button className="text-button" onClick={() => setActiveTab("Companion")}>
                            Full view <ArrowRight size={14} />
                          </button>
                        </div>
                        <p className="muted">Share whatever is on your mind and step straight into a gentle conversation with Bloom.</p>
                        <form
                          style={{ display: "flex", gap: 8, marginTop: "auto" }}
                          onSubmit={e => {
                            e.preventDefault();
                            if (!quickWidgetInput.trim()) return;
                            const msg = quickWidgetInput.trim();
                            setQuickWidgetInput("");
                            setActiveTab("Companion");
                            void sendMessage(msg);
                          }}
                        >
                          <input
                            className="input-glass"
                            style={{ flex: 1, height: 42, padding: "0 14px", fontSize: 13.5 }}
                            value={quickWidgetInput}
                            onChange={e => setQuickWidgetInput(e.target.value)}
                            placeholder="Write a quick thought for Bloom..."
                            aria-label="Quick message to Bloom AI"
                          />
                          <button type="submit" className="primary-button small" disabled={!quickWidgetInput.trim()}>
                            <Send size={14} /> Ask
                          </button>
                        </form>
                      </article>
                    </div>

                    <div className="help-banner">
                      <Heart size={18} style={{ color: "var(--mint)", flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <b>A supportive companion, not a replacement for care</b>
                        <p>MindBloom is a personal wellbeing tool, not a therapist, diagnostic tool, or emergency service. If you feel unsafe or may harm yourself, please contact local emergency services or a trusted person immediately.</p>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === "My Mind Garden" && (
                  <GardenView
                    clientId={clientId}
                    displayName={name}
                    garden={garden}
                    setGarden={setGarden}
                    journalCount={entries.length}
                    moodCount={moods.length}
                    winsCount={littleWins.length}
                    onNavigate={setActiveTab}
                  />
                )}

                {activeTab === "Little Wins" && (
                  <LittleWinsView
                    clientId={clientId}
                    wins={littleWins}
                    setWins={setLittleWins}
                    setGarden={setGarden}
                  />
                )}

                {activeTab === "Mood to Music" && (
                  <MusicView
                    clientId={clientId}
                    mood={mood}
                    onSelectMood={m => chooseMood(m, true)}
                    savedMusic={savedMusic}
                    setSavedMusic={setSavedMusic}
                    recentMusic={recentMusic}
                    setRecentMusic={setRecentMusic}
                  />
                )}

                {activeTab === "Letters to Future Me" && (
                  <LettersView
                    clientId={clientId}
                    currentMood={mood}
                    letters={letters}
                    setLetters={setLetters}
                    setGarden={setGarden}
                  />
                )}

                {activeTab === "Companion" && (
                  <section className="page-section">
                    <div className="eyebrow">YOUR CONVERSATION SPACE</div>
                    <h1>Talk with <em>Bloom AI</em></h1>
                    <p className="subheading">A two-way check-in that starts with how you feel and follows your lead.</p>
                    <div className="chat-layout">
                      <div className="panel chat-panel">
                        <div className="chat-header">
                          <div className="bot-avatar"><Sparkles size={19} /></div>
                          <div>
                            <b>Bloom</b>
                            <span><i /> Here to listen · {chatSource === "ai" ? "AI companion" : "Guided companion"}</span>
                          </div>
                          <button className="text-button reset-button" onClick={restartChat}>Start over ↻</button>
                        </div>
                        <div className="chat-messages" aria-live="polite">
                          {messages.map((m, i) => (
                            <div key={i} className={`message-row ${m.from}`}>
                              <div className="message-avatar">{m.from === "bot" ? "✿" : initial}</div>
                              <div className="message-body">
                                <div className={`message-bubble ${m.crisis ? "alert" : ""}`}>{m.text}</div>
                                {m.resource && <button className="chat-chip" onClick={() => openResource(m.resource!.id)}>Open: {m.resource.title}</button>}
                                {m.books && m.books.length > 0 && (
                                  <div className="chat-books">
                                    {m.books.map(book => (
                                      <div className="chat-book" key={book.id}>
                                        <span>{book.icon}</span>
                                        <div><b>{book.title}</b><small>{book.author}</small><small>{book.goodFor}</small></div>
                                        <button className="text-button" onClick={() => toggleSaved(book.title)}>{saved.includes(book.title) ? "✓ Saved" : "＋ Save"}</button>
                                      </div>
                                    ))}
                                    <button className="text-button" onClick={() => setActiveTab("Book Mood Suggestor")}>See more books</button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                          {thinking && (
                            <div className="message-row bot">
                              <div className="message-avatar">✿</div>
                              <div className="message-body"><div className="message-bubble typing" aria-label="Bloom is typing"><i /><i /><i /></div></div>
                            </div>
                          )}
                        </div>
                        {step === 0 && (
                          <div className="quick-replies">
                            <span>Try saying:</span>
                            {quickReplies.map(q => <button key={q} onClick={() => void sendMessage(q)}>{q}</button>)}
                          </div>
                        )}
                        <form className="chat-composer" onSubmit={e => { e.preventDefault(); void sendMessage(); }}>
                          <input value={input} onChange={e => setInput(e.target.value)} placeholder="Type what’s on your mind..." aria-label="Your message" />
                          <button className="primary-button small" type="submit" disabled={!input.trim() || thinking}>Send ↑</button>
                        </form>
                        <p className="chat-disclaimer">Bloom gives guided replies and uses AI when available. Avoid sharing identifying details. Bloom is not a therapist or emergency service.</p>
                      </div>

                      <aside className="panel companion-aside">
                        <div className="eyebrow">YOUR CHECK-IN</div>
                        <h2>{mood ? `${mood} mood` : "Start wherever you are"}</h2>
                        <p>{source ? `You shared: “${source}”` : "Bloom will ask about the context behind your mood before suggesting anything."}</p>
                        <div className="conversation-steps">
                          <div className={step >= 1 ? "done" : ""}><b>01</b><span>Notice the feeling</span></div>
                          <div className={step >= 2 ? "done" : ""}><b>02</b><span>Explore the source</span></div>
                          <div className={step >= 3 ? "done" : ""}><b>03</b><span>Understand what helps</span></div>
                          <div className={step >= 4 ? "done" : ""}><b>04</b><span>Offer suggestions</span></div>
                        </div>
                        <button className="outline-button full" onClick={createRecommendations}>Suggest something for me</button>
                      </aside>
                    </div>

                    {showSuggestions && (
                      <div className="recommendation-section">
                        <div className="section-heading">
                          <div><div className="eyebrow">GENTLE IDEAS · BASED ON YOUR CHECK-IN</div><h2>A few things you could try</h2></div>
                          <span className="muted">Choose what feels right</span>
                        </div>
                        <div className="recommendation-grid">
                          {recommendations.map(r => (
                            <article className="panel" key={r.title}>
                              <div className="tag alt" style={{ marginBottom: 10 }}>{r.icon} {r.kind}</div>
                              <h3 style={{ fontFamily: "var(--heading)", fontSize: 18 }}>{r.title}</h3>
                              <p className="muted" style={{ margin: "8px 0 12px" }}>{r.detail}</p>
                              <button className="text-button" onClick={() => toggleSaved(r.title)}>{saved.includes(r.title) ? "✓ Saved" : "＋ Save this idea"}</button>
                            </article>
                          ))}
                        </div>
                      </div>
                    )}
                  </section>
                )}

                {activeTab === "Book Mood Suggestor" && (
                  <BooksView mood={mood} saved={saved} onToggleSaved={toggleSaved} onChangeMood={goToMoodPicker} />
                )}

                {activeTab === "Community" && (
                  <section className="page-section">
                    <div className="eyebrow">YOU ARE NOT ALONE</div>
                    <h1>Find a supportive <em>space</em></h1>
                    <p className="subheading">Share quiet reflections anonymously or read kind notes from others.</p>
                    <div className="community-layout">
                      <div>
                        <div className="panel composer">
                          <div className="composer-top">
                            <div className="avatar" style={{ background: "rgba(167,139,250,0.2)" }}>✿</div>
                            <div><b>Share a thought</b><p className="tiny-note">Posting anonymously</p></div>
                          </div>
                          <textarea value={postText} onChange={e => setPostText(e.target.value)} placeholder="Share a small win, a thought, or a kind message..." />
                          <div className="composer-bottom">
                            <span className="tiny-note">Please avoid personal contact details.</span>
                            <button className="primary-button small" onClick={addPost}>Share post <ArrowRight size={14} /></button>
                          </div>
                        </div>
                        <div className="feed-heading"><h2>Community moments</h2><span className="tag">KINDNESS FIRST</span></div>
                        {posts.map((p, i) => (
                          <article className="panel post-card" key={p.id ?? `${p.name}-${i}`}>
                            <div className="post-meta">
                              <div className="avatar" style={{ background: "rgba(103,221,235,0.16)" }}>{p.name.charAt(0)}</div>
                              <div><b>{p.name}</b><span className="tiny-note" style={{ display: "block" }}>{p.topic} · Community</span></div>
                            </div>
                            <p>{p.text}</p>
                            <div className="post-actions">
                              <button onClick={() => setLiked(current => current.includes(i) ? current.filter(x => x !== i) : [...current, i])}>
                                {liked.includes(i) ? "♥ Supported" : "♡ Support"} · {p.likes + (liked.includes(i) ? 1 : 0)}
                              </button>
                              <span className="tiny-note">Be kind and respectful</span>
                            </div>
                          </article>
                        ))}
                      </div>
                      <aside className="panel">
                        <div className="eyebrow">SUGGESTED SPACES</div>
                        <h2>Communities to explore</h2>
                        {[
                          ["🎓", "College & studies", "Study pressure and student life"],
                          ["🌱", "Small wins", "Celebrate everyday progress"],
                          ["☀️", "Daily check-in", "Share how your day is going"],
                          ["🦋", "Personal growth", "Habits, confidence and change"]
                        ].map(c => (
                          <div className="community-suggestion" key={c[1]}>
                            <span style={{ fontSize: 20 }}>{c[0]}</span>
                            <div><b style={{ display: "block", fontSize: 14 }}>{c[1]}</b><small className="tiny-note">{c[2]}</small></div>
                          </div>
                        ))}
                        <div className="safety-box">
                          🛡️ <b>Safety matters</b>
                          <p>Private letters and personal journal notes are never shared here. Only posts you explicitly submit appear in Community.</p>
                        </div>
                      </aside>
                    </div>
                  </section>
                )}

                {activeTab === "Resources" && (
                  <ResourcesView
                    mood={mood}
                    initialId={resourceToOpen}
                    onInitialConsumed={clearResourceRequest}
                    onUsePrompt={openJournalWith}
                    onChangeMood={goToMoodPicker}
                    onBreathingComplete={handleBreathingComplete}
                  />
                )}

                {activeTab === "My journal" && clientId && (
                  <JournalView
                    clientId={clientId}
                    entries={entries}
                    setEntries={setEntries}
                    pendingText={pendingNote}
                    onPendingConsumed={clearPendingNote}
                    onGardenUpdate={setGarden}
                  />
                )}

                {activeTab === "My profile" && clientId && (
                  <ProfileView
                    clientId={clientId}
                    profile={profile}
                    setProfile={setProfile}
                    createdAt={createdAt}
                    setCreatedAt={setCreatedAt}
                    entries={entries}
                    moods={moods}
                    saved={saved}
                    winsCount={littleWins.length}
                    gardenLevel={garden.gardenLevel}
                    lettersCount={letters.length}
                    onDeleted={afterDelete}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            <footer className="app-footer">
              <span>✿ MINDBLOOM</span>
              <span>SDG 3 · Good Health and Well-being</span>
              <span>Reflect · Grow · Breathe</span>
            </footer>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}
