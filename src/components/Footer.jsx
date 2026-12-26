import PickupLogoAnimation from './PickupLogoAnimation.jsx';
import { WhatsAppIcon, InstagramIcon, XIcon } from './Icons.jsx';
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

        <div className="site-footer__about">
          <h3 className="site-footer__heading">About Us</h3>
          <p className="site-footer__tagline">
            Pickup is Port Harcourt’s reliable weekly doorstep waste collection
            service. We help households and businesses keep their streets clean
            with fixed pickup days, smart WhatsApp and SMS reminders, and fast
            catch-up support whenever you need it.
          </p>
        </div>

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
            aria-label="WhatsApp"
            title="WhatsApp"
          >
            <WhatsAppIcon size={20} />
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            title="Instagram"
          >
            <InstagramIcon size={20} />
          </a>
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X"
            title="X"
          >
            <XIcon size={18} />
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
