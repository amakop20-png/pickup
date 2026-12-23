import { useEffect, useRef, useState } from 'react';
import crewImage from '../assets/pickup-crew.jpg';
import PickupLogoAnimation from './PickupLogoAnimation.jsx';
import { PICKUP_ANIMATION_TIMINGS } from './pickupAnimationConfig.js';
import './HowItWorks.css';

const STEPS = [
  {
    number: '01',
    icon: '📍',
    badgeClass: 'how-step__badge--yellow',
    title: 'Choose your street',
    description: 'Select your Port Harcourt street once to see your weekly pickup day.',
  },
  {
    number: '02',
    icon: '🛍️',
    badgeClass: 'how-step__badge--pink',
    title: 'Bag & set it out',
    description: 'Tie your household waste bags and place them by your gate before 7:00 AM.',
  },
  {
    number: '03',
    icon: '🚚',
    badgeClass: 'how-step__badge--teal',
    title: 'Track collection',
    description: 'Our neighbourhood crew clears your bags cleanly on schedule every week.',
  },
];

/**
 * Layout 3 ("Bag it. Place it. We'll pick it up.")
 * Plays the exact 6-step Pickup logo animation over the Layout 3 media slot
 * and restores the original default crew image cleanly after the animation finishes.
 */
function HowItWorks({ holdDelayMs = PICKUP_ANIMATION_TIMINGS.HOLD_DELAY_MS }) {
  const sectionRef = useRef(null);
  const hasAutoPlayedRef = useRef(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [runId, setRunId] = useState(0);
  const [hasCompletedOnce, setHasCompletedOnce] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !hasAutoPlayedRef.current) {
          hasAutoPlayedRef.current = true;
          setIsAnimating(true);
          setRunId((prev) => prev + 1);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleAnimationComplete = () => {
    // Strictly restore the original default image after the animation finishes
    setIsAnimating(false);
    setHasCompletedOnce(true);
  };

  const handleReplay = () => {
    setIsAnimating(true);
    setRunId((prev) => prev + 1);
  };

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="how-section"
      aria-labelledby="how-heading"
      data-layout3-state={isAnimating ? 'animating' : 'default-image'}
    >
      <div className="how-inner">
        <div className="how-left">
          <span className="section-pill section-pill--pink">HOW IT WORKS</span>
          <h2 id="how-heading" className="how-title">
            Bag it. Place it.
            <br />
            We’ll pick it up.
          </h2>

          <div
            className={`how-media-card${isAnimating ? ' how-media-card--animating' : ''}`}
          >
            {/* Original default image — always restored cleanly when animation finishes */}
            <img
              src={crewImage}
              alt="Pickup neighbourhood waste collection crew carrying tied black bags"
              className="how-media-img"
            />
            <span className="how-media-pill">DOORSTEP CREW</span>

            {/* Layout 3 Pickup Logo Animation Overlay */}
            {isAnimating && (
              <div
                className="how-media-animation"
                role="status"
                aria-label="Pickup Layout 3 logo animation"
              >
                <PickupLogoAnimation
                  variant="layout3"
                  size="md"
                  active={isAnimating}
                  runId={runId}
                  holdDelayMs={holdDelayMs}
                  onComplete={handleAnimationComplete}
                />
              </div>
            )}

            {!isAnimating && (
              <button
                type="button"
                className="how-media-replay"
                onClick={handleReplay}
                aria-label="Replay Layout 3 Pickup logo animation"
              >
                {hasCompletedOnce ? '↻ Replay animation' : '▶ Play logo animation'}
              </button>
            )}
          </div>
        </div>

        <div className="how-card">
          <div className="how-steps-grid">
            {STEPS.map((step) => (
              <div key={step.number} className="how-step">
                <span className="how-step__num">{step.number}</span>
                <div className={`how-step__badge ${step.badgeClass}`} aria-hidden="true">
                  {step.icon}
                </div>
                <h3 className="how-step__title">{step.title}</h3>
                <p className="how-step__desc">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
