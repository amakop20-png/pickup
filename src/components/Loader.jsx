import { useState } from 'react';
import PickupLogoAnimation from './PickupLogoAnimation.jsx';
import {
  ANIMATION_PHASES,
  PICKUP_ANIMATION_TIMINGS,
} from './pickupAnimationConfig.js';
import './Loader.css';

function Loader({
  isHiding = false,
  onSequenceComplete,
  onSkip,
  holdDelayMs = PICKUP_ANIMATION_TIMINGS.HOLD_DELAY_MS,
}) {
  const [phase, setPhase] = useState(ANIMATION_PHASES.POP_OUT);

  return (
    <div
      className={`page-loader${isHiding ? ' page-loader--hidden' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Pickup"
      data-loader-phase={phase}
    >
      <div className="loader-card">
        <div className="loader-logo-stage">
          <PickupLogoAnimation
            variant="loader"
            size="lg"
            active={!isHiding}
            holdDelayMs={holdDelayMs}
            showPhaseLabel
            onPhaseChange={setPhase}
            onComplete={onSequenceComplete}
          />
        </div>

        <div className="loader-progress" aria-hidden="true">
          <span className="loader-progress__bar" />
        </div>

        {onSkip && (
          <button
            type="button"
            className="loader-skip-btn"
            onClick={onSkip}
          >
            Enter website <span aria-hidden="true">→</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default Loader;
