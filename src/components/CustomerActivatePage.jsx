import { useState } from 'react';
import { ALL_STREETS, getStreetByName } from '../data/streetsData.js';
import './CustomerActivatePage.css';

const PASS_BENEFITS = [
  {
    id: 'reminders',
    color: 'lime',
    title: 'Evening SMS & email reminders',
    desc: 'A quick reminder at 7:00 PM the night before your pickup.',
  },
  {
    id: 'window',
    color: 'lime',
    title: 'Morning route alerts',
    desc: 'Know when the collection truck enters your street zone.',
  },
  {
    id: 'missed',
    color: 'teal',
    title: 'Fast missed-pickup reports',
    desc: 'Request a catch-up run without re-typing your street.',
  },
  {
    id: 'pass',
    color: 'yellow',
    title: 'Doorstep pickup pass',
    desc: 'One pass code linked to your gate and weekly collection day.',
  },
];

function CustomerActivatePage({
  streetName,
  onSelectStreet,
  isActivated = false,
  activatedCode = '',
  onActivate,
  onBackHome,
  onViewDetails,
}) {
  const street = getStreetByName(streetName);
  const defaultCode = activatedCode || `${street.codePrefix}-104`;
  const [houseCode, setHouseCode] = useState(defaultCode);
  const [contactPhone, setContactPhone] = useState('');

  const handleStreetChange = (event) => {
    const nextName = event.target.value;
    const nextStreet = getStreetByName(nextName);
    onSelectStreet?.(nextName);
    setHouseCode(`${nextStreet.codePrefix}-104`);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleaned = houseCode.trim().toUpperCase() || `${street.codePrefix}-104`;
    setHouseCode(cleaned);
    onActivate?.({
      streetName: street.name,
      code: cleaned,
      phone: contactPhone.trim(),
    });
  };

  return (
    <section className="activate-page" aria-labelledby="activate-heading">
      <div className="activate-inner">
        <div className="activate-header">
          <span className="section-pill section-pill--teal">ACTIVATE</span>
          <h1 id="activate-heading" className="activate-title">
            Activate pickup once.
          </h1>
          <p className="activate-subtitle">
            Enter your house code or pick your street below to lock in your{' '}
            {street.day} morning collection and evening reminders.
          </p>
        </div>

        <div className="activate-grid">
          <form className="activate-form-card" onSubmit={handleSubmit}>
            <div className="activate-form-card__top">
              <span className="section-pill section-pill--dark">STEP 01</span>
              <span className="activate-zone-tag">{street.zone}</span>
            </div>

            <div className="activate-field">
              <label htmlFor="activate-street">YOUR STREET</label>
              <select
                id="activate-street"
                value={street.name}
                onChange={handleStreetChange}
              >
                {ALL_STREETS.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name} ({item.day})
                  </option>
                ))}
              </select>
            </div>

            <div className="activate-field">
              <label htmlFor="activate-code">HOUSE OR GATE CODE</label>
              <input
                id="activate-code"
                type="text"
                placeholder={`${street.codePrefix}-104`}
                value={houseCode}
                onChange={(e) => setHouseCode(e.target.value)}
                required
              />
            </div>

            <div className="activate-field">
              <label htmlFor="activate-phone">REMINDER PHONE (OPTIONAL)</label>
              <input
                id="activate-phone"
                type="tel"
                placeholder="e.g. 0803 123 4567"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
            </div>

            <div className="activate-schedule-preview">
              <strong>Reminder: {street.reminderDay}</strong>
              <span>Collection: {street.day} · {street.window}</span>
            </div>

            <button type="submit" className="activate-submit-btn">
              <span>{isActivated ? 'Update active pass' : 'Activate pickup'}</span>
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className="activate-benefits-card">
            <ul className="activate-benefits-list">
              {PASS_BENEFITS.map((item) => (
                <li key={item.id} className="activate-benefit-item">
                  <span
                    className={`activate-benefit-dot activate-benefit-dot--${item.color}`}
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          className={`activate-pass-card${isActivated ? ' is-activated' : ''}`}
          role="status"
        >
          <div className="activate-pass-copy">
            <span className="section-pill section-pill--dark">
              {isActivated ? 'ACTIVE PASS' : 'PASS PREVIEW'}
            </span>
            <h2>
              {isActivated
                ? `Your pickup pass is active for ${street.day}s.`
                : `Your pickup pass will confirm every collection on ${street.day}.`}
            </h2>
            <p>
              Street: <strong>{street.name}</strong> · Window:{' '}
              <strong>{street.window}</strong>
              {isActivated ? ` · Code: ${activatedCode || houseCode}` : ''}
            </p>
          </div>

          <div className="activate-pass-qr" aria-label="Doorstep pickup pass code">
            <span className="activate-pass-qr__label">DOORSTEP PASS</span>
            <strong className="activate-pass-qr__code">
              {activatedCode || houseCode}
            </strong>
            <span className="activate-pass-qr__day">{street.day.toUpperCase()}</span>
          </div>
        </div>

        <div className="activate-footer-actions">
          <button
            type="button"
            className="activate-lime-btn"
            onClick={onBackHome}
          >
            <span>Back to home</span>
            <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            className="activate-outline-btn"
            onClick={onViewDetails}
          >
            View street details
          </button>
        </div>
      </div>
    </section>
  );
}

export default CustomerActivatePage;
