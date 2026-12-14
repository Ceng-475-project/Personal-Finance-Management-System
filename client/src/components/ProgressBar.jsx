/**
 * Reusable progress bar with automatic warning/danger colors.
 * Props: percent (0+), threshold (warning level, default 80)
 */
function ProgressBar({ percent, threshold = 80 }) {
  const width = Math.min(100, Math.max(0, percent));
  const color = percent >= 100 ? 'danger' : percent >= threshold ? 'warning' : 'success';

  return (
    <div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <div className={`progress-fill fill-${color}`} style={{ width: `${width}%` }} />
    </div>
  );
}

export default ProgressBar;
