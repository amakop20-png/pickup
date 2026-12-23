import PickupLogoAnimation from './PickupLogoAnimation.jsx';
import './Footer.css';

function Footer({ onNavigate }) {
  const handleLink = (event, page, sectionId) => {
    if (!onNavigate) {
      return;
    }
    event.preventDefault();
    onNavigate(page, sectionId);
  };

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <a
            href="#top"
            className="site-footer__logo"
            aria-label="Pickup home"
            onClick={(e) => handleLink(e, 'home')}
          >
            <PickupLogoAnimation variant="dark" size="sm" active={false} />
          </a>
          <p className="site-footer__tagline">
            Cleaner streets across Port Harcourt. Every week.
          </p>
        </div>

        <nav className="site-footer__links" aria-label="Footer navigation">
          <a href="#pickup-days" onClick={(e) => handleLink(e, 'home', 'pickup-days')}>
            Pickup days
          </a>
          <a href="#street-details" onClick={(e) => handleLink(e, 'details')}>
            Street details
          </a>
          <a href="#report-missed" onClick={(e) => handleLink(e, 'report')}>
            Missed pickup
          </a>
          <a href="#activate" onClick={(e) => handleLink(e, 'activate')}>
            Activate pass
          </a>
          <a href="#signup" onClick={(e) => handleLink(e, 'signup')}>
            Sign up
          </a>
          <a href="#dashboard" onClick={(e) => handleLink(e, 'dashboard')}>
            Dashboard
          </a>
          <a href="#operations" onClick={(e) => handleLink(e, 'operations')}>
            Operations
          </a>
        </nav>

        <div className="site-footer__contact">
          <a href="mailto:hello@pickupph.ng">hello@pickupph.ng</a>
          <a href="tel:+2348030007425">+234 803 000 7425</a>
          <span>Port Harcourt, Rivers State</span>
        </div>

        <div className="site-footer__social" aria-label="Social links">
          <a
            href="https://wa.me/2348030007425"
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            X
          </a>
        </div>
      </div>

      <div className="site-footer__bottom">
        <p className="site-footer__copy">
          © 2026 Pickup Port Harcourt. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
