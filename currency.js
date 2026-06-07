export const formatRupee = (value, options = {}) => {
  const amount = typeof value === 'string' ? Number(value) : value;
  const numericAmount = Number.isFinite(amount) ? amount : 0;

  return numericAmount.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    currencyDisplay: 'symbol',
    ...options
  });
};
