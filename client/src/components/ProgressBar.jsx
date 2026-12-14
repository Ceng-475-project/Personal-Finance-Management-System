/**
 * Reusable progress bar.
 * Props: percent (0+), threshold (warning level for budgets, default 80), mode ('budget' | 'goal')
 */
function ProgressBar({ percent, threshold = 80, mode = 'budget' }) {
  const width = Math.min(100, Math.max(0, percent));
  const color =
    mode === 'goal'
      ? percent >= 100 ? 'success' : 'primary'
      : percent >= 100 ? 'danger' : percent >= threshold ? 'warning' : 'success';

  return (
    <div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <div className={`progress-fill fill-${color}`} style={{ width: `${width}%` }} />
    </div>
  );
}

export default ProgressBar;
