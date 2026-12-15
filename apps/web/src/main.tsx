import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { installWailsBridge } from './lib/wails-bridge';
import { useUI } from './lib/store';

const qc = new QueryClient({
  // A save, create or delete that fails must say so. Without this the button just seems to do nothing.
  mutationCache: new MutationCache({
    onError: (error) => {
      const why = error instanceof Error && error.message ? ` ${error.message}` : '';
      useUI.getState().toast(`That did not work.${why}`, { kind: 'error' });
    },
  }),
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

// Until the library's settings load, follow the system light/dark preference so the first paint never flashes the
// wrong theme. ThemeSync in App.tsx takes over once the saved theme is known.
if (!document.documentElement.dataset.theme && typeof matchMedia === 'function') {
  document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

// In the Wails app, build window.cipherkeep from the Go bindings before the first render.
void installWailsBridge()
  .catch(() => undefined)
  .finally(() =>
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <QueryClientProvider client={qc}>
          <App />
        </QueryClientProvider>
      </StrictMode>,
    ),
  );
