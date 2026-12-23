import { useState } from 'react';
import { ALL_STREETS, getStreetByName } from '../data/streetsData.js';
import PickupMap from './PickupMap.jsx';
import './PickupDetailsPage.css';

const PREP_STEPS = [
  {
    number: '01',
    title: 'Tie bags tightly',
    description: 'Double-knot every bag so nothing spills on the curb.',
    theme: 'yellow',
  },
  {
    number: '02',
    title: 'Keep plastics separate',
    description: 'Put clean bottles and cans in a separate tied bag.',
    theme: 'lime',
  },
  {
    number: '03',
    title: 'Set out by 6:30 AM',
    description: 'Leave bags outside your gate before the morning run.',
    theme: 'teal',
  },
  {
    number: '04',
    title: 'Crew clears the spot',
    description: 'Our truck clears your street on schedule every week.',
    theme: 'cream',
  },
];

function PickupDetailsPage({
  streetName,
  onSelectStreet,
  onBackHome,
  onOpenReport,
  onOpenActivate,
  isActivated = false,
}) {
  const street = getStreetByName(streetName);
  const [spotMode, setSpotMode] = useState('gatefront');
  const [mapZoomed, setMapZoomed] = useState(false);
  const [copiedNote, setCopiedNote] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [activeTimelineStep, setActiveTimelineStep] = useState(0);

  const handleCopyNote = async () => {
    const text = `${street.name} (${street.day} ${street.window}): ${street.dropOffNote}`;
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard may be blocked in non-HTTPS contexts
    }
    setCopiedNote(true);
    window.setTimeout(() => setCopiedNote(false), 2200);
  };

  return (
    <div className="details-page">
      <section className="details-hero" aria-labelledby="details-street-heading">
        <div className="details-inner">
          <div className="details-topbar">
            <button
              type="button"
              className="details-back-btn"
              onClick={onBackHome}
            >
              <span aria-hidden="true">←</span>
              <span>Back to streets</span>
            </button>

            <label className="details-switcher">
              <span className="details-switcher__label">Street</span>
              <select
                value={street.name}
                onChange={(e) => onSelectStreet?.(e.target.value)}
                aria-label="Switch Port Harcourt street"
              >
                {ALL_STREETS.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="details-hero-grid">
            <div className="details-hero-copy">
              <span className="section-pill section-pill--teal">{street.zone}</span>
              <h1 id="details-street-heading" className="details-title">
                {street.name}
              </h1>
              <p className="details-subtitle">
                {street.area}. Weekly doorstep collection every {street.day} morning.
                {isActivated
                  ? ' Your pickup pass is active for this street.'
                  : ' Save this street to get evening reminders.'}
              </p>

              <div className="details-hero-actions">
                <button
                  type="button"
                  className="details-btn details-btn--dark"
                  onClick={onOpenActivate}
                >
                  <span>{isActivated ? 'Street activated' : 'Set as my street'}</span>
                  <span aria-hidden="true">→</span>
                </button>

                <button
                  type="button"
                  className="details-btn details-btn--ghost"
                  onClick={onOpenReport}
                >
                  Report missed pickup
                </button>
              </div>
            </div>

            <div className="details-next-card">
              <div className="details-next-card__row">
                <span className="details-next-card__label">NEXT PICKUP</span>
                <strong className="details-next-card__day">{street.day}</strong>
                <span className="details-next-card__time">
                  Starts {street.time}
                </span>
              </div>

              <hr className="details-next-card__divider" />

              <div className="details-next-card__row">
                <span className="details-next-card__label">COLLECTION WINDOW</span>
                <strong className="details-next-card__window">{street.window}</strong>
                <span className="details-next-card__reminder">
                  Reminder: {street.reminderDay}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="details-spot-section" aria-labelledby="drop-off-heading">
        <div className="details-inner">
          <span className="section-pill section-pill--teal">DROP-OFF SPOT</span>
          <div className="details-spot-header">
            <h2 id="drop-off-heading" className="details-section-title">
              Your drop-off spot.
            </h2>

            <div className="details-spot-controls" role="group" aria-label="Spot pin options">
              <button
                type="button"
                className={`details-chip${spotMode === 'gatefront' ? ' is-active' : ''}`}
                onClick={() => setSpotMode('gatefront')}
              >
                Gatefront
              </button>
              <button
                type="button"
                className={`details-chip${spotMode === 'corner' ? ' is-active' : ''}`}
                onClick={() => setSpotMode('corner')}
              >
                Curb corner
              </button>
              <button
                type="button"
                className="details-chip"
                onClick={() => setMapZoomed((prev) => !prev)}
              >
                {mapZoomed ? 'Reset zoom' : 'Zoom in'}
              </button>
            </div>
          </div>

          <div className="details-spot-grid">
            <PickupMap
              streets={ALL_STREETS}
              selectedStreet={street.name}
              onSelectStreet={onSelectStreet}
              zoom={mapZoomed ? 16 : 14}
              height={310}
              singleStreetMode
            />

            <div className="details-spot-note-card">
              <span className="section-pill section-pill--dark">
                {spotMode === 'gatefront' ? 'GATEFRONT SPOT' : 'CURB CORNER SPOT'}
              </span>
              <h3 className="details-spot-note-title">
                Place your bags outside your gate by 6:30 AM.
              </h3>
              <p className="details-spot-note-copy">
                {spotMode === 'gatefront'
                  ? street.dropOffNote
                  : `Stage tied bags at the nearest paved curb corner on ${street.name} before 6:30 AM.`}
              </p>

              <div className="details-spot-note-actions">
                <button
                  type="button"
                  className="details-btn details-btn--light"
                  onClick={handleCopyNote}
                >
                  {copiedNote ? 'Copied' : 'Copy spot note'}
                </button>
                <button
                  type="button"
                  className="details-btn details-btn--dark"
                  onClick={onOpenActivate}
                >
                  Got it →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="details-prep-section" aria-labelledby="prep-heading">
        <div className="details-inner">
          <span className="section-pill section-pill--lime">PREPARATION</span>
          <h2 id="prep-heading" className="details-section-title details-section-title--light">
            Ready in four steps.
          </h2>

          <div className="details-prep-grid">
            {PREP_STEPS.map((step) => (
              <article
                key={step.number}
                className={`details-prep-card details-prep-card--${step.theme}`}
              >
                <span className="details-prep-card__num">{step.number}</span>
                <h3 className="details-prep-card__title">{step.title}</h3>
                <p className="details-prep-card__desc">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="details-reminder-section" aria-labelledby="reminder-heading">
        <div className="details-inner details-reminder-grid">
          <div className="details-reminder-copy">
            <span className="section-pill section-pill--dark">REMINDERS</span>
            <h2 id="reminder-heading" className="details-section-title">
              Plan your gate
              <br />
              reminders ahead.
            </h2>

            <label className="details-reminder-toggle">
              <input
                type="checkbox"
                checked={reminderEnabled}
                onChange={(e) => setReminderEnabled(e.target.checked)}
              />
              <span>
                {reminderEnabled
                  ? `Evening reminder ON (${street.reminderDay})`
                  : 'Evening reminder paused'}
              </span>
            </label>
          </div>

          <div className="details-timeline-wrap">
            <div className="details-timeline" role="list">
              {[
                { label: 'Evening ping', time: street.reminderDay },
                { label: 'Bags at gate', time: `${street.day} · 6:30 AM` },
                { label: 'Truck arrives', time: street.window },
              ].map((step, index) => (
                <button
                  key={step.label}
                  type="button"
                  role="listitem"
                  className={`details-timeline-step${activeTimelineStep === index ? ' is-active' : ''}`}
                  onClick={() => setActiveTimelineStep(index)}
                >
                  <span className="details-timeline-dot" aria-hidden="true" />
                  <strong>{step.label}</strong>
                  <span>{step.time}</span>
                </button>
              ))}
            </div>

            <div className="details-reminder-actions">
              <button
                type="button"
                className="details-btn details-btn--dark"
                onClick={onOpenActivate}
              >
                <span>Activate pickup</span>
                <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="details-btn details-btn--light"
                onClick={onOpenReport}
              >
                Missed a pickup?
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default PickupDetailsPage;
