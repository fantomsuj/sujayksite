/* Inner pages: each title gets a line and its own way of getting there. */
import { TRACK, REST, tick, makeLine, at, trackAround, car, craft, evtol, pad, dashes, dot, headOf, holeOf, trainAt, riders, inOut, out, rgb, grey, mixC, mix, clamp, ramp, sizeCanvas } from './ink.js';

/** The crossing was drawn at 1x and plays a little faster, so nobody waits for the page. */
export const PACE = 1.6;

export class TitleLine {
  constructor(cv, kind) { this.cv = cv; this.kind = kind; }
  frame(t, still) {
    const T = still ? 9 : tick(t) * PACE, W = this.cv.parentElement.clientWidth, H = 56;
    if (T === this.last && W === this.W) return; this.last = T;
    if (W !== this.W) {
      this.W = W; const m = H / 2; let d = `M0,${m}L${W},${m}`;
      if (this.kind === 'boat') { d = `M0,${m}`; const n = Math.round(W / 46), l = W / n; for (let i = 0; i < n; i++) d += `q${l / 4},-7 ${l / 2},0t${l / 2},0`; }
      if (this.kind === 'plane') d = `M0,${H - 12}C${W * 0.3},${H - 12} ${W * 0.6},16 ${W},16`;
      this.line = makeLine({ letter: d, color: { train: 'red', boat: 'ochre', evtol: 'green', plane: 'blue' }[this.kind], width: W < 810 ? 4 : 5, seed: 60 });
    }
    const dpr = sizeCanvas(this.cv, W, H), ctx = this.cv.getContext('2d'), L = this.line, go = clamp((T - 0.35) / 2.3), e = inOut(go), cool = ramp(T, 2.8, 3.5);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const col = rgb(mixC(L.color, REST, cool)), grown = L.L * out(ramp(T, 0, 1.1)), k = W < 810 ? 0.8 : 1;
    if (this.kind === 'train') {
      const w = 22 * k, n = 4, len = n * w * 1.75, s = mix(-10, L.L - 2, e), cs = trainAt(s, n, w, 70), hole = holeOf(cs, 5);
      ctx.fillStyle = grey(TRACK + 10); trackAround(ctx, L, hole, grown);
      ctx.fillStyle = col; for (const [a, b, sd] of cs) if (a >= 0 && car(ctx, L, a, b, w, sd)) ctx.fill();
      riders(ctx, L, cs, w);
    } else if (this.kind === 'boat') {
      ctx.fillStyle = grey(TRACK + 10); const sz = 56 * k, s = mix(-40, L.L - sz / 2 - 2, e), q = at(L, s);
      trackAround(ctx, L, [s - sz * 0.62, s + sz * 0.62], grown);
      if (s > 0) craft(ctx, 'boat', q[0], H / 2 + Math.sin(T / PACE * 3) * 1.2, Math.sin(T / PACE * 2.4) * 0.05, sz, col, 5);
    } else if (this.kind === 'plane') {
      const sz = 46 * k, s = mix(-40, L.L - sz / 2 - 2, e), q = at(L, s);
      dashes(ctx, L, 0, s - sz * 0.7, grey(110), () => 1, 9, 9, 2);
      if (s > 0) craft(ctx, 'plane', q[0], q[1], headOf(q), sz, col, 9);
    } else { // straight up off one pad, along, and straight down onto the other
      const r = 16 * k, m = H / 2, fly = inOut(clamp((T - 0.9) / 1.7)), x = mix(r + 2, L.L - r - 2, fly), up = Math.min(ramp(T, 0.35, 0.95), 1 - ramp(T, 2.6, 3.1)), sz = 34 * k * mix(0.84, 1.1, up);
      pad(ctx, r + 2, m, r); pad(ctx, L.L - r - 2, m, r);
      dashes(ctx, L, r * 2 + 8, Math.min(x - sz * 0.6, L.L - r * 2 - 8), grey(110), () => 1, 9, 9, 2);
      evtol(ctx, x, m, 0, sz, col, up > 0 ? T * 11 : undefined);
      ctx.fillStyle = '#000'; ctx.beginPath(); for (let i = 0; i < 6; i++) dot(ctx, x + (0.17 - (i >> 1) * 0.15) * sz, m + (i & 1 ? 0.05 : -0.05) * sz, 0.042 * sz, i); ctx.fill();
    }
  }
}
