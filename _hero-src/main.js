// @ts-check
// A loop or a film (`new-project --kind loop` or film copies this file as main.js): the still page plus a loop
// length T and the plan's motion rows as movers under ONE life manager.
//   turn             the shape's px turn on their centre: whole turns per loop, each step held whole frames at 60,
//                    30 and 25 fps where the turn allows (never 3, 3, 4). A flat face is ONE tone at every step:
//                    a shape that is not a plane or round turns as a BAR in three facets
//   warp, flow, move its rows shift in the scene's ONE wind, the foot pinned (pin: 'top' for a thing that hangs;
//                    thin cloth pinned on a pole is createWaveCloth, not a warp)
//   cycle, flicker   yours to write: inspect().todo names them
// Every period divides T: `record.mjs … --seconds <T> --check` says so. A film lists its beats; a mover on a
// plane under 8 % of the frame is not worth one.
import planNight from './plan.json' with { type: 'json' };
import planDay from './plan-light.json' with { type: 'json' };
/** index.html?light: the same scene by day (the site's light theme). */
const DAY = new URLSearchParams(globalThis.location?.search ?? '').has('light');
const plan = DAY ? planDay : planNight;
import { createApp, setFrame, withUrlEnv, STEP, bakeScene, blockoutScene, buildPalette, registerPalette, hexToLinear,
  createWind, createLife, createField, createPart, createWarp, liftArt, planShapeBox, shapeOf, formOf, materialOf,
  paintSurface, shapeRect, shapeEllipse, skyTones, formFlat, formRound, createSprite, createPainted, loopParticles, veilTones,
  cycle, wave } from './engine/pixelcore.js';

const T = 8;  // THE LOOP, seconds
const [W, H] = plan.size, S = setFrame(W, H);
const SHAPES = /** @type {any[]} */ (plan.shapes), TURNS = (plan.motion ?? []).map((/** @type {any} */ m) => m.op === 'turn' && m.shape);
const B = blockoutScene({ ...plan, shapes: SHAPES.map((s) => {
  const b = planShapeBox(s.shape);
  return !b || !TURNS.includes(s.id) || /plane|round/.test(s.form?.kind) ? s : { ...s, form: { kind: 'round', of: b[2] * W < b[3] * H ? 'cylinder' : 'cylinderX', bands: 3 } };
}) }, { view: [W, H], spare: DAY ? 36 : 56, paint: { shapeOf, formOf, materialOf, paintSurface } });

// ---- the page's own colours and details (what a plan cannot say) ---------------------------------------------------
const RAMPS = /** @type {Record<string, number[]>} */ (plan.palette.ramps);
const rampOf = (/** @type {string} */ id) => RAMPS[SHAPES.find((s) => s.id === id).material.ramp];
const SKY = skyTones(SHAPES.find((s) => s.id === 'sky'), RAMPS), GLOW = skyTones(SHAPES.find((s) => s.id === 'skyglow'), RAMPS), FAR = rampOf('skyline'), MID = rampOf('towerL'), STN = rampOf('station'), UNIT = rampOf('unitbody'), TERM = rampOf('terminal');
const { CYAN, AMBER, BEACON, INK, MIST, STAR, CLOUD, FOG, MOTE } = DAY
  ? { CYAN: 0x3f8f8a, AMBER: 0x84371f, BEACON: 0xb0482a, INK: 0x1d3a38, MIST: 0xd8d2b8, STAR: 0x55524a, CLOUD: 0xe6e1ca, FOG: 0xcbc5aa, MOTE: 0xf5f0dc }
  : { CYAN: 0x6fd3cf, AMBER: 0xf0b765, BEACON: 0xf08a5a, INK: 0x0e2a30, MIST: 0x4f7d86, STAR: 0xc8d8d4, CLOUD: 0x2a4a5c, FOG: 0x3c6068, MOTE: 0 };
const MIST_A = 0.5, MIST_ABSORB = 0.5, MIST_LEVELS = 2, CLOUD_A = 0.7, FOG_A = 0.45;
const mistAmounts = Array.from({ length: MIST_LEVELS }, (_, i) => ((i + 1) / MIST_LEVELS) * MIST_A);
const EXTRA = [CYAN, AMBER, BEACON, INK, STAR, ...(DAY ? [MOTE, 0xa09260, 0xb2a36e, 0x948952] : [0x3d3a2e, 0x2e3321, 0x4a4534, 0x33301f, 0x57503a, 0x676656, 0x77745f, 0x58574a]),
  ...veilTones([...FAR.slice(0, 4), ...GLOW.slice(3)], MIST, mistAmounts, 'scatter', MIST_ABSORB),
  ...veilTones(SKY, CLOUD, [CLOUD_A / 2, CLOUD_A], 'alpha'),
  ...veilTones([...MID.slice(0, 4), ...rampOf('towerLside').slice(0, 3)], FOG, [FOG_A / 2, FOG_A], 'scatter', MIST_ABSORB)];
if (new Set([...B.colors, ...EXTRA]).size > 256) console.warn('palette: over 256 colours', new Set([...B.colors, ...EXTRA]).size);
registerPalette('plan', buildPalette({ colors: [...new Set([...B.colors, ...EXTRA])].slice(0, 256) }));
/** px of the play layer from plan fractions */
/** X(n): a px column written for the 480 px frame, at this frame's width */
const X = (/** @type {number} */ n) => Math.round((n * W) / 480);
const fx_ = (/** @type {number} */ f) => Math.round(f * W), fy_ = (/** @type {number} */ f) => Math.round(f * H);
const mat = (/** @type {any} */ d) => materialOf({ cast: 'none', ...d }, RAMPS, { short: H, seed: B.seed, detail: 1 });
const ZP = B.stack.layers.find((/** @type {any} */ l) => l.name === 'surface').z;
/** The unit's head: a sprite, so it can turn its look. */
const HEAD_W = 17, HEAD_H = 11;
function headArt() {
  const s = createSprite(HEAD_W, HEAD_H, { z: ZP, occ: 0 });
  const e = shapeEllipse(HEAD_W / 2, HEAD_H / 2, HEAD_W / 2, HEAD_H / 2);
  paintSurface(s, e, formRound({ of: 'sphere', box: [0, 0, HEAD_W, HEAD_H], light: [0.9, -0.3] }), mat({ ramp: UNIT, body: 2 }), { z: ZP, ztest: false });
  paintSurface(s, shapeRect(6, 4, 9, 4), formFlat(), mat({ ramp: TERM, body: 0 }), { z: ZP, ztest: false });      // the visor
  paintSurface(s, shapeRect(11, 5, 2, 2), formFlat(), mat({ ramp: [DAY ? MOTE : CYAN], body: 0, emis: 120 }), { z: ZP, ztest: false });  // the eye
  return s;
}
B.stages.push({ name: 'details', paint: (/** @type {any} */ ctx) => {
  // the sky again, with clean seams: the blockout steps every seam a px on alternate columns, which the cloud sheet
  // over it turns into lone px. Same bands, the seams held in 3 px runs.
  { const sk = ctx.layers.sky, zs = B.stack.layers.find((/** @type {any} */ l) => l.name === 'sky').z;
    sk.brush({ z: zs, occ: 0, emis: 0, nx: 0, ny: 0 });
    for (const [id, tones] of /** @type {[string, number[]][]} */ ([['sky', SKY], ['skyglow', GLOW]])) {
      const b = planShapeBox(SHAPES.find((s) => s.id === id).shape), y0 = Math.round(b[1] * sk.h), y1 = Math.round((b[1] + b[3]) * sk.h), n = tones.length;
      const band = (y1 - y0) / n, amp = Math.min(band * 0.3, H * 0.02), fq = (2 * Math.PI) / (H * 1.3), ph = (B.seed % 97) * 0.37;
      for (let x = 0; x < sk.w; x++) {
        const xq = Math.floor(x / 3) * 3; let top = y0;
        for (let k = 0; k < n; k++) {
          const wv = Math.sin(xq * fq + k * 1.7 + ph) + 0.5 * Math.sin(xq * fq * 2.3 + k * 2.9 + ph);
          const seam = k === n - 1 ? y1 : Math.max(top, Math.min(y1, Math.round(y0 + band * (k + 1) + amp * wv)));
          if (seam > top) sk.rect(x, top, 1, seam - top, tones[k]);
          top = seam;
        }
      }
    }
  }
  const pb = ctx.layers.surface, o = { z: ZP, ztest: false };
  pb.brush({ z: ZP, occ: 0, emis: 0, nx: 0, ny: 0 });
  const r = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {any} */ m) => paintSurface(pb, shapeRect(x, y, w, h), formFlat(), mat(m), o);
  // the station: a row of dead window slits, one seam, a footing
  for (const x of [248, 262, 276]) r(X(x), 77, 9, 4, { ramp: STN, body: 0 });
  r(X(240), 87, X(96), 1, { ramp: STN, body: 1 });
  r(X(238), 108, X(100), 2, { ramp: STN, body: 1 });
  r(X(318), 80, 12, 9, { ramp: STN, body: 1 }); r(X(318) + 2, 82, 8, 1, { ramp: STN, body: 0 }); r(X(318) + 2, 84, 8, 1, { ramp: STN, body: 0 }); r(X(318) + 2, 86, 8, 1, { ramp: STN, body: 0 });  // a vent
  // the mast: cross arms
  r(X(308) - 7, 27, 15, 1, { ramp: STN, body: 1 }); r(X(308) - 5, 38, 11, 1, { ramp: STN, body: 1 });
  // the unit: an aerial
  r(X(174) - 4, 76, 1, 9, { ramp: UNIT, body: 1 });
  pb.brush({ z: ZP, occ: 0, emis: 0, nx: 0, ny: 0, mat: 0 });
} });
/** star places: seeded, upper sky only */
const STARS = Array.from({ length: 22 }, (_, i) => { const a = Math.sin(i * 127.1 + 3.3) * 43758.5453, b = Math.sin(i * 269.5 + 1.7) * 24634.6345;
  return [Math.floor((a - Math.floor(a)) * W), Math.floor((b - Math.floor(b)) * H * 0.36), i]; });
/** beacons on tower tops: [x, y, z] in px; they light one after another, one pass per 4 s */
const BEACONS = [[fx_(0.155), fy_(0.30) - 2, 0.93], [fx_(0.2875), fy_(0.38) - 2, 0.93], [fx_(0.74), fy_(0.39) - 2, 0.93], [fx_(0.84), fy_(0.30) - 2, 0.66]];
const motes = loopParticles({ count: 16, life: 8, T, seed: 11 });
const SCREEN = [X(196), 91, 15, 8];   // the terminal's screen, px
// loop: T: the engine's own drifts repeat too. Lamp bodies at emissive 90–130, no bloom halo.
const ENV = withUrlEnv(B.stack.apply({ ...B.env, palette: 'plan', loop: T, bloom: { halo: 0 }, lights: { dither: 0 } }));
/** The plan's lamps. One on a pane or opening that lies on a wall is SOFT at .3: plain, its pool is hard rings (ref.mjs light 7). */
const LIGHTS = B.lamps.map((l, i) => {
  const [w, h] = B.layerBox[l.layer], on = [0, 0];
  for (const s of SHAPES) {
    const b = B.layerOf[s.plane] === l.layer && !s.figure && planShapeBox(s.shape), u = b && l.x / w - b[0], v = b && l.y / h - b[1];
    if (b && u >= 0 && u <= b[2] && v >= 0 && v <= b[3]) on[/light|opening/.test(s.role) ? 0 : 1]++;
  }
  return { name: `lamp${i + 1}`, ...l, color: hexToLinear(l.color), kind: 'point', intensity: DAY ? 0.3 : i === 0 ? 0.8 : 0.5, ...(on[0] && on[1] ? { soft: true, intensity: 0.3 } : {}) };
});

/** Steps in a turn: the count nearest 24 whose hold is a multiple of 12 ticks (whole frames at 60, 30 and 25 fps),
 *  else of 2, else of one. @param {number} frames ticks per turn */
function turnSteps(frames) {
  for (const unit of [12, 2, 1]) {
    let best = 0;
    for (let n = 12; n <= 40; n++) if (frames % (n * unit) === 0 && Math.abs(n - 24) < Math.abs(best - 24)) best = n;
    if (best) return best;
  }
  return 24;
}

/** The plan's motion rows as kits. @param {any} baked @param {any} events */
function createMovers(baked, events) {
  const wind = createWind({ x: S.len(10), gust: S.len(16), seed: B.seed, loop: T });
  const life = createLife({ wind, events, view: [W, H], seed: B.seed, loop: T, layers: B.stack });
  const air = life.add(createField('wind', { amp: S.len(3) }));
  /** @type {any[]} */ const turns = [], todo = [];
  for (const m of B.motion) {
    const layer = baked.buffers[m.layer], plane = B.stack.planes.find((p) => p.name === m.layer), [x, y, w, h] = m.box;
    if (!layer) continue;
    const on = { layer, name: m.layer, ...(plane ? { plane } : {}) };
    if (m.op === 'turn') {
      const frames = Math.round((T * 60) / Math.max(1, Math.round(T / (m.period ?? T)))), n = turnSteps(frames);
      turns.push({ n, hold: frames / n, part: life.add(createPart({ ...on, art: liftArt(layer, x, y, w, h), x: x + (w >> 1), y: y + (h >> 1), pivot: [w >> 1, h >> 1], angles: n })) });
    } else if (m.op === 'cycle' || m.op === 'flicker') todo.push(m.shape);
    else life.add(createWarp({ ...on, x, y, w, h, field: air, pin: 'bottom', amp: m.amp }));
  }
  const head = life.add(createPainted({ layer: baked.buffers.surface, name: 'surface', art: headArt(), x: HEAD_X, y: HEAD_Y, mode: 'over' }));
  return { life, turns, todo, head };
}
const HEAD_X = X(174), HEAD_Y = 89;
/** where the unit looks at time t: [dx, dy] in whole px. It reads the terminal, glances up at the pass, comes back. */
function lookAt(/** @type {number} */ t) {
  const p = cycle(t, T, 1);
  return p < 0.42 ? [1, 0] : p < 0.45 ? [0, 0] : p < 0.48 ? [0, -1] : p < 0.80 ? [-1, -1] : p < 0.83 ? [0, -1] : p < 0.86 ? [0, 0] : [1, 0];
}
/** Everything that is a pure function of the loop time. @param {any} r */
function drawLive(r) {
  const t = r.time, f = r.fx;
  // stars: a third of them twinkle, each on its own phase
  f.style({ blend: 'alpha', z: 0.99 });
  for (const [x, y, i] of DAY ? [] : STARS) {
    const tw = i % 3 === 0 ? (cycle(t, T, 2, i * 0.137) < 0.18 ? 0.25 : 0.8) : i % 3 === 1 ? 0.5 : 0.3;
    f.pixel(x, y, STAR, tw);
  }
  // the pass: one satellite, from behind the left tower to behind the right block, once per loop
  { const p = cycle(t, T, 1, 0.35), x = fx_(0.19) + p * (fx_(0.86) - fx_(0.19)), y = fy_(0.20) - Math.sin(p * Math.PI) * fy_(0.11);
    f.style({ blend: 'alpha', z: 0.95 });
    f.pixel(Math.round(x), Math.round(y), STAR, 1); f.pixel(Math.round(x) - 1, Math.round(y), STAR, 0.4); }
  // high cloud: long sheets crossing the upper sky by whole wraps
  f.style({ blend: 'alpha', z: 0.99 });
  f.veilStyle({ levels: 2, cell: [64, 9], grain: 0.7, edge: 1, dither: 0, wrap: 2, seed: 21 });
  f.veilRect(-30, 2, W + 60, fy_(0.30), CLOUD, CLOUD_A, -cycle(t, T, 1) * 128, 0);   // 2 wraps x 64 px
  // mist between the skyline and the ruins
  f.style({ blend: 'alpha', z: 0.8, absorb: MIST_ABSORB });
  f.veilStyle({ levels: MIST_LEVELS, cell: [48, 9], grain: 0.7, edge: 0.7, dither: 0, wrap: 2, seed: 3 });
  f.veilRect(-20, fy_(0.47), W + 40, fy_(0.33), MIST, MIST_A, -cycle(t, T, 1) * 96, 0);
  // ground fog in front of the ruins, behind the play plane
  f.style({ blend: 'alpha', z: 0.5, absorb: MIST_ABSORB });
  f.veilStyle({ levels: 2, cell: [56, 10], grain: 0.65, edge: 0.6, dither: 0, wrap: 2, seed: 9 });
  f.veilRect(-20, fy_(0.50), W + 40, fy_(0.34), FOG, FOG_A, -cycle(t, T, 1) * 112, 0);
  // beacons: one after another, one pass per 4 s; the lit one holds 1 s
  for (let i = 0; i < BEACONS.length; i++) {
    const [x, y, z] = BEACONS[i], on = cycle(t, T, 2, 1 - i / BEACONS.length) < 0.25;
    f.style({ blend: 'alpha', z });
    f.rect(x, y, 2, 2, BEACON, on ? 1 : 0.28);
    if (on) { f.rect(x - 1, y, 4, 2, BEACON, 0.4); f.rect(x, y - 1, 2, 4, BEACON, 0.4); }
  }
  // the mast lamp breathes twice per loop
  f.style({ blend: 'alpha', z: 0 });
  f.rect(X(308) - 1, 15, 2, 2, AMBER, 0.7 + 0.3 * (wave(t, T, 2) > 0 ? 1 : 0));
  // the terminal: three lines written one by one, held, cleared before the seam
  { const [sx, sy] = SCREEN, p = cycle(t, T, 1), LINES = [11, 7, 12];
    if (p < 0.9) for (let i = 0; i < 3; i++) {
      const a = Math.min(1, Math.max(0, (p - 0.06 - i * 0.24) / 0.2)), w = Math.round(LINES[i] * a);
      if (w > 0) f.rect(sx + 2, sy + 1 + i * 2, w, 1, INK, 1);
      if (a > 0 && a < 1 && cycle(t, T, 16) < 0.5) f.rect(sx + 2 + w, sy + 1 + i * 2, 1, 1, INK, 1);
    }
  }
  // the unit blinks twice per loop
  { const [dx, dy] = lookAt(t), b = cycle(t, T, 2, 0.2);
    if (b < 0.02) f.rect(HEAD_X - 8 + 11 + dx, HEAD_Y - 5 + 5 + dy, 2, 2, TERM[0], 1); }
  // motes rising through the two pools
  f.style({ blend: DAY ? 'alpha' : 'add', z: 0 });
  motes.each(t, (/** @type {number} */ i, /** @type {number} */ age, /** @type {number} */ r1, /** @type {number} */ r2) => {
    const warm = i % 3 === 0, x0 = warm ? X(268) + r1 * 40 : X(160) + r1 * 70, x = x0 + Math.sin((age + r2) * 6.283) * 4, y = 112 - age * (30 + r2 * 24);
    f.pixel(Math.round(x), Math.round(y), DAY ? MOTE : warm ? AMBER : CYAN, Math.sin(age * Math.PI) * 0.8);
  });
}

/** @type {ReturnType<typeof createMovers>} */ let M;
/** @param {any} app */
const scene = (app) => {
  let tick = 0;
  /** dt 0 places the movers: frame 0 */
  const step = (/** @type {number} */ dt) => {
    if (dt > 0) tick++;
    for (const t of M.turns) t.part.turnTo((Math.floor(tick / t.hold) % t.n) * (360 / t.n));
    const [dx, dy] = lookAt(tick * STEP); M.head.moveTo(HEAD_X + dx, HEAD_Y + dy);
    M.life.update(dt, scene.camera);
  };
  const scene = {
    camera: { x: B.first[0], y: B.first[1] },
    enter() {
      const baked = bakeScene({ layers: B.stack.layers, stages: B.stages, view: [W, H], size: B.size, seed: B.seed });
      app.renderer.setEnvironment(ENV);
      app.renderer.preloadPalette('plan');
      app.setLayers(baked);
      M = createMovers(baked, app.events);
      step(0);
    },
    update() { step(STEP); },
    /** @param {number} t */
    time(t) { M.life.reset(); tick = 0; for (let i = 0, n = Math.round(t / STEP); i < n; i++) step(STEP); step(0); },
    /** @param {any} r */
    render(r) {
      M.life.draw(r.batch, 0, r.camera);
      M.life.draw(r.batch, 1);
      M.life.drawFx(r.fx);
      M.life.lights(r);
      for (const l of LIGHTS) r.addLight(l);
      drawLive(r);
    },
    inspect: () => ({ warnings: [...B.warnings, ...M.life.warnings], lamps: LIGHTS.length, motion: B.motion.length, todo: M.todo, regions: B.regions.length, loop: T, life: { ...M.life.stats } }),
    boxes: () => [{ name: 'unit', x: X(174) - 11, y: 76, w: 23, h: 34 }, { name: 'terminal', x: X(193), y: 88, w: 23, h: 22 }],
  };
  return scene;
};

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H,
  seed: B.seed, rendererOptions: { depth: B.stack.depth }, scenes: { main: scene }, initial: 'main' });
const px = /** @type {any} */ (globalThis).__px;
if (px) { px.life = () => (M ? M.life.stats : null); px.lights = () => LIGHTS; }
app.start();
