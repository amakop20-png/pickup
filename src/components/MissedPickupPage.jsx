import { useState } from 'react';
import { ALL_STREETS, getStreetByName } from '../data/streetsData.js';
import './MissedPickupPage.css';

const ISSUE_OPTIONS = [
  {
    id: 'no-show',
    title: "Crew didn't pass",
    note: 'Bags were outside before 6:30 AM and are still there.',
    theme: 'yellow',
  },
  {
    id: 'partial',
    title: 'Some bags left behind',
    note: 'Part of the tied bags by the gate was not picked up.',
    theme: 'lime',
  },
  {
    id: 'early',
    title: 'Truck came early',
    note: 'Collection happened before the 7:00 AM window.',
    theme: 'teal',
  },
  {
    id: 'other',
    title: 'Gate locked / other',
    note: 'Access issue, spill, or wrong pickup day.',
    theme: 'cream',
  },
];

function TruckIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 7h11v9H3V7Zm11 3h4l3 3v3h-7v-6Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="7.5" cy="17.5" r="2" fill="currentColor" />
      <circle cx="17.5" cy="17.5" r="2" fill="currentColor" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 8h3l2-2.5h6L17 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="13.5" r="3" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}

function MissedPickupPage({
  streetName,
  onSelectStreet,
  onBackToDetails,
  onBackHome,
}) {
  const street = getStreetByName(streetName);
  const [selectedIssue, setSelectedIssue] = useState('no-show');
  const [gateNote, setGateNote] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [ticketId, setTicketId] = useState('');

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    setPhotoName(file ? file.name : '');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const suffix = String(Date.now()).slice(-4);
    setTicketId(`PKP-${suffix}`);
  };

  return (
    <div className="missed-page">
      <section className="missed-hero" aria-labelledby="missed-heading">
        <div className="missed-inner missed-hero-grid">
          <div className="missed-hero-copy">
            <span className="section-pill section-pill--lime">MISSED PICKUP</span>
            <h1 id="missed-heading" className="missed-hero-title">
              Something get missed?
              <br />
              Let&apos;s fix it.
            </h1>
            <p className="missed-hero-subtitle">
              Tell us which street and gate were skipped. We&apos;ll send the
              zone crew back on the next catch-up run.
            </p>

            <div className="missed-hero-actions">
              <button
                type="button"
                className="missed-btn missed-btn--lime"
                onClick={() => {
                  document
                    .getElementById('missed-report-form')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <span>Start report</span>
                <span aria-hidden="true">↓</span>
              </button>

              <button
                type="button"
                className="missed-btn missed-btn--outline-light"
                onClick={onBackToDetails}
              >
                ← Street details
              </button>
            </div>
          </div>

          <div className="missed-truck-card" aria-hidden="true">
            <div className="missed-truck-grid">
              <span className="missed-truck-road missed-truck-road--h" />
              <span className="missed-truck-road missed-truck-road--v" />
              <div className="missed-truck-badge">
                <TruckIcon />
                <span>CATCH-UP ROUTE</span>
              </div>
              <span className="missed-truck-dot" />
            </div>
          </div>
        </div>
      </section>

      <section
        id="missed-report-form"
        className="missed-form-section"
        aria-labelledby="report-details-heading"
      >
        <div className="missed-inner missed-form-container">
          <span className="section-pill section-pill--teal">REPORT DETAILS</span>
          <h2 id="report-details-heading" className="missed-section-title">
            Tell us what happened.
          </h2>

          {ticketId ? (
            <div className="missed-success-card" role="status">
              <span className="section-pill section-pill--dark">
                TICKET {ticketId}
              </span>
              <h3>Catch-up pickup logged for {street.name}.</h3>
              <p>
                The {street.zone} crew has your gate note
                {phone ? ` and will message ${phone}` : ''} when they are on
                the way.
              </p>
              <div className="missed-success-actions">
                <button
                  type="button"
                  className="missed-btn missed-btn--dark"
                  onClick={onBackToDetails}
                >
                  Back to street details →
                </button>
                <button
                  type="button"
                  className="missed-btn missed-btn--light"
                  onClick={() => setTicketId('')}
                >
                  Report another issue
                </button>
              </div>
            </div>
          ) : (
            <form className="missed-form" onSubmit={handleSubmit}>
              <div className="missed-block">
                <h3 className="missed-block-title">1. What went wrong?</h3>
                <div className="missed-issue-grid">
                  {ISSUE_OPTIONS.map((option) => {
                    const isSelected = selectedIssue === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        className={`missed-issue-card missed-issue-card--${option.theme}${isSelected ? ' is-selected' : ''}`}
                        onClick={() => setSelectedIssue(option.id)}
                        aria-pressed={isSelected}
                      >
                        <div className="missed-issue-card__top">
                          <strong>{option.title}</strong>
                          <span className="missed-issue-check" aria-hidden="true">
                            {isSelected ? '✓' : ''}
                          </span>
                        </div>
                        <p>{option.note}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="missed-block">
                <h3 className="missed-block-title">2. Your street &amp; pickup day</h3>
                <div className="missed-street-box">
                  <div className="missed-street-box__info">
                    <span className="section-pill section-pill--teal">
                      {street.zone}
                    </span>
                    <label htmlFor="missed-street-select" className="sr-only">
                      Select street
                    </label>
                    <select
                      id="missed-street-select"
                      value={street.name}
                      onChange={(e) => onSelectStreet?.(e.target.value)}
                    >
                      {ALL_STREETS.map((item) => (
                        <option key={item.id} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="missed-street-box__day">
                    <strong>{street.day}</strong>
                    <span>{street.window}</span>
                  </div>
                </div>
              </div>

              <div className="missed-block">
                <h3 className="missed-block-title">3. Gate location &amp; photo</h3>
                <div className="missed-gate-card">
                  <div className="missed-field">
                    <label htmlFor="missed-gate-note">GATE OR LANDMARK NOTE</label>
                    <input
                      id="missed-gate-note"
                      type="text"
                      placeholder="e.g. Black gate opposite Genesis Pharmacy"
                      value={gateNote}
                      onChange={(e) => setGateNote(e.target.value)}
                      required
                    />
                  </div>

                  <label className="missed-upload-btn">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      hidden
                    />
                    <CameraIcon />
                    <span>
                      {photoName ? `Attached: ${photoName}` : 'Add optional gate photo'}
                    </span>
                  </label>
                </div>
              </div>

              <div className="missed-block">
                <h3 className="missed-block-title">4. Contact details</h3>
                <div className="missed-contact-grid">
                  <div className="missed-field">
                    <label htmlFor="missed-name">FULL NAME</label>
                    <input
                      id="missed-name"
                      type="text"
                      placeholder="e.g. Chinedu Okafor"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="missed-field">
                    <label htmlFor="missed-phone">PHONE NUMBER</label>
                    <input
                      id="missed-phone"
                      type="tel"
                      placeholder="e.g. 0803 123 4567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="missed-next-grid">
                <div className="missed-summary-card">
                  <span className="section-pill section-pill--dark">SUMMARY</span>
                  <h4>Catch-up pickup</h4>
                  <p>
                    Street: <strong>{street.name}</strong> ({street.day} route).
                    Keep your tied bags by the gate for the return van.
                  </p>
                </div>

                <div className="missed-steps-card">
                  <span className="section-pill section-pill--lime">
                    WHAT HAPPENS NEXT
                  </span>
                  <ul>
                    <li>
                      <span>01</span>
                      <p>Your street and gate note are logged with dispatch.</p>
                    </li>
                    <li>
                      <span>02</span>
                      <p>The nearest zone crew gets your catch-up stop.</p>
                    </li>
                    <li>
                      <span>03</span>
                      <p>You receive an SMS once your bags are cleared.</p>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="missed-form-actions">
                <button type="submit" className="missed-btn missed-btn--dark">
                  <span>Submit report</span>
                  <span aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  className="missed-btn missed-btn--light"
                  onClick={onBackHome}
                >
                  Back to home
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

export default MissedPickupPage;
