/**
 * AuthPreviewCard.jsx – giriş ekranındaki örnek bakiye kartı.
 * Sadece süs amaçlıdır: rakamlar örnektir, veritabanından gelmez.
 */
import React from 'react';

const AuthPreviewCard = () => {
  return (
    <div className="preview-card" aria-hidden="true">
      <div className="preview-head">
        <div>
          <small>Total balance</small>
          <strong>$24,826<span className="cents">.40</span></strong>
        </div>
        <span className="hero-change">↗ +$1,240.00</span>
      </div>

      {/* Yükselen çizgi: SVG ile çizilir */}
      <svg viewBox="0 0 400 70" fill="none">
        <path d="M2 62 C50 56 80 50 130 47 S180 37 225 36 S290 27 320 25 S370 14 398 10" stroke="#c5f04a" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      <div className="preview-stats">
        <div><small>Income</small><strong>$6,400.00</strong></div>
        <div><small>Savings rate</small><strong>34.6%</strong></div>
      </div>
    </div>
  );
};

export default AuthPreviewCard;
