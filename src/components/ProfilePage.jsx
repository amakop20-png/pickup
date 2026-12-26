import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftIcon,
  CameraIcon,
  CheckIcon,
  MoonIcon,
  SunIcon,
  UserIcon,
} from './Icons.jsx';
import './ProfilePage.css';

const STREETS = [
  'Aba Road',
  'Peter Odili Road',
  'Woji Road',
  'GRA Phase 2',
  'Trans-Amadi Industrial Layout',
  'Rumuola Road',
];

function getInitials(name = 'Pickup Member') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'PM'
  );
}

function ProfilePage({
  user,
  selectedStreet = 'Aba Road',
  onUpdateUser,
  onSelectStreet,
  onBackDashboard,
  onBackHome,
}) {
  const [draft, setDraft] = useState(() => ({
    fullName: user?.fullName || 'Chinedu Okafor',
    email: user?.email || 'chinedu@example.com',
    phone: user?.phone || '0803 123 4567',
    street: user?.street || selectedStreet || 'Aba Road',
    houseNumber: user?.houseNumber || 'Plot 14',
    gateNote:
      user?.gateNote || 'Leave tied bags beside the black gate by 6:30 AM.',
  }));
  const [avatarUrl, setAvatarUrl] = useState(() => user?.avatarUrl || '');
  const [saved, setSaved] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem('pickup_theme') === 'dark'
        ? 'dark'
        : 'light';
    } catch {
      return 'light';
    }
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('pickup_theme', theme);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme]);

  const handleAvatarUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setAvatarUrl(dataUrl);
      onUpdateUser?.({ ...draft, avatarUrl: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatarUrl('');
    onUpdateUser?.({ ...draft, avatarUrl: '' });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onUpdateUser?.({ ...draft, avatarUrl });
    onSelectStreet?.(draft.street);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  const initials = getInitials(draft.fullName);

  return (
    <section className="profile-page" aria-label="User profile page">
      <div className="profile-page__inner">
        <div className="profile-page__bar">
          <button
            type="button"
            className="profile-back-btn"
            onClick={user ? onBackDashboard : onBackHome}
          >
            <ArrowLeftIcon size={16} />
            {user ? 'Back to dashboard' : 'Back to home'}
          </button>

          <button
            type="button"
            className="profile-theme-btn"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <SunIcon size={16} /> : <MoonIcon size={16} />}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>

        <div className="profile-page__grid">
          <div className="profile-card profile-card--hero">
            <div className="profile-avatar-wrap">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={draft.fullName}
                  className="profile-avatar profile-avatar--img"
                />
              ) : (
                <span className="profile-avatar">{initials}</span>
              )}
            </div>

            <h1>{draft.fullName}</h1>
            <p>{draft.email}</p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="profile-file-input"
              onChange={handleAvatarUpload}
              aria-label="Upload profile picture"
            />

            <div className="profile-avatar-actions">
              <button
                type="button"
                className="profile-btn profile-btn--primary"
                onClick={() => fileInputRef.current?.click()}
              >
                <CameraIcon size={16} /> Change photo
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  className="profile-btn profile-btn--ghost"
                  onClick={handleRemoveAvatar}
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <form className="profile-card profile-form" onSubmit={handleSubmit}>
            <div className="profile-form__head">
              <UserIcon size={18} />
              <h2>Profile details</h2>
            </div>

            <div className="profile-form__grid">
              <label className="profile-field">
                <span>Full name</span>
                <input
                  type="text"
                  value={draft.fullName}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, fullName: e.target.value }))
                  }
                  required
                />
              </label>

              <label className="profile-field">
                <span>Email address</span>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, email: e.target.value }))
                  }
                  required
                />
              </label>

              <label className="profile-field">
                <span>Phone number</span>
                <input
                  type="tel"
                  value={draft.phone}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              </label>

              <label className="profile-field">
                <span>Pickup street</span>
                <select
                  value={draft.street}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, street: e.target.value }))
                  }
                >
                  {STREETS.map((street) => (
                    <option key={street} value={street}>
                      {street}
                    </option>
                  ))}
                </select>
              </label>

              <label className="profile-field profile-field--full">
                <span>House / Gate number</span>
                <input
                  type="text"
                  value={draft.houseNumber}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, houseNumber: e.target.value }))
                  }
                />
              </label>

              <label className="profile-field profile-field--full">
                <span>Drop-off note</span>
                <textarea
                  rows={3}
                  value={draft.gateNote}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, gateNote: e.target.value }))
                  }
                />
              </label>
            </div>

            <div className="profile-form__footer">
              <button type="submit" className="profile-btn profile-btn--save">
                {saved ? (
                  <>
                    <CheckIcon size={16} /> Saved
                  </>
                ) : (
                  'Save changes'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default ProfilePage;
