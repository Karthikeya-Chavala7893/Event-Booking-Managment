import { useState, useMemo } from 'react';
import EventCard from '../../components/EventCard/EventCard';
import { EVENTS, CATEGORIES, DEPARTMENTS } from '../../data/events';
import './ExplorePage.css';

const ExplorePage = () => {
  // ── Filter / search state ─────────────────────────
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [sortBy, setSortBy] = useState('date');
  const [savedEventIds, setSavedEventIds] = useState([]);

  // ── Toggle save/unsave ────────────────────────────
  const handleToggleSave = (eventId) => {
    setSavedEventIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  // ── Filter & Sort ─────────────────────────────────
  const filtered = useMemo(() => {
    let result = [...EVENTS];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.tags?.some(t => t.toLowerCase().includes(q))
      );
    }

    if (selectedCategory !== 'All') {
      result = result.filter(e => e.category === selectedCategory);
    }

    if (selectedDept !== 'All Departments') {
      result = result.filter(e => e.department === selectedDept);
    }

    return result;
  }, [search, selectedCategory, selectedDept]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (sortBy === 'date') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'availability') return b.availableTickets - a.availableTickets;
      return 0;
    });
  }, [filtered, sortBy]);

  const featuredEvents = EVENTS.filter(e => e.featured);

  // ── Computed stats ────────────────────────────────
  const totalEventsCount = EVENTS.length;
  const uniqueDepts = new Set(EVENTS.map(e => e.department)).size;
  const freeEventsCount = EVENTS.filter(e => e.price === 0).length;

  // ── Clear filters ─────────────────────────────────
  const handleClearFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setSelectedDept('All Departments');
  };

  return (
    <div className="explore-page">
      {/* Hero Banner */}
      <section className="explore-page__hero" aria-labelledby="hero-title">
        <div className="container explore-page__hero-inner">
          <div className="explore-page__hero-content animate-slide-up">
            <span className="chip chip-blue explore-page__hero-chip">Innovation Summit 2024</span>
            <h1 id="hero-title" className="explore-page__hero-title">
              Discover Your Next<br />Academic Journey
            </h1>
            <p className="explore-page__hero-desc">
              Join the brightest minds from across the globe for symposiums on sustainable technology, ethics, and cultural excellence.
            </p>
            <div className="explore-page__hero-search">
              <span className="material-symbols-outlined explore-page__search-icon" aria-hidden="true">search</span>
              <input
                type="search"
                id="event-search"
                className="explore-page__search-input"
                placeholder="Search events, departments, topics..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                aria-label="Search events"
              />
              {search && (
                <button
                  className="explore-page__search-clear"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              )}
            </div>
          </div>
          <div className="explore-page__hero-stats" aria-label="Quick stats">
            <div className="explore-page__stat">
              <span className="explore-page__stat-num">{totalEventsCount}</span>
              <span className="explore-page__stat-label">Events</span>
            </div>
            <div className="explore-page__stat-sep" />
            <div className="explore-page__stat">
              <span className="explore-page__stat-num">{uniqueDepts}</span>
              <span className="explore-page__stat-label">Departments</span>
            </div>
            <div className="explore-page__stat-sep" />
            <div className="explore-page__stat">
              <span className="explore-page__stat-num">{freeEventsCount}</span>
              <span className="explore-page__stat-label">Free Events</span>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        {/* Featured Events — only when no filters are active */}
        {!search && selectedCategory === 'All' && selectedDept === 'All Departments' && featuredEvents.length > 0 && (
          <section className="explore-page__featured" aria-labelledby="featured-heading">
            <div className="explore-page__section-header">
              <h2 id="featured-heading" className="explore-page__section-title">Featured Events</h2>
              <p className="explore-page__section-sub">Handpicked highlights of the academic season</p>
            </div>
            <div className="explore-page__featured-grid">
              {featuredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isSaved={savedEventIds.includes(event.id)}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          </section>
        )}

        {/* Filters & All Events */}
        <section className="explore-page__all" aria-labelledby="discover-heading">
          <div className="explore-page__section-header">
            <h2 id="discover-heading" className="explore-page__section-title">Discover Events</h2>
            <p className="explore-page__section-sub">Filter through the department's finest academic and social gatherings</p>
          </div>

          {/* Filter Bar */}
          <div className="explore-page__filters" role="search" aria-label="Filter events">
            {/* Category chips */}
            <div className="explore-page__cat-chips" role="group" aria-label="Filter by category">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className={`explore-page__cat-chip ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={selectedCategory === cat}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="explore-page__filter-row">
              {/* Department filter */}
              <div className="form-group explore-page__filter-group">
                <label htmlFor="dept-filter" className="form-label">Department</label>
                <div className="explore-page__select-wrapper">
                  <select
                    id="dept-filter"
                    className="form-select explore-page__select"
                    value={selectedDept}
                    onChange={e => setSelectedDept(e.target.value)}
                  >
                    {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                  <span className="material-symbols-outlined explore-page__select-icon" aria-hidden="true">expand_more</span>
                </div>
              </div>
              {/* Sort filter */}
              <div className="form-group explore-page__filter-group">
                <label htmlFor="sort-filter" className="form-label">Sort By</label>
                <div className="explore-page__select-wrapper">
                  <select
                    id="sort-filter"
                    className="form-select explore-page__select"
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                  >
                    <option value="date">Date (Earliest)</option>
                    <option value="price-asc">Price (Low to High)</option>
                    <option value="price-desc">Price (High to Low)</option>
                    <option value="availability">Most Available</option>
                  </select>
                  <span className="material-symbols-outlined explore-page__select-icon" aria-hidden="true">expand_more</span>
                </div>
              </div>
            </div>
          </div>

          {/* Results count */}
          <p className="explore-page__results-count" aria-live="polite">
            {sorted.length === 0
              ? 'No events found'
              : `${sorted.length} event${sorted.length !== 1 ? 's' : ''} found`}
            {search && ` for "${search}"`}
          </p>

          {/* Event Grid */}
          {sorted.length > 0 && (
            <div className="explore-page__grid" role="list" aria-label="Events list">
              {sorted.map(event => (
                <div key={event.id} role="listitem">
                  <EventCard
                    event={event}
                    isSaved={savedEventIds.includes(event.id)}
                    onToggleSave={handleToggleSave}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {sorted.length === 0 && (
            <div className="explore-page__empty" role="status">
              <span className="material-symbols-outlined explore-page__empty-icon" aria-hidden="true">
                search_off
              </span>
              <h3>No events found</h3>
              <p>Try adjusting your search or filter criteria.</p>
              <button className="btn btn-outline" onClick={handleClearFilters}>
                Clear Filters
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ExplorePage;
