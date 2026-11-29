// Lullock tuning: one slow session, six stars, then a breathing close.
// Nothing here hurries: the ring drifts on its own, the player only nudges it.
export const STARS_TO_SETTLE = 6;
export const RING_SEGMENTS = 8;
export const DRIFT_PER_SECOND = 0.05; // radians per second, the ring's own slow turn
export const ALIGN_TOLERANCE = 0.16; // radians either side of the moon counts as aligned
export const DIM_PER_STAR = 0.11; // how much darker the scene gets per settled star
export const STEP = 1 / 60;
export const BREATHS = 3; // slow breaths in the closing cue
export const BREATH_SECONDS = 8; // one full in-and-out breath
