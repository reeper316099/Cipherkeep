import { fireEvent, screen, waitFor } from '@testing-library/react';
import { editorViewCtx } from '@milkdown/kit/core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { CrepeBuilder } from '@milkdown/crepe/builder';
import BlockEditor from '../src/components/editor/BlockEditor';
import { mockApi, renderApp } from './helpers';

const made = vi.hoisted(() => [] as unknown[]);
vi.mock('@milkdown/crepe/builder', async (original) => {
  const real = await original<typeof import('@milkdown/crepe/builder')>();
  return {
    CrepeBuilder: class extends real.CrepeBuilder {
      constructor(config: ConstructorParameters<typeof real.CrepeBuilder>[0]) {
        super(config);
        made.push(this);
      }
    },
  };
});

describe('block editor: saving', () => {
  it('saves what is on the page, even right after typing', async () => {
    mockApi({});
    const saved: string[] = [];
    function Page() {
      const [value, setValue] = useState('Start');
      return (
        <BlockEditor
          label="Body"
          value={value}
          onChange={setValue}
          onSave={() => saved.push(value)}
        />
      );
    }
    renderApp(<Page />);
    const box = await screen.findByRole('textbox', { name: 'Body' });
    await waitFor(() => expect(box.textContent).toBe('Start'));
    const crepe = made.at(-1) as CrepeBuilder;
    const view = crepe.editor.ctx.get(editorViewCtx);
    const type = (text: string) =>
      view.dispatch(view.state.tr.insertText(text, view.state.doc.content.size - 1));
    await new Promise((r) => setTimeout(r, 20));
    type(' one');
    type(' two');
    fireEvent.keyDown(box, { key: 's', metaKey: true });
    expect(saved).toEqual(['Start one two\n']);
  });
});
