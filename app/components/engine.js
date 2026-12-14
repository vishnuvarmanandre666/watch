import { KEYS } from './shots';

const FRAMES = 192, W = 1920, H = 1080, BG = '10,10,10';
const PLAY_SECONDS = 36;

const src = i => `/frames/frame-${String(i + 1).padStart(4, '0')}.jpg`;
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a, b, t) => a + (b - a) * t;

/* Drives the canvas film. Returns handles for the component;
   call destroy() on unmount. */
export function createFilm({ film, canvas, captions, track, timecode, hint, onProgress, onReady, onError, onPlaying }) {
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const abort = new AbortController();
  const { signal } = abort;
  const images = new Array(FRAMES);
  let cw = 0, ch = 0, dirty = true, alive = true, raf = 0;
  let current = 0, last = performance.now();
  let playing = false, pos = 0;

  /* ---------- loading ---------- */
  // Every 4th frame first so the film is usable early, then the rest.
  const first = [], rest = [];
  for (let i = 0; i < FRAMES; i++) (i % 4 === 0 || i === FRAMES - 1 ? first : rest).push(i);

  const load = i => new Promise(done => {
    const img = new Image();
    img.onload = () => { images[i] = img; dirty = true; done(true); };
    img.onerror = () => done(false);
    img.src = src(i);
  });

  async function preload() {
    let n = 0, ok = 0;
    await Promise.all(first.map(i => load(i).then(loaded => {
      ok += loaded;
      if (alive) onProgress(Math.round((++n / first.length) * 100));
    })));
    if (!alive) return;
    if (!ok) return onError();
    onReady();
    let next = 0;
    const worker = async () => { while (alive && next < rest.length) await load(rest[next++]); };
    for (let k = 0; k < 6; k++) worker();
  }

  function nearest(i) {
    for (let d = 0; d < FRAMES; d++) {
      if (images[i - d]) return images[i - d];
      if (images[i + d]) return images[i + d];
    }
    return null;
  }

  /* ---------- camera ---------- */
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cw = canvas.clientWidth;
    ch = canvas.clientHeight;
    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    dirty = true;
  }

  // Screen regions as fractions: [x, y, width, height]
  function region(name) {
    if (cw <= ch) return { hero: [0.02, 0.09, 0.96, 0.57], full: [0.01, 0.14, 0.98, 0.52], part: [0.08, 0.12, 0.84, 0.50] }[name];
    return { hero: [0.15, 0.05, 0.70, 0.90], full: [0.01, 0.09, 0.98, 0.68], part: [0.42, 0.14, 0.52, 0.72] }[name];
  }

  function place(shot) {
    const [cx, cy, w, h] = shot.box;
    const [rx, ry, rw, rh] = region(shot.at);
    const s = Math.min((rw * cw) / w, (rh * ch) / h, 2.4 * Math.max(cw / W, 0.6));
    return {
      s, x: (rx + rw / 2) * cw - cx * s, y: (ry + rh / 2) * ch - cy * s,
      spot: shot.at === 'part' ? 1 : 0, w: w * s, h: h * s, px: cx, py: cy,
    };
  }

  function sample(p) {
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
    const [p0, f0, s0] = KEYS[i], [p1, f1, s1] = KEYS[i + 1];
    const t = Math.min(1, Math.max(0, (p - p0) / (p1 - p0)));
    const a = place(s0), b = place(s1), e = ease(t), cam = {};
    for (const k in a) cam[k] = mix(a[k], b[k], e);
    return { frame: Math.round(mix(f0, f1, t)), cam };
  }

  /* ---------- drawing ---------- */
  function fade(x0, y0, x1, y1, rect) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, `rgb(${BG})`);
    g.addColorStop(1, `rgba(${BG},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(...rect);
  }

  function draw(p) {
    const { frame, cam } = sample(p);
    const img = nearest(frame - 1);
    if (!img) return;
    const { s, x, y } = cam, w = W * s, h = H * s;

    ctx.fillStyle = `rgb(${BG})`;
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, x, y, w, h);

    // feather the frame edges into the page
    const fx = w * 0.09, fy = h * 0.12;
    fade(x, 0, x + fx, 0, [x - 1, y, fx + 1, h]);
    fade(x + w, 0, x + w - fx, 0, [x + w - fx, y, fx + 1, h]);
    fade(0, y, 0, y + fy, [x, y - 1, w, fy + 1]);
    fade(0, y + h, 0, y + h - fy, [x, y + h - fy, w, fy + 1]);

    // spotlight the component being described
    if (cam.spot > 0.01) {
      const sx = x + cam.px * s, sy = y + cam.py * s;
      const r = Math.max(cam.w, cam.h) * 0.5;
      const g = ctx.createRadialGradient(sx, sy, r * 0.65, sx, sy, r * 1.6);
      g.addColorStop(0, `rgba(${BG},0)`);
      g.addColorStop(1, `rgba(${BG},${0.86 * cam.spot})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);
      // keep the text side calm
      ctx.globalAlpha = cam.spot;
      if (cw > ch) fade(cw * 0.16, 0, cw * 0.48, 0, [0, 0, cw * 0.48, ch]);
      else fade(0, ch * 0.82, 0, ch * 0.52, [0, ch * 0.52, cw, ch * 0.48]);
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- scroll ---------- */
  const filmTop = () => film.getBoundingClientRect().top + scrollY;
  const filmLength = () => film.offsetHeight - canvas.clientHeight;
  const target = () => Math.min(1, Math.max(0, (scrollY - filmTop()) / filmLength()));

  function setPlaying(on) {
    playing = on;
    onPlaying(on);
  }

  function tick(now) {
    const dt = Math.max(0, Math.min(64, now - last));
    last = now;
    if (playing) {
      const end = filmTop() + filmLength();
      pos += (filmLength() * dt) / (PLAY_SECONDS * 1000);
      window.scrollTo(0, Math.min(pos, end));
      if (pos >= end) setPlaying(false);
    }
    const t = target();
    const next = reduced || Math.abs(t - current) < 0.0002 ? t : current + (t - current) * (1 - Math.exp(-dt / 110));
    if (next !== current || dirty) {
      current = next;
      dirty = false;
      draw(current);
      for (const c of captions) c.classList.toggle('on', current >= +c.dataset.from && current <= +c.dataset.to);
      track.style.transform = `scaleX(${current})`;
      timecode.textContent = '00:' + String(Math.round(current * 10)).padStart(2, '0');
      hint.style.opacity = current < 0.03 ? 1 : 0;
    }
    raf = requestAnimationFrame(tick);
  }

  // Any manual input stops autoplay.
  for (const type of ['wheel', 'touchstart', 'keydown'])
    addEventListener(type, e => {
      if (playing && !e.target.closest?.('#autoplay')) setPlaying(false);
    }, { passive: true, signal });

  addEventListener('resize', resize, { signal });
  resize();
  preload();
  raf = requestAnimationFrame(tick);

  return {
    togglePlay() {
      if (playing) return setPlaying(false);
      if (scrollY >= filmTop() + filmLength() - 2) {
        window.scrollTo(0, filmTop());
        current = 0;
      }
      pos = scrollY;
      setPlaying(true);
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      abort.abort();
    },
  };
}
