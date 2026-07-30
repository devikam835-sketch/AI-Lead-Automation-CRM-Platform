export const formatPercentChange = (current, previous) => {
  if (previous == null || previous === 0) {
    return current > 0 ? '+100%' : '0%';
  }
  const change = ((current - previous) / previous) * 100;
  const sign = change >= 0 ? '+' : '';
  return `${sign}${change.toFixed(1)}%`;
};

export const isPositiveChange = (current, previous) => current >= (previous ?? 0);
