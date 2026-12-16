import type { Threat } from './overview';

/** The mood of the app, shown as the ambient colour and the state word. It comes only from real data. */
export type Mood = 'calm' | 'attention' | 'alert' | 'contained' | 'neutral';

/**
 * LOW is calm, MODERATE and ELEVATED are attention, HIGH is alert. A locked vault is "contained" and wins over the
 * threat level (nothing else can be judged while it is locked). No data yet (or an empty library) is neutral.
 */
export function moodOf(threat: Threat | undefined, opts: { locked?: boolean; empty?: boolean } = {}): Mood {
  if (opts.locked) return 'contained';
  if (!threat || opts.empty) return 'neutral';
  switch (threat.level) {
    case 'LOW':
      return 'calm';
    case 'MODERATE':
    case 'ELEVATED':
      return 'attention';
    case 'HIGH':
      return 'alert';
  }
}

/** The one-word headline for each mood. Short, encouraging, and never a verdict on the person. */
export const MOOD_WORD: Record<Mood, string> = {
  calm: 'Sharp.',
  attention: 'Drifting.',
  alert: 'Rusty.',
  contained: 'Locked.',
  neutral: 'Ready.',
};

/** Sets the mood on <html> so the tokens in tokens.css pick it up. */
export function applyMood(mood: Mood, root: HTMLElement = document.documentElement): void {
  root.dataset.state = mood;
}

export type Effects = 'on' | 'off';
export const EFFECTS_KEY = 'ck.effects';

/** "off" turns the glow, art and glass blur off everywhere. Stored on this computer only (it is a display choice). */
export function applyEffects(root: HTMLElement = document.documentElement): void {
  let v: string | null = null;
  try {
    v = localStorage.getItem(EFFECTS_KEY);
  } catch {
    v = null;
  }
  if (v === 'off') root.dataset.effects = 'off';
  else delete root.dataset.effects;
}

/** True when the "Reduce effects" choice is on (read from this computer's storage). */
export function effectsOff(): boolean {
  try {
    return localStorage.getItem(EFFECTS_KEY) === 'off';
  } catch {
    return false;
  }
}

/** Saves the choice on this computer and applies it at once. */
export function setEffectsOff(off: boolean, root: HTMLElement = document.documentElement): void {
  try {
    if (off) localStorage.setItem(EFFECTS_KEY, 'off');
    else localStorage.removeItem(EFFECTS_KEY);
  } catch {
    /* storage unavailable: the choice lasts until the window closes */
  }
  if (off) root.dataset.effects = 'off';
  else delete root.dataset.effects;
}
