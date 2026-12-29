import { useEffect, useRef, useState } from 'react';
import PickupLogoAnimation from './PickupLogoAnimation.jsx';
import TrackerPage from './TrackerPage.jsx';
import MissedPickupPage from './MissedPickupPage.jsx';
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  BellIcon,
  CalendarIcon,
  CameraIcon,
  CheckIcon,
  CloseIcon,
  HistoryIcon,
  LayoutGridIcon,
  LogOutIcon,
  MapPinIcon,
  MenuIcon,
  MoonIcon,
  PlusIcon,
  SunIcon,
  UserIcon,
} from './Icons.jsx';
import './Dashboard.css';

const STREETS = [
  { name: 'Aba Road', day: 'Tuesday', window: '7:00 AM – 10:00 AM', zone: 'ZONE A', theme: 'yellow' },
  { name: 'Peter Odili Road', day: 'Thursday', window: '7:00 AM – 10:00 AM', zone: 'ZONE B', theme: 'teal' },
  { name: 'Woji Road', day: 'Saturday', window: '7:00 AM – 10:00 AM', zone: 'ZONE C', theme: 'pink' },
  { name: 'GRA Phase 2', day: 'Monday', window: '7:00 AM – 10:00 AM', zone: 'ZONE D', theme: 'yellow' },
  { name: 'Trans-Amadi Industrial Layout', day: 'Wednesday', window: '7:00 AM – 10:00 AM', zone: 'ZONE E', theme: 'teal' },
  { name: 'Rumuola Road', day: 'Friday', window: '7:00 AM – 10:00 AM', zone: 'ZONE F', theme: 'pink' },
];

const INITIAL_HISTORY = [
  { id: 'PK-409', date: 'Tue, Dec 22', bags: 2, status: 'Upcoming', note: 'Set bags out by 6:30 AM' },
  { id: 'PK-398', date: 'Tue, Dec 15', bags: 3, status: 'Collected', note: 'Cleared at 7:42 AM · Crew B' },
  { id: 'PK-387', date: 'Tue, Dec 08', bags: 2, status: 'Collected', note: 'Cleared at 7:28 AM · Crew B' },
  { id: 'PK-376', date: 'Tue, Dec 01', bags: 2, status: 'Collected', note: 'Cleared at 8:05 AM · Crew A' },
  { id: 'PK-365', date: 'Tue, Nov 24', bags: 1, status: 'Missed', note: 'Catch-up completed Wed 8:15 AM' },
];

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', Icon: LayoutGridIcon },
  { id: 'track', label: 'Track Collection', Icon: MapPinIcon },
  { id: 'schedule', label: 'Schedule Collection', Icon: CalendarIcon },
  { id: 'history', label: 'Pickup History', Icon: HistoryIcon },
  { id: 'reminders', label: 'Notifications', Icon: BellIcon },
];

function getInitials(name = 'Pickup Member') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'PM';
}

function Dashboard({
  user,
  selectedStreet = 'Aba Road',
  initialTab = 'overview',
  onUpdateUser,
  onSelectStreet,
  onOpenReport,
  onBackHome,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [historyFilter, setHistoryFilter] = useState('All');
  const [profileSaved, setProfileSaved] = useState(false);
  const [reminderSaved, setReminderSaved] = useState(false);
  const [catchupSent, setCatchupSent] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem('pickup_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [avatarUrl, setAvatarUrl] = useState(() => user?.avatarUrl || '');
  const fileInputRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('pickup_theme', theme);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleAvatarUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setAvatarUrl(dataUrl);
      onUpdateUser?.({ ...profileDraft, avatarUrl: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatarUrl('');
    onUpdateUser?.({ ...profileDraft, avatarUrl: '' });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const [profileDraft, setProfileDraft] = useState(() => ({
    fullName: user?.fullName || 'Chinedu Okafor',
    email: user?.email || 'chinedu@example.com',
    phone: user?.phone || '0803 123 4567',
    street: user?.street || selectedStreet || 'Aba Road',
    houseNumber: user?.houseNumber || 'Plot 14',
    gateNote: user?.gateNote || 'Leave tied bags beside the black gate by 6:30 AM.',
  }));

  const [reminders, setReminders] = useState({
    enabled: true,
    channel: 'WhatsApp',
    time: '7:00 PM',
    morningAlert: true,
  });

  const currentStreetObj =
    STREETS.find((s) => s.name === (user?.street || selectedStreet)) || STREETS[0];

  const filteredHistory =
    historyFilter === 'All'
      ? INITIAL_HISTORY
      : INITIAL_HISTORY.filter((row) => row.status === historyFilter);

  const handleTabSelect = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const handleProfileSave = (event) => {
    event.preventDefault();
    onUpdateUser?.(profileDraft);
    onSelectStreet?.(profileDraft.street);
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 3200);
  };

  const handleStreetChange = (streetName) => {
    onSelectStreet?.(streetName);
    setProfileDraft((prev) => ({ ...prev, street: streetName }));
    onUpdateUser?.({ ...profileDraft, street: streetName });
  };

  const handleSendTestReminder = () => {
    setReminderSaved(true);
    window.setTimeout(() => setReminderSaved(false), 3200);
  };

  const handleRequestCatchup = () => {
    setCatchupSent(true);
    window.setTimeout(() => setCatchupSent(false), 3500);
  };

  const displayName = user?.fullName || profileDraft.fullName;
  const initials = getInitials(displayName);

  return (
    <div className="dash-layout">
      {/* Sidebar */}
      <aside className="dash-sidebar" aria-label="Dashboard navigation">
        <div className="dash-sidebar__top">
          <button
            type="button"
            className="dash-mobile-toggle"
            aria-label="Toggle dashboard menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
          </button>

          <button
            type="button"
            className="dash-logo-btn"
            onClick={onBackHome}
            aria-label="Back to Pickup homepage"
          >
            <PickupLogoAnimation variant="dark" size="sm" active={false} />
          </button>
        </div>

        <div className={`dash-sidebar__body${mobileMenuOpen ? ' is-open' : ''}`}>
          <nav className="dash-nav">
            {NAV_ITEMS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`dash-nav-item${activeTab === id ? ' is-active' : ''}`}
                onClick={() => handleTabSelect(id)}
                aria-current={activeTab === id ? 'page' : undefined}
              >
                <span className="dash-nav-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="dash-sidebar__footer">
            <button
              type="button"
              className={`dash-side-action${activeTab === 'profile' ? ' is-active' : ''}`}
              onClick={() => handleTabSelect('profile')}
            >
              <UserIcon size={16} /> Profile
            </button>
            <button
              type="button"
              className={`dash-side-action${activeTab === 'settings' ? ' is-active' : ''}`}
              onClick={() => handleTabSelect('settings')}
            >
              {theme === 'dark' ? <SunIcon size={16} /> : <MoonIcon size={16} />} Settings
            </button>
            <button
              type="button"
              className="dash-side-action"
              onClick={handleToggleTheme}
            >
              {theme === 'dark' ? <SunIcon size={16} /> : <MoonIcon size={16} />}
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
            <button
              type="button"
              className="dash-side-action dash-side-action--logout"
              onClick={onLogout}
            >
              <LogOutIcon size={16} /> Log out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="dash-main">
        <header className="dash-topbar">
          <div>
            <span className="dash-pill-tag">{currentStreetObj.zone} · ACTIVE</span>
            <h1 className="dash-title">
              {activeTab === 'overview' && `Welcome back, ${displayName.split(' ')[0]}`}
              {activeTab === 'track' && 'Track Pickup Crew'}
              {activeTab === 'report' && 'Report Missed Pickup'}
              {activeTab === 'profile' && 'User Profile'}
              {activeTab === 'settings' && 'Settings'}
              {activeTab === 'schedule' && 'Street & Schedule'}
              {activeTab === 'reminders' && 'Reminder Preferences'}
              {activeTab === 'history' && 'Pickup History'}
            </h1>
          </div>

          <div className="dash-topbar__actions">
            <button
              type="button"
              className="dash-icon-btn"
              onClick={handleToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
            </button>
            <button
              type="button"
              className="dash-btn dash-btn--secondary"
              onClick={onOpenReport}
            >
              <AlertCircleIcon size={16} /> Report missed
            </button>
            <button
              type="button"
              className="dash-btn dash-btn--primary"
              onClick={handleRequestCatchup}
            >
              {catchupSent ? (
                <>
                  <CheckIcon size={16} /> Catch-up requested
                </>
              ) : (
                <>
                  <PlusIcon size={16} /> Catch-up pickup
                </>
              )}
            </button>
            <button
              type="button"
              className={`dash-avatar-btn${activeTab === 'profile' ? ' is-active' : ''}`}
              onClick={() => handleTabSelect('profile')}
              aria-label="Open profile"
              title={`${displayName} — Open profile`}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="dash-avatar-img" />
              ) : (
                <span className="dash-avatar dash-avatar--sm">{initials}</span>
              )}
            </button>
          </div>
        </header>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="dash-content">
            <div className="dash-quick-actions" aria-label="Quick navigation">
              <button
                type="button"
                className="dash-quick-tile"
                onClick={() => handleTabSelect('track')}
              >
                <span className="dash-quick-tile__icon dash-quick-tile__icon--teal">
                  <MapPinIcon size={18} />
                </span>
                <span>Track Crew</span>
              </button>
              <button
                type="button"
                className="dash-quick-tile"
                onClick={() => handleTabSelect('schedule')}
              >
                <span className="dash-quick-tile__icon dash-quick-tile__icon--yellow">
                  <CalendarIcon size={18} />
                </span>
                <span>Schedule</span>
              </button>
              <button
                type="button"
                className="dash-quick-tile"
                onClick={() => handleTabSelect('reminders')}
              >
                <span className="dash-quick-tile__icon dash-quick-tile__icon--lime">
                  <BellIcon size={18} />
                </span>
                <span>Reminders</span>
              </button>
              <button
                type="button"
                className="dash-quick-tile"
                onClick={() => handleTabSelect('history')}
              >
                <span className="dash-quick-tile__icon dash-quick-tile__icon--teal">
                  <HistoryIcon size={18} />
                </span>
                <span>History</span>
              </button>
              <button
                type="button"
                className="dash-quick-tile"
                onClick={() => handleTabSelect('profile')}
              >
                <span className="dash-quick-tile__icon dash-quick-tile__icon--pink">
                  <UserIcon size={18} />
                </span>
                <span>Profile</span>
              </button>
              <button
                type="button"
                className="dash-quick-tile"
                onClick={onOpenReport}
              >
                <span className="dash-quick-tile__icon dash-quick-tile__icon--cream">
                  <AlertCircleIcon size={18} />
                </span>
                <span>Report missed</span>
              </button>
            </div>

            <div className="dash-stats-grid">
              <div className="dash-stat-card dash-stat-card--yellow">
                <span className="dash-stat-label">NEXT PICKUP</span>
                <strong className="dash-stat-value">{currentStreetObj.day}</strong>
                <span className="dash-stat-sub">{currentStreetObj.name}</span>
              </div>

              <div className="dash-stat-card dash-stat-card--teal">
                <span className="dash-stat-label">WINDOW</span>
                <strong className="dash-stat-value">7–10 AM</strong>
                <span className="dash-stat-sub">Bags out by 6:30 AM</span>
              </div>

              <div className="dash-stat-card dash-stat-card--pink">
                <span className="dash-stat-label">COLLECTED</span>
                <strong className="dash-stat-value">12 Weeks</strong>
                <span className="dash-stat-sub">98% on-time route</span>
              </div>

              <div className="dash-stat-card dash-stat-card--lime">
                <span className="dash-stat-label">REMINDERS</span>
                <strong className="dash-stat-value">
                  {reminders.enabled ? reminders.time : 'Paused'}
                </strong>
                <span className="dash-stat-sub">Via {reminders.channel}</span>
              </div>
            </div>

            <div className="dash-grid-two">
              {/* Profile Snapshot Card */}
              <section className="dash-card" aria-label="Profile snapshot">
                <div className="dash-card__head">
                  <h2>Account Profile</h2>
                  <button
                    type="button"
                    className="dash-link-btn"
                    onClick={() => setActiveTab('profile')}
                  >
                    Edit profile →
                  </button>
                </div>

                <div className="dash-profile-snapshot">
                  <span className="dash-avatar dash-avatar--lg">{initials}</span>
                  <div>
                    <h3>{displayName}</h3>
                    <p>{profileDraft.email}</p>
                    <p>{profileDraft.phone}</p>
                    <span className="dash-status-badge dash-status-badge--active">
                      ● Active Weekly Pass
                    </span>
                  </div>
                </div>

                <div className="dash-info-list">
                  <div>
                    <span>Street</span>
                    <strong>{currentStreetObj.name}</strong>
                  </div>
                  <div>
                    <span>House / Gate</span>
                    <strong>{profileDraft.houseNumber}</strong>
                  </div>
                  <div>
                    <span>Drop-off note</span>
                    <strong>{profileDraft.gateNote}</strong>
                  </div>
                </div>
              </section>

              {/* Bag Prep & Next Route Card */}
              <section className="dash-card dash-card--forest" aria-label="Next pickup checklist">
                <div className="dash-card__head">
                  <h2>Next Collection Checklist</h2>
                  <span className="dash-pill-light">{currentStreetObj.day}</span>
                </div>

                <ul className="dash-checklist">
                  <li>
                    <span className="dash-check">✓</span>
                    <span>Tie household waste bags securely</span>
                  </li>
                  <li>
                    <span className="dash-check">✓</span>
                    <span>Place bags outside {profileDraft.houseNumber} gate by 6:30 AM</span>
                  </li>
                  <li>
                    <span className="dash-check">✓</span>
                    <span>Keep recyclables separated where possible</span>
                  </li>
                </ul>

                <button
                  type="button"
                  className="dash-btn dash-btn--primary dash-btn--full"
                  onClick={() => setActiveTab('schedule')}
                >
                  Change street or day →
                </button>
              </section>
            </div>

            {/* Recent History Preview */}
            <section className="dash-card" aria-label="Recent pickup history">
              <div className="dash-card__head">
                <h2>Recent Pickups</h2>
                <button
                  type="button"
                  className="dash-link-btn"
                  onClick={() => setActiveTab('history')}
                >
                  View all →
                </button>
              </div>

              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Date</th>
                      <th>Bags</th>
                      <th>Status</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {INITIAL_HISTORY.slice(0, 3).map((row) => (
                      <tr key={row.id}>
                        <td><strong>{row.id}</strong></td>
                        <td>{row.date}</td>
                        <td>{row.bags}</td>
                        <td>
                          <span className={`dash-status-badge dash-status-badge--${row.status.toLowerCase()}`}>
                            {row.status}
                          </span>
                        </td>
                        <td>{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* TRACK CREW TAB */}
        {activeTab === 'track' && (
          <div className="dash-content">
            <TrackerPage
              selectedStreet={currentStreetObj.name}
              onSelectStreet={handleStreetChange}
              onOpenReport={() => handleTabSelect('report')}
              embedded
            />
          </div>
        )}

        {/* REPORT MISSED PICKUP TAB */}
        {activeTab === 'report' && (
          <div className="dash-content">
            <MissedPickupPage
              streetName={currentStreetObj.name}
              onSelectStreet={handleStreetChange}
              onBackToDetails={() => handleTabSelect('schedule')}
              onBackHome={() => handleTabSelect('overview')}
            />
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="dash-content">
            <div className="dash-grid-two">
              <section className="dash-card" aria-label="Appearance settings">
                <div className="dash-card__head">
                  <h2>Appearance</h2>
                </div>
                <p className="dash-section-intro">
                  Choose your preferred display theme for the Pickup dashboard.
                </p>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={`dash-btn ${theme === 'light' ? 'dash-btn--primary' : 'dash-btn--secondary'}`}
                    onClick={() => setTheme('light')}
                  >
                    <SunIcon size={16} /> Light mode
                  </button>
                  <button
                    type="button"
                    className={`dash-btn ${theme === 'dark' ? 'dash-btn--primary' : 'dash-btn--secondary'}`}
                    onClick={() => setTheme('dark')}
                  >
                    <MoonIcon size={16} /> Dark mode
                  </button>
                </div>
              </section>

              <section className="dash-card" aria-label="Notification settings">
                <div className="dash-card__head">
                  <h2>Notifications &amp; Alerts</h2>
                </div>
                <label className="dash-checkbox-row">
                  <input
                    type="checkbox"
                    checked={reminders.enabled}
                    onChange={(e) =>
                      setReminders((r) => ({ ...r, enabled: e.target.checked }))
                    }
                  />
                  <span>Evening pickup reminder ({reminders.time})</span>
                </label>
                <label className="dash-checkbox-row">
                  <input
                    type="checkbox"
                    checked={reminders.morningAlert}
                    onChange={(e) =>
                      setReminders((r) => ({ ...r, morningAlert: e.target.checked }))
                    }
                  />
                  <span>Morning crew arrival alert</span>
                </label>
                <button
                  type="button"
                  className="dash-btn dash-btn--secondary"
                  style={{ marginTop: '12px' }}
                  onClick={() => handleTabSelect('reminders')}
                >
                  <BellIcon size={16} /> Full reminder settings
                </button>
              </section>

              <section className="dash-card" aria-label="Privacy and security">
                <div className="dash-card__head">
                  <h2>Privacy &amp; Security</h2>
                </div>
                <div className="dash-info-list">
                  <div>
                    <span>Signed in email</span>
                    <strong>{profileDraft.email}</strong>
                  </div>
                  <div>
                    <span>Collection street</span>
                    <strong>{currentStreetObj.name}</strong>
                  </div>
                  <div>
                    <span>Account status</span>
                    <strong>Active · Protected</strong>
                  </div>
                </div>
              </section>

              <section className="dash-card" aria-label="Account management">
                <div className="dash-card__head">
                  <h2>Account Management</h2>
                </div>
                <p className="dash-section-intro">
                  Update your password, edit personal details, sign out, or permanently remove your account.
                </p>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="dash-btn dash-btn--secondary"
                    onClick={() => handleTabSelect('profile')}
                  >
                    <UserIcon size={16} /> Edit profile
                  </button>
                  <button
                    type="button"
                    className="dash-btn dash-btn--secondary"
                    onClick={() => {
                      const next = window.prompt('Enter your new password (min 6 characters):');
                      if (next && next.trim().length >= 6) {
                        window.alert('Password updated successfully.');
                      } else if (next !== null) {
                        window.alert('Password must be at least 6 characters.');
                      }
                    }}
                  >
                    Change password
                  </button>
                  <button
                    type="button"
                    className="dash-btn dash-btn--secondary"
                    onClick={onLogout}
                  >
                    <LogOutIcon size={16} /> Log out
                  </button>
                  <button
                    type="button"
                    className="dash-btn dash-btn--secondary"
                    style={{ borderColor: '#b42318', color: '#b42318' }}
                    onClick={() => {
                      if (window.confirm('Are you sure you want to delete your Pickup account? This action cannot be undone.')) {
                        try {
                          window.localStorage.removeItem('pickup_user_profile');
                        } catch {
                          // Ignore storage restrictions
                        }
                        onLogout?.();
                      }
                    }}
                  >
                    Delete account
                  </button>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* USER PROFILE PAGE */}
        {activeTab === 'profile' && (
          <div className="dash-content">
            <div className="dash-profile-back">
              <button
                type="button"
                className="dash-link-btn"
                onClick={() => handleTabSelect('overview')}
              >
                <ArrowLeftIcon size={16} /> Back to Overview
              </button>
            </div>
            <div className="dash-grid-two dash-grid-two--profile">
              <section className="dash-card dash-profile-hero-card">
                <div className="dash-avatar-upload">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      className="dash-avatar dash-avatar--xl dash-avatar-img"
                    />
                  ) : (
                    <span className="dash-avatar dash-avatar--xl">{initials}</span>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="dash-file-input"
                    onChange={handleAvatarUpload}
                    aria-label="Upload profile picture"
                  />
                  <div className="dash-avatar-actions">
                    <button
                      type="button"
                      className="dash-btn dash-btn--secondary dash-btn--sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <CameraIcon size={15} /> Change photo
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        className="dash-link-btn"
                        onClick={handleRemoveAvatar}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                <h2>{displayName}</h2>
                <p>{profileDraft.email}</p>
                <span className="dash-status-badge dash-status-badge--active">
                  ● Weekly Doorstep Pass
                </span>

                <div className="dash-profile-meta">
                  <div>
                    <span>Zone</span>
                    <strong>{currentStreetObj.zone}</strong>
                  </div>
                  <div>
                    <span>Pickup day</span>
                    <strong>{currentStreetObj.day}</strong>
                  </div>
                  <div>
                    <span>Member since</span>
                    <strong>{user?.memberSince || 'Dec 2026'}</strong>
                  </div>
                </div>
              </section>

              <form className="dash-card dash-form" onSubmit={handleProfileSave}>
                <div className="dash-card__head">
                  <h2>Edit Profile Details</h2>
                </div>

                <div className="dash-form-grid">
                  <div className="dash-field">
                    <label htmlFor="prof-name">Full Name</label>
                    <input
                      id="prof-name"
                      type="text"
                      value={profileDraft.fullName}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, fullName: e.target.value }))
                      }
                      required
                    />
                  </div>

                  <div className="dash-field">
                    <label htmlFor="prof-phone">Phone Number</label>
                    <input
                      id="prof-phone"
                      type="tel"
                      value={profileDraft.phone}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, phone: e.target.value }))
                      }
                    />
                  </div>

                  <div className="dash-field">
                    <label htmlFor="prof-email">Email Address</label>
                    <input
                      id="prof-email"
                      type="email"
                      value={profileDraft.email}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, email: e.target.value }))
                      }
                      required
                    />
                  </div>

                  <div className="dash-field">
                    <label htmlFor="prof-house">House / Plot Number</label>
                    <input
                      id="prof-house"
                      type="text"
                      value={profileDraft.houseNumber}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, houseNumber: e.target.value }))
                      }
                    />
                  </div>

                  <div className="dash-field dash-field--full">
                    <label htmlFor="prof-street">Collection Street</label>
                    <select
                      id="prof-street"
                      value={profileDraft.street}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, street: e.target.value }))
                      }
                    >
                      {STREETS.map((s) => (
                        <option key={s.name} value={s.name}>
                          {s.name} ({s.day})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="dash-field dash-field--full">
                    <label htmlFor="prof-note">Gate / Drop-off Instructions</label>
                    <textarea
                      id="prof-note"
                      rows={3}
                      value={profileDraft.gateNote}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, gateNote: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="dash-form-footer">
                  <button type="submit" className="dash-btn dash-btn--primary">
                    Save profile changes
                  </button>
                  {profileSaved && (
                    <span className="dash-saved-msg" role="status">
                      ✓ Profile updated successfully
                    </span>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}

        {/* SCHEDULE & STREET TAB */}
        {activeTab === 'schedule' && (
          <div className="dash-content">
            <p className="dash-section-intro">
              Select your street below to immediately update your weekly collection day and zone.
            </p>
            <div className="dash-streets-grid">
              {STREETS.map((street) => {
                const isActive = street.name === currentStreetObj.name;
                return (
                  <button
                    key={street.name}
                    type="button"
                    className={`dash-street-tile dash-street-tile--${street.theme}${isActive ? ' is-selected' : ''}`}
                    onClick={() => handleStreetChange(street.name)}
                    aria-pressed={isActive}
                  >
                    <div className="dash-street-tile__top">
                      <span>{street.zone}</span>
                      <span>{isActive ? '✓ CURRENT' : 'SELECT'}</span>
                    </div>
                    <h3>{street.name}</h3>
                    <p>
                      <strong>{street.day}</strong> · {street.window}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* REMINDERS TAB */}
        {activeTab === 'reminders' && (
          <div className="dash-content">
            <section className="dash-card dash-reminders-card">
              <div className="dash-card__head">
                <h2>Evening &amp; Morning Reminders</h2>
                <label className="dash-switch">
                  <input
                    type="checkbox"
                    checked={reminders.enabled}
                    onChange={(e) =>
                      setReminders((r) => ({ ...r, enabled: e.target.checked }))
                    }
                  />
                  <span>{reminders.enabled ? 'Enabled' : 'Paused'}</span>
                </label>
              </div>

              <div className="dash-form-grid">
                <div className="dash-field">
                  <label htmlFor="rem-channel">Preferred Channel</label>
                  <select
                    id="rem-channel"
                    value={reminders.channel}
                    onChange={(e) =>
                      setReminders((r) => ({ ...r, channel: e.target.value }))
                    }
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="SMS">SMS</option>
                    <option value="Email">Email</option>
                  </select>
                </div>

                <div className="dash-field">
                  <label htmlFor="rem-time">Evening Reminder Time</label>
                  <select
                    id="rem-time"
                    value={reminders.time}
                    onChange={(e) =>
                      setReminders((r) => ({ ...r, time: e.target.value }))
                    }
                  >
                    <option value="6:00 PM">6:00 PM</option>
                    <option value="7:00 PM">7:00 PM</option>
                    <option value="8:00 PM">8:00 PM</option>
                  </select>
                </div>

                <div className="dash-field dash-field--full">
                  <label htmlFor="rem-contact">
                    {reminders.channel === 'Email'
                      ? 'Email Address'
                      : `${reminders.channel} Number`}
                  </label>
                  <input
                    id="rem-contact"
                    type={reminders.channel === 'Email' ? 'email' : 'tel'}
                    placeholder={
                      reminders.channel === 'Email'
                        ? 'you@example.com'
                        : '0803 123 4567'
                    }
                    value={
                      reminders.contact ??
                      (reminders.channel === 'Email'
                        ? profileDraft.email
                        : profileDraft.phone)
                    }
                    onChange={(e) =>
                      setReminders((r) => ({ ...r, contact: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <label className="dash-checkbox-row">
                <input
                  type="checkbox"
                  checked={reminders.morningAlert}
                  onChange={(e) =>
                    setReminders((r) => ({ ...r, morningAlert: e.target.checked }))
                  }
                />
                <span>Also send a quick 6:15 AM morning alert on pickup day</span>
              </label>

              <div className="dash-form-footer">
                <button
                  type="button"
                  className="dash-btn dash-btn--primary"
                  onClick={handleSendTestReminder}
                >
                  Save &amp; send test reminder
                </button>
                {reminderSaved && (
                  <span className="dash-saved-msg" role="status">
                    ✓ Test reminder scheduled via {reminders.channel} to{' '}
                    {reminders.contact ||
                      (reminders.channel === 'Email'
                        ? profileDraft.email
                        : profileDraft.phone)}{' '}
                    at {reminders.time}
                  </span>
                )}
              </div>
            </section>
          </div>
        )}

        {/* PICKUP HISTORY TAB */}
        {activeTab === 'history' && (
          <div className="dash-content">
            <section className="dash-card">
              <div className="dash-card__head dash-card__head--wrap">
                <h2>Collection Log</h2>
                <div className="dash-filter-pills">
                  {['All', 'Collected', 'Upcoming', 'Missed'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={`dash-filter-pill${historyFilter === status ? ' is-active' : ''}`}
                      onClick={() => setHistoryFilter(status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>Pickup ID</th>
                      <th>Date</th>
                      <th>Street</th>
                      <th>Bags</th>
                      <th>Status</th>
                      <th>Crew Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHistory.map((row) => (
                      <tr key={row.id}>
                        <td><strong>{row.id}</strong></td>
                        <td>{row.date}</td>
                        <td>{currentStreetObj.name}</td>
                        <td>{row.bags}</td>
                        <td>
                          <span className={`dash-status-badge dash-status-badge--${row.status.toLowerCase()}`}>
                            {row.status}
                          </span>
                        </td>
                        <td>{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
