export function createUpiPaymentLink(
  upiId: string,
  payeeName: string,
  amount: number
): string {
  if (!upiId) {
    return '';
  }

  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName || 'SparkBill',
    am: amount.toFixed(2),
    cu: 'INR',
  });

  return `upi://pay?${params.toString()}`;
}
