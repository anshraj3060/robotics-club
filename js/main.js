/* Shared behaviour for every page: menu, page-wipe transitions, big-title fitting,
   counters, scroll reveals, filters and the contact form. */
{
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- split the giant title into letters (for the rise-in animation) ---- */
  const megas = [...document.querySelectorAll('.mega')];
  megas.forEach(el => {
    const word = el.textContent.trim();
    el.setAttribute('aria-label', word);
    el.innerHTML = [...word].map((c, i) =>
      `<span class="ch" aria-hidden="true" style="transition-delay:${0.25 + i * 0.05}s">${c === ' ' ? '&nbsp;' : c}</span>`
    ).join('');
  });

  /* ---- make the giant title fill the screen width (capped by height) ---- */
  const fit = () => megas.forEach(el => {
    el.style.fontSize = '100px';
    const w = el.scrollWidth || 1;
    const avail = el.parentElement.clientWidth * 0.96;
    const size = Math.min(100 * avail / w, innerHeight * 0.4);
    el.style.fontSize = size + 'px';
  });
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
  addEventListener('resize', fit);

  /* ---- page wipe: reveal on load, cover on leave ---- */
  const label = document.querySelector('.wipe-label');
  const reveal = () => requestAnimationFrame(() => root.classList.add('ready'));
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', reveal); else reveal();
  addEventListener('pageshow', e => { if (e.persisted) { root.classList.remove('leave', 'pre'); root.classList.add('ready'); } });

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    const internal = url.origin === location.origin && /\.html$|\/$/.test(url.pathname);
    const samePage = url.pathname === location.pathname;
    if (!internal || samePage || reduce) return;
    e.preventDefault();
    if (label) label.textContent = a.dataset.label || a.textContent.trim() || '';
    root.classList.remove('ready', 'menu-open');
    root.classList.add('pre');
    void document.body.offsetWidth;          // flush so panels start below the screen
    root.classList.remove('pre');
    root.classList.add('leave');
    setTimeout(() => { location.href = url.href; }, 850);
  });

  /* ---- mobile menu ---- */
  const btn = document.querySelector('.menu-btn');
  if (btn) btn.addEventListener('click', () => {
    const open = root.classList.toggle('menu-open');
    btn.setAttribute('aria-expanded', open);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') root.classList.remove('menu-open'); });

  /* ---- header background after scrolling ---- */
  const head = document.querySelector('.site-head');
  const onScroll = () => head && head.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- counters ---- */
  const countIO = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    countIO.unobserve(en.target);
    const el = en.target, to = +el.dataset.count, suffix = el.dataset.suffix || '';
    if (reduce) { el.textContent = to + suffix; return; }
    const t0 = performance.now(), dur = 1600;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    setTimeout(() => requestAnimationFrame(step), 500);
  }), { threshold: 0.4 });
  document.querySelectorAll('[data-count]').forEach(el => countIO.observe(el));

  /* ---- scroll reveal ---- */
  const revealIO = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.rv').forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * 0.08 + 's';
    revealIO.observe(el);
  });

  /* ---- filters (projects, members) ---- */
  document.querySelectorAll('[data-filters]').forEach(group => {
    const items = document.querySelectorAll(group.dataset.filters);
    group.addEventListener('click', e => {
      const b = e.target.closest('button[data-f]');
      if (!b) return;
      group.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      items.forEach(it => {
        const show = b.dataset.f === 'all' || it.dataset.tags.split(' ').includes(b.dataset.f);
        it.classList.toggle('hide', !show);
        if (show) it.classList.add('in');
      });
    });
  });

  /* ---- contact form: validate, then open the visitor's email app ---- */
  const form = document.querySelector('#contact-form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach(f => {
      const err = f.parentElement.querySelector('.err');
      const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      if (err) err.textContent = bad ? (f.type === 'email' ? 'Enter a valid email address.' : 'This field is required.') : '';
      if (bad && ok) f.focus();
      if (bad) ok = false;
    });
    const msg = form.querySelector('.form-msg');
    if (!ok) { msg.textContent = ''; return; }
    const d = Object.fromEntries(new FormData(form));
    const to = form.dataset.to;
    const body = `Name: ${d.name}\nEmail: ${d.email}\nYear / branch: ${d.year || '-'}\nInterested in: ${d.topic}\n\n${d.message}`;
    location.href = `mailto:${to}?subject=${encodeURIComponent('[Website] ' + d.topic + ' — ' + d.name)}&body=${encodeURIComponent(body)}`;
    msg.textContent = `Your email app should open with the message ready to send. If it doesn't, write to us at ${to}.`;
  });

  /* ---- footer year ---- */
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
}
