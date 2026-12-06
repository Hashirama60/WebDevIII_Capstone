export const formatRupees = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(Number(amount || 0)) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
