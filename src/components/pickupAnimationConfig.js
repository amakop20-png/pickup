/**
 * Exact timing configuration for the 6-step Pickup logo animation sequence:
 * 1. U pops vertically out of the waste bin
 * 2. U performs a smooth rolling/rotating animation
 * 3. Exact 3-minute (180,000 ms) delay after U finishes rolling
 * 4. Remaining letters of PICKUP pop out from the U one after another
 * 5. Complete Pickup logo is displayed
 * 6. Smoothly returns to the original default appearance
 */
export const PICKUP_ANIMATION_TIMINGS = Object.freeze({
  POP_OUT_MS: 750,
  ROLL_MS: 950,
  HOLD_DELAY_MS: 180000, // Exactly 3 minutes (180,000 ms)
  LETTER_STAGGER_MS: 140,
  LETTER_EMERGE_DURATION_MS: 560,
  EMERGE_TOTAL_MS: 1120, // 4 * 140ms stagger + 560ms last letter animation
  COMPLETE_HOLD_MS: 1600,
  RETURN_MS: 700,
});

export const ANIMATION_PHASES = Object.freeze({
  DEFAULT: 'default',
  POP_OUT: 'pop-out',
  ROLL: 'roll',
  HOLD: 'hold',
  EMERGE: 'emerge',
  COMPLETE: 'complete',
  RETURNING: 'returning',
});

export const PHASE_SEQUENCE = Object.freeze([
  ANIMATION_PHASES.POP_OUT,
  ANIMATION_PHASES.ROLL,
  ANIMATION_PHASES.HOLD,
  ANIMATION_PHASES.EMERGE,
  ANIMATION_PHASES.COMPLETE,
  ANIMATION_PHASES.RETURNING,
  ANIMATION_PHASES.DEFAULT,
]);

/**
 * Computes the exact duration in milliseconds for a given animation phase.
 * Guarantees HOLD_DELAY_MS defaults to exactly 180,000 ms.
 */
export function getPhaseDuration(phase, holdDelayMs = PICKUP_ANIMATION_TIMINGS.HOLD_DELAY_MS) {
  switch (phase) {
    case ANIMATION_PHASES.POP_OUT:
      return PICKUP_ANIMATION_TIMINGS.POP_OUT_MS;
    case ANIMATION_PHASES.ROLL:
      return PICKUP_ANIMATION_TIMINGS.ROLL_MS;
    case ANIMATION_PHASES.HOLD:
      return holdDelayMs;
    case ANIMATION_PHASES.EMERGE:
      return PICKUP_ANIMATION_TIMINGS.EMERGE_TOTAL_MS;
    case ANIMATION_PHASES.COMPLETE:
      return PICKUP_ANIMATION_TIMINGS.COMPLETE_HOLD_MS;
    case ANIMATION_PHASES.RETURNING:
      return PICKUP_ANIMATION_TIMINGS.RETURN_MS;
    default:
      return 0;
  }
}

export function getNextPhase(currentPhase) {
  const index = PHASE_SEQUENCE.indexOf(currentPhase);
  if (index === -1 || index >= PHASE_SEQUENCE.length - 1) {
    return ANIMATION_PHASES.DEFAULT;
  }
  return PHASE_SEQUENCE[index + 1];
}
