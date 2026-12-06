"use client";

import { useState } from "react";
import { Award, Check, Lock, Sparkles, Sprout, Wind } from "lucide-react";
import { api } from "../../lib/api-client";
import { formatDateTime } from "../../lib/format";
import {
  GARDEN_CATALOG,
  GARDEN_THEMES,
  GROWTH_STAGES,
  POINTS_PER_PLANT,
  nextLevelThreshold
} from "../../lib/garden";
import type { GardenItemCategory, GardenState, GardenThemeId } from "../../lib/types";
import GardenScene from "./GardenScene";

type Props = {
  clientId: string;
  displayName: string;
  garden: GardenState;
  setGarden: (g: GardenState) => void;
  journalCount: number;
  moodCount: number;
  winsCount: number;
  onNavigate: (tab: string) => void;
};

const CUSTOM_TABS: { id: "theme" | GardenItemCategory; label: string }[] = [
  { id: "theme", label: "Themes" },
  { id: "flower", label: "Flowers" },
  { id: "tree", label: "Trees" },
  { id: "plant", label: "Small Plants" },
  { id: "stone", label: "Stones" },
  { id: "butterfly", label: "Butterflies" },
  { id: "decor", label: "Decor" }
];

export default function GardenView({
  clientId,
  displayName,
  garden,
  setGarden,
  journalCount,
  moodCount,
  winsCount,
  onNavigate
}: Props) {
  const [activeCat, setActiveCat] = useState<"theme" | GardenItemCategory>("theme");
  const [selectedPlantId, setSelectedPlantId] = useState<string | null>(garden.plants[0]?.id ?? null);
  const [renameText, setRenameText] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const selectedPlant = garden.plants.find(p => p.id === selectedPlantId) ?? garden.plants[0] ?? null;
  const plantsGrown = garden.plants.filter(p => p.stage >= 6).length;
  const nextThreshold = nextLevelThreshold(garden.gardenLevel);
  const levelPct = Math.min(100, Math.round((garden.gardenPoints / nextThreshold) * 100));

  const recentlyUnlocked = GARDEN_CATALOG.filter(item => garden.unlockedItems.includes(item.id)).slice(-4).reverse();

  async function selectTheme(themeId: GardenThemeId) {
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    const res = await api<{ garden: GardenState }>(clientId, "/api/garden", {
      method: "PATCH",
      body: { selectedTheme: themeId }
    });
    setBusy(false);
    if (res.ok && res.data?.garden) {
      setGarden(res.data.garden);
      setStatusMsg(`Switched to ${GARDEN_THEMES[themeId].name}`);
    } else {
      setErrorMsg(res.error || "Could not update garden theme.");
    }
  }

  async function applyCustomization(category: GardenItemCategory, itemId: string) {
    const keyMap: Partial<Record<GardenItemCategory, keyof GardenState["customization"]>> = {
      flower: "flowerId",
      tree: "treeId",
      plant: "plantId",
      stone: "stoneId",
      butterfly: "butterflyId",
      decor: "decorId"
    };
    const key = keyMap[category];
    if (!key) return;
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    const res = await api<{ garden: GardenState }>(clientId, "/api/garden", {
      method: "PATCH",
      body: { customization: { [key]: itemId } }
    });
    setBusy(false);
    if (res.ok && res.data?.garden) {
      setGarden(res.data.garden);
      const item = GARDEN_CATALOG.find(i => i.id === itemId);
      setStatusMsg(item ? `Updated to ${item.name}` : "Garden updated");
    } else {
      setErrorMsg(res.error || "Could not apply customization.");
    }
  }

  async function renameSelectedPlant() {
    if (!selectedPlant || !renameText.trim()) return;
    setBusy(true);
    setErrorMsg("");
    const res = await api<{ garden: GardenState }>(clientId, "/api/garden", {
      method: "PATCH",
      body: { renamePlant: { id: selectedPlant.id, name: renameText.trim() } }
    });
    setBusy(false);
    if (res.ok && res.data?.garden) {
      setGarden(res.data.garden);
      setRenameText("");
      setStatusMsg("Plant renamed");
    } else {
      setErrorMsg(res.error || "Could not rename plant.");
    }
  }

  async function nurtureBreath() {
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    const res = await api<{ garden: GardenState; awarded: number; capped: boolean }>(clientId, "/api/garden", {
      method: "POST",
      body: { type: "breathing", label: "Completed a calm breathing pause in the garden" }
    });
    setBusy(false);
    if (res.ok && res.data?.garden) {
      setGarden(res.data.garden);
      setStatusMsg(
        res.data.capped
          ? "Your garden is already well tended for breathing pauses today. Rest gently."
          : `Your garden absorbed +${res.data.awarded} serenity points.`
      );
    } else {
      setErrorMsg(res.error || "Could not nurture garden right now.");
    }
  }

  const activeItems = GARDEN_CATALOG.filter(item => item.category === activeCat);
  const currentSelectedForCat = (cat: GardenItemCategory): string => {
    switch (cat) {
      case "flower": return garden.customization.flowerId;
      case "tree": return garden.customization.treeId;
      case "plant": return garden.customization.plantId;
      case "stone": return garden.customization.stoneId;
      case "butterfly": return garden.customization.butterflyId;
      case "decor": return garden.customization.decorId;
      default: return `theme-${garden.selectedTheme}`;
    }
  };

  return (
    <section className="page-section">
      <div className="eyebrow">MY MIND GARDEN</div>
      <h1>{displayName ? `${displayName}’s peaceful sanctuary` : "Your living Mind Garden"}</h1>
      <p className="subheading">
        Every mindful check-in, journal reflection, Little Win, and breathing pause gently nourishes your garden. Nothing ever wilts if you take a break.
      </p>

      {/* Stats Strip */}
      <div className="garden-hero-stats">
        <div className="stat-tile">
          <strong>{plantsGrown}</strong>
          <span>Blooming plants grown</span>
        </div>
        <div className="stat-tile">
          <strong>{journalCount}</strong>
          <span>Journal entries</span>
        </div>
        <div className="stat-tile">
          <strong>{moodCount}</strong>
          <span>Mood check-ins</span>
        </div>
        <div className="stat-tile">
          <strong>{winsCount}</strong>
          <span>Little Wins</span>
        </div>
        <div className="stat-tile">
          <strong>Level {garden.gardenLevel}</strong>
          <span>{garden.gardenPoints} / {nextThreshold} pts</span>
          <div className="progress-track" style={{ marginTop: 6 }}>
            <div className="progress-fill" style={{ width: `${levelPct}%` }} />
          </div>
        </div>
      </div>

      {/* Centerpiece Interactive Garden */}
      <div className="garden-stage-shell">
        <GardenScene
          garden={garden}
          selectedPlantId={selectedPlant?.id ?? null}
          onSelectPlant={id => setSelectedPlantId(id)}
        />
      </div>

      {(statusMsg || errorMsg) && (
        <div className={`help-banner ${errorMsg ? "load-error" : ""}`} style={{ marginTop: 14 }}>
          <Sparkles size={18} />
          <div>
            <b>{errorMsg || statusMsg}</b>
          </div>
        </div>
      )}

      {/* Main Controls + Details */}
      <div className="garden-grid-layout">
        {/* Customization Studio */}
        <div className="panel">
          <div className="widget-head">
            <div>
              <div className="eyebrow">CUSTOMIZE YOUR SANCTUARY</div>
              <h2>Atmosphere & Elements</h2>
            </div>
            <span className="tag cyan">{garden.unlockedItems.length} unlocked</span>
          </div>

          <div className="chip-row" role="tablist" aria-label="Garden customization categories">
            {CUSTOM_TABS.map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeCat === tab.id}
                className={`chip small ${activeCat === tab.id ? "active" : ""}`}
                onClick={() => setActiveCat(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeCat === "theme" ? (
            <div className="catalog-grid">
              {(Object.keys(GARDEN_THEMES) as GardenThemeId[]).map(tid => {
                const theme = GARDEN_THEMES[tid];
                const unlocked = garden.unlockedItems.includes(`theme-${tid}`);
                const active = garden.selectedTheme === tid;
                return (
                  <button
                    key={tid}
                    disabled={!unlocked || busy}
                    className={`catalog-item ${active ? "active" : ""} ${!unlocked ? "locked" : ""}`}
                    onClick={() => void selectTheme(tid)}
                  >
                    <b>
                      <span>{theme.name}</span>
                      {active ? <Check size={15} /> : !unlocked ? <Lock size={14} /> : null}
                    </b>
                    <small>{theme.subtitle}</small>
                    {!unlocked && <span className="tiny-note">Unlocks at Level {theme.unlockLevel}</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="catalog-grid">
              {activeItems.map(item => {
                const unlocked = garden.unlockedItems.includes(item.id);
                const active = currentSelectedForCat(activeCat) === item.id;
                return (
                  <button
                    key={item.id}
                    disabled={!unlocked || busy}
                    className={`catalog-item ${active ? "active" : ""} ${!unlocked ? "locked" : ""}`}
                    onClick={() => void applyCustomization(activeCat, item.id)}
                  >
                    <b>
                      <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
                        <span style={{ width: 9, height: 9, borderRadius: "50%", background: item.accent }} />
                        {item.name}
                      </span>
                      {active ? <Check size={15} /> : !unlocked ? <Lock size={14} /> : null}
                    </b>
                    <small>{item.description}</small>
                    {!unlocked && <span className="tiny-note">Unlocks at Level {item.unlockLevel}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Selected Plant + Nurturing + Recent Unlocks */}
        <div style={{ display: "grid", gap: 18 }}>
          {selectedPlant && (() => {
            const stageMeta = GROWTH_STAGES.find(s => s.stage === selectedPlant.stage) ?? GROWTH_STAGES[0];
            const pct = Math.min(100, Math.round((selectedPlant.points / POINTS_PER_PLANT) * 100));
            return (
              <div className="panel">
                <div className="widget-head">
                  <div className="widget-title-wrap">
                    <div className="widget-icon mint"><Sprout size={18} /></div>
                    <div>
                      <div className="eyebrow">FOCAL PLANT · STAGE {selectedPlant.stage}/6</div>
                      <h2 style={{ margin: 0 }}>{selectedPlant.name}</h2>
                    </div>
                  </div>
                  <span className="tag mint">{stageMeta.name}</span>
                </div>
                <p className="muted" style={{ marginBottom: 12 }}>{stageMeta.description}</p>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }} className="tiny-note">
                  <span>{selectedPlant.points} / {POINTS_PER_PLANT} growth points</span>
                  <span>{selectedPlant.stage === 6 ? "Full bloom" : "Growing gently"}</span>
                </div>

                {/* Plant selector pills if user has multiple plants */}
                {garden.plants.length > 1 && (
                  <div className="chip-row" style={{ marginTop: 14 }}>
                    {garden.plants.map((p, idx) => (
                      <button
                        key={p.id}
                        className={`chip small ${p.id === selectedPlant.id ? "active" : ""}`}
                        onClick={() => setSelectedPlantId(p.id)}
                      >
                        #{idx + 1} {p.name}
                      </button>
                    ))}
                  </div>
                )}

                <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                  <input
                    className="input-glass"
                    style={{ flex: 1, height: 38, padding: "0 12px", fontSize: 13 }}
                    value={renameText}
                    maxLength={40}
                    onChange={e => setRenameText(e.target.value)}
                    placeholder="Rename this plant..."
                    aria-label="Rename plant"
                  />
                  <button className="outline-button" style={{ height: 38 }} disabled={!renameText.trim() || busy} onClick={() => void renameSelectedPlant()}>
                    Rename
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Nurture Actions */}
          <div className="panel">
            <div className="eyebrow">NURTURE YOUR GARDEN</div>
            <h2>Meaningful ways to grow</h2>
            <p className="muted" style={{ margin: "6px 0 14px" }}>
              Daily reflection is rewarded gently without pressure or streaks.
            </p>
            <div style={{ display: "grid", gap: 8 }}>
              <button className="outline-button" onClick={() => void nurtureBreath()} disabled={busy}>
                <Wind size={15} /> Log 1-min breathing pause (+20 pts)
              </button>
              <button className="outline-button" onClick={() => onNavigate("Little Wins")}>
                <Award size={15} /> Record a Little Win (+25 pts)
              </button>
              <button className="outline-button" onClick={() => onNavigate("My journal")}>
                Write a journal note (+25 pts)
              </button>
            </div>
          </div>

          {/* Recently Unlocked & Recent Growth */}
          <div className="panel">
            <div className="eyebrow">RECENTLY UNLOCKED</div>
            <h2>Garden treasures</h2>
            <div className="chip-row" style={{ marginTop: 10 }}>
              {recentlyUnlocked.map(item => (
                <span key={item.id} className="tag alt">{item.name}</span>
              ))}
            </div>
            {garden.activityHistory.length > 0 && (
              <>
                <div className="eyebrow" style={{ marginTop: 18 }}>RECENT CARE</div>
                <ul className="mood-history" style={{ marginTop: 6 }}>
                  {garden.activityHistory.slice(0, 4).map(act => (
                    <li key={act.id}>
                      <span>{act.label}</span>
                      <span className="tiny-note" style={{ color: "var(--mint)" }}>+{act.points}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {garden.lastUpdated && (
              <p className="tiny-note" style={{ marginTop: 10 }}>Last tended {formatDateTime(garden.lastUpdated)}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
