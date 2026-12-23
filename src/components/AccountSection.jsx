import { useState } from 'react';
import bagsImage from '../assets/pickup-bags.jpg';
import { ALL_STREETS, getStreetByName } from '../data/streetsData.js';
import './AccountSection.css';

function validateBooking(values) {
  const errors = {};
  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name (at least 2 characters).';
  }

  const digits = values.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 14) {
    errors.phone = 'Enter a valid phone number (e.g. 0803 123 4567).';
  }

  if (!values.street.trim()) {
    errors.street = 'Select or enter your Port Harcourt street.';
  }

  if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address or leave this blank.';
  }

  return errors;
}

async function submitBookingRequest(payload) {
  // Structured for future REST API integration:
  // return fetch('/api/bookings', { method: 'POST', body: JSON.stringify(payload) })
  await new Promise((resolve) => window.setTimeout(resolve, 450));
  return {
    reference: `PKP-${String(Date.now()).slice(-5)}`,
    ...payload,
  };
}

function AccountSection({
  selectedStreet = '',
  onSelectStreet,
  onOpenLoginLoader,
}) {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    street: null,
    email: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const streetValue = formData.street ?? selectedStreet;
  const activeStreet = getStreetByName(streetValue);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'street') {
      const matched = ALL_STREETS.find((s) => s.name === value);
      if (matched) {
        onSelectStreet?.(matched.name);
      }
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const candidate = { ...formData, street: streetValue };
    const validationErrors = validateBooking(candidate);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const result = await submitBookingRequest({
        fullName: candidate.fullName.trim(),
        phone: candidate.phone.trim(),
        street: candidate.street.trim(),
        email: candidate.email.trim(),
        notes: candidate.notes.trim(),
        pickupDay: activeStreet.day,
        window: activeStreet.window,
      });
      setConfirmation(result);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="already-with-pickup"
      className="account-section"
      aria-labelledby="account-heading"
    >
      <div className="account-inner">
        <div className="account-left">
          <span className="section-pill section-pill--dark">BOOK PICKUP</span>
          <h2 id="account-heading" className="account-title">
            Schedule your
            <br />
            weekly pickup.
          </h2>
          <p className="account-subtitle">
            Confirm your street and phone number once. We&apos;ll lock in your{' '}
            <strong>{activeStreet.day}</strong> pickup window and send an
            evening reminder before every collection.
          </p>

          <div className="account-photo-card">
            <img
              src={bagsImage}
              alt="Two neatly tied black waste bags placed outside a residential gate"
              className="account-photo-img"
            />
            <span className="account-photo-pill">READY BY 6:30 AM</span>
          </div>
        </div>

        <div className="account-form-card">
          {confirmation ? (
            <div className="account-confirmation" role="status">
              <span className="section-pill section-pill--teal">
                BOOKING CONFIRMED · {confirmation.reference}
              </span>
              <h3>You&apos;re scheduled for {confirmation.street}.</h3>
              <p>
                Next collection: <strong>{confirmation.pickupDay}</strong> (
                {confirmation.window}). Reminder will be sent to{' '}
                <strong>{confirmation.phone}</strong>.
              </p>

              <div className="account-confirmation-actions">
                <button
                  type="button"
                  className="account-submit-btn"
                  onClick={() => onOpenLoginLoader?.()}
                >
                  <span>Activate doorstep pass</span>
                  <span aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  className="account-secondary-btn"
                  onClick={() => setConfirmation(null)}
                >
                  Edit booking
                </button>
              </div>
            </div>
          ) : (
            <form className="account-form-fields" onSubmit={handleSubmit} noValidate>
              <div className="account-field">
                <label htmlFor="pickup-name">FULL NAME</label>
                <input
                  id="pickup-name"
                  name="fullName"
                  type="text"
                  placeholder="e.g. Chinedu Okafor"
                  value={formData.fullName}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'err-pickup-name' : undefined}
                />
                {errors.fullName && (
                  <span id="err-pickup-name" className="account-error" role="alert">
                    {errors.fullName}
                  </span>
                )}
              </div>

              <div className="account-field">
                <label htmlFor="pickup-phone">PHONE NUMBER</label>
                <input
                  id="pickup-phone"
                  name="phone"
                  type="tel"
                  placeholder="e.g. 0803 123 4567"
                  value={formData.phone}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'err-pickup-phone' : undefined}
                />
                {errors.phone && (
                  <span id="err-pickup-phone" className="account-error" role="alert">
                    {errors.phone}
                  </span>
                )}
              </div>

              <div className="account-field">
                <label htmlFor="pickup-street">STREET / ADDRESS</label>
                <input
                  id="pickup-street"
                  name="street"
                  type="text"
                  list="port-harcourt-streets"
                  placeholder="e.g. Aba Road"
                  value={streetValue}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.street)}
                  aria-describedby={errors.street ? 'err-pickup-street' : undefined}
                />
                <datalist id="port-harcourt-streets">
                  {ALL_STREETS.map((s) => (
                    <option key={s.id} value={s.name} />
                  ))}
                </datalist>
                {errors.street && (
                  <span id="err-pickup-street" className="account-error" role="alert">
                    {errors.street}
                  </span>
                )}
              </div>

              <div className="account-field">
                <label htmlFor="pickup-email">EMAIL (OPTIONAL)</label>
                <input
                  id="pickup-email"
                  name="email"
                  type="email"
                  placeholder="e.g. chinedu@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'err-pickup-email' : undefined}
                />
                {errors.email && (
                  <span id="err-pickup-email" className="account-error" role="alert">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="account-form-actions">
                <button
                  type="submit"
                  className="account-submit-btn"
                  disabled={isSubmitting}
                >
                  <span>
                    {isSubmitting ? 'Confirming schedule…' : 'Confirm pickup'}
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default AccountSection;
