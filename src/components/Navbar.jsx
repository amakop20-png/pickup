import { useState } from 'react';
import PickupLogoAnimation from './PickupLogoAnimation.jsx';
import { PICKUP_ANIMATION_TIMINGS } from './pickupAnimationConfig.js';
import { UserIcon } from './Icons.jsx';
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
              href="#top"
              aria-current={activePage === 'home' ? 'page' : undefined}
              onClick={(e) => handleNavClick(e, 'home')}
            >
              Home
            </a>
          </li>
          <li>
            <a
              href="#pickup-days"
              onClick={(e) => handleNavClick(e, 'home', 'pickup-days')}
            >
              Services
            </a>
          </li>
          <li>
            <a
              href="#how-it-works"
              onClick={(e) => handleNavClick(e, 'home', 'how-it-works')}
            >
              How It Works
            </a>
          </li>
          <li>
            <a
              href="#faq"
              onClick={(e) => handleNavClick(e, 'home', 'faq')}
            >
              Contact
            </a>
          </li>
        </ul>

        <div className="nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {user ? (
            <a
              href="#dashboard"
              className="nav-btn"
              onClick={(e) => handleNavClick(e, 'dashboard')}
            >
              <UserIcon size={16} /> Dashboard
            </a>
          ) : (
            <>
              <a
                href="#login"
                className="nav-btn"
                onClick={(e) => handleNavClick(e, 'login')}
              >
                Login
              </a>
              <a
                href="#signup"
                className="nav-btn"
                style={{ background: '#11181c', color: '#ffffff' }}
                onClick={(e) => handleNavClick(e, 'signup')}
              >
                Sign Up
              </a>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
