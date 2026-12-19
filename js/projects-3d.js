/* Interactive 3D infinite ring carousel for the Robotics Club projects showcase (#p3d). */
(() => {
  const section = document.querySelector('#p3d');
  if (!section) return;

  const $ = (s, p = document) => p.querySelector(s);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const PROJECTS = [
    {
      name: 'Atlas autonomous rover',
      status: 'Active',
      category: 'Autonomous',
      tags: ['ROS 2', 'LiDAR', 'SLAM'],
      desc: 'A six-wheel rover that maps the campus with LiDAR and drives itself between buildings.',
      colors: ['#6a2bff', '#ffffff']
    },
    {
      name: 'Swift quadcopter',
      status: 'Completed',
      category: 'Drones',
      tags: ['PX4', 'Carbon frame', 'FPV'],
      desc: 'A 250 mm racing drone with a custom flight controller and FPV camera.',
      colors: ['#C6E24B', '#0b0b0b']
    },
    {
      name: 'Mitra humanoid',
      status: 'Active',
      category: 'Humanoid',
      tags: ['Servos', 'Speech', 'Python'],
      desc: 'A 1-metre humanoid that greets visitors and answers questions about the college.',
      colors: ['#35C7EA', '#03141a']
    },
    {
      name: 'Pick-and-place arm',
      status: 'Completed',
      category: 'Autonomous',
      tags: ['OpenCV', 'Stepper motors'],
      desc: 'A 5-axis arm that sorts objects by colour on a conveyor using a camera.',
      colors: ['#FF7A1A', '#130a00']
    },
    {
      name: 'Bolt line follower',
      status: 'Completed',
      category: 'Competition',
      tags: ['PID', 'Arduino', 'IR array'],
      desc: 'PID-tuned line follower that won the inter-college race two years running.',
      colors: ['#F6D32D', '#151100']
    },
    {
      name: 'Smart greenhouse',
      status: 'Active',
      category: 'IoT',
      tags: ['ESP32', 'IoT', 'MQTT'],
      desc: 'Sensors and pumps that keep the campus greenhouse watered and logged online.',
      colors: ['#4BE3B0', '#04130d']
    },
    {
      name: 'Survey hexacopter',
      status: 'Active',
      category: 'Drones',
      tags: ['ArduPilot', 'Photogrammetry'],
      desc: 'A hexacopter that takes aerial photos of the campus for 3D mapping.',
      colors: ['#C42A1E', '#FFE9DA']
    },
    {
      name: 'Robocon 2026 bot',
      status: 'Active',
      category: 'Competition',
      tags: ['Mechanisms', 'Pneumatics'],
      desc: "Our entry for this year's Robocon theme, built by a 20-member team.",
      colors: ['#E46C8A', '#1a0a10']
    },
    {
      name: 'Robo-war bot Crusher',
      status: 'Completed',
      category: 'Competition',
      tags: ['Brushless', 'Hardox steel'],
      desc: 'A 15 kg combat robot with a vertical spinner weapon.',
      colors: ['#FF5A4E', '#1a0503']
    }
  ];

  const N = PROJECTS.length;
  const step = 360 / N;
  const pad = n => String(n).padStart(2, '0');
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const split = t => {
    let i = 0;
    return t.split(' ').map(w =>
      `<span class="p3d-w">${[...w].map(c => `<span class="p3d-c" style="--i:${i++}">${c}</span>`).join('')}</span>`
    ).join(' ');
  };
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));

  const glow = $('#p3d-glow', section);
  const scene = $('#p3d-scene', section);
  const ring = $('#p3d-ring', section);
  const info = $('#p3d-info', section);
  const cnt = $('#p3d-cnt', section);
  const ticksWrap = $('#p3d-ticks', section);
  const prevBtn = $('#p3d-prev', section);
  const nextBtn = $('#p3d-next', section);
  const vmBtn = $('#p3d-vm', section);
  const lockBtn = $('#p3d-lock', section);

  if (!scene || !ring || !info) return;

  /* ---------- custom cursor pill ---------- */
  let oc = $('#p3d-openc');
  if (!oc) {
    oc = document.createElement('div');
    oc.id = 'p3d-openc';
    oc.className = 'p3d-openc';
    oc.setAttribute('aria-hidden', 'true');
    oc.innerHTML = '<b id="p3d-olab">Open</b>';
    document.body.appendChild(oc);
  }
  const olab = $('#p3d-olab', oc);

  /* ---------- background canvas ---------- */
  let cv = $('#p3d-bg', section);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.id = 'p3d-bg';
    cv.setAttribute('aria-hidden', 'true');
    section.prepend(cv);
  }
  const g = cv.getContext('2d');
  const col = hex(PROJECTS[0].colors[0]);
  let CW = 0, CH = 0, DPR = 1;
  function bsize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    CW = cv.width = Math.max(1, section.clientWidth) * DPR;
    CH = cv.height = Math.max(1, section.clientHeight) * DPR;
  }
  const STARS = Array.from({ length: innerWidth < 760 ? 120 : 280 }, () => ({
    a: Math.random() * 6.283,
    y: Math.random() * 2 - 1,
    z: Math.random(),
    s: Math.random() * 1.3 + 0.4
  }));

  /* ---------- build ring panels & ticks ---------- */
  ring.innerHTML = PROJECTS.map((p, i) => {
    const words = p.name.toUpperCase().split(' ').map((w, k) =>
      `<span class="${k ? 'o' : 'f'}">${w}</span>`
    ).join('');
    return `<button type="button" class="p3d-panel" data-i="${i}" style="--i:${i};--bg2:${p.colors[0]};--fg:${p.colors[1]}" aria-label="Show ${p.name}"><div class="p3d-face"><h3>${words}</h3><p>${p.status}<br>${p.category}</p></div></button>`;
  }).join('');
  const panels = [...ring.querySelectorAll('.p3d-panel')];

  let ticks = [];
  if (ticksWrap) {
    ticksWrap.innerHTML = PROJECTS.map(p =>
      `<button type="button" class="p3d-tick" aria-label="Go to ${p.name}"></button>`
    ).join('');
    ticks = [...ticksWrap.querySelectorAll('.p3d-tick')];
    ticks.forEach((t, i) => t.addEventListener('click', () => go(i)));
  }

  /* ---------- state ---------- */
  let pos = 0, ang = 0, idx = 0, shown = -1;
  let sv = 0, prevAng = ang, wStart = null, wTimer;
  let RR = 0, bl = 0, cc = 1, rest = 1;
  let wheelLocked = false, modalEl = null, hovered = false, active = true;
  let dragging = false, dragX = 0, dragMoved = 0, suppressClick = false;
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  const cur = { x: 0, y: 0, tx: 0, ty: 0 };

  function size() {
    const W = clamp(section.clientWidth * 0.36, 260, 560);
    RR = (W / 2) / Math.tan(Math.PI / N);
    scene.style.setProperty('--w', W + 'px');
    scene.style.setProperty('--R', RR + 'px');
    scene.style.setProperty('--step', step + 'deg');
    bsize();
  }
  size();
  addEventListener('resize', size);

  /* ---------- navigation helpers ---------- */
  function settleSoon() {
    clearTimeout(wTimer);
    wTimer = setTimeout(() => {
      if (wStart === null) return;
      const delta = pos - wStart;
      pos = (Math.abs(delta) < step / 2 && Math.abs(delta) > 1.5
        ? Math.round(wStart / step) + Math.sign(delta)
        : Math.round(pos / step)) * step;
      wStart = null;
    }, 130);
  }
  function nudge(d) {
    if (modalEl) return;
    if (wStart === null) wStart = pos;
    pos += d;
    settleSoon();
  }
  function go(i) {
    if (modalEl) return;
    const k = Math.round(pos / step), half = Math.floor(N / 2);
    pos = (k + mod(i - mod(k, N) + half, N) - half) * step;
    wStart = null;
  }

  /* ---------- controls ---------- */
  if (prevBtn) prevBtn.addEventListener('click', () => go(idx - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => go(idx + 1));

  function setView() {
    if (vmBtn) vmBtn.textContent = rest < 0 ? 'View: Concave [V]' : 'View: Barrel [V]';
  }
  function toggleView() {
    rest = -rest;
    setView();
  }
  if (vmBtn) vmBtn.addEventListener('click', toggleView);
  setView();

  if (lockBtn) {
    lockBtn.addEventListener('click', () => {
      wheelLocked = !wheelLocked;
      lockBtn.setAttribute('aria-pressed', String(wheelLocked));
      lockBtn.textContent = wheelLocked ? 'Wheel: On' : 'Wheel: Off';
    });
  }

  /* ---------- wheel (horizontal always; vertical only when Wheel: On) ---------- */
  section.addEventListener('wheel', e => {
    if (modalEl) return;
    const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (!horiz && !wheelLocked) return;
    e.preventDefault();
    const k = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
    const d = (horiz ? e.deltaX : e.deltaY) * k;
    nudge(clamp(d, -150, 150) * 0.08);
  }, { passive: false });

  /* ---------- pointer drag & hover ---------- */
  scene.addEventListener('pointerdown', e => {
    if (modalEl || e.button !== 0) return;
    dragging = true;
    dragX = e.clientX;
    dragMoved = 0;
    suppressClick = false;
    oc.classList.add('press');
  });
  addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - dragX;
    dragX = e.clientX;
    dragMoved += Math.abs(dx);
    if (dragMoved > 6) {
      suppressClick = true;
      nudge(-dx * 0.22);
    }
  });
  addEventListener('pointerup', () => {
    if (dragging) {
      dragging = false;
      settleSoon();
    }
    oc.classList.remove('press');
  });
  addEventListener('pointercancel', () => {
    dragging = false;
    oc.classList.remove('press');
  });

  function hover(e) {
    const a = e.target.closest && e.target.closest('.p3d-panel');
    const i = a ? +a.dataset.i : -1;
    panels.forEach(p => {
      if (p !== a && p._h) {
        p._h = 0;
        p.style.setProperty('--lift', '0px');
        p.style.setProperty('--go', '0');
        p.style.setProperty('--rx', '0deg');
        p.style.setProperty('--ry2', '0deg');
        p.style.setProperty('--px', '0.5');
        p.style.setProperty('--py', '0.5');
      }
    });
    if (!a) return;
    a._h = 1;
    a.style.setProperty('--lift', i === idx ? '34px' : '22px');
    if (i !== idx) return;
    const r = a.getBoundingClientRect();
    const px = clamp((e.clientX - r.left) / r.width, 0, 1);
    const py = clamp((e.clientY - r.top) / r.height, 0, 1);
    a.style.setProperty('--rx', ((py - 0.5) * -9) + 'deg');
    a.style.setProperty('--ry2', ((px - 0.5) * 11) + 'deg');
    a.style.setProperty('--gx', px * 100 + '%');
    a.style.setProperty('--gy', py * 100 + '%');
    a.style.setProperty('--go', '1');
    a.style.setProperty('--px', px);
    a.style.setProperty('--py', py);
  }

  section.addEventListener('pointerenter', () => { hovered = true; });
  section.addEventListener('pointermove', e => {
    const sr = section.getBoundingClientRect();
    tilt.tx = ((e.clientX - sr.left) / sr.width - 0.5) * 2;
    tilt.ty = ((e.clientY - sr.top) / sr.height - 0.5) * 2;
    cur.tx = e.clientX;
    cur.ty = e.clientY;
    hover(e);
    if (!FINE || RM || modalEl) return;
    const over = e.target.closest('.p3d-panel');
    const sc = scene.getBoundingClientRect();
    const ui = e.target.closest('.p3d-info,.p3d-top,.p3d-ctrl,.p3d-hint');
    const front = !!over && +over.dataset.i === idx;
    oc.classList.toggle('show', !ui && (!!over || (e.clientY > sc.top && e.clientY < sc.bottom)));
    oc.classList.toggle('pill', !front);
    if (olab) olab.textContent = front ? 'Open' : 'Drag ↔';
  });
  section.addEventListener('pointerleave', () => {
    hovered = false;
    oc.classList.remove('show', 'press');
    tilt.tx = tilt.ty = 0;
    hover({ target: document.body });
  });

  /* ---------- touch swipe (horizontal only, keeps vertical scroll free) ---------- */
  let tx = null, ty = null, touchAxis = null;
  scene.addEventListener('touchstart', e => {
    if (modalEl) return;
    tx = e.touches[0].clientX;
    ty = e.touches[0].clientY;
    touchAxis = null;
  }, { passive: true });
  scene.addEventListener('touchmove', e => {
    if (modalEl || tx === null) return;
    const nx = e.touches[0].clientX, ny = e.touches[0].clientY;
    const dx = nx - tx, dy = ny - ty;
    if (!touchAxis) touchAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (touchAxis === 'x') {
      e.preventDefault();
      nudge(-dx * 0.28);
    }
    tx = nx;
    ty = ny;
  }, { passive: false });
  scene.addEventListener('touchend', () => { tx = ty = touchAxis = null; settleSoon(); }, { passive: true });

  /* ---------- keyboard ---------- */
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && modalEl) {
      closeModal();
      return;
    }
    if (modalEl) return;
    if (!hovered && !section.contains(document.activeElement)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
    else if (e.key === 'v' || e.key === 'V') toggleView();
  });

  /* ---------- click panel / view button ---------- */
  ring.addEventListener('click', e => {
    if (suppressClick) { suppressClick = false; return; }
    const a = e.target.closest('.p3d-panel');
    if (!a) return;
    const i = +a.dataset.i;
    if (i === idx) openModal(i);
    else go(i);
  });
  info.addEventListener('click', e => {
    if (e.target.closest('.p3d-view')) openModal(idx);
  });

  /* ---------- info swap ---------- */
  let swap;
  function schedule(immediate) {
    clearTimeout(swap);
    info.classList.remove('go');
    info.classList.add('out');
    const p = PROJECTS[idx];
    if (glow) glow.style.backgroundColor = p.colors[0];
    section.style.setProperty('--ac', p.colors[0]);
    oc.style.setProperty('--ac', p.colors[0]);
    oc.style.setProperty('--fgc', p.colors[1]);
    if (cnt) cnt.textContent = `${pad(idx + 1)} / ${pad(N)}`;
    const renderInfo = () => {
      info.innerHTML =
        `<p class="p3d-meta">${pad(idx + 1)} / ${pad(N)} — ${p.category} — ${p.status}</p>` +
        `<h2 aria-label="${p.name}"><span aria-hidden="true">${split(p.name.toUpperCase())}</span></h2>` +
        `<div class="p3d-tags">${p.tags.map(t => `<span class="p3d-tag">${t}</span>`).join('')}</div>` +
        `<p class="p3d-dsc">${p.desc}</p>` +
        `<button type="button" class="p3d-view">View project</button>`;
      info.classList.remove('out');
      void info.offsetWidth;
      info.classList.add('go');
    };
    if (immediate) renderInfo();
    else swap = setTimeout(renderInfo, 220);
  }

  /* ---------- full-screen expand detail modal ---------- */
  function openModal(i) {
    if (modalEl) return;
    const p = PROJECTS[i];
    const panel = panels[i];
    const r = panel ? panel.querySelector('.p3d-face').getBoundingClientRect() : null;
    oc.classList.remove('show', 'press');

    const xp = document.createElement('div');
    xp.className = 'p3d-xp open';
    xp.setAttribute('role', 'dialog');
    xp.setAttribute('aria-modal', 'true');
    xp.setAttribute('aria-hidden', 'false');
    xp.setAttribute('aria-label', p.name);
    xp.style.setProperty('--ac', p.colors[0]);
    xp.style.setProperty('--bg2', '#0b0d17');
    xp.style.setProperty('--fg', '#f5f6fa');
    xp.innerHTML =
      `<div class="p3d-xp-head">` +
        `<span class="p3d-eyebrow">${pad(i + 1)} / ${pad(N)} — ${p.category}</span>` +
        `<button type="button" class="p3d-xp-close">Close [Esc]</button>` +
      `</div>` +
      `<div class="p3d-xp-body">` +
        `<div class="p3d-xp-meta"><span>${p.status}</span><span>•</span><span>${p.category}</span></div>` +
        `<h3>${p.name}</h3>` +
        `<p class="p3d-xp-desc">${p.desc}</p>` +
        `<div class="p3d-xp-chips">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>` +
        `<a class="p3d-xp-cta" href="contact.html">Join this project →</a>` +
      `</div>` +
      `<div class="p3d-xbar"><span style="display:block;height:100%;background:${p.colors[0]};transform-origin:left"></span></div>`;

    document.body.appendChild(xp);
    modalEl = xp;
    document.body.style.overflow = 'hidden';

    if (!RM && r && xp.animate) {
      xp.animate(
        [
          { clipPath: `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)` },
          { clipPath: 'inset(0px)' }
        ],
        { duration: 520, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }
      );
    }
    const bar = xp.querySelector('.p3d-xbar span');
    if (!RM && bar && bar.animate) {
      bar.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: 700, delay: 180, easing: 'ease-out', fill: 'forwards' }
      );
    }
    const closeBtn = xp.querySelector('.p3d-xp-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
      closeBtn.focus();
    }
    xp.addEventListener('click', e => {
      if (e.target === xp) closeModal();
    });
  }

  function closeModal() {
    if (!modalEl) return;
    const xp = modalEl;
    modalEl = null;
    document.body.style.overflow = '';
    const remove = () => xp.remove();
    if (RM || !xp.animate) {
      remove();
      return;
    }
    xp.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-out', fill: 'forwards' })
      .finished.then(remove, remove);
  }

  /* ---------- render & canvas ---------- */
  function render() {
    idx = mod(Math.round(ang / step), N);
    const spd = Math.min(Math.abs(sv), 9);
    const out = sv > 0;
    bl = out ? spd * 26 : -spd * 14;
    ring.style.setProperty('--tx', (-tilt.y * 2.5 + spd * 0.7) + 'deg');
    ring.style.setProperty('--zz', (out ? -spd * 10 : spd * 22) + (1 - cc) * 110 + 'px');
    ring.style.setProperty('--rz', clamp(sv * -1.2, -5, 5) + 'deg');
    scene.classList.toggle('mv', spd > 0.4);
    section.style.setProperty('--rg', Math.min(spd / 5, 1));
    section.style.setProperty('--bp', -ang * 5);

    const targetCC = rest < 0 ? -1 : (spd > 0.25 ? (sv > 0 ? -1 : 1) : 1);
    cc += (targetCC - cc) * (spd > 0.25 ? 0.07 : 0.04);

    const Rf = Math.max(RR + bl, 1);
    panels.forEach((p, i) => {
      const th = ((i * step - ang) % 360 + 540) % 360 - 180;
      const r = th * Math.PI / 180;
      const k = cc < 0 ? 0.55 : 1;
      const ph = cc < 0 ? 0.7 : 1;
      const lt = parseFloat(p.style.getPropertyValue('--lift')) || 0;
      p._l = (p._l || 0) + (lt - (p._l || 0)) * 0.2;
      p.style.transform = `translate3d(${Rf * Math.sin(r)}px,0,${cc * k * (Rf * Math.cos(r) - Rf) + p._l}px) rotateY(${cc * ph * th}deg)`;
      const d = mod(ang - i * step, 360);
      const dd = d > 180 ? 360 - d : d;
      p.style.opacity = clamp(1 - (dd - 14) / 82, 0, 1);
      p.classList.toggle('on', i === idx);
    });
    ticks.forEach((t, i) => t.classList.toggle('on', i === idx));
    if (idx !== shown) {
      const immediate = shown < 0;
      shown = idx;
      schedule(immediate);
    }
  }

  function drawBg() {
    if (!g) return;
    const c = hex(PROJECTS[idx].colors[0]);
    for (let k = 0; k < 3; k++) col[k] += (c[k] - col[k]) * 0.04;
    const rgb = `${col[0] | 0},${col[1] | 0},${col[2] | 0}`;
    const t = RM ? 0 : performance.now() / 1000;
    const hy = CH * 0.5;
    const spd = Math.min(Math.abs(sv), 8);

    g.clearRect(0, 0, CW, CH);
    g.fillStyle = 'rgba(16,27,62,.95)';
    g.beginPath();
    g.ellipse(CW / 2, -CH * 0.2, CW * (0.62 + spd * 0.012), CH * (0.42 + spd * 0.01), 0, 0, 6.283);
    g.fill();
    g.beginPath();
    g.ellipse(CW / 2, CH * 1.22, CW * (0.55 + spd * 0.012), CH * (0.3 + spd * 0.01), 0, 0, 6.283);
    g.fill();

    for (let k = 0; k < 3; k++) {
      const x = CW * (0.5 + 0.4 * Math.sin(t * 0.11 + k * 2.1 - ang * 0.006));
      const y = CH * (0.3 + 0.2 * Math.cos(t * 0.09 + k * 1.7));
      const r = CW * (0.3 + 0.05 * k);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${rgb},.22)`);
      gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr;
      g.fillRect(0, 0, CW, CH);
    }

    g.lineWidth = DPR;
    const off = ((ang * 0.05) % 1 + 1) % 1;
    const fly = ((t * 0.12 + ang * 0.02) % 1 + 1) % 1;
    for (const dir of [1, -1]) {
      const edge = dir > 0 ? CH : 0;
      for (let n = -14; n <= 14; n++) {
        const x = CW / 2 + (n - off) * CW * 0.11;
        const gr = g.createLinearGradient(0, hy, 0, edge);
        gr.addColorStop(0, `rgba(${rgb},0)`);
        gr.addColorStop(1, `rgba(${rgb},.28)`);
        g.strokeStyle = gr;
        g.beginPath();
        g.moveTo(CW / 2 + (x - CW / 2) * 0.04, hy);
        g.lineTo(x, edge);
        g.stroke();
      }
      for (let j = 0; j < 12; j++) {
        const p = (j + fly) / 12;
        const y = hy + (edge - hy) * p * p * p;
        g.strokeStyle = `rgba(${rgb},${0.05 + p * 0.22})`;
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(CW, y);
        g.stroke();
      }
    }

    for (const s of STARS) {
      const th = s.a - ang * (0.012 + s.z * 0.03);
      const cz = Math.cos(th);
      const x = CW / 2 + Math.sin(th) * CW * (0.35 + 0.55 * s.z);
      const y = CH / 2 + s.y * CH * 0.48 * (0.4 + s.z * 0.6);
      const sz = s.s * (0.5 + (cz + 1) * 0.5) * DPR;
      const a = 0.2 + 0.6 * ((cz + 1) / 2);
      const len = sv * (6 + s.z * 10) * DPR * Math.sign(Math.sin(th) || 1);
      g.strokeStyle = g.fillStyle = `rgba(255,255,255,${a})`;
      if (spd > 0.15) {
        g.lineWidth = sz;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - len, y);
        g.stroke();
      } else {
        g.fillRect(x, y, sz, sz);
      }
    }
  }

  /* ---------- visibility-gated rAF loop ---------- */
  let rafId = 0;
  function tick() {
    rafId = 0;
    ang += (pos - ang) * (RM ? 1 : 0.09);
    sv += ((ang - prevAng) - sv) * 0.15;
    prevAng = ang;
    tilt.x += (tilt.tx - tilt.x) * 0.06;
    tilt.y += (tilt.ty - tilt.y) * 0.06;
    cur.x += (cur.tx - cur.x) * 0.16;
    cur.y += (cur.ty - cur.y) * 0.16;
    oc.style.setProperty('--sc', 1 - Math.min(Math.abs(sv) / 5, 1) * 0.6);
    oc.style.setProperty('--x', cur.x + 'px');
    oc.style.setProperty('--y', cur.y + 'px');
    render();
    drawBg();
    if (active) rafId = requestAnimationFrame(tick);
  }
  function start() {
    if (!rafId && active) rafId = requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      active = entries[0].isIntersecting;
      if (active) start();
      else if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    }, { rootMargin: '100px' }).observe(section);
  }

  render();
  drawBg();
  start();
})();
