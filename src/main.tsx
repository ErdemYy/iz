import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { initPwaManager } from './pwa/swManager';

initPwaManager();

// Sync CSS visual viewport height variable for Android virtual keyboards (Gboard, Samsung Keyboard)
if (typeof window !== 'undefined' && window.visualViewport) {
  const syncVisualViewport = () => {
    const h = window.visualViewport?.height;
    if (h && h > 100) {
      document.documentElement.style.setProperty('--iz-vvh', `${Math.round(h)}px`);
    }
  };
  syncVisualViewport();
  window.visualViewport.addEventListener('resize', syncVisualViewport);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
