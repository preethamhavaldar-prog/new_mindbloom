"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Archive, CalendarClock, Edit3, Lock, Mail, MailOpen, Plus, RotateCcw, Sparkles, Trash2, X } from "lucide-react";
import { api } from "../../lib/api-client";
import { formatDate } from "../../lib/format";
import { DELIVERY_PRESETS, LETTER_PROMPTS, computePresetDate } from "../../lib/letters";
import { LETTER_CATEGORIES, MOODS, MOOD_EMOJI, type FutureLetterClient, type GardenState, type LetterCategory, type Mood } from "../../lib/types";

type Props = {
  clientId: string;
  currentMood: Mood | null;
  letters: FutureLetterClient[];
  setLetters: React.Dispatch<React.SetStateAction<FutureLetterClient[]>>;
  setGarden: (g: GardenState) => void;
};

type ComposeState = {
  id: string | null;
  title: string;
  content: string;
  mood: Mood | null;
  category: LetterCategory;
  deliveryDate: string;
};

const minFutureDate = () => computePresetDate(1);

function daysUntil(iso: string): number {
  const diff = Date.parse(iso) - Date.now();
  return Math.max(0, Math.ceil(diff / 86_400_000));
}

export default function LettersView({ clientId, currentMood, letters, setLetters, setGarden }: Props) {
  const [composeOpen, setComposeOpen] = useState(false);
  const [form, setForm] = useState<ComposeState>({
    id: null,
    title: "",
    content: "",
    mood: currentMood,
    category: "Reflection",
    deliveryDate: computePresetDate(30)
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [banner, setBanner] = useState("");

  const [openingLetter, setOpeningLetter] = useState<FutureLetterClient | null>(null);
  const [openingLoading, setOpeningLoading] = useState(false);

  const refreshLetters = useCallback(async () => {
    if (!clientId) return;
    const res = await api<{ letters: FutureLetterClient[] }>(clientId, "/api/letters");
    if (res.ok && Array.isArray(res.data?.letters)) {
      setLetters(res.data.letters);
    }
  }, [clientId, setLetters]);

  useEffect(() => {
    void refreshLetters();
  }, [refreshLetters]);

  const upcoming = useMemo(() => letters.filter(l => l.status === "scheduled"), [letters]);
  const delivered = useMemo(() => letters.filter(l => l.status === "delivered"), [letters]);
  const archived = useMemo(() => letters.filter(l => l.status === "archived"), [letters]);

  function openNewComposer() {
    setError("");
    setForm({
      id: null,
      title: "",
      content: "",
      mood: currentMood,
      category: "Reflection",
      deliveryDate: computePresetDate(30)
    });
    setComposeOpen(true);
  }

  function openEditScheduled(letter: FutureLetterClient) {
    setError("");
    setForm({
      id: letter.id,
      title: letter.title,
      content: letter.content ?? "",
      mood: letter.mood,
      category: letter.category,
      deliveryDate: letter.deliveryDate.slice(0, 10)
    });
    setComposeOpen(true);
  }

  function insertPrompt(prompt: string) {
    setForm(curr => ({
      ...curr,
      content: curr.content.trim() ? `${curr.content.trim()}\n\n${prompt}\n` : `${prompt}\n`
    }));
  }

  async function saveLetter(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");

    if (form.id) {
      const payload: Record<string, unknown> = {
        title: form.title.trim(),
        mood: form.mood,
        category: form.category,
        deliveryDate: form.deliveryDate
      };
      if (form.content.trim()) payload.content = form.content.trim();
      const res = await api<{ letter: FutureLetterClient }>(clientId, `/api/letters/${form.id}`, {
        method: "PUT",
        body: payload
      });
      setSaving(false);
      if (res.ok && res.data?.letter) {
        const updated = res.data.letter;
        setLetters(curr => curr.map(l => (l.id === updated.id ? updated : l)));
        setComposeOpen(false);
        setBanner("Updated your scheduled letter.");
      } else {
        setError(res.error || "Could not update letter.");
      }
      return;
    }

    const res = await api<{ letter: FutureLetterClient; garden?: GardenState }>(clientId, "/api/letters", {
      method: "POST",
      body: {
        title: form.title.trim(),
        content: form.content.trim(),
        mood: form.mood,
        category: form.category,
        deliveryDate: form.deliveryDate
      }
    });
    setSaving(false);
    if (res.ok && res.data?.letter) {
      setLetters(curr => [res.data!.letter, ...curr]);
      if (res.data.garden) setGarden(res.data.garden);
      setComposeOpen(false);
      setBanner(`Your letter is safely sealed until ${formatDate(res.data.letter.deliveryDate)}.`);
    } else {
      setError(res.error || "Could not seal your letter.");
    }
  }

  async function openDeliveredLetter(letter: FutureLetterClient) {
    setOpeningLoading(true);
    setError("");
    const res = await api<{ letter: FutureLetterClient }>(clientId, `/api/letters/${letter.id}`);
    setOpeningLoading(false);
    if (res.ok && res.data?.letter && !res.data.letter.locked) {
      setOpeningLetter(res.data.letter);
    } else {
      setBanner(res.error || "This letter is still sealed until its delivery date.");
    }
  }

  async function changeStatus(letter: FutureLetterClient, status: "archived" | "delivered") {
    const res = await api<{ letter: FutureLetterClient }>(clientId, `/api/letters/${letter.id}`, {
      method: "PUT",
      body: { status }
    });
    if (res.ok && res.data?.letter) {
      const updated = res.data.letter;
      setLetters(curr => curr.map(l => (l.id === updated.id ? updated : l)));
      if (openingLetter?.id === updated.id) setOpeningLetter(updated);
      setBanner(status === "archived" ? "Letter moved to archive." : "Letter restored to Delivered.");
    }
  }

  async function deleteLetter(letter: FutureLetterClient) {
    if (!window.confirm(`Permanently delete "${letter.title}"? This cannot be undone.`)) return;
    const res = await api(clientId, `/api/letters/${letter.id}`, { method: "DELETE" });
    if (res.ok || res.status === 404) {
      setLetters(curr => curr.filter(l => l.id !== letter.id));
      if (openingLetter?.id === letter.id) setOpeningLetter(null);
      setBanner("Letter deleted.");
    }
  }

  return (
    <section className="page-section">
      <div className="welcome-row" style={{ marginBottom: 22 }}>
        <div>
          <div className="eyebrow">LETTERS TO FUTURE ME</div>
          <h1>Messages across <em>time</em></h1>
          <p className="subheading">
            Some thoughts deserve to be saved. Write something today that your future self will be glad to read.
          </p>
        </div>
        <button className="primary-button" onClick={openNewComposer}>
          <Plus size={18} /> Write a New Letter
        </button>
      </div>

      {/* Stats */}
      <div className="garden-hero-stats" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
        <div className="stat-tile">
          <strong>{letters.length}</strong>
          <span>Total letters written</span>
        </div>
        <div className="stat-tile">
          <strong>{upcoming.length}</strong>
          <span>Upcoming sealed</span>
        </div>
        <div className="stat-tile">
          <strong>{delivered.length}</strong>
          <span>Delivered in-app</span>
        </div>
        <div className="stat-tile">
          <strong>{archived.length}</strong>
          <span>Archived keepsakes</span>
        </div>
      </div>

      <div className="help-banner" style={{ marginTop: 0, marginBottom: 22 }}>
        <Lock size={18} style={{ flexShrink: 0, marginTop: 2, color: "var(--cyan)" }} />
        <div>
          <b>Private & sealed on the server until delivery day</b>
          <p>
            Letters stay private to your MindBloom space and cannot be opened before their scheduled delivery date. Delivery happens right here inside the app when the date arrives (no external emails are sent).
          </p>
        </div>
      </div>

      {banner && (
        <div className="help-banner" style={{ marginTop: 0, marginBottom: 20 }}>
          <Sparkles size={18} />
          <div><b>{banner}</b></div>
        </div>
      )}

      {/* Delivered Letters */}
      <div className="section-heading" style={{ marginTop: 12 }}>
        <div>
          <div className="eyebrow">READY TO READ</div>
          <h2>Delivered Letters</h2>
        </div>
        <span className="tag cyan">{delivered.length} available</span>
      </div>

      {delivered.length === 0 ? (
        <div className="panel empty-state">
          <MailOpen size={28} style={{ margin: "0 auto 10px", color: "var(--cyan)" }} />
          <b>No delivered letters waiting right now</b>
          <p>When a scheduled letter reaches its delivery date, it will bloom here for you to unseal.</p>
        </div>
      ) : (
        <div className="letters-grid">
          {delivered.map(letter => (
            <article key={letter.id} className="letter-card delivered">
              <div className="tag-row">
                <span className="tag cyan"><MailOpen size={11} /> Delivered</span>
                <span className="tag alt">{letter.category}</span>
                {letter.mood && <span className="tag alt">{MOOD_EMOJI[letter.mood]} {letter.mood}</span>}
              </div>
              <h3 style={{ fontFamily: "var(--serif)", fontSize: 22, fontWeight: 500 }}>{letter.title}</h3>
              <p className="tiny-note">
                Written {formatDate(letter.createdAt)} · Delivered {formatDate(letter.deliveryDate)}
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: "auto", paddingTop: 8 }}>
                <button className="primary-button small" disabled={openingLoading} onClick={() => void openDeliveredLetter(letter)}>
                  <MailOpen size={15} /> Open letter
                </button>
                <button className="outline-button" style={{ height: 39 }} onClick={() => void changeStatus(letter, "archived")}>
                  <Archive size={14} /> Archive
                </button>
                <button className="outline-button danger" style={{ height: 39 }} onClick={() => void deleteLetter(letter)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Upcoming Sealed Letters */}
      <div className="section-heading">
        <div>
          <div className="eyebrow">TIME CAPSULE</div>
          <h2>Upcoming Sealed Letters</h2>
        </div>
        <span className="tag">{upcoming.length} sealed</span>
      </div>

      {upcoming.length === 0 ? (
        <div className="panel empty-state">
          <Mail size={28} style={{ margin: "0 auto 10px", color: "var(--lavender)" }} />
          <b>Your time capsule is waiting</b>
          <p>Write a kind note to yourself for next week, next month, or next year.</p>
          <button className="primary-button small" onClick={openNewComposer}>Write a letter</button>
        </div>
      ) : (
        <div className="letters-grid">
          {upcoming.map(letter => {
            const left = daysUntil(letter.deliveryDate);
            return (
              <article key={letter.id} className="letter-card">
                <div className="tag-row">
                  <span className="tag"><Lock size={11} /> Sealed · {left} {left === 1 ? "day" : "days"} left</span>
                  <span className="tag alt">{letter.category}</span>
                  {letter.mood && <span className="tag alt">{MOOD_EMOJI[letter.mood]} {letter.mood}</span>}
                </div>
                <h3 style={{ fontFamily: "var(--serif)", fontSize: 20, fontWeight: 500 }}>{letter.title}</h3>
                <p className="muted" style={{ fontSize: 13 }}>
                  Written {formatDate(letter.createdAt)} · Opens on <b>{formatDate(letter.deliveryDate)}</b>
                </p>
                <div style={{ padding: "12px 14px", borderRadius: 12, background: "rgba(255,255,255,0.035)", border: "1px dashed var(--line)", fontSize: 12.5, color: "var(--muted)" }}>
                  <CalendarClock size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
                  Content is sealed on the server until {formatDate(letter.deliveryDate)}.
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
                  <button className="outline-button" style={{ height: 37 }} onClick={() => openEditScheduled(letter)}>
                    <Edit3 size={14} /> Reschedule / Edit
                  </button>
                  <button className="outline-button danger" style={{ height: 37 }} onClick={() => void deleteLetter(letter)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Archived Letters */}
      {archived.length > 0 && (
        <>
          <div className="section-heading">
            <div>
              <div className="eyebrow">KEEPSAKES</div>
              <h2>Archived Letters</h2>
            </div>
            <span className="tag alt">{archived.length}</span>
          </div>
          <div className="letters-grid">
            {archived.map(letter => (
              <article key={letter.id} className="letter-card">
                <div className="tag-row">
                  <span className="tag alt"><Archive size={11} /> Archived</span>
                  <span className="tag alt">{letter.category}</span>
                </div>
                <h3 style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 500 }}>{letter.title}</h3>
                <p className="tiny-note">Written {formatDate(letter.createdAt)} · Delivered {formatDate(letter.deliveryDate)}</p>
                <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
                  <button className="outline-button" style={{ height: 37 }} onClick={() => void openDeliveredLetter(letter)}>
                    <MailOpen size={14} /> Read
                  </button>
                  <button className="outline-button" style={{ height: 37 }} onClick={() => void changeStatus(letter, "delivered")}>
                    <RotateCcw size={14} /> Restore
                  </button>
                  <button className="outline-button danger" style={{ height: 37 }} onClick={() => void deleteLetter(letter)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Compose / Edit Modal */}
      <AnimatePresence>
        {composeOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setComposeOpen(false)}
          >
            <motion.div
              className="modal-panel"
              style={{ maxWidth: 720 }}
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.24 }}
              onClick={e => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Write a letter to future self"
            >
              <div className="modal-head">
                <div>
                  <div className="eyebrow">{form.id ? "UPDATE SEALED LETTER" : "TIME CAPSULE"}</div>
                  <h2>{form.id ? "Edit your scheduled letter" : "Write to your future self"}</h2>
                </div>
                <button className="modal-close" onClick={() => setComposeOpen(false)} aria-label="Close composer">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={e => void saveLetter(e)} style={{ display: "grid", gap: 16 }}>
                <label className="field">
                  <span>Letter title</span>
                  <input
                    required
                    minLength={2}
                    maxLength={160}
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., Dear Future Me on a quiet Sunday"
                  />
                </label>

                <div>
                  <div className="tiny-note" style={{ marginBottom: 8 }}>Optional prompts — click any to add, or write freely:</div>
                  <div className="chip-row">
                    {LETTER_PROMPTS.map(prompt => (
                      <button type="button" key={prompt} className="chip small" onClick={() => insertPrompt(prompt)}>
                        + {prompt}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="field">
                  <span>Your letter {form.id && <small>(leave blank to keep existing sealed text)</small>}</span>
                  <textarea
                    required={!form.id}
                    maxLength={20000}
                    className="serif-prose"
                    style={{ minHeight: 190, fontSize: 16, lineHeight: 1.75 }}
                    value={form.content}
                    onChange={e => setForm({ ...form, content: e.target.value })}
                    placeholder="Write whatever feels honest today..."
                  />
                </label>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <label className="field">
                    <span>Category</span>
                    <select
                      value={form.category}
                      onChange={e => setForm({ ...form, category: e.target.value as LetterCategory })}
                    >
                      {LETTER_CATEGORIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span>Delivery date</span>
                    <input
                      type="date"
                      required
                      min={minFutureDate()}
                      value={form.deliveryDate}
                      onChange={e => setForm({ ...form, deliveryDate: e.target.value })}
                    />
                  </label>
                </div>

                <div>
                  <div className="tiny-note" style={{ marginBottom: 8 }}>Quick schedule presets:</div>
                  <div className="chip-row">
                    {DELIVERY_PRESETS.map(p => {
                      const d = computePresetDate(p.days);
                      return (
                        <button
                          type="button"
                          key={p.id}
                          className={`chip small ${form.deliveryDate === d ? "active" : ""}`}
                          onClick={() => setForm({ ...form, deliveryDate: d })}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="tiny-note" style={{ marginBottom: 8 }}>Optional mood right now:</div>
                  <div className="chip-row">
                    {MOODS.map(m => (
                      <button
                        type="button"
                        key={m}
                        className={`chip small ${form.mood === m ? "active" : ""}`}
                        onClick={() => setForm({ ...form, mood: form.mood === m ? null : m })}
                      >
                        {MOOD_EMOJI[m]} {m}
                      </button>
                    ))}
                  </div>
                </div>

                {error && <p className="form-error" role="alert">{error}</p>}

                <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                  <button type="button" className="outline-button" onClick={() => setComposeOpen(false)}>Cancel</button>
                  <button
                    type="submit"
                    className="primary-button small"
                    disabled={saving || form.title.trim().length < 2 || (!form.id && form.content.trim().length < 2)}
                  >
                    {saving ? "Sealing…" : form.id ? "Save changes" : "Seal & schedule letter"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Letter Opening Experience Modal */}
      <AnimatePresence>
        {openingLetter && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpeningLetter(null)}
          >
            <motion.article
              className="modal-panel"
              style={{ maxWidth: 680 }}
              initial={{ opacity: 0, y: 28, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={e => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={openingLetter.title}
            >
              <div className="modal-head">
                <div>
                  <div className="tag-row" style={{ marginBottom: 10 }}>
                    <span className="tag cyan"><MailOpen size={11} /> Message from the past</span>
                    <span className="tag alt">{openingLetter.category}</span>
                    {openingLetter.mood && <span className="tag alt">{MOOD_EMOJI[openingLetter.mood]} Felt {openingLetter.mood.toLowerCase()}</span>}
                  </div>
                  <h2 style={{ fontFamily: "var(--serif)", fontSize: 28, fontWeight: 500 }}>{openingLetter.title}</h2>
                  <p className="tiny-note" style={{ marginTop: 6 }}>
                    Written on {formatDate(openingLetter.createdAt)} · Delivered on {formatDate(openingLetter.deliveryDate)}
                  </p>
                </div>
                <button className="modal-close" onClick={() => setOpeningLetter(null)} aria-label="Close letter">
                  <X size={16} />
                </button>
              </div>

              <div
                className="serif-prose"
                style={{
                  padding: "24px 22px",
                  borderRadius: 18,
                  background: "rgba(255, 255, 255, 0.045)",
                  border: "1px solid rgba(167, 139, 250, 0.24)",
                  fontSize: 17,
                  lineHeight: 1.85,
                  whiteSpace: "pre-wrap",
                  color: "var(--ink)"
                }}
              >
                {openingLetter.content}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
                <div style={{ display: "flex", gap: 10 }}>
                  {openingLetter.status !== "archived" ? (
                    <button className="outline-button" onClick={() => void changeStatus(openingLetter, "archived")}>
                      <Archive size={14} /> Archive keepsake
                    </button>
                  ) : (
                    <button className="outline-button" onClick={() => void changeStatus(openingLetter, "delivered")}>
                      <RotateCcw size={14} /> Restore to Delivered
                    </button>
                  )}
                  <button className="outline-button danger" onClick={() => void deleteLetter(openingLetter)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
                <button className="primary-button small" onClick={() => setOpeningLetter(null)}>Done reading</button>
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
