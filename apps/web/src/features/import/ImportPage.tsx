import { FileButton } from '../../components/ui';
import { SCREEN } from '../../lib/copy';
import { IconAlert } from '../../components/Icons';
import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { api, ApiError, downloadExport } from '../../lib/api';
import { useUI } from '../../lib/store';
import { NotionApiCard } from './NotionApiCard';

interface Preview {
  previewId: string;
  kind: string;
  sourceName: string;
  counts: Record<string, number>;
  templates: { collection: string; name: string; sections: number }[];
  attachments: number;
  warnings: { level: string; message: string }[];
  items: {
    ref: string;
    collection: string;
    title: string;
    warnings: string[];
    skipByDefault?: string;
    alternatives?: string[];
  }[];
}
interface Report {
  id: string;
  created: Record<string, number>;
  updated: Record<string, number>;
  unchanged: Record<string, number>;
  skipped: { title: string; reason: string }[];
  itemWarnings: { collection: string; title: string; warnings: string[] }[];
}

const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);

/**
 * The importer's messages are a stable, tested format shared with the Notion API importer, so they are reworded here for
 * display only. Anything not recognized is shown as written.
 */
export function plainWarning(m: string): string {
  const rel = /^unresolved (\w+) relation: "(.+)"$/.exec(m);
  if (rel) return `"${rel[2]}" is linked here but was not in the export, so the link was left out`;
  const men = /^mentioned (\w+) "(.+)" not found$/.exec(m);
  if (men) return `Mentions ${men[1]} "${men[2]}", which was not found, so it was not linked`;
  if (m.startsWith('dashboard hub page'))
    return 'This is a dashboard page. Cipherkeep builds its own progress view, so it is skipped. Choose it to import it as a note anyway';
  return m;
}

export function ImportPage() {
  const [prev, setPrev] = useState<Preview | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [strategy, setStrategy] = useState('update-empty-only');
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [collection, setCollection] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();
  const toast = useUI((s) => s.toast);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setErr('');
    try {
      await fn();
    } catch (e) {
      const needs = e instanceof ApiError && e.code === 'NEEDS_COLLECTION';
      setErr(
        needs
          ? 'This CSV needs a collection: choose one below, then pick the file again.'
          : e instanceof Error
            ? e.message
            : 'The import did not finish. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  const onFile = (f: File | undefined) =>
    f &&
    run(async () => {
      const form = new FormData();
      form.append('file', f);
      if (collection) form.append('collection', collection);
      setReport(null);
      setOverrides({});
      setPrev(await api<Preview>('/import/preview', { method: 'POST', body: form }));
    });

  const commit = () =>
    prev &&
    run(async () => {
      const r = await api<Report>('/import/commit', {
        method: 'POST',
        json: { previewId: prev.previewId, strategy, overrides },
      });
      setReport(r);
      setPrev(null);
      void qc.invalidateQueries();
      toast(`Imported ${sum(r.created)} new, ${sum(r.updated)} updated`);
    });

  const undo = () =>
    report &&
    run(async () => {
      await api(`/import/undo/${report.id}`, { method: 'POST' });
      setReport(null);
      void qc.invalidateQueries();
      toast('Import undone');
    });

  const [priv, setPriv] = useState(false);
  const exportFile = (path: string, name: string) =>
    run(async () => {
      await downloadExport(path, name);
      toast(`Exported ${name}`);
    });
  const q = priv ? '?includePrivate=true' : '';

  return (
    <div className="pad">
      <header className="page-head">
        <div>
          <h1 className="page-title">{SCREEN.importExport}</h1>
          <p className="page-sub">Bring notes in, or take a copy of everything out. Nothing leaves without you.</p>
        </div>
      </header>
      <div className="settings-grid" style={{ maxWidth: 820 }}>
        <section className="card">
          <p className="muted u-m0">
            Notion export (zip), a CSV, a Markdown vault zip, or a JSON backup. Nothing is written
            until you confirm; every import takes a backup first and can be undone.
          </p>
          <div className="rowflex">
            <FileButton
              ref={file}
              label="Choose file…"
              ariaLabel="Choose file to import"
              accept=".zip,.csv,.md,.json"
              onPick={onFile}
              disabled={busy}
            />
            <label className="rowflex">
              CSV is for:
              <select
                className="select"
                value={collection}
                onChange={(e) => setCollection(e.target.value)}
                aria-label="Collection for plain CSV"
              >
                <option value="">(auto-detect)</option>
                {['commands', 'concepts', 'labs', 'projects', 'log', 'notes', 'snippets'].map(
                  (c) => (
                    <option key={c}>{c}</option>
                  ),
                )}
              </select>
            </label>
          </div>
          {err && (
            <div className="u-danger" role="alert">
              {err}
            </div>
          )}
        </section>

        {prev && (
          <section className="card" aria-label="Import preview">
            <h2 style={{ margin: 0, fontSize: 15 }}>
              Preview · {prev.sourceName} <span className="chip">{prev.kind}</span>
            </h2>
            <div className="rowflex">
              {Object.entries(prev.counts).map(([k, n]) => (
                <span key={k} className="chip">
                  <b>{n}</b> {k}
                </span>
              ))}
              {prev.templates.length > 0 && (
                <span className="chip">{prev.templates.length} templates</span>
              )}
              {prev.attachments > 0 && <span className="chip">{prev.attachments} attachments</span>}
            </div>
            {prev.warnings.map((w, i) => (
              <div key={i} className="muted">
                <IconAlert /> {w.message}
              </div>
            ))}
            {prev.items
              .filter((i) => i.skipByDefault || i.alternatives)
              .map((i) => (
                <div key={i.ref} className="rowflex">
                  <span style={{ minWidth: 220 }}>
                    {i.title} <span className="faint">({i.collection})</span>
                  </span>
                  <select
                    className="select"
                    aria-label={`How to import ${i.title}`}
                    value={overrides[i.ref] ?? ''}
                    onChange={(e) => setOverrides({ ...overrides, [i.ref]: e.target.value })}
                  >
                    <option value="">
                      {i.skipByDefault ? 'Skip (default)' : `As ${i.collection} (default)`}
                    </option>
                    {i.skipByDefault ? (
                      <option value="include">Import as note</option>
                    ) : (
                      <>
                        <option value="note">As note</option>
                        <option value="snippet">As snippet</option>
                      </>
                    )}
                    <option value="skip">Skip</option>
                  </select>
                </div>
              ))}
            <details>
              <summary className="muted">
                {prev.items.filter((i) => i.warnings.length).length} items with warnings
              </summary>
              {prev.items
                .filter((i) => i.warnings.length)
                .map((i) => (
                  <div key={i.ref} className="faint u-text-sm">
                    {i.title}: {i.warnings.map(plainWarning).join('; ')}
                  </div>
                ))}
            </details>
            <div className="rowflex">
              <label className="rowflex">
                If it already exists:
                <select
                  className="select"
                  value={strategy}
                  onChange={(e) => setStrategy(e.target.value)}
                  aria-label="Duplicate strategy"
                >
                  <option value="update-empty-only">Fill empty fields only (safe)</option>
                  <option value="skip">Skip</option>
                  <option value="overwrite">Overwrite</option>
                  <option value="keep-both">Keep both</option>
                </select>
              </label>
              <button className="btn primary" onClick={commit} disabled={busy}>
                Import
              </button>
              <button className="btn" onClick={() => setPrev(null)}>
                Cancel
              </button>
            </div>
          </section>
        )}

        {report && (
          <section className="card" aria-label="Import report">
            <h2 style={{ margin: 0, fontSize: 15 }}>Done</h2>
            <div className="rowflex">
              <span className="chip">
                <b>{sum(report.created)}</b> created
              </span>
              <span className="chip">
                <b>{sum(report.updated)}</b> updated
              </span>
              <span className="chip">
                <b>{sum(report.unchanged)}</b> unchanged
              </span>
              <span className="chip">
                <b>{report.skipped.length}</b> skipped
              </span>
            </div>
            {report.skipped.map((s, i) => (
              <div key={i} className="faint u-text-sm">
                Skipped “{s.title}”: {plainWarning(s.reason)}
              </div>
            ))}
            {report.itemWarnings.map((w, i) => (
              <div key={i} className="muted u-text-sm">
                <IconAlert /> {w.title}: {w.warnings.map(plainWarning).join('; ')}
              </div>
            ))}
            <div className="rowflex">
              <button className="btn danger" onClick={undo} disabled={busy}>
                Undo this import
              </button>
            </div>
          </section>
        )}

        <NotionApiCard
          onPreview={(p) => {
            setReport(null);
            setOverrides({});
            setPrev(p as Preview);
          }}
        />
        <section className="card" aria-label="Export">
          <h2 style={{ margin: 0, fontSize: 15 }}>Export</h2>
          <p className="muted u-m0">
            Your data is already plain JSON and Markdown files in the data folder. These exports are
            for moving it elsewhere or keeping a copy.
          </p>
          <label className="rowflex u-gap-sm">
            <input type="checkbox" checked={priv} onChange={(e) => setPriv(e.target.checked)} />{' '}
            Include private lab writeups
          </label>
          <div className="rowflex">
            <button
              className="btn"
              disabled={busy}
              onClick={() => exportFile(`/export/markdown${q}`, 'cipherkeep-vault.zip')}
            >
              Markdown vault (Obsidian) .zip
            </button>
            <button
              className="btn"
              disabled={busy}
              onClick={() => exportFile(`/export/json${q}`, 'cipherkeep-backup.json')}
            >
              Full JSON backup
            </button>
          </div>
          <div className="rowflex" role="group" aria-label="CSV exports">
            <span className="faint u-text-sm">
              CSV:
            </span>
            {['commands', 'concepts', 'labs', 'projects', 'log', 'notes', 'snippets'].map((c) => (
              <button
                key={c}
                className="btn"
                disabled={busy}
                onClick={() =>
                  exportFile(
                    `/export/csv?collection=${c}${priv ? '&includePrivate=true' : ''}`,
                    `${c}.csv`,
                  )
                }
              >
                {c}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
