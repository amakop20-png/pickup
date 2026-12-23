import { useMemo, useState } from 'react';
import { ALL_STREETS, getStreetByName } from '../data/streetsData.js';
import PickupMap from './PickupMap.jsx';
import './StreetSelector.css';

const DAY_FILTERS = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function StreetSelector({
  selectedStreet,
  onSelectStreet,
  onViewDetails,
  onBookStreet,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [dayFilter, setDayFilter] = useState('All');

  const filteredStreets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return ALL_STREETS.filter((street) => {
      const matchesDay = dayFilter === 'All' || street.day === dayFilter;
      const matchesQuery =
        !query ||
        street.name.toLowerCase().includes(query) ||
        street.area.toLowerCase().includes(query) ||
        street.zone.toLowerCase().includes(query) ||
        street.day.toLowerCase().includes(query);
      return matchesDay && matchesQuery;
    });
  }, [searchQuery, dayFilter]);

  const activeStreet = getStreetByName(selectedStreet);

  const handleClearFilters = () => {
    setSearchQuery('');
    setDayFilter('All');
  };

  return (
    <section
      id="pickup-days"
      className="streets-section"
      aria-labelledby="streets-heading"
    >
      <span className="streets-decor-arc" aria-hidden="true" />

      <div className="streets-inner">
        <span className="section-pill section-pill--dark">PICKUP DAYS</span>

        <div className="streets-header">
          <h2 id="streets-heading" className="streets-title">
            Choose your street once.
          </h2>
          <p className="streets-subtitle">
            Search or filter Port Harcourt streets, click a card or map pin, and
            connect your street straight to booking.
          </p>
        </div>

        {/* Search & Day Filters */}
        <div className="streets-toolbar">
          <div className="streets-search-wrap">
            <label htmlFor="street-search-input" className="streets-sr-only">
              Search Port Harcourt streets
            </label>
            <input
              id="street-search-input"
              type="search"
              className="streets-search-input"
              placeholder="Search street, area, zone, or day..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="streets-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </div>

          <div className="streets-filter-pills" role="group" aria-label="Filter by pickup day">
            {DAY_FILTERS.map((day) => (
              <button
                key={day}
                type="button"
                className={`streets-filter-pill${dayFilter === day ? ' is-active' : ''}`}
                onClick={() => setDayFilter(day)}
                aria-pressed={dayFilter === day}
              >
                {day === 'All' ? 'All days' : day.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>

        {/* Street Cards Grid */}
        {filteredStreets.length > 0 ? (
          <div className="streets-grid">
            {filteredStreets.map((street) => {
              const isSelected = selectedStreet === street.name;
              return (
                <button
                  key={street.id}
                  type="button"
                  className={`street-card street-card--${street.theme}${isSelected ? ' street-card--selected' : ''}`}
                  onClick={() => onSelectStreet?.(street.name)}
                  aria-pressed={isSelected}
                >
                  <div className="street-card__top">
                    <span className="street-card__zone">{street.zone}</span>
                    <span className="street-card__freq">
                      {isSelected ? 'SELECTED' : 'WEEKLY PICKUP'}
                    </span>
                  </div>

                  <div className="street-card__main">
                    <h3 className="street-card__name">{street.name}</h3>
                    <p className="street-card__day">
                      <strong>{street.day}</strong> · {street.time}
                    </p>
                  </div>

                  <hr className="street-card__divider" />

                  <div className="street-card__meta">
                    <div className="street-card__meta-row">
                      <span className="street-card__icon" aria-hidden="true">
                        ◷
                      </span>
                      <div>
                        <span className="street-card__meta-label">
                          COLLECTION WINDOW
                        </span>
                        <strong className="street-card__meta-value">
                          {street.window}
                        </strong>
                      </div>
                    </div>

                    <div className="street-card__meta-row">
                      <span className="street-card__icon" aria-hidden="true">
                        •
                      </span>
                      <div>
                        <span className="street-card__meta-label">
                          EVENING REMINDER
                        </span>
                        <p className="street-card__meta-note">
                          {street.reminder}
                        </p>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="streets-empty-state" role="status">
            <strong>No streets matched &ldquo;{searchQuery}&rdquo;.</strong>
            <p>Try another road name or reset the day filter.</p>
            <button
              type="button"
              className="streets-action-btn streets-action-btn--dark"
              onClick={handleClearFilters}
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Synchronized Interactive Leaflet Map */}
        <div className="streets-map-section">
          <div className="streets-map-header">
            <span className="section-pill section-pill--teal">LIVE ROUTE MAP</span>
            <p>Click any Port Harcourt zone pin to sync with your street selection.</p>
          </div>
          <PickupMap
            streets={filteredStreets.length > 0 ? filteredStreets : ALL_STREETS}
            selectedStreet={selectedStreet}
            onSelectStreet={onSelectStreet}
            zoom={13}
            height={340}
          />
        </div>

        {/* Selected Street Action Bar */}
        {selectedStreet && (
          <div
            className="streets-selected-bar"
            role="region"
            aria-label="Selected street actions"
          >
            <div className="streets-selected-bar__info">
              <span className="section-pill section-pill--teal">
                {activeStreet.zone}
              </span>
              <strong>{activeStreet.name}</strong>
              <span>
                {activeStreet.day} · {activeStreet.window}
              </span>
            </div>

            <div className="streets-selected-bar__actions">
              <button
                type="button"
                className="streets-action-btn streets-action-btn--lime"
                onClick={onBookStreet}
              >
                Book this street →
              </button>
              <button
                type="button"
                className="streets-action-btn streets-action-btn--dark"
                onClick={onViewDetails}
              >
                View street details
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default StreetSelector;
