import type { Lab } from '@cipherkeep/shared';

export type LabStep = NonNullable<Lab['steps']>[number];

/** The stages offered in the timeline. Free text is still allowed through "Other". */
export const LAB_STAGES = ['Recon', 'Foothold', 'Privilege escalation', 'Solve', 'Cleanup', 'Other'] as const;

/** Total minutes written on the steps (steps without minutes count as zero). */
export const stepsMinutes = (steps: LabStep[] = []): number => steps.reduce((n, s) => n + (s.minutes ?? 0), 0);

/**
 * The timeline as a Markdown section, to paste into the writeup. Plain text only: the writeup editor and the sanitized
 * export treat it like anything else the user typed, so flags and addresses are still redacted on export.
 */
export function timelineMarkdown(steps: LabStep[] = [], retro = ''): string {
  const out: string[] = [];
  if (steps.length) {
    out.push('## Timeline', '');
    steps.forEach((s, i) => {
      const mins = s.minutes ? ` (${s.minutes} min)` : '';
      out.push(`${i + 1}. **${s.stage}**${mins}: ${s.text.trim() || 'No note.'}`);
    });
  }
  if (retro.trim()) {
    if (out.length) out.push('');
    out.push('## What I would do differently', '', retro.trim());
  }
  return out.join('\n');
}
