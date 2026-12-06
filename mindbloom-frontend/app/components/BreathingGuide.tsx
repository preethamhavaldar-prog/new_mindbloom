"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  inhale: number;
  exhale: number;
  rounds: number;
  onComplete?: () => void;
};

// Interactive guide: the circle grows while you breathe in and shrinks while you breathe out.
export default function BreathingGuide({ inhale, exhale, rounds, onComplete }: Props) {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const completedRef = useRef(false);
  const cycle = inhale + exhale;
  const total = cycle * rounds;
  const finished = elapsed >= total;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setElapsed(value => value + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (running && elapsed >= total) {
      setRunning(false);
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete?.();
      }
    }
  }, [running, elapsed, total, onComplete]);

  const position = elapsed % cycle;
  const breathingIn = position < inhale;
  const secondsLeft = breathingIn ? inhale - position : cycle - position;
  const round = Math.min(rounds, Math.floor(elapsed / cycle) + 1);

  let label = "Ready when you are";
  let scale = 0.72;
  let duration = 0.4;
  if (running && !finished) {
    label = breathingIn ? "Breathe in" : "Breathe out";
    scale = breathingIn ? 1 : 0.6;
    duration = breathingIn ? inhale : exhale;
  } else if (finished && elapsed > 0) {
    label = "Well done";
  }

  function start() {
    completedRef.current = false;
    setElapsed(0);
    setRunning(true);
  }

  return (
    <div className="breathing-guide">
      <div className="breath-stage" aria-live="polite">
        <div className="breath-circle" style={{ transform: `scale(${scale})`, transitionDuration: `${duration}s` }} />
        <div className="breath-label">
          <b>{label}</b>
          {running && !finished && <span>{secondsLeft}</span>}
        </div>
      </div>
      <div className="breath-controls">
        {!running && <button className="primary-button small" onClick={start}>{elapsed > 0 ? "Start again" : "Start breathing"}</button>}
        {running && <button className="outline-button" onClick={() => setRunning(false)}>Stop</button>}
        <span className="tiny-note">{running ? `Round ${round} of ${rounds}` : `${rounds} slow breaths · about ${Math.round((total / 60) * 10) / 10} min`}</span>
      </div>
    </div>
  );
}
