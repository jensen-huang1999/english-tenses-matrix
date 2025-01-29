import React from 'react';
import ReactDOM from 'react-dom/client';
import '../../node_modules/modern-normalize/modern-normalize.css';
import { App } from './app';
import './index.css';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
  ,
);
