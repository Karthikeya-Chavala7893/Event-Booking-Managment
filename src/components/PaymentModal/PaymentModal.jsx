import { useState, useEffect, useRef } from 'react';
import './PaymentModal.css';

const generatePaymentId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let id = 'pay_';
  for (let i = 0; i < 14; i++) id += chars.charAt(Math.floor(Math.random() * chars.length));
  return id;
};

const PaymentModal = () => {
  const [isOpen, setIsOpen]       = useState(false);
  const [payData, setPayData]     = useState(null);
  const [card, setCard]           = useState('');
  const [expiry, setExpiry]       = useState('');
  const [cvv, setCvv]             = useState('');
  const [name, setName]           = useState('');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess]     = useState(false);
  const resolveRef = useRef(null);
  const rejectRef  = useRef(null);

  // Listen for the custom event from paymentService
  useEffect(() => {
    const handler = (e) => {
      const { amount, eventName, userName, userEmail, resolve, reject } = e.detail;
      setPayData({ amount, eventName, userName, userEmail });
      setName(userName || '');
      resolveRef.current = resolve;
      rejectRef.current  = reject;
      setIsOpen(true);
      setSuccess(false);
      setProcessing(false);
      setCard('');
      setExpiry('');
      setCvv('');
    };

    window.addEventListener('open-payment-modal', handler);
    return () => window.removeEventListener('open-payment-modal', handler);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    if (rejectRef.current && !success) {
      rejectRef.current({ message: 'Payment cancelled by user' });
    }
  };

  // Format card number with spaces: 1234 5678 9012 3456
  const formatCard = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  // Format expiry: MM/YY
  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length > 2) return digits.slice(0, 2) + '/' + digits.slice(2);
    return digits;
  };

  const handlePay = async () => {
    setProcessing(true);

    // Simulate a 2-second processing delay
    await new Promise((r) => setTimeout(r, 2000));

    const paymentId = generatePaymentId();
    setSuccess(true);
    setProcessing(false);

    // Auto close after showing success
    setTimeout(() => {
      setIsOpen(false);
      if (resolveRef.current) {
        resolveRef.current({ paymentId });
      }
    }, 1500);
  };

  const isValid = card.replace(/\s/g, '').length >= 12 && expiry.length >= 4 && cvv.length >= 3 && name.trim();

  if (!isOpen) return null;

  return (
    <div className="pay-overlay" role="dialog" aria-modal="true">
      <div className="pay-modal">

        {/* Success State */}
        {success ? (
          <div className="pay-success">
            <div className="pay-success__icon">
              <span className="material-symbols-outlined">check_circle</span>
            </div>
            <h3>Payment Successful!</h3>
            <p>₹{payData?.amount} paid for {payData?.eventName}</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="pay-header">
              <div className="pay-header__left">
                <div className="pay-header__logo">
                  <span className="material-symbols-outlined">lock</span>
                </div>
                <div>
                  <h3 className="pay-header__title">Secure Payment</h3>
                  <p className="pay-header__sub">CampusEvents · Test Mode</p>
                </div>
              </div>
              <button className="pay-header__close" onClick={handleClose} aria-label="Close">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Amount */}
            <div className="pay-amount">
              <span className="pay-amount__label">Amount to Pay</span>
              <span className="pay-amount__value">₹{payData?.amount}</span>
              <span className="pay-amount__event">{payData?.eventName}</span>
            </div>

            {/* Card Form */}
            <div className="pay-form">
              <div className="pay-field">
                <label className="pay-label">Card Number</label>
                <div className="pay-input-wrap">
                  <span className="material-symbols-outlined pay-input-icon">credit_card</span>
                  <input
                    className="pay-input"
                    placeholder="1234 5678 9012 3456"
                    value={card}
                    onChange={(e) => setCard(formatCard(e.target.value))}
                    maxLength={19}
                  />
                </div>
              </div>

              <div className="pay-row">
                <div className="pay-field">
                  <label className="pay-label">Expiry</label>
                  <input
                    className="pay-input"
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                    maxLength={5}
                  />
                </div>
                <div className="pay-field">
                  <label className="pay-label">CVV</label>
                  <input
                    className="pay-input"
                    placeholder="123"
                    type="password"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    maxLength={4}
                  />
                </div>
              </div>

              <div className="pay-field">
                <label className="pay-label">Cardholder Name</label>
                <input
                  className="pay-input"
                  placeholder="Name on card"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            {/* Pay Button */}
            <button
              className="pay-btn"
              onClick={handlePay}
              disabled={!isValid || processing}
            >
              {processing ? (
                <><span className="spinner" style={{ borderTopColor: 'white' }} /> Processing…</>
              ) : (
                <>
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>lock</span>
                  Pay ₹{payData?.amount}
                </>
              )}
            </button>

            {/* Footer */}
            <div className="pay-footer">
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>verified_user</span>
              Test Mode — Any card number works
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
