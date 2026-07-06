import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { EVENTS } from '../../data/events';
import { useAuth } from '../../context/AuthContext';
import { sendBookingConfirmation } from '../../services/emailService';
import { initiatePayment } from '../../services/paymentService';
import { createBooking } from '../../services/bookingService';
import VenueMap from '../../components/VenueMap/VenueMap';
import './BookTicketsPage.css';

const BookTicketsPage = ({ onConfirm }) => {
  const { id }      = useParams();
  const navigate    = useNavigate();
  const { user }    = useAuth();

  const event = useMemo(() => EVENTS.find((e) => String(e.id) === String(id)), [id]);

  const [qty, setQty] = useState(1);
  const [form, setForm] = useState({
    fullName:  user?.name  || '',
    email:     user?.email || '',
    phone:     '',
    studentId: '',
  });
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);
  const [step, setStep]       = useState('idle'); // idle | paying | saving | done

  if (!event) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <h2>Event Not Found</h2>
        <button className="btn btn-primary" onClick={() => navigate('/explore')}>Back to Events</button>
      </div>
    );
  }

  const maxQty  = Math.min(event.availableTickets, 5);
  const subtotal = event.price * qty;
  const total    = subtotal;

  // ── Validation ──────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.email.trim())    e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.phone.trim())    e.phone = 'Phone number is required';
    else if (!/^\d{10}$/.test(form.phone.replace(/\s/g, ''))) e.phone = 'Enter a valid 10-digit phone number';
    if (!form.studentId.trim()) e.studentId = 'Student / Staff ID is required';
    return e;
  };

  // ── Submit handler ──────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    try {
      let paymentId = null;
      const bookingId = `BK-${Date.now().toString(36).toUpperCase()}`;

      // ── Step 1: Payment (skip if free) ─────────────────────
      if (total > 0) {
        setStep('paying');
        try {
          const result = await initiatePayment({
            amount:     total,
            eventTitle: event.title,
            userName:   form.fullName,
            userEmail:  form.email,
            qty,
          });
          paymentId = result.paymentId;
        } catch (payErr) {
          // User cancelled or payment failed
          setErrors({ general: payErr.message || 'Payment was not completed.' });
          setLoading(false);
          setStep('idle');
          return;
        }
      }

      // ── Step 2: Save booking to Supabase ───────────────────
      setStep('saving');
      const qrCodeData = JSON.stringify({
        bookingId,
        event:     event.title,
        attendee:  form.fullName,
        email:     form.email,
        qty,
        total:     total === 0 ? 'Free' : `₹${total}`,
        paymentId: paymentId || 'N/A',
      });

      if (user?.id) {
        const { error: bookingErr } = await createBooking({
          userId:      user.id,
          eventId:     event.id,
          fullName:    form.fullName,
          email:       form.email,
          phone:       form.phone,
          studentId:   form.studentId,
          qty,
          totalPrice:  total,
          paymentId,
          qrCodeData,
        });

        if (bookingErr) {
          console.error('Booking save error:', bookingErr);
          // Don't block — still show confirmation
        }
      }

      // ── Step 3: Send confirmation email ────────────────────
      sendBookingConfirmation({
        toEmail:   form.email,
        toName:    form.fullName,
        eventName: event.title,
        eventDate: new Date(event.date).toLocaleDateString('en-US', {
          weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
        }),
        venue:     event.venue,
        qty,
        total,
        bookingId,
      });

      // ── Step 4: Navigate to confirmation ──────────────────
      setLoading(false);
      setStep('done');

      if (onConfirm) {
        onConfirm({
          ...form,
          qty,
          total,
          event,
          bookingId,
          paymentId,
        });
      }
    } catch (err) {
      console.error('Booking error:', err);
      setErrors({ general: 'An unexpected error occurred. Please try again.' });
      setLoading(false);
      setStep('idle');
    }
  };

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => { const n = { ...er }; delete n[field]; return n; });
  };

  // ── Step labels ─────────────────────────────────────────────
  const stepLabel = () => {
    if (step === 'paying') return <><span className="spinner" /> Opening payment…</>;
    if (step === 'saving') return <><span className="spinner" /> Saving booking…</>;
    return total === 0 ? 'Confirm Booking — Free' : `Pay & Book — ₹${total}`;
  };

  return (
    <div className="book-tickets page-enter">
      <div className="container">
        <nav className="book-tickets__breadcrumb">
          <button className="event-detail__back-btn" onClick={() => navigate(`/events/${event.id}`)}>
            <span className="material-symbols-outlined">arrow_back</span>
            Back to Event
          </button>
        </nav>

        <div className="book-tickets__header">
          <h1 className="book-tickets__title">Book Tickets</h1>
          <p className="book-tickets__subtitle">
            Complete your registration for <strong>{event.title}</strong>
          </p>
        </div>

        <div className="book-tickets__grid">
          {/* Form */}
          <form className="book-tickets__form card" onSubmit={handleSubmit} noValidate>
            <h2 className="book-tickets__form-heading">Attendee Information</h2>

            {errors.general && (
              <div className="login-page__error-alert" role="alert" style={{ marginBottom: 16 }}>
                <span className="material-symbols-outlined">error</span>
                {errors.general}
              </div>
            )}

            <div className="book-tickets__form-grid">
              <div className="form-group">
                <label htmlFor="bt-name" className="form-label">Full Name</label>
                <input id="bt-name" className={`form-input ${errors.fullName ? 'error' : ''}`}
                  value={form.fullName} onChange={handleChange('fullName')} placeholder="John Doe" />
                {errors.fullName && <span className="form-error" role="alert">{errors.fullName}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="bt-email" className="form-label">Email Address</label>
                <input id="bt-email" type="email" className={`form-input ${errors.email ? 'error' : ''}`}
                  value={form.email} onChange={handleChange('email')} placeholder="you@gmail.com" />
                {errors.email && <span className="form-error" role="alert">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="bt-phone" className="form-label">Phone Number</label>
                <input id="bt-phone" type="tel" className={`form-input ${errors.phone ? 'error' : ''}`}
                  value={form.phone} onChange={handleChange('phone')} placeholder="9876543210" maxLength={10} />
                {errors.phone && <span className="form-error" role="alert">{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="bt-id" className="form-label">Student / Staff ID</label>
                <input id="bt-id" className={`form-input ${errors.studentId ? 'error' : ''}`}
                  value={form.studentId} onChange={handleChange('studentId')} placeholder="CS2021042" />
                {errors.studentId && <span className="form-error" role="alert">{errors.studentId}</span>}
              </div>
            </div>

            <hr className="divider" />

            <h2 className="book-tickets__form-heading">Ticket Selection</h2>
            <div className="book-tickets__qty-row">
              <span className="book-tickets__qty-label">Number of Tickets</span>
              <div className="book-tickets__qty-control">
                <button type="button" className="book-tickets__qty-btn" disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span className="book-tickets__qty-value">{qty}</span>
                <button type="button" className="book-tickets__qty-btn" disabled={qty >= maxQty}
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}>+</button>
              </div>
            </div>
            <p className="book-tickets__qty-note">Max {maxQty} tickets per person · {event.availableTickets} available</p>

            <hr className="divider" />

            {total > 0 && (
              <div className="book-tickets__payment-note">
                <span className="material-symbols-outlined">lock</span>
                Secure payment powered by Razorpay
              </div>
            )}

            <button
              type="submit"
              className="btn btn-secondary-action btn-lg book-tickets__submit"
              disabled={loading}
            >
              {stepLabel()}
            </button>
          </form>

          {/* Order Summary Sidebar */}
          <aside className="book-tickets__summary">
            <div className="book-tickets__summary-card card">
              <h3 className="book-tickets__summary-heading">Order Summary</h3>

              <div className="book-tickets__summary-event">
                {event.image ? (
                  <img src={event.image} alt={event.title} className="book-tickets__summary-img" />
                ) : (
                  <div className="book-tickets__summary-img-placeholder">
                    <span className="material-symbols-outlined">image</span>
                  </div>
                )}
                <div>
                  <strong>{event.title}</strong>
                  <p>{event.department}</p>
                </div>
              </div>

              <hr className="divider" style={{ margin: '12px 0' }} />

              <div className="book-tickets__summary-row">
                <span>Date</span>
                <span>{new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
              <div className="book-tickets__summary-row">
                <span>Time</span><span>{event.time}</span>
              </div>
              <div className="book-tickets__summary-row">
                <span>Venue</span><span>{event.venue}</span>
              </div>

              {/* Mini Map */}
              <div style={{ marginTop: 12, marginBottom: 4 }}>
                <VenueMap
                  lat={event.venue_lat || 13.1554}
                  lng={event.venue_lng || 80.1259}
                  venueName={event.venue}
                  height="160px"
                  zoom={15}
                  compact
                />
              </div>

              <hr className="divider" style={{ margin: '12px 0' }} />

              <div className="book-tickets__summary-row">
                <span>Tickets × {qty}</span>
                <span>{subtotal === 0 ? 'Free' : `₹${subtotal}`}</span>
              </div>

              <hr className="divider" style={{ margin: '12px 0' }} />

              <div className="book-tickets__summary-row book-tickets__summary-total">
                <span>Total</span>
                <span>{total === 0 ? 'Free' : `₹${total}`}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default BookTicketsPage;
