import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { initDB } from './services/db';

initDB();

// Automatically handle Vite dynamic import stale chunk errors upon new deployments
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  const lastReload = parseInt(sessionStorage.getItem('pk_chunk_reload') || '0', 10);
  if (Date.now() - lastReload > 5000) {
    sessionStorage.setItem('pk_chunk_reload', Date.now().toString());
    window.location.reload();
  }
});

window.addEventListener('unhandledrejection', (event) => {
  const msg = event?.reason?.message || '';
  if (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('error loading dynamically imported module')
  ) {
    event.preventDefault();
    const lastReload = parseInt(sessionStorage.getItem('pk_chunk_reload') || '0', 10);
    if (Date.now() - lastReload > 5000) {
      sessionStorage.setItem('pk_chunk_reload', Date.now().toString());
      window.location.reload();
    }
  }
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
