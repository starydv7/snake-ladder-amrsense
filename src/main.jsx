import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
// Hindi and Kannada fonts are bundled so text looks right on every phone, offline.
import '@fontsource/noto-sans-devanagari/devanagari-400.css';
import '@fontsource/noto-sans-devanagari/devanagari-700.css';
import '@fontsource/noto-sans-devanagari/devanagari-900.css';
import '@fontsource/noto-sans-kannada/kannada-400.css';
import '@fontsource/noto-sans-kannada/kannada-700.css';
import '@fontsource/noto-sans-kannada/kannada-900.css';
import './styles.css';
import './styles-buddy.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
