/** React entry point – mounts <App /> into #root. */
// ÇALIŞTIRMA: proje kök klasöründe "npm run dev", ardından http://localhost:5173
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
