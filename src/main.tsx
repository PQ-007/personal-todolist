import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/app/App';
// Catches the browser's install prompt before anything else runs.
import './ui/app/install';
import './styles/app.css';
// Liquid glass, layered over the base styles.
import './styles/glass.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
