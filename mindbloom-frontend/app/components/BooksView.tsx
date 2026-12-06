"use client";

import { useEffect, useMemo, useState } from "react";
import { BOOKS, booksForMood } from "../../lib/books";
import { MOODS, MOOD_COLOR, MOOD_EMOJI, MOOD_THEME, type Book, type BookMeta, type Mood } from "../../lib/types";

type Props = {
  mood: Mood | null;
  saved: string[];
  onToggleSaved: (title: string) => void;
  onChangeMood: () => void;
};

type Result = { book: Book; match: number; why: string };
type Found = { crisis: boolean; message?: string; mood: Mood | null; emotions: string[]; source?: string; results: Result[] };
type MetaMap = Record<string, BookMeta>;

// Real cover art when available, otherwise the styled placeholder cover.
function Cover({ book, meta }: { book: Book; meta?: BookMeta }) {
  const [broken, setBroken] = useState(false);
  if (meta?.cover && !broken) {
    return (
      <div className="book-cover photo" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={meta.cover} alt="" loading="lazy" onError={() => setBroken(true)} onLoad={e => { if ((e.target as HTMLImageElement).naturalWidth < 20) setBroken(true); }} />
      </div>
    );
  }
  return (
    <div className={`book-cover ${book.cover}`} aria-hidden="true">
      <span className="cover-icon">{book.icon}</span>
      <b>{book.title}</b>
      <small>{book.author.split(/ & |, /)[0]}</small>
    </div>
  );
}

function Facts({ meta }: { meta?: BookMeta }) {
  if (!meta) return null;
  const bits = [meta.year, meta.pages ? `${meta.pages} pages` : null, meta.rating ? `★ ${meta.rating.toFixed(1)}` : null].filter(Boolean);
  return bits.length ? <p className="book-facts">{bits.join(" · ")}</p> : null;
}

function Links({ book, meta }: { book: Book; meta?: BookMeta }) {
  const search = `https://www.google.com/search?q=${encodeURIComponent(`${book.title} ${book.author} book`)}`;
  return (
    <div className="book-links">
      <a href={meta?.infoLink || search} target="_blank" rel="noopener noreferrer">About this book ↗</a>
      {meta?.previewLink && <a href={meta.previewLink} target="_blank" rel="noopener noreferrer">Preview ↗</a>}
    </div>
  );
}

// Fetches covers and facts for a list of books. Failures are silent: the placeholder cover is used.
function useBookMeta(ids: string[]): MetaMap {
  const [meta, setMeta] = useState<MetaMap>({});
  const key = ids.join(",");
  useEffect(() => {
    const missing = ids.filter(id => !meta[id]);
    if (!missing.length) return;
    let cancelled = false;
    fetch(`/api/books/meta?ids=${missing.slice(0, 16).join(",")}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => { if (!cancelled && data?.meta) setMeta(current => ({ ...current, ...data.meta })); })
      .catch(() => undefined);
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return meta;
}

// Book tab. Shows the curated shelf for the chosen mood, plus a "describe how you feel" finder.
export default function BooksView({ mood, saved, onToggleSaved, onChangeMood }: Props) {
  const [savedOnly, setSavedOnly] = useState(false);
  const [feeling, setFeeling] = useState("");
  const [finding, setFinding] = useState(false);
  const [found, setFound] = useState<Found | null>(null);
  const [findError, setFindError] = useState("");

  const shelf = useMemo(() => (mood ? booksForMood(mood) : []), [mood]);
  const readingList = useMemo(() => BOOKS.filter(book => saved.includes(book.title)), [saved]);

  const wanted = useMemo(() => {
    const ids = new Set<string>();
    shelf.forEach(b => ids.add(b.id));
    readingList.forEach(b => ids.add(b.id));
    found?.results.forEach(r => ids.add(r.book.id));
    return [...ids].slice(0, 16);
  }, [shelf, readingList, found]);
  // Covers are fetched in batches so a slow lookup never blocks the page.
  const meta1 = useBookMeta(wanted.slice(0, 8));
  const meta2 = useBookMeta(wanted.slice(8, 16));
  const meta: MetaMap = { ...meta1, ...meta2 };

  async function findBooks() {
    const text = feeling.trim();
    if (text.length < 2 || finding) return;
    setFinding(true); setFindError("");
    try {
      const response = await fetch("/api/recommend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, mood }) });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) throw new Error(data?.error || "failed");
      setFound(data);
    } catch (error) {
      setFound(null);
      setFindError(error instanceof Error && error.message !== "failed" ? error.message : "Could not find books right now. Please try again.");
    } finally { setFinding(false); }
  }

  const finder = (
    <div className="panel feeling-finder">
      <div className="eyebrow">TELL US IN YOUR OWN WORDS</div>
      <h2>Describe how you feel</h2>
      <p className="muted">Write a sentence or two, like “I’m lonely and can’t focus on my exams”. We’ll match real books to it.</p>
      <textarea value={feeling} maxLength={1000} onChange={e => setFeeling(e.target.value)} placeholder="How are you feeling today?" aria-label="Describe how you feel" rows={3}
        onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void findBooks(); }} />
      <div className="finder-actions">
        <button className="primary-button small" onClick={findBooks} disabled={finding || feeling.trim().length < 2}>{finding ? "Finding books…" : <>Find my books <span>→</span></>}</button>
        {found && <button className="text-button" onClick={() => { setFound(null); setFeeling(""); }}>Clear</button>}
      </div>
      {findError && <p className="form-error" role="alert">{findError}</p>}

      {found?.crisis && <div className="crisis-card" role="alert"><b>You matter, and support is available.</b><p>{found.message}</p></div>}

      {found && !found.crisis && <div className="finder-results" aria-live="polite">
        <p className="finder-summary">
          {found.emotions.length ? <>It sounds like <b>{found.emotions.join(", ")}</b>. </> : null}
          {found.results.length ? <>Here {found.results.length === 1 ? "is a book" : `are ${found.results.length} books`} that may help.</> : "I couldn’t find a strong match. Try describing it with a few more words, or pick a mood on Home."}
        </p>
        {found.results.map(({ book, match, why }) => (
          <article className="match-card" key={book.id}>
            <Cover book={book} meta={meta[book.id]} />
            <div className="match-body">
              <div className="match-head"><h3>{book.title}</h3><span className="match-pct" title="How closely this fits what you wrote">{match}% match</span></div>
              <p className="by">{book.author}</p>
              <div className="match-bar" aria-hidden="true"><i style={{ width: `${match}%` }} /></div>
              <p className="blurb">{book.blurb}</p>
              <p className="why">{why}</p>
              {book.note && <span className="content-note">Content note: {book.note}</span>}
              <Facts meta={meta[book.id]} />
              <div className="match-actions">
                <button className={`outline-button ${saved.includes(book.title) ? "on" : ""}`} onClick={() => onToggleSaved(book.title)}>{saved.includes(book.title) ? "✓ Saved" : "♡ Save"}</button>
                <Links book={book} meta={meta[book.id]} />
              </div>
            </div>
          </article>
        ))}
      </div>}
    </div>
  );

  if (!mood) {
    return (
      <section className="page-section">
        <div className="eyebrow">READ · REFLECT · RECONNECT</div>
        <h1>Books for how you feel</h1>
        <p className="subheading">Real books, matched to this moment. Describe how you feel, or check in on Home to get a full shelf.</p>
        <div style={{ marginTop: 22 }}>{finder}</div>
        <div className="panel locked-state">
          <div className="lock-ring">📖</div>
          <h2>Or start with a check-in</h2>
          <p>Choose a feeling on the Home page and your personal shelf will appear here.</p>
          <button className="primary-button" onClick={onChangeMood}>Choose how I feel <span>→</span></button>
        </div>
      </section>
    );
  }

  const theme = MOOD_THEME[mood];
  const [lead, ...rest] = savedOnly ? readingList : shelf;
  const showFeatured = !savedOnly && lead;

  return (
    <section className="page-section">
      <div className="eyebrow">YOUR SHELF · {mood.toUpperCase()}</div>
      <h1>Books for feeling {mood.toLowerCase()}</h1>
      <p className="subheading">{theme.booksLead} Chosen for this mood only. Change your mood and the whole shelf changes with it.</p>

      <div className="panel mood-banner">
        <div className="mood-orb" style={{ background: MOOD_COLOR[mood] }}>{MOOD_EMOJI[mood]}</div>
        <div className="mood-banner-copy"><b>Curated for <em>{mood.toLowerCase()}</em></b><p>{shelf.length} real books · {theme.tagline}</p></div>
        <button className="outline-button" onClick={onChangeMood}>Change mood</button>
      </div>

      <div style={{ marginTop: 22 }}>{finder}</div>

      <div className="chip-row" role="group" aria-label="Shelf">
        <button className={`chip ${!savedOnly ? "active" : ""}`} onClick={() => setSavedOnly(false)}>For {mood.toLowerCase()} · {shelf.length}</button>
        <button className={`chip ${savedOnly ? "active" : ""}`} onClick={() => setSavedOnly(true)}>♡ My reading list · {readingList.length}</button>
      </div>

      {savedOnly && readingList.length === 0 && <div className="panel empty-state" style={{ marginTop: 22 }}>
        <b>Your reading list is empty.</b>
        <p>Save any book from your shelf and it will wait for you here.</p>
        <button className="outline-button" onClick={() => setSavedOnly(false)}>Back to my shelf</button>
      </div>}

      {showFeatured && <article className="panel featured-book tab-view" key={lead.id} style={{ marginTop: 22 }}>
        <Cover book={lead} meta={meta[lead.id]} />
        <div className="featured-info">
          <span className="tag">Start here</span>
          <h2>{lead.title}</h2>
          <p className="by">by {lead.author}</p>
          <p className="blurb">{lead.blurb}</p>
          <p className="good-for">{lead.goodFor}</p>
          <Facts meta={meta[lead.id]} />
          {lead.note && <span className="content-note">Content note: {lead.note}</span>}
          <div className="featured-actions">
            <button className={saved.includes(lead.title) ? "outline-button on" : "primary-button small"} onClick={() => onToggleSaved(lead.title)}>
              {saved.includes(lead.title) ? "✓ Saved to my list" : <>Save to reading list</>}
            </button>
            <Links book={lead} meta={meta[lead.id]} />
          </div>
        </div>
      </article>}

      {(savedOnly ? readingList : rest).length > 0 && <>
        {!savedOnly && <div className="section-heading"><div><div className="eyebrow">MORE FOR THIS MOMENT</div><h2>Keep reading</h2></div><span className="muted">{rest.length} more</span></div>}
        <div className="books-grid stagger" style={savedOnly ? { marginTop: 22 } : undefined}>
          {(savedOnly ? readingList : rest).map((book, index) => (
            <article className="book-card" key={book.id} style={{ ["--i" as string]: index }}>
              <Cover book={book} meta={meta[book.id]} />
              <div className="book-card-body">
                <span className="book-index">{String(index + (savedOnly ? 1 : 2)).padStart(2, "0")}</span>
                <h3>{book.title}</h3>
                <p className="by">{book.author}</p>
                <p className="blurb">{book.blurb}</p>
                <p className="good-for">{book.goodFor}</p>
                <Facts meta={meta[book.id]} />
                {book.note && <span className="content-note">Content note: {book.note}</span>}
                <div className="spacer" />
                <div className="card-actions">
                  <button className={`outline-button ${saved.includes(book.title) ? "on" : ""}`} onClick={() => onToggleSaved(book.title)}>{saved.includes(book.title) ? "✓ Saved" : "♡ Save"}</button>
                  <Links book={book} meta={meta[book.id]} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </>}

      <p className="tiny-note" style={{ marginTop: 28 }}>Suggestions are starting points, not treatment. Some books discuss difficult topics, so check the content notes. If you are struggling, consider talking to someone you trust or a professional.</p>
    </section>
  );
}
