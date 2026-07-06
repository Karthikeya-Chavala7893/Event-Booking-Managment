import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { EVENTS } from '../../data/events';
import VenueMap from '../../components/VenueMap/VenueMap';
import './EventDetailPage.css';

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
};

const getBorderColor = (color) => {
  const map = { blue: '#3755c3', green: '#059669', amber: '#D97706', red: '#DC2626', purple: '#7C3AED' };
  return map[color] || '#64748B';
};

const getCategoryChip = (color) => {
  const map = { blue: 'chip-blue', green: 'chip-green', amber: 'chip-amber', red: 'chip-red', purple: 'chip-purple' };
  return map[color] || 'chip-gray';
};

const EventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const event = useMemo(() => EVENTS.find(e => String(e.id) === String(id)), [id]);

  if (!event) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <span className="material-symbols-outlined" style={{ fontSize: 64, color: 'var(--color-outline-variant)' }}>error</span>
        <h2 style={{ marginTop: 16 }}>Event Not Found</h2>
        <p style={{ color: 'var(--color-on-surface-variant)', marginBottom: 24 }}>This event doesn't exist or has been removed.</p>
        <button className="btn btn-primary" onClick={() => navigate('/explore')}>Back to Events</button>
      </div>
    );
  }

  const isSoldOut = event.availableTickets === 0;
  const isLimited = event.availableTickets > 0 && event.availableTickets <= 20;
  const percentBooked = Math.round(((event.totalTickets - event.availableTickets) / event.totalTickets) * 100);

  return (
    <div className="event-detail page-enter">
      {/* Breadcrumb */}
      <div className="container">
        <nav className="event-detail__breadcrumb" aria-label="Breadcrumb">
          <button className="event-detail__back-btn" onClick={() => navigate('/explore')}>
            <span className="material-symbols-outlined">arrow_back</span>
            Back to Events
          </button>
        </nav>
      </div>

      {/* Hero Banner */}
      <div className="event-detail__hero" style={{ '--accent': getBorderColor(event.categoryColor) }}>
        {event.image ? (
          <img src={event.image} alt={event.title} className="event-detail__hero-img" />
        ) : (
          <div className="event-detail__hero-placeholder">
            <span className="material-symbols-outlined">image</span>
          </div>
        )}
        <div className="event-detail__hero-overlay" />
        <div className="container event-detail__hero-content">
          <span className={`chip ${getCategoryChip(event.categoryColor)}`}>{event.category}</span>
          <h1 className="event-detail__title">{event.title}</h1>
          <p className="event-detail__dept">{event.department}</p>
        </div>
      </div>

      <div className="container">
        <div className="event-detail__grid">
          {/* Main Content */}
          <div className="event-detail__main">
            {/* Quick Info Cards */}
            <div className="event-detail__info-cards">
              <div className="event-detail__info-card">
                <span className="material-symbols-outlined event-detail__info-card-icon">calendar_today</span>
                <div>
                  <span className="event-detail__info-card-label">Date</span>
                  <span className="event-detail__info-card-value">{formatDate(event.date)}</span>
                </div>
              </div>
              <div className="event-detail__info-card">
                <span className="material-symbols-outlined event-detail__info-card-icon">schedule</span>
                <div>
                  <span className="event-detail__info-card-label">Time</span>
                  <span className="event-detail__info-card-value">{event.time}</span>
                </div>
              </div>
              <div className="event-detail__info-card">
                <span className="material-symbols-outlined event-detail__info-card-icon">location_on</span>
                <div>
                  <span className="event-detail__info-card-label">Venue</span>
                  <span className="event-detail__info-card-value">{event.venue}</span>
                </div>
              </div>
            </div>

            {/* About */}
            <section className="event-detail__section" aria-labelledby="about-heading">
              <h2 id="about-heading" className="event-detail__section-title">About the Event</h2>
              <p className="event-detail__description">{event.description}</p>
              <p className="event-detail__description">
                Expect keynote speeches from industry leaders, hands-on workshops in cloud computing, and the annual showcase finale. Whether you're a seasoned professional or a curious freshman, this event offers a unique platform to network and learn.
              </p>
            </section>

            {/* Tags */}
            <section className="event-detail__section">
              <h3 className="event-detail__section-subtitle">Topics & Tags</h3>
              <div className="event-detail__tags">
                {event.tags.map(tag => (
                  <span key={tag} className="chip chip-navy">{tag}</span>
                ))}
              </div>
            </section>

            {/* Location Map */}
            <section className="event-detail__section" aria-labelledby="location-heading">
              <h2 id="location-heading" className="event-detail__section-title">Location</h2>
              <div className="event-detail__map-card card">
                {/* Interactive OpenStreetMap via react-leaflet */}
                <VenueMap
                  lat={event.venue_lat || 13.1554}
                  lng={event.venue_lng || 80.1259}
                  venueName={event.venue}
                  height="300px"
                />
                <div className="event-detail__map-info">
                  <div className="event-detail__map-venue">
                    <span className="material-symbols-outlined event-detail__map-icon">location_on</span>
                    <div>
                      <h4>{event.venue}</h4>
                      <p>University Campus · 13.1554° N, 80.1259° E</p>
                    </div>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${event.venue_lat || 13.1554},${event.venue_lng || 80.1259}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>directions</span>
                    Get Directions
                  </a>
                </div>
              </div>
            </section>

            {/* Organizer */}
            <section className="event-detail__section" aria-labelledby="organizer-heading">
              <h2 id="organizer-heading" className="event-detail__section-title">Presented By</h2>
              <div className="event-detail__organizer card">
                <div className="event-detail__organizer-avatar">
                  {event.organizer.charAt(0)}
                </div>
                <div className="event-detail__organizer-info">
                  <strong>{event.organizer}</strong>
                  <p>{event.department}</p>
                  <button className="btn btn-ghost btn-sm" style={{ padding: '4px 0' }}>
                    View Organizer Profile →
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="event-detail__sidebar">
            <div className="event-detail__booking-card card">
              {/* Price */}
              <div className="event-detail__booking-header">
                <span className="event-detail__booking-type">Single Entry</span>
                <div className="event-detail__price-row">
                  <span className="event-detail__price">
                    {event.price === 0 ? 'Free' : `₹${event.price}`}
                  </span>
                  {event.price > 0 && (
                    <span className="event-detail__price-note">Tax included</span>
                  )}
                </div>
              </div>

              <hr className="divider" style={{ margin: '16px 0' }} />

              {/* Availability */}
              <div className="event-detail__availability">
                <div className="event-detail__avail-header">
                  <span className="event-detail__avail-label">Availability</span>
                  <span className={`event-detail__avail-status ${isSoldOut ? 'sold-out' : isLimited ? 'limited' : 'open'}`}>
                    <span className={`status-dot ${isSoldOut ? 'sold-out' : isLimited ? 'limited' : 'active'}`} />
                    {isSoldOut ? 'Sold Out' : isLimited ? 'Limited' : 'Open'}
                  </span>
                </div>
                <div className="event-detail__avail-bar">
                  <div className="event-detail__avail-fill" style={{ width: `${percentBooked}%` }} />
                </div>
                <div className="event-detail__avail-text">
                  <span>{event.availableTickets} of {event.totalTickets} remaining</span>
                  <span>{percentBooked}% booked</span>
                </div>
              </div>

              <p className="event-detail__booking-note">
                Secure your spot today. Registration closes soon.
              </p>

              {/* Actions */}
              <button
                className={`btn ${isSoldOut ? 'btn-outline' : 'btn-secondary-action'} btn-lg event-detail__book-btn`}
                onClick={() => !isSoldOut && navigate(`/book/${event.id}`)}
                disabled={isSoldOut}
                id="book-now-btn"
              >
                {isSoldOut ? 'Sold Out' : 'Book Tickets'}
              </button>
              <button className="btn btn-outline event-detail__save-btn">
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>bookmark_border</span>
                Save Event
              </button>
              <button className="btn btn-ghost event-detail__share-btn">
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>share</span>
                Share Event
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;
