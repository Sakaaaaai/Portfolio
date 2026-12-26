import React from 'react';
import { flushSync } from 'react-dom';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import ResearchPage from './ResearchPage';
import reportWebVitals from './reportWebVitals';

const Page = /^\/research(\/|\.html)?$/.test(window.location.pathname) ? ResearchPage : App;
const root = ReactDOM.createRoot(document.getElementById('root'));
// Smooth scrolling starts with the first press (site.css). Before it, the browser would scroll there from the top.
['pointerdown', 'keydown'].forEach(type => window.addEventListener(type, () => document.documentElement.classList.add('is-used'), { once: true }));
// Drawn at once: the browser returns to the old place when the page has loaded, and it needs the full height for that.
flushSync(() => root.render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>
));

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
