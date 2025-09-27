import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './styles/themes.css';
import './styles/buttonFix.css';
import './styles/buttonFixUpdated.css';
import './styles/criticalButtonFix.css';
import './styles/ultimateButtonFix.css';
import './styles/forcedButtonFix.css'; // FINAL FORCED FIX - ABSOLUTE LAST
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
