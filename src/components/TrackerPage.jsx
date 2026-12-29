import { useCallback, useEffect, useState } from 'react';
import LiveTrackingMap from './LiveTrackingMap.jsx';
import { ArrowLeftIcon, CheckIcon, AlertCircleIcon, MapPinIcon } from './Icons.jsx';
import { ALL_STREETS, getStreetByName } from '../data/streetsData.js';
import {
  TRACKING_MODE,
  TRACKING_STAGES,
  TRACKING_WS_URL,
  buildSimulatedSnapshot,
  fetchApiTracking,
} from '../services/trackingService.js';
import './TrackerPage.css';

const STAGE_INDEX = TRACKING_STAGES.reduce((acc, s, i) => ({ ...acc, [s.key]: i }), {});
const POLL_INTERVAL_MS = 15000;
const SIM_STEP_MS = 900;
const SIM_STEP_DELTA = 0.04;

function formatTimestamp(isoOrDate) {
  if (!isoOrDate) return '—';
  const date = new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return String(isoOrDate);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function TrackerPage({
  selectedStreet = 'Aba Road',
  onSelectStreet,
  onOpenReport,
  onBackHome,
  onBackDashboard,
  embedded = false,
}) {
  const streetObj = getStreetByName(selectedStreet);
  const isLocal = TRACKING_MODE === 'local';

  // Local simulation state
  const [simProgress, setSimProgress] = useState(0.28);
  const [simRunning, setSimRunning] = useState(false);
  const [manualStage, setManualStage] = useState(null);

  // Unified tracking state (populated by either local service or live API)
  const [tracking, setTracking] = useState(() =>
    isLocal ? buildSimulatedSnapshot(streetObj.name, 0.28) : null,
  );
  const [connectionState, setConnectionState] = useState(isLocal ? 'simulated' : 'loading');
  const [errorMessage, setErrorMessage] = useState('');

  // Keep local simulation synced with street / progress / manual stage
  useEffect(() => {
    if (!isLocal) return;
    setTracking(buildSimulatedSnapshot(streetObj.name, simProgress, manualStage));
    setConnectionState('simulated');
    setErrorMessage('');
  }, [isLocal, streetObj.name, simProgress, manualStage]);

  // Controlled local movement timer
  useEffect(() => {
    if (!isLocal || !simRunning) return undefined;
    const timer = window.setInterval(() => {
      setManualStage(null);
      setSimProgress((prev) => {
        const next = Math.min(1, Number((prev + SIM_STEP_DELTA).toFixed(3)));
        if (next >= 1) setSimRunning(false);
        return next;
      });
    }, SIM_STEP_MS);
    return () => window.clearInterval(timer);
  }, [isLocal, simRunning]);

  // API mode fetcher
  const loadApiTracking = useCallback(async () => {
    if (isLocal) return;
    try {
      const data = await fetchApiTracking(streetObj.name);
      setTracking(data);
      setConnectionState('live');
      setErrorMessage('');
    } catch {
      setTracking(null);
      setConnectionState('unavailable');
      setErrorMessage('Live vehicle GPS feed is unavailable. Showing your registered pickup address.');
    }
  }, [isLocal, streetObj.name]);

  useEffect(() => {
    if (isLocal) return undefined;
    loadApiTracking();

    if (TRACKING_WS_URL && tracking?.collectionId) {
      const ws = new WebSocket(`${TRACKING_WS_URL}/tracking/${tracking.collectionId}`);
      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          setTracking((prev) => (prev ? { ...prev, ...payload, isSimulated: false } : payload));
          setConnectionState('live');
        } catch {
          // Ignore malformed WS message
        }
      };
      ws.onerror = () => setConnectionState('unavailable');
      return () => ws.close();
    }

    const timer = window.setInterval(loadApiTracking, POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLocal, loadApiTracking]);

  const handleSimStart = () => {
    if (simProgress >= 1) setSimProgress(0.04);
    setManualStage(null);
    setSimRunning(true);
  };

  const handleSimPause = () => setSimRunning(false);

  const handleSimReset = () => {
    setSimRunning(false);
    setManualStage(null);
    setSimProgress(0);
  };

  const handleStageSelect = (stageKey) => {
    setSimRunning(false);
    setManualStage(stageKey);
    if (stageKey === 'scheduled' || stageKey === 'assigned') setSimProgress(0);
    else if (stageKey === 'dispatched') setSimProgress(0.08);
    else if (stageKey === 'en_route') setSimProgress(0.45);
    else if (stageKey === 'arriving_soon') setSimProgress(0.84);
    else if (stageKey === 'completed') setSimProgress(1);
  };

  const stageKey = tracking?.stage || 'scheduled';
  const currentStep = STAGE_INDEX[stageKey] ?? 0;

  const destination = tracking?.destination || {
    address: `${streetObj.name} (${streetObj.area})`,
    lat: streetObj.lat,
    lng: streetObj.lng,
  };

  const vehicleLocation = tracking?.location || null;
  const hasGps =
    vehicleLocation &&
    typeof vehicleLocation.lat === 'number' &&
    typeof vehicleLocation.lng === 'number';

  const statusBanner = isLocal
    ? `DEMO / SIMULATED · ${TRACKING_STAGES[currentStep].label}`
    : !hasGps
      ? connectionState === 'loading'
        ? 'Connecting to live tracking…'
        : 'No vehicle GPS available yet'
      : '';

  const content = (
    <div className={`tracker-inner${embedded ? ' tracker-inner--embedded' : ''}`}>
      {!embedded && (
        <header className="tracker-header">
          <div className="tracker-header__nav">
            {onBackDashboard ? (
              <button type="button" className="tracker-back-btn" onClick={onBackDashboard}>
                <ArrowLeftIcon size={16} /> Back to Dashboard
              </button>
            ) : (
              <button type="button" className="tracker-back-btn" onClick={onBackHome}>
                <ArrowLeftIcon size={16} /> Back to Home
              </button>
            )}
            <span className={`tracker-live-pill${connectionState === 'live' ? ' is-live' : ''}`}>
              {isLocal
                ? 'DEMO · SIMULATED ROUTE'
                : connectionState === 'live'
                  ? '● LIVE GPS CONNECTED'
                  : '○ AWAITING LIVE GPS'}
            </span>
          </div>

          <h1 className="tracker-title">Track Your Collection</h1>
          <p className="tracker-subtitle">
            {TRACKING_STAGES[currentStep].label} · {tracking?.scheduledWindow || streetObj.window}
            {tracking?.etaMinutes != null ? ` · ETA ${tracking.etaMinutes} min` : ''}
          </p>
        </header>
      )}

      {/* Local Simulation Toolbar */}
      {isLocal && (
        <div className="tracker-sim-bar" role="region" aria-label="Demo simulation controls">
          <span className="tracker-sim-badge">SIMULATED DEMO</span>
          <div className="tracker-sim-actions">
            {simRunning ? (
              <button type="button" className="tracker-retry-btn" onClick={handleSimPause}>
                Pause
              </button>
            ) : (
              <button type="button" className="tracker-retry-btn tracker-retry-btn--primary" onClick={handleSimStart}>
                {simProgress >= 1 ? 'Replay' : 'Start'}
              </button>
            )}
            <button type="button" className="tracker-retry-btn" onClick={handleSimReset}>
              Reset
            </button>
          </div>
          <label className="tracker-sim-stage-select">
            <span>Test stage</span>
            <select
              value={stageKey}
              onChange={(e) => handleStageSelect(e.target.value)}
              aria-label="Test tracking stage"
            >
              {TRACKING_STAGES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {/* Main Map-First Layout */}
      <div className="tracker-layout">
        <div className="tracker-map-col">
          <LiveTrackingMap
            destination={destination}
            vehicleLocation={vehicleLocation}
            route={tracking?.route || []}
            vehicleLabel={tracking?.vehicle?.plateNumber || 'Collection Vehicle'}
            statusBanner={statusBanner}
          />
          {errorMessage && (
            <div className="tracker-notice" role="status">
              <span>{errorMessage}</span>
              <button type="button" className="tracker-retry-btn" onClick={loadApiTracking}>
                Retry
              </button>
            </div>
          )}
        </div>

        <aside className="tracker-panel" aria-label="Tracking details">
          <section className="tracker-card tracker-card--summary">
            <div className="tracker-card__head">
              <h2>Collection Status</h2>
              <span className="tracker-zone-tag">{streetObj.zone}</span>
            </div>

            <div className="tracker-summary-metrics">
              <div>
                <span>Status</span>
                <strong>{TRACKING_STAGES[currentStep].label}</strong>
              </div>
              <div>
                <span>ETA</span>
                <strong>{tracking?.etaMinutes != null ? `${tracking.etaMinutes} min` : 'Pending'}</strong>
              </div>
              <div>
                <span>Distance</span>
                <strong>{tracking?.distanceKm != null ? `${tracking.distanceKm} km` : '—'}</strong>
              </div>
              <div>
                <span>Last Update</span>
                <strong>{formatTimestamp(vehicleLocation?.updatedAt)}</strong>
              </div>
            </div>
          </section>

          <section className="tracker-card tracker-card--forest">
            <div className="tracker-card__head">
              <h2>Vehicle &amp; Driver</h2>
              <MapPinIcon size={18} />
            </div>

            {tracking?.driver || tracking?.vehicle ? (
              <div className="tracker-crew-details">
                {tracking?.driver?.avatarUrl && (
                  <img
                    src={tracking.driver.avatarUrl}
                    alt={tracking.driver.name}
                    className="tracker-driver-avatar"
                  />
                )}
                <div>
                  <span>Driver</span>
                  <strong>{tracking.driver?.name || 'Not assigned'}</strong>
                </div>
                <div>
                  <span>Registration Number</span>
                  <strong>{tracking.vehicle?.plateNumber || 'Not assigned'}</strong>
                </div>
                <div>
                  <span>Vehicle Type</span>
                  <strong>{tracking.vehicle?.type || 'Collection Vehicle'}</strong>
                </div>
              </div>
            ) : (
              <p className="tracker-unassigned">
                A vehicle and driver will appear here once dispatched for {streetObj.name}.
              </p>
            )}

            {onOpenReport && (
              <button type="button" className="tracker-btn tracker-btn--ghost" onClick={onOpenReport}>
                <AlertCircleIcon size={16} /> Report missed pickup
              </button>
            )}
          </section>

          <section className="tracker-card">
            <label className="tracker-street-picker">
              <span>Collection Address / Street</span>
              <select
                value={streetObj.name}
                onChange={(e) => {
                  setSimRunning(false);
                  setManualStage(null);
                  onSelectStreet?.(e.target.value);
                }}
                aria-label="Select collection street"
              >
                {ALL_STREETS.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name} ({s.day})
                  </option>
                ))}
              </select>
            </label>
            <p className="tracker-address-note">{destination.address}</p>
          </section>
        </aside>
      </div>

      {/* 6-Stage Progress Indicator */}
      <section className="tracker-card" aria-label="Collection progress stages">
        <div className="tracker-card__head">
          <h2>Collection Progress</h2>
          <span className="tracker-updated">
            {tracking?.completedAt ? `Completed at ${formatTimestamp(tracking.completedAt)}` : `${streetObj.day} · ${streetObj.window}`}
          </span>
        </div>

        <ol className="tracker-stages tracker-stages--six">
          {TRACKING_STAGES.map((stage, index) => {
            const isDone = index < currentStep || (stage.key === 'completed' && stageKey === 'completed');
            const isCurrent = index === currentStep && stageKey !== 'completed';
            return (
              <li
                key={stage.key}
                className={`tracker-stage${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`}
              >
                <span className="tracker-stage__dot" aria-hidden="true">
                  {isDone ? <CheckIcon size={13} /> : index + 1}
                </span>
                <div>
                  <strong>{stage.label}</strong>
                  <p>{stage.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );

  if (embedded) return content;
  return <section className="tracker-page">{content}</section>;
}

export default TrackerPage;
