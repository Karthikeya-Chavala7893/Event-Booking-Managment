import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import './EventCard.css';

const getCategoryColor = (color) => {
  const map = {
    blue: 'chip-blue',
    green: 'chip-green',
    amber: 'chip-amber',
    red: 'chip-red',
    purple: 'chip-purple',
    gray: 'chip-gray',
  };
  return map[color] || 'chip-gray';
};

const getBorderColor = (color) => {
  const map = {
    blue: '#3755c3',
    green: '#059669',
    amber: '#D97706',
    red: '#DC2626',
    purple: '#7C3AED',
    gray: '#64748B',
  };
  return map[color] || '#64748B';
};

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const EventCard = ({ event, isSaved = false, onToggleSave }) => {
  const navigate = useNavigate();

  const isSoldOut = event.availableTickets === 0;
  const isLimited = event.availableTickets > 0 && event.availableTickets <= 20;
  const borderColor = getBorderColor(event.categoryColor);

  const handleClick = () => {
    navigate(`/events/${event.id}`);
  };

  const handleBookClick = (e) => {
    e.stopPropagation();
    if (!isSoldOut) navigate(`/events/${event.id}`);
  };

  return (
    <article
      className="event-card card animate-fade-in"
      style={{ '--accent-color': borderColor }}
      onClick={handleClick}
      tabIndex="0"
      role="button"
      aria-label={`View details for ${event.title}`}
      onKeyDown={e => e.key === 'Enter' && handleClick()}
    >
      {/* Top accent bar */}
      <div className="event-card__accent-bar" />

      {/* Image */}
      <div className="event-card__image-wrapper">
        {event.image ? (
          <img src={event.image} alt={event.title} className="event-card__image" />
        ) : (
          <div className="event-card__image-placeholder">
            <span className="material-symbols-outlined">image</span>
          </div>
        )}
        {/* Save button */}
        {onToggleSave && (
          <button
            className={`event-card__save-btn ${isSaved ? 'saved' : ''}`}
            onClick={(e) => { e.stopPropagation(); onToggleSave(event.id); }}
            aria-label={isSaved ? 'Remove from saved' : 'Save event'}
            title={isSaved ? 'Remove from saved' : 'Save event'}
          >
            <span className="material-symbols-outlined">
              {isSaved ? 'bookmark' : 'bookmark_border'}
            </span>
          </button>
        )}
        {/* Status badge */}
        {isSoldOut && (
          <span className="event-card__sold-out-badge">Sold Out</span>
        )}
        {event.featured && !isSoldOut && (
          <span className="event-card__featured-badge">Featured</span>
        )}
      </div>

      {/* Content */}
      <div className="event-card__body">
        {/* Category */}
        <div className="event-card__meta-row">
          <span className={`chip ${getCategoryColor(event.categoryColor)}`}>
            {event.category}
          </span>
        </div>

        {/* Title */}
        <h3 className="event-card__title">{event.title}</h3>
        <p className="event-card__dept">{event.department}</p>

        {/* Date & Time */}
        <div className="event-card__info-row">
          <div className="event-card__info-item">
            <span className="material-symbols-outlined event-card__info-icon" aria-hidden="true">
              calendar_today
            </span>
            <span>{formatDate(event.date)}</span>
          </div>
          <div className="event-card__info-item">
            <span className="material-symbols-outlined event-card__info-icon" aria-hidden="true">
              schedule
            </span>
            <span>{event.time}</span>
          </div>
        </div>

        <div className="event-card__info-item event-card__venue">
          <span className="material-symbols-outlined event-card__info-icon" aria-hidden="true">
            location_on
          </span>
          <span>{event.venue}</span>
        </div>

        <hr className="divider" style={{ margin: '12px 0' }} />

        {/* Footer */}
        <div className="event-card__footer">
          <div>
            <span className="event-card__price">
              {event.price === 0 ? 'Free' : `₹${event.price}`}
            </span>
            <div className={`event-card__availability ${isLimited ? 'limited' : isSoldOut ? 'sold-out' : ''}`}>
              {isSoldOut
                ? 'No tickets left'
                : isLimited
                  ? `Only ${event.availableTickets} left!`
                  : `${event.availableTickets} tickets available`
              }
            </div>
          </div>
          <button
            className={`btn ${isSoldOut ? 'btn-outline' : 'btn-secondary-action'} btn-sm event-card__cta`}
            onClick={handleBookClick}
            disabled={isSoldOut}
            aria-label={isSoldOut ? 'Sold out' : `Book tickets for ${event.title}`}
          >
            {isSoldOut ? 'Sold Out' : 'Book Now'}
          </button>
        </div>
      </div>
    </article>
  );
};

export default memo(EventCard);
