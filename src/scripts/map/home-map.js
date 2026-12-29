/* The home page: letters of the wordmark are trains, and the town runs in the empty space beside it. */
import { Town, STOPS, bob } from './town.js';
import { TRACK, makeLine, at, track, car, holeOf, riders, dot, inOut, out, rgb, grey, mixC, mix, clamp, ramp, hash, sizeCanvas } from './ink.js';

/** Letter skeletons in 1/600 em, origin at the h1 box. `pre`/`post` get filled in from the page's layout. */
const LETTERS = [
  ['S', 'green', [190, 176], 'L190,100C190,45 170,27 121,27C70,27 51,48 51,130C51,215 66,235 121,249C175,262 192,285 192,370C192,452 172,471 121,471C70,471 52,452 52,390L52,315'],
  ['U', 'blue', [276, 9], 'L276,400C276,455 300,471 345,471C390,471 414,455 414,400L414,9'],
  ['J', 'red', [619, 9], 'L619,400C619,455 597,471 553,471C508,471 486,455 486,390L486,315'],
  ['A', 'teal', [691, 489], 'L743,9'], ['A', 'teal', [794, 9], 'L846,489'],
  ['Y', 'purple', [883, 9], 'L933,280Q942,320 955,345L955,489'], ['Y', 'magenta', [1029, 9], 'L977,290'],
  ['K', 'orange', [1104, 9], 'L1104,489'], ['K', 'leaf', [1245, 9], 'L1176,215Q1168,240 1178,262L1253,489'],
];
/* The landing, in seconds, one thing at a time. The name is drawn as track and its trains pull in from left to right.
   Only when the last has stopped does the town appear, and a few passengers cross from the letters into it. */
const BEAT = 0.4; // between one letter and the next
const RUN_IN = 1.35; // how long a letter's train takes to pull in
const NTH = { S: 0, U: 1, J: 2, A: 3, Y: 4, K: 5 };
const stops = (k) => 0.4 + BEAT * NTH[k] + RUN_IN;
const TOWN = stops('K') + 0.3; // the town starts to appear
/** Everyone is in town and the page is itself; and the time between letters leaving on their own. */
export const ARRIVE = 7;
/** Starts and stops gently; glide takes longer over the stop. */
const soft = (u) => u * u * (3 - 2 * u), glide = (u) => 1 - (1 - soft(u)) ** 1.6;
const EVERY = 14;
const hueOf = (p) => mixC(STOPS[p.to].hue, [255, 255, 255], 0.25);

export class HomeMap {
  constructor(cv, body, h1) { this.cv = cv; this.body = body; this.h1 = h1; this.stops = [...document.querySelectorAll('.stop')]; this.focus = null; this.gone = {}; this.auto = ARRIVE + 6; this.n = 0; this.order = ['K', 'S', 'J', 'U', 'Y', 'A']; }

  /** Lay the map out around the real page: lines leave the wordmark and run into whatever space is empty. */
  layout() {
    // Offsets rather than rects: the tagline and footer may still be sliding in.
    const box = (el) => { let x = 0, y = 0; for (let e = el; e && e !== this.body; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y, r: x + el.offsetWidth, b: y + el.offsetHeight }; };
    const o = this.body.getBoundingClientRect(), hb = this.h1.getBoundingClientRect();
    const W = this.body.clientWidth, H = this.body.offsetHeight, h = { x: hb.left - o.left, y: hb.top - o.top }, z = parseFloat(getComputedStyle(this.h1).fontSize) / 600;
    const tag = box(document.querySelector('.tagline')), sk = box(document.querySelector('.sketch')), foot = box(document.querySelector('.site-footer'));
    const kind = W < 810 ? 'phone' : W < 1480 ? 'half' : 'full';
    const tw = kind === 'phone' ? 4 : kind === 'half' ? 6 : 8, gap = tw * 2, low = h.y + 505 * z + tw; // bundle under the wordmark
    const st = kind === 'half' ? { x: W * 0.5 + 20, y: 0, w: W * 0.5 - 20, h: Math.min(H, Math.max(innerHeight, 700)) }
      : kind === 'full' ? { x: sk.r + 40, y: tag.b + 20, w: W - sk.r - 40, h: foot.b - tag.b - 20 }
      : { x: 0, y: sk.b + 16, w: W, h: Math.max(120, foot.y - sk.b - 32) };
    const P = (u, v) => `${st.x + u * st.w},${st.y + v * st.h}`, X = (x, y) => `${h.x + x * z},${h.y + y * z}`;
    const scale = (d) => d.replace(/([\d.]+),([\d.]+)/g, (_, a, b) => X(+a, +b));
    const up = (x, dx = 0) => [`M${X(x + dx * 3, -900)}C${X(x + dx * 2, -400)} ${X(x + dx, -80)} ${X(x, 9)}`, `C${X(x + dx, -80)} ${X(x + dx * 2, -400)} ${X(x + dx * 3, -900)}`];
    // Down out of a letter, round a bend, and along the bundle.
    const r = 5 * gap, mx = W - 22;
    const lane = (x, i, tail) => {
      const y = low + i * gap, sx = h.x + x * z;
      if (kind === 'full' && i === 4) return `C${sx + 14 * z},${y} ${mx - i * gap},${y} ${mx - i * gap},${y + r}` + tail; // the K's leg is already at the edge
      const turn = `C${sx},${y} ${sx},${y} ${sx + Math.max(12, y - h.y - 489 * z)},${y}`;
      return turn + (kind === 'phone' ? `L${W + 200},${y}` : kind === 'half' ? `L${st.x},${y}` + tail : `L${mx - r - i * gap},${y}Q${mx - i * gap},${y} ${mx - i * gap},${y + r}` + tail);
    };
    const T = kind === 'half' ? {
      S: '',
      K: `C${P(0.2, (low + 3 * gap - st.y) / st.h)} ${P(0.2, 0.5)} ${P(0.2, 0.68)}S${P(0.1, 0.9)} ${P(0.12, 1.15)}`,
      L: `C${P(0.16, (low + 4 * gap - st.y) / st.h)} ${P(0.13, 0.46)} ${P(0.13, 0.66)}S${P(0.02, 0.9)} ${P(0.05, 1.15)}`,
    } : { S: '', A: '', Y: '', K: '', L: '' };
    if (kind === 'half') {
      // The first three turn up out of town side by side; the last two turn down.
      const ux = st.x + st.w * 0.2, up3 = (i) => { const y = low + i * gap, x = ux + i * gap, q = 90 + i * gap; return [`C${x - q * 0.4},${y} ${x},${y - q * 0.6} ${x},${y - q}L${x},${-H * 0.2}`, `M${x},${-H * 0.2}L${x},${y - q}C${x},${y - q * 0.6} ${x - q * 0.4},${y} ${st.x},${y}`]; };
      T.S = up3(0)[1]; T.A = up3(1)[0]; T.Y = up3(2)[0];
    }
    if (kind === 'full') {
      // Down the right edge as one bundle. The outer two leave to the right; the inner three turn left together, under the tagline.
      const off = (i, v) => `C${mx - i * gap},${st.y + st.h * (v - 0.06)} ${mx - i * gap + 14},${st.y + st.h * v} ${W + 90},${st.y + st.h * v}`;
      const sweep = (i) => {
        const x = mx - i * gap, y = st.y + st.h * 0.09 + (4 - i) * gap, q = r + (4 - i) * gap, at = (u, dy) => `${st.x + u * st.w},${y + dy * st.h}`;
        return `L${x},${y - q}Q${x},${y} ${x - q},${y}C${at(0.65, 0)} ${at(0.55, 0.07)} ${at(0.35, 0.07)}S${at(0.05, 0.01)} ${at(-0.6, 0.03)}`;
      };
      T.S = `M${W + 90},${st.y + st.h * 0.24}C${mx + 14},${st.y + st.h * 0.24} ${mx},${st.y + st.h * 0.18} ${mx},${low + r}Q${mx},${low} ${mx - r},${low}`;
      Object.assign(T, { A: off(1, 0.29), Y: sweep(2), K: sweep(3), L: sweep(4) });
    }
    if (kind === 'phone') T.S = `M${W + 200},${low}`;
    // S is met from the right: along the top lane of the bundle, then up through the gap beside it.
    const sx = h.x + 233 * z, sIn = T.S + `L${sx + 14},${low}Q${sx},${low} ${sx},${low - 14}L${X(233, 262)}C${X(233, 222)} ${X(190, 226)} ${X(190, 176)}`;
    const [uIn] = up(276, -14), uOut = up(414, 10)[1], jIn = up(619, 6)[0], aIn = up(794, 18)[0], aOut = up(743, -14)[1], yIn = up(883, -20)[0], y2 = up(1029, 20)[0], kIn = up(1104)[0], lIn = up(1245, 26)[0];
    const sOut = `C${X(52, 270)} ${X(4, 262)} ${X(4, 200)}L${X(0, -40)}C${X(-2, -200)} ${X(-20, -500)} ${X(-40, -900)}`;
    const jOut = `C${X(486, 268)} ${X(450, 262)} ${X(450, 205)}L${X(450, -40)}C${X(450, -200)} ${X(460, -500)} ${X(470, -900)}`;
    const aLow = `M${h.x + 560 * z},${H + 60}`; // the A's left foot is fed from the bundle's own second lane
    const pres = [sIn, uIn, jIn, `M${h.x - 120},${low + gap}L${h.x + 691 * z - 24},${low + gap}Q${h.x + 688 * z},${low + gap} ${X(691, 489)}`, aIn, yIn, y2, kIn, lIn];
    const posts = [sOut, uOut, jOut, aOut, lane(846, 1, T.A), lane(955, 2, T.Y), `Q${X(965, 330)} ${X(955, 370)}L${X(955, 489)}` + lane(955, 2, T.Y), lane(1104, 3, T.K), lane(1253, 4, T.L)];
    this.letters = LETTERS.map(([k, color, , body], i) => {
      const line = makeLine({ pre: pres[i], letter: scale(body), post: posts[i], color, width: tw, seed: i + 3 }), run = line.L1 - line.L0;
      return { k, line, run, i, cars: Math.max(1, Math.round((run / z + 9) / 87)) };
    });
    // The A's crossbar never leaves; it is a car waiting on a siding.
    this.bar = { k: 'A', line: makeLine({ letter: `M${X(734, 333)}L${X(804, 333)}`, color: 'ochre', width: tw, seed: 30 }), run: 70 * z, i: 20, cars: 1 };

    // The rest of town, with its own timetable. Keep it running through a resize that doesn't change the layout.
    const small = kind === 'phone' ? 14 : kind === 'half' ? 17 : 19;
    this.small = small; this.town = new Town(P, kind, tw, small); this.coast = this.town.coast; this.town.focus = this.focus;
    this.stops.forEach((el) => { const [x, y, side] = this.town.labels[el.dataset.stop]; Object.assign(el.style, { left: `${x}px`, top: `${y}px`, transform: `translate(${{ left: '0', center: '-50%', right: '-100%' }[side]}, -50%)` }); });
    // Some of the people waiting in town at the start came in on the letters.
    this.runners = this.town.people.filter((p) => p.mode === 'wait' && p.id % 2).map((p, n) => {
      const L = this.letters[n % 9], q = at(L.line, mix(L.line.L0, L.line.L1, 0.1 + 0.8 * hash(n * 3.1))), y = low + hash(n * 1.9) * gap * 4, to = [p.x, p.y];
      const way = kind === 'half' ? [[st.x - 10, y]] : kind === 'full' ? [[mx - gap * 2 * hash(n), y], [mx - gap * 2 * hash(n), Math.max(y, Math.min(to[1], st.y + st.h * 0.1))]] : [[W + 20, y], [W + 20, to[1]]];
      const path = [[q[0], q[1]], [q[0] + (y - q[1]) * 0.12, y], ...way, to], lens = path.slice(1).map((b, i) => Math.hypot(b[0] - path[i][0], b[1] - path[i][1])), len = lens.reduce((a, b) => a + b, 0);
      p.mode = 'run'; const t0 = TOWN + 0.2 + hash(n * 5.7) * 0.7;
      return { p, path, lens, len, c: L.line.color, t0, t1: Math.min(ARRIVE, t0 + clamp(len / 420, 1.2, 2)) };
    });
    // Waves fill the water side of the coast, thinning out from the shore.
    this.waves = [];
    for (let i = 0; i < (kind === 'phone' ? 70 : 260); i++) {
      const s = hash(i * 1.7) * this.coast.L, q = at(this.coast, s), d = 14 + hash(i * 2.3) ** 1.2 * st.h * (kind === 'phone' ? 0.5 : 0.5), x = q[0] + d * 0.35, y = q[1] + d;
      if (y < H - 4 && this.town.clear(x, y) && x > st.x && !(kind === 'phone' && y > foot.y - 6) && !this.waves.some((w) => Math.abs(w[0] - x) < 22 && Math.abs(w[1] - y) < 9)) this.waves.push([x, y, i, 1 - d / (st.h * 0.62)]);
    }
    // Where each real glyph sits, so the parked wordmark is the site's own type.
    const node = this.h1.firstChild, cs = getComputedStyle(this.h1), range = document.createRange();
    const c = document.createElement('canvas').getContext('2d'); c.font = `400 ${cs.fontSize} "Big Shoulders"`;
    const m = c.measureText('H'), fs = parseFloat(cs.fontSize), base = h.y + fs * (489 / 600);
    this.glyphs = [...'SUJAYK'].map((ch, i) => { range.setStart(node, i); range.setEnd(node, i + 1); const b = range.getBoundingClientRect(); return [ch, b.left - o.left, base]; });
    this.nav = box(document.querySelector('.site-header')).b; this.font = c.font; Object.assign(this, { W, H, z, tw, kind, st, h, size: [W, H, innerWidth].join() });
  }

  /** Pick out one stop: its ride and everyone going there keep their colour. */
  look(page) { this.focus = page; if (this.town) this.town.focus = page; this.stops.forEach((el) => el.classList.toggle('on', el.dataset.stop === page)); this.last = -1; }
  send(k, t) { if (t > ARRIVE + 0.7 && (this.gone[k] === undefined || t - this.gone[k] > 5)) { this.gone[k] = t; this.auto = Math.max(this.auto, t + EVERY); return true; } }
  /** The vehicle in town under the pointer, if any. */
  ride(px, py) {
    if (!this.town || this.last < ARRIVE) return null;
    const o = this.body.getBoundingClientRect(); return this.town.rideAt(px - o.left, py - o.top);
  }
  hit(px, py) {
    const b = this.h1.getBoundingClientRect(), z = parseFloat(getComputedStyle(this.h1).fontSize) / 600, u = (px - b.left) / z, v = (py - b.top) / z;
    if (v < -5 || v > 505 || u < 10 || u > 1290) return null;
    return u < 234 ? 'S' : u < 450 ? 'U' : u < 655 ? 'J' : u < 865 ? 'A' : u < 1065 ? 'Y' : 'K';
  }

  /** The dash from the letters into town. They scurry in little hops, and turn the colour of wherever they are going next. */
  dash(ctx, T) {
    const R = this.kind === 'phone' ? 2.3 : 2.5;
    for (const o of this.runners) {
      if (T < o.t0) continue;
      const e = ramp(T, o.t0, o.t1), r = R * soft(ramp(T, o.t0, o.t0 + 0.3)); let go = o.len * soft(e), i = 0;
      while (i < o.lens.length - 1 && go > o.lens[i]) go -= o.lens[i++];
      const [a, b] = [o.path[i], o.path[i + 1]], u = clamp(go / (o.lens[i] || 1)), hop = 1.8 * bob(T, o.p.id) * ramp(e, 1, 0.9);
      ctx.fillStyle = rgb(mixC(o.c, hueOf(o.p), ramp(e, 0.3, 0.9))); ctx.beginPath(); dot(ctx, mix(a[0], b[0], u), mix(a[1], b[1], u) - hop, r, o.p.id); ctx.fill();
    }
  }

  /** Cars of a letter's train. Off its letter it shrinks to the scale of the town. */
  consist(L, off) {
    const small = this.small / (50 * this.z), sc = mix(1, Math.min(1, small), inOut(ramp(Math.abs(off), 0, L.run * 0.6 + 160)));
    const g = 6 * this.z * sc, len = ((L.run - 6 * this.z * (L.cars - 1)) / L.cars) * sc, cs = [];
    for (let i = 0; i < L.cars; i++) {
      const a = off >= 0 ? L.line.L0 + off + i * (len + g) : L.line.L1 + off - (L.cars - i) * len - (L.cars - 1 - i) * g;
      cs.push([a, a + len, L.i * 40 + i + 1]);
    }
    return { cs, w: 50 * this.z * sc };
  }

  frame(t, still) {
    if (!this.size || this.size !== [this.body.clientWidth, this.body.offsetHeight, innerWidth].join()) { this.layout(); this.last = -1; }
    if (t > this.auto && !still) { this.auto = t + EVERY; this.send(this.order[this.n++ % 6], t); }
    const T = t; if (T === this.last || (T > this.last && T - this.last < 0.01)) return; // 60 or so a second is plenty
    this.last = T;
    const { W, H, z, tw, kind, small } = this, dpr = sizeCanvas(this.cv, W, H), ctx = this.cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const grow = still ? 1 : out(ramp(T, 0.1, 2)), laid = still ? 1 : inOut(ramp(T, TOWN - 0.2, TOWN + 1.8)), show = still ? 1 : soft(ramp(T, TOWN + 0.2, TOWN + 1.6));

    // Runners who have reached their stop join the crowd there.
    this.runners = this.runners.filter((o) => still || T >= o.t1 ? ((o.p.mode = 'wait'), false) : true);
    const town = this.town, clock = still ? 6 : Math.max(0, T - TOWN - 0.6); while (town.t < clock - 1e-4) { if (clock - town.t > 30 && !still) town.t = clock - 1; town.step(Math.min(1 / 30, clock - town.t)); }
    // Water: little pen strokes that rock to and fro.
    ctx.lineCap = 'round'; ctx.lineWidth = 1.5;
    this.waves.forEach(([x, y, i, near]) => {
      const a = show * ramp(show, hash(i) * 0.6, 1) * (0.25 + 0.6 * clamp(near)); if (!a) return;
      const l = 6 + hash(i + 3) * 5, dx = 1.5 + 1.5 * Math.sin(T * 2.2 + hash(i) * 6.3);
      ctx.strokeStyle = grey(110, a); ctx.beginPath(); ctx.moveTo(x - l + dx, y); ctx.quadraticCurveTo(x - l / 2 + dx, y - 3.4, x + dx, y); ctx.quadraticCurveTo(x + l / 2 + dx, y + 3.4, x + l + dx, y); ctx.stroke();
    });
    // Letter trains: pull in on load, then leave when sent.
    const all = this.letters.map((L) => {
      const e = this.gone[L.k] === undefined ? 99 : Math.max(0, T - this.gone[L.k]), far = L.line.L - L.line.L0 + 40, back = L.line.L0 * 0.9 + L.run;
      let off = 0, heat = 0, seen = 1;
      if (T < ARRIVE && !still) { // easing gently to a stop
        const end = stops(L.k), go = end - RUN_IN;
        off = -Math.min(back, 900) * (1 - glide(ramp(T, go, end))); heat = 1 - soft(ramp(T, end, end + 1)); seen = soft(ramp(T, go, go + 0.35));
      }
      else if (e < 2.4) { off = (e / 2.4) ** 2.2 * Math.min(far, 2200); heat = ramp(e, 0, 0.25); }
      else if (e < 4.2) { off = -Math.min(back, 1100) * (1 - out(ramp(e, 2.4, 4.2))); heat = 1; }
      else heat = 1 - ramp(e, 4.5, 5.2);
      return { L, off, heat, seen, ...this.consist(L, off) };
    });
    all.push({ L: this.bar, off: 0, heat: all[3].heat, seen: still ? 1 : soft(ramp(T, stops('A') - 0.5, stops('A'))), ...this.consist(this.bar, 0) });

    // Tracks. Above the wordmark they fade out before they reach the navigation, unless a train is on them.
    const top = this.h.y, fade = (c, a) => { const g = ctx.createLinearGradient(0, top - 70 * z - 14, 0, top + 4); g.addColorStop(0, rgb(c, a * 0)); g.addColorStop(1, rgb(c, a)); return g; };
    const g3 = [TRACK, TRACK, TRACK];
    town.ground(ctx, laid, show);
    for (const o of all) {
      const { line } = o.L, inside = [line.L0 - 5 * z, line.L1 + 5 * z];
      ctx.fillStyle = fade(g3, 1);
      const cut = Math.max(o.heat, 0) > 0.02 ? 0 : 1; // the letter's own stretch only shows while its train is out
      const s1 = line.L1 + (line.L - line.L1) * grow, s0 = line.L0 * (1 - grow);
      track(ctx, line, s0, inside[0]); track(ctx, line, inside[1], s1);
      if (!cut && !still && T < 0.7) { ctx.fillStyle = rgb(mixC(g3, line.color, 0.45), 0.9); track(ctx, line, inside[0], mix(inside[0], inside[1], ramp(T, 0, 0.6))); }
      else if (!cut) { const hole = holeOf(o.cs, 5); ctx.fillStyle = rgb(mixC(g3, line.color, 0.45), o.heat * 0.9); const a = Math.max(inside[0], Math.min(inside[1], hole[0])), b = Math.min(inside[1], Math.max(inside[0], hole[1])); track(ctx, line, inside[0], a); track(ctx, line, b, inside[1]); }
    }

    if (show) town.rides(ctx, show);
    const shade = (x) => mix(194, 222, clamp((x - this.h.x) / (1280 * z)));
    for (const o of all) if (o.heat > 0 && o.seen > 0) {
      const { line } = o.L, mid = at(line, (line.L0 + line.L1) / 2)[0], g = shade(mid);
      ctx.globalAlpha = o.seen;
      if (o.off) for (const [a, b, sd] of o.cs) { ctx.fillStyle = '#000'; if (car(ctx, line, a - 2, b + 2, o.w + 4, sd)) ctx.fill(); }
      ctx.globalAlpha = o.seen * ramp(o.heat, 0, 0.5); ctx.fillStyle = rgb(mixC([g, g, g], line.color, ramp(o.heat, 0.3, 1)));
      for (const [a, b, sd] of o.cs) if (car(ctx, line, a, b, o.w, sd)) ctx.fill();
      riders(ctx, line, o.cs, o.w, ramp(o.heat, 0.2, 0.8)); ctx.globalAlpha = 1;
    }
    // Trains going up slip into a tunnel below the navigation, so its links stay readable.
    const dusk = ctx.createLinearGradient(0, this.nav, 0, top - 2); dusk.addColorStop(0, '#000'); dusk.addColorStop(1, 'transparent');
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = dusk; ctx.fillRect(0, 0, kind === 'half' ? this.st.x : W, top - 2); ctx.globalCompositeOperation = 'source-over';
    // Parked, a letter is simply the site's type again.
    ctx.font = this.font; ctx.textBaseline = 'alphabetic';
    const gr = ctx.createLinearGradient(this.h.x, 0, this.h.x + 1280 * z, 0); gr.addColorStop(0, '#c2c2c2'); gr.addColorStop(1, '#dedede'); ctx.fillStyle = gr;
    for (const [ch, x, y] of this.glyphs) { const heat = Math.max(...all.filter((o) => o.L.k === ch).map((o) => o.heat)); ctx.globalAlpha = 1 - ramp(heat, 0.05, 0.6); if (ctx.globalAlpha) ctx.fillText(ch, x, y); }
    ctx.globalAlpha = 1;

    if (show) town.crowd(ctx, show);
    this.dash(ctx, T);
    if (show) town.sky(ctx, show);
  }
}
