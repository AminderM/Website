import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import './theme.css';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Head tags baked in by the build-time prerender, and the index.html defaults, are
// for crawlers reading raw HTML. Once the app runs, each page's <SEO> sets its own,
// so remove these to avoid duplicate or stale titles and descriptions.
document.head
  .querySelectorAll('[data-prerendered], [data-fallback]')
  .forEach(el => el.remove());

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
