import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/cyber.css';
import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { installWailsBridge } from './lib/wails-bridge';
import { useUI } from './lib/store';
import { applyEffects } from './lib/mood';
import { applyCachedAppearance } from './lib/theme';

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

// Until the library's settings load, paint with the last-used theme and accent (or the system light/dark preference
// on a first start), so nothing flashes. ThemeSync in App.tsx takes over once the saved settings are known.
applyCachedAppearance();
applyEffects();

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
