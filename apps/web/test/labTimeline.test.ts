import { describe, expect, it } from 'vitest';
import { stepsMinutes, timelineMarkdown } from '../src/lib/labTimeline';

describe('lab timeline', () => {
  it('adds up the minutes written on the steps', () => {
    expect(stepsMinutes()).toBe(0);
    expect(stepsMinutes([{ stage: 'Recon', text: 'a', minutes: 10 }, { stage: 'Solve', text: 'b' }, { stage: 'Cleanup', text: 'c', minutes: 5 }])).toBe(15);
  });

  it('writes the steps and the retro as Markdown', () => {
    const md = timelineMarkdown([{ stage: 'Recon', text: 'Scanned the host', minutes: 12 }, { stage: 'Solve', text: '  ' }], 'Scan all ports first.');
    expect(md).toBe(
      ['## Timeline', '', '1. **Recon** (12 min): Scanned the host', '2. **Solve**: No note.', '', '## What I would do differently', '', 'Scan all ports first.'].join('\n'),
    );
  });

  it('writes nothing when there is nothing to write', () => {
    expect(timelineMarkdown([], '   ')).toBe('');
    expect(timelineMarkdown(undefined, '')).toBe('');
  });
});
