/* The town beside the wordmark: a loop train, a shuttle, a ferry and a plane that meet at shared stops.
   Every dot is one passenger with an itinerary. They get off, walk across, wait, and board the next ride,
   wearing the colour of whatever they last got off until they are aboard again. */
import { INK, makeLine, at, track, car, craft, dashes, dot, headOf, trainAt, seat, rgb, grey, mixC, mix, clamp, ramp, hash } from './ink.js';

const DT = 1 / 12;
const HUE = { plane: 'red', loop: 'blue', shuttle: 'purple', ferry: 'ochre' };

export class Town {
  /** `P(u, v)` gives "x,y" inside the empty stage; `k` is the layout: phone, half or full. */
  constructor(P, k, tw, size) {
    this.k = k; this.tw = tw; this.size = size; this.t = 0; this.n = 0; this.people = []; this.r = 1;
    const L = (d, color = 'red', width = tw) => makeLine({ letter: d, color, width, seed: 80 + this.n++ });
    const phone = k === 'phone', g = phone ? {
      land: `M${P(1.25, -0.5)}C${P(1.1, 0.08)} ${P(0.9, 0.09)} ${P(0.76, 0.1)}L${P(0.3, 0.1)}C${P(0.18, 0.1)} ${P(0.18, 0.21)} ${P(0.32, 0.215)}`,
      fly: `M${P(0.32, 0.215)}C${P(0.5, 0.22)} ${P(0.6, 0.23)} ${P(0.78, 0.2)}C${P(0.9, 0.17)} ${P(0.9, 0.1)} ${P(0.76, 0.1)}L${P(0.3, 0.1)}C${P(0.1, 0.1)} ${P(0, -0.1)} ${P(-0.2, -0.5)}`,
      runway: `M${P(0.8, 0.1)}L${P(0.24, 0.1)}`, shuttle: `M${P(1.75, 0.38)}C${P(1.2, 0.37)} ${P(0.9, 0.47)} ${P(0.6, 0.45)}C${P(0.52, 0.443)} ${P(0.42, 0.45)} ${P(0.36, 0.45)}`,
      gn: `M${P(0.32, 0.28)}C${P(0.36, 0.33)} ${P(0.5, 0.36)} ${P(0.5, 0.5)}`, sp: `M${P(0.5, 0.5)}C${P(0.52, 0.56)} ${P(0.34, 0.58)} ${P(0.33, 0.68)}`,
      ferry: `M${P(0.41, 0.77)}C${P(0.6, 0.84)} ${P(0.9, 0.76)} ${P(1.35, 0.82)}`, pier: `M${P(0.33, 0.64)}L${P(0.33, 0.79)}`,
      coast: `M${P(-0.1, 0.72)}C${P(0.1, 0.6)} ${P(0.4, 0.7)} ${P(0.62, 0.64)}S${P(0.9, 0.56)} ${P(1.1, 0.6)}`,
    } : k === 'half' ? {
      land: `M${P(0.6, 1.25)}C${P(0.8, 0.9)} ${P(1.06, 0.6)} ${P(1.02, 0.3)}S${P(0.94, 0.1)} ${P(0.8, 0.075)}L${P(0.6, 0.05)}C${P(0.5, 0.04)} ${P(0.5, 0.125)} ${P(0.6, 0.135)}`,
      fly: `M${P(0.6, 0.135)}C${P(0.7, 0.15)} ${P(0.78, 0.17)} ${P(0.86, 0.15)}C${P(0.92, 0.13)} ${P(0.9, 0.09)} ${P(0.8, 0.075)}L${P(0.6, 0.05)}C${P(0.2, 0)} ${P(-0.3, 0.08)} ${P(-0.5, 0.17)}S${P(-0.9, 0.7)} ${P(-1.25, 0.8)}`,
      runway: `M${P(0.84, 0.08)}L${P(0.56, 0.045)}`,
      loop: `M${P(0.46, 0.4)}C${P(0.46, 0.24)} ${P(0.56, 0.25)} ${P(0.67, 0.25)}S${P(0.88, 0.27)} ${P(0.88, 0.4)}S${P(0.78, 0.56)} ${P(0.66, 0.56)}S${P(0.46, 0.53)} ${P(0.46, 0.4)}Z`, north: [0.6, 0.25], south: [0.62, 0.56],
      shuttle: `M${P(1.6, 0.5)}C${P(1.1, 0.5)} ${P(0.94, 0.62)} ${P(0.74, 0.622)}C${P(0.68, 0.623)} ${P(0.6, 0.622)} ${P(0.545, 0.621)}`,
      gn: `M${P(0.6, 0.165)}C${P(0.66, 0.19)} ${P(0.52, 0.19)} ${P(0.56, 0.222)}`, sp: `M${P(0.62, 0.591)}C${P(0.42, 0.6)} ${P(0.4, 0.66)} ${P(0.43, 0.71)}S${P(0.48, 0.76)} ${P(0.5, 0.78)}`,
      ferry: `M${P(0.575, 0.855)}C${P(0.7, 0.88)} ${P(0.84, 0.76)} ${P(1.2, 0.8)}`, pier: `M${P(0.49, 0.77)}L${P(0.535, 0.835)}`,
      coast: `M${P(0.24, 1.12)}C${P(0.3, 0.95)} ${P(0.42, 0.94)} ${P(0.45, 0.83)}S${P(0.62, 0.75)} ${P(0.74, 0.72)}S${P(0.92, 0.64)} ${P(1.12, 0.66)}`,
    } : {
      land: `M${P(1.2, 0.05)}C${P(0.9, 0.24)} ${P(0.6, 0.24)} ${P(0.27, 0.34)}L${P(0.13, 0.38)}C${P(0.05, 0.41)} ${P(0.05, 0.54)} ${P(0.14, 0.53)}`,
      fly: `M${P(0.14, 0.53)}C${P(0.2, 0.52)} ${P(0.28, 0.48)} ${P(0.31, 0.43)}C${P(0.34, 0.37)} ${P(0.31, 0.33)} ${P(0.27, 0.34)}L${P(0.13, 0.38)}C${P(-0.2, 0.48)} ${P(-0.3, 0)} ${P(-0.1, -0.7)}S${P(0.2, -1.6)} ${P(0.25, -2.4)}`,
      runway: `M${P(0.3, 0.332)}L${P(0.1, 0.388)}`,
      loop: `M${P(0.36, 0.48)}C${P(0.36, 0.32)} ${P(0.4, 0.31)} ${P(0.49, 0.31)}S${P(0.62, 0.32)} ${P(0.62, 0.47)}S${P(0.56, 0.64)} ${P(0.49, 0.64)}S${P(0.36, 0.63)} ${P(0.36, 0.48)}Z`, north: [0.37, 0.4], south: [0.49, 0.64],
      shuttle: `M${P(1.4, 0.5)}C${P(0.9, 0.48)} ${P(0.74, 0.76)} ${P(0.58, 0.755)}C${P(0.53, 0.753)} ${P(0.49, 0.755)} ${P(0.445, 0.754)}`,
      gn: `M${P(0.17, 0.6)}C${P(0.22, 0.64)} ${P(0.28, 0.56)} ${P(0.335, 0.47)}`, sp: `M${P(0.49, 0.697)}C${P(0.62, 0.7)} ${P(0.56, 0.84)} ${P(0.62, 0.88)}`,
      ferry: `M${P(0.7, 0.96)}C${P(0.8, 1)} ${P(0.9, 0.9)} ${P(1.2, 0.92)}`, pier: `M${P(0.615, 0.87)}L${P(0.66, 0.945)}`,
      coast: `M${P(0.42, 1.25)}C${P(0.48, 1.02)} ${P(0.56, 1.02)} ${P(0.61, 0.92)}S${P(0.78, 0.82)} ${P(1.1, 0.78)}`,
    };
    // The ferry docks bow first against the end of the pier, whatever the stage's proportions.
    const nums = (d) => d.match(/-?[\d.]+/g).map(Number), tip = nums(g.pier).slice(2), [cx, cy] = nums(g.ferry).slice(2), reach = Math.hypot(cx - tip[0], cy - tip[1]), bow = (phone ? 48 : 62) * 0.52 + 3;
    this.tip = tip; g.ferry = g.ferry.replace(/^M[^C]+/, `M${tip[0] + ((cx - tip[0]) / reach) * bow},${tip[1] + ((cy - tip[1]) / reach) * bow}`);
    for (const key of ['land', 'fly', 'runway', 'loop', 'shuttle', 'gn', 'sp', 'ferry', 'pier', 'coast']) this[key] = g[key] && L(g[key], HUE[key]);
    if (this.loop) { const o = this.loop; o.p.push(...o.p.slice(1, 40)); o.n += 39; } // a little overlap, so a car can cross the seam
    const near = (ln, str) => { const [x, y] = str.split(',').map(Number); let b = 0, bd = 1e9; ln.p.forEach((q, i) => { if (i * ln.ds > ln.L) return; const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < bd) { bd = d; b = i; } }); return b * ln.ds; };
    this.small = size; this.walkLines = { gn: this.gn, sp: this.sp };
    const train = (n) => n * size * 1.75;
    // Where people stand. A platform runs alongside its track; the gate and pier are looser.
    const end = (ln, s) => { const q = at(ln, s), a = Math.atan2(-q[2], q[3]); return [q[0], q[1], Math.cos(a), Math.sin(a)]; };
    const north = this.loop ? end(this.loop, near(this.loop, P(...g.north))) : null, south = this.loop ? end(this.loop, near(this.loop, P(...g.south))) : null;
    const spot = (ln, s, dir, len, deep) => { const q = at(ln, s); return { x: q[0], y: q[1], dx: dir[0], dy: dir[1], len, deep, taken: {} }; };
    const flat = [1, 0.02];
    this.nodes = {
      gate: spot(this.gn, 0, k === 'full' ? [0.95, -0.2] : [0.98, 0.12], 62, 2),
      north: spot(this.gn, this.gn.L, north ? [north[2], north[3]] : flat, k === 'half' ? 84 : 66, 2),
      south: spot(this.sp, 0, flat, phone ? 150 : 150, 2),
      pier: spot(this.pier, this.pier.L / 2, end(this.pier, this.pier.L / 2).slice(2), this.pier.L - 6, 2),
    };
    if (!this.loop) this.nodes.north = this.nodes.south;
    const cap = 8;
    this.v = {
      plane: { ln: this.land, s: this.land.L, st: 'dock', at: 'gate', seats: Array(8).fill(null), top: 230, acc: 95, away: 5 },
      ferry: { ln: this.ferry, s: 0, st: 'dock', at: 'pier', seats: Array(12).fill(null), top: 44, acc: 22, away: 3.5, ang: null },
      shuttle: { ln: this.shuttle, s: phone ? this.shuttle.L * 0.4 : this.shuttle.L * 0.3, st: 'in', at: null, cars: 3, seats: Array(3 * cap).fill(null), top: 130, acc: 70, away: 4 },
    };
    if (this.loop) this.v.loop = { ln: this.loop, cars: 4, seats: Array(4 * cap).fill(null), top: 105, acc: 60, st: 'dock', at: 'south', vel: 0,
      stops: { north: near(this.loop, P(...g.north)) + train(4) / 2, south: near(this.loop, P(...g.south)) + train(4) / 2 } }, this.v.loop.s = this.v.loop.stops.south;
    for (const [name, v] of Object.entries(this.v)) { v.name = name; v.c = INK[HUE[name]]; v.vel = v.vel || 0; v.dock = 0; v.next = 0; this.fill(v); }
    // Some people are already mid-journey when the page opens.
    const ways = this.loop ? [['loop@north>south', 'sp+', 'ferry@pier'], ['loop@south>north', 'gn-', 'plane@gate'], ['shuttle@south'], ['ferry@pier'], ['plane@gate']] : [['shuttle@south'], ['ferry@pier'], ['plane@gate']];
    const from = ['plane', 'ferry', 'loop', 'shuttle', 'shuttle'];
    ways.forEach((w, i) => { for (let j = 0; j < [5, 6, 5, 6, 5][i]; j++) { const p = { plan: [...w], c: INK[HUE[from[i]]], id: this.n++ }; this.people.push(p); this.arrive(p, true); } });
  }
  /** Whether open water at x, y is clear of the pier. */
  clear(x, y) { return !this.pier.p.some((q) => Math.hypot(q[0] - x, (q[1] - y) * 1.6) < 24); }
  rnd() { return hash(this.r++ * 1.37); }

  /** New faces aboard a ride that has been out of sight. */
  fill(v) { v.seats = v.seats.map((_, j) => {
    if (v.name === 'loop' && j % 4 === 1) return { plan: [], id: this.n++ }; // going round for the view
    if (this.rnd() > (v.name === 'shuttle' ? 0.6 : 0.9)) return null;
    const plan = this.plan(v); return { plan: plan || [], fresh: !plan, id: this.n++ };
  }); }
  /** Everyone's onward journey depends on what brought them here; ties go to the shorter queue. */
  plan(v) {
    const q = (ride) => this.people.filter((p) => p.plan.some((s) => s.startsWith(ride))).length / this.v[ride].seats.length;
    const pick = (a, b, ra, rb) => { if (!this.v[ra] || !this.v[rb]) return this.rnd() < 0.5 ? a : b; const d = q(ra) - q(rb); return d < -0.3 || (d < 0.3 && this.rnd() < 0.5) ? a : b; };
    const boat = ['sp+', 'ferry@pier'], fly = this.loop ? ['loop@south>north', 'gn-', 'plane@gate'] : ['gn-', 'plane@gate'], out = ['shuttle@south'];
    if (v.name === 'plane') return ['gn+', ...(this.loop ? ['loop@north>south'] : []), ...pick(boat, out, 'ferry', 'shuttle')];
    if (v.name === 'ferry') return ['sp-', ...pick(fly, out, 'plane', 'shuttle')];
    if (v.name === 'shuttle') return q('plane') > 1.2 && q('ferry') > 1.2 ? null : pick(fly, boat, 'plane', 'ferry'); // null: riding through
    return this.v.loop.s === undefined || this.rnd() < 0.5 ? ['>north', 'gn-', 'plane@gate'] : ['>south', ...pick(boat, out, 'ferry', 'shuttle')];
  }

  seatXY(v, j) {
    if (v.cars) {
      const cs = this.consist(v), c = cs[(j / 8) | 0], st = seat(c[2], j % 8), a = v.ln === this.loop ? this.wrap(mix(c[0], c[1], st[0])) : mix(c[0], c[1], st[0]), q = at(v.ln, a);
      return [q[0] + q[2] * this.small * st[1], q[1] + q[3] * this.small * st[1], this.small * 0.1];
    }
    const { x, y, a, size } = this.pose(v), [u, w, r] = v.name === 'plane' ? [0.34 - j * 0.1, (hash(j + 3) - 0.5) * 0.05, 0.034] : [0.24 - (j >> 1) * 0.125, (j & 1 ? 0.085 : -0.085) + (hash(j) - 0.5) * 0.02, 0.036];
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
    const L = v.ln.L, ground = v.ln === this.land ? ramp(L - v.s, 120, 420) : ramp(v.s, this.k === 'full' ? 330 : 260, 620);
    return { x: q[0], y: q[1], a: headOf(q), size: (this.k === 'phone' ? 48 : 58) * mix(0.84, 1.16, ground) };
  }

  /* ---------- one tick of town life ---------- */
  step() {
    this.t += DT; const t = this.t;
    for (const v of Object.values(this.v)) {
      if (v.st === 'dock') { this.exchange(v); continue; }
      if (v.st === 'away') { if (t > v.back) this.enter(v); continue; }
      const L = v.ln.L; let goal, dir = 1;
      if (v.name === 'loop') { const g = v.stops[v.to]; goal = v.s + this.wrap(g - v.s); if (goal - v.s > L - 4 && v.vel < 20) goal = v.s; }
      else if (v.st === 'in') { goal = v.name === 'ferry' ? 0 : L - (v.name === 'shuttle' ? 4 : 0); dir = v.name === 'ferry' ? -1 : 1; }
      else { goal = v.name === 'shuttle' ? -20 : L; dir = v.name === 'shuttle' ? -1 : 1; }
      const left = Math.abs(goal - v.s), stopping = v.name === 'loop' || v.st === 'in';
      let top = v.top; if (v.name === 'plane' && v.st === 'out' && v.s < (this.k === 'full' ? 230 : 200)) top = 62; // taxi first
      v.vel = Math.min(top, v.vel + v.acc * DT, stopping ? Math.sqrt(2 * v.acc * 0.75 * left) + 3 : 1e9);
      const d = Math.min(left, v.vel * DT); v.s += d * dir;
      if (v.name === 'loop') { if (left - d < 0.5) { v.s = v.stops[v.to]; this.dock(v, v.to); } }
      else if (left - d < 0.5) { if (v.st === 'in') this.dock(v, v.name === 'plane' ? 'gate' : v.name === 'ferry' ? 'pier' : 'south'); else { v.st = 'away'; v.back = t + v.away; } }
      if (v.name === 'ferry') { const want = headOf(at(v.ln, v.s), v.st === 'in'), a = v.ang ?? want, df = Math.atan2(Math.sin(want - a), Math.cos(want - a)); v.ang = a + clamp(df, -0.13, 0.13); }
    }
    for (const p of this.people) this.walk(p);
    this.people = this.people.filter((p) => !p.gone);
  }
  enter(v) { this.fill(v); v.st = 'in'; v.vel = v.top; if (v.name === 'plane') { v.ln = this.land; v.s = 0; } else if (v.name === 'ferry') v.ang = null; }
  dock(v, node) { v.st = 'dock'; v.at = node; v.vel = 0; v.dock = this.t; v.next = this.t + 0.4; }
  exchange(v) {
    const t = this.t, off = v.seats.findIndex((p) => p && (v.name === 'loop' ? p.plan[0] === '>' + v.at : !p.fresh));
    if (t < v.next) return;
    if (off >= 0) { // everyone off first
      const p = v.seats[off], [x, y] = this.seatXY(v, off); v.seats[off] = null; v.next = t + (v.cars ? 0.08 : 0.2);
      if (v.name === 'loop') p.plan.shift();
      Object.assign(p, { x, y, c: v.c, out: t, spot: null }); this.people.push(p); this.arrive(p); if (v.name === 'ferry') p.route.unshift(this.tip); return;
    }
    const code = v.name + '@' + v.at, open = t - v.dock < (v.name === 'loop' ? 9 : 26), queue = open ? this.people.filter((p) => p.mode === 'wait' && p.plan[0].startsWith(code)) : [];
    const free = v.seats.map((p, j) => (p ? -1 : j)).filter((j) => j >= 0);
    if (queue.length && free.length) {
      const j = free[Math.floor(this.rnd() * free.length)], [x, y] = this.seatXY(v, j);
      queue.sort((a, b) => (a.x - x) ** 2 + (a.y - y) ** 2 - (b.x - x) ** 2 - (b.y - y) ** 2);
      const p = queue[0]; p.mode = 'board'; p.route = v.name === 'ferry' ? [this.tip, [x, y]] : [[x, y]]; p.v = v; p.j = j; v.seats[j] = { hold: p, fresh: true, plan: [] }; this.leave(p);
      v.next = t + (v.cars ? 0.1 : 0.24); return;
    }
    if (v.seats.some((p) => p && p.hold) || t - v.dock < (v.name === 'loop' ? 3.4 : 6)) return;
    // Everything holds for their connections, but not forever.
    const aboard = v.seats.filter(Boolean).length;
    if (v.name === 'loop' ? aboard < 13 && t - v.dock < 9 : aboard < v.seats.length * (v.name === 'shuttle' ? 0.4 : 0.7) && t - v.dock < 24) return;
    v.st = 'out'; v.vel = 0;
    if (v.name === 'loop') v.to = v.at === 'north' ? 'south' : 'north';
    if (v.name === 'plane') { v.ln = this.fly; v.s = 0; }
  }

  /** Start the next leg of a trip: walk a path, or find a spot to wait. */
  arrive(p, placed) {
    const step = p.plan[0]; if (!step) { p.gone = true; return; }
    if (step.includes('@')) {
      const node = step.split('@')[1].split('>')[0], n = this.nodes[node]; let key, tries = 0;
      const cols = Math.floor(n.len / 8);
      do { key = Math.floor(this.rnd() * cols) + ':' + Math.floor(this.rnd() * (n.deep + (tries > 14 ? 2 : 0))); } while (n.taken[key] && ++tries < 40);
      n.taken[key] = true; p.spot = [n, key];
      const [i, r] = key.split(':').map(Number), a = (i + 0.5) * 8 - n.len / 2 + (this.rnd() - 0.5) * 4, b = (r - (n.deep - 1) / 2) * 9 + (this.rnd() - 0.5) * 4;
      const to = [n.x + n.dx * a - n.dy * b, n.y + n.dy * a + n.dx * b];
      p.mode = 'to'; p.route = [to]; if (placed) { p.x = to[0]; p.y = to[1]; p.mode = 'wait'; }
    } else {
      const ln = this[step.slice(0, 2)], back = step[2] === '-', o = (this.rnd() - 0.5) * 13, n = Math.max(3, Math.round(ln.L / 16));
      p.route = []; for (let i = 0; i <= n; i++) { const q = at(ln, ln.L * (back ? 1 - i / n : i / n)); p.route.push([q[0] + q[2] * o + (this.rnd() - 0.5) * 4, q[1] + q[3] * o + (this.rnd() - 0.5) * 4]); }
      p.mode = 'walk';
    }
    p.pace = 30 + this.rnd() * 16;
  }
  leave(p) { if (p.spot) { delete p.spot[0].taken[p.spot[1]]; p.spot = null; } }
  walk(p) {
    if (p.mode === 'wait') return;
    let go = (p.mode === 'board' ? 46 : p.pace) * DT;
    while (go > 0 && p.route.length) {
      const [x, y] = p.route[0], d = Math.hypot(x - p.x, y - p.y);
      if (d <= go) { p.x = x; p.y = y; go -= d; p.route.shift(); } else { p.x += ((x - p.x) / d) * go; p.y += ((y - p.y) / d) * go; go = 0; }
    }
    if (p.route.length) return;
    if (p.mode === 'to') p.mode = 'wait';
    else if (p.mode === 'walk') { p.plan.shift(); this.arrive(p); }
    else { // aboard
      p.gone = true; const to = p.plan[0].split('>')[1];
      p.v.seats[p.j] = { plan: to ? ['>' + to, ...p.plan.slice(1)] : [], id: p.id, fresh: true };
    }
  }

  /* ---------- drawing ---------- */
  ground(ctx, grow, show) {
    ctx.fillStyle = grey(74); track(ctx, this.coast, 0, this.coast.L * grow);
    ctx.fillStyle = grey(62); if (this.loop) track(ctx, this.loop, 0, this.loop.L * grow); track(ctx, this.shuttle, this.shuttle.L * (1 - grow), this.shuttle.L);
    ctx.globalAlpha = show;
    const a = at(this.runway, 0), b = at(this.runway, this.runway.L);
    ctx.strokeStyle = grey(48); ctx.lineWidth = this.k === 'phone' ? 15 : 20; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.lineCap = 'round'; ctx.strokeStyle = grey(30); // platforms and the gate apron
    for (const n of new Set(Object.values(this.nodes))) { if (n === this.nodes.pier) continue; ctx.lineWidth = 21; const l = n.len / 2 - 4; ctx.beginPath(); ctx.moveTo(n.x - n.dx * l, n.y - n.dy * l); ctx.lineTo(n.x + n.dx * l, n.y + n.dy * l); ctx.stroke(); }
    ctx.fillStyle = grey(74); ctx.save(); const w = this.pier.width; this.pier.width = 19; track(ctx, this.pier, 0, this.pier.L); this.pier.width = w; ctx.restore();
    ctx.globalAlpha = 1;
    dashes(ctx, this.runway, 6, this.runway.L, grey(150), () => show, 8, 8, 1.6);
    for (const ln of [this.gn, this.sp]) dashes(ctx, ln, 0, ln.L, grey(84), () => show, 1.5, 8, 1.8);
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
      ctx.fillStyle = rgb(v.c); for (const [a, b, sd] of parts) if (car(ctx, v.ln, a, b, w, sd)) ctx.fill();
    }
    const f = this.v.ferry;
    if (f.st !== 'away') {
      const o = this.pose(f);
      if (f.vel > 8) {
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.a); ctx.strokeStyle = grey(140); ctx.lineWidth = 1.6; const q = Math.floor(this.t * 4) % 3;
        for (let i = 0; i < 3; i++) { const x = -o.size * (0.6 + i * 0.16) - q * 2, y = o.size * (0.1 + i * 0.07); ctx.globalAlpha = show * (0.8 - i * 0.24); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 3); ctx.moveTo(x, -y); ctx.lineTo(x - 7, -y - 3); ctx.stroke(); }
        ctx.restore(); ctx.globalAlpha = show;
      }
      craft(ctx, 'boat', o.x, o.y, o.a, o.size, rgb(f.c), 5, true);
    }
    this.aboard(ctx, ['loop', 'shuttle', 'ferry']);
    ctx.globalAlpha = 1;
  }
  aboard(ctx, names) {
    ctx.fillStyle = '#000'; ctx.beginPath();
    for (const name of names) { const v = this.v[name]; if (!v || v.st === 'away') continue; v.seats.forEach((p, j) => { if (!p || p.hold) return; if (v.name === 'shuttle' && this.consist(v)[(j / 8) | 0][0] < 0) return; const [x, y, r] = this.seatXY(v, j); dot(ctx, x, y, r, j); }); }
    ctx.fill();
  }
  sky(ctx, show) { // the plane, over everything
    const v = this.v.plane; if (v.st === 'away') return;
    const o = this.pose(v); ctx.globalAlpha = 1;
    if (v.vel > 90) dashes(ctx, v.ln, 0, v.s - 36, grey(150), (d) => 0.7 * clamp(1 - (v.s - d) / 420), 8, 9, 1.7);
    ctx.globalAlpha = show; craft(ctx, 'plane', o.x, o.y, o.a, o.size, rgb(v.c), 9, true); this.aboard(ctx, ['plane']); ctx.globalAlpha = 1;
  }
  crowd(ctx, show) {
    const r = this.k === 'phone' ? 2.3 : 2.5, by = {}; ctx.globalAlpha = show;
    for (const p of this.people) {
      const inside = (p.out && this.t - p.out < 0.3) || (p.mode === 'board' && p.route.length === 1 && Math.hypot(p.route[0][0] - p.x, p.route[0][1] - p.y) < (p.v.name === 'plane' ? 3 : 5));
      (by[inside ? '#000' : rgb(mixC(p.c, [255, 255, 255], 0.3))] ||= []).push(p);
    }
    for (const [c, ps] of Object.entries(by)) { ctx.fillStyle = c; ctx.beginPath(); for (const p of ps) { const j = p.mode === 'wait' ? 0.5 : 1.3, k = Math.floor(this.t * (p.mode === 'wait' ? 2 : 12)); dot(ctx, p.x + (hash(p.id + k) - 0.5) * j, p.y + (hash(p.id + k + 9) - 0.5) * j, r, p.id); } ctx.fill(); }
    ctx.globalAlpha = 1;
  }
}
