// main.jsx – React uygulamasının başladığı dosya.
// ÇALIŞTIRMA: proje ana klasöründe "npm run dev", sonra tarayıcıda http://localhost:5173
import React from 'react';
import ReactDOM from 'react-dom/client';

import './index.css'; // bütün sayfaların ortak stilleri
import App from './App.jsx';

// index.html içindeki <div id="root"> bulunur ve uygulama onun içine çizilir
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
