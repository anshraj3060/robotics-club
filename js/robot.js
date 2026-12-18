/* 3D robot for the hero (three.js). It rises in on page load, its head and body
   turn to follow the cursor (or finger), it blinks, and it waves when you click the hero.
   Everything is built from simple shapes, so there are no model files to host. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const box = document.getElementById('robot');
if (box) init(box);

function init(box) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) { return; }                       // no WebGL: the page still works without the robot
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  box.appendChild(renderer.domElement);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const LOOK = new THREE.Vector3(0, 1.5, 0);

  /* lights: soft key from top-left, violet rim from behind-right, white rim from behind-left */
  scene.add(new THREE.AmbientLight(0xffffff, 0.12));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-3, 4, 4); scene.add(key);
  const rimV = new THREE.DirectionalLight(0x8a4dff, 3.2); rimV.position.set(3, 2.5, -3); scene.add(rimV);
  const rimW = new THREE.DirectionalLight(0xffffff, 2.2); rimW.position.set(-3, 2, -2.5); scene.add(rimW);

  /* materials */
  const M = {
    shell: new THREE.MeshPhysicalMaterial({ color: 0x141418, metalness: 0.85, roughness: 0.26, clearcoat: 0.8, clearcoatRoughness: 0.18, envMapIntensity: 0.9 }),
    joint: new THREE.MeshStandardMaterial({ color: 0x08080a, metalness: 0.6, roughness: 0.5, envMapIntensity: 0.6 }),
    helmet: new THREE.MeshPhysicalMaterial({ color: 0xcfd2da, metalness: 0.9, roughness: 0.16, clearcoat: 1, envMapIntensity: 1.1 }),
    visor: new THREE.MeshPhysicalMaterial({ color: 0x020203, metalness: 0.2, roughness: 0.04, clearcoat: 1, envMapIntensity: 1.4 }),
    glow: new THREE.MeshBasicMaterial({ color: 0xb08cff }),
  };
  const sph = (r, m) => new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), m);
  const cap = (r, l, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 10, 28), m);
  const cyl = (r, h, m) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 36), m);

  /* ---------- build the robot ---------- */
  const robot = new THREE.Group(); scene.add(robot);

  for (const s of [-1, 1]) {                       // legs
    const hip = new THREE.Group(); hip.position.set(s * 0.14, 0.92, 0); robot.add(hip);
    const thigh = cap(0.09, 0.32, M.shell); thigh.position.y = -0.22; hip.add(thigh);
    const knee = sph(0.088, M.joint); knee.position.y = -0.46; hip.add(knee);
    const shin = cap(0.078, 0.36, M.shell); shin.position.y = -0.72; hip.add(shin);
  }
  const pelvis = sph(0.26, M.joint); pelvis.scale.set(1.0, 0.55, 0.78); pelvis.position.y = 0.98; robot.add(pelvis);

  const waist = new THREE.Group(); waist.position.y = 1.05; robot.add(waist);
  for (let i = 0; i < 3; i++) {                    // spine rings
    const ring = cyl(0.13 - i * 0.008, 0.045, M.joint); ring.position.y = 0.04 + i * 0.065; waist.add(ring);
  }
  const abs = cap(0.15, 0.12, M.shell); abs.scale.set(1.15, 1, 0.82); abs.position.y = 0.24; waist.add(abs);
  const chest = sph(0.3, M.shell); chest.scale.set(1.08, 1.05, 0.7); chest.position.y = 0.56; waist.add(chest);
  const collar = cyl(0.11, 0.06, M.joint); collar.position.y = 0.86; waist.add(collar);
  const core = cyl(0.055, 0.02, M.glow); core.rotation.x = Math.PI / 2; core.position.set(0, 0.62, 0.212); waist.add(core);
  const coreRim = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.012, 12, 40), M.helmet);
  coreRim.position.copy(core.position); waist.add(coreRim);

  const arms = [];
  for (const s of [-1, 1]) {                       // arms
    const sh = new THREE.Group(); sh.position.set(s * 0.39, 0.78, 0); waist.add(sh);
    sh.add(sph(0.1, M.shell));
    const up = cap(0.06, 0.28, M.shell); up.position.y = -0.24; sh.add(up);
    const el = new THREE.Group(); el.position.y = -0.47; sh.add(el);
    el.add(sph(0.075, M.joint));
    const fore = cap(0.056, 0.26, M.shell); fore.position.y = -0.21; el.add(fore);
    const hand = sph(0.066, M.joint); hand.scale.set(0.75, 1.25, 0.6); hand.position.y = -0.43; el.add(hand);
    arms.push({ sh, el, s });
  }

  const neck = new THREE.Group(); neck.position.y = 0.88; waist.add(neck);
  const neckBar = cyl(0.05, 0.14, M.joint); neckBar.position.y = 0.05; neck.add(neckBar);
  const head = new THREE.Group(); head.position.y = 0.12; neck.add(head);
  const skull = sph(0.2, M.helmet); skull.scale.set(0.9, 1.06, 0.98); skull.position.y = 0.16; head.add(skull);
  const visor = sph(0.19, M.visor); visor.scale.set(0.86, 0.66, 0.62); visor.position.set(0, 0.17, 0.088); head.add(visor);
  const eyes = new THREE.Group(); eyes.position.set(0, 0.18, 0.2); head.add(eyes);
  for (const s of [-1, 1]) {
    const eye = cap(0.016, 0.045, M.glow); eye.rotation.z = Math.PI / 2; eye.position.x = s * 0.062; eyes.add(eye);
  }
  for (const s of [-1, 1]) {
    const ear = cyl(0.055, 0.05, M.joint); ear.rotation.z = Math.PI / 2; ear.position.set(s * 0.185, 0.16, 0); head.add(ear);
  }

  /* ---------- sizing ---------- */
  const resize = () => {
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const dist = 5.2 * Math.max(1, 0.72 / camera.aspect);   // step back on tall phone screens
    const vis = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const f = camera.aspect < 1 ? 0.2 : 0.13;                // head top sits this far down the hero
    LOOK.y = 2.45 + f * vis - vis / 2;
    camera.position.set(0, LOOK.y + 0.05, dist);
    camera.lookAt(LOOK);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(box); resize();

  /* ---------- input ---------- */
  const pointer = { x: 0, y: 0.15, has: false };
  const headPos = new THREE.Vector3();
  addEventListener('pointermove', e => {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.has = true;
  }, { passive: true });
  let waveAt = -10;
  const hero = box.closest('.hero') || box.parentElement;
  hero.addEventListener('click', e => { if (!e.target.closest('a,button')) waveAt = clock.elapsedTime; });

  let visible = true;
  const vis = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
  vis.observe(box);

  /* ---------- animate ---------- */
  const clock = new THREE.Clock();
  const cur = { yaw: 0, pitch: 0 };
  const ease = p => 1 - Math.pow(1 - p, 3);
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let nextBlink = 2.5;

  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (!visible) return;

    // where is the head on screen? aim from there toward the pointer
    let tx = 0, ty = 0;
    if (pointer.has) {
      skull.getWorldPosition(headPos); headPos.project(camera);
      const r = box.getBoundingClientRect();
      const hx = r.left + (headPos.x + 1) / 2 * r.width, hy = r.top + (1 - headPos.y) / 2 * r.height;
      tx = Math.max(-1, Math.min(1, (pointer.x - hx) / (r.width * 0.45)));
      ty = Math.max(-1, Math.min(1, (hy - pointer.y) / (r.height * 0.5)));
    } else if (!reduce) {
      tx = Math.sin(t * 0.5) * 0.35;                // idle look-around on touch screens
    }
    const k = 1 - Math.exp(-dt * 5);
    cur.yaw += (tx * 0.8 - cur.yaw) * k;
    cur.pitch += (ty * 0.45 - cur.pitch) * k;

    head.rotation.y = cur.yaw * 0.75; head.rotation.x = -cur.pitch * 0.8;
    neck.rotation.y = cur.yaw * 0.25; neck.rotation.x = -cur.pitch * 0.2;
    const breath = reduce ? 0 : Math.sin(t * 1.6) * 0.012;
    waist.rotation.y = cur.yaw * 0.28;
    waist.rotation.x = -cur.pitch * 0.06 + breath;
    chest.scale.y = 1 + breath * 0.6;

    // arms: relaxed sway, the arm on the pointer's side lifts a little; click = wave
    const w = t - waveAt, waving = w >= 0 && w < 2.4;
    const amt = waving ? smooth(0, 0.35, w) * (1 - smooth(2.0, 2.4, w)) : 0;
    for (const { sh, el, s } of arms) {
      const lift = Math.max(0, tx * s) * 0.35;
      let z = s * (0.13 + lift + (reduce ? 0 : Math.sin(t * 1.3 + s) * 0.025));
      let x = reduce ? 0 : Math.sin(t * 0.9 + s) * 0.06;
      let ez = 0, ex = -0.32 - lift * 0.6;
      if (s === 1 && amt) {
        z = THREE.MathUtils.lerp(z, 2.55, amt);
        x = THREE.MathUtils.lerp(x, 0.15, amt);
        ex = THREE.MathUtils.lerp(ex, -0.2, amt);
        ez = (0.45 + Math.sin(w * 11) * 0.45) * amt;
      }
      sh.rotation.set(x, 0, z); el.rotation.set(ex, 0, ez);
    }

    // blink
    if (t > nextBlink) { nextBlink = t + 2.5 + Math.random() * 3; }
    eyes.scale.y = (nextBlink - t > 0 && nextBlink - t < 0.14) ? 0.15 : 1;

    // rise in after the page wipe
    const p = reduce ? 1 : ease(Math.min(1, Math.max(0, (t - 0.45) / 1.5)));
    robot.position.y = -2.2 * (1 - p);
    robot.rotation.y = (1 - p) * -0.6;

    renderer.render(scene, camera);
  }
  frame();
}
