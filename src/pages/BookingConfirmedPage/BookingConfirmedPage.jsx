import { useNavigate } from 'react-router-dom';
import DigitalTicket from '../../components/DigitalTicket/DigitalTicket';
import './BookingConfirmedPage.css';

const BookingConfirmedPage = ({ booking }) => {
  const navigate = useNavigate();

  if (!booking) {
    return (
      <div className="confirmed page-enter">
        <div className="container confirmed__wrapper">
          <div className="confirmed__card card">
            <h2>No Booking Found</h2>
            <p style={{ color: 'var(--color-on-surface-variant)', marginBottom: 24 }}>
              It looks like you haven't completed a booking yet.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/explore')}>Browse Events</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="confirmed page-enter">
      <div className="container confirmed__wrapper">

        {/* Success banner */}
        <div className="confirmed__banner animate-scale-in">
          <div className="confirmed__icon-circle">
            <span className="material-symbols-outlined confirmed__check-icon">check_circle</span>
          </div>
          <div>
            <h1 className="confirmed__title">Booking Confirmed!</h1>
            <p className="confirmed__subtitle">
              Your tickets have been reserved. A confirmation email has been sent to{' '}
              <strong>{booking.email}</strong>.
            </p>
          </div>
        </div>

        {/* Digital Ticket with QR */}
        <DigitalTicket booking={booking} />

        {/* Actions */}
        <div className="confirmed__actions">
          <button
            className="btn btn-secondary-action btn-lg confirmed__action-btn"
            onClick={() => navigate('/my-tickets')}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>confirmation_number</span>
            View My Tickets
          </button>
          <button
            className="btn btn-outline confirmed__action-btn"
            onClick={() => navigate('/explore')}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>search</span>
            Explore More Events
          </button>
        </div>

      </div>
    </div>
  );
};

export default BookingConfirmedPage;
