/* Drawing kit for the hand-inked transit map: tracks, train cars, dots, planes and boats.
   Everything at rest is grey; only what is moving has colour. */
const FPS = 12, TAU = Math.PI * 2;
const INK = {
  green: [70, 158, 112], blue: [88, 126, 184], red: [206, 74, 86], teal: [66, 160, 156],
  ochre: [184, 148, 78], purple: [146, 108, 166], magenta: [188, 72, 124], leaf: [128, 170, 80], orange: [212, 136, 66],
};
const TRACK = 62, REST = [205, 205, 205];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t) => 1 - (1 - t) ** 3;
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const grey = (v, a = 1) => rgb([v, v, v], a);
const mixC = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, seed) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(hash(i + seed * 57), hash(i + 1 + seed * 57), u) * 2 - 1; };
const tick = (t) => Math.floor(t * FPS) / FPS;

/* ---------- inked lines ---------- */
const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
const lengthOf = (d) => { probe.setAttribute('d', d); return probe.getTotalLength(); };
function makeLine({ pre = '', letter = '', post = '', color = 'red', width = 7, seed = 1 }) {
  const L0 = pre && letter ? lengthOf(pre) : 0, L1 = letter ? lengthOf(pre + letter) : 0, L = lengthOf(pre + letter + post);
  const n = Math.max(2, Math.ceil(L / 3)), p = [];
  for (let i = 0; i <= n; i++) { const q = probe.getPointAtLength((L * i) / n); p.push([q.x, q.y, 0, 0]); }
  for (let i = 0; i <= n; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1;
    p[i][2] = -dy / m; p[i][3] = dx / m;
  }
  return { p, n, L, L0, L1, color: INK[color], width, seed, ds: L / n };
}
function at(line, s) {
  const f = clamp(s / line.ds, 0, line.n - 1e-6), i = Math.floor(f), t = f - i, a = line.p[i], b = line.p[i + 1];
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t)];
}
/** Half-widths of the stroke's two sides at each point. The unevenness never changes, so it is worked out once. */
function edges(line) {
  const h = line.width / 2, k = line.width / 7, e = new Float32Array(line.n * 2 + 2);
  for (let i = 0; i <= line.n; i++) {
    const s = (i * line.ds) / k, sw = noise(s / 34, line.seed) * 0.6;
    for (const j of [0, 1]) e[i * 2 + j] = h + (sw + noise(s / 5, line.seed + 1 + j) * 0.55) * k;
  }
  return e;
}
/** Uneven felt-tip stroke between s0 and s1. */
function track(ctx, line, s0, s1) {
  s0 = Math.max(0, s0); s1 = Math.min(line.L, s1);
  if (s1 - s0 < 3) return;
  const e = (line.edges ??= edges(line)), back = [], i0 = Math.ceil(s0 / line.ds), i1 = Math.floor(s1 / line.ds);
  ctx.beginPath();
  for (let i = i0; i <= i1; i++) {
    const q = line.p[i], a = e[i * 2], b = e[i * 2 + 1];
    ctx.lineTo(q[0] + q[2] * a, q[1] + q[3] * a); back.push(q[0] - q[2] * b, q[1] - q[3] * b);
  }
  for (let i = back.length - 2; i >= 0; i -= 2) ctx.lineTo(back[i], back[i + 1]);
  ctx.closePath(); ctx.fill();
}
function trackAround(ctx, line, hole, upto = line.L) {
  if (!hole) return track(ctx, line, 0, upto);
  track(ctx, line, 0, Math.min(upto, hole[0])); track(ctx, line, hole[1], upto);
}
/** One car, bent along its line. */
function car(ctx, line, s0, s1, w, seed) {
  if (s1 < 1 || s0 > line.L - 1) return false;
  const h = w / 2, k = w / 50, r = Math.min(3 * k, (s1 - s0) / 2), n = 22, L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const e = i / n, s = mix(s0, s1, e - (Math.sin(e * TAU) / TAU) * 0.97), q = at(line, s), d = Math.min(s - s0, s1 - s);
    const c = d < r ? r - Math.sqrt(Math.max(0, r * r - (r - d) ** 2)) : 0;
    const a = h - c + noise(i * 0.5, seed) * 0.8 * k, b = h - c + noise(i * 0.5, seed + 3) * 0.8 * k;
    L.push(q[0] + q[2] * a, q[1] + q[3] * a); R.push(q[0] - q[2] * b, q[1] - q[3] * b);
  }
  ctx.beginPath(); ctx.moveTo(L[0], L[1]);
  for (let i = 2; i < L.length; i += 2) ctx.lineTo(L[i], L[i + 1]);
  for (let i = R.length - 2; i >= 0; i -= 2) ctx.lineTo(R[i], R[i + 1]);
  ctx.closePath(); return true;
}
function dot(ctx, x, y, r, seed) {
  const P = []; for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, q = r * (1.08 + noise(i * 1.3, seed) * 0.17); P.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
  ctx.moveTo((P[6][0] + P[0][0]) / 2, (P[6][1] + P[0][1]) / 2);
  for (let i = 0; i < 7; i++) { const b = P[(i + 1) % 7]; ctx.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + b[0]) / 2, (P[i][1] + b[1]) / 2); }
  ctx.closePath();
}
const seat = (cs, j) => [0.17 + 0.22 * (j >> 1) + (hash(cs * 9 + j) - 0.5) * 0.09, (j & 1 ? 0.21 : -0.21) + (hash(cs * 5 + j * 3) - 0.5) * 0.12];
function riders(ctx, line, cs, w, a = 1) {
  ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath();
  for (const [s0, s1, sd] of cs) {
    if (s0 < 0 || s1 > line.L) continue;
    for (let j = 0; j < 8; j++) if (hash(sd * 3 + j * 7) > 0.14) {
      const st = seat(sd, j), q = at(line, mix(s0, s1, st[0])); dot(ctx, q[0] + q[2] * w * st[1], q[1] + q[3] * w * st[1], w * 0.1, sd + j);
    }
  }
  ctx.fill();
}
/** A train of n cars whose nose is at s. */
function trainAt(s, n, w, seed, dir = 1) {
  const len = w * 1.55, g = w * 0.2, cs = [];
  for (let i = 0; i < n; i++) { const a = s - dir * i * (len + g); cs.push(dir > 0 ? [a - len, a, seed + i] : [a, a + len, seed + i]); }
  return cs;
}
const holeOf = (cs, m) => [Math.min(...cs.map((c) => c[0])) - m, Math.max(...cs.map((c) => c[1])) + m];

/* ---------- planes and boats, seen from above; nose along +x, length 1 ---------- */
const PLANE = [[[0.14, 0.05], [-0.13, 0.5], [-0.24, 0.5], [-0.12, 0.05], [-0.36, 0.05], [-0.5, 0.2], [-0.57, 0.2], [-0.5, 0],
  [-0.57, -0.2], [-0.5, -0.2], [-0.36, -0.05], [-0.12, -0.05], [-0.24, -0.5], [-0.13, -0.5], [0.14, -0.05]]];
const HULL = [[-0.5, -0.15], [-0.42, -0.19], [0.16, -0.2], [0.38, -0.1], [0.52, 0], [0.38, 0.1], [0.16, 0.2], [-0.42, 0.19], [-0.5, 0.15]];
function poly(ctx, pts, seed, j = 0.008) {
  ctx.beginPath(); pts.forEach(([x, y], i) => ctx.lineTo(x + (hash(seed + i) - 0.5) * j * 2, y + (hash(seed + i + 40) - 0.5) * j * 2)); ctx.closePath();
}
function craft(ctx, kind, x, y, ang, size, color, seed = 1, empty = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(size, size); ctx.lineJoin = 'round';
  const shape = () => {
    if (kind === 'plane') {
      poly(ctx, PLANE[0], seed); ctx.stroke(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, 0.52, 0.085, 0, 0, TAU); ctx.stroke(); ctx.fill();
    } else { poly(ctx, HULL, seed); ctx.stroke(); ctx.fill(); }
  };
  ctx.fillStyle = ctx.strokeStyle = '#000'; ctx.lineWidth = 0.2; shape(); // lift it off whatever is below
  ctx.fillStyle = ctx.strokeStyle = color; ctx.lineWidth = 0.05; shape();
  if (empty) return ctx.restore(); // the town seats its own passengers
  ctx.fillStyle = '#000'; ctx.beginPath();
  if (kind === 'plane') for (let i = 0; i < 7; i++) dot(ctx, 0.3 - i * 0.1, (hash(seed + i) - 0.5) * 0.04, 0.03, i);
  else for (let i = 0; i < 10; i++) if (i !== 3) dot(ctx, 0.2 - (i >> 1) * 0.13, (i & 1 ? 0.085 : -0.085) + (hash(seed + i) - 0.5) * 0.03, 0.036, i);
  ctx.fill(); ctx.restore();
}
const headOf = (q, back) => Math.atan2(-q[2], q[3]) + (back ? Math.PI : 0);
function dashes(ctx, line, s0, s1, color, alpha, on = 9, off = 9, w = 2) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  for (let s = Math.max(0, Math.ceil(s0 / (on + off)) * (on + off)); s < Math.min(line.L, s1) - on; s += on + off) {
    const a = at(line, s), b = at(line, s + on * (0.8 + hash(s) * 0.3));
    ctx.globalAlpha = alpha(s); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** An eVTOL from above: a cabin, a wing and four rotors on booms. `spin` is the blades' angle; leave it out when they are still. */
const ROTORS = [[0.25, 0.35], [0.25, -0.35], [-0.21, 0.35], [-0.21, -0.35]];
export function evtol(ctx, x, y, ang, size, color, spin) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(size, size); ctx.lineCap = ctx.lineJoin = 'round';
  const body = () => {
    ctx.beginPath(); ctx.moveTo(0.02, -0.35); ctx.lineTo(0.02, 0.35); for (const y of [-0.35, 0.35]) { ctx.moveTo(-0.21, y); ctx.lineTo(0.25, y); }
    ctx.moveTo(-0.3, 0); ctx.lineTo(-0.5, 0); ctx.moveTo(-0.5, -0.13); ctx.lineTo(-0.5, 0.13); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 0.36, 0.125, 0, 0, TAU); ctx.fill();
  };
  ctx.fillStyle = ctx.strokeStyle = '#000'; ctx.lineWidth = 0.2; body(); // lift it off whatever is below
  ctx.beginPath(); for (const [u, v] of ROTORS) { ctx.moveTo(u + 0.23, v); ctx.arc(u, v, 0.23, 0, TAU); } ctx.fill();
  ctx.fillStyle = ctx.strokeStyle = color; ctx.lineWidth = 0.075; body();
  ROTORS.forEach(([u, v], i) => {
    const a = (spin ?? 0.5) * (i % 3 ? 1 : -1) + i, c = Math.cos(a) * 0.17, s = Math.sin(a) * 0.17;
    ctx.lineWidth = 0.028; ctx.beginPath(); ctx.arc(u, v, 0.185, 0, TAU); ctx.stroke();
    ctx.lineWidth = 0.055; ctx.beginPath(); ctx.moveTo(u - c, v - s); ctx.lineTo(u + c, v + s); if (spin !== undefined) { ctx.moveTo(u + s, v - c); ctx.lineTo(u - s, v + c); } ctx.stroke();
  });
  ctx.restore();
}
/** Where an eVTOL lands. */
export function pad(ctx, x, y, r) {
  ctx.fillStyle = grey(30); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = grey(84); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, r - 3, 0, TAU);
  const h = r * 0.3; for (const s of [-1, 1]) { ctx.moveTo(x + s * h * 0.8, y - h); ctx.lineTo(x + s * h * 0.8, y + h); } ctx.moveTo(x - h * 0.8, y); ctx.lineTo(x + h * 0.8, y); ctx.stroke();
}

export function sizeCanvas(cv, w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5e6 / (w * h))), W = Math.round(w * dpr), H = Math.round(h * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  return dpr;
}

export { INK, TRACK, REST, tick, makeLine, at, track, trackAround, car, craft, dashes, dot, headOf, holeOf, trainAt, riders, seat, inOut, out, rgb, grey, mixC, mix, clamp, ramp, hash };
