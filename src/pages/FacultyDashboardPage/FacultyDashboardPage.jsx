import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getEventsWithStats, getDashboardStats, createEvent, updateEvent, deleteEvent } from '../../services/eventService';
import { sendNotification } from '../../services/emailService';
import EventFormModal from '../../components/EventFormModal/EventFormModal';
import ConfirmModal from '../../components/ConfirmModal/ConfirmModal';
import './FacultyDashboardPage.css';

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

const categoryColorMap = {
  Technology: 'blue', Seminar: 'purple', Workshop: 'amber',
  Cultural: 'amber', Sports: 'green', Lecture: 'green',
};

// ── Pure SVG Donut / Pie Chart ─────────────────────────────────────
const COLORS = ['#3755C3', '#059669', '#D97706', '#7C3AED', '#DC2626', '#0891B2'];

const PieChart = ({ events }) => {
  const total = events.reduce((s, e) => s + (e.ticketsSold || 0), 0);
  if (total === 0) return (
    <div className="faculty__pie-empty">
      <span className="material-symbols-outlined">pie_chart</span>
      <p>No booking data yet</p>
    </div>
  );

  let cumulative = 0;
  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const r  = 72;
  const inner = 42; // inner radius for donut

  const slices = events
    .filter((e) => (e.ticketsSold || 0) > 0)
    .map((e, i) => {
      const pct   = (e.ticketsSold || 0) / total;
      const start = cumulative;
      cumulative += pct;
      return { event: e, pct, start, color: COLORS[i % COLORS.length] };
    });

  const polarToXY = (cx, cy, r, pct) => {
    const angle = pct * 2 * Math.PI - Math.PI / 2;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const describeArc = (cx, cy, r, inner, startPct, endPct) => {
    const s1 = polarToXY(cx, cy, r, startPct);
    const e1 = polarToXY(cx, cy, r, endPct);
    const s2 = polarToXY(cx, cy, inner, endPct);
    const e2 = polarToXY(cx, cy, inner, startPct);
    const large = endPct - startPct > 0.5 ? 1 : 0;

    return [
      `M ${s1.x} ${s1.y}`,
      `A ${r} ${r} 0 ${large} 1 ${e1.x} ${e1.y}`,
      `L ${s2.x} ${s2.y}`,
      `A ${inner} ${inner} 0 ${large} 0 ${e2.x} ${e2.y}`,
      'Z',
    ].join(' ');
  };

  return (
    <div className="faculty__pie-wrap">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices.map((s, i) => (
          <path
            key={i}
            d={describeArc(cx, cy, r, inner, s.start, s.start + s.pct)}
            fill={s.color}
            stroke="white"
            strokeWidth="2"
            className="faculty__pie-slice"
          >
            <title>{s.event.title}: {s.event.ticketsSold} tickets ({Math.round(s.pct * 100)}%)</title>
          </path>
        ))}
        {/* Center label */}
        <text x={cx} y={cy - 6} textAnchor="middle" fontSize="22" fontWeight="700" fill="#1a1a2e">{total}</text>
        <text x={cx} y={cy + 14} textAnchor="middle" fontSize="10" fill="#6b7280">TOTAL SOLD</text>
      </svg>

      {/* Legend */}
      <div className="faculty__pie-legend">
        {slices.map((s, i) => (
          <div key={i} className="faculty__pie-legend-item">
            <span className="faculty__pie-dot" style={{ background: s.color }} />
            <span className="faculty__pie-legend-name">{s.event.title}</span>
            <span className="faculty__pie-legend-pct">{Math.round(s.pct * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Main Component ─────────────────────────────────────────────────
const FacultyDashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [events,  setEvents]  = useState([]);
  const [stats,   setStats]   = useState({ totalEvents: 0, totalSold: 0, totalRevenue: 0, avgOccupancy: 0 });
  const [filter,  setFilter]  = useState('all');
  const [loading, setLoading] = useState(true);
  const [modalLoading, setModalLoading] = useState(false);
  const [notifyLoading, setNotifyLoading] = useState(null); // eventId being notified

  // Modals
  const [showForm,    setShowForm]    = useState(false);
  const [editTarget,  setEditTarget]  = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  // ── Fetch ───────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [evRes, stRes] = await Promise.all([getEventsWithStats(), getDashboardStats()]);
    if (evRes.data) setEvents(evRes.data);
    if (stRes.data) setStats(stRes.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Toast helper ────────────────────────────────────────────
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Create / Update event ────────────────────────────────────
  const handleFormSubmit = async (payload) => {
    setModalLoading(true);
    let res;
    if (editTarget) {
      res = await updateEvent(editTarget.id, payload);
    } else {
      res = await createEvent(payload, user?.id);
    }
    setModalLoading(false);
    if (res.error) { showToast('Error: ' + res.error.message, 'error'); return; }
    setShowForm(false);
    setEditTarget(null);
    showToast(editTarget ? 'Event updated!' : 'Event created!');
    fetchAll();
  };

  // ── Delete event ─────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setModalLoading(true);
    const { error } = await deleteEvent(deleteTarget.id);
    setModalLoading(false);
    if (error) { showToast('Error: ' + error.message, 'error'); return; }
    setShowConfirm(false);
    setDeleteTarget(null);
    showToast('Event deleted.');
    fetchAll();
  };

  // ── Notify all attendees of an event ─────────────────────────
  const handleNotify = async (event) => {
    setNotifyLoading(event.id);
    const attendees = event.bookings || [];
    if (!attendees.length) {
      showToast('No attendees to notify.', 'info');
      setNotifyLoading(null);
      return;
    }

    let sent = 0;
    for (const b of attendees) {
      if (!b.email) continue;
      await sendNotification({
        toEmail:   b.email,
        toName:    b.full_name || 'Attendee',
        eventName: event.title,
        message:   `Important update regarding ${event.title} on ${formatDate(event.date)} at ${event.venue}. Please check your campus portal for the latest information.`,
      });
      sent++;
    }
    setNotifyLoading(null);
    showToast(`Notification sent to ${sent} attendee(s).`);
  };

  // ── Filter ───────────────────────────────────────────────────
  const filtered = filter === 'all' ? events
    : filter === 'active'  ? events.filter((e) => (e.available_tickets || 0) > 0)
    : events.filter((e) => (e.available_tickets || 0) === 0);

  return (
    <div className="faculty page-enter">
      <div className="container">

        {/* Header */}
        <div className="faculty__header">
          <div>
            <h1 className="faculty__title">Faculty Dashboard</h1>
            <p className="faculty__subtitle">Welcome back, {user?.name || 'Faculty'}</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setEditTarget(null); setShowForm(true); }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
            Create Event
          </button>
        </div>

        {/* Stats Cards */}
        <div className="faculty__stats">
          {[
            { icon: 'event',               label: 'Total Events',  value: stats.totalEvents,                   color: 'blue'   },
            { icon: 'confirmation_number', label: 'Tickets Sold',  value: stats.totalSold,                     color: 'green'  },
            { icon: 'payments',            label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, color: 'amber'  },
            { icon: 'analytics',           label: 'Avg Occupancy', value: `${stats.avgOccupancy}%`,            color: 'purple' },
          ].map((s) => (
            <div key={s.label} className="faculty__stat-card card">
              <div className={`faculty__stat-icon faculty__stat-icon--${s.color}`}>
                <span className="material-symbols-outlined">{s.icon}</span>
              </div>
              <div>
                <span className="faculty__stat-value">{loading ? '…' : s.value}</span>
                <span className="faculty__stat-label">{s.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Pie Chart + Table Layout */}
        <div className="faculty__analytics-row">

          {/* Pie Chart */}
          <div className="faculty__chart-card card">
            <h2 className="faculty__chart-title">
              <span className="material-symbols-outlined">donut_large</span>
              Booking Distribution
            </h2>
            {loading ? (
              <div className="faculty__pie-empty"><span className="spinner" style={{ borderTopColor: '#3755C3' }} /> Loading…</div>
            ) : (
              <PieChart events={events} />
            )}
          </div>

          {/* Recent Activity */}
          <div className="faculty__activity-card card">
            <h2 className="faculty__chart-title">
              <span className="material-symbols-outlined">timeline</span>
              Quick Stats
            </h2>
            <div className="faculty__quick-stats">
              {events.slice(0, 5).map((ev) => {
                const pct = ev.total_tickets > 0
                  ? Math.round(((ev.ticketsSold || 0) / ev.total_tickets) * 100) : 0;
                return (
                  <div key={ev.id} className="faculty__quick-item">
                    <div className="faculty__quick-header">
                      <span className="faculty__quick-name">{ev.title}</span>
                      <span className="faculty__quick-pct">{pct}%</span>
                    </div>
                    <div className="faculty__mini-bar">
                      <div className="faculty__mini-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="faculty__quick-sub">
                      {ev.ticketsSold || 0} / {ev.total_tickets} sold · ₹{(ev.revenue || 0).toLocaleString()}
                    </div>
                  </div>
                );
              })}
              {events.length === 0 && !loading && (
                <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 13 }}>No events yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Event Management Table */}
        <div className="faculty__table-section card">
          <div className="faculty__table-header">
            <h2 className="faculty__table-title">Event Management</h2>
            <div className="faculty__table-filters">
              {['all', 'active', 'sold-out'].map((f) => (
                <button key={f}
                  className={`faculty__table-filter ${filter === f ? 'active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f === 'all' ? 'All' : f === 'active' ? 'Active' : 'Sold Out'}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div style={{ padding: 40, textAlign: 'center' }}>
              <span className="spinner" style={{ borderTopColor: '#3755C3', width: 28, height: 28, borderWidth: 3 }} />
            </div>
          ) : (
            <div className="faculty__table-wrap">
              <table className="faculty__table">
                <thead>
                  <tr>
                    <th>Event</th><th>Date</th><th>Category</th>
                    <th>Tickets</th><th>Revenue</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--color-on-surface-variant)' }}>
                        No events found.
                      </td>
                    </tr>
                  ) : filtered.map((event) => {
                    const sold     = event.ticketsSold || 0;
                    const pct      = event.total_tickets > 0 ? Math.round(sold / event.total_tickets * 100) : 0;
                    const isSoldOut = (event.available_tickets || 0) === 0;
                    const isLimited = (event.available_tickets || 0) > 0 && (event.available_tickets || 0) <= 20;
                    const catColor  = categoryColorMap[event.category] || 'gray';

                    return (
                      <tr key={event.id}>
                        <td>
                          <div className="faculty__event-cell">
                            <div>
                              <strong>{event.title}</strong>
                              <span>{event.department}</span>
                            </div>
                          </div>
                        </td>
                        <td>{formatDate(event.date)}</td>
                        <td><span className={`chip chip-${catColor}`}>{event.category}</span></td>
                        <td>
                          <div className="faculty__progress-cell">
                            <span>{sold}/{event.total_tickets}</span>
                            <div className="faculty__mini-bar">
                              <div className="faculty__mini-fill" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className="faculty__revenue">₹{(event.revenue || 0).toLocaleString()}</td>
                        <td>
                          <span className={`chip ${isSoldOut ? 'chip-red' : isLimited ? 'chip-amber' : 'chip-green'}`}>
                            {isSoldOut ? 'Sold Out' : isLimited ? 'Limited' : 'Open'}
                          </span>
                        </td>
                        <td>
                          <div className="faculty__actions-cell">
                            <button className="btn btn-ghost btn-sm" title="View"
                              onClick={() => navigate(`/events/${event.id}`)}>
                              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>visibility</span>
                            </button>
                            <button className="btn btn-ghost btn-sm" title="Edit"
                              onClick={() => { setEditTarget(event); setShowForm(true); }}>
                              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit</span>
                            </button>
                            <button
                              className="btn btn-ghost btn-sm" title="Notify Attendees"
                              disabled={notifyLoading === event.id}
                              onClick={() => handleNotify(event)}
                            >
                              {notifyLoading === event.id
                                ? <span className="spinner" style={{ width: 14, height: 14 }} />
                                : <span className="material-symbols-outlined" style={{ fontSize: 16 }}>notifications</span>
                              }
                            </button>
                            <button className="btn btn-ghost btn-sm faculty__delete-btn" title="Delete"
                              onClick={() => { setDeleteTarget(event); setShowConfirm(true); }}>
                              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ── Modals ── */}
      <EventFormModal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditTarget(null); }}
        onSubmit={handleFormSubmit}
        existingEvent={editTarget}
        loading={modalLoading}
      />

      <ConfirmModal
        isOpen={showConfirm}
        title="Delete Event"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => { setShowConfirm(false); setDeleteTarget(null); }}
        loading={modalLoading}
      />

      {/* Toast Notification */}
      {toast && (
        <div className={`faculty__toast faculty__toast--${toast.type}`}>
          <span className="material-symbols-outlined">
            {toast.type === 'error' ? 'error' : toast.type === 'info' ? 'info' : 'check_circle'}
          </span>
          {toast.msg}
        </div>
      )}
    </div>
  );
};

export default FacultyDashboardPage;
