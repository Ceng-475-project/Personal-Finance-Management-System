/**
 * ProgressBar.jsx – ilerleme çubuğu.
 * PROPS: percent, threshold (bütçede uyarı sınırı, varsayılan 80), mode ('budget' | 'goal')
 */
import React from 'react';

const ProgressBar = (props) => {
  const percent = props.percent;
  const threshold = props.threshold || 80;
  const width = Math.min(100, Math.max(0, percent)); // çubuk %0 - %100 arasında kalır

  // Renk: bütçede limite yaklaştıkça uyarır, hedefte dolunca yeşil olur
  let color = 'success';
  if (props.mode === 'goal') {
    color = percent >= 100 ? 'success' : 'primary';
  } else if (percent >= 100) {
    color = 'danger';
  } else if (percent >= threshold) {
    color = 'warning';
  }

  return (
    <div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <div className={`progress-fill fill-${color}`} style={{ width: `${width}%` }} />
    </div>
  );
};

export default ProgressBar;
