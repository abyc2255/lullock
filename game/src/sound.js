// Sound: a low hum that starts soft and gets quieter as the night dims, and
// a gentle chime each time a star settles. All of it is made here with the
// Web Audio API — no audio files, no network. Sound only begins after the
// player first touches the game, and M quiets it entirely.
export function createSound() {
  let ctx = null;
  let humGain = null;
  let muted = false;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      humGain = ctx.createGain();
      humGain.gain.value = 0;
      humGain.connect(ctx.destination);
      for (const freq of [55, 82.41]) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.value = freq === 55 ? 0.5 : 0.22;
        osc.connect(g);
        g.connect(humGain);
        osc.start();
      }
      return true;
    } catch {
      return false;
    }
  }

  function setHum(level) {
    if (!ctx || !humGain) return;
    const target = muted ? 0 : 0.05 * level;
    humGain.gain.setTargetAtTime(target, ctx.currentTime, 1.5);
  }

  return {
    start() {
      if (ensure() && ctx.state === 'suspended') ctx.resume();
      setHum(1);
    },
    // level 1 is the opening hum, 0 is silence at the end of the night.
    quietTo(level) {
      setHum(level);
    },
    chime() {
      if (!ensure() || muted) return;
      const now = ctx.currentTime;
      for (const [i, freq] of [523.25, 659.25, 783.99].entries()) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, now + i * 0.12);
        g.gain.linearRampToValueAtTime(0.08, now + i * 0.12 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 1.4);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 1.5);
      }
    },
    toggleMute() {
      muted = !muted;
      setHum(1);
      return muted;
    },
  };
}
