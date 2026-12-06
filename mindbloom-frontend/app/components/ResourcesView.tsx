"use client";

import { useCallback, useEffect, useState } from "react";
import { MOOD_COLOR, MOOD_EMOJI, MOOD_THEME, type Mood, type Resource } from "../../lib/types";
import BreathingGuide from "./BreathingGuide";

type Card = Pick<Resource, "id" | "icon" | "title" | "summary" | "tag" | "category">;

type Props = {
  mood: Mood | null;
  initialId: string | null;
  onInitialConsumed: () => void;
  onUsePrompt: (text: string) => void;
  onChangeMood: () => void;
  onBreathingComplete?: () => void;
};

// Resources tab. It only shows the few resources chosen for the mood picked on the Home page.
export default function ResourcesView({ mood, initialId, onInitialConsumed, onUsePrompt, onChangeMood, onBreathingComplete }: Props) {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Resource | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const loadList = useCallback(async () => {
    if (!mood) { setCards([]); return; }
    setLoading(true);
    setListError("");
    try {
      const response = await fetch(`/api/resources?mood=${encodeURIComponent(mood)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Request failed");
      setCards(data.resources);
    } catch {
      setListError("Could not load your resources. Check that the server is running, then try again.");
    } finally {
      setLoading(false);
    }
  }, [mood]);

  useEffect(() => { void loadList(); }, [loadList]);

  useEffect(() => {
    if (initialId) {
      setOpenId(initialId);
      onInitialConsumed();
    }
  }, [initialId, onInitialConsumed]);

  useEffect(() => {
    if (!openId) { setDetail(null); return; }
    let cancelled = false;
    setDetail(null);
    setDetailError("");
    setDetailLoading(true);
    fetch(`/api/resources/${encodeURIComponent(openId)}`)
      .then(async response => {
        const data = await response.json().catch(() => null);
        if (!response.ok) throw new Error(data?.error || "Request failed");
        if (!cancelled) setDetail(data.resource);
      })
      .catch(error => { if (!cancelled) setDetailError(error instanceof Error ? error.message : "Could not open this resource."); })
      .finally(() => { if (!cancelled) setDetailLoading(false); });
    return () => { cancelled = true; };
  }, [openId]);

  if (openId) {
    const prompts = detail ? (mood && detail.moodPrompts?.[mood]) || detail.prompts : undefined;
    return (
      <section className="page-section">
        <button className="text-button back-button" onClick={() => setOpenId(null)}>← {mood ? "Your resources" : "Back"}</button>
        {detailLoading && <p className="muted">Opening…</p>}
        {detailError && <div className="panel inline-error"><b>Could not open this resource.</b><p>{detailError}</p><button className="outline-button" onClick={() => { const id = openId; setOpenId(null); setTimeout(() => setOpenId(id), 0); }}>Try again</button></div>}
        {detail && <article className="panel resource-detail tab-view">
          <div className="resource-detail-head">
            <div className="resource-icon">{detail.icon}</div>
            <div><div className="tag-row"><span className="tag">{detail.tag}</span><span className="tag alt">{detail.category}</span></div><h1>{detail.title}</h1></div>
          </div>
          <p className="resource-intro">{detail.intro}</p>

          {detail.breathing && <BreathingGuide {...detail.breathing} onComplete={onBreathingComplete} />}

          {detail.contacts && <ul className="contact-list">{detail.contacts.map(contact => <li key={contact.name}><span>{contact.name}</span><b>{contact.detail}</b></li>)}</ul>}

          {detail.steps && <ol className="step-list">{detail.steps.map(step => <li key={step.title}><b>{step.title}</b><p>{step.text}</p></li>)}</ol>}

          {prompts && <ul className="prompt-list">{prompts.map(prompt => <li key={prompt}><span>{prompt}</span><button className="outline-button" onClick={() => onUsePrompt(prompt)}>Write about this</button></li>)}</ul>}

          {detail.sections && detail.sections.map(section => <div className="detail-section" key={section.heading}><h3>{section.heading}</h3><p>{section.body}</p></div>)}

          {detail.tips && <div className="tips-box"><b>Good to know</b><ul>{detail.tips.map(tip => <li key={tip}>{tip}</li>)}</ul></div>}
          {detail.safetyNote && <p className="tiny-note" style={{ marginTop: 16 }}>{detail.safetyNote}</p>}
        </article>}
      </section>
    );
  }

  if (!mood) {
    return (
      <section className="page-section">
        <div className="eyebrow">SMALL STEPS, HELPFUL TOOLS</div>
        <h1>Resources for right now</h1>
        <p className="subheading">Instead of a long list, MindBloom picks only the few tools that fit how you feel.</p>
        <div className="panel locked-state">
          <div className="lock-ring">🌿</div>
          <h2>Start with a check-in</h2>
          <p>Tell MindBloom how you are feeling on the Home page and the right resources will appear here.</p>
          <button className="primary-button" onClick={onChangeMood}>Choose how I feel <span>→</span></button>
        </div>
      </section>
    );
  }

  const theme = MOOD_THEME[mood];
  const [lead, ...rest] = cards;

  return (
    <section className="page-section">
      <div className="eyebrow">YOUR TOOLKIT · {mood.toUpperCase()}</div>
      <h1>Resources for feeling {mood.toLowerCase()}</h1>
      <p className="subheading">{theme.resourcesLead} Only what is useful for this mood. Change your mood and this list changes completely.</p>

      <div className="panel mood-banner">
        <div className="mood-orb" style={{ background: MOOD_COLOR[mood] }}>{MOOD_EMOJI[mood]}</div>
        <div className="mood-banner-copy"><b>Chosen for <em>{mood.toLowerCase()}</em></b><p>{cards.length || "A few"} resources · {theme.tagline}</p></div>
        <button className="outline-button" onClick={onChangeMood}>Change mood</button>
      </div>

      {loading && <p className="muted">Loading your resources…</p>}
      {listError && <div className="panel inline-error"><b>Resources are unavailable.</b><p>{listError}</p><button className="outline-button" onClick={() => void loadList()}>Try again</button></div>}

      {lead && <button className="panel resource-featured" onClick={() => setOpenId(lead.id)}>
        <div className="resource-icon">{lead.icon}</div>
        <div>
          <div className="tag-row"><span className="tag">Start here</span><span className="tag alt">{lead.tag}</span></div>
          <h2>{lead.title}</h2>
          <p>{lead.summary}</p>
        </div>
        <span className="open-link">Begin</span>
      </button>}

      {rest.length > 0 && <div className={`resources-grid stagger ${rest.length === 4 ? "four" : ""}`}>
        {rest.map((card, index) => (
          <button className="panel resource-card clickable" key={card.id} style={{ ["--i" as string]: index }} onClick={() => setOpenId(card.id)}>
            <div className="resource-icon">{card.icon}</div>
            <div className="tag-row"><span className="tag alt">{card.tag}</span><span className="tag alt">{card.category}</span></div>
            <h3>{card.title}</h3>
            <p>{card.summary}</p>
            <span className="open-link">Open</span>
          </button>
        ))}
      </div>}

      <div className="help-banner"><span>💚</span><div><b>Need more support?</b><p>Consider reaching out to someone you trust or a qualified mental health professional. If you are in immediate danger, contact local emergency services. <button className="link-button" onClick={() => setOpenId("get-help")}>See who you can contact</button></p></div></div>
    </section>
  );
}
