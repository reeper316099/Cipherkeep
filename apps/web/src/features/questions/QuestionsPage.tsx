import { EmptyState, Loading } from '../../components/ui';
import { IconHelp } from '../../components/Icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QUESTIONS_KEY, countOpen, toggleQuestion } from '@cipherkeep/shared';
import { api } from '../../lib/api';
import { useEntityMutations } from '../../lib/entities';
import { useUI } from '../../lib/store';

interface Q {
  conceptId: string;
  concept: string;
  text: string;
  line: number;
  done: boolean;
}

export function QuestionsPage() {
  const [showDone, setShowDone] = useState(false);
  const qc = useQueryClient();
  const toast = useUI((s) => s.toast);
  const m = useEntityMutations('concepts');
  const { data = [], isLoading } = useQuery({
    queryKey: ['questions', showDone],
    queryFn: () => api<Q[]>(`/questions?includeDone=${showDone}`),
    throwOnError: true,
  });

  const toggle = async (q: Q, undoable = true) => {
    const concept = await api<{ sections: { key: string; markdown: string }[] }>(
      `/concepts/${q.conceptId}`,
    );
    const sections = concept.sections.map((s) =>
      s.key === QUESTIONS_KEY ? { ...s, markdown: toggleQuestion(s.markdown, q.line) } : s,
    );
    const md = sections.find((s) => s.key === QUESTIONS_KEY)!.markdown;
    await m.patch.mutateAsync({
      id: q.conceptId,
      payload: { sections, questionsOpen: countOpen(md) },
    });
    void qc.invalidateQueries({ queryKey: ['questions'] });
    void qc.invalidateQueries({ queryKey: ['overview'] });
    // toggleQuestion flips the line, so running it again is the undo.
    toast(q.done ? 'Marked open again' : 'Marked answered', {
      action: undoable ? { label: 'Undo', run: () => void toggle({ ...q, done: !q.done }, false) } : undefined,
    });
  };

  const groups = new Map<string, Q[]>();
  for (const q of data) groups.set(q.conceptId, [...(groups.get(q.conceptId) ?? []), q]);

  return (
    <div className="pad">
      <header className="page-head">
        <div>
          <h1 className="page-title">Open questions</h1>
          <p className="page-sub">Things you still want to answer, gathered from your concepts.</p>
        </div>
        <span className="u-fill" />
        <label className="rowflex u-gap-sm">
          <input
            type="checkbox"
            className="switch"
            checked={showDone}
            onChange={(e) => setShowDone(e.target.checked)}
          />{' '}
          Show answered
        </label>
      </header>
      {isLoading ? (
        <Loading />
      ) : data.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<IconHelp />}
            title={showDone ? 'No questions yet' : 'No open questions'}
            hint="Questions you jot under “Questions I still have” in a concept collect here."
            action={
              <Link className="btn" to="/concepts">
                Go to concepts
              </Link>
            }
          />
        </div>
      ) : (
        <div className="stack" style={{ maxWidth: 760 }}>
          {[...groups].map(([id, qs], i) => (
            <section key={id} className="card panel enter" style={{ ['--i' as string]: i }}>
              <h2>
                <Link to={`/concepts/${id}`}>{qs[0]!.concept}</Link>
              </h2>
              {qs.map((q) => (
                <label key={q.line} className="question">
                  <input
                    type="checkbox"
                    checked={q.done}
                    onChange={() => void toggle(q)}
                    aria-label={q.text}
                  />
                  <span className={q.done ? 'done' : undefined}>{q.text}</span>
                </label>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
