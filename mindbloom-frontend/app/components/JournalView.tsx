"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../lib/api-client";
import { dayGroup, formatDateTime, formatTime } from "../../lib/format";
import { MOODS, MOOD_EMOJI, type GardenState, type JournalEntry, type Mood } from "../../lib/types";

type Props = {
  clientId: string;
  entries: JournalEntry[];
  setEntries: React.Dispatch<React.SetStateAction<JournalEntry[]>>;
  pendingText: string | null;
  onPendingConsumed: () => void;
  onGardenUpdate?: (garden: GardenState) => void;
};

type Pending = { id: string; patch: { text?: string; mood?: Mood | null } };

function titleOf(entry: JournalEntry) {
  const first = entry.text.split("\n").find(line => line.trim()) ?? "";
  return first.trim().slice(0, 60) || "New note";
}

function previewOf(entry: JournalEntry) {
  const lines = entry.text.split("\n").filter(line => line.trim());
  return (lines[1] ?? "").trim().slice(0, 90) || "No additional text";
}

// Notes-app style journal: every note keeps the date and time it was written.
export default function JournalView({ clientId, entries, setEntries, pendingText, onPendingConsumed, onGardenUpdate }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<Pending | null>(null);
  const entriesRef = useRef(entries);
  entriesRef.current = entries;

  const sorted = useMemo(() => [...entries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [entries]);
  const filtered = useMemo(() => sorted.filter(entry => entry.text.toLowerCase().includes(query.trim().toLowerCase())), [sorted, query]);
  const groups = useMemo(() => {
    const result: { label: string; items: JournalEntry[] }[] = [];
    for (const entry of filtered) {
      const label = dayGroup(entry.updatedAt);
      const last = result[result.length - 1];
      if (last && last.label === label) last.items.push(entry);
      else result.push({ label, items: [entry] });
    }
    return result;
  }, [filtered]);
  const active = entries.find(entry => entry.id === activeId) ?? null;

  const flush = useCallback(async () => {
    if (saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; }
    const job = pending.current;
    if (!job) return;
    pending.current = null;
    setStatus("Saving…");
    const result = await api<{ entry: JournalEntry; garden?: GardenState | null }>(clientId, `/api/journal/${job.id}`, { method: "PUT", body: job.patch });
    if (result.ok && result.data) {
      const saved = result.data.entry;
      setEntries(current => current.map(entry => entry.id === saved.id ? { ...entry, updatedAt: saved.updatedAt } : entry));
      if (result.data.garden) onGardenUpdate?.(result.data.garden);
      setStatus(`Saved at ${formatTime(saved.updatedAt)}`);
      setError("");
    } else {
      setStatus("");
      setError(result.error || "Could not save this note.");
    }
  }, [clientId, onGardenUpdate, setEntries]);

  // Remove a note that was created but never written in.
  const dropIfEmpty = useCallback(async (id: string | null) => {
    if (!id) return;
    const entry = entriesRef.current.find(item => item.id === id);
    if (entry && !entry.text.trim()) {
      setEntries(current => current.filter(item => item.id !== id));
      await api(clientId, `/api/journal/${id}`, { method: "DELETE" });
    }
  }, [clientId, setEntries]);

  const createNote = useCallback(async (text = "") => {
    await flush();
    await dropIfEmpty(activeId);
    const result = await api<{ entry: JournalEntry; garden?: GardenState | null }>(clientId, "/api/journal", { method: "POST", body: { text } });
    if (result.ok && result.data) {
      const entry = result.data.entry;
      setEntries(current => [entry, ...current]);
      if (result.data.garden) onGardenUpdate?.(result.data.garden);
      setActiveId(entry.id);
      setError("");
      setStatus(text ? `Saved at ${formatTime(entry.updatedAt)}` : "");
    } else {
      setError(result.error || "Could not create a note.");
    }
  }, [activeId, clientId, dropIfEmpty, flush, onGardenUpdate, setEntries]);

  // A resource prompt ("Write about this") opens a new note with the prompt filled in.
  useEffect(() => {
    if (pendingText !== null) {
      void createNote(`${pendingText}\n\n`);
      onPendingConsumed();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingText]);

  // Open the most recent note by default, and save any unsaved edit when leaving this tab.
  useEffect(() => {
    if (!activeId && sorted.length && pendingText === null) setActiveId(sorted[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sorted.length]);

  // On leaving this tab: save any unsaved edit, and discard a note that was created but left empty.
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;
  useEffect(() => () => { void flush().then(() => dropIfEmpty(activeIdRef.current)); }, [flush, dropIfEmpty]);

  function edit(patch: { text?: string; mood?: Mood | null }) {
    if (!active) return;
    const now = new Date().toISOString();
    setEntries(current => current.map(entry => entry.id === active.id ? { ...entry, ...patch, updatedAt: now } : entry));
    pending.current = { id: active.id, patch: { ...(pending.current?.id === active.id ? pending.current.patch : {}), ...patch } };
    setStatus("Saving…");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { void flush(); }, 700);
  }

  async function select(id: string) {
    if (id === activeId) return;
    await flush();
    await dropIfEmpty(activeId);
    setActiveId(id);
    setStatus("");
  }

  async function remove() {
    if (!active) return;
    if (!window.confirm("Delete this note? This cannot be undone.")) return;
    pending.current = null;
    if (saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; }
    const id = active.id;
    const result = await api(clientId, `/api/journal/${id}`, { method: "DELETE" });
    if (result.ok || result.status === 404) {
      const rest = entries.filter(entry => entry.id !== id);
      setEntries(rest);
      setActiveId(rest.length ? [...rest].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0].id : null);
      setStatus("");
      setError("");
    } else {
      setError(result.error || "Could not delete this note.");
    }
  }

  const words = active ? (active.text.trim() ? active.text.trim().split(/\s+/).length : 0) : 0;

  return (
    <section className="page-section">
      <div className="eyebrow">NOTICE · REFLECT · GROW</div>
      <h1>My journal</h1>
      <p className="subheading">Every note is saved automatically with the date and time you wrote it. Only you can see it in this demo.</p>

      <div className="notes-layout">
        <aside className="panel notes-list" aria-label="Your notes">
          <div className="notes-list-head">
            <b>Notes <span className="muted">({entries.length})</span></b>
            <button className="primary-button small" onClick={() => void createNote()}>＋ New note</button>
          </div>
          <div className="search-box compact"><span>⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search notes..." aria-label="Search notes" /></div>
          <div className="notes-scroll">
            {entries.length === 0 && <p className="muted notes-empty">No notes yet. Choose “New note” to write your first entry.</p>}
            {entries.length > 0 && filtered.length === 0 && <p className="muted notes-empty">No notes contain “{query}”.</p>}
            {groups.map(group => (
              <div key={group.label}>
                <div className="notes-group">{group.label}</div>
                {group.items.map(entry => (
                  <button key={entry.id} className={`note-item ${entry.id === activeId ? "active" : ""}`} onClick={() => void select(entry.id)}>
                    <b>{entry.mood ? `${MOOD_EMOJI[entry.mood]} ` : ""}{titleOf(entry)}</b>
                    <span className="note-meta"><time dateTime={entry.createdAt}>{formatDateTime(entry.createdAt)}</time></span>
                    <span className="note-preview">{previewOf(entry)}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </aside>

        <div className="panel note-editor">
          {!active && <div className="empty-state"><b>{entries.length ? "Select a note" : "Start your first note"}</b><p>{entries.length ? "Choose a note from the list, or start a new one." : "Write what is on your mind. It is saved as you type."}</p><button className="primary-button small" onClick={() => void createNote()}>＋ New note</button></div>}
          {active && <>
            <div className="note-editor-head">
              <div>
                <div className="note-stamp">Written {formatDateTime(active.createdAt)}</div>
                {active.updatedAt !== active.createdAt && <div className="tiny-note">Last edited {formatDateTime(active.updatedAt)}</div>}
              </div>
              <button className="text-button danger" onClick={() => void remove()}>Delete note</button>
            </div>
            <div className="note-mood" role="group" aria-label="How were you feeling?">
              <span className="tiny-note">Feeling:</span>
              {MOODS.map(name => <button key={name} className={`chip small ${active.mood === name ? "active" : ""}`} onClick={() => edit({ mood: active.mood === name ? null : name })} aria-pressed={active.mood === name}>{MOOD_EMOJI[name]} {name}</button>)}
            </div>
            <textarea
              key={active.id}
              className="note-textarea"
              value={active.text}
              onChange={event => edit({ text: event.target.value })}
              onBlur={() => void flush()}
              placeholder="Today I felt... What I needed was... One thing I can try is..."
              aria-label="Note text"
              maxLength={20000}
              autoFocus={!active.text}
            />
            <div className="note-footer"><span className="tiny-note">{words} {words === 1 ? "word" : "words"}</span><span className="tiny-note" aria-live="polite">{status}</span></div>
          </>}
          {error && <p className="form-error" role="alert">{error}</p>}
        </div>
      </div>
    </section>
  );
}
