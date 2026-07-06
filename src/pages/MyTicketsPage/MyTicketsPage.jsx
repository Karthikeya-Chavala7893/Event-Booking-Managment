import { useNavigate } from 'react-router-dom';
import { EVENTS } from '../../data/events';
import './MyTicketsPage.css';

const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const MyTicketsPage = () => {
  const navigate = useNavigate();

  // Mock bookings using event data
  const mockBookings = EVENTS.slice(0, 3).map((event, i) => ({
    id: `BK-${i + 1}`,
    qty: i === 0 ? 2 : 1,
    total: event.price * (i === 0 ? 2 : 1),
    status: 'confirmed',
    event,
  }));

  const upcoming = mockBookings;
  const past = [];

  const renderTicketCard = (b, isPast = false) => (
    <article key={b.id} className={`my-tickets__ticket card ${isPast ? 'my-tickets__ticket--past' : ''}`}>
      {b.event?.image ? (
        <img src={b.event.image} alt={b.event.title} className="my-tickets__ticket-img" />
      ) : (
        <div className="my-tickets__ticket-img-placeholder">
          <span className="material-symbols-outlined">image</span>
        </div>
      )}
      <div className="my-tickets__ticket-body">
        <div className="my-tickets__ticket-top">
          <span className={`chip ${isPast ? 'chip-gray' : 'chip-green'}`}>
            {isPast ? 'Attended' : 'Confirmed'}
          </span>
          <span className="my-tickets__ticket-qty">{b.qty} ticket{b.qty > 1 ? 's' : ''}</span>
        </div>
        <h3 className="my-tickets__ticket-title">{b.event?.title}</h3>
        <p className="my-tickets__ticket-dept">{b.event?.department}</p>
        {!isPast && (
          <div className="my-tickets__ticket-info">
            <span><span className="material-symbols-outlined" style={{ fontSize: 14 }}>calendar_today</span> {formatDate(b.event?.date)}</span>
            <span><span className="material-symbols-outlined" style={{ fontSize: 14 }}>schedule</span> {b.event?.time}</span>
            <span><span className="material-symbols-outlined" style={{ fontSize: 14 }}>location_on</span> {b.event?.venue}</span>
          </div>
        )}
      </div>
      <div className="my-tickets__ticket-right">
        <div className="my-tickets__ticket-price">
          <span>{b.total === 0 ? 'Free' : `₹${b.total}`}</span>
        </div>
        {!isPast && (
          <button className="btn btn-outline btn-sm my-tickets__view-btn" onClick={() => navigate(`/events/${b.event.id}`)}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>visibility</span>
            View Event
          </button>
        )}
      </div>
    </article>
  );

  return (
    <div className="my-tickets page-enter">
      <div className="container">
        <div className="my-tickets__header">
          <h1 className="my-tickets__title">My Tickets</h1>
          <p className="my-tickets__subtitle">Your upcoming and past event registrations</p>
        </div>

        {upcoming.length === 0 && past.length === 0 ? (
          <div className="my-tickets__empty">
            <span className="material-symbols-outlined my-tickets__empty-icon">confirmation_number</span>
            <h3>No Tickets Yet</h3>
            <p>When you book an event, your tickets will appear here.</p>
            <button className="btn btn-primary" onClick={() => navigate('/explore')}>Browse Events</button>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <section className="my-tickets__section">
                <h2 className="my-tickets__section-title">
                  <span className="status-dot active" /> Upcoming ({upcoming.length})
                </h2>
                <div className="my-tickets__list">
                  {upcoming.map((b) => renderTicketCard(b, false))}
                </div>
              </section>
            )}

            {past.length > 0 && (
              <section className="my-tickets__section">
                <h2 className="my-tickets__section-title">
                  <span className="status-dot" style={{ background: 'var(--color-outline)' }} /> Past ({past.length})
                </h2>
                <div className="my-tickets__list">
                  {past.map((b) => renderTicketCard(b, true))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyTicketsPage;
