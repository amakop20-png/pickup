import { useEffect, useRef, useState } from 'react';
import stationImage from '../assets/pickup-station.png';
import './Hero.css';

const BANNER_MESSAGES = [
  'KNOW YOUR DAY',
  'SET IT OUT',
  'WE PICK IT UP',
  'CLEANER STREETS',
];

function BurstLines({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 22L28 32M22 8L38 26M48 6L52 24M74 8L66 26M96 14L76 30M112 28L84 36M60 36L60 56M36 38L24 54M82 40L94 56"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Starburst({ className }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <polygon
        fill="currentColor"
        points="50,2 61,27 88,16 74,41 98,55 72,64 82,91 55,76 42,98 37,71 10,80 26,56 3,42 29,34 19,8 44,24"
      />
    </svg>
  );
}

function BannerGroup({ hidden = false }) {
  const repeated = [...BANNER_MESSAGES, ...BANNER_MESSAGES];
  return (
    <div className="hero-banner-group" aria-hidden={hidden || undefined}>
      {repeated.map((label, index) => (
        <span className="hero-banner-item" key={`${label}-${index}`}>
          <span className="hero-banner-text">{label}</span>
          <span className="hero-banner-dot" aria-hidden="true">
            •
          </span>
        </span>
      ))}
    </div>
  );
}

function Hero({ isReady = true }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setImageLoaded(true);
    }
  }, []);

  return (
    <section id="top" className={`hero${isReady ? ' hero--ready' : ''}`}>
      <div className="hero-stage">
        <BurstLines className="hero-decor hero-decor-burst-tl" />
        <span className="hero-decor hero-decor-dot-pink-lg" aria-hidden="true" />
        <Starburst className="hero-decor hero-decor-star-sage" />
        <span className="hero-decor hero-decor-dot-pink-tr" aria-hidden="true" />
        <BurstLines className="hero-decor hero-decor-burst-bc" />
        <span className="hero-decor hero-decor-dot-pink-bc" aria-hidden="true" />

        <div className="hero-inner">
          <div className="hero-content">
            <h1 className="hero-headline">
              <span className="hero-headline-bar hero-headline-bar--top">
                WHEN’S YOUR
              </span>
              <span className="hero-headline-bar hero-headline-bar--bottom">
                NEXT PICKUP?
              </span>
            </h1>

            <p className="hero-description">
              Choose your street once. We’ll remember the schedule and remind
              you before every pickup.
            </p>

            <div id="pickup-days" className="hero-pill">
              PORT HARCOURT PICKUP
            </div>

            <div id="get-started" className="hero-actions">
              <button
                className="hero-btn"
                type="button"
                onClick={() => {
                  document
                    .getElementById('pickup-days')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <span>Get started</span>
                <span className="hero-btn-arrow" aria-hidden="true">
                  →
                </span>
              </button>

              <a href="#how-it-works" className="hero-secondary-link">
                PORT HARCOURT · WEEKLY DOORSTEP COLLECTION
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div
              className={`hero-image${imageLoaded ? ' hero-image--loaded' : ' hero-image--loading'}`}
            >
              <img
                ref={imgRef}
                src={stationImage}
                alt="Modern Pickup waste and recycling collection station with Plastic, Paper, Metal, and General Waste bins"
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageLoaded(true)}
              />
            </div>

            <div className="hero-sticker-cluster">
              <Starburst className="hero-decor-star-lime" />
              <span className="hero-sticker-tag">BAGS OUT. STREET CLEAN.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-banner" aria-label="Service highlights">
        <div className="hero-banner-track">
          <BannerGroup />
          <BannerGroup hidden />
        </div>
      </div>
    </section>
  );
}

export default Hero;
