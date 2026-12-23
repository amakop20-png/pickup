import { useEffect, useRef, useState } from 'react';
import {
  ANIMATION_PHASES,
  PICKUP_ANIMATION_TIMINGS,
  getNextPhase,
  getPhaseDuration,
} from './pickupAnimationConfig.js';
import './PickupLogoAnimation.css';

const EMERGING_LETTERS = [
  { id: 'p-1', char: 'P', slot: 'left', order: 4, fromUX: '3.75em', colorRole: 'primary' },
  { id: 'i-2', char: 'I', slot: 'left', order: 3, fromUX: '2.95em', colorRole: 'primary' },
  { id: 'c-3', char: 'C', slot: 'left', order: 2, fromUX: '2.15em', colorRole: 'primary' },
  { id: 'k-4', char: 'K', slot: 'left', order: 1, fromUX: '1.18em', colorRole: 'primary' },
  { id: 'p-6', char: 'P', slot: 'right', order: 0, fromUX: '-1.08em', colorRole: 'accent' },
];

/**
 * Reusable Pickup logo with the exact 6-step animation sequence:
 * 1. pop-out: Distinctive U pops vertically out of the waste bin
 * 2. roll: U performs a smooth rolling/rotating animation
 * 3. hold: U stays visible in its final position for exactly 180,000 ms (3 minutes)
 * 4. emerge: Remaining letters of PICKUP pop out from the U one after another
 * 5. complete: Complete Pickup logo is displayed
 * 6. returning -> default: Smoothly returns to the original default appearance
 */
function PickupLogoAnimation({
  variant = 'navbar',
  size = 'md',
  active = true,
  runId = 0,
  holdDelayMs = PICKUP_ANIMATION_TIMINGS.HOLD_DELAY_MS,
  showPhaseLabel = false,
  onPhaseChange,
  onComplete,
  className = '',
}) {
  const [phaseState, setPhaseState] = useState(() => ({
    runKey: `${active}-${runId}`,
    phase: active ? ANIMATION_PHASES.POP_OUT : ANIMATION_PHASES.DEFAULT,
  }));
  const onPhaseChangeRef = useRef(onPhaseChange);
  const onCompleteRef = useRef(onComplete);

  const currentRunKey = `${active}-${runId}`;
  const phase =
    phaseState.runKey === currentRunKey
      ? phaseState.phase
      : active
        ? ANIMATION_PHASES.POP_OUT
        : ANIMATION_PHASES.DEFAULT;

  useEffect(() => {
    onPhaseChangeRef.current = onPhaseChange;
  }, [onPhaseChange]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Strict sequential timer: next phase starts ONLY after current phase finishes
  useEffect(() => {
    onPhaseChangeRef.current?.(phase);

    if (!active || phase === ANIMATION_PHASES.DEFAULT) {
      return undefined;
    }

    const duration = getPhaseDuration(phase, holdDelayMs);
    const timer = window.setTimeout(() => {
      const next = getNextPhase(phase);
      setPhaseState({ runKey: currentRunKey, phase: next });
      if (next === ANIMATION_PHASES.DEFAULT) {
        onCompleteRef.current?.();
      }
    }, duration);

    return () => {
      window.clearTimeout(timer);
    };
  }, [active, phase, holdDelayMs, currentRunKey]);

  const leftLetters = EMERGING_LETTERS.filter((l) => l.slot === 'left');
  const rightLetters = EMERGING_LETTERS.filter((l) => l.slot === 'right');

  const phaseDescription = {
    [ANIMATION_PHASES.POP_OUT]: 'Launching Pickup U…',
    [ANIMATION_PHASES.ROLL]: 'Rolling into place…',
    [ANIMATION_PHASES.HOLD]: 'Preparing your Pickup schedule…',
    [ANIMATION_PHASES.EMERGE]: 'Building Pickup…',
    [ANIMATION_PHASES.COMPLETE]: 'Pickup ready',
    [ANIMATION_PHASES.RETURNING]: 'Finishing up…',
    [ANIMATION_PHASES.DEFAULT]: 'Pickup',
  }[phase];

  return (
    <span
      className={[
        'pickup-logo',
        `pickup-logo--${variant}`,
        `pickup-logo--${size}`,
        `pickup-logo--phase-${phase}`,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      data-animation-phase={phase}
      data-hold-delay-ms={holdDelayMs}
      aria-label="PICKUP"
    >
      <span className="pickup-logo__wordmark" aria-hidden="true">
        {leftLetters.map((letter) => (
          <span
            key={letter.id}
            className={`pickup-logo__letter pickup-logo__letter--${letter.colorRole}`}
            style={{
              '--from-u-x': letter.fromUX,
              '--emerge-delay': `${letter.order * PICKUP_ANIMATION_TIMINGS.LETTER_STAGGER_MS}ms`,
            }}
          >
            {letter.char}
          </span>
        ))}

        {/* Distinctive waste-bin U unit */}
        <span className="pickup-logo__u-stage">
          {/* Waste bin container (base + hinged lid + wheel) */}
          <svg
            className="pickup-logo__bin-back"
            viewBox="0 0 46 52"
            fill="none"
            focusable="false"
          >
            {/* Lid with handle — tilts open as U pops vertically out */}
            <g className="pickup-logo__bin-lid">
              <rect x="16" y="2.5" width="14" height="3.5" rx="1.75" fill="currentColor" />
              <rect x="6" y="7" width="34" height="4.5" rx="2.25" fill="currentColor" />
            </g>
            {/* Subtle bin silhouette behind the U during pop-out */}
            <path
              className="pickup-logo__bin-shell"
              d="M9 14H37L34.5 42C34.2 44.8 31.8 47 29 47H17C14.2 47 11.8 44.8 11.5 42L9 14Z"
              fill="currentColor"
              fillOpacity="0.22"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>

          {/* The distinctive Pickup U that pops vertically out and rolls */}
          <span className="pickup-logo__u-pop">
            <span className="pickup-logo__u-roll">
              <svg
                className="pickup-logo__u-glyph"
                viewBox="0 0 46 52"
                fill="none"
                focusable="false"
              >
                {/* Bold geometric U matching the Pickup station logo */}
                <path
                  d="M10.5 14V31.5C10.5 39.2 15.8 44.2 23 44.2C30.2 44.2 35.5 39.2 35.5 31.5V14H27.8V31.2C27.8 34.7 25.9 36.8 23 36.8C20.1 36.8 18.2 34.7 18.2 31.2V14H10.5Z"
                  fill="currentColor"
                />
                {/* Signature waste-bin wheel tucked at bottom-right of the U */}
                <circle
                  className="pickup-logo__u-wheel-outer"
                  cx="35.5"
                  cy="41.5"
                  r="5.5"
                />
                <circle
                  className="pickup-logo__u-wheel-inner"
                  cx="35.5"
                  cy="41.5"
                  r="2.2"
                />
              </svg>
            </span>
          </span>
        </span>

        {rightLetters.map((letter) => (
          <span
            key={letter.id}
            className={`pickup-logo__letter pickup-logo__letter--${letter.colorRole}`}
            style={{
              '--from-u-x': letter.fromUX,
              '--emerge-delay': `${letter.order * PICKUP_ANIMATION_TIMINGS.LETTER_STAGGER_MS}ms`,
            }}
          >
            {letter.char}
          </span>
        ))}
      </span>

      {showPhaseLabel && (
        <span className="pickup-logo__phase-label">{phaseDescription}</span>
      )}
    </span>
  );
}

export default PickupLogoAnimation;
