import { useMemo, useState } from 'react';
import PickupLogoAnimation from './PickupLogoAnimation.jsx';
import { ALL_STREETS } from '../data/streetsData.js';
import './OperationsPage.css';

const PARTNER_OPTIONS = ['CleanCo PH', 'GreenRoute', 'Unassigned', 'Pending'];

const STATUS_META = {
  published: { label: 'PUBLISHED', tone: 'published' },
  action: { label: 'ACTION', tone: 'action' },
  paused: { label: 'PAUSED', tone: 'paused' },
  draft: { label: 'DRAFT', tone: 'draft' },
};

const OPERATIONAL_DEFAULTS = {
  'aba-road': {
    status: 'published',
    scheduleCode: 'EST-PH-014',
    cadence: 'Weekly · Tuesday',
    pickupWindow: '7:00–9:00 AM',
    effectiveDate: '18 June 2026',
    capacity: '24 stops',
    partner: 'CleanCo PH',
    customerCount: 182,
    cardTheme: 'yellow',
  },
  'peter-odili': {
    status: 'action',
    scheduleCode: 'EST-PH-019',
    cadence: 'Weekly · Thursday',
    pickupWindow: '8:00–10:00 AM',
    effectiveDate: '20 June 2026',
    capacity: '19 stops',
    partner: 'Unassigned',
    customerCount: 146,
    cardTheme: 'teal',
  },
  'woji-road': {
    status: 'published',
    scheduleCode: 'EST-PH-022',
    cadence: 'Weekly · Saturday',
    pickupWindow: '7:00–9:00 AM',
    effectiveDate: '22 June 2026',
    capacity: '22 stops',
    partner: 'GreenRoute',
    customerCount: 164,
    cardTheme: 'pink',
  },
  'gra-phase-2': {
    status: 'draft',
    scheduleCode: 'EST-PH-031',
    cadence: 'Coming 01 July',
    pickupWindow: '7:00–9:00 AM',
    effectiveDate: '01 July 2026',
    capacity: '— stops',
    partner: 'Pending',
    customerCount: 92,
    cardTheme: 'mint',
  },
  'trans-amadi': {
    status: 'published',
    scheduleCode: 'EST-PH-035',
    cadence: 'Weekly · Wednesday',
    pickupWindow: '7:00–10:30 AM',
    effectiveDate: '19 June 2026',
    capacity: '18 stops',
    partner: 'CleanCo PH',
    customerCount: 118,
    cardTheme: 'teal',
  },
  rumuola: {
    status: 'paused',
    scheduleCode: 'EST-PH-041',
    cadence: 'Weekly · Friday',
    pickupWindow: '7:00–10:00 AM',
    effectiveDate: '26 June 2026',
    capacity: '16 stops',
    partner: 'GreenRoute',
    customerCount: 104,
    cardTheme: 'yellow',
  },
  elelenwo: {
    status: 'draft',
    scheduleCode: 'EST-PH-048',
    cadence: 'Coming 08 July',
    pickupWindow: '8:00–11:00 AM',
    effectiveDate: '08 July 2026',
    capacity: '— stops',
    partner: 'Pending',
    customerCount: 78,
    cardTheme: 'mint',
  },
};

const INITIAL_ZONES = ALL_STREETS.map((street, index) => {
  const defaults = OPERATIONAL_DEFAULTS[street.id] ?? {};
  return {
    id: street.id,
    name: street.name,
    area: street.area,
    zoneLabel: street.zone,
    codePrefix: street.codePrefix,
    scheduleCode: defaults.scheduleCode ?? `${street.codePrefix}-0${index + 1}`,
    status: defaults.status ?? 'draft',
    cadence: defaults.cadence ?? `Weekly · ${street.day}`,
    pickupWindow: defaults.pickupWindow ?? street.window,
    effectiveDate: defaults.effectiveDate ?? '18 June 2026',
    capacity: defaults.capacity ?? '20 stops',
    partner: defaults.partner ?? 'Unassigned',
    customerCount: defaults.customerCount ?? 120,
    cardTheme: defaults.cardTheme ?? street.theme ?? 'yellow',
  };
});

function buildDraft(zone) {
  return {
    cadence: zone.cadence,
    pickupWindow: zone.pickupWindow,
    effectiveDate: zone.effectiveDate,
    capacity: zone.capacity,
    partner: zone.partner,
  };
}

function OperationsPage({
  selectedStreet,
  onSelectStreet,
  onBackHome,
}) {
  const [zones, setZones] = useState(INITIAL_ZONES);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedZoneId, setSelectedZoneId] = useState(() => {
    const match = INITIAL_ZONES.find((zone) => zone.name === selectedStreet);
    return match ? match.id : INITIAL_ZONES[0].id;
  });
  const [draft, setDraft] = useState(() => {
    const match =
      INITIAL_ZONES.find((zone) => zone.name === selectedStreet) ??
      INITIAL_ZONES[0];
    return buildDraft(match);
  });
  const [publishMessage, setPublishMessage] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);

  const selectedZone = useMemo(
    () => zones.find((zone) => zone.id === selectedZoneId) ?? zones[0],
    [zones, selectedZoneId],
  );

  const counts = useMemo(() => {
    let active = 0;
    let paused = 0;
    let comingSoon = 0;
    for (const zone of zones) {
      if (zone.status === 'published' || zone.status === 'action') {
        active += 1;
      } else if (zone.status === 'paused') {
        paused += 1;
      } else if (zone.status === 'draft') {
        comingSoon += 1;
      }
    }
    return { active, paused, comingSoon };
  }, [zones]);

  const visibleZones = useMemo(() => {
    if (statusFilter === 'active') {
      return zones.filter(
        (zone) => zone.status === 'published' || zone.status === 'action',
      );
    }
    if (statusFilter === 'paused') {
      return zones.filter((zone) => zone.status === 'paused');
    }
    if (statusFilter === 'coming_soon') {
      return zones.filter((zone) => zone.status === 'draft');
    }
    // Show the 4 primary reference zones first, followed by remaining streets
    return zones;
  }, [zones, statusFilter]);

  const handleFilterToggle = (nextFilter) => {
    setStatusFilter((prev) => (prev === nextFilter ? 'all' : nextFilter));
  };

  const handleSelectZone = (zone) => {
    setSelectedZoneId(zone.id);
    setDraft(buildDraft(zone));
    setPublishMessage('');
    onSelectStreet?.(zone.name);
  };

  const handleFieldChange = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (publishMessage) {
      setPublishMessage('');
    }
  };

  const handlePublish = (event) => {
    event.preventDefault();
    const cleanedPartner = draft.partner.trim() || 'Unassigned';
    const nextStatus =
      cleanedPartner === 'Unassigned'
        ? 'action'
        : cleanedPartner === 'Pending'
          ? 'draft'
          : 'published';

    setZones((prev) =>
      prev.map((zone) =>
        zone.id === selectedZone.id
          ? {
              ...zone,
              cadence: draft.cadence.trim() || zone.cadence,
              pickupWindow: draft.pickupWindow.trim() || zone.pickupWindow,
              effectiveDate: draft.effectiveDate.trim() || zone.effectiveDate,
              capacity: draft.capacity.trim() || zone.capacity,
              partner: cleanedPartner,
              status: nextStatus,
            }
          : zone,
      ),
    );

    setPublishMessage(
      `Published update for ${selectedZone.name}. ${selectedZone.customerCount} customers queued for WhatsApp & SMS notification.`,
    );
  };

  const notificationText = `Pickup update for ${selectedZone.name} (${selectedZone.scheduleCode}): starting ${draft.effectiveDate || selectedZone.effectiveDate}, your schedule is ${draft.cadence || selectedZone.cadence}, ${draft.pickupWindow || selectedZone.pickupWindow}. Assigned partner: ${draft.partner || selectedZone.partner}. Reply HELP if you need support.`;

  return (
    <div className="ops-page">
      <header className="ops-topbar">
        <a
          href="#top"
          className="ops-topbar__logo"
          aria-label="Back to Pickup home"
          onClick={(event) => {
            event.preventDefault();
            onBackHome?.();
          }}
        >
          <PickupLogoAnimation variant="navbar" size="sm" active={false} />
        </a>

        <button
          type="button"
          className="ops-topbar__badge"
          onClick={() => onBackHome?.()}
          title="Return to customer view"
        >
          OPERATIONS
        </button>
      </header>

      <div className="ops-shell">
        <div className="ops-header">
          <span className="ops-pill ops-pill--cyan">MASTER SCHEDULE</span>
          <h1 className="ops-title">Control every active service zone.</h1>
          <p className="ops-subtitle">
            Publish recurring schedules, holiday exceptions, route capacity and
            partner assignments from one source.
          </p>
        </div>

        <div className="ops-grid">
          <section
            className="ops-card ops-zones-panel"
            aria-labelledby="ops-zones-heading"
          >
            <h2 id="ops-zones-heading" className="ops-section-title">
              Service zones
            </h2>

            <div className="ops-filters" role="group" aria-label="Filter zones by status">
              <button
                type="button"
                className={`ops-filter-pill ops-filter-pill--active${
                  statusFilter === 'active' ? ' is-selected' : ''
                }`}
                aria-pressed={statusFilter === 'active'}
                onClick={() => handleFilterToggle('active')}
              >
                ACTIVE {counts.active}
              </button>
              <button
                type="button"
                className={`ops-filter-pill ops-filter-pill--paused${
                  statusFilter === 'paused' ? ' is-selected' : ''
                }`}
                aria-pressed={statusFilter === 'paused'}
                onClick={() => handleFilterToggle('paused')}
              >
                PAUSED {counts.paused}
              </button>
              <button
                type="button"
                className={`ops-filter-pill ops-filter-pill--soon${
                  statusFilter === 'coming_soon' ? ' is-selected' : ''
                }`}
                aria-pressed={statusFilter === 'coming_soon'}
                onClick={() => handleFilterToggle('coming_soon')}
              >
                COMING SOON {counts.comingSoon}
              </button>
            </div>

            <div className="ops-zone-list">
              {visibleZones.map((zone) => {
                const status = STATUS_META[zone.status] ?? STATUS_META.draft;
                const isSelected = zone.id === selectedZone.id;
                const scheduleLine =
                  zone.status === 'draft'
                    ? zone.cadence
                    : `${zone.cadence.replace(/^Weekly\s*·\s*/i, '')} · ${zone.pickupWindow}`;

                return (
                  <article
                    key={zone.id}
                    className={`ops-zone-card ops-zone-card--${zone.cardTheme}${
                      isSelected ? ' is-selected' : ''
                    }`}
                  >
                    <div className="ops-zone-card__body">
                      <span
                        className={`ops-status-pill ops-status-pill--${status.tone}`}
                      >
                        {status.label}
                      </span>
                      <h3 className="ops-zone-card__name">{zone.name}</h3>
                      <p className="ops-zone-card__schedule">{scheduleLine}</p>
                      <p className="ops-zone-card__meta">
                        {zone.partner} · {zone.capacity}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="ops-zone-card__edit"
                      onClick={() => handleSelectZone(zone)}
                      aria-label={`Edit schedule for ${zone.name}`}
                      aria-pressed={isSelected}
                    >
                      <span>{isSelected ? 'Editing' : 'Edit'}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </article>
                );
              })}

              {visibleZones.length === 0 && (
                <p className="ops-empty">
                  No service zones match this status filter.
                </p>
              )}
            </div>
          </section>

          <aside className="ops-sidebar" aria-label="Schedule editor and preview">
            <form
              className="ops-card ops-editor-card"
              onSubmit={handlePublish}
              aria-labelledby="ops-editor-heading"
            >
              <h2 id="ops-editor-heading" className="ops-section-title">
                Edit schedule
              </h2>
              <p className="ops-editor-card__meta">
                {selectedZone.name.toUpperCase()} · {selectedZone.scheduleCode}
              </p>

              <div className="ops-field">
                <label htmlFor="ops-cadence">CADENCE</label>
                <input
                  id="ops-cadence"
                  type="text"
                  value={draft.cadence}
                  onChange={(event) =>
                    handleFieldChange('cadence', event.target.value)
                  }
                  required
                />
              </div>

              <div className="ops-field">
                <label htmlFor="ops-window">PICKUP WINDOW</label>
                <input
                  id="ops-window"
                  type="text"
                  value={draft.pickupWindow}
                  onChange={(event) =>
                    handleFieldChange('pickupWindow', event.target.value)
                  }
                  required
                />
              </div>

              <div className="ops-field">
                <label htmlFor="ops-effective-date">EFFECTIVE DATE</label>
                <input
                  id="ops-effective-date"
                  type="text"
                  value={draft.effectiveDate}
                  onChange={(event) =>
                    handleFieldChange('effectiveDate', event.target.value)
                  }
                  required
                />
              </div>

              <div className="ops-field">
                <label htmlFor="ops-capacity">ROUTE CAPACITY</label>
                <input
                  id="ops-capacity"
                  type="text"
                  value={draft.capacity}
                  onChange={(event) =>
                    handleFieldChange('capacity', event.target.value)
                  }
                  required
                />
              </div>

              <div className="ops-field">
                <label htmlFor="ops-partner">PARTNER</label>
                <input
                  id="ops-partner"
                  list="ops-partner-list"
                  type="text"
                  value={draft.partner}
                  onChange={(event) =>
                    handleFieldChange('partner', event.target.value)
                  }
                  required
                />
                <datalist id="ops-partner-list">
                  {PARTNER_OPTIONS.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
              </div>

              <button type="submit" className="ops-publish-btn">
                <span>Publish schedule change</span>
                <span aria-hidden="true">→</span>
              </button>

              {publishMessage && (
                <p className="ops-publish-feedback" role="status">
                  {publishMessage}
                </p>
              )}
            </form>

            <section
              className="ops-card ops-preview-card"
              aria-labelledby="ops-preview-heading"
            >
              <span className="ops-pill ops-pill--cyan">CHANGE PREVIEW</span>
              <h2 id="ops-preview-heading" className="ops-preview-card__title">
                {selectedZone.customerCount} customers will be notified.
              </h2>
              <p className="ops-preview-card__copy">
                WhatsApp and SMS will explain the new effective date and
                replacement window.
              </p>

              <button
                type="button"
                className="ops-preview-btn"
                onClick={() => setPreviewOpen(true)}
              >
                <span>Preview notification</span>
                <span aria-hidden="true">→</span>
              </button>
            </section>
          </aside>
        </div>
      </div>

      {previewOpen && (
        <div
          className="ops-modal-backdrop"
          role="presentation"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="ops-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ops-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="ops-modal__head">
              <span className="ops-pill ops-pill--cyan">
                NOTIFICATION PREVIEW
              </span>
              <button
                type="button"
                className="ops-modal__close"
                aria-label="Close preview"
                onClick={() => setPreviewOpen(false)}
              >
                ×
              </button>
            </div>
            <h3 id="ops-modal-title" className="ops-modal__title">
              WhatsApp &amp; SMS message ({selectedZone.customerCount}{' '}
              recipients)
            </h3>
            <p className="ops-modal__bubble">{notificationText}</p>
            <div className="ops-modal__meta">
              <span>Zone: {selectedZone.name}</span>
              <span>Effective: {draft.effectiveDate}</span>
            </div>
            <button
              type="button"
              className="ops-publish-btn"
              onClick={() => setPreviewOpen(false)}
            >
              <span>Done</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default OperationsPage;
