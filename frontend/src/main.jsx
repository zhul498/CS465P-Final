import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// Walkthrough starting point: mount App into the HTML root; StrictMode checks effects in development.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
