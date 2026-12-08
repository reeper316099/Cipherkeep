/** Labels and roles that Crepe's widgets lack; the end-to-end accessibility check needs them. */
export function describeWidgets(root: HTMLElement): () => void {
  const set = (selector: string, name: string, value: (index: number) => string) =>
    root.querySelectorAll(selector).forEach((el, i) => {
      if (!el.hasAttribute(name)) el.setAttribute(name, value(i));
    });
  const column = ['Align left', 'Align center', 'Align right', 'Delete column'];
  const apply = () => {
    // Crepe puts a div between a list and its `li`, so the div is the list item.
    set('.milkdown-list-item-block', 'role', () => 'listitem');
    set('.milkdown-list-item-block > li', 'role', () => 'none');
    set('[data-role="x-line-drag-handle"] button', 'aria-label', () => 'Add row');
    set('[data-role="y-line-drag-handle"] button', 'aria-label', () => 'Add column');
    set('[data-role="col-drag-handle"] button', 'aria-label', (i) => column[i % column.length]!);
    set('[data-role="row-drag-handle"] button', 'aria-label', () => 'Delete row');
  };
  const observer = new MutationObserver(apply);
  observer.observe(root, { childList: true, subtree: true });
  apply();
  return () => observer.disconnect();
}
