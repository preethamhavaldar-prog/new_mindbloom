"use client";

import { useEffect, useMemo, useState } from "react";
import { Disc3, ExternalLink, Heart, Headphones, Music2, Sparkles } from "lucide-react";
import { api } from "../../lib/api-client";
import { MOOD_MUSIC_NOTES, MUSIC_CATALOG, calmSounds, getMusicItem, musicForMood } from "../../lib/music";
import { MOODS, MOOD_EMOJI, type Mood, type MusicItem } from "../../lib/types";

type Props = {
  clientId: string;
  mood: Mood | null;
  onSelectMood: (mood: Mood) => void;
  savedMusic: string[];
  setSavedMusic: React.Dispatch<React.SetStateAction<string[]>>;
  recentMusic: string[];
  setRecentMusic: React.Dispatch<React.SetStateAction<string[]>>;
};

type MetaMap = Record<string, { thumbnail: string | null; title: string | null }>;

function Artwork({ item, thumb }: { item: MusicItem; thumb?: string | null }) {
  const [broken, setBroken] = useState(false);
  return (
    <div
      className="music-art"
      style={{
        background: `linear-gradient(145deg, ${item.gradient[0]}, ${item.gradient[1]})`
      }}
    >
      {thumb && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt={`${item.title} artwork`} loading="lazy" onError={() => setBroken(true)} />
      ) : (
        <div style={{ textAlign: "center", padding: 18, color: "#0B0E1D" }}>
          <Disc3 size={44} strokeWidth={1.6} />
          <div style={{ fontFamily: "var(--heading)", fontWeight: 700, fontSize: 15, marginTop: 8 }}>{item.title}</div>
        </div>
      )}
      <span className="music-art-badge">{item.category} · {item.duration}</span>
    </div>
  );
}

export default function MusicView({
  clientId,
  mood,
  onSelectMood,
  savedMusic,
  setSavedMusic,
  recentMusic,
  setRecentMusic
}: Props) {
  const [activeMood, setActiveMood] = useState<Mood>(mood || "Calm");
  const [exploreMood, setExploreMood] = useState<Mood>(mood || "Happy");
  const [meta, setMeta] = useState<MetaMap>({});

  useEffect(() => {
    if (mood) setActiveMood(mood);
  }, [mood]);

  // Fetch official Spotify artwork thumbnails via server oEmbed proxy
  useEffect(() => {
    const ids = MUSIC_CATALOG.map(m => m.id).join(",");
    let cancelled = false;
    fetch(`/api/music/meta?ids=${encodeURIComponent(ids)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!cancelled && data?.meta) setMeta(data.meta);
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  const recommended = useMemo(() => musicForMood(activeMood), [activeMood]);
  const [heroItem, ...restRecommended] = recommended;
  const savedItems = useMemo(
    () => savedMusic.map(id => getMusicItem(id)).filter((x): x is MusicItem => Boolean(x)),
    [savedMusic]
  );
  const recentItems = useMemo(
    () => recentMusic.map(id => getMusicItem(id)).filter((x): x is MusicItem => Boolean(x)),
    [recentMusic]
  );
  const exploreItems = useMemo(() => musicForMood(exploreMood), [exploreMood]);
  const calmList = useMemo(() => calmSounds(), []);

  function handleMoodSwitch(nextMood: Mood) {
    setActiveMood(nextMood);
    onSelectMood(nextMood);
  }

  async function toggleSaved(id: string) {
    const optimistic = savedMusic.includes(id) ? savedMusic.filter(x => x !== id) : [id, ...savedMusic];
    setSavedMusic(optimistic);
    const res = await api<{ savedMusic: string[] }>(clientId, "/api/music", {
      method: "POST",
      body: { action: "toggleSave", id }
    });
    if (res.ok && res.data?.savedMusic) {
      setSavedMusic(res.data.savedMusic);
    }
  }

  async function recordView(id: string) {
    setRecentMusic(curr => [id, ...curr.filter(x => x !== id)].slice(0, 12));
    if (!clientId) return;
    const res = await api<{ recentMusic: string[] }>(clientId, "/api/music", {
      method: "POST",
      body: { action: "view", id }
    });
    if (res.ok && res.data?.recentMusic) {
      setRecentMusic(res.data.recentMusic);
    }
  }

  function renderCard(item: MusicItem) {
    const isSaved = savedMusic.includes(item.id);
    return (
      <article className="music-card" key={item.id}>
        <Artwork item={item} thumb={meta[item.id]?.thumbnail} />
        <div style={{ display: "grid", gap: 6, flex: 1 }}>
          <div className="tag-row">
            <span className="tag">{MOOD_EMOJI[item.mood]} {item.mood}</span>
            {item.tags.slice(0, 2).map(t => (
              <span key={t} className="tag alt">{t}</span>
            ))}
          </div>
          <h3 style={{ fontFamily: "var(--heading)", fontSize: 17, fontWeight: 700, marginTop: 4 }}>{item.title}</h3>
          <span className="tiny-note">{item.creator}</span>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.55 }}>{item.description}</p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: "auto", paddingTop: 6 }}>
          <a
            href={item.spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="primary-button small"
            style={{ textDecoration: "none", flex: "1 1 auto" }}
            onClick={() => void recordView(item.id)}
          >
            Open in Spotify <ExternalLink size={14} />
          </a>
          <button
            className={`outline-button ${isSaved ? "on" : ""}`}
            style={{ height: 39, padding: "0 13px" }}
            onClick={() => void toggleSaved(item.id)}
            aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
          >
            <Heart size={14} fill={isSaved ? "currentColor" : "none"} />
            {isSaved ? "Saved" : "Save"}
          </button>
        </div>
        <a
          href={item.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="tiny-note"
          style={{ textDecoration: "underline", textUnderlineOffset: 3 }}
          onClick={() => void recordView(item.id)}
        >
          Also available on {item.externalLabel} ↗
        </a>
      </article>
    );
  }

  return (
    <section className="page-section">
      <div className="eyebrow">MOOD TO MUSIC</div>
      <h1>Sounds tuned to <em>how you feel</em></h1>
      <p className="subheading">
        Curated playlists and gentle soundscapes chosen to accompany your current mood. Music can offer comfort or focus, though it is never a substitute for care.
      </p>

      {/* Inline Mood Switcher */}
      <div className="panel" style={{ marginBottom: 22 }}>
        <div className="widget-head" style={{ marginBottom: 10 }}>
          <div>
            <div className="eyebrow">CURRENT LISTENING MOOD</div>
            <h2 style={{ margin: 0 }}>{MOOD_EMOJI[activeMood]} {activeMood}</h2>
          </div>
          <span className="tiny-note">{MOOD_MUSIC_NOTES[activeMood]}</span>
        </div>
        <div className="chip-row" role="group" aria-label="Switch music mood">
          {MOODS.map(m => (
            <button
              key={m}
              className={`chip ${activeMood === m ? "active" : ""}`}
              onClick={() => handleMoodSwitch(m)}
            >
              {MOOD_EMOJI[m]} {m}
            </button>
          ))}
        </div>
      </div>

      {/* Section 1: Recommended For Your Mood */}
      <div className="section-heading" style={{ marginTop: 18 }}>
        <div>
          <div className="eyebrow">RECOMMENDED FOR YOUR MOOD</div>
          <h2>Curated for feeling {activeMood.toLowerCase()}</h2>
        </div>
        <span className="tag cyan"><Headphones size={12} /> Official Spotify Links</span>
      </div>

      {heroItem && (
        <article className="panel music-hero" style={{ marginBottom: 18 }}>
          <Artwork item={heroItem} thumb={meta[heroItem.id]?.thumbnail} />
          <div>
            <div className="tag-row">
              <span className="tag"><Sparkles size={11} /> Top match for {activeMood}</span>
              <span className="tag alt">{heroItem.category}</span>
              <span className="tag alt">{heroItem.duration}</span>
            </div>
            <h2 style={{ fontSize: 28, margin: "12px 0 4px" }}>{heroItem.title}</h2>
            <p className="tiny-note" style={{ marginBottom: 12 }}>Curated by {heroItem.creator}</p>
            <p className="subheading" style={{ fontSize: 15 }}>{heroItem.description}</p>
            <div className="featured-actions">
              <a
                href={heroItem.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="primary-button"
                style={{ textDecoration: "none" }}
                onClick={() => void recordView(heroItem.id)}
              >
                Open in Spotify <ExternalLink size={16} />
              </a>
              <a
                href={heroItem.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="outline-button"
                style={{ textDecoration: "none" }}
                onClick={() => void recordView(heroItem.id)}
              >
                {heroItem.externalLabel} <ExternalLink size={14} />
              </a>
              <button
                className={`outline-button ${savedMusic.includes(heroItem.id) ? "on" : ""}`}
                onClick={() => void toggleSaved(heroItem.id)}
              >
                <Heart size={15} fill={savedMusic.includes(heroItem.id) ? "currentColor" : "none"} />
                {savedMusic.includes(heroItem.id) ? "Saved to favourites" : "Save to favourites"}
              </button>
            </div>
          </div>
        </article>
      )}

      <div className="music-grid">{restRecommended.slice(0, 6).map(renderCard)}</div>

      {/* Section 2: Your Saved Music */}
      <div className="section-heading">
        <div>
          <div className="eyebrow">FAVOURITES</div>
          <h2>Your Saved Music</h2>
        </div>
        <span className="tag pink">{savedItems.length} saved</span>
      </div>
      {savedItems.length === 0 ? (
        <div className="panel empty-state">
          <Music2 size={28} style={{ margin: "0 auto 10px", color: "var(--accent)" }} />
          <b>No saved playlists yet</b>
          <p>Tap “Save” on any playlist or ambient mix above to keep it ready here.</p>
        </div>
      ) : (
        <div className="music-grid">{savedItems.map(renderCard)}</div>
      )}

      {/* Section 3: Calm Sounds */}
      <div className="section-heading">
        <div>
          <div className="eyebrow">AMBIENT & NATURE</div>
          <h2>Calm Sounds</h2>
        </div>
        <span className="tag mint">{calmList.length} soundscapes</span>
      </div>
      <div className="music-grid">{calmList.map(renderCard)}</div>

      {/* Section 4: Explore by Mood */}
      <div className="section-heading">
        <div>
          <div className="eyebrow">EXPLORE BY MOOD</div>
          <h2>Browse another emotional tone</h2>
        </div>
      </div>
      <div className="chip-row" style={{ marginBottom: 16 }}>
        {MOODS.map(m => (
          <button key={m} className={`chip small ${exploreMood === m ? "active" : ""}`} onClick={() => setExploreMood(m)}>
            {MOOD_EMOJI[m]} {m}
          </button>
        ))}
      </div>
      <div className="music-grid">{exploreItems.slice(0, 3).map(renderCard)}</div>

      {/* Section 5: Recently Viewed */}
      {recentItems.length > 0 && (
        <>
          <div className="section-heading">
            <div>
              <div className="eyebrow">HISTORY</div>
              <h2>Recently Viewed</h2>
            </div>
          </div>
          <div className="music-grid">{recentItems.slice(0, 3).map(renderCard)}</div>
        </>
      )}
    </section>
  );
}
