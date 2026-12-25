/* Inner pages: each title gets a line and its own way of getting there. */
import { TRACK, REST, tick, makeLine, at, trackAround, car, craft, dashes, dot, headOf, holeOf, trainAt, riders, inOut, out, rgb, grey, mixC, mix, clamp, ramp, hash, sizeCanvas } from './ink.js';

export class TitleLine {
  constructor(cv, kind) { this.cv = cv; this.kind = kind; }
  frame(t, still) {
    const T = still ? 9 : tick(t), W = this.cv.parentElement.clientWidth, H = 56;
    if (T === this.last && W === this.W) return; this.last = T;
    if (W !== this.W) {
      this.W = W; const m = H / 2; let d = `M0,${m}L${W},${m}`;
      if (this.kind === 'boat') { d = `M0,${m}`; const n = Math.round(W / 46), l = W / n; for (let i = 0; i < n; i++) d += `q${l / 4},-7 ${l / 2},0t${l / 2},0`; }
      if (this.kind === 'plane') d = `M0,${H - 12}C${W * 0.3},${H - 12} ${W * 0.6},16 ${W},16`;
      this.line = makeLine({ letter: d, color: { train: 'red', boat: 'ochre', foot: 'green', plane: 'blue' }[this.kind], width: W < 810 ? 4 : 5, seed: 60 });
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
      if (s > 0) craft(ctx, 'boat', q[0], H / 2 + Math.sin(T * 3) * 1.2, Math.sin(T * 2.4) * 0.05, sz, col, 5);
    } else if (this.kind === 'plane') {
      const sz = 46 * k, s = mix(-40, L.L - sz / 2 - 2, e), q = at(L, s);
      dashes(ctx, L, 0, s - sz * 0.7, grey(110), () => 1, 9, 9, 2);
      if (s > 0) craft(ctx, 'plane', q[0], q[1], headOf(q), sz, col, 9);
    } else {
      dashes(ctx, L, 0, grown, grey(TRACK + 16), () => 1, 2, 11, 2.4);
      ctx.fillStyle = col; ctx.beginPath();
      for (let i = 0; i < 18; i++) {
        const go2 = clamp((T - 0.3 - hash(i) * 0.9) / (1.7 + hash(i + 7) * 0.5)), home = L.L - 6 - hash(i + 3) * 74 * k, x = mix(-20, home, inOut(go2)), moving = go2 > 0 && go2 < 1;
        dot(ctx, x, H / 2 + (hash(i + 5) - 0.5) * 30 + (moving ? (hash(i + T * 12) - 0.5) * 3 : 0), 3.6 * k, i);
      }
      ctx.fill();
    }
  }
}
