import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import ThemeSync from './components/layout/ThemeSync.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeSync />
    <App />
  </StrictMode>
);
