import { memo, useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Link } from 'react-router-dom';
import rehypeHighlight from 'rehype-highlight';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import { resolveWikiLink } from '@cipherkeep/shared';
import { attachmentUrl, cachedAttachmentUrl } from '../lib/attachments';
import { useTitleIndex } from '../lib/entities';
import { splitWidths } from '../lib/tableWidths';
import { parseWikiHref, remarkCallouts, remarkWikiLinks, sanitizeSchema } from '../lib/markdown';

/** Images come only from local attachments, fetched through the authenticated API. Remote images are blocked. */
function AttachmentImage({ src, alt }: { src: string; alt?: string }) {
  const [url, setUrl] = useState<string | undefined>(cachedAttachmentUrl(src));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    attachmentUrl(src).then(
      (u) => live && setUrl(u),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [src]);
  if (failed)
    return <span className="img-blocked">[image unavailable: {alt || 'attachment'}]</span>;
  return url ? (
    <img src={url} alt={alt ?? ''} className="md-img" />
  ) : (
    <span className="img-blocked">loading image…</span>
  );
}

/** A list item with a nested list gets a chevron that hides the children; nothing is saved. */
function FoldItem({
  className,
  foldable,
  children,
}: {
  className?: string;
  foldable: boolean;
  children?: React.ReactNode;
}) {
  const [closed, setClosed] = useState(false);
  if (!foldable) return <li className={className}>{children}</li>;
  return (
    <li className={`${className ?? ''} foldable${closed ? ' folded' : ''}`.trim()}>
      <button
        type="button"
        className="ck-fold"
        aria-expanded={!closed}
        aria-label={closed ? 'Expand list item' : 'Collapse list item'}
        onClick={() => setClosed(!closed)}
      >
        {closed ? '▸' : '▾'}
      </button>
      {children}
    </li>
  );
}

/** Adds a chevron to each heading that hides the blocks under it; nothing is saved. */
function useFoldableHeadings(root: React.RefObject<HTMLElement>, source: string) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const undo: (() => void)[] = [];
    el.querySelectorAll<HTMLElement>(':scope > :is(h1, h2, h3, h4, h5, h6)').forEach((h) => {
      const level = Number(h.tagName[1]);
      const under: HTMLElement[] = [];
      for (let n = h.nextElementSibling; n; n = n.nextElementSibling) {
        if (/^H[1-6]$/.test(n.tagName) && Number(n.tagName[1]) <= level) break;
        under.push(n as HTMLElement);
      }
      if (!under.length) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ck-fold';
      const set = (closed: boolean) => {
        b.textContent = closed ? '▸' : '▾';
        b.setAttribute('aria-expanded', String(!closed));
        b.setAttribute('aria-label', `${closed ? 'Expand' : 'Collapse'} heading`);
        under.forEach((u) => (u.hidden = closed));
      };
      set(false);
      b.addEventListener('click', () => set(b.getAttribute('aria-expanded') === 'true'));
      h.prepend(b);
      undo.push(() => {
        under.forEach((u) => (u.hidden = false));
        b.remove();
      });
    });
    return () => undo.forEach((f) => f());
  }, [root, source]);
}

export function openExternal(url: string): void {
  const b = (window as unknown as { cipherkeep?: { openExternal?: (u: string) => void } })
    .cipherkeep;
  if (b?.openExternal) b.openExternal(url);
  else window.open(url, '_blank', 'noopener,noreferrer');
}

export const MarkdownView = memo(function MarkdownView({
  source,
  className = '',
}: {
  source: string;
  className?: string;
}) {
  const index = useTitleIndex();
  const box = useRef<HTMLDivElement>(null);
  const { md: body, widths } = useMemo(() => splitWidths(source), [source]);
  useFoldableHeadings(box, body);
  useEffect(() => {
    box.current?.querySelectorAll('table').forEach((t, i) => {
      const w = widths[i];
      const cells = t.querySelectorAll<HTMLElement>('thead th');
      if (!w || w.length !== cells.length) return;
      cells.forEach((c, k) => (c.style.width = c.style.minWidth = `${w[k]}px`));
      t.style.display = 'table';
      t.style.tableLayout = 'fixed';
      t.style.width = `${w.reduce((a, b) => a + b, 0)}px`;
    });
  }, [body, widths]);
  const components = useMemo(
    () => ({
      a({ href = '', children }: { href?: string; children?: React.ReactNode }) {
        const w = parseWikiHref(href);
        if (w) {
          const hit = resolveWikiLink(index, { raw: '', target: w.target, kind: w.kind });
          return hit ? (
            <Link className="wikilink" to={`/${hit.type}/${hit.id}`}>
              {children}
            </Link>
          ) : (
            <span className="wikilink missing" title={`Nothing titled “${w.target}” yet`}>
              {children}
            </span>
          );
        }
        if (/^(https?:|mailto:)/i.test(href)) {
          return (
            <a
              href={href}
              rel="noopener noreferrer"
              target="_blank"
              onClick={(e) => {
                e.preventDefault();
                openExternal(href);
              }}
            >
              {children}
            </a>
          );
        }
        return <span>{children}</span>;
      },
      li({
        className,
        node,
        children,
      }: {
        className?: string;
        node?: { children?: { type: string; tagName?: string }[] };
        children?: React.ReactNode;
      }) {
        const foldable = !!node?.children?.some((c) => c.tagName === 'ul' || c.tagName === 'ol');
        return (
          <FoldItem className={className} foldable={foldable}>
            {children}
          </FoldItem>
        );
      },
      img({ src = '', alt }: { src?: string; alt?: string }) {
        return src.startsWith('ck://attachments/') ? (
          <AttachmentImage src={src} alt={alt} />
        ) : (
          <span className="img-blocked">[remote image blocked: {alt || 'image'}]</span>
        );
      },
    }),
    [index],
  );
  return (
    <div ref={box} className={`md ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkWikiLinks, remarkCallouts]}
        rehypePlugins={[
          [rehypeSanitize, sanitizeSchema],
          [rehypeHighlight, { detect: false, ignoreMissing: true }],
        ]}
        components={components}
        skipHtml
        // The sanitize schema (http/https/mailto/ck-wiki links, ck images) is the single URL gate.
        urlTransform={(url) => url}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
});
