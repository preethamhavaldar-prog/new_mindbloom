import type { LittleWin, WinCategory } from "./types";

export type WinMilestone = {
  count: number;
  id: string;
  title: string;
  subtitle: string;
  icon: string;
};

export const WIN_MILESTONES: WinMilestone[] = [
  { count: 1, id: "first-win", title: "First Little Win", subtitle: "Every meaningful journey starts with one step.", icon: "🌱" },
  { count: 5, id: "five-wins", title: "5 Moments of Progress", subtitle: "Five quiet reminders that small steps add up.", icon: "✨" },
  { count: 10, id: "ten-wins", title: "10 Little Wins", subtitle: "Ten moments where you showed up for yourself.", icon: "🌸" },
  { count: 25, id: "twenty-five-wins", title: "25 Little Wins", subtitle: "A gentle garden of steady care and courage.", icon: "🦋" },
  { count: 50, id: "fifty-wins", title: "50 Little Wins", subtitle: "Fifty quiet victories worth celebrating.", icon: "🌟" }
];

export const ENCOURAGEMENT_MESSAGES: string[] = [
  "Small progress is still progress. You do not have to climb the whole mountain today.",
  "Notice the quiet things you did anyway — even on a heavy morning.",
  "Showing up gently counts more than doing everything perfectly.",
  "Every small act of care teaches your mind that you are worth looking after.",
  "Rest, water, a short walk, or sending one message — they all belong here."
];

export const WIN_SUGGESTIONS: { title: string; category: WinCategory }[] = [
  { title: "I went for a walk today", category: "Health" },
  { title: "I completed an assignment", category: "Studies / Work" },
  { title: "I finally talked about something bothering me", category: "Courage" },
  { title: "I took some time for myself", category: "Self-care" },
  { title: "I tried something new", category: "Personal Growth" },
  { title: "I got out of bed despite having a difficult morning", category: "Courage" }
];

export function dailyEncouragement(): string {
  const day = Math.floor(Date.now() / 86_400_000);
  return ENCOURAGEMENT_MESSAGES[day % ENCOURAGEMENT_MESSAGES.length];
}

export function unlockedMilestones(totalWins: number): WinMilestone[] {
  return WIN_MILESTONES.filter(m => totalWins >= m.count);
}

export function nextMilestone(totalWins: number): WinMilestone | null {
  return WIN_MILESTONES.find(m => totalWins < m.count) ?? null;
}

export function weeklyWinsSummary(wins: LittleWin[]): { date: string; label: string; count: number }[] {
  const days: { date: string; label: string; count: number }[] = [];
  const now = new Date();
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const isoDate = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString(undefined, { weekday: "short" });
    const count = wins.filter(w => w.date === isoDate).length;
    days.push({ date: isoDate, label, count });
  }
  return days;
}
