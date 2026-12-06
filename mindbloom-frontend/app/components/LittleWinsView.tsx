"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Calendar, Check, Edit3, Plus, Search, Sparkles, Trash2, X } from "lucide-react";
import { api } from "../../lib/api-client";
import { formatDate } from "../../lib/format";
import { WIN_CATEGORIES, type GardenState, type LittleWin, type WinCategory } from "../../lib/types";
import { WIN_MILESTONES, WIN_SUGGESTIONS, dailyEncouragement, nextMilestone, unlockedMilestones, weeklyWinsSummary } from "../../lib/wins";

type Props = {
  clientId: string;
  wins: LittleWin[];
  setWins: React.Dispatch<React.SetStateAction<LittleWin[]>>;
  setGarden: (g: GardenState) => void;
};

type FormState = {
  id: string | null;
  title: string;
  category: WinCategory;
  description: string;
  date: string;
};

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function LittleWinsView({ clientId, wins, setWins, setGarden }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>({
    id: null,
    title: "",
    category: "Self-care",
    description: "",
    date: todayIso()
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [banner, setBanner] = useState("");

  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [dateFilter, setDateFilter] = useState<"all" | "7d" | "30d" | "custom">("all");
  const [customDate, setCustomDate] = useState("");
  const [query, setQuery] = useState("");

  const sorted = useMemo(
    () => [...wins].sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt)),
    [wins]
  );

  const filtered = useMemo(() => {
    const now = new Date();
    const d7 = new Date(now);
    d7.setDate(now.getDate() - 6);
    const d30 = new Date(now);
    d30.setDate(now.getDate() - 29);
    const iso7 = d7.toISOString().slice(0, 10);
    const iso30 = d30.toISOString().slice(0, 10);
    const q = query.trim().toLowerCase();

    return sorted.filter(win => {
      if (filterCategory !== "All" && win.category !== filterCategory) return false;
      if (dateFilter === "7d" && win.date < iso7) return false;
      if (dateFilter === "30d" && win.date < iso30) return false;
      if (dateFilter === "custom" && customDate && win.date !== customDate) return false;
      if (q && !`${win.title} ${win.description} ${win.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [sorted, filterCategory, dateFilter, customDate, query]);

  const weekly = useMemo(() => weeklyWinsSummary(wins), [wins]);
  const maxWeekly = Math.max(1, ...weekly.map(d => d.count));
  const unlocked = useMemo(() => unlockedMilestones(wins.length), [wins.length]);
  const next = useMemo(() => nextMilestone(wins.length), [wins.length]);
  const encouragement = useMemo(() => dailyEncouragement(), []);

  function openNewModal(preset?: { title: string; category: WinCategory }) {
    setError("");
    setForm({
      id: null,
      title: preset?.title ?? "",
      category: preset?.category ?? "Self-care",
      description: "",
      date: todayIso()
    });
    setModalOpen(true);
  }

  function openEditModal(win: LittleWin) {
    setError("");
    setForm({
      id: win.id,
      title: win.title,
      category: win.category,
      description: win.description,
      date: win.date
    });
    setModalOpen(true);
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || saving) return;
    setSaving(true);
    setError("");

    if (form.id) {
      const res = await api<{ win: LittleWin }>(clientId, `/api/wins/${form.id}`, {
        method: "PUT",
        body: {
          title: form.title.trim(),
          category: form.category,
          description: form.description.trim(),
          date: form.date
        }
      });
      setSaving(false);
      if (res.ok && res.data?.win) {
        const updated = res.data.win;
        setWins(curr => curr.map(w => (w.id === updated.id ? updated : w)));
        setModalOpen(false);
        setBanner("Little Win updated.");
      } else {
        setError(res.error || "Could not update this win.");
      }
      return;
    }

    const res = await api<{
      win: LittleWin;
      garden?: GardenState;
      gardenOutcome?: { awarded: number; capped: boolean };
    }>(clientId, "/api/wins", {
      method: "POST",
      body: {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        date: form.date
      }
    });
    setSaving(false);
    if (res.ok && res.data?.win) {
      setWins(curr => [res.data!.win, ...curr]);
      if (res.data.garden) setGarden(res.data.garden);
      setModalOpen(false);
      const pts = res.data.gardenOutcome?.awarded ?? 0;
      setBanner(
        pts > 0
          ? `Recorded your Little Win! Your Mind Garden grew by +${pts} serenity points.`
          : "Recorded your Little Win! Small steps matter."
      );
    } else {
      setError(res.error || "Could not save your Little Win.");
    }
  }

  async function removeWin(win: LittleWin) {
    if (!window.confirm(`Delete "${win.title}"?`)) return;
    const res = await api(clientId, `/api/wins/${win.id}`, { method: "DELETE" });
    if (res.ok || res.status === 404) {
      setWins(curr => curr.filter(w => w.id !== win.id));
      setBanner("Removed from your timeline.");
    } else {
      setBanner(res.error || "Could not delete this win.");
    }
  }

  return (
    <section className="page-section">
      <div className="welcome-row" style={{ marginBottom: 22 }}>
        <div>
          <div className="eyebrow">LITTLE WINS</div>
          <h1>Small steps. <em>Beautiful progress.</em></h1>
          <p className="subheading">{encouragement}</p>
        </div>
        <button className="primary-button" onClick={() => openNewModal()}>
          <Plus size={18} /> Record a Little Win
        </button>
      </div>

      {/* Summary Stats */}
      <div className="garden-hero-stats" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
        <div className="stat-tile">
          <strong>{wins.length}</strong>
          <span>Total wins recorded</span>
        </div>
        <div className="stat-tile">
          <strong>{weekly.reduce((sum, d) => sum + d.count, 0)}</strong>
          <span>Wins this week</span>
        </div>
        <div className="stat-tile">
          <strong>{unlocked.length} / {WIN_MILESTONES.length}</strong>
          <span>Milestones unlocked</span>
        </div>
        <div className="stat-tile">
          <strong>{next ? `${next.count - wins.length} to go` : "All unlocked"}</strong>
          <span>{next ? `Next: ${next.title}` : "Every badge earned"}</span>
        </div>
      </div>

      {banner && (
        <div className="help-banner" style={{ marginTop: 0, marginBottom: 20 }}>
          <Sparkles size={18} />
          <div><b>{banner}</b></div>
        </div>
      )}

      {/* Quick Inspiration Prompts */}
      <div className="panel" style={{ marginBottom: 20 }}>
        <div className="eyebrow">GENTLE INSPIRATION</div>
        <h2 style={{ marginBottom: 10 }}>Quick ways to recognize today</h2>
        <div className="chip-row">
          {WIN_SUGGESTIONS.map(item => (
            <button key={item.title} className="chip small" onClick={() => openNewModal(item)}>
              <Plus size={13} /> {item.title}
            </button>
          ))}
        </div>
      </div>

      <div className="wins-layout">
        {/* Left: Timeline & Filters */}
        <div className="panel">
          <div className="widget-head">
            <div>
              <div className="eyebrow">CHRONOLOGICAL TIMELINE</div>
              <h2>Your moments of progress</h2>
            </div>
            <span className="tag mint">{filtered.length} shown</span>
          </div>

          <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <div className="search-box" style={{ flex: "1 1 220px" }}>
                <Search size={15} />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search your wins..."
                  aria-label="Search wins"
                />
              </div>
              <div className="chip-row">
                {(["all", "7d", "30d", "custom"] as const).map(mode => (
                  <button
                    key={mode}
                    className={`chip small ${dateFilter === mode ? "active" : ""}`}
                    onClick={() => setDateFilter(mode)}
                  >
                    <Calendar size={13} />
                    {mode === "all" ? "All dates" : mode === "7d" ? "7 days" : mode === "30d" ? "30 days" : "Pick date"}
                  </button>
                ))}
              </div>
            </div>

            {dateFilter === "custom" && (
              <div className="field" style={{ maxWidth: 220 }}>
                <input
                  type="date"
                  value={customDate}
                  max={todayIso()}
                  onChange={e => setCustomDate(e.target.value)}
                  aria-label="Filter by date"
                />
              </div>
            )}

            <div className="chip-row">
              {["All", ...WIN_CATEGORIES].map(cat => (
                <button
                  key={cat}
                  className={`chip small ${filterCategory === cat ? "active" : ""}`}
                  onClick={() => setFilterCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <b>{wins.length === 0 ? "No Little Wins recorded yet" : "No wins match this filter"}</b>
              <p>
                {wins.length === 0
                  ? "Even getting out of bed on a hard day or drinking a glass of water belongs here."
                  : "Try clearing a filter or record a new moment."}
              </p>
              <button className="primary-button small" onClick={() => openNewModal()}>
                <Plus size={15} /> Record your first win
              </button>
            </div>
          ) : (
            <div className="win-timeline">
              {filtered.map(win => (
                <article key={win.id} className="win-card">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="tag-row">
                      <span className="tag">{win.category}</span>
                      <span className="tag alt">{formatDate(win.date)}</span>
                    </div>
                    <h3>{win.title}</h3>
                    {win.description && <p>{win.description}</p>}
                  </div>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button className="modal-close" aria-label={`Edit ${win.title}`} onClick={() => openEditModal(win)}>
                      <Edit3 size={14} />
                    </button>
                    <button className="modal-close" aria-label={`Delete ${win.title}`} onClick={() => void removeWin(win)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Right: Weekly Visualization + Milestones */}
        <div style={{ display: "grid", gap: 18 }}>
          <div className="panel">
            <div className="eyebrow">WEEKLY RHYTHM</div>
            <h2>Last 7 days</h2>
            <p className="tiny-note" style={{ marginTop: 4 }}>Gentle reflection — never a streak to lose.</p>
            <div className="weekly-bars" aria-label="Weekly Little Wins chart">
              {weekly.map(day => {
                const heightPct = day.count === 0 ? 8 : Math.max(22, Math.round((day.count / maxWeekly) * 100));
                return (
                  <div key={day.date} className="weekly-bar-col">
                    <span className="tiny-note">{day.count}</span>
                    <div className="weekly-bar-track">
                      <div
                        className="weekly-bar-fill"
                        style={{
                          height: `${heightPct}%`,
                          opacity: day.count === 0 ? 0.25 : 1
                        }}
                      />
                    </div>
                    <span className="tiny-note">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel">
            <div className="widget-head">
              <div>
                <div className="eyebrow">MILESTONES</div>
                <h2>Gentle badges</h2>
              </div>
              <Award size={20} style={{ color: "var(--mint)" }} />
            </div>
            <div className="milestone-grid">
              {WIN_MILESTONES.map(m => {
                const isUnlocked = wins.length >= m.count;
                return (
                  <div key={m.id} className={`milestone-row ${isUnlocked ? "unlocked" : "locked"}`}>
                    <span style={{ fontSize: 22 }}>{m.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <b style={{ display: "block", fontSize: 13.5 }}>{m.title}</b>
                      <small className="tiny-note">{m.subtitle}</small>
                    </div>
                    {isUnlocked ? (
                      <span className="tag mint"><Check size={12} /> Unlocked</span>
                    ) : (
                      <span className="tiny-note">{m.count} wins</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              className="modal-panel"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              onClick={e => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={form.id ? "Edit Little Win" : "Record a Little Win"}
            >
              <div className="modal-head">
                <div>
                  <div className="eyebrow">{form.id ? "UPDATE PROGRESS" : "CELEBRATE A MOMENT"}</div>
                  <h2>{form.id ? "Edit Little Win" : "Record a Little Win"}</h2>
                </div>
                <button className="modal-close" onClick={() => setModalOpen(false)} aria-label="Close modal">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={e => void submitForm(e)} style={{ display: "grid", gap: 16 }}>
                <label className="field">
                  <span>What did you accomplish?</span>
                  <input
                    required
                    minLength={2}
                    maxLength={160}
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., I went for a short walk today"
                  />
                </label>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <label className="field">
                    <span>Category</span>
                    <select
                      value={form.category}
                      onChange={e => setForm({ ...form, category: e.target.value as WinCategory })}
                    >
                      {WIN_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span>Date</span>
                    <input
                      type="date"
                      required
                      max={todayIso()}
                      value={form.date}
                      onChange={e => setForm({ ...form, date: e.target.value })}
                    />
                  </label>
                </div>

                <label className="field">
                  <span>Optional note <small>(how did it feel?)</small></span>
                  <textarea
                    maxLength={600}
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    placeholder="Add a few words if you want to remember this moment..."
                  />
                </label>

                {error && <p className="form-error" role="alert">{error}</p>}

                <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                  <button type="button" className="outline-button" onClick={() => setModalOpen(false)}>Cancel</button>
                  <button type="submit" className="primary-button small" disabled={saving || form.title.trim().length < 2}>
                    {saving ? "Saving…" : form.id ? "Save changes" : "Save Little Win"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
