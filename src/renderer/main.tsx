import React from 'react';
import ReactDOM from 'react-dom/client';
import AppShell from './components/AppShell.js';
import './styles/globals.css';

const root = document.getElementById('root');

if (root) {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <AppShell />
    </React.StrictMode>
  );
}
