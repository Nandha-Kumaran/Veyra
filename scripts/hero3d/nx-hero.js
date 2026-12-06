// Hero: the Nivrelo symbol in 3D. Scrolling through the hero pulls it apart into our four service groups
// (Design, Build, Test, Grow), labels each part, then snaps it back together.
// Without WebGL, with reduced motion or without scripts, the page shows a still image and a static list instead.
import { WebGLRenderer, Scene, PerspectiveCamera, DirectionalLight, HemisphereLight, PMREMGenerator, SRGBColorSpace, NeutralToneMapping, Vector3 } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PARTS, buildSymbol, explode } from './nx-symbol.js';

const root = document.documentElement, $ = id => document.getElementById(id);
const sec = $('top'), pin = $('pin'), canvas = $('nxGl'), copy = $('htxt'), hint = $('nxHint'), shade = $('nxShade');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeOut = t => 1 - Math.pow(1 - t, 3);
const LEFT = { design: true, test: true };

function canGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

function start() {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  const scene = new Scene();
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  scene.environmentIntensity = 0.45;
  scene.environmentRotation.y = 0.8; // keeps the front faces in full colour
  const key = new DirectionalLight(0xffffff, 1.7); key.position.set(-60, 120, 140); scene.add(key);
  scene.add(new HemisphereLight(0xffffff, 0xe8e6f0, 0.5));
  const cam = new PerspectiveCamera(28, 1, 1, 4000);
  const tanH = Math.tan(14 * Math.PI / 180);
  const { group, meshes } = buildSymbol();
  scene.add(group);

  const tags = PARTS.map(p => document.querySelector(`.nx-tag[data-k="${p.key}"]`)), tagWH = tags.map(() => [0, 0]);
  const v = new Vector3(), corner = new Vector3();
  let W = 1, H = 1, wide = true, visible = true, raf = 0, px = 0, py = 0, tx = 0, ty = 0, live = false, ps = 0, last = 0;
  const introAt = Math.max(performance.now(), 1150); // let the page loader lift first
  const fine = matchMedia('(pointer:fine)').matches, narrowMQ = matchMedia('(max-width:900px)');

  const layout = () => {
    const r = pin.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height); wide = !narrowMQ.matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W * H > 1.4e6 ? 1.5 : 2));
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
    tags.forEach((el, i) => { if (el) tagWH[i] = [el.offsetWidth, el.offsetHeight]; });
  };

  const toScreen = vec => { vec.project(cam); return [(vec.x + 1) / 2 * W, (1 - vec.y) / 2 * H]; };

  const frame = now => {
    raf = 0;
    // ease towards the scroll position, so wheel steps and touch flicks still glide
    const target = clamp(+window.__nxP || 0, 0, 1), dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    ps += (target - ps) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - ps) < 0.0004) ps = target;
    const p = ps, t = now / 1000;
    const out = sstep(0.08, 0.4, p), back = sstep(0.8, 0.97, p), e = out * (1 - back);
    const k = easeOut(clamp((now - introAt) / 1500, 0, 1));

    // framing: where the symbol sits and how big it is (in px for the assembled 86-unit symbol)
    const fx = wide ? lerp(0.6, 0.5, out) : 0.5;
    const fy = wide ? 0.47 : lerp(0.33, 0.3, out);
    const size = wide ? Math.min(lerp(0.6, 0.48, out) * H, lerp(0.46 * W, 0.8 * W - 450, out)) : Math.min(W * 0.7, H * 0.42);
    const visH = 86 * H / size;
    cam.position.set(0, 0, visH / (2 * tanH));
    cam.lookAt(0, 0, 0);
    cam.setViewOffset(W, H, (0.5 - fx) * W, (0.5 - fy) * H, W, H);

    // pose: a three-quarter view that turns to face you as it comes apart, a full turn as it snaps back
    const kp = 1 - Math.exp(-dt * 3); tx += (px - tx) * kp; ty += (py - ty) * kp;
    const idle = Math.sin(t * 0.7) * 0.06 * (1 - e * 0.6);
    group.rotation.set(lerp(-0.32, -0.12, e) + ty * 0.1, lerp(0.52, 0.12, e) + idle + tx * 0.16 + (1 - k) * 0.9 + back * Math.PI * 2, lerp(0.07, 0, e));
    group.position.y = Math.sin(t * 1.1) * 1.5;
    group.scale.setScalar(0.86 + 0.14 * k);
    explode(meshes, e, wide ? 15 : 12, wide ? 1 : 0.62, wide ? 1 : 1.12);
    group.updateMatrixWorld(true);
    renderer.render(scene, cam);
    canvas.style.opacity = k.toFixed(3);

    // soft floor shadow under the symbol
    const [sx, sy] = toScreen(v.set(0, -58, 0));
    const sw = size * (0.78 + 0.3 * e) * (1 - group.position.y * 0.012);
    shade.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-50%)`;
    shade.style.width = sw.toFixed(1) + 'px';
    shade.style.opacity = (k * (0.95 - 0.35 * e)).toFixed(3);

    // copy, hint and labels
    const cf = 1 - sstep(0.02, 0.16, p);
    copy.style.opacity = cf.toFixed(3);
    copy.style.transform = cf < 1 ? `translateY(${((1 - cf) * -26).toFixed(1)}px)` : '';
    copy.style.visibility = cf < 0.01 ? 'hidden' : '';
    hint.style.opacity = (k * (1 - sstep(0, 0.05, p))).toFixed(3);
    PARTS.forEach((P, i) => {
      const el = tags[i]; if (!el) return;
      const o = sstep(0.28 + i * 0.03, 0.4 + i * 0.03, p) * (1 - sstep(0.76, 0.84, p));
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      if (!wide) { el.style.transform = ''; return; }
      const m = meshes[P.key], b = m.geometry.boundingBox;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let c = 0; c < 8; c++) {
        corner.set(c & 1 ? b.max.x : b.min.x, c & 2 ? b.max.y : b.min.y, c & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld);
        const [qx, qy] = toScreen(corner);
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      const [tw, th] = tagWH[i], slide = (1 - o) * 14; // whole pixels keep the text sharp
      const lx = LEFT[P.key] ? x0 - 18 - slide - tw : x1 + 18 + slide;
      el.style.transform = `translate(${Math.round(lx)}px,${Math.round((y0 + y1) / 2 - th / 2)}px)`;
    });

    if (!live) { // first frame drawn: switch the hero to the pinned 3D version
      live = true;
      const before = sec.offsetHeight;
      root.classList.add('nx-live');
      const grew = sec.offsetHeight - before;
      if (grew && scrollY > 40) scrollBy(0, grew);
      layout();
      dispatchEvent(new Event('resize'));
    }
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };

  layout();
  if (document.fonts) document.fonts.ready.then(() => { layout(); kick(); });
  new ResizeObserver(() => { layout(); kick(); }).observe(pin);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; kick(); }).observe(sec);
  document.addEventListener('visibilitychange', kick);
  if (fine) addEventListener('pointermove', ev => { px = ev.clientX / innerWidth * 2 - 1; py = ev.clientY / innerHeight * 2 - 1; }, { passive: true });
  kick();
}

if (sec && canvas && !window.__nvPrerender && root.classList.contains('anim') && canGL()) {
  try { start(); } catch (err) { console.warn('3D hero off:', err); root.classList.remove('nx-live'); }
}
