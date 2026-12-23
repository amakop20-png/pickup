import { useState } from 'react';
import PickupLogoAnimation from './PickupLogoAnimation.jsx';
import { PICKUP_ANIMATION_TIMINGS } from './pickupAnimationConfig.js';
import './Navbar.css';

function Navbar({
  holdDelayMs = PICKUP_ANIMATION_TIMINGS.HOLD_DELAY_MS,
  activePage = 'home',
  onNavigate,
  user = null,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoActive, setLogoActive] = useState(true);
  const [logoRunId, setLogoRunId] = useState(0);

  const closeMenu = () => setMenuOpen(false);

  const handleLogoClick = (event) => {
    event.preventDefault();
    closeMenu();
    setLogoActive(true);
    setLogoRunId((prev) => prev + 1);
    onNavigate?.('home');
  };

  const handleNavClick = (event, page, sectionId) => {
    event.preventDefault();
    closeMenu();
    onNavigate?.(page, sectionId);
  };

  return (
    <nav className="navbar" aria-label="Primary navigation">
      <div className="navbar-bar">
        <a
          href="#top"
          className="logo"
          onClick={handleLogoClick}
          aria-label="Pickup home"
        >
          <PickupLogoAnimation
            variant="navbar"
            size="sm"
            active={logoActive}
            runId={logoRunId}
            holdDelayMs={holdDelayMs}
            onComplete={() => setLogoActive(false)}
          />
        </a>

        <button
          className={`nav-toggle${menuOpen ? ' is-open' : ''}`}
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <div id="primary-nav" className={`nav-menu${menuOpen ? ' is-open' : ''}`}>
        <ul className="nav-links">
          <li>
            <a
              href="#pickup-days"
              aria-current={activePage === 'home' ? 'page' : undefined}
              onClick={(e) => handleNavClick(e, 'home', 'pickup-days')}
            >
              Pickup days
            </a>
          </li>
          <li>
            <a
              href="#street-details"
              aria-current={activePage === 'details' ? 'page' : undefined}
              onClick={(e) => handleNavClick(e, 'details')}
            >
              Street details
            </a>
          </li>
          <li>
            <a
              href="#report-missed"
              aria-current={activePage === 'report' ? 'page' : undefined}
              onClick={(e) => handleNavClick(e, 'report')}
            >
              Missed pickup
            </a>
          </li>
          <li>
            <a
              href={user ? '#dashboard' : '#login'}
              onClick={(e) => handleNavClick(e, user ? 'dashboard' : 'login')}
            >
              {user ? 'Dashboard' : 'Log in'}
            </a>
          </li>
        </ul>

        <a
          href={user ? '#dashboard' : '#signup'}
          className="nav-btn"
          onClick={(e) => handleNavClick(e, user ? 'dashboard' : 'signup')}
        >
          {user ? 'My account' : 'Sign up'}
          <span className="nav-btn-arrow" aria-hidden="true">
            →
          </span>
        </a>
      </div>
    </nav>
  );
}

export default Navbar;
