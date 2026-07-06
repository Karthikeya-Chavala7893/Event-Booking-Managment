import { useState, useEffect } from 'react';
import { DEPARTMENTS, CATEGORIES } from '../../data/events';
import './EventFormModal.css';

const EMPTY_FORM = {
  title: '', department: '', category: '', date: '', time: '',
  venue: '', price: 0, total_tickets: 100, available_tickets: 100,
  description: '', featured: false,
};

const EventFormModal = ({ isOpen, onClose, onSubmit, existingEvent, loading }) => {
  const [form, setForm]     = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // Pre-fill for edit mode
  useEffect(() => {
    if (existingEvent) {
      setForm({
        title:             existingEvent.title || '',
        department:        existingEvent.department || '',
        category:          existingEvent.category || '',
        date:              existingEvent.date ? existingEvent.date.split('T')[0] : '',
        time:              existingEvent.time || '',
        venue:             existingEvent.venue || '',
        price:             existingEvent.price ?? 0,
        total_tickets:     existingEvent.total_tickets || 100,
        available_tickets: existingEvent.available_tickets || 100,
        description:       existingEvent.description || '',
        featured:          existingEvent.featured || false,
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [existingEvent, isOpen]);

  if (!isOpen) return null;

  const deptOptions = DEPARTMENTS.filter((d) => d !== 'All Departments');
  const catOptions  = CATEGORIES.filter((c) => c !== 'All');

  const validate = () => {
    const e = {};
    if (!form.title.trim())      e.title      = 'Title is required';
    if (!form.department)        e.department = 'Department is required';
    if (!form.category)          e.category   = 'Category is required';
    if (!form.date)              e.date       = 'Date is required';
    if (!form.venue.trim())      e.venue      = 'Venue is required';
    if (form.total_tickets < 1)  e.total_tickets = 'Must be at least 1';
    return e;
  };

  const handleChange = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked
              : e.target.type === 'number'   ? Number(e.target.value)
              : e.target.value;
    setForm((f) => ({ ...f, [field]: val }));
    if (errors[field]) setErrors((er) => { const n = { ...er }; delete n[field]; return n; });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    // Build payload
    const payload = {
      ...form,
      date:  new Date(form.date).toISOString(),
      price: Number(form.price),
      total_tickets:     Number(form.total_tickets),
      available_tickets: existingEvent
        ? Number(form.available_tickets)
        : Number(form.total_tickets), // new event → available = total
    };

    onSubmit(payload);
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-box__header">
          <h2 className="modal-box__title">
            {existingEvent ? '✏️ Edit Event' : '➕ Create New Event'}
          </h2>
          <button className="modal-box__close" onClick={onClose} aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-box__body">
            <div className="efm-grid">

              {/* Title */}
              <div className="form-group efm-full">
                <label className="form-label">Event Title *</label>
                <input className={`form-input ${errors.title ? 'error' : ''}`}
                  placeholder="e.g. CodeStorm: Competitive Coding Challenge"
                  value={form.title} onChange={handleChange('title')} />
                {errors.title && <span className="form-error">{errors.title}</span>}
              </div>

              {/* Department */}
              <div className="form-group">
                <label className="form-label">Department *</label>
                <select className={`form-input ${errors.department ? 'error' : ''}`}
                  value={form.department} onChange={handleChange('department')}>
                  <option value="">Select department…</option>
                  {deptOptions.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                {errors.department && <span className="form-error">{errors.department}</span>}
              </div>

              {/* Category */}
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className={`form-input ${errors.category ? 'error' : ''}`}
                  value={form.category} onChange={handleChange('category')}>
                  <option value="">Select category…</option>
                  {catOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.category && <span className="form-error">{errors.category}</span>}
              </div>

              {/* Date */}
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input type="date" className={`form-input ${errors.date ? 'error' : ''}`}
                  value={form.date} onChange={handleChange('date')} />
                {errors.date && <span className="form-error">{errors.date}</span>}
              </div>

              {/* Time */}
              <div className="form-group">
                <label className="form-label">Time</label>
                <input className="form-input" placeholder="e.g. 09:00 AM – 06:00 PM"
                  value={form.time} onChange={handleChange('time')} />
              </div>

              {/* Venue */}
              <div className="form-group efm-full">
                <label className="form-label">Venue *</label>
                <input className={`form-input ${errors.venue ? 'error' : ''}`}
                  placeholder="e.g. Advanced Computing Lab, CSE Block"
                  value={form.venue} onChange={handleChange('venue')} />
                {errors.venue && <span className="form-error">{errors.venue}</span>}
              </div>

              {/* Price */}
              <div className="form-group">
                <label className="form-label">Ticket Price (₹)</label>
                <input type="number" min="0" className="form-input"
                  value={form.price} onChange={handleChange('price')} />
              </div>

              {/* Total Tickets */}
              <div className="form-group">
                <label className="form-label">Total Tickets *</label>
                <input type="number" min="1" className={`form-input ${errors.total_tickets ? 'error' : ''}`}
                  value={form.total_tickets} onChange={handleChange('total_tickets')} />
                {errors.total_tickets && <span className="form-error">{errors.total_tickets}</span>}
              </div>

              {/* Description */}
              <div className="form-group efm-full">
                <label className="form-label">Description</label>
                <textarea className="form-input efm-textarea" rows={4}
                  placeholder="Describe the event…"
                  value={form.description} onChange={handleChange('description')} />
              </div>

              {/* Featured */}
              <div className="form-group efm-full efm-checkbox-row">
                <input type="checkbox" id="efm-featured"
                  checked={form.featured} onChange={handleChange('featured')} />
                <label htmlFor="efm-featured">Mark as Featured Event</label>
              </div>

            </div>
          </div>

          {/* Footer */}
          <div className="modal-box__footer">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading
                ? <><span className="spinner" /> Saving…</>
                : existingEvent ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventFormModal;
