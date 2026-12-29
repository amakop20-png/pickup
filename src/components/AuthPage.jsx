import { useState } from 'react';
import PickupLogoAnimation from './PickupLogoAnimation.jsx';
import './AuthPage.css';

const STREETS = [
  'Aba Road',
  'Peter Odili Road',
  'Woji Road',
  'GRA Phase 2',
  'Trans-Amadi Industrial Layout',
  'Rumuola Road',
  'Elelenwo Main Street',
];

const STREET_SCHEDULE_MAP = {
  'Aba Road': { day: 'Tuesday', window: '7:00 AM – 10:00 AM', zone: 'ZONE A' },
  'Peter Odili Road': { day: 'Thursday', window: '7:00 AM – 10:00 AM', zone: 'ZONE B' },
  'Woji Road': { day: 'Saturday', window: '7:00 AM – 10:00 AM', zone: 'ZONE C' },
  'GRA Phase 2': { day: 'Monday', window: '7:00 AM – 10:00 AM', zone: 'ZONE D' },
  'Trans-Amadi Industrial Layout': { day: 'Wednesday', window: '7:00 AM – 10:00 AM', zone: 'ZONE E' },
  'Rumuola Road': { day: 'Friday', window: '7:00 AM – 10:00 AM', zone: 'ZONE F' },
  'Elelenwo Main Street': { day: 'Saturday', window: '8:00 AM – 11:00 AM', zone: 'ZONE G' },
};

function StarburstDecor({ className }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <polygon
        fill="currentColor"
        points="50,2 61,27 88,16 74,41 98,55 72,64 82,91 55,76 42,98 37,71 10,80 26,56 3,42 29,34 19,8 44,24"
      />
    </svg>
  );
}

function AuthPage({
  initialMode = 'signup',
  selectedStreet = 'Aba Road',
  onAuthSuccess,
  onBackHome,
}) {
  const [mode, setMode] = useState(initialMode === 'login' ? 'login' : 'signup');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    street: STREETS.includes(selectedStreet) ? selectedStreet : 'Aba Road',
    password: '',
    rememberMe: true,
  });

  const isSignup = mode === 'signup';
  const streetInfo = STREET_SCHEDULE_MAP[form.street] || STREET_SCHEDULE_MAP['Aba Road'];

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (error) setError('');
    if (infoNotice) setInfoNotice('');
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setInfoNotice('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setInfoNotice('');

    if (isSignup && form.fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (!form.email.trim() || !form.email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const normalizedEmail = form.email.trim().toLowerCase();
    const USERS_KEY = 'pickup_users';
    let savedUsers = [];
    try {
      const raw = window.localStorage.getItem(USERS_KEY);
      savedUsers = raw ? JSON.parse(raw) : [];
    } catch {
      savedUsers = [];
    }

    if (isSignup) {
      const existing = savedUsers.find((u) => u.email?.toLowerCase() === normalizedEmail);
      if (existing) {
        setError('An account with this email already exists. Please log in instead.');
        return;
      }

      const derivedName =
        form.fullName.trim() ||
        form.email
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

      const userProfile = {
        fullName: derivedName,
        email: normalizedEmail,
        password: form.password,
        phone: form.phone.trim() || '0803 123 4567',
        street: form.street,
        houseNumber: 'Plot 14',
        gateNote: 'Leave tied bags beside the black gate by 6:30 AM.',
        memberSince: 'December 2026',
        plan: 'Weekly Doorstep Pass',
      };

      try {
        window.localStorage.setItem(USERS_KEY, JSON.stringify([...savedUsers, userProfile]));
      } catch {
        // Ignore storage restrictions
      }

      setMode('login');
      setForm((prev) => ({ ...prev, password: '' }));
      setInfoNotice('Account created successfully! Please log in with your email and password.');
      return;
    }

    // Login: check saved credentials
    const matched = savedUsers.find((u) => u.email?.toLowerCase() === normalizedEmail);
    if (!matched) {
      setError('No account found with this email. Please sign up first.');
      return;
    }
    if (matched.password !== form.password) {
      setError('Incorrect password. Please try again.');
      return;
    }

    onAuthSuccess?.(matched);
  };

  const handleForgotPassword = () => {
    setError('');
    const normalizedEmail = form.email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setInfoNotice('Enter your email address above, then click Forgot password.');
      return;
    }
    if (form.password.length < 6) {
      setInfoNotice('Type your new password (6+ characters) in the password box, then click Forgot password to reset it.');
      return;
    }
    try {
      const raw = window.localStorage.getItem('pickup_users');
      const savedUsers = raw ? JSON.parse(raw) : [];
      const idx = savedUsers.findIndex((u) => u.email?.toLowerCase() === normalizedEmail);
      if (idx === -1) {
        setError('No saved account found for that email.');
        return;
      }
      savedUsers[idx] = { ...savedUsers[idx], password: form.password };
      window.localStorage.setItem('pickup_users', JSON.stringify(savedUsers));
      setInfoNotice(`Password updated for ${normalizedEmail}. You can log in now.`);
    } catch {
      setError('Unable to update password right now.');
    }
  };

  return (
    <section className="auth-page" aria-label={isSignup ? 'Create Pickup account' : 'Log in to Pickup'}>
      <div className="auth-shell">
        {/* Left Brand Panel */}
        <aside className="auth-panel-left">
          <span className="auth-decor-dot auth-decor-dot--pink" aria-hidden="true" />
          <StarburstDecor className="auth-decor-star auth-decor-star--lime" />

          <div className="auth-left-top">
            <button
              type="button"
              className="auth-brand-btn"
              onClick={onBackHome}
              aria-label="Back to Pickup homepage"
            >
              <PickupLogoAnimation variant="dark" size="md" active={false} />
            </button>

            <span className="auth-badge">PORT HARCOURT PICKUP</span>
          </div>

          <div className="auth-left-body">
            <h1 className="auth-headline">
              <span className="auth-headline-bar auth-headline-bar--top">
                {isSignup ? 'CLEANER' : 'WELCOME'}
              </span>
              <span className="auth-headline-bar auth-headline-bar--bottom">
                {isSignup ? 'STREETS START.' : 'BACK HOME.'}
              </span>
            </h1>

            <p className="auth-left-copy">
              {isSignup
                ? 'Set your street once, get timely evening reminders, and track every weekly doorstep collection from one dashboard.'
                : 'Sign in to check your next collection window, manage your street profile, and stay ahead of every pickup day.'}
            </p>

            <ul className="auth-benefits">
              <li>
                <span className="auth-benefit-dot auth-benefit-dot--yellow" aria-hidden="true" />
                <span>Automatic evening reminders before every pickup</span>
              </li>
              <li>
                <span className="auth-benefit-dot auth-benefit-dot--teal" aria-hidden="true" />
                <span>One-tap catch-up requests if you ever miss a day</span>
              </li>
              <li>
                <span className="auth-benefit-dot auth-benefit-dot--pink" aria-hidden="true" />
                <span>Full collection history &amp; editable street profile</span>
              </li>
            </ul>
          </div>

          <div className="auth-schedule-card">
            <div className="auth-schedule-card__top">
              <span>{streetInfo.zone}</span>
              <span>WEEKLY SCHEDULE</span>
            </div>
            <strong>{form.street}</strong>
            <p>
              {streetInfo.day} · {streetInfo.window}
            </p>
          </div>
        </aside>

        {/* Right Form Panel */}
        <div className="auth-panel-right">
          <div className="auth-right-top">
            <button type="button" className="auth-back-link" onClick={onBackHome}>
              <span aria-hidden="true">←</span> Back to website
            </button>
          </div>

          <div className="auth-card">
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={isSignup}
                className={`auth-tab${isSignup ? ' auth-tab--active' : ''}`}
                onClick={() => switchMode('signup')}
              >
                Sign up
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isSignup}
                className={`auth-tab${!isSignup ? ' auth-tab--active' : ''}`}
                onClick={() => switchMode('login')}
              >
                Log in
              </button>
            </div>

            <div className="auth-card-header">
              <h2>{isSignup ? 'Create your account' : 'Log in to your dashboard'}</h2>
              <p>
                {isSignup
                  ? 'Join your Port Harcourt neighbourhood pickup route in seconds.'
                  : 'Enter your details to view your pickup schedule and profile.'}
              </p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {isSignup && (
                <div className="auth-field">
                  <label htmlFor="auth-full-name">Full name</label>
                  <input
                    id="auth-full-name"
                    name="fullName"
                    type="text"
                    placeholder="e.g. Chinedu Okafor"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}

              <div className="auth-field">
                <label htmlFor="auth-email">Email address</label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              {isSignup && (
                <div className="auth-field-row">
                  <div className="auth-field">
                    <label htmlFor="auth-phone">Phone number</label>
                    <input
                      id="auth-phone"
                      name="phone"
                      type="tel"
                      placeholder="0803 123 4567"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="auth-field">
                    <label htmlFor="auth-street">Your street</label>
                    <select
                      id="auth-street"
                      name="street"
                      value={form.street}
                      onChange={handleChange}
                    >
                      {STREETS.map((street) => (
                        <option key={street} value={street}>
                          {street}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="auth-field">
                <label htmlFor="auth-password">Password</label>
                <div className="auth-password-wrap">
                  <input
                    id="auth-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder={isSignup ? 'At least 6 characters' : 'Enter your password'}
                    autoComplete={isSignup ? 'new-password' : 'current-password'}
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="auth-toggle-pw"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {!isSignup && (
                <div className="auth-options-row">
                  <label className="auth-checkbox">
                    <input
                      type="checkbox"
                      name="rememberMe"
                      checked={form.rememberMe}
                      onChange={handleChange}
                    />
                    <span>Keep me signed in</span>
                  </label>

                  <button
                    type="button"
                    className="auth-text-btn"
                    onClick={handleForgotPassword}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {error && (
                <p className="auth-alert auth-alert--error" role="alert">
                  {error}
                </p>
              )}

              {infoNotice && (
                <p className="auth-alert auth-alert--info" role="status">
                  {infoNotice}
                </p>
              )}

              <button type="submit" className="auth-submit-btn">
                <span>{isSignup ? 'Create account & open dashboard' : 'Log in to dashboard'}</span>
                <span aria-hidden="true">→</span>
              </button>
            </form>

            <p className="auth-switch-hint">
              {isSignup ? 'Already have an account?' : 'New to Pickup?'}{' '}
              <button
                type="button"
                className="auth-text-btn auth-text-btn--bold"
                onClick={() => switchMode(isSignup ? 'login' : 'signup')}
              >
                {isSignup ? 'Log in' : 'Sign up'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AuthPage;
