// Screenshot staging: ?shot=start|play|end (with &seed=N) paints one scene
// instead of running the loop, paints it twice and sets window.__shotReady.
// start — the title, bright; play — three stars settled, the night dimmed;
// end — the closing breathing cue.
import { SCREEN_BREATHE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { EVENT_SETTLE } from './world.js';

export function stageShot(name, world) {
  if (name === 'start') {
    world.reset();
    return { screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    world.reset();
    // Turn the ring into three settled stars by hand, so the shot shows the
    // middle of the night: dimmer, quieter, three stars lit.
    for (let i = 0; i < 3; i++) {
      world.state.settled += 1;
      world.state.dim = world.state.settled * 0.11;
    }
    world.state.beam = 2;
    world.state.ringAngle = 0.4;
    return { screen: SCREEN_PLAY };
  }
  // end
  world.reset();
  world.state.settled = 6;
  world.state.dim = 0.66;
  world.state.breathing = true;
  world.state.breathTime = 1.2;
  return { screen: SCREEN_BREATHE, event: EVENT_SETTLE };
}
