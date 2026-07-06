/**
 * paymentService.js
 * Simulated payment gateway for testing/demo purposes.
 * Accepts any card number and always succeeds.
 */

/**
 * Generate a fake payment ID (mimics Razorpay format)
 */
const generatePaymentId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let id = 'pay_';
  for (let i = 0; i < 14; i++) id += chars.charAt(Math.floor(Math.random() * chars.length));
  return id;
};

/**
 * Initiate a simulated payment.
 * Returns a promise that resolves when the user completes the payment modal.
 *
 * @param {{ amount: number, eventName: string, userName: string, userEmail: string }} options
 * @returns {Promise<{ paymentId: string }>}
 */
export const initiatePayment = ({ amount, eventName, userName, userEmail }) => {
  return new Promise((resolve, reject) => {
    // Dispatch a custom event that the PaymentModal component listens to
    const detail = { amount, eventName, userName, userEmail, resolve, reject };
    window.dispatchEvent(new CustomEvent('open-payment-modal', { detail }));
  });
};
