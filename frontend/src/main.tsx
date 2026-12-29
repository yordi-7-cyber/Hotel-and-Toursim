import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './styles/global.css';
import { initializeTheme } from './hooks/useTheme.ts';
import { BrowserRouter } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { patchDomForTranslation } from './i18n/patchDomForTranslation';
import { ErrorBoundary } from './components/ErrorBoundary';

// Initialize theme before React renders (zero FOUC)
initializeTheme();
patchDomForTranslation();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
      <Analytics />
    </ErrorBoundary>
  </React.StrictMode>
);
