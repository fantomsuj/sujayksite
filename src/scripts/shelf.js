/* The bookshelf: one number, `pos`, on a spring, laid out as Cover Flow, with a
   train on a line underneath for the scrubber.
   Motion and layout math adapted from github.com/keeeeeb/cover-flow-ui
   (MIT; see licenses/cover-flow-ui.txt). */
import { TRACK, REST, INK, makeLine, trackAround, car, dot, holeOf, trainAt, riders, rgb, grey, mixC, clamp, sizeCanvas } from './map/ink.js';

const SPACING = 0.19, FRONT = 0.52, ANGLE = -45, PERSPECTIVE = 1.55; // in cover widths
const DRAG = 96; // px per book
const LAND = 13, ARROW = 10, TRACKING = 17; // spring stiffness, rad/s

function turn(d) {
  const t = Math.min(1, Math.abs(d)), r = 0.12, e = Math.min(t, 1 - t);
  const u = (e < r ? (e * e) / (2 * r) : e - r / 2) / (1 - r);
  return Math.sign(d) * (t <= 0.5 ? u : 1 - u);
}

export class Shelf {
  constructor(root) {
    this.root = root;
    this.stage = root.querySelector('.shelf-stage');
    this.books = [...root.querySelectorAll('.shelf-book')];
    this.line = root.querySelector('.shelf-line');
    this.canvas = this.line.querySelector('canvas');
    this.range = this.line.querySelector('input');
    this.caption = root.querySelector('.shelf-caption');
    this.last = this.books.length - 1;
    if (this.last < 1) return;
    this.pos = this.target = this.front = clamp(Number(root.dataset.start) || 0, 0, this.last);
    this.vel = 0; this.freq = LAND; this.heat = 0;
    this.reduce = matchMedia('(prefers-reduced-motion: reduce)');
    this.frame = this.frame.bind(this);
    root.classList.add('flow');
    this.line.hidden = this.caption.hidden = false;
    this.listen();
    new ResizeObserver(() => this.measure()).observe(this.stage);
    this.measure();
  }

  measure() {
    this.half = this.stage.clientWidth / 2;
    this.size = this.books[0].offsetWidth;
    const w = this.line.clientWidth;
    if (w && w !== this.width) {
      this.width = w;
      this.track = makeLine({ letter: `M0,22L${w},22`, width: 4, seed: 24 });
    }
    this.draw();
  }

  /** Where the middle of the train is on the line when `pos` is in front. */
  stop(pos) { return 34 + (this.width - 68) * (pos / this.last); }

  draw() {
    const { pos, size, half } = this;
    if (!size || !this.width) return;
    this.books.forEach((el, i) => {
      const d = i - pos, t = turn(d), edge = Math.abs(t), scale = 2 * FRONT - 0.23 * edge;
      const a = ANGLE * t, rad = (Math.abs(a) * Math.PI) / 180, r = scale / 2, skew = (r * Math.sin(rad)) / PERSPECTIVE;
      const inner = (r * Math.cos(rad)) / (1 + skew);
      const x = Math.sign(d) * (inner + Math.abs(d) * SPACING + edge * (2 * FRONT - SPACING) - FRONT) * size;
      el.style.zIndex = String(1000 - Math.floor(Math.abs(d)));
      el.style.transform = `translateX(${x.toFixed(2)}px) perspective(${(size * PERSPECTIVE).toFixed(0)}px) rotateY(${a.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      el.style.visibility = Math.abs(x) > half + size ? 'hidden' : 'visible';
    });

    const dpr = sizeCanvas(this.canvas, this.width, 44), ctx = this.canvas.getContext('2d'), L = this.track;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, 44);
    const w = 11, n = 3, cars = trainAt(this.stop(pos) + n * w * 0.875, n, w, 24);
    ctx.fillStyle = grey(TRACK + 10);
    trackAround(ctx, L, holeOf(cars, 4), L.L);
    ctx.beginPath();
    for (let i = 0; i <= this.last; i++) if (Math.abs(i - pos) > 0.6) dot(ctx, this.stop(i), 22, 4.5, i);
    ctx.fillStyle = grey(TRACK + 60);
    ctx.fill();
    // Colour only while it moves, like everything on the map.
    ctx.fillStyle = rgb(mixC(REST, INK.blue, this.heat));
    for (const [a, b, seed] of cars) if (car(ctx, L, a, b, w, seed)) ctx.fill();
    riders(ctx, L, cars, w);
  }

  frame(now) {
    const dt = clamp(this.time ? (now - this.time) / 1000 : 1 / 60, 0.001, 0.064);
    this.time = now;
    if (!this.dragging) {
      const f = this.tracking ? TRACKING : this.freq, x = this.pos - this.target, c = this.vel + f * x, k = Math.exp(-f * dt);
      this.pos = clamp(this.target + (x + c * dt) * k, 0, this.last);
      this.vel = (this.vel - f * c * dt) * k;
    }
    const still = this.dragging || (Math.abs(this.target - this.pos) < 0.001 && Math.abs(this.vel) < 0.02);
    if (still && !this.dragging) { this.pos = this.target; this.vel = 0; }
    this.heat = clamp(this.heat + (still && !this.dragging ? -dt * 2.5 : dt * 8));
    this.draw();
    this.name();
    if (still && (this.dragging || this.heat === 0)) { this.raf = this.time = 0; } else this.raf = requestAnimationFrame(this.frame);
  }

  wake() { this.raf ||= requestAnimationFrame(this.frame); }

  name() {
    const i = Math.round(this.pos);
    if (!this.tracking || !this.scrubbing) this.range.value = String(this.pos);
    if (i === this.front) return;
    this.books[this.front].classList.remove('front');
    this.front = i;
    const { title, author, marks } = this.books[i].dataset;
    this.books[i].classList.add('front');
    this.range.setAttribute('aria-valuetext', title);
    this.caption.querySelector('.shelf-title').textContent = title;
    this.caption.querySelector('.shelf-author').textContent = author;
    this.caption.querySelector('.shelf-marks').textContent = marks;
  }

  go(i, freq = LAND) {
    clearTimeout(this.idle);
    this.tracking = false;
    this.freq = freq;
    this.target = clamp(i, 0, this.last);
    if (this.reduce.matches) { this.pos = this.target; this.vel = this.heat = 0; this.draw(); this.name(); return; }
    // Keep speed when retargeted, but never enough to overshoot.
    const d = this.target - this.pos;
    this.vel = this.vel * d > 0 ? Math.sign(d) * Math.min(Math.abs(this.vel), freq * Math.abs(d)) : 0;
    this.wake();
  }

  follow(pos) {
    this.tracking = true;
    this.target = clamp(pos, 0, this.last);
    if (this.reduce.matches) { this.pos = Math.round(this.target); this.draw(); this.name(); } else this.wake();
  }

  listen() {
    const { stage, range } = this;
    const keys = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const at = Math.round(this.target);
      const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: this.last }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      this.go(to, e.key.startsWith('Arrow') ? ARROW : LAND);
    };
    stage.addEventListener('keydown', keys);
    range.addEventListener('keydown', keys);

    // The thumb of a range input stops half its width short of each end; read the pointer instead so the train sits under it.
    const scrub = (e) => this.follow(((e.clientX - this.line.getBoundingClientRect().left - 34) / (this.width - 68)) * this.last);
    range.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); range.focus({ preventScroll: true }); range.setPointerCapture(e.pointerId); this.scrubbing = true; scrub(e); });
    range.addEventListener('pointermove', (e) => { if (this.scrubbing) scrub(e); });
    const drop = () => { if (this.scrubbing) { this.scrubbing = false; this.go(Math.round(this.target)); } };
    range.addEventListener('pointerup', drop);
    range.addEventListener('pointercancel', drop);
    // Screen readers change the value directly.
    range.addEventListener('input', () => { if (!this.scrubbing) this.go(Math.round(Number(range.value))); });

    stage.addEventListener('wheel', (e) => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!dx || e.ctrlKey || this.dragging) return;
      e.preventDefault();
      this.follow((this.tracking ? this.target : this.pos) + dx / DRAG);
      clearTimeout(this.idle);
      this.idle = setTimeout(() => this.go(Math.round(this.target)), 60);
    }, { passive: false });

    let g;
    stage.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      clearTimeout(this.idle);
      this.tracking = false; this.dragging = true; this.vel = 0;
      g = { x0: e.clientX, p0: this.pos, x: e.clientX, t: e.timeStamp, v: 0, moved: false, hit: this.books.indexOf(e.target.closest('.shelf-book')) };
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      if (Math.abs(e.clientX - g.x0) > 4) g.moved = true;
      if (!g.moved) return;
      this.pos = this.target = clamp(g.p0 - (e.clientX - g.x0) / DRAG, 0, this.last);
      const dt = e.timeStamp - g.t;
      if (dt > 0) { g.v += (((g.x - e.clientX) / DRAG) * 1000 / dt - g.v) * (1 - Math.exp(-dt / 45)); g.x = e.clientX; g.t = e.timeStamp; }
      this.wake();
    });
    const up = (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      if (!g.moved) { this.go(g.hit >= 0 ? g.hit : Math.round(this.pos)); return; }
      this.vel = e.type === 'pointerup' && e.timeStamp - g.t < 90 ? clamp(g.v, -14, 14) : 0;
      this.go(Math.round(this.pos + clamp(this.vel * 0.18, -2.5, 2.5)));
    };
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
  }
}
