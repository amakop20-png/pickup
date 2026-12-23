import { useState } from 'react';
import {
  ALL_STREETS,
  PRIMARY_STREETS,
  getStreetByName,
} from '../data/streetsData.js';
import PickupMap from './PickupMap.jsx';
import './CustomerPortal.css';

const PORTAL_TABS = [
  { id: 'activate', label: '1. Activate' },
  { id: 'street', label: '2. Street' },
  { id: 'dashboard', label: '3. Dashboard' },
  { id: 'schedule', label: '4. Schedule' },
  { id: 'request', label: '5. Request' },
  { id: 'gate', label: '6. Gate & Map' },
  { id: 'settings', label: '7. Settings' },
  { id: 'support', label: '8. Support' },
];

const PASS_BENEFITS = [
  { id: 'rem', color: 'lime', title: 'Evening SMS & email reminders', desc: 'Sent at 7:00 PM the night before collection.' },
  { id: 'win', color: 'lime', title: 'Morning route alerts', desc: 'Know when the truck enters your street zone.' },
  { id: 'rep', color: 'teal', title: 'One-tap catch-up requests', desc: 'Log missed bags without re-entering your address.' },
  { id: 'pas', color: 'yellow', title: 'Digital doorstep pass', desc: 'Verified code linked to your gate and weekly day.' },
];

function CustomerPortal({
  initialTab = 'activate',
  streetName,
  onSelectStreet,
  isActivated = false,
  activatedCode = '',
  onActivate,
  onBackHome,
  onOpenReport,
}) {
  const street = getStreetByName(streetName);
  const [activeTab, setActiveTab] = useState(initialTab);

  // Screen 1: Activate
  const [houseCode, setHouseCode] = useState(
    activatedCode || `${street.codePrefix}-104`
  );
  const [contactPhone, setContactPhone] = useState('0803 123 4567');

  // Screen 3: Dashboard checklist
  const [checklist, setChecklist] = useState({
    bagsTied: true,
    plasticsSorted: false,
    placedByGate: false,
  });

  // Screen 4: Schedule pause toggle
  const [schedulePaused, setSchedulePaused] = useState(false);

  // Screen 5: Catch-up / extra bag request
  const [requestType, setRequestType] = useState('Extra bags');
  const [bagCount, setBagCount] = useState('2');
  const [requestNote, setRequestNote] = useState('');
  const [requestSubmitted, setRequestSubmitted] = useState('');

  // Screen 6: Gate note
  const [gateLandmark, setGateLandmark] = useState(street.spotLandmark);
  const [gateSaved, setGateSaved] = useState(false);

  // Screen 7: Profile & notification settings
  const [profile, setProfile] = useState({
    fullName: 'Chinedu Okafor',
    phone: '0803 123 4567',
    email: 'chinedu@example.com',
  });
  const [profileSaved, setProfileSaved] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState({
    eveningSms: true,
    morningAlert: true,
    catchUpUpdates: true,
  });
  const [prefsSaved, setPrefsSaved] = useState(false);

  const handleStreetUpdate = (nextName) => {
    const next = getStreetByName(nextName);
    onSelectStreet?.(nextName);
    setHouseCode(`${next.codePrefix}-104`);
    setGateLandmark(next.spotLandmark);
  };

  const handleActivateSubmit = (event) => {
    event.preventDefault();
    const cleaned = houseCode.trim().toUpperCase() || `${street.codePrefix}-104`;
    setHouseCode(cleaned);
    onActivate?.({
      streetName: street.name,
      code: cleaned,
      phone: contactPhone.trim(),
    });
  };

  const handleRequestSubmit = (event) => {
    event.preventDefault();
    setRequestSubmitted(`REQ-${String(Date.now()).slice(-4)}`);
  };

  const handleProfileSave = (event) => {
    event.preventDefault();
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2200);
  };

  return (
    <section className="portal-shell" aria-label="Pickup Customer Portal">
      <div className="portal-inner">
        {/* Portal Top Bar */}
        <div className="portal-topbar">
          <button
            type="button"
            className="portal-back-btn"
            onClick={onBackHome}
          >
            ← Back to home
          </button>

          <div className="portal-tabs" role="tablist" aria-label="Customer portal screens">
            {PORTAL_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`portal-tab${activeTab === tab.id ? ' is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* SCREEN 1: ACTIVATE */}
        {activeTab === 'activate' && (
          <div className="portal-screen" role="tabpanel">
            <span className="section-pill section-pill--teal">ACTIVATE</span>
            <h1 className="portal-title">Activate pickup once.</h1>
            <p className="portal-subtitle">
              Enter your house code or pick your street to lock in your{' '}
              {street.day} doorstep collection.
            </p>

            <div className="portal-grid-2">
              <form className="portal-card portal-card--yellow" onSubmit={handleActivateSubmit}>
                <div className="portal-card-head">
                  <span className="section-pill section-pill--dark">STEP 01</span>
                  <span className="portal-zone-label">{street.zone}</span>
                </div>

                <div className="portal-field">
                  <label htmlFor="portal-act-street">YOUR STREET</label>
                  <select
                    id="portal-act-street"
                    value={street.name}
                    onChange={(e) => handleStreetUpdate(e.target.value)}
                  >
                    {ALL_STREETS.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.day})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="portal-field">
                  <label htmlFor="portal-act-code">HOUSE OR GATE CODE</label>
                  <input
                    id="portal-act-code"
                    type="text"
                    value={houseCode}
                    onChange={(e) => setHouseCode(e.target.value)}
                    required
                  />
                </div>

                <div className="portal-field">
                  <label htmlFor="portal-act-phone">REMINDER PHONE</label>
                  <input
                    id="portal-act-phone"
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                  />
                </div>

                <button type="submit" className="portal-btn portal-btn--dark">
                  {isActivated ? 'Update active pass →' : 'Activate pickup →'}
                </button>
              </form>

              <div className="portal-card portal-card--white">
                <ul className="portal-benefits-list">
                  {PASS_BENEFITS.map((item) => (
                    <li key={item.id}>
                      <span className={`portal-dot portal-dot--${item.color}`}>✓</span>
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.desc}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="portal-card portal-card--mint portal-pass-banner">
              <div>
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
                </p>
              </div>
              <div className="portal-pass-badge">
                <span>DOORSTEP PASS</span>
                <strong>{activatedCode || houseCode}</strong>
                <small>{street.day.toUpperCase()}</small>
              </div>
            </div>

            <div className="portal-bottom-actions">
              <button
                type="button"
                className="portal-btn portal-btn--lime"
                onClick={() => setActiveTab('dashboard')}
              >
                Open dashboard →
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 2: STREET */}
        {activeTab === 'street' && (
          <div className="portal-screen" role="tabpanel">
            <span className="section-pill section-pill--teal">STREET</span>
            <h1 className="portal-title">Change your pickup street.</h1>
            <p className="portal-subtitle">
              Select your Port Harcourt corridor to update your weekly collection day.
            </p>

            <div className="portal-grid-3">
              {PRIMARY_STREETS.map((item) => {
                const selected = item.name === street.name;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`portal-card portal-card--${item.theme} portal-street-btn${selected ? ' is-selected' : ''}`}
                    onClick={() => handleStreetUpdate(item.name)}
                  >
                    <span className="section-pill section-pill--dark">{item.zone}</span>
                    <h3>{item.name}</h3>
                    <p>
                      <strong>{item.day}</strong> · {item.window}
                    </p>
                    <span className="portal-street-tag">
                      {selected ? 'Selected street' : 'Select street →'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="portal-card portal-card--mint portal-inline-bar">
              <div>
                <strong>Active street: {street.name}</strong>
                <p>
                  {street.day}s · {street.window} · Reminder {street.reminderDay}
                </p>
              </div>
              <button
                type="button"
                className="portal-btn portal-btn--dark"
                onClick={() => setActiveTab('dashboard')}
              >
                Save &amp; view dashboard →
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 3: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="portal-screen" role="tabpanel">
            <span className="section-pill section-pill--teal">DASHBOARD</span>
            <h1 className="portal-title">Your pickup overview.</h1>

            <div className="portal-grid-4">
              <div className="portal-kpi portal-kpi--green">
                <span>NEXT PICKUP</span>
                <strong>{street.day}</strong>
                <small>{street.time}</small>
              </div>
              <div className="portal-kpi portal-kpi--yellow">
                <span>PASS CODE</span>
                <strong>{activatedCode || houseCode}</strong>
                <small>{isActivated ? 'Active' : 'Preview'}</small>
              </div>
              <div className="portal-kpi portal-kpi--teal">
                <span>REMINDER</span>
                <strong>{street.reminderDay.split(' · ')[0]}</strong>
                <small>7:00 PM</small>
              </div>
              <div className="portal-kpi portal-kpi--lime">
                <span>STREET ZONE</span>
                <strong>{street.zone}</strong>
                <small>{street.name}</small>
              </div>
            </div>

            <div className="portal-grid-2">
              <div className="portal-card portal-card--yellow">
                <span className="section-pill section-pill--dark">GATE CHECKLIST</span>
                <h3>Before {street.day} 6:30 AM</h3>
                <div className="portal-checklist">
                  {[
                    { key: 'bagsTied', label: 'Double-knot all household waste bags' },
                    { key: 'plasticsSorted', label: 'Keep clean plastics in a separate bag' },
                    { key: 'placedByGate', label: `Place bags at ${street.spotLandmark}` },
                  ].map((task) => (
                    <label key={task.key} className="portal-check-row">
                      <input
                        type="checkbox"
                        checked={checklist[task.key]}
                        onChange={(e) =>
                          setChecklist((prev) => ({
                            ...prev,
                            [task.key]: e.target.checked,
                          }))
                        }
                      />
                      <span>{task.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="portal-card portal-card--mint">
                <span className="section-pill section-pill--dark">QUICK ACTIONS</span>
                <h3>Manage this week&apos;s run</h3>
                <p>
                  Need extra bags collected or want to check your drop-off spot on
                  the map?
                </p>
                <div className="portal-stack-actions">
                  <button
                    type="button"
                    className="portal-btn portal-btn--lime"
                    onClick={() => setActiveTab('request')}
                  >
                    Request extra pickup →
                  </button>
                  <button
                    type="button"
                    className="portal-btn portal-btn--white"
                    onClick={() => setActiveTab('gate')}
                  >
                    View gate &amp; map
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 4: SCHEDULE */}
        {activeTab === 'schedule' && (
          <div className="portal-screen" role="tabpanel">
            <span className="section-pill section-pill--teal">SCHEDULE</span>
            <h1 className="portal-title">Weekly collection plan.</h1>

            <div className="portal-card portal-card--green portal-inline-bar">
              <div>
                <span className="section-pill section-pill--lime">
                  {schedulePaused ? 'PAUSED THIS WEEK' : 'ACTIVE SCHEDULE'}
                </span>
                <h2>
                  {street.name} · Every {street.day}
                </h2>
                <p>Collection window: {street.window}</p>
              </div>
              <button
                type="button"
                className="portal-btn portal-btn--lime"
                onClick={() => setSchedulePaused((prev) => !prev)}
              >
                {schedulePaused ? 'Resume schedule' : 'Pause next pickup'}
              </button>
            </div>

            <div className="portal-grid-3">
              <div className="portal-card portal-card--yellow">
                <span className="section-pill section-pill--dark">STEP 01</span>
                <h3>Evening ping</h3>
                <p>{street.reminderDay} SMS sent to {contactPhone}.</p>
              </div>
              <div className="portal-card portal-card--lime">
                <span className="section-pill section-pill--dark">STEP 02</span>
                <h3>Bags at gate</h3>
                <p>Set tied bags out by 6:30 AM at {street.spotLandmark}.</p>
              </div>
              <div className="portal-card portal-card--teal">
                <span className="section-pill section-pill--dark">STEP 03</span>
                <h3>Truck arrival</h3>
                <p>Crew clears your street between {street.window}.</p>
              </div>
            </div>

            <div className="portal-card portal-card--white portal-inline-bar">
              <div>
                <strong>Need to change your street day?</strong>
                <p>Switch corridors anytime before 5:00 PM the day prior.</p>
              </div>
              <button
                type="button"
                className="portal-btn portal-btn--lime"
                onClick={() => setActiveTab('street')}
              >
                Change street →
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 5: REQUEST */}
        {activeTab === 'request' && (
          <div className="portal-screen" role="tabpanel">
            <span className="section-pill section-pill--teal">REQUEST</span>
            <h1 className="portal-title">Request extra or catch-up pickup.</h1>

            <div className="portal-grid-2">
              <div className="portal-card portal-card--yellow">
                <span className="section-pill section-pill--dark">CURRENT ROUTE</span>
                <h3>{street.name}</h3>
                <p>
                  Regular day: <strong>{street.day}</strong> ({street.window})
                </p>
                <p>Zone: {street.zone}</p>
              </div>

              <form className="portal-card portal-card--white" onSubmit={handleRequestSubmit}>
                {requestSubmitted ? (
                  <div className="portal-success-box" role="status">
                    <span className="section-pill section-pill--teal">
                      LOGGED · {requestSubmitted}
                    </span>
                    <h3>{requestType} request received.</h3>
                    <p>
                      Dispatch logged {bagCount} bag(s) for {street.name}.
                    </p>
                    <button
                      type="button"
                      className="portal-btn portal-btn--lime"
                      onClick={() => setRequestSubmitted('')}
                    >
                      New request
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="portal-field">
                      <label htmlFor="req-type">REQUEST TYPE</label>
                      <select
                        id="req-type"
                        value={requestType}
                        onChange={(e) => setRequestType(e.target.value)}
                      >
                        <option value="Extra bags">Extra bags</option>
                        <option value="Missed pickup catch-up">Missed pickup catch-up</option>
                        <option value="Bulky garden waste">Bulky garden waste</option>
                      </select>
                    </div>

                    <div className="portal-field">
                      <label htmlFor="req-bags">NUMBER OF BAGS</label>
                      <input
                        id="req-bags"
                        type="number"
                        min="1"
                        max="20"
                        value={bagCount}
                        onChange={(e) => setBagCount(e.target.value)}
                        required
                      />
                    </div>

                    <div className="portal-field">
                      <label htmlFor="req-note">GATE NOTE</label>
                      <input
                        id="req-note"
                        type="text"
                        placeholder="e.g. Beside black pedestrian gate"
                        value={requestNote}
                        onChange={(e) => setRequestNote(e.target.value)}
                      />
                    </div>

                    <button type="submit" className="portal-btn portal-btn--lime">
                      Submit request →
                    </button>
                  </>
                )}
              </form>
            </div>

            <div className="portal-card portal-card--green portal-inline-bar">
              <div>
                <span className="section-pill section-pill--lime">MISSED PICKUP?</span>
                <h3>Use the dedicated missed-pickup report if your street was skipped.</h3>
              </div>
              <button
                type="button"
                className="portal-btn portal-btn--white"
                onClick={onOpenReport}
              >
                Open missed report →
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 6: GATE & MAP */}
        {activeTab === 'gate' && (
          <div className="portal-screen" role="tabpanel">
            <span className="section-pill section-pill--teal">GATE &amp; MAP</span>
            <h1 className="portal-title">Drop-off spot &amp; gate note.</h1>

            <div className="portal-grid-2">
              <div className="portal-col-stack">
                <div className="portal-card portal-card--green">
                  <span className="section-pill section-pill--lime">DROP-OFF SPOT</span>
                  <h3>{street.name}</h3>
                  <p>{street.dropOffNote}</p>
                </div>

                <div className="portal-card portal-card--yellow">
                  <div className="portal-field">
                    <label htmlFor="gate-landmark-input">LANDMARK FOR CREW</label>
                    <input
                      id="gate-landmark-input"
                      type="text"
                      value={gateLandmark}
                      onChange={(e) => setGateLandmark(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    className="portal-btn portal-btn--dark"
                    onClick={() => {
                      setGateSaved(true);
                      window.setTimeout(() => setGateSaved(false), 2000);
                    }}
                  >
                    {gateSaved ? 'Gate note saved' : 'Save gate note'}
                  </button>
                </div>
              </div>

              <div className="portal-card portal-card--white">
                <PickupMap
                  streets={ALL_STREETS}
                  selectedStreet={street.name}
                  onSelectStreet={handleStreetUpdate}
                  zoom={15}
                  height={280}
                  singleStreetMode
                />
                <div className="portal-bottom-actions">
                  <button
                    type="button"
                    className="portal-btn portal-btn--lime"
                    onClick={() => setActiveTab('dashboard')}
                  >
                    Confirm drop-off spot →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 7: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="portal-screen" role="tabpanel">
            <span className="section-pill section-pill--teal">SETTINGS</span>
            <h1 className="portal-title">Account &amp; reminders.</h1>

            <div className="portal-grid-2">
              <form className="portal-card portal-card--white" onSubmit={handleProfileSave}>
                <div className="portal-field">
                  <label htmlFor="prof-name">FULL NAME</label>
                  <input
                    id="prof-name"
                    type="text"
                    value={profile.fullName}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="portal-field">
                  <label htmlFor="prof-phone">PHONE NUMBER</label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="portal-field">
                  <label htmlFor="prof-email">EMAIL</label>
                  <input
                    id="prof-email"
                    type="email"
                    value={profile.email}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, email: e.target.value }))
                    }
                  />
                </div>
                <button type="submit" className="portal-btn portal-btn--dark">
                  {profileSaved ? 'Profile saved' : 'Save profile →'}
                </button>
              </form>

              <div className="portal-card portal-card--mint">
                <span className="section-pill section-pill--dark">NOTIFICATIONS</span>
                <h3>Reminder channels</h3>
                <div className="portal-checklist">
                  {[
                    { key: 'eveningSms', label: '7:00 PM evening SMS reminder' },
                    { key: 'morningAlert', label: 'Morning route arrival alert' },
                    { key: 'catchUpUpdates', label: 'Catch-up dispatch updates' },
                  ].map((item) => (
                    <label key={item.key} className="portal-check-row">
                      <input
                        type="checkbox"
                        checked={notifPrefs[item.key]}
                        onChange={(e) =>
                          setNotifPrefs((prev) => ({
                            ...prev,
                            [item.key]: e.target.checked,
                          }))
                        }
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  className="portal-btn portal-btn--lime"
                  onClick={() => {
                    setPrefsSaved(true);
                    window.setTimeout(() => setPrefsSaved(false), 2000);
                  }}
                >
                  {prefsSaved ? 'Preferences saved' : 'Save preferences'}
                </button>
              </div>
            </div>

            <div className="portal-card portal-card--green portal-inline-bar">
              <div>
                <strong>Current corridor: {street.name}</strong>
                <p>{street.area}</p>
              </div>
              <button
                type="button"
                className="portal-btn portal-btn--lime"
                onClick={() => setActiveTab('street')}
              >
                Switch street →
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 8: SUPPORT */}
        {activeTab === 'support' && (
          <div className="portal-screen" role="tabpanel">
            <span className="section-pill section-pill--teal">SUPPORT</span>
            <h1 className="portal-title">Help &amp; dispatch contact.</h1>

            <div className="portal-card portal-card--green portal-inline-bar">
              <div>
                <span className="section-pill section-pill--lime">DISPATCH DESK</span>
                <h2>Need urgent help with today&apos;s pickup?</h2>
                <p>Report a missed stop and our zone crew will follow up.</p>
              </div>
              <button
                type="button"
                className="portal-btn portal-btn--white"
                onClick={onOpenReport}
              >
                Report missed pickup →
              </button>
            </div>

            <div className="portal-grid-2">
              <div className="portal-card portal-card--yellow">
                <span className="section-pill section-pill--dark">PORT HARCOURT</span>
                <h3>Direct support</h3>
                <p>Phone: +234 803 000 7425</p>
                <p>Email: hello@pickupph.ng</p>
                <p>Hours: Mon – Sat, 6:30 AM – 6:00 PM</p>
              </div>

              <div className="portal-card portal-card--white">
                <span className="section-pill section-pill--teal">INCLUDED</span>
                <ul className="portal-benefits-list">
                  <li>
                    <span className="portal-dot portal-dot--lime">✓</span>
                    <div><strong>Weekly doorstep collection</strong></div>
                  </li>
                  <li>
                    <span className="portal-dot portal-dot--teal">✓</span>
                    <div><strong>Evening reminder notifications</strong></div>
                  </li>
                  <li>
                    <span className="portal-dot portal-dot--yellow">✓</span>
                    <div><strong>Free catch-up dispatch for missed stops</strong></div>
                  </li>
                </ul>
                <button
                  type="button"
                  className="portal-btn portal-btn--dark"
                  onClick={() => setActiveTab('dashboard')}
                >
                  Back to dashboard →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default CustomerPortal;
