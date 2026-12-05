import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { ProgressProvider } from './context/ProgressContext.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <ProgressProvider>
    <App />
  </ProgressProvider>
);
