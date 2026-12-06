"use client";

import { useEffect, useState } from "react";
import { api } from "../../lib/api-client";
import { formatDate } from "../../lib/format";
import { AVATARS, FOCUS_AREAS, MOOD_EMOJI, PROFILE_COLORS, type JournalEntry, type Mood, type Profile } from "../../lib/types";

type Props = {
  clientId: string;
  profile: Profile;
  setProfile: (profile: Profile) => void;
  createdAt: string | null;
  setCreatedAt: (value: string | null) => void;
  entries: JournalEntry[];
  moods: { mood: string; createdAt: string }[];
  saved: string[];
  winsCount?: number;
  gardenLevel?: number;
  lettersCount?: number;
  onDeleted: () => void;
};

export default function ProfileView({
  clientId,
  profile,
  setProfile,
  createdAt,
  setCreatedAt,
  entries,
  moods,
  saved,
  winsCount = 0,
  gardenLevel = 1,
  lettersCount = 0,
  onDeleted
}: Props) {
  const [draft, setDraft] = useState<Profile>(profile);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { setDraft(profile); }, [profile]);

  const dirty = JSON.stringify({ ...draft, updatedAt: null }) !== JSON.stringify({ ...profile, updatedAt: null });
  const recent = [...moods].slice(-7).reverse();

  async function save() {
    setSaving(true);
    setError("");
    setStatus("");
    const result = await api<{ profile: Profile; createdAt: string | null }>(clientId, "/api/profile", {
      method: "PUT",
      body: { displayName: draft.displayName, avatar: draft.avatar, color: draft.color, bio: draft.bio, focus: draft.focus }
    });
    setSaving(false);
    if (result.ok && result.data) {
      setProfile(result.data.profile);
      setCreatedAt(result.data.createdAt);
      setStatus("Profile saved");
    } else {
      setError(result.error || "Could not save your profile.");
    }
  }

  function toggleFocus(name: string) {
    setDraft(current => ({ ...current, focus: current.focus.includes(name) ? current.focus.filter(item => item !== name) : [...current.focus, name] }));
  }

  async function exportData() {
    const result = await api(clientId, "/api/data");
    if (!result.ok) { setError(result.error || "Could not export your data."); return; }
    const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mindbloom-my-data.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function deleteAll() {
    if (!window.confirm("Delete your profile, notes, check-ins, saved items and posts from this server? This cannot be undone.")) return;
    const result = await api(clientId, "/api/data", { method: "DELETE" });
    if (result.ok) onDeleted();
    else setError(result.error || "Could not delete your data.");
  }

  return (
    <section className="page-section">
      <div className="eyebrow">YOUR SPACE</div>
      <h1>My profile</h1>
      <p className="subheading">Choose how MindBloom greets you. Your name is only shown to you, and you can use a nickname.</p>

      <div className="profile-layout">
        <div className="panel profile-form">
          <div className="profile-preview">
            <div className="profile-avatar" style={{ background: draft.color }} aria-hidden="true">{draft.avatar}</div>
            <div><b>{draft.displayName.trim() || "Guest explorer"}</b><p className="muted">{draft.bio.trim() || "Add a short bio, if you like."}</p></div>
          </div>

          <label className="field"><span>Display name</span>
            <input value={draft.displayName} maxLength={40} onChange={event => setDraft({ ...draft, displayName: event.target.value })} placeholder="A name or nickname" />
          </label>

          <label className="field"><span>About me <small>{draft.bio.length}/280</small></span>
            <textarea value={draft.bio} maxLength={280} onChange={event => setDraft({ ...draft, bio: event.target.value })} placeholder="Anything you would like to remember about yourself" />
          </label>

          <div className="field"><span>Avatar</span>
            <div className="avatar-picker">{AVATARS.map(emoji => <button key={emoji} className={`avatar-choice ${draft.avatar === emoji ? "active" : ""}`} onClick={() => setDraft({ ...draft, avatar: emoji })} aria-label={`Avatar ${emoji}`} aria-pressed={draft.avatar === emoji}>{emoji}</button>)}</div>
          </div>

          <div className="field"><span>Colour</span>
            <div className="avatar-picker">{PROFILE_COLORS.map(color => <button key={color} className={`color-choice ${draft.color === color ? "active" : ""}`} style={{ background: color }} onClick={() => setDraft({ ...draft, color })} aria-label={`Colour ${color}`} aria-pressed={draft.color === color} />)}</div>
          </div>

          <div className="field"><span>What brings you here?</span>
            <div className="chip-row">{FOCUS_AREAS.map(name => <button key={name} className={`chip ${draft.focus.includes(name) ? "active" : ""}`} onClick={() => toggleFocus(name)} aria-pressed={draft.focus.includes(name)}>{name}</button>)}</div>
          </div>

          <div className="composer-bottom">
            <span className="tiny-note" aria-live="polite">{status}</span>
            <button className="primary-button small" onClick={() => void save()} disabled={saving || !dirty}>{saving ? "Saving…" : "Save profile"}</button>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
        </div>

        <aside className="profile-side">
          <div className="panel">
            <div className="eyebrow">YOUR ACTIVITY</div>
            <div className="stat-grid">
              <div><b>{moods.length}</b><span>Check-ins</span></div>
              <div><b>{entries.length}</b><span>Journal notes</span></div>
              <div><b>{winsCount}</b><span>Little Wins</span></div>
              <div><b>Lv. {gardenLevel}</b><span>Mind Garden</span></div>
              <div><b>{lettersCount}</b><span>Future letters</span></div>
              <div><b>{saved.length}</b><span>Saved items</span></div>
              <div><b>{createdAt ? formatDate(createdAt) : "Today"}</b><span>Member since</span></div>
            </div>
            <h3 className="side-heading">Recent check-ins</h3>
            {recent.length === 0 && <p className="muted">No check-ins yet. Pick a mood on the Home page to start.</p>}
            <ul className="mood-history">{recent.map(item => <li key={item.createdAt}><span>{MOOD_EMOJI[item.mood as Mood] ?? "•"} {item.mood}</span><time className="tiny-note" dateTime={item.createdAt}>{formatDate(item.createdAt)}</time></li>)}</ul>
          </div>

          <div className="panel">
            <div className="eyebrow">PRIVACY</div>
            <p className="muted privacy-copy">This demo stores your data on the MindBloom server for this browser only. It is not a secure account system.</p>
            <button className="outline-button full" onClick={() => void exportData()}>Download my data</button>
            <button className="outline-button full danger" onClick={() => void deleteAll()}>Delete all my data</button>
          </div>
        </aside>
      </div>
    </section>
  );
}
