
import './Hero.css';

function Hero() {
  return (
    <section className="hero">
      <div className="hero-container">

        <div className="hero-content">

          <span className="hero-tag">
            <span className="hero-tag-dot"></span>
            SMARTER WASTE COLLECTION
          </span>

          <h1>
            Your Waste.
            <br />
            Our <span>Responsibility.</span>
          </h1>

          <p className="hero-description">
            Say goodbye to waste collection stress. Schedule
            convenient pickups, choose your location and let
            Pickup take care of the rest.
          </p>

          <div className="hero-actions">
            <a href="#pickup-locations" className="hero-btn">
              Get Started
              <span aria-hidden="true">↗</span>
            </a>

            <a href="#how-it-works" className="hero-secondary-btn">
              How it works
              <span aria-hidden="true">▶</span>
            </a>
          </div>

          <div className="hero-trust">
            <div className="hero-trust-icon">✓</div>
            <p>
              Simple scheduling.
              <strong> Reliable collection.</strong>
            </p>
          </div>

        </div>

        <div className="hero-visual">

          <div className="hero-image-wrapper">
            <img
              src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=85"
              alt="Waste recycling and responsible waste management"
              className="hero-image"
            />

            <div className="hero-image-overlay"></div>

            <div className="hero-image-label">
              <span className="hero-label-dot"></span>
              A cleaner community starts here
            </div>
          </div>

          <div className="hero-floating-card">
            <div className="floating-icon">♻</div>
            <div>
              <strong>Make a difference</strong>
              <p>One pickup at a time.</p>
            </div>
          </div>

          <div className="hero-decoration"></div>

        </div>

      </div>
    </section>
  );
}

export default Hero;

