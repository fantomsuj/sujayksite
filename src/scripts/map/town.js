/* The town beside the wordmark. One loop train calls at four stops, one for each page of the site.
   Every dot is one passenger with an itinerary: they arrive at one stop, take the loop to another, and leave by the ride there. */
import { INK, REST, makeLine, at, track, car, craft, evtol, pad, dashes, dot, headOf, trainAt, seat, rgb, grey, mixC, mix, clamp, ramp, hash } from './ink.js';

const POSE = 1 / 12; // a tantrum is acted out in drawings, twelve a second
/** One rule: every stop is a page of the site, with the ride that page's title line uses. Dots wear the colour of the stop they are heading for. */
export const STOPS = { projects: { ride: 'shuttle', hue: INK.red }, interests: { ride: 'ferry', hue: INK.ochre }, about: { ride: 'evtol', hue: INK.green }, now: { ride: 'plane', hue: INK.blue } };
const PAGES = Object.keys(STOPS), PAGE = { shuttle: 'projects', ferry: 'interests', plane: 'now', evtol: 'about' };
/** The little bounce in a passenger's step. */
export const bob = (t, id) => 1.6 * Math.sin(t * 8 + id) ** 2;
const FULL = 80; // nobody else comes to town past this many
const CAP = 8, ORDER = ['n', 'e', 's', 'w'];

export class Town {
  /** `P(u, v)` gives "x,y" inside the empty stage; `k` is the layout: phone, half or full. */
  constructor(P, k, tw, size) {
    this.k = k; this.tw = tw; this.size = this.small = size; this.t = 0; this.n = 0; this.people = []; this.r = 1; this.focus = null;
    const L = (d, color = 'red', width = tw) => makeLine({ letter: d, color, width, seed: 80 + this.n++ });
    const phone = k === 'phone', full = k === 'full', nums = (d) => d.match(/-?[\d.]+/g).map(Number), pt = (u, v) => nums(P(u, v));
    const [x0, y0] = pt(0, 0), [x1, y1] = pt(1, 1), w = x1 - x0, h = y1 - y0;
    // The loop sits in the middle and calls at all four stops, clockwise.
    const cx = x0 + w * (phone ? 0.47 : full ? 0.47 : 0.6), cy = y0 + h * (phone ? 0.47 : full ? 0.56 : 0.44);
    const rx = phone ? 64 : clamp(w * 0.2, 72, 150), ry = phone ? 52 : full ? clamp(h * 0.16, 70, 110) : clamp(h * 0.16, 90, 145), rr = Math.min(rx, ry) * 0.8, c = rr * 0.45;
    const [l, r, u, d] = [cx - rx, cx + rx, cy - ry, cy + ry];
    this.loop = L(`M${l},${cy}L${l},${u + rr}C${l},${u + c} ${l + c},${u} ${l + rr},${u}L${r - rr},${u}C${r - c},${u} ${r},${u + c} ${r},${u + rr}L${r},${d - rr}C${r},${d - c} ${r - c},${d} ${r - rr},${d}L${l + rr},${d}C${l + c},${d} ${l},${d - c} ${l},${d - rr}Z`);
    const o = this.loop, train = (n) => n * size * 1.75, near = (x, y) => { let b = 0, bd = 1e9; o.p.forEach((q, i) => { const e = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (e < bd) { bd = e; b = i; } }); return b * o.ds; };
    const mid = { n: near(cx, u), e: near(r, cy), s: near(cx, d), w: 0 }, gap = size / 2 + 14;
    o.p.push(...o.p.slice(1, 40)); o.n += 39; // a little overlap, so a car can cross the seam
    const spot = (x, y, dx, dy, len, deep) => ({ x, y, dx, dy, len, deep, taken: {} });
    const len = phone ? 60 : 92, side = { n: spot(cx, u - gap, 1, 0, len, 2), e: spot(r + gap, cy, 0, 1, len, 2), s: spot(cx, d + gap, 1, 0, len, 2), w: spot(l - gap, cy, 0, 1, len, 2) };
    this.side = full ? { now: 'w', about: 'n', projects: 'e', interests: 's' } : { now: 'n', about: 'w', projects: 'e', interests: 's' };

    // Each stop's own ground: an airport, a railway, a harbour and a landing pad.
    const g = phone ? {
      land: `M${P(1.25, -0.5)}C${P(1.1, 0.04)} ${P(0.9, 0.05)} ${P(0.76, 0.05)}L${P(0.3, 0.05)}C${P(0.14, 0.05)} ${P(0.14, 0.15)} ${P(0.3, 0.155)}`,
      fly: `M${P(0.3, 0.155)}C${P(0.5, 0.16)} ${P(0.6, 0.165)} ${P(0.78, 0.14)}C${P(0.9, 0.12)} ${P(0.9, 0.05)} ${P(0.76, 0.05)}L${P(0.3, 0.05)}C${P(0.1, 0.05)} ${P(0, -0.1)} ${P(-0.2, -0.5)}`,
      runway: `M${P(0.8, 0.05)}L${P(0.24, 0.05)}`, gate: pt(0.32, 0.215), gateDir: [0.99, 0.06],
      ferry: `M${P(0.41, 0.84)}C${P(0.7, 0.9)} ${P(0.95, 0.84)} ${P(1.35, 0.88)}`, pier: `M${P(0.44, 0.76)}L${P(0.47, 0.875)}`,
      coast: `M${P(-0.1, 0.84)}C${P(0.1, 0.72)} ${P(0.4, 0.81)} ${P(0.62, 0.755)}S${P(0.9, 0.7)} ${P(1.1, 0.72)}`, pad: [x0 + 46, d + 14], hop: [[-22, 60], [70, 130], [-130, 175]],
    } : full ? {
      land: `M${P(1.2, 0.05)}C${P(0.9, 0.24)} ${P(0.6, 0.24)} ${P(0.23, 0.36)}L${P(0.09, 0.4)}C${P(0.02, 0.43)} ${P(0.02, 0.55)} ${P(0.09, 0.54)}`,
      fly: `M${P(0.09, 0.54)}C${P(0.15, 0.53)} ${P(0.23, 0.5)} ${P(0.26, 0.45)}C${P(0.29, 0.39)} ${P(0.27, 0.35)} ${P(0.23, 0.36)}L${P(0.09, 0.4)}C${P(-0.2, 0.5)} ${P(-0.3, 0)} ${P(-0.1, -0.7)}S${P(0.2, -1.6)} ${P(0.25, -2.4)}`,
      runway: `M${P(0.26, 0.352)}L${P(0.06, 0.408)}`, gate: pt(0.12, 0.63), gateDir: [0.98, -0.12],
      ferry: `M${P(0.7, 0.96)}C${P(0.8, 1)} ${P(0.9, 0.9)} ${P(1.2, 0.92)}`, pier: `M${P(0.6, 0.865)}L${P(0.645, 0.95)}`,
      coast: `M${P(0.4, 1.25)}C${P(0.46, 1.02)} ${P(0.54, 1.02)} ${P(0.595, 0.915)}S${P(0.78, 0.83)} ${P(1.1, 0.8)}`, pad: [cx + rx + 14, u - gap - 32], hop: [[90, 14], [200, 20], [x1 - cx - rx + 100, -70]],
    } : {
      land: `M${P(0.6, 1.25)}C${P(0.8, 0.9)} ${P(1.06, 0.6)} ${P(1.02, 0.3)}S${P(0.94, 0.1)} ${P(0.8, 0.075)}L${P(0.6, 0.05)}C${P(0.5, 0.04)} ${P(0.5, 0.125)} ${P(0.6, 0.135)}`,
      fly: `M${P(0.6, 0.135)}C${P(0.7, 0.15)} ${P(0.78, 0.17)} ${P(0.86, 0.15)}C${P(0.92, 0.13)} ${P(0.9, 0.09)} ${P(0.8, 0.075)}L${P(0.6, 0.05)}C${P(0.2, 0)} ${P(-0.3, 0.08)} ${P(-0.5, 0.17)}S${P(-0.9, 0.7)} ${P(-1.25, 0.8)}`,
      runway: `M${P(0.84, 0.08)}L${P(0.56, 0.045)}`, gate: pt(0.6, 0.175), gateDir: [0.98, 0.12],
      ferry: `M${P(0.575, 0.855)}C${P(0.7, 0.88)} ${P(0.84, 0.8)} ${P(1.2, 0.84)}`, pier: `M${P(0.49, 0.77)}L${P(0.535, 0.835)}`,
      coast: `M${P(0.24, 1.12)}C${P(0.3, 0.95)} ${P(0.42, 0.94)} ${P(0.45, 0.83)}S${P(0.62, 0.75)} ${P(0.74, 0.735)}S${P(0.92, 0.7)} ${P(1.12, 0.72)}`, pad: [l - 34, d + 62], hop: [[6, 90], [-70, 170], [-40, y1 - d + 40]],
    };
    const tx = r + gap * 2, tl = train(3) / 2 + 4; // the railway runs up the far side of the loop's platform
    g.shuttle = `M${x1 + 300},${d + 46}C${x1 + 60},${d + 46} ${tx},${d + 40} ${tx},${cy + tl + 6}L${tx},${cy - tl}`;
    // The ferry docks bow first against the end of the pier, whatever the stage's proportions.
    const pier = nums(g.pier), tip = pier.slice(2), [fx, fy] = nums(g.ferry).slice(2), reach = Math.hypot(fx - tip[0], fy - tip[1]), bow = (phone ? 48 : 62) * 0.52 + 3;
    this.tip = tip; g.ferry = g.ferry.replace(/^M[^C]+/, `M${tip[0] + ((fx - tip[0]) / reach) * bow},${tip[1] + ((fy - tip[1]) / reach) * bow}`);
    g.evtol = `M${g.pad}C${g.hop.map(([a, b]) => `${g.pad[0] + a},${g.pad[1] + b}`).join(' ')}`;
    // Footpaths from the loop's platforms to where each ride leaves.
    const lane = (a, b) => { const flat = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return flat ? `M${a}C${m[0]},${a[1]} ${m[0]},${b[1]} ${b}` : `M${a}C${a[0]},${m[1]} ${b[0]},${m[1]} ${b}`; };
    const from = (page) => { const n = side[this.side[page]]; return [n.x, n.y]; };
    g.now = lane(from('now'), g.gate); g.interests = lane(from('interests'), pier.slice(0, 2)); g.about = lane(from('about'), g.pad);
    for (const key of ['land', 'fly', 'runway', 'shuttle', 'ferry', 'evtol', 'pier', 'coast']) this[key] = L(g[key]);
    this.paths = { now: L(g.now), interests: L(g.interests), about: L(g.about) };
    const pm = at(this.pier, this.pier.L / 2);
    this.nodes = { ...side, rail: side.e, gate: spot(...g.gate, ...g.gateDir, 62, 2), pier: spot(pm[0], pm[1], pm[3], -pm[2], this.pier.L - 6, 2), pad: { ...spot(...g.pad, 1, 0, 0, 0), r: phone ? 15 : 19 } };
    /** Where each stop's name goes: x, y and which edge of the text that is. */
    const boat = at(this.ferry, 0), pr = this.nodes.pad.r + (phone ? 10 : 14);
    this.labels = { projects: tx + 50 > x1 ? [x1 - 4, cy - tl - 18, 'right'] : [tx, cy - tl - 18, 'center'], now: [g.gate[0] + 42, g.gate[1] + (phone ? 2 : 4), 'left'], interests: [boat[0] + 8, boat[1] + (phone ? 30 : 40), 'center'], about: full ? [g.pad[0] + pr + 8, g.pad[1], 'left'] : [g.pad[0], g.pad[1] + pr + 8, 'center'] };

    const cars = phone ? 3 : 4, seats = (n) => Array(n).fill(null);
    this.v = {
      plane: { ln: this.land, s: this.land.L, st: 'dock', at: 'gate', seats: seats(8), top: 230, acc: 95, away: 5 },
      ferry: { ln: this.ferry, s: 0, st: 'dock', at: 'pier', seats: seats(12), top: 44, acc: 22, away: 3.5, ang: null },
      evtol: { ln: this.evtol, s: 0, st: 'dock', at: 'pad', seats: seats(6), top: 120, acc: 60, away: 4, ang: -0.5, lift: 0 },
      shuttle: { ln: this.shuttle, s: this.shuttle.L * 0.3, st: 'in', at: null, cars: 3, seats: seats(3 * CAP), top: 130, acc: 70, away: 4 },
      loop: { ln: o, cars, seats: seats(cars * CAP), top: phone ? 80 : 105, acc: 60, st: 'dock', at: 's', stops: Object.fromEntries(ORDER.map((s) => [s, mid[s] + train(cars) / 2])) },
    };
    this.v.loop.s = this.v.loop.stops.s;
    for (const [name, v] of Object.entries(this.v)) { v.name = name; v.c = PAGE[name] ? STOPS[PAGE[name]].hue : REST; v.vel = 0; v.dock = 0; v.next = 0; this.fill(v); }
    // Some people are already mid-journey when the page opens.
    for (const page of PAGES) for (let j = 0; j < (phone ? 7 : 10); j++) {
      const start = PAGES[(PAGES.indexOf(page) + 1 + (j % 3)) % 4], p = { id: this.n++, to: page, plan: j < 5 ? this.leg(start, page) : this.leg(start, page).slice(page === 'projects' ? -1 : -1) };
      while (j < 5 && !p.plan[0].includes('@')) p.plan.shift(); // already on the platform
      this.people.push(p); this.arrive(p, true);
    }
  }

  /** The way from one stop to another: walk to the loop, ride it round, walk to the next ride. */
  leg(a, b) {
    const A = this.side[a], B = this.side[b], last = { projects: 'shuttle@rail', interests: 'ferry@pier', now: 'plane@gate', about: 'evtol@pad' }[b];
    return [...(this.paths[a] ? [a + '-'] : []), `loop@${A}>${B}`, ...(this.paths[b] ? [b + '+'] : []), last];
  }
  /** Somewhere other than here, favouring wherever fewest people are heading. */
  choose(here) {
    const load = (d) => this.people.filter((p) => p.to === d).length / (this.v[STOPS[d].ride]?.seats.length || 12);
    return PAGES.filter((d) => d !== here).map((d) => [load(d) + this.rnd() * 0.9, d]).sort((x, y) => x[0] - y[0])[0][1];
  }
  /** Whether open water at x, y is clear of the pier. */
  clear(x, y) { const [lx, ly] = this.labels.interests; if (Math.abs(x - lx) < 56 && Math.abs(y - ly) < 14) return false; return !this.pier.p.some((q) => Math.hypot(q[0] - x, (q[1] - y) * 1.6) < 24); }
  rnd() { return hash(this.r++ * 1.37); }

  /** New faces aboard a ride that has been out of sight. They decide where to go as they step off. */
  fill(v) {
    let room = v.name === 'loop' ? 99 : FULL - this.people.length;
    v.seats = v.seats.map(() => {
      if (this.rnd() > (v.name === 'shuttle' ? 0.5 : v.name === 'loop' ? 0.6 : 0.9)) return null;
      if (room-- <= 0) return null;
      if (v.name !== 'loop') return { plan: [], id: this.n++ };
      const to = this.choose(), plan = this.leg(to === 'about' ? 'now' : 'about', to);
      return { plan: ['>' + this.side[to], ...plan.slice(plan.findIndex((s) => s.startsWith('loop')) + 1)], to, id: this.n++ };
    });
  }

  seatXY(v, j) {
    if (v.cars) {
      const cs = this.consist(v), c = cs[(j / 8) | 0], st = seat(c[2], j % 8), a = v.ln === this.loop ? this.wrap(mix(c[0], c[1], st[0])) : mix(c[0], c[1], st[0]), q = at(v.ln, a);
      return [q[0] + q[2] * this.small * st[1], q[1] + q[3] * this.small * st[1], this.small * 0.1];
    }
    const { x, y, a, size } = this.pose(v), [u, w, r] = v.name === 'evtol' ? [0.17 - (j >> 1) * 0.15, j & 1 ? 0.05 : -0.05, 0.042] : v.name === 'plane' ? [0.34 - j * 0.1, (hash(j + 3) - 0.5) * 0.05, 0.034] : [0.24 - (j >> 1) * 0.125, (j & 1 ? 0.085 : -0.085) + (hash(j) - 0.5) * 0.02, 0.036];
    return [x + (u * Math.cos(a) - w * Math.sin(a)) * size, y + (u * Math.sin(a) + w * Math.cos(a)) * size, r * size];
  }
  wrap(s) { const L = this.loop.L; return ((s % L) + L) % L; }
  consist(v) {
    if (v.name === 'loop') return trainAt(v.s, v.cars, this.small, 500);
    return trainAt(v.s, v.cars, this.small, 540);
  }
  pose(v) {
    const q = at(v.ln, v.s);
    if (v.name === 'ferry') return { x: q[0], y: q[1], a: v.ang ?? headOf(q, true), size: this.k === 'phone' ? 48 : 62 };
    if (v.name === 'evtol') return { x: q[0], y: q[1], a: v.ang ?? headOf(q, true), size: (this.k === 'phone' ? 33 : 41) * mix(0.88, 1.14, v.lift) };
    const L = v.ln.L, ground = v.ln === this.land ? ramp(L - v.s, 120, 420) : ramp(v.s, this.k === 'full' ? 330 : 260, 620);
    return { x: q[0], y: q[1], a: headOf(q), size: (this.k === 'phone' ? 48 : 58) * mix(0.84, 1.16, ground) };
  }

  /* ---------- a moment of town life, in seconds ---------- */
  step(dt = POSE) {
    this.t += dt; const t = this.t;
    for (const v of Object.values(this.v)) {
      if (v.st === 'dock') { this.exchange(v); continue; }
      if (v.st === 'away') { if (t > v.back) this.enter(v); continue; }
      if (v.name === 'evtol') { // straight up before it goes, straight down once it is back
        const want = headOf(at(v.ln, v.s), v.st === 'in'), a = v.ang ?? want, df = Math.atan2(Math.sin(want - a), Math.cos(want - a)); v.ang = a + clamp(df, -2.4 * dt, 2.4 * dt);
        if (v.st === 'out' && v.lift < 1) { v.lift = Math.min(1, v.lift + dt / 1.6); continue; }
        if (v.st === 'in' && v.s <= 0) { v.lift = Math.max(0, v.lift - dt / 1.6); if (!v.lift) this.dock(v, 'pad'); continue; }
      }
      const L = v.ln.L, hop = v.name === 'evtol'; let goal, dir = 1;
      if (v.name === 'loop') { const g = v.stops[v.to]; goal = v.s + this.wrap(g - v.s); if (goal - v.s > L - 4 && v.vel < 20) goal = v.s; }
      else if (v.st === 'in') { goal = v.name === 'ferry' || hop ? 0 : L - (v.name === 'shuttle' ? 4 : 0); dir = v.name === 'ferry' || hop ? -1 : 1; }
      else { goal = v.name === 'shuttle' ? -20 : L; dir = v.name === 'shuttle' ? -1 : 1; }
      const left = Math.abs(goal - v.s), stopping = v.name === 'loop' || v.st === 'in';
      let top = v.top; if (v.name === 'plane' && v.st === 'out' && v.s < (this.k === 'full' ? 230 : 200)) top = 62; // taxi first
      const rush = v.rush ? 1.7 : 1, acc = v.acc * rush;
      v.vel = Math.min(top * rush, v.vel + acc * dt, stopping ? Math.sqrt(2 * acc * 0.75 * left) + 3 : 1e9);
      const d = Math.min(left, v.vel * dt); v.s += d * dir;
      if (v.name === 'loop') { if (left - d < 0.5) { v.s = v.stops[v.to]; this.dock(v, v.to); } }
      else if (left - d < 0.5) { if (hop && v.st === 'in') { v.s = 0; v.vel = 0; } else if (v.st === 'in') this.dock(v, v.name === 'plane' ? 'gate' : v.name === 'ferry' ? 'pier' : 'rail'); else { v.st = 'away'; v.rush = false; v.back = t + v.away; } }
      if (v.name === 'ferry') { const want = headOf(at(v.ln, v.s), v.st === 'in'), a = v.ang ?? want, df = Math.atan2(Math.sin(want - a), Math.cos(want - a)); v.ang = a + clamp(df, -1.56 * dt, 1.56 * dt); }
    }
    for (const p of this.people) this.walk(p, dt);
    this.people = this.people.filter((p) => !p.gone);
  }
  enter(v) { this.fill(v); v.st = 'in'; v.vel = v.top; if (v.name === 'plane') { v.ln = this.land; v.s = 0; } else if (v.name === 'ferry') v.ang = null; else if (v.name === 'evtol') { v.ang = null; v.lift = 1; } }
  dock(v, node) { v.st = 'dock'; v.at = node; v.vel = 0; v.rush = false; v.dock = this.t; v.next = this.t + 0.4; }
  exchange(v) {
    const t = this.t, off = v.seats.findIndex((p) => p && (v.name === 'loop' ? p.plan[0] === '>' + v.at : !p.fresh));
    if (t < v.next) return;
    if (off >= 0) { // everyone off first
      const p = v.seats[off], [x, y] = this.seatXY(v, off); v.seats[off] = null; v.next = t + (v.cars ? 0.08 : 0.2);
      if (v.name === 'loop') p.plan.shift(); else { p.to = this.choose(PAGE[v.name]); p.plan = this.leg(PAGE[v.name], p.to); }
      Object.assign(p, { x, y, out: t, spot: null }); this.people.push(p); this.arrive(p); if (v.name === 'ferry') p.route.unshift(this.tip); return;
    }
    const code = v.name + '@' + v.at, open = t - v.dock < (v.name === 'loop' ? 9 : 26), queue = open ? this.people.filter((p) => p.mode === 'wait' && p.plan[0].startsWith(code)) : [];
    const free = v.seats.map((p, j) => (p ? -1 : j)).filter((j) => j >= 0);
    if (queue.length && free.length) {
      const j = free[Math.floor(this.rnd() * free.length)], [x, y] = this.seatXY(v, j);
      queue.sort((a, b) => (a.x - x) ** 2 + (a.y - y) ** 2 - (b.x - x) ** 2 - (b.y - y) ** 2);
      const p = queue[0]; p.mode = 'board'; p.route = v.name === 'ferry' ? [this.tip, [x, y]] : [[x, y]]; p.v = v; p.j = j; v.seats[j] = { hold: p, fresh: true, plan: [] }; this.leave(p);
      v.next = t + (v.cars ? 0.1 : 0.24); return;
    }
    if (v.seats.some((p) => p && p.hold) || t - v.dock < (v.name === 'loop' ? 2.6 : 6)) return;
    // Everything holds for their connections, but not forever.
    const aboard = v.seats.filter(Boolean).length;
    if (v.name === 'loop' ? aboard < 5 && t - v.dock < 7 : aboard < v.seats.length * (v.name === 'shuttle' ? 0.4 : 0.7) && t - v.dock < 24) return;
    this.depart(v);
  }
  depart(v) {
    v.st = 'out'; v.vel = 0;
    if (v.name === 'loop') v.to = ORDER[(ORDER.indexOf(v.at) + 1) % 4];
    if (v.name === 'plane') { v.ln = this.fly; v.s = 0; }
  }

  /** The ride under a point, with a little slack for fingers. */
  rideAt(x, y) {
    let best = null, bd = 10;
    for (const v of Object.values(this.v)) {
      if (v.st === 'away') continue;
      let d;
      if (v.cars) d = Math.min(...this.consist(v).flatMap(([a, b]) => [a, (a + b) / 2, b]).map((s) => (v.name === 'loop' ? this.wrap(s) : s)).filter((s) => s >= 0 && s <= v.ln.L).map((s) => { const q = at(v.ln, s); return Math.hypot(q[0] - x, q[1] - y) - this.small / 2; }));
      else { const o = this.pose(v); d = Math.hypot(o.x - x, o.y - y) - o.size * 0.45; }
      if (d < bd) { bd = d; best = v; }
    }
    return best;
  }
  /** Send a ride off before it is ready. Whoever it leaves behind, or carries past their stop, is furious, and so is the platform it left. One already moving hurries up. */
  shoo(v) {
    if (v.st !== 'dock') { v.rush = true; return; }
    const code = v.name + '@' + v.at, spot = v.cars ? at(v.ln, v.name === 'loop' ? this.wrap(v.s) : v.s) : at(v.ln, v.s);
    // It ripples out from the ride, and they glare after it.
    const cross = (p) => { p.sulk = this.t + (p.x === undefined ? 0 : Math.min(0.7, Math.hypot(p.x - spot[0], p.y - spot[1]) / 130)) + this.rnd() * 0.15; p.mad = p.sulk + 2.6 + this.rnd() * 1.2; p.foe = v; };
    v.seats.forEach((p, j) => {
      if (p?.hold) { v.seats[j] = null; this.arrive(p.hold); } // one foot in the door
      else if (p && (v.name === 'loop' ? p.plan[0] === '>' + v.at : !p.fresh)) cross(p);
    });
    for (const p of this.people) if (p.mode !== 'run' && (p.spot?.[0] === this.nodes[v.at] || p.plan[0]?.startsWith(code) || (p.mode === 'walk' && p.plan[1]?.startsWith(code)))) cross(p);
    this.depart(v);
  }
  /** A tantrum in progress: how puffed up (0 to 1 and a bit over), how high off the ground, how squashed, and which way it leans. */
  tantrum(p) {
    if (!(p.mad > this.t && this.t >= p.sulk)) return null;
    const f = Math.round((this.t - p.sulk) / POSE), end = Math.round((p.mad - this.t) / POSE), b = (f + p.id) % 4;
    return { f, puff: [0.35, 0.8, 1.25, 1.1][f] ?? [0.15, 0.4, 0.75][end - 1] ?? 1, up: [0, 0.9, 1, 0.3][b], squash: [0.18, -0.1, -0.05, 0.04][b], lean: ((f + p.id) >> 2) & 1 ? 1 : -1 };
  }

  /** Start the next leg of a trip: walk a path, or find a spot to wait. */
  arrive(p, placed) {
    const step = p.plan[0]; if (!step) { p.gone = true; return; }
    if (step.includes('@')) {
      const node = step.split('@')[1].split('>')[0], n = this.nodes[node]; let key, tries = 0;
      if (n.r) { // the pad: wait round its edge, clear of the rotors and of the stop's name
        const a = (this.k === 'full' ? 0.6 : 2.4) + this.rnd() * (this.k === 'full' ? 5.1 : 4.6), q = n.r + 5 + this.rnd() * (this.k === 'phone' ? 6 : 10), to = [n.x + Math.cos(a) * q, n.y + Math.sin(a) * q];
        Object.assign(p, { mode: 'to', route: [to], pace: 32 }); if (placed) { [p.x, p.y] = to; p.mode = 'wait'; } return;
      }
      const cols = Math.floor(n.len / 8);
      do { key = Math.floor(this.rnd() * cols) + ':' + Math.floor(this.rnd() * (n.deep + (tries > 14 ? 2 : 0))); } while (n.taken[key] && ++tries < 40);
      n.taken[key] = true; p.spot = [n, key];
      const [i, r] = key.split(':').map(Number), a = (i + 0.5) * 8 - n.len / 2 + (this.rnd() - 0.5) * 4, b = (r - (n.deep - 1) / 2) * 9 + (this.rnd() - 0.5) * 4;
      const to = [n.x + n.dx * a - n.dy * b, n.y + n.dy * a + n.dx * b];
      p.mode = 'to'; p.route = [to]; if (placed) { p.x = to[0]; p.y = to[1]; p.mode = 'wait'; }
    } else {
      const ln = this.paths[step.slice(0, -1)], back = step.endsWith('-'), o = (this.rnd() - 0.5) * 13, n = Math.max(3, Math.round(ln.L / 16));
      p.route = []; for (let i = 0; i <= n; i++) { const q = at(ln, ln.L * (back ? 1 - i / n : i / n)); p.route.push([q[0] + q[2] * o + (this.rnd() - 0.5) * 4, q[1] + q[3] * o + (this.rnd() - 0.5) * 4]); }
      p.mode = 'walk';
    }
    p.pace = 30 + this.rnd() * 16;
  }
  leave(p) { if (p.spot) { delete p.spot[0].taken[p.spot[1]]; p.spot = null; } }
  walk(p, dt) {
    if (p.mode === 'wait' || p.mode === 'run') return;
    let go = (p.mode === 'board' ? 46 : p.pace) * dt;
    while (go > 0 && p.route.length) {
      const [x, y] = p.route[0], d = Math.hypot(x - p.x, y - p.y);
      if (d <= go) { p.x = x; p.y = y; go -= d; p.route.shift(); } else { p.x += ((x - p.x) / d) * go; p.y += ((y - p.y) / d) * go; go = 0; }
    }
    if (p.route.length) return;
    if (p.mode === 'to') p.mode = 'wait';
    else if (p.mode === 'walk') { p.plan.shift(); this.arrive(p); }
    else { // aboard
      p.gone = true; const to = p.plan[0].split('>')[1];
      p.v.seats[p.j] = { plan: to ? ['>' + to, ...p.plan.slice(1)] : [], to: p.to, id: p.id, fresh: true };
    }
  }

  /* ---------- drawing ---------- */
  /** While one stop is picked out, everything not going there falls back to grey. */
  tint(c, page) { return this.focus && page !== this.focus ? [92, 92, 92] : c; }
  ground(ctx, grow, show) {
    ctx.fillStyle = grey(74); track(ctx, this.coast, 0, this.coast.L * grow);
    ctx.fillStyle = grey(62); track(ctx, this.loop, 0, this.loop.L * grow); track(ctx, this.shuttle, this.shuttle.L * (1 - grow), this.shuttle.L);
    ctx.globalAlpha = show;
    const a = at(this.runway, 0), b = at(this.runway, this.runway.L);
    ctx.strokeStyle = grey(48); ctx.lineWidth = this.k === 'phone' ? 15 : 20; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.lineCap = 'round'; ctx.strokeStyle = grey(30); // platforms and the gate apron
    for (const n of new Set(Object.values(this.nodes))) { if (n === this.nodes.pier) continue; if (n.r) { pad(ctx, n.x, n.y, n.r); ctx.strokeStyle = grey(30); continue; } ctx.lineWidth = 21; const l = n.len / 2 - 4; ctx.beginPath(); ctx.moveTo(n.x - n.dx * l, n.y - n.dy * l); ctx.lineTo(n.x + n.dx * l, n.y + n.dy * l); ctx.stroke(); }
    ctx.fillStyle = grey(74); ctx.save(); const w = this.pier.width; this.pier.width = 19; track(ctx, this.pier, 0, this.pier.L); this.pier.width = w; ctx.restore();
    ctx.globalAlpha = 1;
    dashes(ctx, this.runway, 6, this.runway.L, grey(150), () => show, 8, 8, 1.6);
    for (const ln of Object.values(this.paths)) dashes(ctx, ln, 0, ln.L, grey(84), () => show, 1.5, 8, 1.8);
    dashes(ctx, this.ferry, 34, this.ferry.L, grey(80), () => show, 2, 12, 1.8);
  }
  rides(ctx, show) {
    ctx.globalAlpha = show;
    for (const v of [this.v.loop, this.v.shuttle]) {
      if (!v || v.st === 'away') continue;
      const cs = this.consist(v), w = this.small, parts = [];
      for (const [a, b, sd] of cs) {
        if (v.name !== 'loop') { if (b > 0) parts.push([a, b, sd]); continue; }
        const s = this.wrap(a); parts.push([s, s + b - a, sd]);
      }
      ctx.fillStyle = '#000'; for (const [a, b, sd] of parts) if (car(ctx, v.ln, a - 2.5, b + 2.5, w + 5, sd)) ctx.fill();
      ctx.fillStyle = rgb(this.tint(v.c, PAGE[v.name])); for (const [a, b, sd] of parts) if (car(ctx, v.ln, a, b, w, sd)) ctx.fill();
    }
    const f = this.v.ferry;
    if (f.st !== 'away') {
      const o = this.pose(f);
      if (f.vel > 8) {
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.a); ctx.strokeStyle = grey(140); ctx.lineWidth = 1.6; const q = 1 + Math.sin(this.t * 6);
        for (let i = 0; i < 3; i++) { const x = -o.size * (0.6 + i * 0.16) - q * 2, y = o.size * (0.1 + i * 0.07); ctx.globalAlpha = show * (0.8 - i * 0.24); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 3); ctx.moveTo(x, -y); ctx.lineTo(x - 7, -y - 3); ctx.stroke(); }
        ctx.restore(); ctx.globalAlpha = show;
      }
      craft(ctx, 'boat', o.x, o.y, o.a, o.size, rgb(this.tint(f.c, 'interests')), 5, true);
    }
    this.aboard(ctx, ['loop', 'shuttle', 'ferry']);
    ctx.globalAlpha = 1;
  }
  aboard(ctx, names) {
    ctx.fillStyle = '#000'; ctx.beginPath();
    for (const name of names) { const v = this.v[name]; if (!v || v.st === 'away') continue; v.seats.forEach((p, j) => { if (!p || p.hold) return; if (v.name === 'shuttle' && this.consist(v)[(j / 8) | 0][0] < 0) return; const [x, y, r] = this.seatXY(v, j); const m = this.tantrum(p); dot(ctx, x + (m ? m.lean * r * 0.4 : 0), y - (m ? m.up * r * 0.8 : 0), r, j); }); }
    ctx.fill();
  }
  sky(ctx, show) { // whatever flies, over everything
    const e = this.v.evtol;
    if (e.st !== 'away') {
      const o = this.pose(e); ctx.globalAlpha = show;
      evtol(ctx, o.x, o.y, o.a, o.size, rgb(this.tint(e.c, 'about')), e.st === 'dock' ? undefined : this.t * 11); this.aboard(ctx, ['evtol']); ctx.globalAlpha = 1;
    }
    const v = this.v.plane; if (v.st === 'away') return;
    const o = this.pose(v); ctx.globalAlpha = 1;
    if (v.vel > 90) dashes(ctx, v.ln, 0, v.s - 36, grey(150), (d) => 0.7 * clamp(1 - (v.s - d) / 420), 8, 9, 1.7);
    ctx.globalAlpha = show; craft(ctx, 'plane', o.x, o.y, o.a, o.size, rgb(this.tint(v.c, 'now')), 9, true); this.aboard(ctx, ['plane']); ctx.globalAlpha = 1;
  }
  crowd(ctx, show) {
    const r = this.k === 'phone' ? 2.3 : 2.5, by = {}, cross = []; ctx.globalAlpha = show;
    for (const p of this.people) {
      if (p.mode === 'run') continue; // still on the way from the letters
      const inside = (p.out && this.t - p.out < 0.3) || (p.mode === 'board' && p.route.length === 1 && Math.hypot(p.route[0][0] - p.x, p.route[0][1] - p.y) < (p.v.name === 'plane' ? 3 : 5));
      const m = !inside && this.tantrum(p); if (m) { cross.push([p, m]); continue; }
      (by[inside ? '#000' : rgb(this.tint(mixC(STOPS[p.to].hue, [255, 255, 255], 0.25), p.to))] ||= []).push(p);
    }
    for (const [c, ps] of Object.entries(by)) { ctx.fillStyle = c; ctx.beginPath(); for (const p of ps) dot(ctx, p.x, p.y - (p.mode === 'wait' ? 0 : bob(this.t, p.id)), r, p.id); ctx.fill(); }
    for (const [p, m] of cross.sort((a, b) => a[0].y - b[0].y)) this.sulker(ctx, p, m, r);
    ctx.globalAlpha = 1;
  }
  /** One cross passenger: puffed up, stomping, and scowling at the ride that left. */
  sulker(ctx, p, m, r) {
    const R = r * (1 + 0.9 * m.puff), hue = rgb(this.tint(mixC(STOPS[p.to].hue, [255, 255, 255], 0.25), p.to)), y0 = p.y + r;
    const [fx, fy] = p.foe.st === 'away' ? [p.x, p.y + 1] : at(p.foe.ln, Math.max(0, p.foe.name === 'loop' ? this.wrap(p.foe.s) : p.foe.s)), d = Math.hypot(fx - p.x, fy - p.y) || 1;
    ctx.save(); ctx.translate(p.x + m.lean * 0.7, y0 - m.up * r * 1.3 * Math.min(1, m.puff)); ctx.rotate(m.lean * 0.16); ctx.scale(1 + m.squash, 1 - m.squash);
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, -R, R + 0.9, 0, 7); ctx.fill(); // keeps neighbours apart
    ctx.fillStyle = hue; ctx.beginPath(); ctx.arc(0, -R, R, 0, 7); ctx.fill();
    if (m.puff > 0.7) {
      // Big low eyes, short brows, pink cheeks and a small pout: more toddler than villain.
      const ex = ((fx - p.x) / d) * R * 0.18, ey = -R * 0.88 + ((fy - p.y) / d) * R * 0.14, e = R * 0.4;
      ctx.fillStyle = 'rgba(255, 120, 130, 0.75)'; ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(ex + s * R * 0.62 + R * 0.17, ey + R * 0.36); ctx.arc(ex + s * R * 0.62, ey + R * 0.36, R * 0.17, 0, 7); } ctx.fill();
      ctx.fillStyle = ctx.strokeStyle = '#000'; ctx.lineCap = 'round'; ctx.beginPath();
      for (const s of [-1, 1]) { ctx.moveTo(ex + s * e + R * 0.19, ey); ctx.ellipse(ex + s * e, ey, R * 0.19, R * 0.23, 0, 0, 7); } ctx.fill();
      ctx.lineWidth = R * 0.14; ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(ex + s * R * 0.6, ey - R * 0.5); ctx.lineTo(ex + s * R * 0.28, ey - R * 0.36); }
      ctx.moveTo(ex - R * 0.13, ey + R * 0.46); ctx.quadraticCurveTo(ex, ey + R * 0.3, ex + R * 0.13, ey + R * 0.46); ctx.stroke();
    }
    ctx.restore();
    if (p.id % 3 === 0 && m.f > 2) { // huffs, now left, now right
      const q = (m.f + p.id) % 8, s = ((m.f + p.id) >> 3) & 1 ? 1 : -1; if (q > 4) return;
      ctx.fillStyle = grey(225, 0.85 - q * 0.17); ctx.beginPath(); ctx.arc(p.x + s * (R + 1 + q * 0.9), y0 - R * 1.7 - q * 1.5, 0.9 + q * 0.32, 0, 7); ctx.fill();
    }
  }
}
