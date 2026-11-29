// The night itself: a ring of moon-phase arcs, one glowing beam arc, a moon
// waiting at the top, and six stars to settle. The ring drifts slowly on its
// own; the player turns it with a drag or the arrow keys. When the beam arc
// lines up with the moon, that star settles, the scene dims a step, and the
// hum quiets a step. Six settled stars end the puzzle and open the breathing
// cue. There is no score, no timer and no fail state.
import { ALIGN_TOLERANCE, BREATHS, BREATH_SECONDS, DIM_PER_STAR, DRIFT_PER_SECOND, RING_SEGMENTS, STARS_TO_SETTLE } from './config.js';

export const EVENT_SETTLE = 1;
export const EVENT_BREATHING = 2;

const TAU = Math.PI * 2;

function angleDistance(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

export function createWorld(random) {
  const state = {
    ringAngle: 0, // rotation of the ring, radians
    beam: 0, // which segment of the ring carries the glowing beam
    settled: 0, // stars settled so far
    settledStars: [], // star positions, fixed once the night is dealt
    dim: 0, // 0 bright .. 1 darkest; grows per settled star and with time
    elapsed: 0, // seconds spent turning the ring
    breathTime: 0, // seconds into the closing breathing cue
    breathing: false,
    done: false,
  };

  function dealStars() {
    state.settledStars = [];
    for (let i = 0; i < STARS_TO_SETTLE; i++) {
      state.settledStars.push({
        x: random.range(0.08, 0.92),
        y: random.range(0.08, 0.38),
        size: random.range(2, 4.5),
        twinkle: random.range(0, TAU),
      });
    }
  }

  function pickBeam() {
    // The next beam is never the one just settled, so the ring must turn.
    let next = state.beam;
    while (next === state.beam) next = Math.floor(random.next() * RING_SEGMENTS);
    state.beam = next;
  }

  function reset() {
    state.ringAngle = random.range(0, TAU);
    state.beam = Math.floor(random.next() * RING_SEGMENTS);
    state.settled = 0;
    state.dim = 0;
    state.elapsed = 0;
    state.breathTime = 0;
    state.breathing = false;
    state.done = false;
    dealStars();
  }

  function beamAngle() {
    // Centre of the beam segment, in ring coordinates, plus the ring's turn.
    return state.ringAngle + (state.beam + 0.5) * (TAU / RING_SEGMENTS);
  }

  function step(dt, turn) {
    if (state.done) return 0;
    state.elapsed += dt;
    // The ring drifts on its own, slow as a minute hand; the player's turn adds to it.
    state.ringAngle = (state.ringAngle + DRIFT_PER_SECOND * dt + turn * dt) % TAU;
    // A slow ambient dim, so even a long, unhurried session grows darker.
    state.dim = Math.min(1, state.settled * DIM_PER_STAR + state.elapsed * 0.002);
    if (state.breathing) {
      state.breathTime += dt;
      // A hair of slack: 1/60 s steps summed in binary float can land a
      // fraction under exactly three breaths.
      if (state.breathTime >= BREATHS * BREATH_SECONDS - 1e-6) state.done = true;
      return 0;
    }
    // The moon sits at the top of the sky (-PI/2). Close enough, and the star settles.
    if (Math.abs(angleDistance(beamAngle(), -Math.PI / 2)) < ALIGN_TOLERANCE) {
      state.settled += 1;
      state.dim = Math.min(1, state.settled * DIM_PER_STAR + state.elapsed * 0.002);
      if (state.settled >= STARS_TO_SETTLE) {
        state.breathing = true;
        return EVENT_SETTLE | EVENT_BREATHING;
      }
      pickBeam();
      return EVENT_SETTLE;
    }
    return 0;
  }

  reset();
  return { state, reset, step, beamAngle };
}
