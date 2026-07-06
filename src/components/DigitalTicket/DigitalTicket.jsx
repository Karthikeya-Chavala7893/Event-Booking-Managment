import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import './DigitalTicket.css';

const DigitalTicket = ({ booking }) => {
  const canvasRef = useRef(null);

  const { event, fullName, email, phone, qty, total, bookingId, paymentId } = booking;

  // Generate QR code on canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    const qrData = JSON.stringify({
      bookingId,
      event:     event?.title,
      attendee:  fullName,
      email,
      qty,
      total:     total === 0 ? 'Free' : `₹${total}`,
      paymentId: paymentId || 'N/A',
    });

    QRCode.toCanvas(canvasRef.current, qrData, {
      width:  180,
      margin: 1,
      color:  { dark: '#1a1a2e', light: '#ffffff' },
    });
  }, [booking]);

  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="ticket-wrapper">
      {/* Ticket card */}
      <div className="ticket" id="digital-ticket">
        {/* Left strip */}
        <div className="ticket__strip">
          <span className="ticket__strip-text">CAMPUS EVENTS</span>
        </div>

        {/* Main body */}
        <div className="ticket__body">
          {/* Header */}
          <div className="ticket__header">
            <div className="ticket__logo">🎓</div>
            <div>
              <p className="ticket__org">CampusEvents</p>
              <h2 className="ticket__event-name">{event?.title}</h2>
              <p className="ticket__dept">{event?.department}</p>
            </div>
          </div>

          <div className="ticket__divider ticket__divider--dashed" />

          {/* Info grid */}
          <div className="ticket__info-grid">
            <div className="ticket__info-item">
              <span className="ticket__info-label">📅 Date</span>
              <span className="ticket__info-value">
                {event?.date
                  ? new Date(event.date).toLocaleDateString('en-IN', {
                      weekday: 'short', day: 'numeric', month: 'long', year: 'numeric',
                    })
                  : '—'}
              </span>
            </div>
            <div className="ticket__info-item">
              <span className="ticket__info-label">⏰ Time</span>
              <span className="ticket__info-value">{event?.time || '—'}</span>
            </div>
            <div className="ticket__info-item">
              <span className="ticket__info-label">📍 Venue</span>
              <span className="ticket__info-value">{event?.venue || '—'}</span>
            </div>
            <div className="ticket__info-item">
              <span className="ticket__info-label">👤 Attendee</span>
              <span className="ticket__info-value">{fullName}</span>
            </div>
            <div className="ticket__info-item">
              <span className="ticket__info-label">📧 Email</span>
              <span className="ticket__info-value">{email}</span>
            </div>
            <div className="ticket__info-item">
              <span className="ticket__info-label">🎟️ Tickets</span>
              <span className="ticket__info-value">{qty}</span>
            </div>
            <div className="ticket__info-item">
              <span className="ticket__info-label">💰 Total Paid</span>
              <span className="ticket__info-value ticket__info-value--price">
                {total === 0 ? 'Free' : `₹${total}`}
              </span>
            </div>
            {paymentId && (
              <div className="ticket__info-item">
                <span className="ticket__info-label">🔑 Payment ID</span>
                <span className="ticket__info-value ticket__info-value--mono">{paymentId}</span>
              </div>
            )}
          </div>

          <div className="ticket__divider ticket__divider--dashed" />

          {/* Bottom: booking ID + QR */}
          <div className="ticket__bottom">
            <div className="ticket__booking-id">
              <span className="ticket__info-label">Booking ID</span>
              <span className="ticket__booking-id-value">{bookingId}</span>
              <span className="ticket__valid-tag">✓ VALID</span>
            </div>

            <div className="ticket__qr-wrap">
              <canvas ref={canvasRef} className="ticket__qr-canvas" />
              <p className="ticket__qr-hint">Scan at venue entrance</p>
            </div>
          </div>
        </div>
      </div>

      {/* Download button (hidden on print) */}
      <button className="ticket__download-btn no-print" onClick={handleDownload}>
        <span className="material-symbols-outlined">download</span>
        Download Ticket (PDF)
      </button>
    </div>
  );
};

export default DigitalTicket;
