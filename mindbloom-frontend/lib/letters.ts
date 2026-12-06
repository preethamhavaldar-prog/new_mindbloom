import type { FutureLetter, FutureLetterClient } from "./types";

export const LETTER_PROMPTS: string[] = [
  "What am I feeling right now?",
  "What am I struggling with?",
  "What am I grateful for?",
  "What do I hope changes?",
  "What advice would I give my future self?",
  "What should I never forget?"
];

export type DeliveryPreset = {
  id: string;
  label: string;
  days: number;
};

export const DELIVERY_PRESETS: DeliveryPreset[] = [
  { id: "1w", label: "1 week", days: 7 },
  { id: "1m", label: "1 month", days: 30 },
  { id: "3m", label: "3 months", days: 90 },
  { id: "6m", label: "6 months", days: 180 },
  { id: "1y", label: "1 year", days: 365 }
];

export function computePresetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Checks whether a scheduled letter is eligible for delivery at `nowMs`.
 * Delivery date is stored as ISO timestamp or YYYY-MM-DD (interpreted as start of that UTC/local day?
 * We store full ISO date-time or end-of-start-day? Actually storing YYYY-MM-DDT00:00:00.000Z or local start-of-day:
 * if user picks YYYY-MM-DD, let's treat `YYYY-MM-DD` as midnight UTC or local start of that date so on that calendar day it unlocks!).
 */
export function isDeliveryEligible(letter: FutureLetter, nowMs = Date.now()): boolean {
  const targetMs = Date.parse(letter.deliveryDate);
  if (Number.isNaN(targetMs)) return false;
  return targetMs <= nowMs;
}

/**
 * Server-side delivery sweep: transitions eligible scheduled letters to `delivered`
 * and stamps `deliveredAt`. Returns `{ letters, changed }`.
 */
export function resolveDeliveries(letters: FutureLetter[], now = new Date()): { letters: FutureLetter[]; changed: boolean } {
  const nowMs = now.getTime();
  const nowIso = now.toISOString();
  let changed = false;
  const next = letters.map(letter => {
    if (letter.status === "scheduled" && isDeliveryEligible(letter, nowMs)) {
      changed = true;
      return {
        ...letter,
        status: "delivered" as const,
        deliveredAt: letter.deliveredAt || nowIso,
        updatedAt: nowIso
      };
    }
    return letter;
  });
  return { letters: next, changed };
}

/**
 * Server-side privacy sanitizer: never expose sealed letter content before its delivery date.
 */
export function toClientLetter(letter: FutureLetter, nowMs = Date.now()): FutureLetterClient {
  const locked = letter.status === "scheduled" && !isDeliveryEligible(letter, nowMs);
  if (locked) {
    return {
      id: letter.id,
      title: letter.title,
      content: null,
      mood: letter.mood,
      category: letter.category,
      createdAt: letter.createdAt,
      deliveryDate: letter.deliveryDate,
      status: letter.status,
      deliveredAt: letter.deliveredAt,
      updatedAt: letter.updatedAt,
      locked: true
    };
  }
  return {
    ...letter,
    locked: false
  };
}
