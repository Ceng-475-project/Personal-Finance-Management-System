/**
 * Vanilla JavaScript helper for financial goal calculations.
 * Calculates how much needs to be saved each month to reach the target by the deadline.
 */

/**
 * Returns { monthlyAmount, monthsLeft } or null if the goal is already completed,
 * has no deadline, or the deadline is in the past.
 */
export function monthlySavingNeeded(goal) {
  const remaining = goal.target_amount - goal.current_amount;
  if (remaining <= 0 || !goal.deadline) return null;

  const [y, m, d] = goal.deadline.split('-').map(Number);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDate = new Date(y, m - 1, d);
  const daysLeft = Math.round((targetDate - today) / 86400000);

  if (daysLeft <= 0) return { overdue: true, remaining };

  const monthsLeft = Math.max(1, Math.ceil(daysLeft / 30));
  return {
    overdue: false,
    monthsLeft,
    monthlyAmount: Math.round((remaining / monthsLeft) * 100) / 100,
  };
}
