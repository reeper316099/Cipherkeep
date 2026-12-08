import { lazy, Suspense, useState } from 'react';
import type { EditorProps } from './editor/SourceEditor';

// Both editors are heavy; each loads only when it is shown.
const Blocks = lazy(() => import('./editor/BlockEditor'));
const Source = lazy(() => import('./editor/SourceEditor'));

export function MarkdownEditor(p: EditorProps) {
  // Vim keys exist only in the source view, so Vim users start there.
  const [chosen, setSource] = useState<boolean>();
  const source = chosen ?? !!p.vimMode;
  const Impl = source ? Source : Blocks;
  return (
    <div className="md-editor">
      <button
        type="button"
        className="btn ghost md-source-toggle"
        aria-pressed={source}
        aria-label={`Markdown source for ${p.label}`}
        title="Show the Markdown source"
        onClick={() => setSource(!source)}
      >
        {'</>'}
      </button>
      <Suspense
        fallback={
          <textarea
            className="textarea"
            aria-label={p.label}
            value={p.value}
            onChange={(e) => p.onChange(e.target.value)}
            style={{ minHeight: p.minHeight ?? 160 }}
          />
        }
      >
        <Impl {...p} />
      </Suspense>
    </div>
  );
}
