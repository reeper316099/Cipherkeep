import { describe, expect, it } from 'vitest';
import { MOOD_WORD, applyEffects, applyMood, moodOf } from '../src/lib/mood';
import type { Threat } from '../src/lib/overview';

const t = (level: Threat['level']): Threat => ({ level, score: 0, daysSinceActivity: 0, streak: 0, overdue: 0, explanation: '' });

describe('mood', () => {
  it('maps the real threat level to the state', () => {
    expect(moodOf(t('LOW'))).toBe('calm');
    expect(moodOf(t('MODERATE'))).toBe('attention');
    expect(moodOf(t('ELEVATED'))).toBe('attention');
    expect(moodOf(t('HIGH'))).toBe('alert');
  });
  it('a locked vault wins, and no data or an empty library is neutral', () => {
    expect(moodOf(t('HIGH'), { locked: true })).toBe('contained');
    expect(moodOf(undefined)).toBe('neutral');
    expect(moodOf(t('LOW'), { empty: true })).toBe('neutral');
  });
  it('every mood has a short headline', () => {
    for (const w of Object.values(MOOD_WORD)) expect(w).toMatch(/^[A-Z][a-z]+\.$/);
  });
  it('writes the state and the effects switch to the root element', () => {
    const el = document.createElement('div');
    applyMood('alert', el);
    expect(el.dataset.state).toBe('alert');
    localStorage.setItem('ck.effects', 'off');
    applyEffects(el);
    expect(el.dataset.effects).toBe('off');
    localStorage.removeItem('ck.effects');
    applyEffects(el);
    expect(el.dataset.effects).toBeUndefined();
  });
});
