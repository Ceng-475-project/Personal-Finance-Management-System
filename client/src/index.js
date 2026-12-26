// index.js – React uygulamasının başladığı dosya.
// ÇALIŞTIRMA: proje ana klasöründe "npm run dev", sonra tarayıcıda http://localhost:3000
import React from 'react';
import ReactDOM from 'react-dom/client';

// Ortak stiller. Her sayfanın kendi CSS dosyası sayfanın yanındadır (örn. pages/DashboardPage.css)
import './index.css'; // renkler, yazılar, butonlar, formlar, açılır pencereler
import './styles/common.css'; // kartlar, tablolar, etiketler, sekmeler
import App from './App';

// index.html içindeki <div id="root"> bulunur ve uygulama onun içine çizilir
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
