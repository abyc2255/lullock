// The painter: a dusk sky that deepens as stars settle, a ring of moon-phase
// arcs turning slowly, the moon waiting at the top, and, at the end, one
// breathing circle. Everything is drawn from the world state, so the
// screenshots show exactly what a player sees.
import { BREATH_SECONDS, RING_SEGMENTS, STARS_TO_SETTLE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHE = 'breathe';
export const SCREEN_DONE = 'done';

const TAU_R = Math.PI * 2;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
  }

  function sky(w, h, dim) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    const top = 20 + 18 * dim;
    g.addColorStop(0, `rgb(${top}, ${26 + 10 * dim}, ${51 + 14 * dim})`);
    g.addColorStop(1, `rgb(${8 + 8 * dim}, ${10 + 6 * dim}, ${26 + 10 * dim})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function drawStars(w, h, state, t) {
    for (let i = 0; i < state.settledStars.length; i++) {
      const s = state.settledStars[i];
      const lit = i < state.settled;
      const tw = 0.55 + 0.45 * Math.sin(t * 0.7 + s.twinkle);
      ctx.globalAlpha = lit ? 0.95 : 0.25 * tw;
      ctx.fillStyle = lit ? '#ffe9a8' : '#cdd7ff';
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.size * (lit ? 1.4 : 1), 0, TAU_R);
      ctx.fill();
      if (lit) {
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.size * 3.2, 0, TAU_R);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawMoon(w, h, dim) {
    const x = w / 2;
    const y = h * 0.16;
    const r = Math.min(w, h) * 0.055;
    ctx.globalAlpha = 0.9 - dim * 0.35;
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU_R);
    ctx.fill();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.arc(x, y, r * 1.7, 0, TAU_R);
    ctx.fill();
    ctx.globalAlpha = 1;
    return { x, y, r };
  }

  function drawRing(w, h, state, dim) {
    const cx = w / 2;
    const cy = h * 0.58;
    const r = Math.min(w, h) * 0.26;
    const thick = Math.max(10, Math.min(w, h) * 0.045);
    const seg = TAU_R / RING_SEGMENTS;
    for (let i = 0; i < RING_SEGMENTS; i++) {
      const a0 = state.ringAngle + i * seg;
      const isBeam = i === state.beam;
      ctx.beginPath();
      ctx.arc(cx, cy, r, a0 + 0.06, a0 + seg - 0.06);
      ctx.strokeStyle = isBeam ? '#ffe9a8' : `rgba(150, 170, 220, ${0.5 - dim * 0.25})`;
      ctx.lineWidth = isBeam ? thick * 1.25 : thick;
      ctx.lineCap = 'round';
      ctx.stroke();
      if (isBeam) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, a0 + 0.06, a0 + seg - 0.06);
        ctx.strokeStyle = 'rgba(255, 233, 168, 0.25)';
        ctx.lineWidth = thick * 2.2;
        ctx.stroke();
      }
    }
    // The ring's hub: a small crescent that never moves.
    ctx.fillStyle = `rgba(220, 228, 255, ${0.7 - dim * 0.3})`;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.16, 0, TAU_R);
    ctx.fill();
    ctx.fillStyle = '#141a33';
    ctx.beginPath();
    ctx.arc(cx + r * 0.07, cy - r * 0.03, r * 0.14, 0, TAU_R);
    ctx.fill();
  }

  function drawText(text, x, y, size, color, alpha = 1) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.font = `${size}px Georgia, 'Times New Roman', serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.globalAlpha = 1;
  }

  function draw(w, h, state, screen, t) {
    resize();
    const dim = state.dim;
    sky(w, h, dim);
    drawStars(w, h, state, t);
    drawMoon(w, h, dim);

    if (screen === SCREEN_TITLE) {
      drawText('Lullock', w / 2, h * 0.36, Math.round(Math.min(w, h) * 0.075), '#f4ead0');
      drawText('the Moon Ring — a slow puzzle for switching off', w / 2, h * 0.43, Math.round(Math.min(w, h) * 0.024), '#cdd7ff', 0.85);
      drawText('Drag the ring, or use ← →, until the glowing beam meets the moon.', w / 2, h * 0.82, Math.round(Math.min(w, h) * 0.022), '#cdd7ff', 0.8);
      drawText('Settle six stars. The night will dim and quiet as you go.', w / 2, h * 0.86, Math.round(Math.min(w, h) * 0.022), '#cdd7ff', 0.8);
      drawText('Press Space or click to begin', w / 2, h * 0.92, Math.round(Math.min(w, h) * 0.02), '#ffe9a8', 0.9);
      return;
    }

    if (screen === SCREEN_BREATHE || screen === SCREEN_DONE) {
      const phase = (state.breathTime % BREATH_SECONDS) / BREATH_SECONDS;
      const growing = phase < 0.5;
      const k = growing ? phase * 2 : (1 - phase) * 2;
      const base = Math.min(w, h) * 0.16;
      const r = base * (0.55 + 0.45 * k);
      const cx = w / 2;
      const cy = h * 0.5;
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.35, 0, TAU_R);
      ctx.fill();
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU_R);
      ctx.fill();
      ctx.globalAlpha = 1;
      drawText(growing ? 'Breathe in…' : 'Breathe out…', cx, cy, Math.round(Math.min(w, h) * 0.028), '#141a33');
      drawText('Six stars settled. The night is quiet now.', w / 2, h * 0.78, Math.round(Math.min(w, h) * 0.022), '#cdd7ff', 0.85);
      if (screen === SCREEN_DONE) {
        drawText('Good night.', w / 2, h * 0.86, Math.round(Math.min(w, h) * 0.032), '#f4ead0');
        drawText('Press Space or click to begin again', w / 2, h * 0.92, Math.round(Math.min(w, h) * 0.02), '#ffe9a8', 0.9);
      }
      return;
    }

    drawRing(w, h, state, dim);
    const remaining = STARS_TO_SETTLE - state.settled;
    drawText(
      remaining === 1 ? 'One star left to settle' : `${remaining} stars left to settle`,
      w / 2, h * 0.9, Math.round(Math.min(w, h) * 0.022), '#cdd7ff', 0.75,
    );
    drawText('Drag the ring, or use ← → — slowly', w / 2, h * 0.94, Math.round(Math.min(w, h) * 0.018), '#cdd7ff', 0.55);
  }

  return {
    draw(state, screen, t) {
      draw(canvas.width, canvas.height, state, screen, t);
    },
  };
}
